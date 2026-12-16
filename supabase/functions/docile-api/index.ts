import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { operatorAccessStatus } from '../_shared/approved-operator.ts';
import { type EnvioDocile, montarPayload, podeEnviarCanhoto, urlDocile } from './regras.ts';

// Sem retroativo: só baixas e agendamentos a partir do início da fase de testes.
const INICIO = '2026-12-16';
const MAX_TENTATIVAS = 5;
const ORCAMENTO_MS = 45_000;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

const Body = z.discriminatedUnion('acao', [
  z.object({ acao: z.literal('sincronizar'), limite: z.number().int().min(1).max(50).optional() }).strict(),
  z.object({ acao: z.literal('reenviar'), id: z.string().uuid() }).strict(),
]);

function base64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// A Docile recusa canhoto acima de 2100 KB. Só a cópia enviada é reduzida, pelo armazenamento
// (decodificar a foto dentro da função estoura o limite de processamento); a foto guardada não muda.
const LIMITE_CANHOTO = 2_000_000;
// deno-lint-ignore no-explicit-any
async function caberNoLimite(db: any, caminho: string, original: Uint8Array): Promise<Uint8Array> {
  if (original.byteLength <= LIMITE_CANHOTO) return original;
  for (const [width, quality] of [[2000, 85], [1600, 80], [1280, 75]]) {
    const { data: sig } = await db.storage.from('comprovantes')
      .createSignedUrl(caminho, 120, { transform: { width, quality, resize: 'contain' } });
    if (!sig?.signedUrl) continue;
    const r = await fetch(sig.signedUrl, { headers: { Accept: 'image/jpeg' }, signal: AbortSignal.timeout(20_000) });
    if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('image/jpeg')) { await r.body?.cancel(); continue; }
    const reduzida = new Uint8Array(await r.arrayBuffer());
    if (reduzida.byteLength > 0 && reduzida.byteLength <= LIMITE_CANHOTO) return reduzida;
  }
  throw new Error('Não foi possível reduzir o canhoto ao limite da Docile.');
}

