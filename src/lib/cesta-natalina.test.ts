import { describe, it, expect } from "vitest";
import { itensConferencia, itensNotaDeCarga, itensParaEtiquetas, caixasNf } from "./cesta-natalina";

const x = (i: { x: string; q: number }) => i.x;
const q = (i: { x: string; q: number }) => i.q;

describe("cesta natalina", () => {
  const cesta = [
    { x: "Emb. Cesta Bauducco 15 Itens", q: 150 },
    { x: "Panettone B. 400g", q: 150 },
    { x: "Cookies", q: 150 },
  ];
  it("NF de cesta mantém só a embalagem", () => {
    expect(itensConferencia(cesta, x)).toEqual([cesta[0]]);
  });
  it("NF 766962: cesta com 25 volumes sai 25 caixas", () => {
    const r = itensNotaDeCarga(cesta, x, q, 25);
    expect(r).toHaveLength(1);
    expect(r[0].qtdCaixas).toBe(25);
  });
  it("NF normal mantém todos os itens e quantidades", () => {
    const r = itensNotaDeCarga([{ x: "Panettone", q: 10 }, { x: "Cookies", q: 5 }], x, q, 3);
    expect(r.map((i) => i.qtdCaixas)).toEqual([10, 5]);
  });
});

import { caixasNf as _caixasNf } from "./cesta-natalina";
import { it as _it, expect as _expect } from "vitest";
_it("NF de cesta conta o total de caixas da nota no resumo (NF 767027 = 18)", () => {
  const itens = [{ q_com: 108, x_prod: "EMB. CESTA BAUDUCCO 15 ITENS" }, ...Array.from({ length: 7 }, () => ({ q_com: 108, x_prod: "PANETTONE" }))];
  _expect(_caixasNf({ itens_nf: itens, qtd_volumes: 18 })).toBe(18);
  _expect(_caixasNf({ itens_nf: [{ q_com: 5, x_prod: "WAFER" }], qtd_volumes: 2 })).toBe(5);
});

describe("caixa natalina corporativa", () => {
  const itens = [
    { x_prod: "BISCOITO COBERTO AO LEITE 100GX15UN", q_com: 15 },
    { x_prod: "PANETTONE GOTAS 450GX18UN", q_com: 15 },
    { x_prod: "CAIXA NATALINA CORPORATIVA P 1,13KG", q_com: 5 },
  ];
  it("conta só as caixas, sem os produtos de dentro", () => {
    expect(caixasNf({ itens_nf: itens, qtd_volumes: null })).toBe(5);
    expect(caixasNf({ itens_nf: itens, qtd_volumes: 80 })).toBe(5);
  });
  it("Nota de Carga mostra só a linha da caixa com a quantidade dela", () => {
    const r = itensNotaDeCarga(itens, (i) => i.x_prod, (i) => i.q_com, null);
    expect(r).toHaveLength(1);
    expect(r[0].qtdCaixas).toBe(5);
  });
  it("nota comum continua contando todos os itens", () => {
    expect(caixasNf({ itens_nf: itens.slice(0, 2), qtd_volumes: null })).toBe(30);
  });
  it("gera etiquetas somente para o código da caixa natalina", () => {
    expect(itensParaEtiquetas(itens, (i) => i.x_prod)).toEqual([itens[2]]);
  });
  it("mantém a geração de etiquetas das demais notas", () => {
    const cestaAntiga = [{ x: "Emb. Cesta Bauducco 15 Itens", q: 10 }, { x: "Panettone", q: 10 }];
    expect(itensParaEtiquetas(itens.slice(0, 2), (i) => i.x_prod)).toEqual(itens.slice(0, 2));
    expect(itensParaEtiquetas(cestaAntiga, (i) => i.x)).toEqual(cestaAntiga);
  });
  it("NF 4645701: caixa natalina abreviada (CORP CORINGA) também é cesta, 2 caixas", () => {
    const nf = [
      { x_prod: "PANETTONE GOTAS 450GX18UN", q_com: 6 },
      { x_prod: "TAB CHOC LACREME AO LEITE 100GX38UN", q_com: 6 },
      { x_prod: "CAIXA NATALINA CORP CORINGA 1,18KGX3UN", q_com: 2 },
    ];
    expect(caixasNf({ itens_nf: nf, qtd_volumes: null })).toBe(2);
    expect(itensParaEtiquetas(nf, (i) => i.x_prod)).toEqual([nf[2]]);
  });
  it("totalizado da NF 4645749 mantém somente as 40 cestas", () => {
    const itensReais = [
      { x_prod: "BISCOITO COBERTO AO LEITE 100GX15UN", q_com: 120 },
      { x_prod: "PANETTONE GOTAS 450GX18UN", q_com: 120 },
      { x_prod: "PANETTONE FRUTAS 450GX18UN", q_com: 120 },
      { x_prod: "CX BOMB CHOC ESTREL NATAL CARAM 106X24UN", q_com: 120 },
      { x_prod: "MINI CUBO TRUF CHOC ENFEI NATAL 27GX24UN", q_com: 120 },
      { x_prod: "CAIXA NATALINA CORPORATIVA P 1,13KG", q_com: 40 },
    ];
    const r = itensNotaDeCarga(itensReais, (i) => i.x_prod, (i) => i.q_com, null);
    expect(r).toHaveLength(1);
    expect(r[0].qtdCaixas).toBe(40);
  });
  it("NF 4645803: produto avulso em CX mantém etiqueta e caixa; conteúdo em UN não", () => {
    const nf = [
      { x_prod: "TAB CHOC LACREME AO LEITE 100GX38UN", q_com: 6, u_com: "UN" },
      { x_prod: "PANETTONE GOTAS 450GX18UN", q_com: 6, u_com: "UN" },
      { x_prod: "BISCOITO WAFER COB MIL FOLHAS 120GX14UN", q_com: 1, u_com: "CX" },
      { x_prod: "CAIXA NATALINA CORP CORINGA 1,18KGX3UN", q_com: 2, u_com: "CX" },
    ];
    expect(itensParaEtiquetas(nf, (i) => i.x_prod)).toEqual([nf[2], nf[3]]);
    expect(caixasNf({ itens_nf: nf, qtd_volumes: null })).toBe(3);
    expect(itensNotaDeCarga(nf, (i) => i.x_prod, (i) => i.q_com, null).map((r) => r.qtdCaixas)).toEqual([1, 2]);
  });
});
