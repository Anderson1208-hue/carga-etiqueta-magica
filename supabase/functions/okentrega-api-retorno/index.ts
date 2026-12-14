// Consulta oficial de retorno da OK Entrega (ws.0.consultanfentregador.php).
// Substitui a consulta pelo portal (que terá código por e-mail em jan/2027).
// A API devolve só o que mudou desde a última chamada: toda resposta é gravada em okentrega_api_retornos.
// Intervalo mínimo de 2h entre chamadas (exigência do manual). Nunca envia imagem nem altera entregas.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { operatorAccessStatus } from '../_shared/approved-operator.ts';

const BASE = 'https://www.okentrega.com.br/assets/ws';
const INTERVALO_MS = 2 * 60 * 60 * 1000;
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const Item = z.object({ DOCUMENTO: z.coerce.string(), STATUSENTREGA: z.string().nullish(), DTSTATUSOCORRENCIAENTREGA: z.string().nullish(), STATUSCANHOTO: z.string().nullish(), MOTIVORECUSA: z.string().nullish() }).passthrough();

const norm = (v?: string | null) => (v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase();
export function statusCanhoto(v?: string | null) {
  const t = norm(v);
  if (t === 'REGISTRADO' || t === 'APROVADO') return { status: 'aprovado', status_comprovante: '1' };
  if (t === 'RECUSADO') return { status: 'recusado', status_comprovante: '2' };
  if (t === 'EM ANALISE') return { status: 'aguardando_aprovacao', status_comprovante: null };
  return null;
}


async function token(db: any) {
  const { data: c } = await db.from('okentrega_token').select('token,expira_em').eq('ambiente', 'producao').maybeSingle();
  if (c?.token && new Date(c.expira_em).getTime() - Date.now() > 3_600_000) return c.token as string;
  const email = (Deno.env.get('OKENTREGA_EMAIL_PRODUCAO') ?? '').trim();
  const password = (Deno.env.get('OKENTREGA_PASSWORD_PRODUCAO') ?? '').trim();
  if (!email || !password) throw new Error('Credenciais da integração ausentes');
  const r = await fetch(`${BASE}/ws.0.loginapp.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }), signal: AbortSignal.timeout(20000) });
  const b = await r.json().catch(() => ({}));
  if (!r.ok || !b?.id) throw new Error(`Login da integração falhou (HTTP ${r.status})`);
  await db.from('okentrega_token').upsert({ ambiente: 'producao', token: b.id, expira_em: new Date(Date.now() + Number(b.ttl ?? 1209600) * 1000).toISOString() }, { onConflict: 'ambiente' });
  return b.id as string;
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return json({ error: 'Configuração ausente' }, 500);
  const db = createClient(url, key);
  const cronToken = req.headers.get('x-okentrega-cron');
  const cron = cronToken ? (await db.rpc('okentrega_validar_cron', { p_token: cronToken })).data === true : false;
  if (!cron && req.headers.get('authorization') !== `Bearer ${key}`) {
    const access = await operatorAccessStatus(req.headers.get('authorization'), db);
    if (access) return json({ error: 'Acesso não autorizado' }, access);
  }
  const corpo: any = await req.json().catch(() => ({}));
  const reproc = z.object({ reprocessar: z.string().uuid() }).safeParse(corpo);
  if (reproc.success) {
    const { data: g } = await db.from('okentrega_api_retornos').select('id,itens').eq('id', reproc.data.reprocessar).is('erro', null).maybeSingle();
    if (!g) return json({ error: 'Retorno não encontrado' }, 404);
    const r = await aplicar(db, Array.isArray(g.itens) ? g.itens : []);
    await db.from('okentrega_api_retornos').update({ atualizados: r.atualizados, nao_encontrados: r.naoEncontrados }).eq('id', g.id);
    return json({ status: 'reprocessado', ...r });
  }
  const { data: ultima } = await db.from('okentrega_api_retornos').select('consultado_em').is('erro', null).order('consultado_em', { ascending: false }).limit(1).maybeSingle();
  if (ultima && Date.now() - new Date(ultima.consultado_em).getTime() < INTERVALO_MS) return json({ status: 'aguardando_intervalo', ultima: ultima.consultado_em });
  const { data: cfg } = await db.from('okentrega_config').select('entregador_id_producao').limit(1).maybeSingle();
  if (!cfg?.entregador_id_producao) return json({ error: 'Entregador não configurado' }, 500);

  let http: number | null = null;
  let body: any = null;
  try {
    const tk = await token(db);
    const r = await fetch(`${BASE}/ws.0.consultanfentregador.php?access_token=${encodeURIComponent(tk)}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: tk }, body: JSON.stringify({ entregador_id: String(cfg.entregador_id_producao) }), signal: AbortSignal.timeout(60000) });
    http = r.status;
    const texto = await r.text();
    try { body = JSON.parse(texto); } catch { body = null; }
    if (!r.ok || !body || Number(body?.resposta_status?.status) !== 200) {
      const erro = `Resposta inválida (HTTP ${r.status}) ${String(body?.resposta_status?.msg ?? texto).slice(0, 200)}`;
      await db.from('okentrega_api_retornos').insert({ http_status: http, erro, itens: body });
      return json({ error: erro }, 502);
    }
  } catch (e) {
    const erro = String((e as Error)?.message ?? e).slice(0, 250);
    await db.from('okentrega_api_retornos').insert({ http_status: http, erro });
    return json({ error: erro }, 502);
  }

  const lista = Array.isArray(body.resposta_dados) ? body.resposta_dados : [];
  // Grava a resposta bruta ANTES de aplicar, para nada se perder.
  const { data: reg, error: regErr } = await db.from('okentrega_api_retornos').insert({ http_status: http, total: lista.length, itens: lista }).select('id').single();
  if (regErr) return json({ error: 'Falha ao registrar retorno' }, 502);

  const r = await aplicar(db, lista);
  await db.from('okentrega_api_retornos').update({ atualizados: r.atualizados, nao_encontrados: r.naoEncontrados }).eq('id', reg.id);
  console.log(JSON.stringify({ api_retorno: true, total: lista.length, ...r }));
  return json({ status: 'ok', total: lista.length, atualizados: r.atualizados, nao_encontrados: r.naoEncontrados });
});

