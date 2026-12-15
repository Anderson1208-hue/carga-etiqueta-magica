import { describe, expect, it } from "vitest";
import { aplicarPeriodoAgendamento, filtroEmbarcadorAgendamento } from "./agendamento-periodo";

function consulta(datas: (string | null)[]) {
  return {
    datas,
    gte(_campo: string, valor: string) { this.datas = this.datas.filter(d => d !== null && d >= valor); return this; },
    lte(_campo: string, valor: string) { this.datas = this.datas.filter(d => d !== null && d <= valor); return this; },
  };
}
describe("período da agenda", () => {
  const datas = [null, "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"];
  it("inclui os dois limites e exclui agendas sem data", () => {
    expect(aplicarPeriodoAgendamento(consulta(datas), "2026-12-15", "2026-12-16").datas).toEqual(["2026-12-15", "2026-12-16"]);
  });
  it("permite consultar um único dia", () => {
    expect(aplicarPeriodoAgendamento(consulta(datas), "2026-12-15", "2026-12-15").datas).toEqual(["2026-12-15"]);
  });
  it("aceita só início ou só fim", () => {
    expect(aplicarPeriodoAgendamento(consulta(datas), "2026-12-16", "").datas).toEqual(["2026-12-16", "2026-12-17"]);
    expect(aplicarPeriodoAgendamento(consulta(datas), "", "2026-12-15").datas).toEqual(["2026-12-14", "2026-12-15"]);
  });
  it("sem período preserva todos os registros, inclusive sem data", () => {
    expect(aplicarPeriodoAgendamento(consulta(datas), "", "").datas).toEqual(datas);
  });
});

describe("embarcador da agenda", () => {
  it("filtra pelo CNPJ do emitente da NF, com e sem máscara", () => {
    expect(filtroEmbarcadorAgendamento("70940994008277")).toEqual({ campo: "notas_fiscais.cnpj_emitente", valores: ["70.940.994/0082-77", "70940994008277"] });
  });
  it("todos não restringe os registros", () => {
    expect(filtroEmbarcadorAgendamento("todos")).toBeNull();
  });
});