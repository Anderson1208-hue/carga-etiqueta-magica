CREATE OR REPLACE FUNCTION public.fn_produtos_auto_cadastro_nf()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  BEGIN
    INSERT INTO produtos (codigo, descricao, cnpj_embarcador, origem_cadastro)
    SELECT DISTINCT ON (x.r, x.c) x.c_prod, x.x_prod, x.cnpj, 'nf_importada'
    FROM (
      SELECT left(regexp_replace(n.cnpj_emitente,'\D','','g'),8) r, ltrim(btrim(i.c_prod),'0') c,
             btrim(i.c_prod) c_prod, btrim(i.x_prod) x_prod, regexp_replace(n.cnpj_emitente,'\D','','g') cnpj
      FROM novos i JOIN notas_fiscais n ON n.id = i.nf_id
      WHERE coalesce(btrim(i.c_prod),'') <> '' AND coalesce(btrim(i.x_prod),'') <> ''
    ) x
    WHERE NOT EXISTS (
      SELECT 1 FROM produtos p
      WHERE left(regexp_replace(coalesce(p.cnpj_embarcador,''),'\D','','g'),8) = x.r
        AND (ltrim(btrim(p.codigo),'0') = x.c OR ltrim(btrim(coalesce(p.codigo_alternativo,'')),'0') = x.c)
    )
    ORDER BY x.r, x.c;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'auto cadastro produtos falhou: %', SQLERRM;
  END;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS tg_produtos_auto_cadastro_nf ON public.itens_nf;
CREATE TRIGGER tg_produtos_auto_cadastro_nf
AFTER INSERT ON public.itens_nf
REFERENCING NEW TABLE AS novos
FOR EACH STATEMENT EXECUTE FUNCTION public.fn_produtos_auto_cadastro_nf();