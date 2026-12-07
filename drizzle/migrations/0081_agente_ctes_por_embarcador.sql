CREATE OR REPLACE VIEW public.agente_gerencial_dados AS
 SELECT 'notas'::text AS dataset,
    (n.id)::text AS row_id,
    n.created_at AS data_ref,
    jsonb_build_object('nf', n.numero_nf, 'serie', n.serie, 'emissao', n.data_emissao, 'entrada', n.created_at, 'embarcador', n.razao_social_emitente, 'cliente', n.dest_razao_social, 'cidade', n.dest_cidade, 'uf', n.dest_uf, 'status', n.status_entrega, 'peso_kg', n.peso_bruto, 'volume_m3', n.volume_m3, 'valor_mercadoria', n.valor_nf, 'caixas',
        CASE
            WHEN (i.cesta AND (n.qtd_volumes > 0)) THEN (n.qtd_volumes)::numeric
            ELSE i.caixas
        END, 'agenda_status', a.status, 'agenda_data', a.data_agendamento, 'placa', v.placa, 'roteirizacao_data', v.data, 'carga_status', c.status, 'carga_data', c.data, 'tipo_carga', c.tipo_carga, 'dias_permanencia', (((now() AT TIME ZONE 'America/Sao_Paulo'::text))::date - ((n.created_at AT TIME ZONE 'America/Sao_Paulo'::text))::date)) AS dados
   FROM ((((notas_fiscais n
     LEFT JOIN cargas c ON ((c.id = n.carga_id)))
     LEFT JOIN LATERAL ( SELECT sum(ceil(itens_nf.q_com)) AS caixas,
            bool_or((itens_nf.x_prod ~* '\m(emb\.?|embalagem)\s*cesta\M'::text)) AS cesta
           FROM itens_nf
          WHERE (itens_nf.nf_id = n.id)) i ON (true))
     LEFT JOIN LATERAL ( SELECT agendamentos.status,
            agendamentos.data_agendamento
           FROM agendamentos
          WHERE (agendamentos.nf_id = n.id)
          ORDER BY agendamentos.created_at DESC, agendamentos.id DESC
         LIMIT 1) a ON (true))
     LEFT JOIN LATERAL ( SELECT ve.placa,
            ve.data
           FROM (veiculo_nfs vn
             JOIN veiculos ve ON ((ve.id = vn.veiculo_id)))
          WHERE (vn.nf_id = n.id)
          ORDER BY ve.data DESC, ve.id DESC
         LIMIT 1) v ON (true))
UNION ALL
 SELECT 'cargas'::text AS dataset,
    (cargas.id)::text AS row_id,
    (cargas.data)::timestamp with time zone AS data_ref,
    jsonb_build_object('data', cargas.data, 'numero_carga', cargas.numero_carga, 'placa', cargas.placa, 'motorista', cargas.motorista, 'status', cargas.status, 'tipo_carga', cargas.tipo_carga, 'embarcador', cn.embarcador, 'nfs', COALESCE(cn.nfs, (0)::bigint), 'volume_m3', COALESCE(cn.m3, (0)::numeric), 'peso_kg', COALESCE(cn.peso, (0)::numeric)) AS dados
   FROM (cargas
     LEFT JOIN LATERAL ( SELECT string_agg(DISTINCT nf.razao_social_emitente, ' / '::text) AS embarcador,
            count(*) AS nfs,
            round(sum(nf.volume_m3), 2) AS m3,
            round(sum(nf.peso_bruto), 2) AS peso
           FROM notas_fiscais nf
          WHERE (nf.carga_id = cargas.id)) cn ON (true))
