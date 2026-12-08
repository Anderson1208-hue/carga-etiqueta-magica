import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { operatorAccessStatus } from '../_shared/approved-operator.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

// Diagnostic only: no upload, no directory contents, no raw provider errors.
async function testConnection() {
  const host = Deno.env.get('DOCILE_SFTP_HOST');
  const port = Number(Deno.env.get('DOCILE_SFTP_PORTA'));
  const username = Deno.env.get('DOCILE_SFTP_USUARIO');
  const password = Deno.env.get('DOCILE_SFTP_SENHA');
  if (!host || !username || !password || !Number.isInteger(port) || port < 1 || port > 65535) {
    return { ok: false, etapa: 'configuracao', erro: 'Acesso SFTP incompleto.' };
  }
  const { default: net } = await import('node:net');
  const reachable = await new Promise<boolean>((resolve) => {
    const socket = net.createConnection({ host, port });
    const timer = setTimeout(() => finish(false), 8000);
    const finish = (ok: boolean) => { clearTimeout(timer); socket.destroy(); resolve(ok); };
    socket.setTimeout(8000);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
  if (!reachable) return { ok: false, etapa: 'conexao', erro: 'O servidor SFTP não aceitou a conexão em 8 segundos; verificar disponibilidade e liberação do IP de saída.' };

  const { Client } = await import('npm:ssh2@1.16.0');
  return await new Promise<Record<string, unknown>>((resolve) => {
    const client = new Client();
    let stage = 'autenticacao';
    let done = false;
    const finish = (result: Record<string, unknown>) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      client.destroy();
      resolve(result);
    };
    const timer = setTimeout(() => finish({ ok: false, etapa: stage, erro: 'Tempo limite no acesso SFTP.' }), 8000);
    client.once('error', () => finish({ ok: false, etapa: stage, erro: 'O acesso SFTP foi recusado nesta etapa.' }));
    client.once('ready', () => {
      stage = 'leitura';
      client.sftp((error: unknown, sftp: any) => {
        if (error) return finish({ ok: false, etapa: stage, erro: 'Não foi possível abrir o SFTP.' });
        sftp.readdir('.', (readError: unknown, entries: unknown[]) => {
          if (readError) return finish({ ok: false, etapa: stage, erro: 'O servidor não permitiu ler a pasta inicial.' });
          finish({ ok: true, autenticado: true, leitura: true, arquivos_na_pasta: entries.length, gravacao_testada: false });
        });
      });
    });
    client.connect({ host, port, username, password, readyTimeout: 8000 });
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return json({ erro: 'Método não permitido.' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return json({ erro: 'Configuração interna indisponível.' }, 503);
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const access = await operatorAccessStatus(req.headers.get('Authorization'), db);
    if (access) return json({ erro: access === 401 ? 'Entre no sistema para testar.' : 'Operador não aprovado.' }, access);
    const input = await req.json().catch(() => null);
    if (input?.acao !== 'testar_conexao' || Object.keys(input).some((k) => k !== 'acao')) {
      return json({ erro: 'Informe a ação testar_conexao.' }, 400);
    }
    const result = await testConnection();
    return json(result, result.ok ? 200 : 502);
  } catch {
    // Never return exception text: SSH errors may include saved credentials or host.
    return json({ ok: false, etapa: 'interno', erro: 'Não foi possível concluir a verificação SFTP.' }, 502);
  }
});