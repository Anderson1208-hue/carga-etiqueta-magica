import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileUp } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { parseNotfisFile } from "@/lib/notfis-parser";
import type { PrefaturaParseResult } from "@/lib/prefatura-utils";

const money = (value: unknown) => typeof value === "number" ? value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—";
const labels: Record<string, string> = {
  remessa: "Remessa", meio_transporte: "Meio de transporte", tipo_transporte: "Tipo de transporte", tipo_carga: "Tipo de carga", condicao_frete: "Condição de frete", natureza: "Natureza", acondicionamento: "Acondicionamento", volumes: "Volumes", peso_cubagem: "Peso cubado", tipo_icms: "Tipo de ICMS", seguro: "Seguro", valor_seguro: "Valor do seguro", valor_cobrado: "Valor cobrado", placa: "Placa", plano_carga: "Plano de carga", frete_peso: "Frete peso", pedagio: "Pedágio", outras_taxas: "Outras taxas", acao_documento: "Ação do documento", valor_icms: "ICMS", valor_icms_retido: "ICMS retido", bonificacao: "Bonificação", codigo_evento: "Código do evento", descricao_evento: "Descrição do evento", valor_cbs: "CBS", valor_ibs_uf: "IBS estadual", valor_ibs_municipal: "IBS municipal", embarcadora: "Embarcadora", destinatario: "Destinatário", razao_social: "Razão social", documento: "CNPJ/CPF", cnpj: "CNPJ", inscricao_estadual: "Inscrição estadual", endereco: "Endereço", bairro: "Bairro", cidade: "Cidade", cep: "CEP", codigo_municipio: "Código do município", uf: "UF", comunicacao: "Contato", data_embarque: "Data de embarque", mercadorias: "Mercadorias", descricao: "Descrição", lotes_seriais: "Lotes e seriais", cfop: "CFOP", tipo_periodo_entrega: "Período de entrega", data_inicial: "Data inicial", hora_inicial: "Hora inicial", data_final: "Data final", hora_final: "Hora final", local_desembarque: "Local de desembarque", calculo_frete_diferenciado: "Frete diferenciado", tabela_frete: "Tabela de frete", tipo_veiculo: "Tipo de veículo", nfs_entregues_junto: "Notas entregues junto", serie: "Série", numero: "Número", linha_arquivo: "Linha do arquivo", tipo_registro: "Registro",
};
function Fields({ data }: { data: Record<string, unknown> }) {
  return <dl className="grid gap-3 sm:grid-cols-2">
    {Object.entries(data).filter(([key]) => key in labels).map(([key, value]) => <div key={key} className="min-w-0">
      <dt className="text-xs text-muted-foreground">{labels[key]}</dt>
      <dd className="break-words text-sm">
        {Array.isArray(value) ? <div className="space-y-3">{value.map((v, i) => typeof v === "object" && v !== null ? <Fields key={i} data={v as Record<string, unknown>} /> : <div key={i}>{String(v)}</div>)}</div>
          : typeof value === "object" && value !== null ? <Fields data={value as Record<string, unknown>} />
          : value === null || value === "" ? "—" : String(value)}
      </dd>
    </div>)}
  </dl>;
}

export default function NotfisHershey() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<PrefaturaParseResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const read = async () => {
    if (!file) return;
    setLoading(true); setResult(null); setError("");
    try { setResult(await parseNotfisFile(file, "hershey_rt")); }
    catch (e) { setError(e instanceof Error ? e.message : "Não foi possível ler o arquivo"); }
    finally { setLoading(false); }
  };
  return <MainLayout><div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">NOTFIS Hershey’s</h1>
      <Button variant="outline" asChild><Link to="/integracoes/conemb-hershey"><ArrowLeft className="mr-2 h-4 w-4" />CONEMB / DOCCOB</Link></Button>
    </div>
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-0 flex-1"><Label htmlFor="notfis-hershey-file">Arquivo NOTFIS — CBS/IBS</Label><Input id="notfis-hershey-file" type="file" accept=".txt,.edi,.notfis" disabled={loading} onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null); setError(""); }} /></div>
      <Button onClick={read} disabled={!file || loading}><FileUp className="mr-2 h-4 w-4" />{loading ? "Lendo..." : "Ler arquivo"}</Button>
    </div>
    {error && <p role="alert" className="break-words text-destructive">{error}</p>}
    {result && <>
      <dl className="flex flex-wrap gap-8 border-y py-4">
        <div><dt className="text-sm text-muted-foreground">Notas</dt><dd className="text-xl font-semibold">{result.itens.length}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Valor das NFs</dt><dd className="text-xl font-semibold">{money(result.total_valor_nf)}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Frete informado</dt><dd className="text-xl font-semibold">{money(result.total_valor_frete)}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Embarcadora</dt><dd className="text-xl font-semibold">{result.cliente_cnpj_inferido}</dd></div>
      </dl>
      <div className="overflow-x-auto"><Table>
        <TableHeader><TableRow>{["NF / Série", "Emissão", "Valor NF", "Peso (kg)", "Volumes", "CBS", "IBS UF", "IBS municipal", "Ação"].map((name) => <TableHead key={name} className="whitespace-nowrap">{name}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{result.itens.map((item) => <TableRow key={item.linha_arquivo}>
          <TableCell>{item.numero_nf_cliente} / {item.serie_cliente}</TableCell><TableCell className="whitespace-nowrap">{item.data_emissao_cliente?.split("-").reverse().join("/")}</TableCell>
          <TableCell className="whitespace-nowrap">{money(item.valor_nf_cliente)}</TableCell><TableCell>{item.peso_cliente?.toLocaleString("pt-BR")}</TableCell><TableCell>{String(item.raw_jsonb.volumes)}</TableCell>
          <TableCell>{money(item.raw_jsonb.valor_cbs)}</TableCell><TableCell>{money(item.raw_jsonb.valor_ibs_uf)}</TableCell><TableCell>{money(item.raw_jsonb.valor_ibs_municipal)}</TableCell><TableCell>{item.raw_jsonb.acao_documento === "E" ? "Exclusão informada" : item.raw_jsonb.acao_documento === "I" ? "Inclusão informada" : "—"}</TableCell>
        </TableRow>)}</TableBody>
      </Table></div>
      <div className="divide-y">{result.itens.map((item) => <details key={item.linha_arquivo} className="py-3">
        <summary className="cursor-pointer font-medium">NF {item.numero_nf_cliente} — Dados e complementos</summary>
        <div className="space-y-4 pt-4"><p className="break-all font-mono text-xs">{item.chave_acesso_cliente || "Sem chave de acesso"}</p><Fields data={item.raw_jsonb} />
          {(item.raw_jsonb.registros_complementares as Record<string, unknown>[]).map((record, i) => <section key={i} className="border-t pt-3"><h2 className="mb-3 font-medium">Registro {String(record.tipo_registro)}</h2><Fields data={record} /></section>)}
        </div>
      </details>)}</div>
    </>}
  </div></MainLayout>;
}