UNION ALL
 SELECT 'cargas_agrupadas'::text AS dataset,
    x.chave AS row_id,
    (x.data)::timestamp with time zone AS data_ref,
    jsonb_build_object('data', x.data, 'placa', x.placa, 'numero_carga', x.numeros, 'motorista', x.motoristas, 'status', x.statuses, 'tipo_carga', x.tipos, 'embarcador', x.embarcador, 'cargas', x.cargas, 'nfs', x.nfs, 'volume_m3', x.m3, 'peso_kg', x.peso) AS dados
   FROM ( SELECT md5(((COALESCE(NULLIF(TRIM(BOTH FROM b.placa), ''::text), ('id-'::text || (b.id)::text)) || '|'::text) || (b.data)::text)) AS chave,
            b.data,
            max(NULLIF(TRIM(BOTH FROM b.placa), ''::text)) AS placa,
            count(*) AS cargas,
            sum(COALESCE(b.nfs, (0)::bigint)) AS nfs,
            round(sum(COALESCE(b.m3, (0)::numeric)), 2) AS m3,
            round(sum(COALESCE(b.peso, (0)::numeric)), 2) AS peso,
            string_agg(DISTINCT b.embarcador, ' / '::text) AS embarcador,
            string_agg(DISTINCT NULLIF(TRIM(BOTH FROM b.motorista), ''::text), ' / '::text) AS motoristas,
            string_agg(DISTINCT b.numero_carga, ' / '::text) AS numeros,
            string_agg(DISTINCT (b.status)::text, ' / '::text) AS statuses,
            string_agg(DISTINCT b.tipo_carga, ' / '::text) AS tipos
           FROM ( SELECT c.id,
                    c.placa,
                    c.data,
                    c.motorista,
                    c.status,
                    c.tipo_carga,
                    c.numero_carga,
                    cn.nfs,
                    cn.m3,
                    cn.peso,
                    cn.embarcador
                   FROM (cargas c
                     LEFT JOIN LATERAL ( SELECT count(*) AS nfs,
                            sum(nf.volume_m3) AS m3,
                            sum(nf.peso_bruto) AS peso,
                            string_agg(DISTINCT nf.razao_social_emitente, ' / '::text) AS embarcador
                           FROM notas_fiscais nf
                          WHERE (nf.carga_id = c.id)) cn ON (true))) b
          GROUP BY (md5(((COALESCE(NULLIF(TRIM(BOTH FROM b.placa), ''::text), ('id-'::text || (b.id)::text)) || '|'::text) || (b.data)::text))), b.data) x
UNION ALL
 SELECT 'veiculos'::text AS dataset,
    (veiculos.id)::text AS row_id,
    (veiculos.data)::timestamp with time zone AS data_ref,
    jsonb_build_object('data', veiculos.data, 'placa', veiculos.placa, 'motorista', veiculos.motorista, 'status', veiculos.status, 'capacidade_kg', veiculos.capacidade_kg, 'capacidade_m3', veiculos.capacidade_m3, 'prestacao_contas_em', veiculos.prestacao_contas_em) AS dados
   FROM veiculos
UNION ALL
 SELECT 'agendas'::text AS dataset,
    (a.id)::text AS row_id,
    COALESCE((a.data_agendamento)::timestamp with time zone, a.created_at) AS data_ref,
    jsonb_build_object('nf', n.numero_nf, 'cliente', n.dest_razao_social, 'embarcador', n.razao_social_emitente, 'status', a.status, 'data', a.data_agendamento, 'ocorrencia', a.ocorrencia) AS dados
   FROM (agendamentos a
     JOIN notas_fiscais n ON ((n.id = a.nf_id)))
UNION ALL
 SELECT 'entregas'::text AS dataset,
    (b.id)::text AS row_id,
    b.registrado_em AS data_ref,
    jsonb_build_object('nf', n.numero_nf, 'cliente', n.dest_razao_social, 'embarcador', n.razao_social_emitente, 'placa', v.placa, 'data', b.registrado_em, 'status', b.status, 'ocorrencia', b.ocorrencia, 'conferencia_status', b.conferencia_status, 'validacao_status', b.validacao_status, 'canhoto_pendente_motivo', b.canhoto_pendente_motivo) AS dados
   FROM ((baixas_entrega b
     JOIN notas_fiscais n ON ((n.id = b.nf_id)))
     LEFT JOIN veiculos v ON ((v.id = b.veiculo_id)))
UNION ALL
 SELECT 'ibac'::text AS dataset,
    p.chave AS row_id,
    COALESCE(p.data_entrega, p.consultado_em) AS data_ref,
    jsonb_build_object('nf', p.numero_nf, 'cliente', n.dest_razao_social, 'embarcador', n.razao_social_emitente, 'data', p.data_entrega, 'status', p.status_portal, 'validacao_status', p.status_validacao, 'possui_imagem', p.possui_imagem, 'motivo', p.justificativa, 'consultado_em', p.consultado_em) AS dados
   FROM (ibac_portal_validacao p
     LEFT JOIN notas_fiscais n ON ((n.chave_acesso = p.chave)))
UNION ALL
 SELECT 'okentrega'::text AS dataset,
    (q.id)::text AS row_id,
    q.created_at AS data_ref,
    jsonb_build_object('nf', q.numero_nf, 'cliente', n.dest_razao_social, 'embarcador', n.razao_social_emitente, 'data', q.created_at, 'status', q.status, 'status_baixa', q.status_baixa, 'validacao_status', q.status_comprovante, 'motivo', q.motivo_recusa, 'enviado_em', q.enviado_em, 'validado_em', q.validado_em) AS dados
   FROM (okentrega_queue q
     LEFT JOIN notas_fiscais n ON ((n.id = q.nf_id)))
