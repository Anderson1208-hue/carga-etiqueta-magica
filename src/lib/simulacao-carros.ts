import { caixasNf } from "@/lib/cesta-natalina";
import { getMacroRegiao } from "@/lib/macro-regioes";

export interface NotaSimulacao {
  id: string;
  numero_nf: string;
  razao_social_emitente?: string | null;
  cnpj_emitente?: string | null;
  dest_razao_social: string | null;
  cnpj_destinatario: string | null;
  dest_bairro: string | null;
  dest_cidade: string | null;
  dest_cep: string | null;
  dest_logradouro: string | null;
  dest_numero: string | null;
  peso_bruto: number | null;
  volume_m3: number | null;
  qtd_volumes: number | null;
  itens_nf?: { q_com: number | string; x_prod?: string | null }[] | null;
}

export interface NotaResumo {
  id: string;
  numero: string;
  embarcador: string;
  caixas: number;
  peso: number;
  volume: number;
  semVolume: boolean;
}

export interface ClienteSimulacao {
  chave: string;
  cnpj?: string | null;
  cep?: string | null;
  endereco?: string;
  destinatario: string;
  bairro: string;
  cidade: string;
  macroRegiao: number;
  notas: NotaResumo[];
}

export interface TotaisSimulacao {
  notas: number;
  caixas: number;
  peso: number;
  volume: number;
  semVolume: number;
}

const texto = (valor: string | null | undefined) => (valor || "").trim().toLocaleUpperCase("pt-BR");

function chaveCliente(nf: NotaSimulacao) {
  const cnpj = (nf.cnpj_destinatario || "").replace(/\D/g, "");
  if (cnpj) return `cnpj:${cnpj}`;
  return ["end", texto(nf.dest_razao_social), texto(nf.dest_logradouro), texto(nf.dest_numero), texto(nf.dest_cep)].join(":");
}

/** Lista as notas por cliente (CNPJ do destinatário, ou endereço quando não há CNPJ), ordenadas por região e nome. */
export function agruparNotasPorCliente(notas: NotaSimulacao[]): ClienteSimulacao[] {
  const clientes = new Map<string, ClienteSimulacao>();
  for (const nf of notas) {
    const chave = chaveCliente(nf);
    const cliente = clientes.get(chave) || {
      chave,
      cnpj: nf.cnpj_destinatario,
      cep: nf.dest_cep,
      endereco: [nf.dest_logradouro, nf.dest_numero, nf.dest_bairro, nf.dest_cidade].filter(Boolean).join(", "),
      destinatario: nf.dest_razao_social || "Destinatário não informado",
      bairro: nf.dest_bairro || "Bairro não informado",
      cidade: nf.dest_cidade || "Cidade não informada",
      macroRegiao: getMacroRegiao(nf.dest_bairro, nf.dest_cidade),
      notas: [],
    };
    const volume = Number(nf.volume_m3) || 0;
    cliente.notas.push({
      id: nf.id,
      numero: nf.numero_nf,
      embarcador: nf.razao_social_emitente?.trim() || nf.cnpj_emitente || "Não informado",
      caixas: caixasNf(nf),
      peso: Number(nf.peso_bruto) || 0,
      volume,
      semVolume: volume <= 0,
    });
    clientes.set(chave, cliente);
  }
  return Array.from(clientes.values())
    .map(c => ({ ...c, notas: c.notas.sort((a, b) => a.numero.localeCompare(b.numero, "pt-BR", { numeric: true })) }))
    .sort((a, b) => a.macroRegiao - b.macroRegiao || a.destinatario.localeCompare(b.destinatario, "pt-BR") || a.chave.localeCompare(b.chave));
}

/** Mantém em cada cliente apenas as notas aceitas pelo filtro e descarta clientes que ficarem vazios. */
export function filtrarClientes(clientes: ClienteSimulacao[], manter: (id: string) => boolean): ClienteSimulacao[] {
  return clientes
    .map(c => ({ ...c, notas: c.notas.filter(n => manter(n.id)) }))
    .filter(c => c.notas.length > 0);
}

export function somarNotas(notas: NotaResumo[]): TotaisSimulacao {
  return notas.reduce<TotaisSimulacao>((t, n) => ({
    notas: t.notas + 1,
    caixas: t.caixas + n.caixas,
    peso: t.peso + n.peso,
    volume: t.volume + n.volume,
    semVolume: t.semVolume + (n.semVolume ? 1 : 0),
  }), { notas: 0, caixas: 0, peso: 0, volume: 0, semVolume: 0 });
}
