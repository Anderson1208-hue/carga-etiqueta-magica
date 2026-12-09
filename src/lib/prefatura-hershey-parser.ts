// Leitor isolado da pré-fatura Hershey's (INTPROCEDAPREFAT 7.01, com CBS/IBS no 394).
// Só leitura/conferência: não grava nem altera CT-es, valores ou faturamento.

export interface ValoresPrefat {
  fretePeso: number; secCat: number; itr: number; pedagio: number; outros: number; desconto: number; ademe: number;
  pIss: number; vIss: number; bcIcms: number; pIcms: number; vIcms: number; freteValor: number; despacho: number; peso: number;
  cbs: { vBC: number; p: number; v: number } | null;
  ibsUf: { vBC: number; p: number; v: number } | null;
  ibsMun: { vBC: number; p: number; v: number } | null;
}
export interface DocPrefat {
  linha: number;
  cnpjTransportadora: string;
  serieCte: string;
  numeroCte: string;
  emissaoCte: string | null; // YYYY-MM-DD
  cnpjOrigem: string;
  cnpjDestino: string;
  freteEmbarcador: number;
  freteConhecimento: number;
  indicacaoDiferenca: string;
  diferencaFrete: number;
  eventoEntrega: string;
  valores: ValoresPrefat | null;
  nfs: { serie: string; numero: string }[];
}
export interface PrefaturaHershey {
  remetente: string;
  destinatario: string;
  intercambio: string;
  cnpjEmpresa: string;
  empresa: string;
  numero: string;
  inicioEmbarque: string | null;
  dataPagamento: string | null;
  qtdDocumentos: number | null;
  valorTotal: number;
  acao: string;
  docs: DocPrefat[];
  totalArquivo: number;
  qtdPrefaturas: number;
  avisos: string[];
}