// deno-lint-ignore no-explicit-any
async function enviar(db: any, envio: EnvioDocile & { tentativas: number }, auth: string) {
  let http: number | null = null;
  let resposta = '';
  let ok = false;
  try {
    let foto: string | undefined;
    if (envio.tipo === 'canhoto') {
      const { data, error } = await db.storage.from('comprovantes').download(envio.foto_path);
      if (error || !data) throw new Error('Não foi possível ler a foto do canhoto.');
      foto = base64(await caberNoLimite(db, envio.foto_path!, new Uint8Array(await data.arrayBuffer())));
    }
    const res = await fetch(urlDocile(envio.tipo), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: auth },
      body: JSON.stringify(montarPayload(envio, foto)),
      redirect: 'manual',
      signal: AbortSignal.timeout(20_000),
    });
    http = res.status;
    resposta = (await res.text()).slice(0, 2000);
    ok = res.ok;
    // A Docile responde 200 com statuscode/apperrorcode no corpo; recusa no corpo também é erro.
    try {
      const corpo = JSON.parse(resposta);
      if (corpo && typeof corpo === 'object' && ((corpo.statuscode ?? 200) !== 200 || (corpo.apperrorcode ?? 0) !== 0)) ok = false;
    } catch { /* corpo não JSON: vale o status HTTP */ }
  } catch (e) {
    // Mensagens próprias ou de rede; nunca incluem a credencial.
    resposta = e instanceof Error && e.name === 'TimeoutError' ? 'Tempo limite na chamada à Docile.'
      : e instanceof Error && !/fetch|http|tcp|dns/i.test(e.message) ? e.message : 'Falha de comunicação com a Docile.';
  }
  await db.from('docile_api_envios').update({
    status: ok ? 'enviado' : 'erro',
    tentativas: envio.tentativas + 1,
    http_status: http,
    resposta,
    enviado_em: ok ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  }).eq('id', envio.id);
  return ok;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ erro: 'Método não permitido.' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const usuario = Deno.env.get('DOCILE_HODIE_QA_USUARIO');
    const senha = Deno.env.get('DOCILE_HODIE_QA_SENHA');
    if (!url || !key) return json({ erro: 'Configuração interna indisponível.' }, 503);
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const access = await operatorAccessStatus(req.headers.get('Authorization'), db);
    if (access) return json({ erro: access === 401 ? 'Entre no sistema para continuar.' : 'Operador não aprovado.' }, access);
    if (!usuario || !senha) return json({ erro: 'Credenciais de teste da Docile não configuradas.' }, 503);

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ erro: parsed.error.flatten().fieldErrors }, 400);
    const auth = 'Basic ' + btoa(`${usuario}:${senha}`);
    const inicio = Date.now();

    if (parsed.data.acao === 'reenviar') {
      const { data: linha } = await db.from('docile_api_envios')
        .update({ status: 'enviando', updated_at: new Date().toISOString() })
        .eq('id', parsed.data.id).eq('status', 'erro').select('*').maybeSingle();
      if (!linha) return json({ erro: 'Este envio não está com erro ou já está sendo reenviado.' }, 409);
      const ok = await enviar(db, linha, auth);
      return json({ ok, enviados: ok ? 1 : 0, erros: ok ? 0 : 1 });
    }

    // Libera envios interrompidos há mais de 10 minutos.
    await db.from('docile_api_envios').update({ status: 'pendente' })
      .eq('status', 'enviando').lt('updated_at', new Date(Date.now() - 600_000).toISOString());

    const { data: novos, error: filaErro } = await db.rpc('docile_api_enfileirar', { p_desde: INICIO });
    if (filaErro) return json({ erro: 'Não foi possível montar a fila da Docile.' }, 500);

    const limite = parsed.data.limite ?? 20;
    const { data: pendentes, error: pendErro } = await db.from('docile_api_envios')
      .select('*').eq('status', 'pendente').lt('tentativas', MAX_TENTATIVAS)
      .order('created_at').order('tipo', { ascending: false }).order('id').limit(200);
    if (pendErro) return json({ erro: 'Não foi possível ler a fila da Docile.' }, 500);

    const nfIds = [...new Set((pendentes ?? []).filter((p: EnvioDocile) => p.tipo === 'canhoto').map((p: EnvioDocile) => p.nf_id))];
    const entregues = new Set<string>();
    for (let i = 0; i < nfIds.length; i += 100) {
      const { data } = await db.from('docile_api_envios').select('nf_id')
        .eq('tipo', 'entrega').eq('status', 'enviado').in('nf_id', nfIds.slice(i, i + 100));
      for (const r of data ?? []) entregues.add(r.nf_id);
    }

    let enviados = 0, erros = 0, aguardando = 0, processados = 0;
    // Entrega antes do canhoto da mesma nota.
    const ordem = [...(pendentes ?? [])].sort((a, b) => Number(a.tipo === 'canhoto') - Number(b.tipo === 'canhoto'));
    for (const p of ordem) {
      if (processados >= limite || Date.now() - inicio > ORCAMENTO_MS) break;
      if (p.tipo === 'canhoto' && !podeEnviarCanhoto(p.nf_id, entregues)) { aguardando++; continue; }
      const { data: reservado } = await db.from('docile_api_envios')
        .update({ status: 'enviando', updated_at: new Date().toISOString() })
        .eq('id', p.id).eq('status', 'pendente').select('id').maybeSingle();
      if (!reservado) continue;
      processados++;
      const ok = await enviar(db, p, auth);
      if (ok) { enviados++; if (p.tipo === 'entrega') entregues.add(p.nf_id); } else erros++;
    }
    const { count: restantes } = await db.from('docile_api_envios')
      .select('id', { count: 'exact', head: true }).eq('status', 'pendente');
    return json({ ok: true, ambiente: 'qa', novos_na_fila: novos ?? 0, enviados, erros, canhotos_aguardando_entrega: aguardando, restantes: restantes ?? 0 });
  } catch {
    return json({ erro: 'Não foi possível concluir o envio à Docile.' }, 500);
  }
});
