import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { gerarDoccob, type FaturaDoccob, type NfDoccob } from "@/lib/doccob-hershey";
import { parseCteXml, isHershey, gerarConemb, type CteConemb } from "@/lib/conemb-hershey";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function ConembHershey() {
  const [params, setParams] = useSearchParams();
  const hoje = new Date().toISOString().slice(0, 10);
  const inicio = params.get("inicio") ?? hoje.slice(0, 8) + "01";
  const fim = params.get("fim") ?? hoje;
  const [ctes, setCtes] = useState<CteConemb[]>([]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [erros, setErros] = useState<string[]>([]);

  const buscar = async () => {
    setLoading(true);
    setErros([]);
    try {
      const out: CteConemb[] = [];
      const errs: string[] = [];
      const PAGE = 200;
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("cte_detalhes")
          .select("chave_cte, xml")
          .gte("data_emissao", inicio)
          .lte("data_emissao", fim)
          .order("chave_cte")
          .range(from, from + PAGE - 1);
        if (error) throw error;
        for (const r of data ?? []) {
          if (!r.xml) continue;
          try {
            const c = parseCteXml(r.xml);
            if (isHershey(c)) out.push(c);
          } catch (e) {
            errs.push(`${r.chave_cte}: ${(e as Error).message}`);
          }
        }
        if (!data || data.length < PAGE) break;
      }
      out.sort((a, b) => a.numero.localeCompare(b.numero, undefined, { numeric: true }));
      setCtes(out);
      setSel(new Set(out.map((c) => c.chave)));
      setErros(errs);
      toast.success(`${out.length} CT-e(s) Hershey's encontrados`);
    } catch (e) {
      toast.error("Erro ao buscar CT-es: " + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const gerar = () => {
    try {
      const escolhidos = ctes.filter((c) => sel.has(c.chave));
      const r = gerarConemb(escolhidos);
      const blob = new Blob([r.conteudo], { type: "text/plain;charset=windows-1252" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = r.nomeArquivo;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success(`${r.nomeArquivo} gerado: ${r.quantidade} CT-e(s), ${brl(r.total)}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const [fat, setFat] = useState<FaturaDoccob>({ numero: "", emissao: hoje, vencimento: "", tipoCobranca: "BCO", banco: "" });
  const baixar = (nome: string, conteudo: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([conteudo], { type: "text/plain;charset=windows-1252" }));
    a.download = nome;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const gerarCob = async () => {
    try {
      const escolhidos = ctes.filter((c) => sel.has(c.chave));
      const chaves = [...new Set(escolhidos.flatMap((c) => c.nfs))];
      const mapa = new Map<string, NfDoccob>();
      for (let i = 0; i < chaves.length; i += 100) {
        const { data, error } = await supabase
          .from("notas_fiscais")
          .select("chave_acesso, data_emissao, peso_bruto, valor_nf")
          .in("chave_acesso", chaves.slice(i, i + 100));
        if (error) throw error;
        for (const r of data ?? []) {
          mapa.set(r.chave_acesso, { chave: r.chave_acesso, dataEmissao: (r.data_emissao ?? "").slice(0, 10), peso: Number(r.peso_bruto ?? 0), valor: Number(r.valor_nf ?? 0) });
        }
      }
      const r = gerarDoccob(fat, escolhidos, mapa);
      baixar(r.nomeArquivo, r.conteudo);
      toast.success(`${r.nomeArquivo} gerado: fatura ${fat.numero}, ${r.quantidade} CT-e(s), ${brl(r.total)}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const setF = (k: keyof FaturaDoccob) => (e: React.ChangeEvent<HTMLInputElement>) => setFat((f) => ({ ...f, [k]: e.target.value }));

  const toggle = (k: string) => setSel((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const semIbs = ctes.filter((c) => sel.has(c.chave) && !c.ibscbs).length;

  return (
    <div className="space-y-4 p-6">
      <div>
        <h1 className="text-2xl font-bold">CONEMB / DOCCOB Hershey's</h1>
        <Button variant="outline" asChild><Link to="/integracoes/notfis-hershey">NOTFIS Hershey’s</Link></Button>
        <Button variant="outline" asChild><Link to="/integracoes/prefatura-hershey">Pré-fatura Hershey’s</Link></Button>
        <p className="text-sm text-muted-foreground">Gera o arquivo de conhecimentos (Proceda 3.1 + CBS/IBS) apenas para conferência. Nada é enviado à Hershey's.</p>
      </div>
      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 pt-6">
          <label className="text-sm">Emissão de
            <Input type="date" value={inicio} onChange={(e) => setParams({ inicio: e.target.value, fim })} />
          </label>
          <label className="text-sm">até
            <Input type="date" value={fim} onChange={(e) => setParams({ inicio, fim: e.target.value })} />
          </label>
          <Button onClick={buscar} disabled={loading}>{loading ? "Buscando..." : "Buscar CT-es"}</Button>
          <Button variant="secondary" onClick={gerar} disabled={!sel.size}>Gerar CONEMB ({sel.size})</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">DOCCOB (fatura dos CT-es selecionados)</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <label className="text-sm">Nº fatura<Input value={fat.numero} onChange={setF("numero")} /></label>
          <label className="text-sm">Série<Input className="w-20" value={fat.serie ?? ""} onChange={setF("serie")} /></label>
          <label className="text-sm">Emissão<Input type="date" value={fat.emissao} onChange={setF("emissao")} /></label>
          <label className="text-sm">Vencimento<Input type="date" value={fat.vencimento} onChange={setF("vencimento")} /></label>
          <label className="text-sm">Cobrança
            <select className="block h-10 rounded-md border bg-background px-2" value={fat.tipoCobranca} onChange={(e) => setFat((f) => ({ ...f, tipoCobranca: e.target.value as "BCO" | "CAR" }))}>
              <option value="BCO">Banco</option><option value="CAR">Carteira</option>
            </select>
          </label>
          <label className="text-sm">Banco<Input value={fat.banco} onChange={setF("banco")} /></label>
          <label className="text-sm">Agência<Input className="w-24" value={fat.agencia ?? ""} onChange={setF("agencia")} /></label>
          <label className="text-sm">Conta<Input className="w-32" value={fat.conta ?? ""} onChange={setF("conta")} /></label>
          <Button variant="secondary" onClick={gerarCob} disabled={!sel.size}>Gerar DOCCOB ({sel.size})</Button>
        </CardContent>
      </Card>
      {semIbs > 0 && <p className="text-sm text-destructive">{semIbs} CT-e(s) selecionado(s) sem CBS/IBS no XML: os campos ficarão em branco.</p>}
      {erros.length > 0 && <p className="text-sm text-destructive">{erros.length} XML(s) não puderam ser lidos.</p>}
      {ctes.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">CT-es encontrados</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground">
                <th><Checkbox checked={sel.size === ctes.length} onCheckedChange={(v) => setSel(v ? new Set(ctes.map((c) => c.chave)) : new Set())} /></th>
                <th>CT-e</th><th>Emissão</th><th>NFs</th><th>Frete</th><th>ICMS</th><th>CBS</th><th>IBS UF</th><th>IBS Mun</th>
              </tr></thead>
              <tbody>
                {ctes.map((c) => (
                  <tr key={c.chave} className="border-t">
                    <td><Checkbox checked={sel.has(c.chave)} onCheckedChange={() => toggle(c.chave)} /></td>
                    <td>{c.serie}-{c.numero}</td>
                    <td>{c.dataEmissao.split("-").reverse().join("/")}</td>
                    <td>{c.nfs.length}</td>
                    <td>{brl(c.valorTotal)}</td>
                    <td>{brl(c.icms.vICMS)}</td>
                    <td>{c.ibscbs ? brl(c.ibscbs.vCBS) : "—"}</td>
                    <td>{c.ibscbs ? brl(c.ibscbs.vIBSUF) : "—"}</td>
                    <td>{c.ibscbs ? brl(c.ibscbs.vIBSMun) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
