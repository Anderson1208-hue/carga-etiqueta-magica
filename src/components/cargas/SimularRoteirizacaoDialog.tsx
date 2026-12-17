import { useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowDown, ArrowUp, FileDown, Loader2, MapPin, Truck, Undo2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { agruparNotasPorCliente, filtrarClientes, somarNotas, type ClienteSimulacao, type NotaSimulacao, type TotaisSimulacao } from "@/lib/simulacao-carros";
import { agruparClientesPorMr, CD_PADRAO, distanciaRotaKm, lerPercursoOsrm, moverItem, ordenarPorProximidade, retornoKm, urlPercursoOsrm, type PercursoRuas, type Ponto } from "@/lib/simulacao-rota";
import { gerarResumoSimulacaoPDF } from "@/lib/simulacao-rota-pdf";
import { useComercialParalelo } from "@/hooks/useComercialParalelo";
import { getMacroRegiaoLabel } from "@/lib/macro-regioes";
import { MapaRoteirizacao } from "@/components/roteirizacao/MapaRoteirizacao";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface Props {
  cargaId: string;
  titulo: string;
  onClose: () => void;
}

interface CarroSimulado {
  id: number;
  notas: string[];
  /** Chaves dos clientes na ordem de entrega. */
  ordem: string[];
}

const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });
const km = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const PAGINA = 500;
const FORA_DA_SIMULACAO = new Set(["NF REFATURADA", "NF CANCELADA"]);

async function coordenadaPorCep(cep: string | null | undefined): Promise<Ponto | null> {
  const limpo = (cep || "").replace(/\D/g, "");
  if (limpo.length !== 8) return null;
  try {
    const resposta = await fetch(`https://brasilapi.com.br/api/cep/v2/${limpo}`, { signal: AbortSignal.timeout(8000) });
    if (!resposta.ok) return null;
    const c = (await resposta.json())?.location?.coordinates;
    const lat = Number(c?.latitude), lng = Number(c?.longitude);
    return c?.latitude && c?.longitude && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  } catch {
    return null;
  }
}

// Serviço público e gratuito: uma consulta por vez, para não ser recusado com muitos carros.
let filaPercurso: Promise<unknown> = Promise.resolve();
function percursoPelasRuas(paradas: Ponto[]): Promise<PercursoRuas> {
  const consulta = filaPercurso.then(async () => {
    const resposta = await fetch(urlPercursoOsrm(CD_PADRAO, paradas), { signal: AbortSignal.timeout(20000) });
    const percurso = resposta.ok ? lerPercursoOsrm(await resposta.json()) : null;
    if (!percurso) throw new Error("Percurso indisponível");
    return percurso;
  });
  filaPercurso = consulta.catch(() => undefined);
  return consulta;
}

/** Só leitura: coordenadas já usadas em rotas anteriores e, na falta delas, a posição aproximada do CEP. */
async function buscarCoordenadas(clientes: ClienteSimulacao[]): Promise<Record<string, Ponto>> {
  const porCnpj = new Map<string, Ponto>();
  const cnpjs = Array.from(new Set(clientes.map(c => c.cnpj).filter(Boolean) as string[])).sort();
  for (let i = 0; i < cnpjs.length; i += 50) {
    const lote = cnpjs.slice(i, i + 50);
    for (let pagina = 0; pagina < 10; pagina++) {
      const { data, error } = await supabase.from("roteirizacao_paradas")
        .select("id, cnpj_destinatario, latitude, longitude")
        .in("cnpj_destinatario", lote)
        .not("latitude", "is", null)
        .not("longitude", "is", null)
        .order("id")
        .range(pagina * 1000, pagina * 1000 + 999);
      if (error) throw error;
      for (const p of data || []) {
        if (!porCnpj.has(p.cnpj_destinatario)) porCnpj.set(p.cnpj_destinatario, { lat: Number(p.latitude), lng: Number(p.longitude) });
      }
      if ((data || []).length < 1000 || lote.every(c => porCnpj.has(c))) break;
    }
  }
  const coords: Record<string, Ponto> = {};
  const faltando: ClienteSimulacao[] = [];
  for (const c of clientes) {
    const ponto = c.cnpj ? porCnpj.get(c.cnpj) : undefined;
    if (ponto) coords[c.chave] = ponto; else faltando.push(c);
  }
  const porCep = new Map<string, Promise<Ponto | null>>();
  for (let i = 0; i < faltando.length; i += 4) {
    await Promise.all(faltando.slice(i, i + 4).map(async c => {
      const cep = (c.cep || "").replace(/\D/g, "");
      if (!porCep.has(cep)) porCep.set(cep, coordenadaPorCep(cep));
      const ponto = await porCep.get(cep)!;
      if (ponto) coords[c.chave] = ponto;
    }));
  }
  return coords;
}

