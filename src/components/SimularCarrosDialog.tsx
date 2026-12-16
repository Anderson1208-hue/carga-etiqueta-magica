import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2, Truck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { simularCarros, type NotaSimulacao } from "@/lib/simulacao-carros";
import { getMacroRegiaoLabel } from "@/lib/macro-regioes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface Props {
  agendamentos: { id: string; nf_id: string }[];
  disabled?: boolean;
}

const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });

export function SimularCarrosDialog({ agendamentos, disabled }: Props) {
  const [aberto, setAberto] = useState(false);
  const [capacidadeM3, setCapacidadeM3] = useState(30);
  const [capacidadeKg, setCapacidadeKg] = useState(8000);
  const nfIds = useMemo(() => Array.from(new Set(agendamentos.map(a => a.nf_id))).sort(), [agendamentos]);
  const chaveConsulta = nfIds.join(",");
  const { data: notas = [], isLoading, isError } = useQuery({
    queryKey: ["simulacao-carros", chaveConsulta],
    enabled: aberto && nfIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("notas_fiscais")
        .select("id, numero_nf, dest_razao_social, cnpj_destinatario, dest_bairro, dest_cidade, dest_cep, dest_logradouro, dest_numero, peso_bruto, volume_m3, qtd_volumes, itens_nf(q_com, x_prod)")
        .in("id", nfIds);
      if (error) throw error;
      return (data || []) as NotaSimulacao[];
    },
    staleTime: 60_000,
  });
  const carros = useMemo(() => simularCarros(notas, capacidadeM3, capacidadeKg), [notas, capacidadeM3, capacidadeKg]);
  const semVolume = notas.filter(n => !(Number(n.volume_m3) > 0));
  const acimaCapacidade = notas.filter(n => Number(n.volume_m3) > capacidadeM3 || Number(n.peso_bruto) > capacidadeKg);
  const capacidadeValida = capacidadeM3 > 0 && capacidadeKg > 0;

  return <>
    <Button variant="outline" size="sm" onClick={() => setAberto(true)} disabled={disabled || agendamentos.length === 0}>
      <Truck className="w-4 h-4 mr-1" /> Simular carros ({agendamentos.length})
    </Button>
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Simulação de carros</DialogTitle>
          <DialogDescription>Estimativa dos agendamentos filtrados. Nada será salvo ou alterado.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-end gap-3 rounded-lg border p-3">
          <div className="space-y-1">
            <Label htmlFor="sim-capacidade-m3">Capacidade por carro (m³)</Label>
            <Input id="sim-capacidade-m3" type="number" min="0.1" step="0.1" value={capacidadeM3} onChange={e => setCapacidadeM3(Number(e.target.value))} className="w-40" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-capacidade-kg">Capacidade por carro (kg)</Label>
            <Input id="sim-capacidade-kg" type="number" min="1" step="100" value={capacidadeKg} onChange={e => setCapacidadeKg(Number(e.target.value))} className="w-40" />
          </div>
          {!isLoading && !isError && capacidadeValida && <div className="ml-auto text-right"><p className="text-2xl font-bold">{carros.length}</p><p className="text-sm text-muted-foreground">carros estimados</p></div>}
        </div>
        {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
          : isError ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar os dados das notas. Feche o quadro e tente novamente.</p>
          : !capacidadeValida ? <p role="alert" className="text-sm text-destructive">Informe capacidades de volume e peso maiores que zero.</p>
          : <>
            {(semVolume.length > 0 || acimaCapacidade.length > 0) && <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
              {semVolume.length > 0 && <p className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" /><span><strong>{semVolume.length} nota(s) sem m³:</strong> {semVolume.map(n => n.numero_nf).join(", ")}. A estimativa pode indicar menos carros que o necessário.</span></p>}
              {acimaCapacidade.length > 0 && <p className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" /><span><strong>{acimaCapacidade.length} nota(s) acima da capacidade:</strong> {acimaCapacidade.map(n => `${n.numero_nf} (${n.dest_razao_social || "destinatário não informado"})`).join(", ")}. Cada uma ficou em um carro próprio.</span></p>}
            </div>}
            <p className="text-xs text-muted-foreground">Cálculo por macro região, volume e peso. É uma estimativa de frota; a sequência e a divisão final continuam na Roteirização.</p>
            <div className="grid gap-3 md:grid-cols-2">
              {carros.map(carro => <section key={carro.numero} className="rounded-lg border p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div><h3 className="font-semibold">Carro {carro.numero}</h3><p className="text-xs text-muted-foreground">{getMacroRegiaoLabel(carro.macroRegiao)}</p></div>
                  <Badge variant="secondary">{carro.entregas.length} entrega(s)</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div><p className="text-muted-foreground text-xs">Volume</p><p className="font-medium">{numero.format(carro.volume)} / {numero.format(capacidadeM3)} m³</p></div>
                  <div><p className="text-muted-foreground text-xs">Peso</p><p className="font-medium">{numero.format(carro.peso)} / {numero.format(capacidadeKg)} kg</p></div>
                  <div><p className="text-muted-foreground text-xs">Caixas</p><p className="font-medium">{numero.format(carro.caixas)}</p></div>
                </div>
                <div className="space-y-2 border-t pt-2">
                  {carro.entregas.map(entrega => <div key={entrega.chave} className="text-sm">
                    <p className="font-medium">{entrega.destinatario}</p>
                    <p className="text-xs text-muted-foreground">{entrega.bairro} · {entrega.cidade} · NF {entrega.nfs.join(", ")}</p>
                    <p className="text-xs">{numero.format(entrega.caixas)} cx · {numero.format(entrega.volume)} m³ · {numero.format(entrega.peso)} kg{entrega.semVolume > 0 ? ` · ${entrega.semVolume} NF sem m³` : ""}</p>
                  </div>)}
                </div>
              </section>)}
            </div>
          </>}
      </DialogContent>
    </Dialog>
  </>;
}
