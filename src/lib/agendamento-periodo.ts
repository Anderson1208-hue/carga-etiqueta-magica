/** Filter date-only values before the list limit, without UTC conversion. */
export function aplicarPeriodoAgendamento<T extends { gte: (campo: string, valor: string) => T; lte: (campo: string, valor: string) => T }>(query: T, inicio: string, fim: string): T {
  if (inicio) query = query.gte("data_agendamento", inicio);
  if (fim) query = query.lte("data_agendamento", fim);
  return query;
}

/** Use the invoice shipper, not the carrier named on its CT-e. Invoices store the CNPJ masked and the shipper register stores digits only, so match both. */
export function filtroEmbarcadorAgendamento(cnpj: string) {
  if (cnpj === "todos") return null;
  const d = cnpj.replace(/\D/g, "");
  const mascarado = d.length === 14 ? `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}` : cnpj;
  return { campo: "notas_fiscais.cnpj_emitente", valores: Array.from(new Set([mascarado, d, cnpj])) };
}