export function SimularRoteirizacaoDialog({ cargaId, titulo, onClose }: Props) {
  const { allowed: agruparPorMr } = useComercialParalelo();
  const [capacidadeM3, setCapacidadeM3] = useState(30);
  const [capacidadeKg, setCapacidadeKg] = useState(8000);
  const [busca, setBusca] = useState("");
  // Tudo fica apenas na memória desta tela: nenhuma rota, veículo ou status é gravado.
  const [selecionadas, setSelecionadas] = useState<Set<string>>(new Set());
  const [carros, setCarros] = useState<CarroSimulado[]>([]);
  const [proximoId, setProximoId] = useState(1);
  const [carroNoMapa, setCarroNoMapa] = useState<number | null>(null);

  const { data: notas = [], isLoading, isError } = useQuery({
    queryKey: ["simulacao-roteirizacao-notas", cargaId],
    queryFn: async () => {
      const todas: (NotaSimulacao & { status_entrega?: string | null })[] = [];
      for (let inicio = 0; ; inicio += PAGINA) {
        const { data, error } = await supabase.from("notas_fiscais")
          .select("id, numero_nf, status_entrega, razao_social_emitente, cnpj_emitente, dest_razao_social, cnpj_destinatario, dest_bairro, dest_cidade, dest_cep, dest_logradouro, dest_numero, peso_bruto, volume_m3, qtd_volumes, itens_nf(q_com, x_prod, u_com)")
          .eq("carga_id", cargaId)
          .order("id")
          .range(inicio, inicio + PAGINA - 1);
        if (error) throw error;
        todas.push(...((data || []) as any[]));
        if ((data || []).length < PAGINA) break;
      }
      return todas.filter(n => !FORA_DA_SIMULACAO.has(n.status_entrega || ""));
    },
    staleTime: 60_000,
  });

  const clientes = useMemo(() => agruparNotasPorCliente(notas), [notas]);
  const { data: coords = {}, isFetching: localizando, isError: erroCoords } = useQuery({
    queryKey: ["simulacao-roteirizacao-coords", cargaId, clientes.length],
    enabled: clientes.length > 0,
    queryFn: () => buscarCoordenadas(clientes),
    staleTime: 10 * 60_000,
  });

  const noCarro = useMemo(() => new Set(carros.flatMap(c => c.notas)), [carros]);
  const disponiveis = useMemo(() => filtrarClientes(clientes, id => !noCarro.has(id)), [clientes, noCarro]);
  const termo = busca.trim().toLocaleUpperCase("pt-BR");
  const visiveis = useMemo(() => !termo ? disponiveis : disponiveis.filter(c =>
    [c.destinatario, c.bairro, c.cidade, ...c.notas.map(n => n.numero)].some(t => t.toLocaleUpperCase("pt-BR").includes(termo))), [disponiveis, termo]);
  const notasDisponiveis = disponiveis.flatMap(c => c.notas);
  const gruposVisiveis = useMemo(() => agruparPorMr ? agruparClientesPorMr(visiveis) : [{
    macroRegiao: 0, clientes: visiveis, total: somarNotas(visiveis.flatMap(c => c.notas)),
  }], [agruparPorMr, visiveis]);
  const marcadas = notasDisponiveis.filter(n => selecionadas.has(n.id));
  const totalMarcadas = somarNotas(marcadas);
  const semLocal = clientes.filter(c => !coords[c.chave]).length;

  const carrosBase = carros.map(carro => {
    const doCarro = filtrarClientes(clientes, id => carro.notas.includes(id));
    const paradas = carro.ordem.map(ch => doCarro.find(c => c.chave === ch)).filter(Boolean) as ClienteSimulacao[];
    const pontos = paradas.map(c => coords[c.chave]);
    return { ...carro, paradas, pontos, localizados: pontos.filter(Boolean) as Ponto[] };
  });
  // Percurso pelas ruas (só consulta): refaz quando a ordem do carro muda; se falhar, o carro fica em linha reta.
  const percursos = useQueries({
    queries: carrosBase.map(c => ({
      queryKey: ["simulacao-roteirizacao-percurso", c.localizados.map(p => `${p.lat},${p.lng}`).join(";")],
      queryFn: () => percursoPelasRuas(c.localizados),
      enabled: !localizando && c.localizados.length > 0,
      staleTime: Infinity,
      retry: 1,
    })),
  });
  const carrosMontados = carrosBase.map((carro, i) => {
    const percurso = percursos[i]?.data;
    const ida = percurso ? percurso.idaKm : distanciaRotaKm(CD_PADRAO, carro.pontos);
    const volta = percurso ? percurso.voltaKm : retornoKm(CD_PADRAO, carro.pontos);
    return {
      ...carro, total: somarNotas(carro.paradas.flatMap(c => c.notas)), distancia: ida, distanciaIdaVolta: ida + volta,
      pelasRuas: !!percurso, calculando: !percurso && !!percursos[i]?.isFetching, linha: percurso?.linha,
    };
  });
  const noMapa = carrosMontados.find(c => c.id === carroNoMapa) || null;

  const acima = (t: TotaisSimulacao) => (capacidadeM3 > 0 && t.volume > capacidadeM3 + 1e-9) || (capacidadeKg > 0 && t.peso > capacidadeKg + 1e-9);
  const alternar = (ids: string[], marcar: boolean) => setSelecionadas(atual => {
    const novo = new Set(atual);
    ids.forEach(id => marcar ? novo.add(id) : novo.delete(id));
    return novo;
  });
  const formarVeiculo = () => {
    if (marcadas.length === 0) return;
    const ids = marcadas.map(n => n.id);
    const doCarro = filtrarClientes(disponiveis, id => ids.includes(id));
    const ordem = ordenarPorProximidade(CD_PADRAO, doCarro, c => coords[c.chave]).map(c => c.chave);
    setCarros(atual => [...atual, { id: proximoId, notas: ids, ordem }]);
    setCarroNoMapa(proximoId);
    setProximoId(proximoId + 1);
    setSelecionadas(new Set());
  };
  const atualizarOrdem = (id: number, novaOrdem: (ordem: string[]) => string[]) =>
    setCarros(atual => atual.map(c => c.id === id ? { ...c, ordem: novaOrdem(c.ordem) } : c));
  const reordenarPorProximidade = (id: number) => atualizarOrdem(id, ordem =>
    ordenarPorProximidade(CD_PADRAO, ordem, ch => coords[ch]));
  const desfazer = (id: number) => {
    setCarros(atual => atual.filter(c => c.id !== id));
    if (carroNoMapa === id) setCarroNoMapa(null);
  };
  const baixarResumo = () => gerarResumoSimulacaoPDF(titulo, carrosMontados.map(c => ({ ...c, acima: acima(c.total) })), notasDisponiveis.length)
    .save(`Simulacao_Roteirizacao_${titulo.replace(/[^\w-]+/g, "_")}.pdf`);
  const recomecar = () => { setCarros([]); setSelecionadas(new Set()); setCarroNoMapa(null); };

  const linhaTotais = (t: TotaisSimulacao) => <>
    {t.notas} NF · {numero.format(t.caixas)} cx · {numero.format(t.volume)} m³ · {numero.format(t.peso)} kg
  </>;

  return (
    <Dialog open onOpenChange={aberto => !aberto && onClose()}>
      <DialogContent className="sm:max-w-7xl max-h-[94vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Simulação de roteirização — carga {titulo}</DialogTitle>
          <DialogDescription>Monte os veículos e ordene as paradas. É apenas um teste: nada será salvo ou alterado, e tudo é descartado ao fechar.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-end gap-3 rounded-lg border p-3">
          <div className="space-y-1">
            <Label htmlFor="simrota-capacidade-m3">Capacidade por carro (m³)</Label>
            <Input id="simrota-capacidade-m3" type="number" min="0" step="0.1" value={capacidadeM3} onChange={e => setCapacidadeM3(Number(e.target.value))} className="w-40" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="simrota-capacidade-kg">Capacidade por carro (kg)</Label>
            <Input id="simrota-capacidade-kg" type="number" min="0" step="100" value={capacidadeKg} onChange={e => setCapacidadeKg(Number(e.target.value))} className="w-40" />
          </div>
          <div className="ml-auto flex items-center gap-4 text-right">
            <div><p className="text-2xl font-bold" data-testid="simrota-total-carros">{carros.length}</p><p className="text-sm text-muted-foreground">veículo(s) formado(s)</p></div>
            <div><p className="text-2xl font-bold" data-testid="simrota-notas-restantes">{notasDisponiveis.length}</p><p className="text-sm text-muted-foreground">nota(s) sem veículo</p></div>
          </div>
        </div>
        {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
          : isError ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar as notas da carga. Feche o quadro e tente novamente.</p>
          : notas.length === 0 ? <p className="text-sm text-muted-foreground">Esta carga não tem notas para simular.</p>
          : <div className="grid gap-4 lg:grid-cols-2">
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{agruparPorMr ? "Notas por MR e cliente" : "Notas por cliente"}</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => alternar(visiveis.flatMap(c => c.notas.map(n => n.id)), true)} disabled={visiveis.length === 0}>Marcar todas</Button>
                  <Button variant="ghost" size="sm" onClick={() => setSelecionadas(new Set())} disabled={marcadas.length === 0}>Desmarcar</Button>
                </div>
              </div>
              <Input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por cliente, bairro, cidade ou nota" aria-label="Buscar notas" />
              {agruparPorMr && <p className="text-xs text-muted-foreground">Agrupamento por MR exclusivo para você. Totais das notas disponíveis nesta busca; nada é salvo.</p>}
              {localizando && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Localizando os endereços no mapa…</p>}
              {erroCoords && <p role="alert" className="text-xs text-destructive">Não foi possível localizar os endereços; a montagem dos veículos continua disponível, sem mapa.</p>}
              {!localizando && !erroCoords && semLocal > 0 && <p className="text-xs text-amber-700 dark:text-amber-400">{semLocal} cliente(s) sem localização: não aparecem no mapa nem entram na distância.</p>}
              <div className={`sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-3 text-sm ${acima(totalMarcadas) ? "border-destructive" : ""}`}>
                <div>
                  <p className="font-medium" data-testid="simrota-selecao">Selecionado: {linhaTotais(totalMarcadas)}</p>
                  {acima(totalMarcadas) && <p className="flex items-center gap-1 text-xs text-destructive"><AlertTriangle className="h-3 w-3" /> Acima da capacidade informada</p>}
                  {totalMarcadas.semVolume > 0 && <p className="text-xs text-amber-700 dark:text-amber-400">{totalMarcadas.semVolume} nota(s) sem m³ cadastrado</p>}
                </div>
                <Button size="sm" onClick={formarVeiculo} disabled={marcadas.length === 0}><Truck className="w-4 h-4 mr-1" /> Formar veículo</Button>
              </div>
              {disponiveis.length === 0 && <p className="text-sm text-muted-foreground">Todas as notas já estão em um veículo.</p>}
              {disponiveis.length > 0 && visiveis.length === 0 && <p className="text-sm text-muted-foreground">Nenhum cliente encontrado para essa busca.</p>}
              {gruposVisiveis.map(grupo => <div key={grupo.macroRegiao} className="space-y-2" data-testid={agruparPorMr ? `simrota-mr-${grupo.macroRegiao}` : undefined}>
                {agruparPorMr && <label className="flex cursor-pointer items-start gap-3 rounded-lg border bg-muted p-3">
                  <Checkbox className="mt-0.5"
                    checked={grupo.clientes.every(c => c.notas.every(n => selecionadas.has(n.id))) ? true : grupo.clientes.some(c => c.notas.some(n => selecionadas.has(n.id))) ? "indeterminate" : false}
                    onCheckedChange={v => alternar(grupo.clientes.flatMap(c => c.notas.map(n => n.id)), v === true)}
                    aria-label={`Selecionar notas da MR ${grupo.macroRegiao}`} />
                  <span>
                    <span className="block text-sm font-semibold">{getMacroRegiaoLabel(grupo.macroRegiao)}</span>
                    <span className="block text-xs">{grupo.clientes.length} cliente(s) · {linhaTotais(grupo.total)}</span>
                  </span>
                </label>}
              {grupo.clientes.map(cliente => {
                const ids = cliente.notas.map(n => n.id);
                const qtd = ids.filter(id => selecionadas.has(id)).length;
                return <div key={cliente.chave} className="rounded-lg border">
                  <label className="flex cursor-pointer items-start gap-3 border-b bg-muted/40 p-3">
                    <Checkbox className="mt-0.5" checked={qtd === ids.length ? true : qtd > 0 ? "indeterminate" : false} onCheckedChange={v => alternar(ids, v === true)} aria-label={`Selecionar todas as notas de ${cliente.destinatario}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{cliente.destinatario}</span>
                      <span className="block text-xs text-muted-foreground">{cliente.bairro} · {cliente.cidade} · {getMacroRegiaoLabel(cliente.macroRegiao)}</span>
                      <span className="block text-xs">{linhaTotais(somarNotas(cliente.notas))}</span>
                    </span>
                  </label>
                  <div className="divide-y">
                    {cliente.notas.map(nf => <label key={nf.id} className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                      <Checkbox checked={selecionadas.has(nf.id)} onCheckedChange={v => alternar([nf.id], v === true)} aria-label={`NF ${nf.numero}`} />
                      <span className="w-24 font-medium">NF {nf.numero}</span>
                      <span className="min-w-0 flex-1 text-xs text-muted-foreground">{numero.format(nf.caixas)} cx · {nf.semVolume ? <span className="text-amber-700 dark:text-amber-400">sem m³</span> : `${numero.format(nf.volume)} m³`} · {numero.format(nf.peso)} kg</span>
                    </label>)}
                  </div>
                </div>;
              })}
              </div>)}
            </section>
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">Veículos formados</h3>
                <div className="flex gap-2">
                  {agruparPorMr && <Button variant="outline" size="sm" onClick={baixarResumo} disabled={carros.length === 0}><FileDown className="w-4 h-4 mr-1" /> Resumo geral em PDF</Button>}
                  <Button variant="ghost" size="sm" onClick={recomecar} disabled={carros.length === 0}>Recomeçar</Button>
                </div>
              </div>
              {noMapa && <div className="space-y-1" data-testid="simrota-mapa">
                <p className="text-sm font-medium">Trajeto do Carro {noMapa.id}</p>
                <MapaRoteirizacao cdLat={CD_PADRAO.lat} cdLng={CD_PADRAO.lng} cdNome="Centro de distribuição"
                  entregas={noMapa.paradas.map((c, i) => ({
                    cep: c.cep || "", cnpjDestinatario: c.cnpj || "", razaoSocial: c.destinatario, enderecoCompleto: c.endereco || "",
                    latitude: coords[c.chave]?.lat ?? null, longitude: coords[c.chave]?.lng ?? null,
                    totalNfs: c.notas.length, totalCaixas: somarNotas(c.notas).caixas, ordem: i + 1,
                  }))} linha={noMapa.linha} />
                <p className="text-xs text-muted-foreground" data-testid="simrota-mapa-legenda">{noMapa.pelasRuas ? "Percurso pelas ruas, na ordem definida, incluindo a volta ao CD."
                  : noMapa.calculando ? "Calculando o percurso pelas ruas…" : "Linha reta entre as paradas: o percurso pelas ruas não está disponível agora."}</p>
              </div>}
              {carrosMontados.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Marque as notas ao lado e clique em "Formar veículo".</p>}
              {carrosMontados.map(carro => <div key={carro.id} className={`space-y-3 rounded-lg border p-4 ${acima(carro.total) ? "border-destructive" : carro.id === carroNoMapa ? "border-primary" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold">Carro {carro.id}</h4>
                    <p className="text-xs text-muted-foreground">{carro.paradas.length} parada(s) · {carro.total.notas} nota(s)</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {acima(carro.total) && <Badge variant="destructive">Acima da capacidade</Badge>}
                    <Button variant={carro.id === carroNoMapa ? "default" : "outline"} size="sm" onClick={() => setCarroNoMapa(carro.id)} aria-label={`Ver carro ${carro.id} no mapa`}><MapPin className="w-4 h-4 mr-1" /> Mapa</Button>
                    <Button variant="outline" size="sm" onClick={() => reordenarPorProximidade(carro.id)} aria-label={`Ordenar carro ${carro.id} por proximidade`}>Ordenar por proximidade</Button>
                    <Button variant="outline" size="sm" onClick={() => desfazer(carro.id)} aria-label={`Desfazer carro ${carro.id}`}><Undo2 className="w-4 h-4 mr-1" /> Desfazer</Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                  <div><p className="text-xs text-muted-foreground">Volume</p><p className="font-medium">{numero.format(carro.total.volume)}{capacidadeM3 > 0 ? ` / ${numero.format(capacidadeM3)}` : ""} m³</p></div>
                  <div><p className="text-xs text-muted-foreground">Peso</p><p className="font-medium">{numero.format(carro.total.peso)}{capacidadeKg > 0 ? ` / ${numero.format(capacidadeKg)}` : ""} kg</p></div>
                  <div><p className="text-xs text-muted-foreground">Caixas</p><p className="font-medium">{numero.format(carro.total.caixas)}</p></div>
                  <div><p className="text-xs text-muted-foreground">Ida ({carro.pelasRuas ? "pelas ruas" : "linha reta"})</p><p className="font-medium" data-testid={`simrota-distancia-${carro.id}`}>≈ {km.format(carro.distancia)} km</p></div>
                  <div><p className="text-xs text-muted-foreground">Ida + volta ao CD</p><p className="font-medium" data-testid={`simrota-idavolta-${carro.id}`}>≈ {km.format(carro.distanciaIdaVolta)} km</p></div>
                </div>
                {carro.calculando && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Calculando o percurso pelas ruas…</p>}
                {!carro.pelasRuas && !carro.calculando && carro.localizados.length > 0 && !localizando && <p className="text-xs text-amber-700 dark:text-amber-400">Percurso pelas ruas indisponível agora: distância em linha reta.</p>}
                {carro.total.semVolume > 0 && <p className="text-xs text-amber-700 dark:text-amber-400">{carro.total.semVolume} nota(s) sem m³ cadastrado: o volume real é maior.</p>}
                <ol className="space-y-1 border-t pt-2">
                  {carro.paradas.map((cliente, i) => <li key={cliente.chave} className="flex items-center gap-2 text-sm" data-testid={`simrota-parada-${carro.id}`}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{cliente.destinatario}</span>
                      <span className="block text-xs text-muted-foreground">{cliente.bairro} · {cliente.cidade} · NF {cliente.notas.map(n => n.numero).join(", ")}{!localizando && !coords[cliente.chave] ? " · sem localização" : ""}</span>
                    </span>
                    <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === 0} onClick={() => atualizarOrdem(carro.id, o => moverItem(o, i, -1))} aria-label={`Subir ${cliente.destinatario}`}><ArrowUp className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === carro.paradas.length - 1} onClick={() => atualizarOrdem(carro.id, o => moverItem(o, i, 1))} aria-label={`Descer ${cliente.destinatario}`}><ArrowDown className="h-4 w-4" /></Button>
                  </li>)}
                </ol>
              </div>)}
            </section>
          </div>}
      </DialogContent>
    </Dialog>
  );
}
