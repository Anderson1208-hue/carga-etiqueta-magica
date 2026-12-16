import { caixasNf } from "@/lib/cesta-natalina";
import { getMacroRegiao } from "@/lib/macro-regioes";

export interface NotaSimulacao {
  id: string;
  numero_nf: string;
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

export interface EntregaSimulada {
  chave: string;
  destinatario: string;
  bairro: string;
  cidade: string;
  macroRegiao: number;
  nfs: string[];
  caixas: number;
  peso: number;
  volume: number;
  semVolume: number;
}

export interface CarroSimulado {
  numero: number;
  macroRegiao: number;
  entregas: EntregaSimulada[];
  caixas: number;
  peso: number;
  volume: number;
}

const texto = (valor: string | null | undefined) => (valor || "").trim().toLocaleUpperCase("pt-BR");

function chaveEntrega(nf: NotaSimulacao) {
  const cnpj = (nf.cnpj_destinatario || "").replace(/\D/g, "");
  if (cnpj) return `cnpj:${cnpj}`;
  return ["end", texto(nf.dest_razao_social), texto(nf.dest_logradouro), texto(nf.dest_numero), texto(nf.dest_cep)].join(":");
}

export function agruparEntregas(notas: NotaSimulacao[]): EntregaSimulada[] {
  const entregas = new Map<string, EntregaSimulada>();
  for (const nf of notas) {
    const chave = chaveEntrega(nf);
    const atual = entregas.get(chave) || {
      chave,
      destinatario: nf.dest_razao_social || "Destinatário não informado",
      bairro: nf.dest_bairro || "Bairro não informado",
      cidade: nf.dest_cidade || "Cidade não informada",
      macroRegiao: getMacroRegiao(nf.dest_bairro, nf.dest_cidade),
      nfs: [], caixas: 0, peso: 0, volume: 0, semVolume: 0,
    };
    atual.nfs.push(nf.numero_nf);
    atual.caixas += caixasNf(nf);
    atual.peso += Number(nf.peso_bruto) || 0;
    const volume = Number(nf.volume_m3) || 0;
    atual.volume += volume;
    if (volume <= 0) atual.semVolume += 1;
    entregas.set(chave, atual);
  }
  return Array.from(entregas.values()).map(e => ({ ...e, nfs: e.nfs.sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true })) }));
}

function reunirEntregas(unidades: EntregaSimulada[]): EntregaSimulada[] {
  const entregas = new Map<string, EntregaSimulada>();
  for (const unidade of unidades) {
    const atual = entregas.get(unidade.chave);
    if (!atual) {
      entregas.set(unidade.chave, { ...unidade, nfs: [...unidade.nfs] });
      continue;
    }
    atual.nfs.push(...unidade.nfs);
    atual.nfs.sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));
    atual.caixas += unidade.caixas;
    atual.peso += unidade.peso;
    atual.volume += unidade.volume;
    atual.semVolume += unidade.semVolume;
  }
  return Array.from(entregas.values());
}

/** Estimativa: cada carro atende uma macro região; NFs maiores entram primeiro e um cliente pode ser dividido entre carros. */
export function simularCarros(notas: NotaSimulacao[], capacidadeM3: number, capacidadeKg: number): CarroSimulado[] {
  if (capacidadeM3 <= 0 || capacidadeKg <= 0) return [];
  const porRegiao = new Map<number, EntregaSimulada[]>();
  // A NF é a unidade indivisível. Agrupar antes todas as NFs de um cliente grande
  // criaria um único "carro" acima da capacidade e subestimaria a frota.
  for (const nf of notas) {
    const unidade = agruparEntregas([nf])[0];
    const lista = porRegiao.get(unidade.macroRegiao) || [];
    lista.push(unidade);
    porRegiao.set(unidade.macroRegiao, lista);
  }
  const carros: CarroSimulado[] = [];
  for (const macroRegiao of Array.from(porRegiao.keys()).sort((a, b) => a - b)) {
    const unidades = porRegiao.get(macroRegiao)!.sort((a, b) =>
      b.volume - a.volume || b.peso - a.peso || a.destinatario.localeCompare(b.destinatario, "pt-BR") || a.chave.localeCompare(b.chave));
    const daRegiao: CarroSimulado[] = [];
    for (const unidade of unidades) {
      let carro = daRegiao.find(c => c.volume + unidade.volume <= capacidadeM3 + 1e-9 && c.peso + unidade.peso <= capacidadeKg + 1e-9);
      if (!carro) {
        carro = { numero: 0, macroRegiao, entregas: [], caixas: 0, peso: 0, volume: 0 };
        daRegiao.push(carro);
      }
      carro.entregas.push(unidade);
      carro.caixas += unidade.caixas;
      carro.peso += unidade.peso;
      carro.volume += unidade.volume;
    }
    carros.push(...daRegiao);
  }
  return carros.map((carro, indice) => ({ ...carro, numero: indice + 1, entregas: reunirEntregas(carro.entregas) }));
}
