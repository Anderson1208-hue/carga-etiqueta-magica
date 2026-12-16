import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, RefreshCw, Send } from "lucide-react";

const TIPO_LABEL: Record<string, string> = { entrega: "Entrega", canhoto: "Canhoto", agendamento: "Agendamento" };
const STATUS_LABEL: Record<string, string> = { pendente: "Pendente", enviando: "Enviando", enviado: "Enviado", erro: "Erro" };
const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pendente: "outline", enviando: "secondary", enviado: "default", erro: "destructive",
};

function dataHora(v?: string | null) {
  if (!v) return "—";
  const d = new Date(v.length === 10 ? `${v}T00:00:00` : v);
  return isNaN(d.getTime()) ? v : d.toLocaleString("pt-BR", v.length === 10 || v.endsWith("T00:00:00") ? { dateStyle: "short" } : { dateStyle: "short", timeStyle: "short" });
}

function respostaLegivel(http?: number | null, resposta?: string | null) {
  if (!resposta) return "—";
  let texto = resposta;
  try {
    const corpo = JSON.parse(resposta);
    if (typeof corpo?.message === "string" && corpo.message) texto = corpo.message;
  } catch { /* resposta em texto simples */ }
  return http ? `${texto} (HTTP ${http})` : texto;
}

async function mensagemErro(error: any): Promise<string> {
  try {
    const corpo = await error?.context?.json?.();
    if (typeof corpo?.erro === "string") return corpo.erro;
  } catch { /* resposta sem corpo */ }
  return "Não foi possível falar com a integração Docile.";
}

export default function IntegracaoDocile() {
  const { isAdmin, isLoading: sessaoCarregando, user, profile } = useAuth();
  // O perfil chega depois da sessão; aguardar evita redirecionar um administrador.
  const authLoading = sessaoCarregando || (!!user && !profile);
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "todos";
  const queryClient = useQueryClient();

  const { data: envios = [], isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["docile-api-envios", status],
    enabled: isAdmin,
    queryFn: async () => {
      let q = supabase.from("docile_api_envios")
        .select("id, numero_nf, tipo, data_evento, status, tentativas, http_status, resposta, enviado_em, created_at")
        .order("created_at", { ascending: false }).order("id").limit(200);
      if (status !== "todos") q = q.eq("status", status);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  const acao = useMutation({
    mutationFn: async (body: { acao: "sincronizar" } | { acao: "reenviar"; id: string }) => {
      const { data, error } = await supabase.functions.invoke("docile-api", { body });
      if (error) throw new Error(await mensagemErro(error));
      return data as { novos_na_fila?: number; enviados: number; erros: number; restantes?: number; canhotos_aguardando_entrega?: number };
    },
    onSuccess: (r) => {
      const partes = [`${r.enviados} enviado(s)`, `${r.erros} com erro`];
      if (r.restantes != null) partes.push(`${r.restantes} ainda pendente(s)`);
      (r.erros ? toast.warning : toast.success)(`Docile (testes): ${partes.join(", ")}.`);
      queryClient.invalidateQueries({ queryKey: ["docile-api-envios"] });
    },
    onError: (e: Error) => {
      toast.error(e.message);
      queryClient.invalidateQueries({ queryKey: ["docile-api-envios"] });
    },
  });

  if (authLoading) return null;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <MainLayout>
      <div className="space-y-4 p-4">
        <div>
          <h1 className="text-2xl font-bold">Integração Docile</h1>
          <p className="text-sm text-muted-foreground">Entrega, canhoto e agendamento das notas Docile.</p>
        </div>

        <Card className="border-primary/40">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="text-sm">
              <p className="font-semibold">Ambiente de testes (QA) — produção bloqueada</p>
              <p className="text-muted-foreground">
                Considera baixas e agendamentos a partir de 16/12/2026. Nada é enviado à produção da Docile.
              </p>
            </div>
            <Button onClick={() => acao.mutate({ acao: "sincronizar" })} disabled={acao.isPending}>
              {acao.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Buscar e enviar pendentes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">Envios ({envios.length})</CardTitle>
            <div className="flex items-center gap-2">
              <Select
                value={status}
                onValueChange={(v) => setParams((prev) => {
                  const p = new URLSearchParams(prev);
                  if (v === "todos") p.delete("status"); else p.set("status", v);
                  return p;
                })}
              >
                <SelectTrigger className="w-44" aria-label="Situação"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todas as situações</SelectItem>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={() => refetch()} disabled={isFetching} aria-label="Atualizar lista">
                <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Carregando…</p>
            ) : isError ? (
              <p className="py-6 text-center text-sm text-destructive">Não foi possível carregar os envios.</p>
            ) : envios.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Nenhum envio registrado.</p>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>NF</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Data informada</TableHead>
                      <TableHead>Situação</TableHead>
                      <TableHead>Resposta da Docile</TableHead>
                      <TableHead>Tentativas</TableHead>
                      <TableHead>Enviado em</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {envios.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell className="font-medium">{e.numero_nf ?? "—"}</TableCell>
                        <TableCell>{TIPO_LABEL[e.tipo] ?? e.tipo}</TableCell>
                        <TableCell>{dataHora(e.data_evento)}</TableCell>
                        <TableCell><Badge variant={STATUS_VARIANT[e.status] ?? "outline"}>{STATUS_LABEL[e.status] ?? e.status}</Badge></TableCell>
                        <TableCell className="max-w-md break-words text-xs">
                          {respostaLegivel(e.http_status, e.resposta)}
                        </TableCell>
                        <TableCell>{e.tentativas}</TableCell>
                        <TableCell>{dataHora(e.enviado_em)}</TableCell>
                        <TableCell>
                          {e.status === "erro" && (
                            <Button size="sm" variant="outline" disabled={acao.isPending} onClick={() => acao.mutate({ acao: "reenviar", id: e.id })}>
                              Reenviar
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {envios.length === 200 && (
                  <p className="pt-3 text-xs text-muted-foreground">Mostrando os 200 envios mais recentes; use a situação para filtrar.</p>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
