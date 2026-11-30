// Creates an Overhaul SM through the portal with the current login (same steps as the manual process).
// Route = origin -> stops in routing order -> last delivery; never adds stops of other trips.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { operatorAccessStatus } from '../_shared/approved-operator.ts';
import { SM_FORM_TEMPLATE } from '../_shared/overhaul-sm-template.ts';
import { coordenadaConfere, enderecoReferenciaConfere, extrairFormularioReferencia, nomeReferenciaConfere } from '../_shared/overhaul-referencia.ts';
import {
  conferirRota, dataBR, locaisDaRota, melhorMotorista, motoristaConfere, normalizarPlaca, placaRastreada, termosBuscaMotorista, valorBR, type PontoRota,
} from '../_shared/overhaul-sm-regras.ts';

const B = 'https://trafegus.over-haul.com/trafegusweb/public/';
const ORIGEM = { id: 4943370, lat: -22.8613074176, lng: -43.2492269325, descricao: 'EBENEZER MATRIZ (BONSUCESSO/RJ)' };

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
// Pandurata Extrema (shipper address from its authorized CT-e) is the collection-order origin.
const PANDURATA = { cnpj: '70940994008277', razao: 'PANDURATA ALIMENTOS LTDA EXTREMA', logradouro: 'ROD BR 381 FERNAO DIAS KM 937.2', numero: '', bairro: 'DISTRITO INDUSTRIAL ROSEIRA', cidade: 'EXTREMA', uf: 'MG', cep: '37646909' };
const BodyColeta = z.object({ ordem_coleta_id: z.string().uuid() }).strict();
const Body = z.object({
  veiculo_id: z.string().uuid(),
  cnpjs_ordenados: z.array(z.string().min(11)).min(1).max(60),
});

