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

/** Linha reta da última parada localizada de volta à origem; sem parada localizada, zero. */
export function retornoKm(origem: Ponto, paradas: (Ponto | null | undefined)[]): number {
  const validas = paradas.filter(Boolean) as Ponto[];
  return validas.length ? haversineKm(validas[validas.length - 1], origem) : 0;
}

export interface PercursoRuas {
  /** Da origem até a última parada, pelas ruas. */
  idaKm: number;
  /** Da última parada de volta à origem, pelas ruas. */
  voltaKm: number;
  /** Traçado [lat, lng] do percurso completo, para o mapa. */
  linha: [number, number][];
}

/** Endereço da consulta de percurso: origem, paradas na ordem dada e retorno à origem. Só leitura. */
export function urlPercursoOsrm(origem: Ponto, paradas: Ponto[]): string {
  const pontos = [origem, ...paradas, origem].map(p => `${p.lng},${p.lat}`).join(";");
  return `https://router.project-osrm.org/route/v1/driving/${pontos}?overview=full&geometries=geojson`;
}

/** Lê a resposta do serviço de percurso; o último trecho é a volta. Resposta inválida devolve null (a tela cai na linha reta). */
export function lerPercursoOsrm(json: any): PercursoRuas | null {
  const rota = json?.code === "Ok" ? json.routes?.[0] : null;
  const trechos: number[] = Array.isArray(rota?.legs) ? rota.legs.map((l: any) => Number(l?.distance)) : [];
  if (trechos.length < 2 || trechos.some(m => !Number.isFinite(m) || m < 0)) return null;
  const voltaKm = trechos[trechos.length - 1] / 1000;
  const idaKm = trechos.slice(0, -1).reduce((t, m) => t + m, 0) / 1000;
  const linha = (Array.isArray(rota.geometry?.coordinates) ? rota.geometry.coordinates : [])
    .filter((c: any) => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]))
    .map((c: number[]) => [c[1], c[0]] as [number, number]);
  return { idaKm, voltaKm, linha };
}

/** Move um item uma posição para cima (-1) ou para baixo (+1); fora dos limites devolve a lista como está. */
export function moverItem<T>(lista: T[], indice: number, delta: -1 | 1): T[] {
  const destino = indice + delta;
  if (indice < 0 || indice >= lista.length || destino < 0 || destino >= lista.length) return lista;
  const nova = [...lista];
  [nova[indice], nova[destino]] = [nova[destino], nova[indice]];
  return nova;
}
