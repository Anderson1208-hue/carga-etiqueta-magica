// Hershey RT is isolated from legacy NOTFIS. Only reconciliation data is returned.
import type { PrefaturaItemRaw, PrefaturaParseResult } from "./prefatura-utils";

const ROOT = "04429377";
const sizes: Record<string, number> = { "000": 240, "310": 240, "311": 240, "312": 240, "313": 343, "333": 240, "314": 240, "315": 240, "316": 240, "317": 240, "338": 228, "318": 240 };
const field = (line: string, start: number, end: number) => line.slice(start - 1, end).trim();
const linesOf = (text: string) => text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);

export function isHersheyRtContent(text: string): boolean {
  const lines = linesOf(text);
  return lines.some((line) => line.startsWith("311") && field(line, 4, 17).startsWith(ROOT)) &&
    lines.some((line) => line.startsWith("313") && line.length > 282);
}

export function parseHersheyNotfisText(text: string): PrefaturaParseResult {
  const entries = linesOf(text).map((line, i) => ({ line, number: i + 1 })).filter(({ line }) => line.trim());
  const fail = (number: number, message: string): never => { throw new Error(`NOTFIS Hershey’s — linha ${number}: ${message}`); };
  const required = (line: string, number: number, start: number, end: number, name: string) => {
    const value = field(line, start, end);
    if (!value) fail(number, `${name} obrigatório (${start}–${end})`);
    return value;
  };
  const decimal = (line: string, number: number, start: number, end: number, name: string, mandatory = false): number | null => {
    const value = mandatory ? required(line, number, start, end, name) : field(line, start, end);
    if (!value) return null;
    if (!/^\d+$/.test(value)) fail(number, `${name} deve conter somente números (${start}–${end})`);
    return Number(value) / 100;
  };
  const date = (line: string, number: number, start: number, end: number, name: string, mandatory = false): string | null => {
    const value = mandatory ? required(line, number, start, end, name) : field(line, start, end);
    if (!value) return null;
    if (!/^\d{8}$/.test(value)) fail(number, `${name} deve estar em DDMMAAAA`);
    const iso = `${value.slice(4)}-${value.slice(2, 4)}-${value.slice(0, 2)}`;
    const parsed = new Date(`${iso}T00:00:00`);
    if (!Number.isFinite(parsed.getTime()) || parsed.getFullYear() !== Number(value.slice(4)) || parsed.getMonth() + 1 !== Number(value.slice(2, 4)) || parsed.getDate() !== Number(value.slice(0, 2))) fail(number, `${name} inválida`);
    return iso;
  };
  const document = (line: string, number: number, start: number, end: number, name: string) => {
    const value = required(line, number, start, end, name);
    if (!/^\d{11}$|^\d{14}$/.test(value)) fail(number, `${name} deve conter 11 ou 14 dígitos`);
    return value;
  };
  const participant = (line: string, number: number, mandatory: boolean) => {
    const out: Record<string, unknown> = {
      razao_social: field(line, 4, 43), documento: document(line, number, 44, 57, "CNPJ/CPF"),
      inscricao_estadual: field(line, 58, 72), endereco: field(line, 73, 112), bairro: field(line, 113, 132),
      cidade: field(line, 133, 167), cep: required(line, number, 168, 176, "CEP"),
      codigo_municipio: field(line, 177, 185), uf: field(line, 186, 194),
      comunicacao: field(line, line.startsWith("312") || line.startsWith("316") ? 199 : 195, line.startsWith("312") || line.startsWith("316") ? 233 : 229),
    };
    if (mandatory) for (const [start, end, name] of [[4, 43, "Razão social"], [73, 112, "Endereço"], [133, 167, "Cidade"], [186, 194, "UF"]] as const) required(line, number, start, end, name);
    return out;
  };
  if (!entries.length) throw new Error("NOTFIS Hershey’s vazio");
  if (entries[0].line.slice(0, 3) !== "000" || entries[entries.length - 1]?.line.slice(0, 3) !== "318") throw new Error("NOTFIS Hershey’s deve iniciar com 000 e terminar com 318");
  const counts: Record<string, number> = {};
  const itens: PrefaturaItemRaw[] = [];
  let shipper: Record<string, unknown> | null = null;
  let recipient: Record<string, unknown> | null = null;
  let current: PrefaturaItemRaw | null = null;
  let totalNf = 0, totalPeso = 0, totalVolumes = 0, totalFrete = 0, totalCobrado = 0, totalSeguro = 0, totalCubagem = 0;
  const keys = new Set<string>();
  for (const { line, number } of entries) {
    const type = line.slice(0, 3);
    const expected = sizes[type];
    if (!expected) fail(number, `registro ${type} não previsto no layout`);
    if (line.length !== expected) fail(number, `registro ${type} tem ${line.length} posições; esperado ${expected}`);
    counts[type] = (counts[type] ?? 0) + 1;
    if (["000", "310", "311", "318"].includes(type) && counts[type] > 1) fail(number, `registro ${type} duplicado`);
    if (type === "000") {
      required(line, number, 4, 38, "Remetente"); required(line, number, 39, 73, "Destinatário");
      const value = required(line, number, 74, 79, "Data do intercâmbio");
      if (!/^\d{6}$/.test(value)) fail(number, "Data do intercâmbio deve estar em DDMMAA");
      date(`${value.slice(0, 4)}20${value.slice(4)}`, number, 1, 8, "Data do intercâmbio", true);
      const time = required(line, number, 80, 83, "Hora do intercâmbio");
      if (!/^(?:[01]\d|2[0-3])[0-5]\d$/.test(time)) fail(number, "Hora do intercâmbio inválida");
      required(line, number, 84, 95, "Identificação do intercâmbio");
    } else if (type === "310") {
      if (counts["311"]) fail(number, "310 deve preceder a embarcadora");
      required(line, number, 4, 17, "Identificação do documento");
    } else if (type === "311") {
      if (!counts["310"]) fail(number, "embarcadora sem cabeçalho 310");
      const cnpj = document(line, number, 4, 17, "CNPJ da embarcadora");
      if (cnpj.length !== 14 || !cnpj.startsWith(ROOT)) fail(number, "embarcadora não pertence à Hershey’s");
      shipper = { cnpj, inscricao_estadual: field(line, 18, 32), endereco: field(line, 33, 72), cidade: field(line, 73, 107), cep: field(line, 108, 116), uf: field(line, 117, 125), data_embarque: date(line, number, 126, 133, "Data de embarque", true), razao_social: field(line, 134, 173) };
    } else if (type === "312") {
      if (!shipper) fail(number, "destinatário sem embarcadora 311");
      recipient = participant(line, number, false);
      current = null;
    } else if (type === "313") {
      if (!shipper || !recipient) fail(number, "NF sem embarcadora/destinatário");
      const numero = required(line, number, 33, 40, "Número da NF");
      if (!/^\d+$/.test(numero)) fail(number, "Número da NF inválido");
      const serie = field(line, 30, 32);
      if (serie && !/^\d+$/.test(serie)) fail(number, "Série da NF inválida");
      const chave = field(line, 239, 282);
      if (chave && !/^\d{44}$/.test(chave)) fail(number, "Chave da NF deve conter 44 dígitos");
      const shipperCnpj = String(shipper?.cnpj ?? "");
      if (chave && (chave.slice(6, 20) !== shipperCnpj || Number(chave.slice(25, 34)) !== Number(numero) || (serie && Number(chave.slice(22, 25)) !== Number(serie)))) fail(number, "Chave não corresponde à embarcadora, número ou série da NF");
      const identity = chave || `${shipperCnpj}:${serie}:${numero}`;
      if (keys.has(identity)) fail(number, "NF duplicada no arquivo");
      keys.add(identity);
      const condicao = required(line, number, 29, 29, "Condição de frete");
      if (!["C", "F"].includes(condicao)) fail(number, "Condição de frete deve ser C ou F");
      const tpIcms = required(line, number, 113, 113, "Tipo de ICMS");
      if (!["D", "R", "P", "T", "S", "N"].includes(tpIcms)) fail(number, "Tipo de ICMS inválido");
      const acao = field(line, 213, 213);
      if (acao && !["I", "E"].includes(acao)) fail(number, "Ação deve ser I ou E");
      const volumes = decimal(line, number, 79, 85, "Volumes", true) ?? 0;
      const valor = decimal(line, number, 86, 100, "Valor da NF", true) ?? 0;
      const peso = decimal(line, number, 101, 107, "Peso", true) ?? 0;
      const frete = decimal(line, number, 198, 212, "Frete total");
      const cobrado = decimal(line, number, 130, 144, "Valor cobrado");
      const seguro = decimal(line, number, 115, 129, "Seguro");
      const cubagem = decimal(line, number, 108, 112, "Peso cubagem");
      current = {
        linha_arquivo: number, chave_acesso_cliente: chave || null, numero_nf_cliente: numero.replace(/^0+/, "") || "0", serie_cliente: serie.replace(/^0+/, "") || (serie ? "0" : null),
        cnpj_emitente_cliente: shipperCnpj, cnpj_destinatario_cliente: String(recipient?.documento ?? ""), documento_transporte_cliente: null,
        valor_nf_cliente: valor, valor_frete_cliente: frete, peso_cliente: peso, volumes_cliente: Math.round(volumes),
        data_emissao_cliente: date(line, number, 41, 48, "Data de emissão", true), referencia_interna_cliente: field(line, 4, 18) || null,
        raw_jsonb: {
          layout: "hershey_notfis_rt", tipo_registro: type, linha_original: line, chave_valida: Boolean(chave), embarcadora: shipper, destinatario: recipient,
          remessa: field(line, 19, 25), meio_transporte: field(line, 26, 26), tipo_transporte: field(line, 27, 27), tipo_carga: field(line, 28, 28), condicao_frete: condicao,
          natureza: field(line, 49, 63), acondicionamento: field(line, 64, 78), volumes, peso_cubagem: cubagem, tipo_icms: tpIcms,
          seguro: field(line, 114, 114), valor_seguro: seguro, valor_cobrado: cobrado, placa: field(line, 145, 151), plano_carga: field(line, 152, 152),
          frete_peso: decimal(line, number, 153, 167, "Frete peso"), pedagio: decimal(line, number, 168, 182, "Pedágio"), outras_taxas: decimal(line, number, 183, 197, "Outras taxas"),
          acao_documento: acao || null, somente_conferencia: true,
          valor_icms: decimal(line, number, 214, 225, "ICMS"), valor_icms_retido: decimal(line, number, 226, 237, "ICMS retido"), bonificacao: field(line, 238, 238),
          codigo_evento: field(line, 283, 292), descricao_evento: field(line, 293, 307),
          valor_cbs: decimal(line, number, 308, 319, "CBS"), valor_ibs_uf: decimal(line, number, 320, 331, "IBS UF"), valor_ibs_municipal: decimal(line, number, 332, 343, "IBS municipal"),
          registros_complementares: [],
        },
      };
      itens.push(current);
      totalNf += Math.round(valor * 100); totalPeso += Math.round(peso * 100); totalVolumes += Math.round(volumes * 100);
      totalFrete += Math.round((frete ?? 0) * 100); totalCobrado += Math.round((cobrado ?? 0) * 100); totalSeguro += Math.round((seguro ?? 0) * 100); totalCubagem += Math.round((cubagem ?? 0) * 100);
    } else if (type === "318") {
      if (!itens.length) fail(number, "Arquivo sem NFs");
      for (const [start, end, name, sum, mandatory] of [[4, 18, "Valor total das NFs", totalNf, true], [19, 33, "Peso total", totalPeso, true], [34, 48, "Cubagem total", totalCubagem, false], [49, 63, "Volumes totais", totalVolumes, true], [64, 78, "Valor total cobrado", totalCobrado, false], [79, 93, "Seguro total", totalSeguro, false]] as const) {
        const value = decimal(line, number, start, end, name, mandatory);
        if (value !== null && Math.round(value * 100) !== sum) fail(number, `${name} diverge da soma das NFs`);
      }
    } else {
      if (!current) fail(number, `registro ${type} sem NF 313 anterior`);
      if (!current) continue;
      const records = current.raw_jsonb.registros_complementares as Record<string, unknown>[];
      if (["333", "315", "316", "317"].includes(type) && records.some((r) => r.tipo_registro === type)) fail(number, `registro ${type} duplicado para a NF`);
      let data: Record<string, unknown>;
      if (type === "333") {
        const period = required(line, number, 8, 8, "Tipo de período de entrega");
        if (!/^[0-4]$/.test(period)) fail(number, "Tipo de período de entrega inválido");
        const calc = required(line, number, 48, 48, "Cálculo de frete diferenciado");
        if (!["S", "N"].includes(calc)) fail(number, "Cálculo de frete diferenciado deve ser S ou N");
        for (const [start, end] of [[17, 20], [29, 32]]) {
          const time = field(line, start, end);
          if (time && !/^(?:[01]\d|2[0-3])[0-5]\d$/.test(time)) fail(number, "Hora de entrega inválida");
        }
        data = { cfop: field(line, 4, 7), tipo_periodo_entrega: period, data_inicial: date(line, number, 9, 16, "Data inicial"), hora_inicial: field(line, 17, 20), data_final: date(line, number, 21, 28, "Data final"), hora_final: field(line, 29, 32), local_desembarque: field(line, 33, 47), calculo_frete_diferenciado: calc, tabela_frete: field(line, 49, 58), tipo_veiculo: field(line, 204, 208), nfs_entregues_junto: Array.from({ length: 5 }, (_, i) => ({ cnpj: field(line, 59 + 26 * i, 73 + 26 * i), serie: field(line, 74 + 26 * i, 76 + 26 * i), numero: field(line, 77 + 26 * i, 84 + 26 * i) })).filter((r) => r.cnpj || r.serie || r.numero) };
      } else if (type === "314") {
        const mercadorias = Array.from({ length: 4 }, (_, i) => {
          const start = 4 + 52 * i;
          const description = field(line, start + 22, start + 51);
          const quantity = decimal(line, number, start, start + 6, `Volumes da mercadoria ${i + 1}`, i === 0);
          if (i === 0 && !description) fail(number, "Descrição da mercadoria 1 obrigatória");
          return { volumes: quantity, acondicionamento: field(line, start + 7, start + 21), descricao: description };
        }).filter((r) => r.descricao || r.volumes !== null || r.acondicionamento);
        data = { mercadorias };
      } else if (type === "338") {
        data = { lotes_seriais: Array.from({ length: 9 }, (_, i) => field(line, 4 + 25 * i, 28 + 25 * i)).filter(Boolean) };
      } else data = participant(line, number, true);
      records.push({ tipo_registro: type, linha_arquivo: number, linha_original: line, ...data });
    }
  }
  return { itens, cliente_cnpj_inferido: String(shipper?.cnpj ?? ""), total_valor_nf: totalNf / 100, total_valor_frete: totalFrete / 100 };
}