// Aplica em lote: lê a fila por blocos de chaves e grava só o que mudou.
async function aplicar(db: any, lista: unknown[]) {
  const itens = new Map<string, z.infer<typeof Item>>();
  for (const raw of lista) { const p = Item.safeParse(raw); if (p.success) itens.set(p.data.DOCUMENTO.replace(/\D/g, ''), p.data); }
  const chaves = [...itens.keys()];
  const fila = new Map<string, { id: string; status: string; status_comprovante: string | null; motivo_recusa: string | null; enviado_em: string | null }>();
  for (let i = 0; i < chaves.length; i += 200) {
    const { data, error } = await db.from('okentrega_queue').select('id,chave_acesso,status,status_comprovante,motivo_recusa,enviado_em').eq('ambiente', 'producao').not('ocorrencia_entrega_id', 'is', null).in('status', ['aguardando_aprovacao', 'enviado', 'aprovado', 'recusado']).in('chave_acesso', chaves.slice(i, i + 200)).order('id').limit(1000);
    if (error) throw new Error('Falha ao ler fila');
    for (const q of data ?? []) { const a = fila.get(q.chave_acesso); if (!a || (q.enviado_em ?? '') > (a.enviado_em ?? '')) fila.set(q.chave_acesso, q); }
  }
  const agora = new Date().toISOString();
  const grupos = new Map<string, string[]>();
  let atualizados = 0, naoEncontrados = 0;
  for (const [chave, it] of itens) {
    const q = fila.get(chave);
    if (!q) { naoEncontrados++; continue; }
    const st = statusCanhoto(it.STATUSCANHOTO);
    if (!st) continue;
    const motivo = st.status === 'recusado' ? (it.MOTIVORECUSA ?? null) : null;
    if (q.status === st.status && q.status_comprovante === st.status_comprovante && (q.motivo_recusa ?? null) === motivo) continue;
    if (st.status === 'recusado') {
      const { error } = await db.from('okentrega_queue').update({ ...st, motivo_recusa: motivo, erro_mensagem: null, conciliado_em: agora }).eq('id', q.id).neq('status', 'processando');
      if (!error) atualizados++;
    } else { const g = grupos.get(st.status) ?? []; g.push(q.id); grupos.set(st.status, g); }
  }
  for (const [status, ids] of grupos) {
    const st = status === 'aprovado' ? { status, status_comprovante: '1' } : { status, status_comprovante: null };
    for (let i = 0; i < ids.length; i += 200) {
      const { error } = await db.from('okentrega_queue').update({ ...st, motivo_recusa: null, erro_mensagem: null, conciliado_em: agora }).in('id', ids.slice(i, i + 200)).neq('status', 'processando');
      if (!error) atualizados += Math.min(200, ids.length - i);
    }
  }
  return { atualizados, naoEncontrados };
}