class Portal {
  cookies = new Map<string, string>();
  private hdr(extra: Record<string, string> = {}) {
    return { 'User-Agent': 'Mozilla/5.0', Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '), ...extra };
  }
  private guardar(r: Response) {
    for (const c of r.headers.getSetCookie()) {
      const [kv] = c.split(';'); const i = kv.indexOf('=');
      if (i > 0) this.cookies.set(kv.slice(0, i).trim(), kv.slice(i + 1).trim());
    }
  }
  async req(path: string, init: { method?: string; form?: [string, string][] | Record<string, string>; xhr?: boolean; query?: Record<string, string> } = {}) {
    let url = path.startsWith('http') ? path : B + path;
    if (init.query) url += (url.includes('?') ? '&' : '?') + new URLSearchParams(init.query);
    for (let i = 0; i < 6; i++) {
      const r = await fetch(url, {
        method: init.method ?? (init.form ? 'POST' : 'GET'),
        redirect: 'manual',
        headers: this.hdr({
          ...(init.form ? { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' } : {}),
          ...(init.xhr ? { 'X-Requested-With': 'XMLHttpRequest' } : {}),
          Referer: url,
        }),
        body: init.form ? new URLSearchParams(init.form as any).toString() : undefined,
        signal: AbortSignal.timeout(45000),
      });
      this.guardar(r);
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
        await r.body?.cancel();
        url = new URL(r.headers.get('location')!, url).toString();
        init = { ...init, form: undefined, method: 'GET' };
        continue;
      }
      return { status: r.status, url, text: await r.text() };
    }
    throw new Error('Portal Overhaul: redirecionamentos demais');
  }
  async login() {
    await this.req('login');
    const r = await this.req('login', { form: {
      login: Deno.env.get('OVERHAUL_PORTAL_USUARIO') ?? '', senha: Deno.env.get('OVERHAUL_PORTAL_SENHA') ?? '',
      submit: 'ACESSAR', token_recapcha: '', propriedadesTela: '{"altura":900,"largura":1280}',
    } });
    if (/\/login/.test(r.url)) throw new Error('Login do portal Overhaul recusado');
  }
  async jsonData(path: string, termo: string, length = 50, coluna = 'descricao') {
    const r = await this.req(path, { xhr: true, form: { 'search[value]': termo, start: '0', length: String(length), 'order[0][column]': coluna, 'order[0][dir]': 'asc', resumido: 'true' } });
    try { return JSON.parse(r.text); } catch { throw new Error(`Portal Overhaul respondeu fora do padrão em ${path}`); }
  }
}

const decode = (s: string) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function inputValor(html: string, nome: string): string | null {
  const tag = html.match(new RegExp(`<input[^>]*name="${nome}"[^>]*>`, 'i'))?.[0];
  if (!tag) return null;
  const v = tag.match(/value='([^']*)'/) ?? tag.match(/value="([^"]*)"/);
  return v ? decode(v[1]) : '';
}

async function osrm(pts: [number, number][]) {
  const url = 'https://router.project-osrm.org/route/v1/driving/' + pts.map(([la, lo]) => `${lo},${la}`).join(';') + '?overview=full&geometries=geojson';
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const j = await r.json();
  if (j.code !== 'Ok') throw new Error('Não foi possível traçar a rota no mapa');
  return { km: j.routes[0].distance / 1000, coords: j.routes[0].geometry.coordinates as [number, number][] };
}
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const b64Grande = (s: string) => {
  const bytes = new TextEncoder().encode(s); let bin = '';
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(bin);
};


const semAcento = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();

// Geocodes the customer address via Nominatim (OSM), Brazil-only. Used when there is no
// trustworthy operational coordinate; the register address is considered reliable.
async function geocodificarEndereco(partes: (string | null | undefined)[]): Promise<{ lat: number; lng: number } | null> {
  const q = partes.filter((p) => p && String(p).trim()).join(', ');
  if (!q) return null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(q + ', Brasil')}`;
    const resp = await fetch(url, { headers: { 'User-Agent': 'TLM-Logistica/1.0 (overhaul-sm)' }, signal: AbortSignal.timeout(20000) });
    if (!resp.ok) return null;
    const arr = await resp.json() as { lat: string; lon: string }[];
    if (!Array.isArray(arr) || !arr.length) return null;
    return { lat: parseFloat(arr[0].lat), lng: parseFloat(arr[0].lon) };
  } catch {
    return null;
  }
}

// Creates or corrects the customer in the portal using our register and operational address.
async function sincronizarReferencia(admin: any, portal: Portal, cnpj: string, nfs: any[], refAtual: any) {
  const nf = nfs.find((n) => String(n.cnpj_destinatario || '').replace(/\D/g, '') === cnpj);
  const { data: dests } = await admin.from('destinatarios').select('id, cnpj_cpf, razao_social').limit(20)
    .or(`cnpj_cpf.eq.${cnpj},cnpj_cpf.eq.${String(nf?.cnpj_destinatario || cnpj)}`);
  const dest = (dests ?? []).find((d: any) => String(d.cnpj_cpf || '').replace(/\D/g, '') === cnpj);
  if (!dest) throw new Error(`Cliente CNPJ ${cnpj} sem cadastro no nosso sistema para criar ou corrigir na Overhaul`);
  const { data: end } = await admin.rpc('resolver_endereco_operacional', { _destinatario_id: dest.id });
  const e = Array.isArray(end) ? end[0] : end;
  const endereco = {
    logradouro: e?.logradouro || nf?.dest_logradouro,
    numero: e?.numero || nf?.dest_numero,
    bairro: e?.bairro || nf?.dest_bairro,
    cidade: e?.cidade || nf?.dest_cidade,
    uf: e?.uf || nf?.dest_uf,
    cep: e?.cep || nf?.dest_cep,
  };
  const razao = dest.razao_social || nf?.dest_razao_social || '';
  if (!refAtual) refAtual = await localizarReferenciaPorNomeEndereco(portal, { cnpj, razao, ...endereco });
  let lat = e?.latitude;
  let lng = e?.longitude;
  if (!lat || !lng || ['legado_desconhecido', 'amostra_insuficiente'].includes(e?.origem || e?.origem_coordenada)) {
    // Sem coordenada operacional confiável: geocodifica o endereço do cadastro (considerado confiável).
    const geo = await geocodificarEndereco([endereco.logradouro, endereco.numero, endereco.bairro, endereco.cidade, endereco.uf])
      ?? await geocodificarEndereco([endereco.cep, endereco.cidade, endereco.uf])
      ?? await geocodificarEndereco([endereco.bairro, endereco.cidade, endereco.uf]);
    if (!geo) {
      // Existing portal customers keep working if our geocoding is temporarily unavailable.
      const latPortal = Number(String(refAtual?.latitude ?? '').replace(',', '.'));
      const lngPortal = Number(String(refAtual?.longitude ?? '').replace(',', '.'));
      if (refAtual && Number.isFinite(latPortal) && Number.isFinite(lngPortal)) {
        return { local: { cnpj, razao, ...endereco, lat: latPortal, lng: lngPortal }, alterou: false, refAtual };
      }
      throw new Error(`Cliente CNPJ ${cnpj}: não foi possível localizar o endereço no mapa; confira o cadastro de clientes`);
    }
    lat = geo.lat;
    lng = geo.lng;
  }
  const local: Local = { cnpj, razao, ...endereco, lat, lng };
  if (refAtual && !referenciaDiverge(refAtual, local)) return { local, alterou: false, refAtual };
  await cadastrarLocal(portal, local, refAtual?.id);
  return { local, alterou: true, refAtual };
}

// T1 customer: portal gives only name + CEP; require a unique match in our register, never guess.
async function clientePorNomeCep(admin: any, nome: string, cep: string): Promise<string> {
  const { data } = await admin.from('destinatario_enderecos').select('destinatarios!inner(cnpj_cpf, razao_social)').eq('cep', cep).eq('ativo', true).limit(50);
  const alvo = semAcento(nome).replace(/[^A-Z0-9 ]/g, '').trim();
  const cnpjs = new Set<string>();
  for (const r of data ?? []) {
    const rz = semAcento((r as any).destinatarios?.razao_social || '').replace(/[^A-Z0-9 ]/g, '').trim();
    if (alvo && rz && (rz.startsWith(alvo) || alvo.startsWith(rz))) cnpjs.add(String((r as any).destinatarios.cnpj_cpf || '').replace(/\D/g, ''));
  }
  if (cnpjs.size !== 1) throw new Error(`Cliente "${nome}" CEP ${cep}: ${cnpjs.size ? 'mais de um cadastro encontrado' : 'não encontrado no cadastro de clientes'}; confira o cadastro`);
  return [...cnpjs][0];
}

type Local = { cnpj: string; razao: string; logradouro?: string | null; numero?: string | null; bairro?: string | null; cidade?: string | null; uf?: string | null; cep?: string | null; lat: number; lng: number };
const textoNormalizado = (s: unknown) => semAcento(String(s ?? '')).replace(/\s+/g, ' ');
function descricaoLocal(l: Local) {
  const razao = semAcento(l.razao || '').replace(/["']/g, '');
  const bairro = semAcento(l.bairro || '');
  return `${l.cnpj} ${razao}${bairro ? ` - ${bairro}` : ''}`.slice(0, 120);
}
function enderecoLocal(l: Local) {
  return [l.logradouro, l.numero, l.bairro, l.cidade, l.uf].filter(Boolean).join(', ');
}
function referenciaDiverge(ref: any, l: Local) {
  if (textoNormalizado(ref.descricao) !== textoNormalizado(descricaoLocal(l))) return true;
  if (!coordenadaConfere(ref.latitude, l.lat) || !coordenadaConfere(ref.longitude, l.lng)) return true;
  const enderecoPortal = ref.endereco ?? ref.enderecoReferencia;
  return typeof enderecoPortal === 'string' && textoNormalizado(enderecoPortal) !== textoNormalizado(enderecoLocal(l));
}

// Wrong CNPJ in the portal: locate by name plus CEP/address, never by name alone.
async function localizarReferenciaPorNomeEndereco(portal: Portal, l: Omit<Local, 'lat' | 'lng'>) {
  const razao = semAcento(l.razao || '').replace(/["']/g, '').trim();
  if (razao.length < 5) return null;
  const linhas = (await portal.jsonData('referencia/getjsondata', razao.slice(0, 80), 20)).data ?? [];
  const candidatos = linhas.filter((r: any) => nomeReferenciaConfere(r.descricao, razao)).slice(0, 8);
  const encontrados = new Map<string, any>();
  const cepEsperado = String(l.cep || '').replace(/\D/g, '');
  for (const candidato of candidatos) {
    let enderecoPortal = candidato.endereco ?? candidato.enderecoReferencia ?? '';
    let cepPortal = String(candidato.cep ?? '').replace(/\D/g, '');
    let enderecoOk = enderecoReferenciaConfere(enderecoPortal, l);
    let cepOk = cepEsperado.length === 8 && cepPortal === cepEsperado;
    if (!enderecoOk && !cepOk) {
      const edicao = await portal.req(`referencia/editar/${candidato.id}`);
      const campos = new Map(extrairFormularioReferencia(edicao.text));
      enderecoPortal = String(campos.get('endereco') ?? enderecoPortal);
      cepPortal = String(campos.get('cep') ?? cepPortal).replace(/\D/g, '');
      enderecoOk = enderecoReferenciaConfere(enderecoPortal, l);
      cepOk = cepEsperado.length === 8 && cepPortal === cepEsperado;
    }
    if (enderecoOk || cepOk) encontrados.set(String(candidato.id), candidato);
  }
  if (encontrados.size > 1) {
    throw new Error(`Cliente CNPJ ${l.cnpj}: mais de um cadastro na Overhaul com o mesmo nome e endereço; corrija o CNPJ manualmente`);
  }
  return [...encontrados.values()][0] ?? null;
}

async function cadastrarLocal(portal: Portal, l: Local, referenciaId?: number) {
  const cidadeNome = semAcento(l.cidade || 'RIO DE JANEIRO');
  const uf = semAcento(l.uf || 'RJ');
  const cidades = (await portal.jsonData('cidade/getjsondata', cidadeNome, 20, 'cidade')).data ?? [];
  const cidade = cidades.find((c: any) => semAcento(c.cidade) === `${cidadeNome} - ${uf}`);
  if (!cidade) throw new Error(`Cidade "${cidadeNome}/${uf}" não encontrada no portal Overhaul`);
  const novos: [string, string][] = [
    ['descricao', descricaoLocal(l)], ['temporaria', 'N'], ['codigoExterno', ''], ['cidadeReferencia', String(cidade.id)],
    ['classeReferencia', '23'], ['area', ''], ['raio', '300'], ['km', ''], ['bandeira', ''], ['tlocRefe', 'N'],
    ['tipoLocal', ''], ['raioLocal', ''], ['velocidadeMaxima', ''], ['endereco', enderecoLocal(l)],
    ['latitude', String(l.lat)], ['longitude', String(l.lng)], ['refe_pontos_area', ''],
    ['texto', ''], ['telefone1', ''], ['celular', ''], ['radio', ''], ['email', ''], ['logradouro', ''], ['numero', ''],
    ['complemento', ''], ['tipoLogradouro', ''], ['cep', ''], ['bairro', ''], ['abreviacaoBairro', ''], ['cidade', ''],
    ['dadosClassificacaoGeral', ''], ['possuiSeguranca24h', 'N'], ['possuiPatioFechado', 'N'],
    ['dadosServicosDisponiveis', 'null'], ['validarMaisInformacoes', 'false'], ['ferramentaMapaEndereco', 'gmaps'], ['dono', '4981162'],
  ];
  let campos = novos;
  const acao = referenciaId ? `referencia/editar/${referenciaId}` : 'referencia/cadastro';
  if (referenciaId) {
    const edicao = await portal.req(acao);
    const atuais = extrairFormularioReferencia(edicao.text);
    // Only these fields belong to our customer register; phone, notes and other portal data stay intact.
    const controlados = new Set(['descricao', 'cidadeReferencia', 'endereco', 'latitude', 'longitude']);
    campos = [...atuais.filter(([k]) => !controlados.has(k)), ...novos.filter(([k]) => controlados.has(k))];
  }
  const resp = await portal.req(acao, { xhr: true, form: campos });
  if (resp.status >= 400) throw new Error(`Overhaul recusou ${referenciaId ? 'a correção' : 'o cadastro'} do cliente CNPJ ${l.cnpj}`);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ mensagem: 'Método não permitido' }, 405);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const access = await operatorAccessStatus(req.headers.get('Authorization'), admin as any);
  if (access) return json({ mensagem: access === 401 ? 'Não autenticado' : 'Operador não aprovado' }, access);
  const body = await req.json().catch(() => null);
  if (body?.acao === 'testar_login') {
    try {
      const portal = new Portal();
      await portal.login();
      const consulta = await portal.jsonData('solicitacaomonitoramento/getjsondata', '', 1);
      return json({ status: 'ok', acesso: true, leitura: Array.isArray(consulta.data) });
    } catch (e) {
      return json({ status: 'falha', acesso: false, erro: String((e as Error)?.message ?? e).slice(0, 300) });
    }
  }
  const { data: u } = await admin.auth.getUser(req.headers.get('Authorization')!.replace(/^Bearer\s+/i, ''));
  const coleta = BodyColeta.safeParse(body);
  const parsed = Body.safeParse(body);
  if (!coleta.success && !parsed.success) return json({ mensagem: 'Dados inválidos' }, 400);
  let placa = ''; let dataRota = ''; let nomeMot = ''; let cpfOrdem = ''; let tipo: 'T1' | 'T2' | null = null;
  let entregaT1: { nome: string; cep: string } | null = null; let valorColeta = 0;
  let veiculo_id = ''; let cnpjs: string[] = [];
  let tabela = 'overhaul_sm';
  let registro: Record<string, unknown>;
  if (coleta.success) {
    const { data: o } = await admin.from('ordens_coleta').select('id, placa, motorista, cpf_motorista, data_coleta, status, tipo_percurso').eq('id', coleta.data.ordem_coleta_id).maybeSingle();
    if (!o) return json({ mensagem: 'Ordem de coleta não encontrada' }, 404);
    if (o.status === 'cancelada') return json({ mensagem: 'Ordem de coleta cancelada' }, 400);
    if (o.tipo_percurso !== 'T1' && o.tipo_percurso !== 'T2') return json({ mensagem: 'Informe se a carga é T1 ou T2 na ordem de coleta' }, 400);
    tipo = o.tipo_percurso;
    placa = normalizarPlaca(o.placa || ''); dataRota = o.data_coleta; nomeMot = (o.motorista || '').trim(); cpfOrdem = (o.cpf_motorista || '').replace(/\D/g, '');
    if (!placa) return json({ mensagem: 'Ordem sem placa do cavalo' }, 400);
    const { data: carga } = await admin.from('pandurata_otm_cargas').select('valor_mercadoria, paradas').eq('ordem_coleta_id', o.id).maybeSingle();
    if (!carga) return json({ mensagem: 'Ordem sem carga Pandurata vinculada' }, 400);
    valorColeta = Number(carga.valor_mercadoria || 0);
    const entregas = ((carga.paradas as any[]) ?? []).filter((p) => String(p.tipo || '').toUpperCase() === 'ENTREGA');
    if (tipo === 'T1') {
      // T1 = one delivery straight to the customer; more than one delivery is T2 (distribution from our CD).
      if (entregas.length !== 1) return json({ mensagem: `A carga tem ${entregas.length} entregas no portal; com mais de uma entrega ela é T2` }, 400);
      entregaT1 = { nome: String(entregas[0].nome || ''), cep: (String(entregas[0].local || '').match(/(\d{8})\s*$/)?.[1]) ?? '' };
      if (!entregaT1.cep) return json({ mensagem: 'Entrega sem CEP no portal' }, 400);
    }
    tabela = 'overhaul_sm_coleta';
    registro = { ordem_coleta_id: o.id, placa, data_rota: dataRota, tipo_percurso: tipo, status: 'gerando', criado_por: u.user?.id ?? null };
  } else {
    veiculo_id = parsed.data!.veiculo_id;
    cnpjs = parsed.data!.cnpjs_ordenados.map((c) => c.replace(/\D/g, ''));
    const { data: veic } = await admin.from('veiculos').select('id, placa, motorista, data, status').eq('id', veiculo_id).maybeSingle();
    if (!veic) return json({ mensagem: 'Veículo não encontrado' }, 404);
    if (veic.status === 'cancelado') return json({ mensagem: 'Roteirização cancelada' }, 400);
    placa = normalizarPlaca(veic.placa); dataRota = veic.data; nomeMot = (veic.motorista || '').trim();
    registro = { veiculo_id, placa, data_rota: veic.data, status: 'gerando', criado_por: u.user?.id ?? null };
  }
  if (!placaRastreada(placa)) return json({ mensagem: `Placa ${placa} não está na lista de rastreados` }, 400);

  const { data: reg, error: regErr } = await admin.from(tabela).insert(registro).select('id').single();
  if (regErr) return json({ mensagem: 'Já existe uma SM sendo gerada para esta placa' }, 409);

  const detalhes: Record<string, unknown> = {};
  const finalizar = async (valores: Record<string, unknown>) => {
    await admin.from(tabela).update({ ...valores, detalhes, updated_at: new Date().toISOString() }).eq('id', reg.id);
  };

  try {
    // NFs and order
    let nfs: any[] = [];
    let valor = valorColeta;
    if (!tipo) {
    const { data: vnfs, error } = await admin.from('veiculo_nfs')
      .select('notas_fiscais!inner(numero_nf, cnpj_destinatario, valor_nf, dest_razao_social, dest_logradouro, dest_numero, dest_bairro, dest_cidade, dest_uf, dest_cep)').eq('veiculo_id', veiculo_id).limit(2000);
    if (error) throw new Error('Falha ao ler as notas do veículo');
    nfs = (vnfs ?? []).map((v: any) => v.notas_fiscais);
    if (!nfs.length) throw new Error('Veículo sem notas roteirizadas');
    const doVeiculo = new Set(nfs.map((n: any) => String(n.cnpj_destinatario || '').replace(/\D/g, '')));
    if (new Set(cnpjs).size !== cnpjs.length || cnpjs.length !== doVeiculo.size || cnpjs.some((c) => !doVeiculo.has(c))) {
      throw new Error('Lista de entregas diferente das notas do veículo; atualize a tela e tente de novo');
    }
    valor = nfs.reduce((s: number, n: any) => s + Number(n.valor_nf || 0), 0);
    detalhes.nfs = nfs.map((n: any) => n.numero_nf);
    }
    detalhes.valor = valor;

    const portal = new Portal();
    await portal.login();
    const dBR = dataBR(dataRota);

    // Existing SMs of the vehicle
    const sms = ((await portal.jsonData('solicitacaomonitoramento/getjsondata', placa, 100)).data ?? [])
      .filter((s: any) => normalizarPlaca(s.veiculoPlaca) === placa);
    const maxAntes = Math.max(0, ...sms.map((s: any) => Number(s.id)));
    const doDia = sms.filter((s: any) => String(s.dataPrevisaoInicio || '').startsWith(dBR) && !/CANCEL|EXCLU|FINALIZ/i.test(s.statusViagem || ''));
    if (doDia.length) {
      throw new Error(`Já existe SM ${doDia.map((s: any) => s.id).join(', ')} para ${placa} em ${dBR}; exclua no portal antes de gerar outra`);
    }
    // Vehicle/terminal data come from the vehicle's latest READABLE SM; the driver is resolved per trip.
    // Some SMs (e.g. created manually without route) make the portal's copy form fail — skip to the previous one.
    const modelos = [...sms].sort((a: any, b: any) => b.id - a.id).slice(0, 5);
    if (!modelos.length) throw new Error(`Placa ${placa} sem SM anterior no portal para copiar veículo e rastreador; gerar manualmente a primeira`);
    let modelo: any = null;
    let copia: { text: string } | null = null;
    let veiculos: string | null = null;
    let terminais: string | null = null;
    let motoCopia: any = null;
    let planoGr = '1538';
    for (const cand of modelos) {
      const c = await portal.req(`solicitacaomonitoramento/editar/${cand.id}?copiar=1`);
      const v = inputValor(c.text, 'dadosSolMonitoraVeiculos');
      const t = inputValor(c.text, 'dadosSolMonitoraTerminais');
      if (v && t) {
        modelo = cand;
        copia = c;
        veiculos = v;
        terminais = t;
        motoCopia = JSON.parse(inputValor(c.text, 'dadosSolMonitoraMotoristas') || '[]')[0];
        planoGr = c.text.match(/id="viag_pgpg_codigo"[^>]*>\s*<option value="(\d+)"/)?.[1] ?? '1538';
        break;
      }
    }
    if (!modelo || !copia || !veiculos || !terminais) throw new Error('Não foi possível ler nenhuma SM anterior da placa no portal');
    const vei = JSON.parse(veiculos)[0];

    if (!nomeMot) throw new Error(tipo ? 'Ordem de coleta sem motorista' : 'Veículo sem motorista na roteirização');
    const { data: cad } = await admin.from('motoristas').select('nome, cpf, telefone').ilike('nome', `${nomeMot}%`).eq('ativo', true).limit(5);
    const cadUnico = cad?.length === 1 ? cad[0] : null;
    const cpf = cpfOrdem.length === 11 ? cpfOrdem : (cadUnico?.cpf || '').replace(/\D/g, '');
    let candidatos: any[] = [];
    if (cpf.length === 11) candidatos = ((await portal.jsonData('motorista/getjsondata', cpf, 10, 'nome')).data ?? []).filter((m: any) => String(m.cpf || '').replace(/\D/g, '') === cpf);
    if (!candidatos.length) candidatos = ((await portal.jsonData('motorista/getjsondata', nomeMot, 20, 'nome')).data ?? []).filter((m: any) => motoristaConfere(nomeMot, m.nome));
    candidatos = candidatos.filter((m: any) => String(m.status || '').toUpperCase() === 'ATIVO');
    if (candidatos.length !== 1) {
      // Grafia diferente: usa o cadastro ativo com o nome mais próximo (operador confere e edita se preciso).
      const ativos = ((await portal.jsonData('motorista/getjsondata', nomeMot, 100, 'nome')).data ?? [])
        .filter((m: any) => String(m.status || '').toUpperCase() === 'ATIVO');
      // The portal uses substring matching: "Maximiliano" misses "MAXMILIANO".
      // Broaden by name-token prefixes, never reuse the model SM's driver.
      if (!ativos.length) {
        for (const termo of termosBuscaMotorista(nomeMot)) {
          const rows = (await portal.jsonData('motorista/getjsondata', termo, 100, 'nome')).data ?? [];
          if (rows.length >= 100) detalhes.motorista_consulta_parcial = true;
          for (const row of rows) {
            if (String(row.status || '').toUpperCase() === 'ATIVO' && !ativos.some((a: any) => a.id === row.id)) ativos.push(row);
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      }
      ativos.sort((a: any, b: any) => Number(a.id) - Number(b.id));
      const prox = melhorMotorista(nomeMot, ativos);
      if (prox.escolhido) {
        candidatos = [prox.escolhido];
        detalhes.motorista_nome_roteirizacao = nomeMot;
        detalhes.motorista_similaridade = prox.similaridade;
        detalhes.motorista_revisao_operador = true;
      } else throw new Error(`Motorista "${nomeMot}" não encontrado ativo no portal Overhaul`);
    }
    const m = candidatos[0];
    const motoristas = JSON.stringify([{ motoId: m.id, motoNome: m.nome, motoPrecedencia: '1', motoRg: m.rg, motoCpf: String(m.cpf || '').replace(/\./g, ''), hpmoId: null, hpmoStatus: null }]);
    const mesmoMot = motoCopia?.motoId === m.id;
    const tel = (cadUnico?.telefone || '').replace(/\D/g, '');
    const celularCopia = inputValor(copia.text, 'celular') ?? '';
    const contatoCopia = inputValor(copia.text, 'contatoId') ?? '';
    // Celular é obrigatório no portal: usa o telefone do nosso cadastro; sem ele, reutiliza o contato da SM modelo.
    const telFormatado = tel.length >= 10 ? `(${tel.slice(0, 2)}) ${tel.slice(2, -4)}-${tel.slice(-4)}` : '';
    const celular = mesmoMot ? celularCopia : telFormatado || celularCopia;
    const contatoId = mesmoMot ? contatoCopia : telFormatado ? '' : contatoCopia;
    if (!celular) throw new Error(`Motorista "${nomeMot}" sem telefone no cadastro e SM modelo sem contato; informe o telefone no cadastro de motoristas`);
    detalhes.motorista = m.nome;

    // Customer references by CNPJ: create missing ones and correct divergent existing ones from our data.
    const refes: { id: number; descricao: string; lat: number; lng: number; raio: number }[] = [];
    const cadastrados: string[] = [];
    const atualizados: string[] = [];
    const buscarRef = async (c: string) => {
      const r = (await portal.jsonData('referencia/getjsondata', c)).data ?? [];
      return r.filter((x: any) => String(x.descricao || '').replace(/\D/g, '').startsWith(c))[0] ?? null;
    };
    let origem = { id: ORIGEM.id, lat: ORIGEM.lat, lng: ORIGEM.lng };
    if (tipo) {
      // Collection order: origin Pandurata Extrema; T1 -> its single customer, T2 -> Ebenezer CD.
      let pref = await buscarRef(PANDURATA.cnpj);
      if (!pref) {
        const geo = await geocodificarEndereco([PANDURATA.logradouro, PANDURATA.cidade, PANDURATA.uf])
          ?? await geocodificarEndereco([PANDURATA.bairro, PANDURATA.cidade, PANDURATA.uf])
          ?? await geocodificarEndereco([PANDURATA.cidade, PANDURATA.uf]);
        if (!geo) throw new Error('Não foi possível localizar a Pandurata Extrema no mapa');
        await cadastrarLocal(portal, { ...PANDURATA, ...geo });
        pref = await buscarRef(PANDURATA.cnpj);
        if (!pref) throw new Error('Portal não confirmou o cadastro da Pandurata Extrema');
        cadastrados.push(PANDURATA.cnpj);
      }
      origem = { id: pref.id, lat: pref.latitude, lng: pref.longitude };
      if (tipo === 'T2') refes.push({ id: ORIGEM.id, descricao: ORIGEM.descricao, lat: ORIGEM.lat, lng: ORIGEM.lng, raio: 300 });
      else {
        const cnpj = await clientePorNomeCep(admin, entregaT1!.nome, entregaT1!.cep);
        cnpjs = [cnpj];
        const { data: ends } = await admin.from('destinatario_enderecos').select('logradouro, numero, bairro, cidade, uf, cep, destinatarios!inner(cnpj_cpf, razao_social)')
          .eq('cep', entregaT1!.cep).limit(20);
        const e = (ends ?? []).find((x: any) => String(x.destinatarios?.cnpj_cpf || '').replace(/\D/g, '') === cnpj) as any;
        nfs = [{ cnpj_destinatario: cnpj, dest_razao_social: e?.destinatarios?.razao_social, dest_logradouro: e?.logradouro, dest_numero: e?.numero, dest_bairro: e?.bairro, dest_cidade: e?.cidade, dest_uf: e?.uf }];
        detalhes.cliente_t1 = cnpj;
      }
    }
    for (const c of cnpjs) {
      let refAntes = await buscarRef(c);
      const sincronizado = await sincronizarReferencia(admin, portal, c, nfs, refAntes);
      const { local, alterou } = sincronizado;
      refAntes = sincronizado.refAtual;
      let ref = refAntes;
      if (alterou) {
        ref = await buscarRef(c);
        const mesmaReferencia = ref && (!refAntes || Number(ref.id) === Number(refAntes.id));
        const dadosConferem = ref && coordenadaConfere(ref.latitude, local.lat) && coordenadaConfere(ref.longitude, local.lng)
          && textoNormalizado(ref.descricao) === textoNormalizado(descricaoLocal(local));
        if (!mesmaReferencia || !dadosConferem) {
          throw new Error(`Portal não confirmou ${refAntes ? 'a correção' : 'o cadastro'} do cliente CNPJ ${c}`);
        }
        (refAntes ? atualizados : cadastrados).push(c);
      }
      refes.push({ id: ref.id, descricao: ref.descricao, lat: ref.latitude, lng: ref.longitude, raio: ref.raio });
    }
    detalhes.clientes_cadastrados = cadastrados;
    detalhes.clientes_atualizados = atualizados;
    const destino = refes[refes.length - 1];
    if (!destino) throw new Error('SM sem destino');
    const paradas = refes.slice(0, -1);

    // Route: reuse an identical one with the same name, else create
    const descricao = `TLM SM ${tipo ? `${tipo} ` : ''}${placa} ${dBR}`;
    const refeIds = refes.map((r) => r.id);
    const lerPontos = async (rotaId: number) => {
      const r = await portal.req('solicitacaomonitoramento/getdadosrota', { xhr: true, query: { rotaId: String(rotaId), transportador: '4981162', embarcador: '' } });
      return JSON.parse(r.text) as { rotaDistancia: string; pontos: PontoRota[] };
    };
    let rotaId: number | null = null;
    let dadosRota: { rotaDistancia: string; pontos: PontoRota[] } | null = null;
    for (const rr of ((await portal.jsonData('rota/getjsondata', descricao, 20)).data ?? []).filter((x: any) => String(x.descricao).startsWith(descricao) && x.ativo === 'A')) {
      const d = await lerPontos(rr.id);
      if (!conferirRota(d.pontos, origem.id, refeIds)) { rotaId = rr.id; dadosRota = d; break; }
    }
    if (!rotaId) {
      const pts: [number, number][] = [[origem.lat, origem.lng], ...refes.map((r) => [r.lat, r.lng] as [number, number])];
      const { km, coords } = await osrm(pts);
      const nome = `${descricao} ${new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' })}`;
      const linhas = paradas.map((p, i) => [i + 2, p.descricao, String(p.lat), String(p.lng), 'ENTREGA', '', '', '', String(p.id), '', '3', '', '']);
      const form: Record<string, string> = {
        pontosArrastados: JSON.stringify(pts.map(([lat, lng]) => ({ lat, lng }))), descricao: nome,
        pontoOrigem: String(origem.id), areaOrigem: '', latitudeOrigem: String(origem.lat), longitudeOrigem: String(origem.lng),
        previsaoChegadaOrigem: '', previsaoSaidaOrigem: '',
        pontoDestino: String(destino.id), areaDestino: '', latitudeDestino: String(destino.lat), longitudeDestino: String(destino.lng),
        previsaoChegadaDestino: '', previsaoSaidaDestino: '', distancia: km.toFixed(2), ativo: 'A', identificador: '',
        velocidadeMediaViagem: '', tempoTotalParadoViagem: '', tempoToleranciaAtraso: '', codigoExterno: '', percentualExcedente: '1',
        observacao: 'Gerada pelo sistema TLM', rotaInstrucoes: b64('[]'), dadosInstrucoes: '',
        coordenadasLatitude: b64Grande(coords.map((c) => c[1]).join('|')), coordenadasLongitude: b64Grande(coords.map((c) => c[0]).join('|')),
        dadosPontoRota: b64Grande(JSON.stringify(linhas)), tipoVeiculo: '', tipoCarroceria: '', valorFreteFechado: '', valorFrete: '',
        valorPedagio: '', valorAjudante: '', valorMotoraAdicional: '', valorPostosFiscais: '', valorHorasAdicionais: '', valorKmAdicionais: '',
        dadosValoresFrete: 'null', ferramentaMapaRota: 'gmaps', obrigaAreaPontosRota: 'N',
      };
      await portal.req('rota/cadastro', { xhr: true, form });
      const nova = ((await portal.jsonData('rota/getjsondata', nome, 5)).data ?? []).find((x: any) => x.descricao === nome);
      if (!nova) throw new Error('Portal não confirmou o cadastro da rota');
      rotaId = nova.id;
      dadosRota = await lerPontos(nova.id);
      const erroRota = conferirRota(dadosRota.pontos, origem.id, refeIds);
      if (erroRota) throw new Error(`Rota ${nova.id} salva com problema: ${erroRota}`);
    }
    detalhes.rota_id = rotaId;

