// Gerador CONEMB Hershey's (Proceda 3.1 + extensão CBS/IBS no 322 e registro 329).
// Somente geração de arquivo para conferência; nenhum envio.

export const HERSHEY_CNPJ_RAIZ = "04429377";

export interface CteConemb {
  chave: string;
  serie: string;
  numero: string;
  dataEmissao: string; // YYYY-MM-DD
  cfop: string;
  tpCte: string;
  toma: string;
  cnpjEmitente: string;
  razaoEmitente: string;
  cnpjRemetente: string;
  cnpjConsignatario: string;
  peso: number;
  valorTotal: number;
  icms: { vBC: number; pICMS: number; vICMS: number; st: boolean };
  componentes: { nome: string; valor: number }[];
  nfs: string[]; // chaves NF-e
  ibscbs: {
    vBC: number; pCBS: number; vCBS: number; pIBSUF: number; vIBSUF: number; pIBSMun: number; vIBSMun: number;
  } | null;
}

const num = (v: number, tam: number, dec = 2) => {
  const n = Math.round(Math.abs(v || 0) * 10 ** dec);
  const s = String(n);
  if (s.length > tam) throw new Error(`Valor ${v} excede ${tam} posições`);
  return s.padStart(tam, "0");
};
const txt = (v: string | undefined | null, tam: number) =>
  (v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().slice(0, tam).padEnd(tam, " ");
const digits = (v: string | undefined | null) => (v ?? "").replace(/\D/g, "");

const n = (el: Element | null | undefined, tag: string) => {
  const t = el?.getElementsByTagName(tag)[0]?.textContent;
  return t ? Number(t) : 0;
};
const s = (el: Element | Document | null | undefined, tag: string) => el?.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";

export function parseCteXml(xml: string): CteConemb {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const ide = doc.getElementsByTagName("ide")[0];
  const emit = doc.getElementsByTagName("emit")[0];
  const rem = doc.getElementsByTagName("rem")[0];
  const exped = doc.getElementsByTagName("exped")[0];
  const imp = doc.getElementsByTagName("imp")[0];
  const icmsEl = imp?.getElementsByTagName("ICMS")[0];
  const icmsGrupo = icmsEl?.firstElementChild ?? null;
  const infCte = doc.getElementsByTagName("infCte")[0];
  const chave = digits(infCte?.getAttribute("Id")) || s(doc, "chCTe");

  let peso = 0;
  for (const q of Array.from(doc.getElementsByTagName("infQ"))) {
    if (s(q, "cUnid") === "01" && /^PESO/i.test(s(q, "tpMed")) && !/AFERIDO/i.test(s(q, "tpMed"))) {
      peso = Math.max(peso, n(q, "qCarga"));
    }
  }
  const vPrest = doc.getElementsByTagName("vPrest")[0];
  const componentes = Array.from(vPrest?.getElementsByTagName("Comp") ?? []).map((c) => ({
    nome: s(c, "xNome"),
    valor: n(c, "vComp"),
  }));
  const ibs = imp?.getElementsByTagName("gIBSCBS")[0];
  const toma = s(ide, "toma");
  return {
    chave,
    serie: s(ide, "serie"),
    numero: s(ide, "nCT"),
    dataEmissao: s(ide, "dhEmi").slice(0, 10),
    cfop: s(ide, "CFOP"),
    tpCte: s(ide, "tpCTe"),
    toma,
    cnpjEmitente: s(emit, "CNPJ"),
    razaoEmitente: s(emit, "xNome"),
    cnpjRemetente: s(rem, "CNPJ") || s(exped, "CNPJ"),
    cnpjConsignatario: s(doc.getElementsByTagName("receb")[0], "CNPJ"),
    peso,
    valorTotal: n(vPrest, "vTPrest"),
    icms: {
      vBC: n(icmsGrupo, "vBC"),
      pICMS: n(icmsGrupo, "pICMS"),
      vICMS: n(icmsGrupo, "vICMS") || n(icmsGrupo, "vICMSSTRet"),
      st: icmsGrupo?.tagName === "ICMS60",
    },
    componentes,
    nfs: Array.from(doc.getElementsByTagName("infNFe")).map((e) => s(e, "chave")).filter(Boolean),
    ibscbs: ibs
      ? {
          vBC: n(ibs, "vBC"),
          pCBS: n(ibs.getElementsByTagName("gCBS")[0], "pCBS"),
          vCBS: n(ibs.getElementsByTagName("gCBS")[0], "vCBS"),
          pIBSUF: n(ibs.getElementsByTagName("gIBSUF")[0], "pIBSUF"),
          vIBSUF: n(ibs.getElementsByTagName("gIBSUF")[0], "vIBSUF"),
          pIBSMun: n(ibs.getElementsByTagName("gIBSMun")[0], "pIBSMun"),
          vIBSMun: n(ibs.getElementsByTagName("gIBSMun")[0], "vIBSMun"),
        }
      : null,
  };
}

export function isHershey(c: CteConemb) {
  return digits(c.cnpjRemetente).startsWith(HERSHEY_CNPJ_RAIZ);
}

/** Classifica componentes do CT-e nos campos do 322. "A EMBUTIR"/ICMS não entram. */
export function classificarComponentes(comps: { nome: string; valor: number }[]) {
  const r = { pesoVolume: 0, freteValor: 0, secCat: 0, itr: 0, despacho: 0, pedagio: 0, ademe: 0 };
  for (const c of comps) {
    const k = c.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
    if (/EMBUTIR|ICMS|IMPOSTO/.test(k)) continue;
    if (/PEDAGIO/.test(k)) r.pedagio += c.valor;
    else if (/GRIS|ADEME/.test(k)) r.ademe += c.valor;
    else if (/AD.?VALOREM|ADVALOREM|FRETE VALOR|^VALOR/.test(k)) r.freteValor += c.valor;
    else if (/SEC|CAT/.test(k)) r.secCat += c.valor;
    else if (/ITR/.test(k)) r.itr += c.valor;
    else if (/DESPACHO/.test(k)) r.despacho += c.valor;
    else r.pesoVolume += c.valor;
  }
  return r;
}

const dmy = (iso: string) => `${iso.slice(8, 10)}${iso.slice(5, 7)}${iso.slice(0, 4)}`;
const TIPO_CTE: Record<string, string> = { "0": "N", "1": "C", "2": "A", "3": "S" };

export function linha322(c: CteConemb, nfs: string[], continua: boolean): string {
  const comp = classificarComponentes(c.componentes);
  let nfCampos = "";
  for (let i = 0; i < 40; i++) {
    const ch = nfs[i];
    nfCampos += ch ? txt(String(Number(ch.slice(22, 25))), 3) + num(Number(ch.slice(25, 34)) % 1e8, 8, 0) : " ".repeat(11);
  }
  const ib = c.ibscbs;
  const line =
    "322" +
    txt("", 10) +
    txt(c.serie, 5) +
    txt(c.numero, 12) +
    dmy(c.dataEmissao) +
    (c.toma === "3" ? "F" : "C") +
    num(c.peso, 7) +
    num(c.valorTotal, 15) +
    num(c.icms.vBC, 15) +
    num(c.icms.pICMS, 4) +
    num(c.icms.vICMS, 15) +
    num(comp.pesoVolume, 15) +
    num(comp.freteValor, 15) +
    num(comp.secCat, 15) +
    num(comp.itr, 15) +
    num(comp.despacho, 15) +
    num(comp.pedagio, 15) +
    num(comp.ademe, 15) +
    (c.icms.st ? "1" : "2") +
    "   " +
    txt(digits(c.cnpjEmitente), 14) +
    txt(digits(c.cnpjRemetente), 14) +
    nfCampos +
    "I" +
    (TIPO_CTE[c.tpCte] ?? "N") +
    (continua ? "S" : "N") +
    txt(c.cfop, 5) +
    (ib
      ? num(ib.vBC, 15) + num(ib.vBC, 15) + num(ib.vBC, 15) +
        num(ib.pCBS, 5) + num(ib.pIBSUF, 5) + num(ib.pIBSMun, 5) +
        num(ib.vCBS, 15) + num(ib.vIBSMun, 15) + num(ib.vIBSUF, 15) + "000"
      : " ".repeat(108));
  return line;
}

export function linha329(c: CteConemb): string {
  return ("329" + txt(digits(c.cnpjConsignatario), 14) + txt(c.chave, 44) + "57" + num(0, 15)).padEnd(698, " ");
}

export function gerarConemb(ctes: CteConemb[], agora = new Date()) {
  if (!ctes.length) throw new Error("Nenhum CT-e selecionado");
  const p2 = (x: number) => String(x).padStart(2, "0");
  const dd = p2(agora.getDate()), mm = p2(agora.getMonth() + 1), hh = p2(agora.getHours()), mi = p2(agora.getMinutes());
  const aa = String(agora.getFullYear()).slice(2);
  const emit = ctes[0];
  const linhas: string[] = [];
  linhas.push(("000" + txt(emit.razaoEmitente, 35) + txt("HERSHEY", 35) + dd + mm + aa + hh + mi + txt(`CON${dd}${mm}${hh}${mi}1`, 12)).padEnd(680, " "));
  linhas.push(("320" + txt(`CONHE${dd}${mm}${hh}${mi}1`, 14)).padEnd(680, " "));
  linhas.push("321" + txt(digits(emit.cnpjEmitente), 14) + txt(emit.razaoEmitente, 40));
  let total = 0;
  for (const c of ctes) {
    const blocos: string[][] = [];
    for (let i = 0; i < Math.max(c.nfs.length, 1); i += 40) blocos.push(c.nfs.slice(i, i + 40));
    blocos.forEach((b, i) => linhas.push(linha322(c, b, i < blocos.length - 1)));
    linhas.push(linha329(c));
    total += c.valorTotal;
  }
  linhas.push(("323" + num(ctes.length, 4, 0) + num(total, 15)).padEnd(680, " "));
  return {
    nomeArquivo: `CON${dd}${mm}${hh}${mi}.TXT`,
    conteudo: linhas.join("\r\n") + "\r\n",
    quantidade: ctes.length,
    total,
  };
}
