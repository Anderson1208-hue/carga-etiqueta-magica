import { describe, expect, it } from "vitest";
import { agruparClientesPorMr, CD_PADRAO, distanciaRotaKm, haversineKm, lerPercursoOsrm, moverItem, ordenarPorProximidade, retornoKm, urlPercursoOsrm } from "./simulacao-rota";
import { filtrarClientes, type ClienteSimulacao } from "./simulacao-carros";

const perto = { id: "perto", p: { lat: -22.88, lng: -43.34 } };
const medio = { id: "medio", p: { lat: -22.95, lng: -43.4 } };
const longe = { id: "longe", p: { lat: -21.3, lng: -41.1 } };
const semCoord = { id: "sem", p: null };

describe("simulação de rota", () => {
  it("agrupa por MR em ordem e soma só as notas disponíveis sem alterar os clientes", () => {
    const cliente = (chave: string, macroRegiao: number): ClienteSimulacao => ({
      chave, macroRegiao, destinatario: chave, bairro: "Centro", cidade: "RJ",
      notas: [{ id: chave, numero: chave, embarcador: "IBAC", caixas: 5, peso: 20, volume: 2, semVolume: false }],
    });
    const clientes = [cliente("a", 3), cliente("b", 1), cliente("c", 3), cliente("d", 0)];
    const original = structuredClone(clientes);
    const grupos = agruparClientesPorMr(filtrarClientes(clientes, id => id !== "a"));
    expect(grupos.map(g => g.macroRegiao)).toEqual([0, 1, 3]);
    expect(grupos[2].clientes.map(c => c.chave)).toEqual(["c"]);
    expect(grupos[2].total).toEqual({ notas: 1, caixas: 5, peso: 20, volume: 2, semVolume: 0 });
    expect(agruparClientesPorMr(clientes)[2].total.notas).toBe(2);
    expect(agruparClientesPorMr([])).toEqual([]);
    expect(clientes).toEqual(original);
  });
  it("ordena as paradas da mais próxima para a mais distante a partir do CD e deixa as sem coordenada no fim", () => {
    const ordem = ordenarPorProximidade(CD_PADRAO, [semCoord, longe, perto, medio], i => i.p).map(i => i.id);
    expect(ordem).toEqual(["perto", "medio", "longe", "sem"]);
  });

  it("soma a distância na ordem das paradas e pula as sem coordenada", () => {
    const esperado = haversineKm(CD_PADRAO, perto.p) + haversineKm(perto.p, longe.p);
    expect(distanciaRotaKm(CD_PADRAO, [perto.p, null, longe.p])).toBeCloseTo(esperado, 6);
    expect(distanciaRotaKm(CD_PADRAO, [])).toBe(0);
  });

  it("calcula cerca de 111 km por grau de latitude", () => {
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.19, 1);
  });

  it("move uma parada sem alterar a lista original e respeita os limites", () => {
    const lista = ["a", "b", "c"];
    expect(moverItem(lista, 0, 1)).toEqual(["b", "a", "c"]);
    expect(moverItem(lista, 2, -1)).toEqual(["a", "c", "b"]);
    expect(moverItem(lista, 0, -1)).toBe(lista);
    expect(moverItem(lista, 2, 1)).toBe(lista);
    expect(lista).toEqual(["a", "b", "c"]);
  });
  it("separa ida e volta ao CD no percurso pelas ruas e cai na linha reta quando a resposta é inválida", () => {
    const p = lerPercursoOsrm({ code: "Ok", routes: [{ legs: [{ distance: 12000 }, { distance: 8000 }, { distance: 15000 }], geometry: { coordinates: [[-43.3, -22.8], [-43.4, -22.9]] } }] });
    expect(p).toEqual({ idaKm: 20, voltaKm: 15, linha: [[-22.8, -43.3], [-22.9, -43.4]] });
    expect(lerPercursoOsrm({ code: "NoRoute" })).toBeNull();
    expect(lerPercursoOsrm({ code: "Ok", routes: [{ legs: [{ distance: 5 }] }] })).toBeNull();
    expect(lerPercursoOsrm(null)).toBeNull();
  });
  it("consulta o percurso saindo do CD e voltando a ele, e mede a volta em linha reta a partir da última parada localizada", () => {
    const url = urlPercursoOsrm(CD_PADRAO, [perto.p, medio.p]);
    expect(url).toContain("/-43.3367,-22.8783;-43.34,-22.88;-43.4,-22.95;-43.3367,-22.8783?");
    expect(retornoKm(CD_PADRAO, [perto.p, null, medio.p, null])).toBeCloseTo(haversineKm(medio.p, CD_PADRAO), 6);
    expect(retornoKm(CD_PADRAO, [null])).toBe(0);
  });
});
