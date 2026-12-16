import { describe, expect, it } from "vitest";
import { montarPayload, podeEnviarCanhoto, urlDocile, type EnvioDocile } from "../../supabase/functions/docile-api/regras";

const base: EnvioDocile = {
  id: "1", nf_id: "nf1", numero_nf: "123", chave_nfe: "4".repeat(44), cnpj_embarcador: "94261534000204",
  tipo: "entrega", data_evento: "2026-12-16T10:30:00", recebedor_nome: "Maria", latitude: -22.9, longitude: -43.2, foto_path: null,
};

describe("regras da API Docile", () => {
  it("usa somente o ambiente de testes e a rota própria de cada tipo", () => {
    expect(urlDocile("entrega")).toBe("https://gatewayhodie.runteccorp.com/gatewayqa/hodiegatewayapiisapi.dll/nfe/entrega");
    expect(urlDocile("canhoto")).toMatch(/\/gatewayqa\/.*\/nfe\/canhoto$/);
    expect(urlDocile("agendamento")).toMatch(/\/gatewayqa\/.*\/nfe\/agendamento$/);
  });

  it("entrega leva a data da entrega e os CNPJs sem formatação", () => {
    expect(montarPayload(base)).toEqual([{ embarcador: "94261534000204", notas: [{
      data_entrega: "2026-12-16T10:30:00", recebedor_nome: "Maria", chave: "4".repeat(44),
      transportadora: "31598974000142", latitude: -22.9, longitude: -43.2,
    }] }]);
  });

  it("agendamento leva a data do agendamento e omite coordenadas ausentes", () => {
    const p = montarPayload({ ...base, tipo: "agendamento", data_evento: "2026-12-23T00:00:00", latitude: null, longitude: null }) as any[];
    expect(p[0].notas[0]).toEqual({ data_agendamento: "2026-12-23T00:00:00", chave: "4".repeat(44), transportadora: "31598974000142" });
  });

  it("canhoto exige imagem e só segue depois da entrega aceita", () => {
    expect(() => montarPayload({ ...base, tipo: "canhoto" })).toThrow();
    const p = montarPayload({ ...base, tipo: "canhoto" }, "QUJD") as any[];
    expect(p[0].notas[0].canhoto_nome).toBe("canhoto-NF123.jpg");
    expect(podeEnviarCanhoto("nf1", new Set())).toBe(false);
    expect(podeEnviarCanhoto("nf1", new Set(["nf1"]))).toBe(true);
  });
});
