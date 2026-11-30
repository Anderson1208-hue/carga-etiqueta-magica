CREATE OR REPLACE FUNCTION public.fn_auto_link_cadastros_nf()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_emit_cnpj text; v_dest_cnpj text; v_dest_id uuid;
BEGIN
  v_emit_cnpj := REGEXP_REPLACE(COALESCE(NEW.cnpj_emitente, ''), '[^0-9]', '', 'g');
  v_dest_cnpj := REGEXP_REPLACE(COALESCE(NEW.cnpj_destinatario, ''), '[^0-9]', '', 'g');
  IF length(v_emit_cnpj) >= 11 THEN
    INSERT INTO public.embarcadores (cnpj, razao_social, ativo, rascunho)
    VALUES (v_emit_cnpj, COALESCE(NEW.razao_social_emitente, 'SEM RAZÃO SOCIAL'), true, true)
    ON CONFLICT (cnpj) DO NOTHING;
  END IF;
  IF length(v_dest_cnpj) >= 11 THEN
    INSERT INTO public.destinatarios (cnpj_cpf, razao_social, ativo, rascunho)
    VALUES (v_dest_cnpj, COALESCE(NEW.dest_razao_social, 'SEM RAZÃO SOCIAL'), true, true)
    ON CONFLICT (cnpj_cpf) DO NOTHING;
    BEGIN
      IF COALESCE(NEW.dest_logradouro,'') <> '' THEN
        SELECT id INTO v_dest_id FROM public.destinatarios WHERE cnpj_cpf = v_dest_cnpj;
        IF v_dest_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.destinatario_enderecos WHERE destinatario_id = v_dest_id) THEN
          INSERT INTO public.destinatario_enderecos (destinatario_id, logradouro, numero, bairro, cidade, uf, cep, principal, tipo_endereco, ativo)
          VALUES (v_dest_id, NEW.dest_logradouro, NEW.dest_numero, NEW.dest_bairro, NEW.dest_cidade, NEW.dest_uf, NEW.dest_cep, true, 'fiscal', true);
        END IF;
      END IF;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
  RETURN NEW;
END;
$function$;

INSERT INTO public.destinatario_enderecos (destinatario_id, logradouro, numero, bairro, cidade, uf, cep, principal, tipo_endereco, ativo)
SELECT DISTINCT ON (d.id) d.id, n.dest_logradouro, n.dest_numero, n.dest_bairro, n.dest_cidade, n.dest_uf, n.dest_cep, true, 'fiscal', true
FROM public.destinatarios d
JOIN public.notas_fiscais n ON REGEXP_REPLACE(COALESCE(n.cnpj_destinatario,''),'[^0-9]','','g') = d.cnpj_cpf
WHERE COALESCE(n.dest_logradouro,'') <> ''
  AND NOT EXISTS (SELECT 1 FROM public.destinatario_enderecos e WHERE e.destinatario_id = d.id)
ORDER BY d.id, n.created_at DESC, n.id DESC;