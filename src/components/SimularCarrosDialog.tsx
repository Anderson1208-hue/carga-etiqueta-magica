import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2, Truck, Undo2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { agruparNotasPorCliente, filtrarClientes, somarNotas, type NotaSimulacao, type TotaisSimulacao } from "@/lib/simulacao-carros";
import { getMacroRegiaoLabel } from "@/lib/macro-regioes";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface Props {
  agendamentos: { id: string; nf_id: string }[];
  disabled?: boolean;
}

const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });
const LOTE = 100;

export function SimularCarrosDialog({ agendamentos, disabled }: Props) {
  const [aberto, setAberto] = useState(false);
  const [capacidadeM3, setCapacidadeM3] = useState(30);
  const [capacidadeKg, setCapacidadeKg] = useState(8000);
  // Tudo fica apenas na memória da tela: nenhuma carga, rota ou veículo é gravado.
  const [selecionadas, setSelecionadas] = useState<Set<string>>(new Set());
  const [carros, setCarros] = useState<string[][]>([]);

  const nfIds = useMemo(() => Array.from(new Set(agendamentos.map(a => a.nf_id))).sort(), [agendamentos]);
  const { data: notas = [], isLoading, isError } = useQuery({
    queryKey: ["simulacao-carros", nfIds.join(",")],
    enabled: aberto && nfIds.length > 0,
    queryFn: async () => {
      const todas: NotaSimulacao[] = [];
      for (let i = 0; i < nfIds.length; i += LOTE) {
        const { data, error } = await supabase.from("notas_fiscais")
          .select("id, numero_nf, razao_social_emitente, cnpj_emitente, dest_razao_social, cnpj_destinatario, dest_bairro, dest_cidade, dest_cep, dest_logradouro, dest_numero, peso_bruto, volume_m3, qtd_volumes, itens_nf(q_com, x_prod, u_com)")
          .in("id", nfIds.slice(i, i + LOTE));
        if (error) throw error;
        todas.push(...((data || []) as NotaSimulacao[]));
      }
      return todas;
    },
    staleTime: 60_000,
  });

  const clientes = useMemo(() => agruparNotasPorCliente(notas), [notas]);
  const noCarro = useMemo(() => new Set(carros.flat()), [carros]);
  const disponiveis = useMemo(() => filtrarClientes(clientes, id => !noCarro.has(id)), [clientes, noCarro]);
  const notasDisponiveis = disponiveis.flatMap(c => c.notas);
  const marcadas = notasDisponiveis.filter(n => selecionadas.has(n.id));
  const totalMarcadas = somarNotas(marcadas);
  const carrosMontados = carros
    .map(ids => filtrarClientes(clientes, id => ids.includes(id)))
    .map(lista => ({ clientes: lista, total: somarNotas(lista.flatMap(c => c.notas)) }));

  const acima = (t: TotaisSimulacao) => (capacidadeM3 > 0 && t.volume > capacidadeM3 + 1e-9) || (capacidadeKg > 0 && t.peso > capacidadeKg + 1e-9);
  const alternar = (ids: string[], marcar: boolean) => setSelecionadas(atual => {
    const novo = new Set(atual);
    ids.forEach(id => marcar ? novo.add(id) : novo.delete(id));
    return novo;
  });
  const formarVeiculo = () => {
    if (marcadas.length === 0) return;
    setCarros(atual => [...atual, marcadas.map(n => n.id)]);
    setSelecionadas(new Set());
  };
  const desfazer = (indice: number) => setCarros(atual => atual.filter((_, i) => i !== indice));
  const recomecar = () => { setCarros([]); setSelecionadas(new Set()); };

  const linhaTotais = (t: TotaisSimulacao) => <>
    {t.notas} NF · {numero.format(t.caixas)} cx · {numero.format(t.volume)} m³ · {numero.format(t.peso)} kg
  </>;

  return <>
    <Button variant="outline" size="sm" onClick={() => setAberto(true)} disabled={disabled || agendamentos.length === 0}>
      <Truck className="w-4 h-4 mr-1" /> Simular carros ({agendamentos.length})
    </Button>
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogContent className="sm:max-w-6xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Simulação de carros</DialogTitle>
          <DialogDescription>Marque as notas e forme os veículos. É apenas um teste: nada será salvo ou alterado.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-end gap-3 rounded-lg border p-3">
          <div className="space-y-1">
            <Label htmlFor="sim-capacidade-m3">Capacidade por carro (m³)</Label>
            <Input id="sim-capacidade-m3" type="number" min="0" step="0.1" value={capacidadeM3} onChange={e => setCapacidadeM3(Number(e.target.value))} className="w-40" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-capacidade-kg">Capacidade por carro (kg)</Label>
            <Input id="sim-capacidade-kg" type="number" min="0" step="100" value={capacidadeKg} onChange={e => setCapacidadeKg(Number(e.target.value))} className="w-40" />
          </div>
          <div className="ml-auto flex items-center gap-4 text-right">
            <div><p className="text-2xl font-bold" data-testid="sim-total-carros">{carros.length}</p><p className="text-sm text-muted-foreground">veículo(s) formado(s)</p></div>
            <div><p className="text-2xl font-bold" data-testid="sim-notas-restantes">{notasDisponiveis.length}</p><p className="text-sm text-muted-foreground">nota(s) sem veículo</p></div>
          </div>
        </div>
        {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
          : isError ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar os dados das notas. Feche o quadro e tente novamente.</p>
          : <div className="grid gap-4 lg:grid-cols-2">
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">Notas por cliente</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => alternar(notasDisponiveis.map(n => n.id), true)} disabled={notasDisponiveis.length === 0}>Marcar todas</Button>
                  <Button variant="ghost" size="sm" onClick={() => setSelecionadas(new Set())} disabled={marcadas.length === 0}>Desmarcar</Button>
                </div>
              </div>
              <div className={`sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-3 text-sm ${acima(totalMarcadas) ? "border-destructive" : ""}`}>
                <div>
                  <p className="font-medium" data-testid="sim-selecao">Selecionado: {linhaTotais(totalMarcadas)}</p>
                  {acima(totalMarcadas) && <p className="flex items-center gap-1 text-xs text-destructive"><AlertTriangle className="h-3 w-3" /> Acima da capacidade informada</p>}
                  {totalMarcadas.semVolume > 0 && <p className="text-xs text-amber-700 dark:text-amber-400">{totalMarcadas.semVolume} nota(s) sem m³ cadastrado</p>}
                </div>
                <Button size="sm" onClick={formarVeiculo} disabled={marcadas.length === 0}><Truck className="w-4 h-4 mr-1" /> Formar veículo</Button>
              </div>
              {disponiveis.length === 0 && <p className="text-sm text-muted-foreground">Todas as notas já estão em um veículo.</p>}
              {disponiveis.map(cliente => {
                const ids = cliente.notas.map(n => n.id);
                const qtd = ids.filter(id => selecionadas.has(id)).length;
                const total = somarNotas(cliente.notas);
                return <div key={cliente.chave} className="rounded-lg border">
                  <label className="flex cursor-pointer items-start gap-3 border-b bg-muted/40 p-3">
                    <Checkbox className="mt-0.5" checked={qtd === ids.length ? true : qtd > 0 ? "indeterminate" : false} onCheckedChange={v => alternar(ids, v === true)} aria-label={`Selecionar todas as notas de ${cliente.destinatario}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{cliente.destinatario}</span>
                      <span className="block text-xs text-muted-foreground">{cliente.bairro} · {cliente.cidade} · {getMacroRegiaoLabel(cliente.macroRegiao)}</span>
                      <span className="block text-xs">{linhaTotais(total)}</span>
                    </span>
                  </label>
                  <div className="divide-y">
                    {cliente.notas.map(nf => <label key={nf.id} className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                      <Checkbox checked={selecionadas.has(nf.id)} onCheckedChange={v => alternar([nf.id], v === true)} aria-label={`NF ${nf.numero}`} />
                      <span className="w-24 font-medium">NF {nf.numero}</span>
                      <span className="min-w-0 flex-1 text-xs text-muted-foreground">
                        <span className="block" data-testid={`sim-embarcador-${nf.id}`}>Embarcador: {nf.embarcador}</span>
                        <span className="block">{numero.format(nf.caixas)} cx · {nf.semVolume ? <span className="text-amber-700 dark:text-amber-400">sem m³</span> : `${numero.format(nf.volume)} m³`} · {numero.format(nf.peso)} kg</span>
                      </span>
                    </label>)}
                  </div>
                </div>;
              })}
            </section>
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">Veículos formados</h3>
                <Button variant="ghost" size="sm" onClick={recomecar} disabled={carros.length === 0}>Recomeçar</Button>
              </div>
              {carrosMontados.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Marque as notas ao lado e clique em "Formar veículo".</p>}
              {carrosMontados.map((carro, indice) => <div key={indice} className={`space-y-3 rounded-lg border p-4 ${acima(carro.total) ? "border-destructive" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold">Carro {indice + 1}</h4>
                    <p className="text-xs text-muted-foreground">{carro.clientes.length} entrega(s) · {carro.total.notas} nota(s)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {acima(carro.total) && <Badge variant="destructive">Acima da capacidade</Badge>}
                    <Button variant="outline" size="sm" onClick={() => desfazer(indice)} aria-label={`Desfazer carro ${indice + 1}`}><Undo2 className="w-4 h-4 mr-1" /> Desfazer</Button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div><p className="text-xs text-muted-foreground">Volume</p><p className="font-medium">{numero.format(carro.total.volume)}{capacidadeM3 > 0 ? ` / ${numero.format(capacidadeM3)}` : ""} m³</p></div>
                  <div><p className="text-xs text-muted-foreground">Peso</p><p className="font-medium">{numero.format(carro.total.peso)}{capacidadeKg > 0 ? ` / ${numero.format(capacidadeKg)}` : ""} kg</p></div>
                  <div><p className="text-xs text-muted-foreground">Caixas</p><p className="font-medium">{numero.format(carro.total.caixas)}</p></div>
                </div>
                {carro.total.semVolume > 0 && <p className="text-xs text-amber-700 dark:text-amber-400">{carro.total.semVolume} nota(s) sem m³ cadastrado: o volume real é maior.</p>}
                <div className="space-y-2 border-t pt-2">
                  {carro.clientes.map(cliente => <div key={cliente.chave} className="text-sm">
                    <p className="font-medium">{cliente.destinatario}</p>
                    <p className="text-xs text-muted-foreground">{cliente.bairro} · {cliente.cidade}</p>
                    {cliente.notas.map(nf => <p key={nf.id} className="text-xs text-muted-foreground" data-testid={`sim-carro-embarcador-${nf.id}`}>NF {nf.numero} · Embarcador: {nf.embarcador}</p>)}
                  </div>)}
                </div>
              </div>)}
            </section>
          </div>}
      </DialogContent>
    </Dialog>
  </>;
}
