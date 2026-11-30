import { supabase } from "@/integrations/supabase/client";

/**
 * Marca como REENTREGA as NFs que já tiveram baixa do motorista com ocorrência
 * "reentrega" (tentativa anterior), mesmo sem status de reentrega no Agendamento.
 * Não sobrescreve observações vindas do Agendamento.
 */
export async function marcarReentregasPorBaixa(map: Map<string, string>, nfIds: string[]) {
  const ids = Array.from(new Set(nfIds.filter(Boolean)));
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabase
      .from("baixas_entrega")
      .select("nf_id")
      .in("nf_id", ids.slice(i, i + 200))
      .eq("ocorrencia", "reentrega")
      .limit(2000);
    if (error) throw error;
    (data || []).forEach((b: any) => {
      if (b.nf_id && !map.has(b.nf_id)) map.set(b.nf_id, "");
    });
  }
}
