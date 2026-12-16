// Regras da API Docile (Gateway Hodie). Sem dependências, para poder ser testado fora do Deno.
// Fase 1: somente QA. O endereço de produção não existe neste código de propósito.
export const DOCILE_QA_BASE = 'https://gatewayhodie.runteccorp.com/gatewayqa/hodiegatewayapiisapi.dll';
export const CNPJ_TRANSPORTADORA = '31598974000142';

export type TipoEnvio = 'entrega' | 'canhoto' | 'agendamento';

export interface EnvioDocile {
  id: string;
  nf_id: string;
  numero_nf: string | null;
  chave_nfe: string;
  cnpj_embarcador: string;
  tipo: TipoEnvio;
  data_evento: string | null;
  recebedor_nome: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
  foto_path: string | null;
}

// A ocorrência nunca substitui estas rotas: só nfe/entrega baixa a nota e só nfe/agendamento grava a data.
const ROTAS: Record<TipoEnvio, string> = {
  entrega: 'nfe/entrega',
  canhoto: 'nfe/canhoto',
  agendamento: 'nfe/agendamento',
};

export function urlDocile(tipo: TipoEnvio): string {
  return `${DOCILE_QA_BASE}/${ROTAS[tipo]}`;
}

function coordenadas(e: EnvioDocile): Record<string, number> {
  const lat = Number(e.latitude);
  const lon = Number(e.longitude);
  if (e.latitude == null || e.longitude == null || !Number.isFinite(lat) || !Number.isFinite(lon)) return {};
  return { latitude: lat, longitude: lon };
}

export function montarPayload(e: EnvioDocile, canhotoBase64?: string): unknown[] {
  if (!/^\d{44}$/.test(e.chave_nfe)) throw new Error('Chave da nota inválida.');
  if (!/^\d{14}$/.test(e.cnpj_embarcador)) throw new Error('CNPJ do embarcador inválido.');
  const base = { chave: e.chave_nfe, transportadora: CNPJ_TRANSPORTADORA, ...coordenadas(e) };
  let nota: Record<string, unknown>;
  if (e.tipo === 'entrega') {
    if (!e.data_evento) throw new Error('Entrega sem data.');
    nota = { data_entrega: e.data_evento, ...(e.recebedor_nome ? { recebedor_nome: e.recebedor_nome } : {}), ...base };
  } else if (e.tipo === 'agendamento') {
    if (!e.data_evento) throw new Error('Agendamento sem data.');
    nota = { data_agendamento: e.data_evento, ...base };
  } else {
    if (!canhotoBase64) throw new Error('Canhoto sem imagem.');
    nota = { canhoto_nome: `canhoto-NF${e.numero_nf ?? e.chave_nfe}.jpg`, canhoto_base64: canhotoBase64, ...base };
  }
  return [{ embarcador: e.cnpj_embarcador, notas: [nota] }];
}

// O canhoto só segue depois que a entrega da mesma nota foi aceita.
export function podeEnviarCanhoto(nfId: string, nfsComEntregaEnviada: Set<string>): boolean {
  return nfsComEntregaEnviada.has(nfId);
}
