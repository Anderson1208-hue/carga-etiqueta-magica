CREATE TABLE public.docile_api_envios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nf_id uuid NOT NULL REFERENCES public.notas_fiscais(id) ON DELETE CASCADE,
  numero_nf text,
  chave_nfe text NOT NULL,
  cnpj_embarcador text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('entrega','canhoto','agendamento')),
  referencia text NOT NULL,
  origem_id uuid,
  data_evento text,
  recebedor_nome text,
  latitude numeric,
  longitude numeric,
  foto_path text,
  ambiente text NOT NULL DEFAULT 'qa' CHECK (ambiente = 'qa'),
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','enviando','enviado','erro')),
  tentativas integer NOT NULL DEFAULT 0,
  http_status integer,
  resposta text,
  enviado_em timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (nf_id, tipo, referencia, ambiente)
);
CREATE INDEX docile_api_envios_status_idx ON public.docile_api_envios (status, created_at, id);
CREATE INDEX docile_api_envios_created_idx ON public.docile_api_envios (created_at DESC, id);

GRANT SELECT ON public.docile_api_envios TO authenticated;
GRANT ALL ON public.docile_api_envios TO service_role;
ALTER TABLE public.docile_api_envios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Operadores ativos consultam envios Docile" ON public.docile_api_envios
  FOR SELECT TO authenticated USING ((SELECT public.is_active_operator()));

CREATE OR REPLACE FUNCTION public.docile_api_enfileirar(p_desde date)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total integer := 0;
  v_n integer;
BEGIN
  -- Entrega: baixa entregue de nota Docile (somente leitura das baixas)
  INSERT INTO public.docile_api_envios
    (nf_id, numero_nf, chave_nfe, cnpj_embarcador, tipo, referencia, origem_id, data_evento, recebedor_nome, latitude, longitude)
  SELECT n.id, n.numero_nf::text, n.chave_acesso, regexp_replace(n.cnpj_emitente, '\D', '', 'g'), 'entrega',
         to_char(b.registrado_em AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS'), b.id,
         to_char(b.registrado_em AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS'),
         b.recebedor_nome, b.latitude, b.longitude
  FROM public.baixas_entrega b
  JOIN public.notas_fiscais n ON n.id = b.nf_id
  WHERE b.status = 'entregue'
    AND b.registrado_em >= (p_desde::timestamp AT TIME ZONE 'America/Sao_Paulo')
    AND regexp_replace(n.cnpj_emitente, '\D', '', 'g') LIKE '94261534%'
    AND length(n.chave_acesso) = 44
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_total := v_total + v_n;

  -- Canhoto: foto original da baixa entregue
  INSERT INTO public.docile_api_envios
    (nf_id, numero_nf, chave_nfe, cnpj_embarcador, tipo, referencia, origem_id, data_evento, latitude, longitude, foto_path)
  SELECT n.id, n.numero_nf::text, n.chave_acesso, regexp_replace(n.cnpj_emitente, '\D', '', 'g'), 'canhoto',
         b.foto_path, b.id,
         to_char(b.registrado_em AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS'),
         b.latitude, b.longitude, b.foto_path
  FROM public.baixas_entrega b
  JOIN public.notas_fiscais n ON n.id = b.nf_id
  WHERE b.status = 'entregue'
    AND b.foto_path IS NOT NULL AND b.foto_path <> ''
    AND b.registrado_em >= (p_desde::timestamp AT TIME ZONE 'America/Sao_Paulo')
    AND regexp_replace(n.cnpj_emitente, '\D', '', 'g') LIKE '94261534%'
    AND length(n.chave_acesso) = 44
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_total := v_total + v_n;

  -- Agendamento: data gravada ou alterada desde o início
  INSERT INTO public.docile_api_envios
    (nf_id, numero_nf, chave_nfe, cnpj_embarcador, tipo, referencia, origem_id, data_evento)
  SELECT n.id, n.numero_nf::text, n.chave_acesso, regexp_replace(n.cnpj_emitente, '\D', '', 'g'), 'agendamento',
         a.data_agendamento::text, a.id, a.data_agendamento::text || 'T00:00:00'
  FROM public.agendamentos a
  JOIN public.notas_fiscais n ON n.id = a.nf_id
  WHERE a.data_agendamento IS NOT NULL
    AND a.updated_at >= (p_desde::timestamp AT TIME ZONE 'America/Sao_Paulo')
    AND regexp_replace(n.cnpj_emitente, '\D', '', 'g') LIKE '94261534%'
    AND length(n.chave_acesso) = 44
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_total := v_total + v_n;

  RETURN v_total;
END;
$$;
REVOKE ALL ON FUNCTION public.docile_api_enfileirar(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.docile_api_enfileirar(date) TO service_role;