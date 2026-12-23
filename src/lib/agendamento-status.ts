export const STATUS_REENTREGA = [
  "REENTREGA",
  "REENTREGA COM CUSTO",
  "REENTREGA SEM CUSTO",
] as const;

export type AgendamentoStatus =
  | "AGENDAMENTO"
  | "AGUARDANDO AGENDA"
  | "AGUARDANDO REAGENDA"
  | "ENTREGA IMEDIATA AGUARDANDO DEFINIÇÃO"
  | (typeof STATUS_REENTREGA)[number]
  | "PERDA DE AGENDAMENTO, AGUARDANDO NOVA AGENDA"
  | "FALTA DIRETA DO CD"
  | "SINISTRO"
  | "NOTA CANCELADA"
  | "DEVOLUCAO";

export function isReentregaStatus(status: string | null | undefined): boolean {
  return !!status && STATUS_REENTREGA.includes(status as (typeof STATUS_REENTREGA)[number]);
}

export function agendamentoExigeData(status: string | null | undefined): boolean {
  return status === "AGENDAMENTO" || status === "REENTREGA";
}

export function agendamentoLiberaParaDeposito(status: string | null | undefined): boolean {
  return status === "AGENDAMENTO" || isReentregaStatus(status);
}

export function agendamentoBloqueiaPreparacao(status: string | null | undefined): boolean {
  return !!status && [
    "AGUARDANDO REAGENDA",
    "DEVOLUCAO",
    "FALTA DIRETA DO CD",
    "SINISTRO",
    "NOTA CANCELADA",
  ].includes(status);
}

export function agendamentoPrioridadePreparacao(status: string | null | undefined): boolean {
  return status === "AGUARDANDO AGENDA" || status === "PERDA DE AGENDAMENTO, AGUARDANDO NOVA AGENDA";
}

// Exceção operacional exclusiva da Preparação; não altera o calendário RJ.
export function agendaLiberadaPorDataPreparacao(
  dataAgenda: string,
  limiteNormal: string,
  hoje: string,
): boolean {
  return dataAgenda <= limiteNormal || (
    dataAgenda === "2026-12-28" &&
    hoje >= "2026-12-23" && hoje <= "2026-12-27"
  );
}
