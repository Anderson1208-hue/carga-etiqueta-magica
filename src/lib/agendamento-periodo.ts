/** Filter date-only values before the list limit, without UTC conversion. */
export function aplicarPeriodoAgendamento<T extends { gte: (campo: string, valor: string) => T; lte: (campo: string, valor: string) => T }>(query: T, inicio: string, fim: string): T {
  if (inicio) query = query.gte("data_agendamento", inicio);
  if (fim) query = query.lte("data_agendamento", fim);
  return query;
}