import { describe, expect, it } from "vitest";
import { CD_PADRAO, distanciaRotaKm, haversineKm, moverItem, ordenarPorProximidade } from "./simulacao-rota";

const perto = { id: "perto", p: { lat: -22.88, lng: -43.34 } };
const medio = { id: "medio", p: { lat: -22.95, lng: -43.4 } };
const longe = { id: "longe", p: { lat: -21.3, lng: -41.1 } };
const semCoord = { id: "sem", p: null };

describe("simulação de rota", () => {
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
});
