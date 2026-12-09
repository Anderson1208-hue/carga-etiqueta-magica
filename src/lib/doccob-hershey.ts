// Gerador DOCCOB Hershey's (Proceda 3.1 + CBS/IBS no 352). Só arquivo para conferência; nenhum envio.
import type { CteConemb } from "./conemb-hershey";

export interface FaturaDoccob {
  numero: string;
  serie?: string;
  emissao: string; // YYYY-MM-DD
  vencimento: string; // YYYY-MM-DD
  tipoCobranca: "BCO" | "CAR";
  banco: string;
  agencia?: string;
  dvAgencia?: string;
  conta?: string;
  dvConta?: string;
}
export interface NfDoccob { chave: string; dataEmissao: string; peso: number; valor: number }

const num = (v: number, tam: number, dec = 2) => {
  const s = String(Math.round(Math.abs(v || 0) * 10 ** dec));
  if (s.length > tam) throw new Error(`Valor ${v} excede ${tam} posições`);
  return s.padStart(tam, "0");
};
const txt = (v: string | undefined | null, tam: number) =>
  (v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().slice(0, tam).padEnd(tam, " ");
const dig = (v?: string | null) => (v ?? "").replace(/\D/g, "");
const dmy = (iso: string) => `${iso.slice(8, 10)}${iso.slice(5, 7)}${iso.slice(0, 4)}`;
const optNum = (v: string | undefined, tam: number) => (dig(v) ? num(Number(dig(v)), tam, 0) : " ".repeat(tam));

export function gerarDoccob(fat: FaturaDoccob, ctes: CteConemb[], nfs: Map<string, NfDoccob>, agora = new Date()) {
  if (!ctes.length) throw new Error("Nenhum CT-e selecionado");
  if (!dig(fat.numero)) throw new Error("Informe o número da fatura");
  if (!fat.vencimento || !fat.emissao) throw new Error("Informe emissão e vencimento da fatura");
  if (!fat.banco.trim()) throw new Error("Informe o banco/agente de cobrança");
  const faltando = ctes.flatMap((c) => c.nfs).filter((k) => !nfs.has(k));
  if (faltando.length) throw new Error(`${faltando.length} NF(s) dos CT-es não estão no sistema (peso/valor obrigatórios)`);

  const p2 = (x: number) => String(x).padStart(2, "0");
  const dd = p2(agora.getDate()), mm = p2(agora.getMonth() + 1), hh = p2(agora.getHours()), mi = p2(agora.getMinutes());
  const emit = ctes[0];
  const total = ctes.reduce((s, c) => s + c.valorTotal, 0);
  const soma = (f: (c: CteConemb) => number) => ctes.reduce((s, c) => s + f(c), 0);
  const L: string[] = [];
  L.push("000" + txt(emit.razaoEmitente, 35) + txt("HERSHEY", 35) + dd + mm + String(agora.getFullYear()).slice(2) + hh + mi + txt(`COB${dd}${mm}${hh}${mi}1`, 12));
  L.push("350" + txt(`COBRA${dd}${mm}${hh}${mi}1`, 14));
  L.push("351" + txt(dig(emit.cnpjEmitente), 14) + txt(emit.razaoEmitente, 40));
  L.push(
    "352" + txt("", 10) + "0" + txt(fat.serie, 3) + num(Number(dig(fat.numero)), 10, 0) +
    dmy(fat.emissao) + dmy(fat.vencimento) + num(total, 15) + fat.tipoCobranca +
    num(soma((c) => c.icms.vICMS), 15) + num(0, 15) + " ".repeat(8) + num(0, 15) +
    txt(fat.banco, 35) + optNum(fat.agencia, 4) + optNum(fat.dvAgencia, 1) + optNum(fat.conta, 10) + txt(fat.dvConta, 2) + "I" +
    num(soma((c) => c.ibscbs?.vCBS ?? 0), 15) + num(soma((c) => c.ibscbs?.vIBSMun ?? 0), 15) + num(soma((c) => c.ibscbs?.vIBSUF ?? 0), 15),
  );
  for (const c of ctes) {
    const destNf = "";
    L.push("353" + txt("", 10) + txt(c.serie, 5) + txt(c.numero, 12) + num(c.valorTotal, 15) + dmy(c.dataEmissao) +
      txt(dig(c.cnpjRemetente), 14) + txt(destNf, 14) + txt(dig(c.cnpjEmitente), 14) + " ".repeat(14));
    for (const k of c.nfs) {
      const nf = nfs.get(k)!;
      L.push("354" + txt(String(Number(k.slice(22, 25))), 3) + num(Number(k.slice(25, 34)) % 1e8, 8, 0) +
        dmy(nf.dataEmissao) + num(nf.peso, 7) + num(nf.valor, 15) + txt(k.slice(6, 20), 14));
    }
  }
  L.push("355" + num(1, 4, 0) + num(total, 15));
  return { nomeArquivo: `COB${dd}${mm}${hh}${mi}.TXT`, conteudo: L.join("\r\n") + "\r\n", quantidade: ctes.length, total };
}