const cut = (l: string, a: number, b: number) => l.slice(a - 1, b);
const tx = (l: string, a: number, b: number) => cut(l, a, b).trim();
const dig = (l: string, a: number, b: number) => cut(l, a, b).replace(/\D/g, "");
function nm(l: string, a: number, b: number, linha: number, campo: string, dec = 2): number {
  const raw = cut(l, a, b).trim();
  if (!raw) return 0;
  if (!/^\d+$/.test(raw)) throw new Error(`Linha ${linha}: ${campo} não numérico ("${raw}")`);
  return Number(raw) / 10 ** dec;
}
function nmOpt(l: string, a: number, b: number, linha: number, campo: string): number | null {
  return cut(l, a, b).trim() ? nm(l, a, b, linha, campo) : null;
}
function dt8(l: string, a: number, linha: number, campo: string): string | null {
  const raw = tx(l, a, a + 7);
  if (!raw || /^0+$/.test(raw)) return null;
  const m = /^(\d{2})(\d{2})(\d{4})$/.exec(raw);
  if (!m) throw new Error(`Linha ${linha}: ${campo} inválida ("${raw}")`);
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00`);
  if (isNaN(d.getTime()) || d.getDate() !== Number(m[1]) || d.getMonth() + 1 !== Number(m[2]))
    throw new Error(`Linha ${linha}: ${campo} inexistente ("${raw}")`);
  return iso;
}
const MIN: Record<string, number> = { "000": 95, "390": 17, "391": 18, "392": 59, "393": 168, "394": 228, "396": 14, "399": 33 };

export function parsePrefaturaHersheyText(text: string): PrefaturaHershey {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\r$/, "")).filter((l) => l.trim());
  if (!lines.length || !lines[0].startsWith("000")) throw new Error("Arquivo não começa pelo registro 000");
  const r: PrefaturaHershey = {
    remetente: "", destinatario: "", intercambio: "", cnpjEmpresa: "", empresa: "", numero: "", inicioEmbarque: null,
    dataPagamento: null, qtdDocumentos: null, valorTotal: 0, acao: "", docs: [], totalArquivo: 0, qtdPrefaturas: 0, avisos: [],
  };
  let viu392 = false, viu399 = false;
  let atual: DocPrefat | null = null;
  lines.forEach((l, i) => {
    const n = i + 1;
    const tipo = l.slice(0, 3);
    if (!(tipo in MIN)) throw new Error(`Linha ${n}: registro ${tipo} desconhecido`);
    if (viu399) throw new Error(`Linha ${n}: registro após o 399`);
    if (l.length < MIN[tipo]) throw new Error(`Linha ${n}: registro ${tipo} truncado (${l.length} posições)`);
    switch (tipo) {
      case "000": if (n !== 1) throw new Error(`Linha ${n}: 000 fora da primeira linha`);
        r.remetente = tx(l, 4, 38); r.destinatario = tx(l, 39, 73); r.intercambio = tx(l, 84, 95); break;
      case "390": break;
      case "391": r.cnpjEmpresa = dig(l, 4, 18); r.empresa = tx(l, 34, 73); break;
      case "392":
        if (viu392) throw new Error(`Linha ${n}: mais de uma pré-fatura no arquivo (não suportado)`);
        viu392 = true;
        r.numero = tx(l, 4, 23).replace(/^0+(?=\d)/, "");
        r.inicioEmbarque = dt8(l, 24, n, "Início de embarque");
        r.dataPagamento = dt8(l, 32, n, "Data de pagamento");
        r.qtdDocumentos = tx(l, 40, 43) ? nm(l, 40, 43, n, "Qtd. documentos", 0) : null;
        r.valorTotal = nm(l, 44, 58, n, "Valor total");
        r.acao = tx(l, 59, 59);
        break;
      case "393":
        if (!viu392) throw new Error(`Linha ${n}: CT-e antes da pré-fatura (392)`);
        atual = {
          linha: n, cnpjTransportadora: dig(l, 4, 18), serieCte: tx(l, 52, 56).replace(/^0+(?=\d)/, ""),
          numeroCte: tx(l, 57, 68).replace(/^0+(?=\d)/, ""), emissaoCte: dt8(l, 69, n, "Emissão do CT-e"),
          cnpjOrigem: dig(l, 77, 91), cnpjDestino: dig(l, 92, 106),
          freteEmbarcador: nm(l, 108, 122, n, "Frete embarcador"), freteConhecimento: nm(l, 123, 137, n, "Frete CT-e"),
          indicacaoDiferenca: tx(l, 138, 138), diferencaFrete: nm(l, 139, 153, n, "Diferença de frete"),
          eventoEntrega: tx(l, 201, 220), valores: null, nfs: [],
        };
        r.docs.push(atual);
        break;
      case "394": {
        if (!atual || atual.valores) throw new Error(`Linha ${n}: 394 sem 393 correspondente`);
        const tr = (a: number) => { const vBC = nmOpt(l, a, a + 14, n, "Base"), p = nmOpt(l, a + 15, a + 29, n, "Alíquota"), v = nmOpt(l, a + 30, a + 44, n, "Valor");
          return vBC === null && p === null && v === null ? null : { vBC: vBC ?? 0, p: p ?? 0, v: v ?? 0 }; };
        const f = (a: number, c: string) => nm(l, a, a + 14, n, c);
        atual.valores = {
          fretePeso: f(4, "Frete peso"), secCat: f(19, "SEC/CAT"), itr: f(34, "ITR"), pedagio: f(49, "Pedágio"), outros: f(64, "Outros"),
          desconto: f(79, "Desconto"), ademe: f(94, "ADEME"), pIss: f(109, "Alíq. ISS"), vIss: f(124, "ISS"), bcIcms: f(139, "Base ICMS"),
          pIcms: f(154, "Alíq. ICMS"), vIcms: f(169, "ICMS"), freteValor: f(184, "Ad valorem"), despacho: f(199, "Despacho"), peso: f(214, "Peso"),
          cbs: l.length >= 273 ? tr(229) : null, ibsUf: l.length >= 318 ? tr(274) : null, ibsMun: l.length >= 363 ? tr(319) : null,
        };
        if (l.length > 228 && l.length < 363) throw new Error(`Linha ${n}: 394 com CBS/IBS incompleto (${l.length} posições, esperado 363)`);
        break;
      }
      case "396": {
        if (!atual) throw new Error(`Linha ${n}: 396 sem 393 correspondente`);
        for (let k = 0; k < 15; k++) {
          const a = 4 + k * 11;
          const numero = tx(l, a + 3, a + 10).replace(/^0+(?=\d)/, "");
          if (numero && !/^0*$/.test(numero)) atual.nfs.push({ serie: tx(l, a, a + 2).replace(/^0+(?=\d)/, ""), numero });
        }
        break;
      }
      case "399": viu399 = true;
        r.totalArquivo = nm(l, 4, 18, n, "Total do arquivo");
        r.qtdPrefaturas = nm(l, 19, 33, n, "Qtd. pré-faturas");
        break;
    }
  });
  if (!viu392) throw new Error("Arquivo sem pré-fatura (392)");
  if (!viu399) throw new Error("Arquivo sem totais (399)");
  r.docs.forEach((d) => { if (!d.valores) throw new Error(`Linha ${d.linha}: CT-e sem registro 394`); });
  const soma = r.docs.reduce((s, d) => s + d.freteEmbarcador, 0);
  if (Math.abs(r.totalArquivo - r.valorTotal) > 0.009) r.avisos.push(`Total do arquivo (399) difere do total da pré-fatura (392)`);
  if (Math.abs(soma - r.valorTotal) > 0.009) r.avisos.push(`Soma do frete dos CT-es (${soma.toFixed(2)}) difere do total da pré-fatura (${r.valorTotal.toFixed(2)})`);
  if (r.qtdDocumentos !== null && r.qtdDocumentos !== r.docs.length) r.avisos.push(`Quantidade de documentos informada (${r.qtdDocumentos}) difere da encontrada (${r.docs.length})`);
  if (r.qtdPrefaturas !== 1) r.avisos.push(`Quantidade de pré-faturas no 399 = ${r.qtdPrefaturas}`);
  if (r.acao === "E") r.avisos.push("Pré-fatura marcada como EXCLUSÃO: somente conferência");
  if (r.docs.some((d) => !d.numeroCte)) r.avisos.push("Há documentos sem número de CT-e: não podem ser conferidos");
  return r;
}

export interface CteSistema { serie: string; numero: string; chave: string; valorTotal: number; vIcms: number; cbs: number | null; ibsUf: number | null; ibsMun: number | null }
export interface LinhaConferencia { doc: DocPrefat | null; cte: CteSistema | null; status: "ok" | "divergente" | "nao_encontrado" | "fora_prefatura"; diferencas: string[] }

const dif = (a: number, b: number) => Math.abs(a - b) > 0.009;
export function conferirPrefatura(p: PrefaturaHershey, ctes: CteSistema[]): LinhaConferencia[] {
  const key = (s: string, n: string) => `${Number(s || 0)}-${Number(n || 0)}`;
  const mapa = new Map(ctes.map((c) => [key(c.serie, c.numero), c]));
  const usados = new Set<string>();
  const out: LinhaConferencia[] = p.docs.map((d) => {
    const k = key(d.serieCte, d.numeroCte);
    const c = d.numeroCte ? mapa.get(k) ?? null : null;
    if (!c) return { doc: d, cte: null, status: "nao_encontrado", diferencas: [] };
    usados.add(k);
    const ds: string[] = [];
    const brl = (v: number) => v.toFixed(2).replace(".", ",");
    if (dif(d.freteEmbarcador, c.valorTotal)) ds.push(`Frete Hershey ${brl(d.freteEmbarcador)} × CT-e ${brl(c.valorTotal)}`);
    if (d.freteConhecimento && dif(d.freteConhecimento, c.valorTotal)) ds.push(`Frete do CT-e na pré-fatura ${brl(d.freteConhecimento)} × CT-e ${brl(c.valorTotal)}`);
    const v = d.valores!;
    if (dif(v.vIcms, c.vIcms)) ds.push(`ICMS ${brl(v.vIcms)} × ${brl(c.vIcms)}`);
    const cmp = (nome: string, a: { v: number } | null, b: number | null) => {
      if (a === null && b === null) return;
      if (a === null || b === null) { ds.push(`${nome}: ${a === null ? "ausente na pré-fatura" : "ausente no CT-e"}`); return; }
      if (dif(a.v, b)) ds.push(`${nome} ${brl(a.v)} × ${brl(b)}`);
    };
    cmp("CBS", v.cbs, c.cbs); cmp("IBS estadual", v.ibsUf, c.ibsUf); cmp("IBS municipal", v.ibsMun, c.ibsMun);
    return { doc: d, cte: c, status: ds.length ? "divergente" : "ok", diferencas: ds };
  });
  return out;
}
