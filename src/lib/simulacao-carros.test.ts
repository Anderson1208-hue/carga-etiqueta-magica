import { describe, expect, it } from "vitest";
import { agruparEntregas, simularCarros, type NotaSimulacao } from "./simulacao-carros";

function nf(parcial: Partial<NotaSimulacao>): NotaSimulacao {
  return {
    id: crypto.randomUUID(), numero_nf: "1", dest_razao_social: "Cliente", cnpj_destinatario: "123",
    dest_bairro: "Centro", dest_cidade: "Rio de Janeiro", dest_cep: "20000000", dest_logradouro: "Rua A", dest_numero: "1",
    peso_bruto: 100, volume_m3: 10, qtd_volumes: null, itens_nf: [{ q_com: 1, x_prod: "Produto" }], ...parcial,
  };
}

describe("simulação de carros", () => {
  it("junta notas do mesmo destinatário e preserva suas caixas", () => {
    const entregas = agruparEntregas([nf({ numero_nf: "10" }), nf({ id: "2", numero_nf: "2", itens_nf: [{ q_com: 2 }] })]);
    expect(entregas).toHaveLength(1);
    expect(entregas[0].nfs).toEqual(["2", "10"]);
    expect(entregas[0].caixas).toBe(3);
    expect(entregas[0].volume).toBe(20);
  });

  it("abre outro carro ao atingir m³ ou peso", () => {
    const notas = [nf({ cnpj_destinatario: "1", volume_m3: 20 }), nf({ id: "2", cnpj_destinatario: "2", volume_m3: 20 })];
    expect(simularCarros(notas, 30, 8000)).toHaveLength(2);
    const porPeso = [nf({ cnpj_destinatario: "1", peso_bruto: 5000 }), nf({ id: "2", cnpj_destinatario: "2", peso_bruto: 5000 })];
    expect(simularCarros(porPeso, 30, 8000)).toHaveLength(2);
  });

  it("não mistura macro regiões no mesmo carro", () => {
    const notas = [nf({ cnpj_destinatario: "1" }), nf({ id: "2", cnpj_destinatario: "2", dest_bairro: "Copacabana" })];
    const carros = simularCarros(notas, 30, 8000);
    expect(carros).toHaveLength(2);
    expect(carros.map(c => c.macroRegiao)).toEqual([1, 2]);
  });

  it("sinaliza nota sem cubagem sem inventar volume", () => {
    const entregas = agruparEntregas([nf({ volume_m3: null })]);
    expect(entregas[0].semVolume).toBe(1);
    expect(entregas[0].volume).toBe(0);
  });

  it("mantém nota acima da capacidade em carro próprio", () => {
    const carros = simularCarros([nf({ volume_m3: 35 })], 30, 8000);
    expect(carros).toHaveLength(1);
    expect(carros[0].volume).toBe(35);
  });

  it("divide as notas de um mesmo cliente entre carros quando necessário", () => {
    const notas = [20, 20, 10].map((volume, i) => nf({ id: String(i), numero_nf: String(i + 1), volume_m3: volume }));
    const carros = simularCarros(notas, 30, 8000);
    expect(carros).toHaveLength(2);
    expect(carros[0].entregas[0].nfs).toHaveLength(2);
    expect(carros[1].entregas[0].nfs).toHaveLength(1);
  });
});
