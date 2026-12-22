import { describe, expect, it } from "vitest";
import {
  agendamentoBloqueiaPreparacao,
  agendamentoPrioridadePreparacao,
  agendamentoExigeData,
  agendamentoLiberaParaDeposito,
  isReentregaStatus,
} from "./agendamento-status";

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
