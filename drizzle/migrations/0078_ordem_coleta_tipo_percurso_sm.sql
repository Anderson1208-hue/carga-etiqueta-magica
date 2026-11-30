ALTER TABLE public.ordens_coleta ADD COLUMN IF NOT EXISTS tipo_percurso text CHECK (tipo_percurso IN ('T1','T2'));
CREATE TABLE public.overhaul_sm_coleta (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ordem_coleta_id uuid NOT NULL REFERENCES public.ordens_coleta(id),
  placa text NOT NULL,
  data_rota date NOT NULL,
  tipo_percurso text NOT NULL CHECK (tipo_percurso IN ('T1','T2')),
  status text NOT NULL CHECK (status IN ('gerando','gerada','falha')),
  sm_numero text, rota_portal_id text, erro text, detalhes jsonb,
  criado_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.overhaul_sm_coleta TO authenticated;
GRANT ALL ON public.overhaul_sm_coleta TO service_role;
ALTER TABLE public.overhaul_sm_coleta ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Operadores ativos leem SM de coleta" ON public.overhaul_sm_coleta FOR SELECT TO authenticated USING ((SELECT public.is_active_operator()));
CREATE UNIQUE INDEX overhaul_sm_coleta_uma_gerando ON public.overhaul_sm_coleta (ordem_coleta_id) WHERE status = 'gerando';
CREATE INDEX overhaul_sm_coleta_ordem ON public.overhaul_sm_coleta (ordem_coleta_id, created_at DESC);