import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileUp } from "lucide-react";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { HERSHEY_CNPJ_RAIZ, isHershey, parseCteXml } from "@/lib/conemb-hershey";
import { conferirPrefatura, parsePrefaturasHersheyText, type CteSistema, type LinhaConferencia, type PrefaturaHershey } from "@/lib/prefatura-hershey-parser";

const brl = (v: number | null | undefined) => v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataBr = (iso: string | null) => iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("pt-BR") : "—";
const STATUS: Record<LinhaConferencia["status"], { t: string; c: string }> = {
  ok: { t: "Confere", c: "bg-green-600" }, divergente: { t: "Divergente", c: "bg-amber-500" },
  nao_encontrado: { t: "CT-e não encontrado", c: "bg-red-600" }, fora_prefatura: { t: "Fora da pré-fatura", c: "bg-slate-500" },
};

export default function PrefaturaHershey() {
  const [pres, setPres] = useState<{ pre: PrefaturaHershey; linhas: LinhaConferencia[] }[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const ler = async (file: File | undefined) => {
    setPres([]); setErro(null);
    if (!file) return;
    setLoading(true);
    try {
      // O arquivo vem em windows-1252 e pode trazer mais de uma pré-fatura.
      const lista = parsePrefaturasHersheyText(new TextDecoder("windows-1252").decode(await file.arrayBuffer()));
      const docs = lista.flatMap((p) => p.docs);
      const porChave = new Map<string, CteSistema>();
      const guardar = (rows: { chave_cte: string; xml: string | null }[] | null) => {
        for (const r of rows ?? []) {
          if (!r.xml || porChave.has(r.chave_cte)) continue;
          try {
            const c = parseCteXml(r.xml);
            if (!isHershey(c)) continue;
            porChave.set(r.chave_cte, { serie: c.serie, numero: c.numero, chave: c.chave, valorTotal: c.valorTotal, vIcms: c.icms.vICMS,
              cbs: c.ibscbs ? c.ibscbs.vCBS : null, ibsUf: c.ibscbs ? c.ibscbs.vIBSUF : null, ibsMun: c.ibscbs ? c.ibscbs.vIBSMun : null,
              nfs: c.nfs.map((ch) => String(Number(ch.slice(25, 34)))) });
          } catch { /* XML ilegível: CT-e fica como não encontrado */ }
        }
      };
      const datas = docs.map((d) => d.emissaoCte).filter(Boolean).sort() as string[];
      if (datas.length) {
        const PAGE = 200;
        for (let from = 0; ; from += PAGE) {
          const { data, error } = await supabase.from("cte_detalhes").select("chave_cte, xml")
            .gte("data_emissao", datas[0]).lte("data_emissao", datas[datas.length - 1])
            .order("chave_cte").range(from, from + PAGE - 1);
          if (error) throw error;
          guardar(data);
          if (!data || data.length < PAGE) break;
        }
      }
      // Documentos sem número de CT-e: localizar o CT-e pelas notas fiscais (NF -> vínculo -> CT-e).
      const numeros = [...new Set(docs.filter((d) => !d.numeroCte).flatMap((d) => d.nfs.map((n) => n.numero)))];
      const chavesNf: string[] = [];
      for (let i = 0; i < numeros.length; i += 100) {
        const { data, error } = await supabase.from("notas_fiscais").select("chave_acesso")
          .in("numero_nf", numeros.slice(i, i + 100)).order("chave_acesso").limit(1000);
        if (error) throw error;
        for (const r of data ?? []) if (r.chave_acesso?.slice(6, 14) === HERSHEY_CNPJ_RAIZ) chavesNf.push(r.chave_acesso);
      }
      const chavesCte = new Set<string>();
      for (let i = 0; i < chavesNf.length; i += 100) {
        const { data, error } = await supabase.from("ctes").select("chave_cte")
          .in("chave_nf_referenciada", chavesNf.slice(i, i + 100)).order("chave_cte").limit(1000);
        if (error) throw error;
        for (const r of data ?? []) if (r.chave_cte && !porChave.has(r.chave_cte)) chavesCte.add(r.chave_cte);
      }
      const faltam = [...chavesCte];
      for (let i = 0; i < faltam.length; i += 50) {
        const { data, error } = await supabase.from("cte_detalhes").select("chave_cte, xml").in("chave_cte", faltam.slice(i, i + 50));
        if (error) throw error;
        guardar(data);
      }
      const ctes = [...porChave.values()];
      setPres(lista.map((p) => ({ pre: p, linhas: conferirPrefatura(p, ctes) })));
    } catch (e) {
      setErro((e as Error).message);
      toast.error("Arquivo não lido: " + (e as Error).message);
    } finally { setLoading(false); }
  };

  return (
    <MainLayout>
      <div className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Pré-fatura Hershey’s</h1>
            <p className="text-sm text-muted-foreground">Leitura e conferência com os CT-es do sistema. Nada é gravado, alterado ou enviado.</p>
          </div>
          <Button variant="outline" asChild><Link to="/integracoes/conemb-hershey"><ArrowLeft className="mr-2 h-4 w-4" />CONEMB / DOCCOB</Link></Button>
        </div>
        <div className="max-w-md space-y-2">
          <Label htmlFor="arquivo-prefat">Arquivo de pré-fatura (P*.TXT)</Label>
          <Input id="arquivo-prefat" type="file" accept=".txt,.TXT" disabled={loading} onChange={(e) => ler(e.target.files?.[0])} />
          {loading && <p className="flex items-center gap-2 text-sm text-muted-foreground"><FileUp className="h-4 w-4" />Lendo e conferindo…</p>}
        </div>
        {erro && <div className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">{erro}</div>}
        {pres.map(({ pre, linhas }) => { const cont = (s: LinhaConferencia["status"]) => linhas.filter((l) => l.status === s).length; return (
        <div key={pre.numero} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[["Pré-fatura", pre.numero], ["Pagamento", dataBr(pre.dataPagamento)], ["Valor total", brl(pre.valorTotal)],
              ["Conferem", String(cont("ok"))], ["Divergentes", String(cont("divergente"))], ["Não encontrados", String(cont("nao_encontrado"))]]
              .map(([t, v]) => <div key={t} className="rounded-lg border p-3"><div className="text-xs text-muted-foreground">{t}</div><div className="text-lg font-semibold">{v}</div></div>)}
          </div>
          {pre.avisos.length > 0 && <ul className="list-disc rounded-md border border-amber-400 bg-amber-50 p-3 pl-8 text-sm text-amber-900">{pre.avisos.map((a) => <li key={a}>{a}</li>)}</ul>}
          <Table>
            <TableHeader><TableRow>
              <TableHead>CT-e</TableHead><TableHead>Emissão</TableHead><TableHead>NFs</TableHead><TableHead className="text-right">Frete Hershey</TableHead>
              <TableHead className="text-right">Frete CT-e</TableHead><TableHead className="text-right">ICMS</TableHead><TableHead className="text-right">CBS</TableHead>
              <TableHead className="text-right">IBS UF</TableHead><TableHead className="text-right">IBS mun.</TableHead><TableHead>Situação</TableHead>
            </TableRow></TableHeader>
            <TableBody>{linhas.map((l, i) => { const d = l.doc!; const v = d.valores!; return (
              <TableRow key={i}>
                <TableCell>{d.numeroCte ? `${d.numeroCte}/${d.serieCte || "—"}` : l.cte ? `${l.cte.numero}/${l.cte.serie || "—"}` : "—"}</TableCell>
                <TableCell>{dataBr(d.emissaoCte)}</TableCell>
                <TableCell className="max-w-[180px] text-xs">{d.nfs.map((n) => n.numero).join(", ") || "—"}</TableCell>
                <TableCell className="text-right">{brl(d.freteEmbarcador)}</TableCell>
                <TableCell className="text-right">{brl(l.cte?.valorTotal)}</TableCell>
                <TableCell className="text-right">{brl(v.vIcms)}</TableCell>
                <TableCell className="text-right">{brl(v.cbs?.v)}</TableCell>
                <TableCell className="text-right">{brl(v.ibsUf?.v)}</TableCell>
                <TableCell className="text-right">{brl(v.ibsMun?.v)}</TableCell>
                <TableCell><Badge className={STATUS[l.status].c}>{STATUS[l.status].t}</Badge>
                  {l.diferencas.map((t) => <div key={t} className="mt-1 text-xs text-muted-foreground">{t}</div>)}</TableCell>
              </TableRow>); })}</TableBody>
          </Table>
        </div>); })}
      </div>
    </MainLayout>
  );
}
