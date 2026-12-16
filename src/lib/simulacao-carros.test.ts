import { describe, expect, it } from "vitest";
import { agruparNotasPorCliente, filtrarClientes, somarNotas, type NotaSimulacao } from "./simulacao-carros";

const nota = (id: string, extra: Partial<NotaSimulacao> = {}): NotaSimulacao => ({
  id, numero_nf: id, dest_razao_social: "Mercado A", cnpj_destinatario: "11.111.111/0001-11",
  dest_bairro: "Centro", dest_cidade: "Rio de Janeiro", dest_cep: null, dest_logradouro: null, dest_numero: null,
  peso_bruto: 100, volume_m3: 2, qtd_volumes: null, itens_nf: [{ q_com: 10, x_prod: "Produto" }], ...extra,
});

describe("simulação manual de carros", () => {
  it("abre as notas por cliente, em ordem numérica", () => {
    const clientes = agruparNotasPorCliente([
      nota("10"), nota("9"),
      nota("3", { dest_razao_social: "Mercado B", cnpj_destinatario: "22222222000122" }),
    ]);
    expect(clientes).toHaveLength(2);
    const a = clientes.find(c => c.destinatario === "Mercado A")!;
    expect(a.notas.map(n => n.numero)).toEqual(["9", "10"]);
  });

  it("soma caixas, peso e m³ das notas escolhidas e conta as sem m³", () => {
    const [cliente] = agruparNotasPorCliente([nota("1"), nota("2", { volume_m3: null, peso_bruto: 50 })]);
    expect(somarNotas(cliente.notas)).toEqual({ notas: 2, caixas: 20, peso: 150, volume: 2, semVolume: 1 });
  });

  it("retira das disponíveis as notas já colocadas em um veículo", () => {
    const clientes = agruparNotasPorCliente([
      nota("1"), nota("2"),
      nota("3", { dest_razao_social: "Mercado B", cnpj_destinatario: "22222222000122" }),
    ]);
    const noCarro = new Set(["1", "3"]);
    const disponiveis = filtrarClientes(clientes, id => !noCarro.has(id));
    expect(disponiveis).toHaveLength(1);
    expect(disponiveis[0].notas.map(n => n.numero)).toEqual(["2"]);
  });
});
