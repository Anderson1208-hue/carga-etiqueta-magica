import { describe, expect, it } from "vitest";
import {
  agendaLiberadaPorDataPreparacao,
  agendamentoBloqueiaPreparacao,
  agendamentoPrioridadePreparacao,
  agendamentoExigeData,
  agendamentoLiberaParaDeposito,
  isReentregaStatus,
} from "./agendamento-status";

describe("exceção de expedição Natal 2026 na Preparação", () => {
  it.each(["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"])(
    "libera a agenda de 28/12 em %s sem mudar a data",
    (hoje) => expect(agendaLiberadaPorDataPreparacao("2026-12-28", "2026-12-24", hoje)).toBe(true),
  );

  it("não antecipa outras agendas nem ativa antes de 23/12", () => {
    for (const data of ["2026-12-25", "2026-12-26", "2026-12-27", "2026-12-29", "2027-01-04"]) {
      expect(agendaLiberadaPorDataPreparacao(data, "2026-12-24", "2026-12-23")).toBe(false);
    }
    expect(agendaLiberadaPorDataPreparacao("2026-12-28", "2026-12-23", "2026-12-22")).toBe(false);
  });

  it("preserva a liberação normal e encerra a exceção após 27/12", () => {
    expect(agendaLiberadaPorDataPreparacao("2026-12-24", "2026-12-24", "2026-12-23")).toBe(true);
    expect(agendaLiberadaPorDataPreparacao("2026-12-28", "2026-12-29", "2026-12-28")).toBe(true);
    expect(agendaLiberadaPorDataPreparacao("2026-12-28", "2026-12-24", "2026-12-28")).toBe(false);
  });

  it("não transforma nota cancelada em nota disponível", () => {
    const liberada = !agendamentoBloqueiaPreparacao("NOTA CANCELADA") &&
      agendaLiberadaPorDataPreparacao("2026-12-28", "2026-12-24", "2026-12-23");
    expect(liberada).toBe(false);
  });
});

describe("novos status de agendamento", () => {
  it("Nota cancelada não exige data, bloqueia a Preparação e preserva o veículo", () => {
    expect(agendamentoExigeData("NOTA CANCELADA")).toBe(false);
    expect(agendamentoBloqueiaPreparacao("NOTA CANCELADA")).toBe(true);
    expect(agendamentoLiberaParaDeposito("NOTA CANCELADA")).toBe(false);
    expect(agendamentoPrioridadePreparacao("NOTA CANCELADA")).toBe(false);
    expect(isReentregaStatus("NOTA CANCELADA")).toBe(false);
  });

  it.each(["REENTREGA COM CUSTO", "REENTREGA SEM CUSTO"])(
    "%s não exige data, mas segue o fluxo de reentrega",
    (status) => {
      expect(isReentregaStatus(status)).toBe(true);
      expect(agendamentoExigeData(status)).toBe(false);
      expect(agendamentoLiberaParaDeposito(status)).toBe(true);
      expect(agendamentoBloqueiaPreparacao(status)).toBe(false);
    },
  );

  it.each(["SINISTRO"])(
    "%s não exige data nem libera a NF para programação",
    (status) => {
      expect(agendamentoExigeData(status)).toBe(false);
      expect(agendamentoLiberaParaDeposito(status)).toBe(false);
      expect(agendamentoBloqueiaPreparacao(status)).toBe(true);
    },
  );

  it("Falta Direta do CD não exige data nem libera a NF para programação", () => {
    expect(agendamentoExigeData("FALTA DIRETA DO CD")).toBe(false);
    expect(agendamentoLiberaParaDeposito("FALTA DIRETA DO CD")).toBe(false);
    expect(agendamentoBloqueiaPreparacao("FALTA DIRETA DO CD")).toBe(true);
  });

  it("preserva as regras da reentrega e do agendamento atuais", () => {
    expect(agendamentoExigeData("REENTREGA")).toBe(true);
    expect(agendamentoExigeData("AGENDAMENTO")).toBe(true);
    expect(agendamentoBloqueiaPreparacao("AGUARDANDO REAGENDA")).toBe(true);
    expect(agendamentoBloqueiaPreparacao("ENTREGA IMEDIATA AGUARDANDO DEFINIÇÃO")).toBe(false);
  });

  it.each(["AGUARDANDO AGENDA", "PERDA DE AGENDAMENTO, AGUARDANDO NOVA AGENDA"])(
    "%s fica prioritária e liberada para seleção na Preparação",
    (status) => {
      expect(agendamentoPrioridadePreparacao(status)).toBe(true);
      expect(agendamentoBloqueiaPreparacao(status)).toBe(false);
    },
  );

  it.each(["AGUARDANDO REAGENDA", "DEVOLUCAO", "FALTA DIRETA DO CD", "SINISTRO"])(
    "%s mantém o bloqueio e não recebe prioridade",
    (status) => {
      expect(agendamentoPrioridadePreparacao(status)).toBe(false);
      expect(agendamentoBloqueiaPreparacao(status)).toBe(true);
    },
  );
});
