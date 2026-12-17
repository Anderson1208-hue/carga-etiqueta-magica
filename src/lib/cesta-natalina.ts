// Cesta natalina: a NF traz o item "Embalagem Cesta" seguido dos produtos que vão
// DENTRO da cesta. Para conferência, só a cesta conta; os componentes não são caixas.
// A quantidade de caixas é o total de volumes da NF (<transp><vol><qVol>), ex.: NF 766962 = 25 cx.
// Regra (Anderson 16/10/2026): toda NF de cesta traz "Emb./Embalagem Cesta"; um tipo de cesta por NF.
export const CESTA_REGEX = /\b(emb\.?|embalagem)\s*cesta\b/i;

// Caixa natalina corporativa (Cacau, Anderson 15/12/2026): a própria caixa é o volume (un. CX);
// os demais itens da NF vão dentro dela. A quantidade de caixas é a do item, não o <qVol>.
// Aceita também a forma abreviada "CAIXA NATALINA CORP CORINGA" (cód. 1004432, Anderson 17/12/2026).
export const CAIXA_NATALINA_REGEX = /\bcaixa\s+natalina\s+corp(orativa)?\b/i;
const ehCaixaNatalina = (x: string | null | undefined) => CAIXA_NATALINA_REGEX.test(String(x ?? ""));

export function isNfCesta(xProds: (string | null | undefined)[]): boolean {
  return xProds.some((x) => CESTA_REGEX.test(String(x ?? "")));
}

// Na NF de caixa natalina, os produtos que vão DENTRO dela vêm em unidade (UN, 3 por caixa);
// os produtos avulsos da mesma nota vêm em caixa (CX) e continuam valendo como caixas
// (Anderson 17/12/2026, ex.: NF 4645803 cód. 1004227). Sem a unidade, mantém só a caixa.
const unidadeDe = (i: unknown) => {
  const o = i as { u_com?: string | null; uCom?: string | null } | null;
  return String(o?.u_com ?? o?.uCom ?? "").trim().toUpperCase();
};
function itensCaixaNatalina<T>(itens: T[], getXProd: (i: T) => string | null | undefined): T[] | null {
  if (!itens.some((i) => ehCaixaNatalina(getXProd(i)))) return null;
  return itens.filter((i) => ehCaixaNatalina(getXProd(i)) || unidadeDe(i) === "CX");
}

/** Na caixa natalina, recebem etiqueta a embalagem e os produtos avulsos (CX); o conteúdo (UN) não. */
export function itensParaEtiquetas<T>(itens: T[], getXProd: (i: T) => string | null | undefined): T[] {
  return itensCaixaNatalina(itens, getXProd) ?? itens;
}

export function itensConferencia<T>(itens: T[], getXProd: (i: T) => string | null | undefined): T[] {
  const caixas = itensCaixaNatalina(itens, getXProd);
  if (caixas) return caixas;
  const cestas = itens.filter((i) => CESTA_REGEX.test(String(getXProd(i) ?? "")));
  return cestas.length > 0 ? cestas.slice(0, 1) : itens;
}

/** Itens da Nota de Carga: em NF de cesta vira 1 linha com o total de caixas da NF. */
export function itensNotaDeCarga<T>(
  itens: T[],
  getXProd: (i: T) => string | null | undefined,
  getQtd: (i: T) => number,
  qtdVolumes: number | null | undefined,
): { item: T; qtdCaixas: number }[] {
  const lista = itensConferencia(itens, getXProd);
  const cesta = lista.length === 1 && CESTA_REGEX.test(String(getXProd(lista[0]) ?? ""));
  return lista.map((item) => ({
    item,
    qtdCaixas: cesta && qtdVolumes && qtdVolumes > 0 ? qtdVolumes : getQtd(item),
  }));
}

/** Soma de <qVol> do XML. */
export function extrairQtdVolumes(xmlDoc: Document): number {
  let total = 0;
  Array.from(xmlDoc.getElementsByTagNameNS("*", "qVol")).forEach((n) => {
    const v = parseInt((n.textContent || "").trim(), 10);
    if (Number.isFinite(v) && v > 0) total += v;
  });
  return total;
}

/** Itens normalizados para contagem de caixas: NF de cesta vira 1 item com o total de caixas da NF. */
export function itensCaixasNf(
  itens: { q_com: number | string; x_prod?: string | null }[] | null | undefined,
  qtdVolumes: number | null | undefined,
): { q_com: number }[] {
  const lista = itens || [];
  const caixas = itensCaixaNatalina(lista, (i) => i.x_prod);
  if (caixas) return caixas.map((i) => ({ q_com: Number(i.q_com) }));
  if (qtdVolumes && qtdVolumes > 0 && isNfCesta(lista.map((i) => i.x_prod))) return [{ q_com: qtdVolumes }];
  return lista.map((i) => ({ q_com: Number(i.q_com) }));
}

/** Total de caixas da NF respeitando a regra da cesta (1 un = 1 caixa nas demais). */
export function caixasNf(nf: { itens_nf?: any[] | null; qtd_volumes?: number | null } | null | undefined): number {
  return itensCaixasNf(nf?.itens_nf, nf?.qtd_volumes).reduce((s, i) => s + Math.ceil(i.q_com), 0);
}
