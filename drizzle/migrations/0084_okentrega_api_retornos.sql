CREATE TABLE public.okentrega_api_retornos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultado_em timestamptz NOT NULL DEFAULT now(),
  http_status integer,
  total integer NOT NULL DEFAULT 0,
  atualizados integer NOT NULL DEFAULT 0,
  nao_encontrados integer NOT NULL DEFAULT 0,
  itens jsonb,
  erro text
);
CREATE INDEX okentrega_api_retornos_consultado_idx ON public.okentrega_api_retornos (consultado_em DESC);
ALTER TABLE public.okentrega_api_retornos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins leem retornos API OK Entrega" ON public.okentrega_api_retornos FOR SELECT TO authenticated USING ((SELECT public.is_admin()));