UNION ALL
 SELECT 'produtos'::text AS dataset,
    (p.id)::text AS row_id,
    p.created_at AS data_ref,
    jsonb_build_object('codigo', p.codigo, 'descricao', p.descricao, 'categoria', p.categoria, 'embarcador', e.razao_social, 'ativo', p.ativo, 'peso_bruto_cx_kg', p.peso_bruto_cx_kg, 'volume_m3', p.volume_m3, 'largura_mm', p.largura_mm, 'altura_mm', p.altura_mm, 'comprimento_mm', p.comprimento_mm) AS dados
   FROM (produtos p
     LEFT JOIN embarcadores e ON ((e.id = p.embarcador_id)))
UNION ALL
 SELECT 'destinatarios'::text AS dataset,
    (destinatarios.id)::text AS row_id,
    destinatarios.created_at AS data_ref,
    jsonb_build_object('cliente', destinatarios.razao_social, 'nome_fantasia', destinatarios.nome_fantasia, 'ativo', destinatarios.ativo) AS dados
   FROM destinatarios
UNION ALL
 SELECT 'embarcadores'::text AS dataset,
    (embarcadores.id)::text AS row_id,
    embarcadores.created_at AS data_ref,
    jsonb_build_object('embarcador', embarcadores.razao_social, 'nome_fantasia', embarcadores.nome_fantasia, 'cidade', embarcadores.municipio, 'uf', embarcadores.uf, 'ativo', embarcadores.ativo, 'sla_padrao_horas', embarcadores.sla_padrao_horas) AS dados
   FROM embarcadores
UNION ALL
 SELECT 'roteirizacoes'::text AS dataset,
    (roteirizacoes.id)::text AS row_id,
    roteirizacoes.created_at AS data_ref,
    jsonb_build_object('data', roteirizacoes.created_at, 'status', roteirizacoes.status, 'distancia_total_km', roteirizacoes.distancia_total_km, 'tempo_estimado_min', roteirizacoes.tempo_estimado_min, 'peso_kg', roteirizacoes.peso_total_kg, 'volume_m3', roteirizacoes.volume_total_m3) AS dados
   FROM roteirizacoes
UNION ALL
 SELECT 'prefaturas'::text AS dataset,
    (prefaturas.id)::text AS row_id,
    (prefaturas.data_recebimento)::timestamp with time zone AS data_ref,
    jsonb_build_object('cliente', prefaturas.cliente_nome, 'numero', prefaturas.numero_prefatura_cliente, 'data', prefaturas.data_recebimento, 'periodo_inicio', prefaturas.periodo_inicio, 'periodo_fim', prefaturas.periodo_fim, 'status', prefaturas.status, 'total_itens', prefaturas.total_itens, 'valor_mercadoria', prefaturas.total_valor_nf_cliente, 'valor_frete', prefaturas.total_valor_frete_cliente) AS dados
   FROM prefaturas
UNION ALL
 SELECT 'prefatura_itens'::text AS dataset,
    (i.id)::text AS row_id,
    (p.data_recebimento)::timestamp with time zone AS data_ref,
    jsonb_build_object('cliente', p.cliente_nome, 'prefatura', p.numero_prefatura_cliente, 'nf', i.numero_nf_cliente, 'serie', i.serie_cliente, 'emissao', i.data_emissao_cliente, 'valor_mercadoria', i.valor_nf_cliente, 'valor_frete', i.valor_frete_cliente, 'peso_kg', i.peso_cliente, 'caixas', i.volumes_cliente) AS dados
   FROM (prefatura_itens i
     JOIN prefaturas p ON ((p.id = i.prefatura_id)))
UNION ALL
 SELECT 'ctes'::text AS dataset,
    k.row_id,
    k.data_ref,
    jsonb_build_object('numero', k.numero_cte, 'chave', k.chave_cte, 'nf', k.nfs_txt, 'nfs', k.qtd_nfs, 'embarcador', k.embarcador, 'emissor', k.emissor, 'emissao', k.data_emissao, 'valor_frete', k.valor_frete, 'tipo_documento', k.tipo_documento) AS dados
   FROM ( SELECT min((c.id)::text) AS row_id,
            COALESCE((max(c.data_emissao)::timestamp AT TIME ZONE 'America/Sao_Paulo'), min(c.created_at)) AS data_ref,
            max(c.numero_cte) AS numero_cte, c.chave_cte,
            string_agg(DISTINCT c.numero_nf_referenciada, ', ') AS nfs_txt,
            count(DISTINCT COALESCE(c.nf_id::text, c.chave_nf_referenciada)) AS qtd_nfs,
            string_agg(DISTINCT nf.razao_social_emitente, ' / ') AS embarcador,
            max(c.razao_social_emitente) AS emissor,
            max(c.data_emissao) AS data_emissao,
            max(c.valor_frete) AS valor_frete,
            max(c.tipo_documento) AS tipo_documento
           FROM ctes c LEFT JOIN notas_fiscais nf ON nf.id = c.nf_id
          GROUP BY c.chave_cte) k;