    // SM form
    const ov: Record<string, string> = {
      codigoSM: String(modelo.id), codigoSmOriginal: String(modelo.id), codigoOriginal: String(modelo.id),
      planoGr, veiculoTransportador: String(vei.veicId), motoristaPrincipal: String(m.id), celular, contatoId,
      previsaoInicio: `${dBR} 06:00`, previsaoFim: `${dBR} 23:55`, viag_previsao_fim_alterada_manual: '0',
      roteirizarAutomatico: 'N', semRota: 'N', rota: String(rotaId),
      latOrigem: '', lngOrigem: '', latDestino: '', lngDestino: '', codigoOrigem: '', codigoDestino: '',
      descricaoOrigem: '', descricaoDestino: '', origem: String(origem.id), destino: String(destino.id), raioDestino: String(destino.raio ?? 300),
      distancia: valorBR(Number(dadosRota!.rotaDistancia) || 0), valorMercEspecifica: valorBR(valor), valorCarga: valorBR(valor),
      dadosSolMonitoraMotoristas: motoristas, dadosSolMonitoraVeiculos: veiculos, dadosSolMonitoraTerminais: terminais,
      dadosSolMonitoraLocais: JSON.stringify(locaisDaRota(dadosRota!.pontos)), dadosSolMonitoraEventos: '[]',
    };
    const vistos = new Set<string>();
    const form: [string, string][] = [];
    for (const [k, v] of SM_FORM_TEMPLATE) {
      if (k in ov) { if (vistos.has(k)) continue; vistos.add(k); form.push([k, ov[k]]); } else form.push([k, v]);
    }
    for (const k of Object.keys(ov)) if (!vistos.has(k)) form.push([k, ov[k]]);
    const resp = await portal.req(`solicitacaomonitoramento/editar/${modelo.id}?copiar=1`, { form });

