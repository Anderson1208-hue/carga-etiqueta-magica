import { somarNotas, type ClienteSimulacao } from "./simulacao-carros";

/** Agrupa apenas os clientes recebidos, sem mudar notas ou a montagem manual. */
export function agruparClientesPorMr(clientes: ClienteSimulacao[]) {
  const grupos = new Map<number, ClienteSimulacao[]>();
  for (const cliente of clientes) {
    const grupo = grupos.get(cliente.macroRegiao) || [];
    grupo.push(cliente);
    grupos.set(cliente.macroRegiao, grupo);
  }
  return Array.from(grupos, ([macroRegiao, clientes]) => ({
    macroRegiao, clientes, total: somarNotas(clientes.flatMap(c => c.notas)),
  })).sort((a, b) => a.macroRegiao - b.macroRegiao);
}

export interface Ponto {
  lat: number;
  lng: number;
}

/** Centro de distribuição usado como ponto de partida da simulação. */
export const CD_PADRAO: Ponto = { lat: -22.8783, lng: -43.3367 };

export function haversineKm(a: Ponto, b: Ponto): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Ordena pelo vizinho mais próximo a partir da origem; itens sem coordenada ficam no fim, na ordem original. */
export function ordenarPorProximidade<T>(origem: Ponto, itens: T[], coord: (item: T) => Ponto | null | undefined): T[] {
  const restantes = itens.filter(i => coord(i));
  const semCoordenada = itens.filter(i => !coord(i));
  const ordenados: T[] = [];
  let atual = origem;
  while (restantes.length > 0) {
    let melhor = 0;
    for (let i = 1; i < restantes.length; i++) {
      if (haversineKm(atual, coord(restantes[i])!) < haversineKm(atual, coord(restantes[melhor])!)) melhor = i;
    }
    const [proximo] = restantes.splice(melhor, 1);
    ordenados.push(proximo);
    atual = coord(proximo)!;
  }
  return [...ordenados, ...semCoordenada];
}

/** Distância em linha reta saindo da origem e passando pelas paradas na ordem dada; paradas sem coordenada são puladas. */
export function distanciaRotaKm(origem: Ponto, paradas: (Ponto | null | undefined)[]): number {
  let total = 0;
  let atual = origem;
  for (const p of paradas) {
    if (!p) continue;
    total += haversineKm(atual, p);
    atual = p;
  }
  return total;
}

/** Move um item uma posição para cima (-1) ou para baixo (+1); fora dos limites devolve a lista como está. */
export function moverItem<T>(lista: T[], indice: number, delta: -1 | 1): T[] {
  const destino = indice + delta;
  if (indice < 0 || indice >= lista.length || destino < 0 || destino >= lista.length) return lista;
  const nova = [...lista];
  [nova[indice], nova[destino]] = [nova[destino], nova[indice]];
  return nova;
}
