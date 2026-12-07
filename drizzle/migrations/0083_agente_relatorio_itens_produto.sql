CREATE OR REPLACE FUNCTION public.agente_gerencial_relatorio(p_conversa uuid, p_token uuid, p_dataset text, p_inicio date, p_fim date, p_filtros jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' SET statement_timeout TO '15s'
AS $function$
DECLARE v_result jsonb; v_grp text; v_f jsonb;
BEGIN
IF NOT (SELECT public.pode_agente_gerencial()) OR NOT EXISTS(SELECT 1 FROM public.agente_gerencial_conversas WHERE id=p_conversa AND user_id=auth.uid() AND execucao_token=p_token AND executando_em>now()-interval '10 minutes') THEN RAISE EXCEPTION 'Acesso negado' USING ERRCODE='42501'; END IF;
IF p_inicio IS NULL OR p_fim IS NULL OR p_fim<p_inicio OR p_fim-p_inicio>366 OR p_dataset IS NULL OR p_dataset NOT IN ('notas','cargas','cargas_agrupadas','veiculos','agendas','entregas','ibac','okentrega','produtos','destinatarios','embarcadores','roteirizacoes','prefaturas','prefatura_itens','ctes','sla','tarifas','itens') OR p_filtros IS NULL OR jsonb_typeof(p_filtros)<>'object' THEN RAISE EXCEPTION 'Consulta inválida'; END IF;
IF EXISTS(SELECT 1 FROM jsonb_each_text(p_filtros) WHERE key NOT IN ('nf','placa','cliente','embarcador','status','validacao_status','cidade','codigo','agenda_status','roteirizacao_data','emissao','regiao','volume_m3_min','volume_m3_max','peso_kg_min','peso_kg_max','_agrupar') OR length(value)>120 OR value IS NULL) THEN RAISE EXCEPTION 'Filtro não autorizado'; END IF;
IF EXISTS(SELECT 1 FROM jsonb_each_text(p_filtros) WHERE key IN ('volume_m3_min','volume_m3_max','peso_kg_min','peso_kg_max') AND value !~ '^[0-9]{1,12}([.][0-9]{1,4})?$') THEN RAISE EXCEPTION 'Filtro numérico inválido'; END IF;
v_grp := p_filtros->>'_agrupar';
IF v_grp IS NOT NULL AND v_grp NOT IN ('embarcador','cliente','status','validacao_status','agenda_status','cidade','placa','regiao','motorista','codigo') THEN RAISE EXCEPTION 'Agrupamento não autorizado'; END IF;
v_f := p_filtros - '_agrupar';
IF p_dataset='itens' AND coalesce(v_f->>'codigo','')='' THEN RAISE EXCEPTION 'Informe o código do produto'; END IF;
WITH raw AS (
SELECT d.row_id,d.dados FROM public.agente_gerencial_dados d WHERE d.dataset=p_dataset AND (p_dataset IN ('produtos','destinatarios','embarcadores') OR (CASE WHEN p_dataset IN ('cargas','cargas_agrupadas','veiculos','agendas','prefaturas') THEN coalesce((d.dados->>'data')::timestamp AT TIME ZONE 'America/Sao_Paulo',d.data_ref) ELSE d.data_ref END >= (p_inicio::timestamp AT TIME ZONE 'America/Sao_Paulo') AND CASE WHEN p_dataset IN ('cargas','cargas_agrupadas','veiculos','agendas','prefaturas') THEN coalesce((d.dados->>'data')::timestamp AT TIME ZONE 'America/Sao_Paulo',d.data_ref) ELSE d.data_ref END < ((p_fim+1)::timestamp AT TIME ZONE 'America/Sao_Paulo')))
UNION ALL SELECT c.row_id,c.dados FROM public.agente_gerencial_catalogos c WHERE c.dataset=p_dataset
UNION ALL SELECT i.id::text, jsonb_build_object('nf',n.numero_nf,'serie',n.serie,'codigo',i.c_prod,'descricao',i.x_prod,'caixas',i.q_com,'embarcador',n.razao_social_emitente,'emissao',n.data_emissao::date,'entrada',(n.created_at AT TIME ZONE 'America/Sao_Paulo')::date)
 FROM public.itens_nf i JOIN public.notas_fiscais n ON n.id=i.nf_id WHERE p_dataset='itens' AND ltrim(i.c_prod,'0')=coalesce(nullif(ltrim(v_f->>'codigo','0'),''),'0') AND n.created_at >= (p_inicio::timestamp AT TIME ZONE 'America/Sao_Paulo') AND n.created_at < ((p_fim+1)::timestamp AT TIME ZONE 'America/Sao_Paulo')
), candidates AS (
SELECT r.row_id, CASE
  WHEN p_dataset='okentrega' THEN r.dados || jsonb_build_object('validacao_status', CASE r.dados->>'validacao_status' WHEN '1' THEN 'Aprovado' WHEN '2' THEN 'Recusado' ELSE coalesce(r.dados->>'validacao_status','Sem validação') END)
  WHEN p_dataset='agendas' AND NOT (r.dados ? 'agenda_status') THEN r.dados || jsonb_build_object('agenda_status', r.dados->'status')
  ELSE r.dados END AS dados FROM raw r
), selected AS (SELECT d.row_id,d.dados FROM candidates d WHERE NOT EXISTS(SELECT 1 FROM jsonb_each_text(v_f) f WHERE f.key NOT IN ('volume_m3_min','volume_m3_max','peso_kg_min','peso_kg_max') AND CASE
  WHEN f.key IN ('nf','codigo') THEN coalesce(nullif(ltrim(lower(coalesce(d.dados->>f.key,'')),'0'),''),'0')<>coalesce(nullif(ltrim(lower(f.value),'0'),''),'0')
  WHEN f.key IN ('placa','roteirizacao_data','emissao') THEN lower(coalesce(d.dados->>f.key,''))<>lower(f.value)
  ELSE position(lower(f.value) in lower(coalesce(d.dados->>f.key,'')))=0 END)
 AND (v_f->>'volume_m3_min' IS NULL OR (d.dados->>'volume_m3')::numeric >= (v_f->>'volume_m3_min')::numeric) AND (v_f->>'volume_m3_max' IS NULL OR (d.dados->>'volume_m3')::numeric <= (v_f->>'volume_m3_max')::numeric) AND (v_f->>'peso_kg_min' IS NULL OR (d.dados->>'peso_kg')::numeric >= (v_f->>'peso_kg_min')::numeric) AND (v_f->>'peso_kg_max' IS NULL OR (d.dados->>'peso_kg')::numeric <= (v_f->>'peso_kg_max')::numeric)
 LIMIT 200001),
numbered AS (SELECT dados,row_number() OVER(ORDER BY row_id) rn FROM selected),
num AS (SELECT dados, CASE WHEN jsonb_typeof(dados->'valor_frete')='number' THEN (dados->>'valor_frete')::numeric END vf, CASE WHEN jsonb_typeof(dados->'peso_kg')='number' THEN (dados->>'peso_kg')::numeric END pk, CASE WHEN jsonb_typeof(dados->'volume_m3')='number' THEN (dados->>'volume_m3')::numeric END vm, CASE WHEN jsonb_typeof(dados->'valor_mercadoria')='number' THEN (dados->>'valor_mercadoria')::numeric END vmer, CASE WHEN jsonb_typeof(dados->'caixas')='number' THEN (dados->>'caixas')::numeric END cx FROM numbered),
grp AS (SELECT coalesce(nullif(dados->>coalesce(v_grp,'_none_'),''),'Sem informação') g, count(*) n, sum(vf) vf, sum(pk) pk, sum(vm) vm, sum(vmer) vmer, sum(cx) cx FROM num WHERE v_grp IS NOT NULL GROUP BY 1)
SELECT jsonb_build_object(
 'rows',(SELECT coalesce(jsonb_agg(dados ORDER BY rn),'[]'::jsonb) FROM numbered WHERE rn<=5000),
 'complete',(SELECT count(*)<=5000 FROM numbered),
 'catalog',p_dataset IN ('produtos','destinatarios','embarcadores','sla','tarifas'),
 'resumo_total',(SELECT jsonb_strip_nulls(jsonb_build_object('registros',count(*),'nfs_distintas',count(DISTINCT (dados->>'nf')||'/'||coalesce(dados->>'serie','')),'valor_frete',sum(vf),'peso_kg',sum(pk),'volume_m3',sum(vm),'valor_mercadoria',sum(vmer),'caixas',sum(cx),'limite_atingido',count(*)>200000)) FROM num),
 'agrupado',(SELECT jsonb_agg(jsonb_strip_nulls(jsonb_build_object('grupo',g,'registros',n,'valor_frete',vf,'peso_kg',pk,'volume_m3',vm,'valor_mercadoria',vmer,'caixas',cx)) ORDER BY n DESC) FROM grp)
) INTO v_result;
RETURN v_result;
END $function$;