    // Confirm the SM really exists
    const depois = ((await portal.jsonData('solicitacaomonitoramento/getjsondata', placa, 100)).data ?? [])
      .filter((s: any) => normalizarPlaca(s.veiculoPlaca) === placa && Number(s.id) > maxAntes && String(s.dataPrevisaoInicio || '').startsWith(dBR));
    if (!depois.length) {
      const alerta = resp.text.match(/class="alert[^"]*"[^>]*>([\s\S]{0,400}?)<\/div>/)?.[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const validacao = resp.text.match(/input-error[\s\S]{0,300}?<ul><li>([^<]+)</)?.[1];
      throw new Error(`Portal não confirmou a SM${alerta ? `: ${alerta}` : ''}${validacao ? ` (validação do portal: ${validacao})` : ''}`);
    }
    const sm = String(Math.max(...depois.map((s: any) => Number(s.id))));
    await finalizar({ status: 'gerada', sm_numero: sm, rota_portal_id: String(rotaId), erro: null });
    return json({ status: 'gerada', sm_numero: sm, rota_id: rotaId });
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 500);
    await finalizar({ status: 'falha', erro: msg, rota_portal_id: detalhes.rota_id ? String(detalhes.rota_id) : null });
    return json({ status: 'falha', erro: msg });
  }
});
