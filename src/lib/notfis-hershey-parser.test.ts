import { describe, expect, it } from "vitest";
import { isHersheyRtContent, parseHersheyNotfisText } from "./notfis-hershey-parser";
import { parseNotfisFile } from "./notfis-parser";

// Synthetic fixture follows the supplied positional manual; not a homologated client file.
const CHAVE = "32261104429377000979550050001147321000052213";
const line = (type: string, length = 240, fields: [number, string][] = []) => {
  const chars = (type + " ".repeat(length - 3)).split("");
  for (const [start, value] of fields) for (let i = 0; i < value.length; i++) chars[start - 1 + i] = value[i];
  return chars.join("");
};
const amount = (value: number, length = 15) => String(Math.round(value * 100)).padStart(length, "0");
const header = [
  line("000", 240, [[4, "HERSHEY"], [39, "EXPRESSO EBENEZER"], [74, "091226"], [80, "1823"], [84, "NOT091218231"]]),
  line("310", 240, [[4, "NOTFI091218231"]]),
  line("311", 240, [[4, "04429377000979"], [126, "09122026"]]),
  line("312", 240, [[4, "DESTINATARIO UM"], [44, "12345678000195"], [168, "20000-000"]]),
];
const nf = (fields: [number, string][] = []) => line("313", 343, [[29, "C"], [30, "005"], [33, "00114732"], [41, "09122026"], [79, amount(12, 7)], [86, amount(1234.56)], [101, amount(123.45, 7)], [113, "N"], [198, amount(76.36)], [213, "I"], [239, CHAVE], [283, "EVT001"], [293, "ENTREGA"], [308, amount(0.55, 12)], [320, amount(0.06, 12)], [332, amount(0.02, 12)], ...fields]);
const trailer = () => line("318", 240, [[4, amount(1234.56)], [19, amount(123.45)], [49, amount(12)]]);
const fixture = (note = nf(), extra: string[] = []) => [...header, note, ...extra, trailer()].join("\r\n") + "\r\n";
const fileOf = (text: string) => ({ arrayBuffer: async () => new TextEncoder().encode(text).buffer }) as File;

describe("NOTFIS Hershey RT", () => {
  it("lê valor nas posições 86–100 e peso nas posições 101–107 com duas casas", () => {
    const r = parseHersheyNotfisText(fixture());
    expect(r.itens[0].valor_nf_cliente).toBe(1234.56);
    expect(r.itens[0].peso_cliente).toBe(123.45);
    expect(r.total_valor_nf).toBe(1234.56);
    expect(r.total_valor_frete).toBe(76.36);
  });
  it("lê a chave 239–282 mesmo com eventos e impostos depois dela", () => {
    const item = parseHersheyNotfisText(fixture()).itens[0];
    expect(item.chave_acesso_cliente).toBe(CHAVE);
    expect(item.numero_nf_cliente).toBe("114732");
    expect(item.serie_cliente).toBe("5");
    expect(item.raw_jsonb.codigo_evento).toBe("EVT001");
    expect(item.raw_jsonb.descricao_evento).toBe("ENTREGA");
  });
  it("lê CBS 308–319", () => expect(parseHersheyNotfisText(fixture()).itens[0].raw_jsonb.valor_cbs).toBe(0.55));
  it("lê IBS UF 320–331", () => expect(parseHersheyNotfisText(fixture()).itens[0].raw_jsonb.valor_ibs_uf).toBe(0.06));
  it("lê IBS municipal 332–343", () => expect(parseHersheyNotfisText(fixture()).itens[0].raw_jsonb.valor_ibs_municipal).toBe(0.02));
  it("preserva impostos opcionais em branco como ausentes, não como zero", () => {
    expect(parseHersheyNotfisText(fixture(nf([[308, " ".repeat(36)]]))).itens[0].raw_jsonb.valor_cbs).toBeNull();
  });
  it("associa complementos, quatro mercadorias, participantes e nove lotes à NF", () => {
    const participant = (type: string) => line(type, 240, [[4, "EMPRESA"], [44, "98765432000198"], [73, "RUA A"], [133, "RIO"], [168, "20000-000"], [186, "RJ"]]);
    const records = [line("333", 240, [[4, "5102"], [8, "0"], [48, "N"]]), line("314", 240, [[4, amount(2, 7)], [26, "CHOCOLATE"], [56, amount(3, 7)], [78, "BOMBOM"], [108, amount(4, 7)], [130, "BARRA"], [160, amount(5, 7)], [182, "CACAU"]]), participant("315"), participant("316"), participant("317"), line("338", 228, [[4, "LOTE1"], [204, "LOTE9"]])];
    const item = parseHersheyNotfisText(fixture(nf(), records)).itens[0];
    const complements = item.raw_jsonb.registros_complementares as Record<string, unknown>[];
    expect(complements.map((r) => r.tipo_registro)).toEqual(["333", "314", "315", "316", "317", "338"]);
    expect(complements[1].mercadorias).toEqual([
      { volumes: 2, acondicionamento: "", descricao: "CHOCOLATE" }, { volumes: 3, acondicionamento: "", descricao: "BOMBOM" }, { volumes: 4, acondicionamento: "", descricao: "BARRA" }, { volumes: 5, acondicionamento: "", descricao: "CACAU" },
    ]);
    expect(complements[5].lotes_seriais).toEqual(["LOTE1", "LOTE9"]);
  });
  it("não associa complementos de outra NF ou destinatário", () => {
    expect(() => parseHersheyNotfisText(fixture(nf(), [header[3], line("338", 228)]))).toThrow("sem NF 313");
  });
  it("mantém destinatários e complementos separados para duas notas", () => {
    const second = nf([[33, "00114733"], [239, " ".repeat(44)]]);
    const recipient = line("312", 240, [[4, "DESTINATARIO DOIS"], [44, "98765432000198"], [168, "20000-000"]]);
    const total = line("318", 240, [[4, amount(2469.12)], [19, amount(246.90)], [49, amount(24)]]);
    const r = parseHersheyNotfisText([...header, nf(), line("338", 228, [[4, "LOTE1"]]), recipient, second, line("338", 228, [[4, "LOTE2"]]), total].join("\n"));
    expect(r.itens.map((item) => item.cnpj_destinatario_cliente)).toEqual(["12345678000195", "98765432000198"]);
    expect(r.itens.map((item) => (item.raw_jsonb.registros_complementares as Record<string, unknown>[])[0].lotes_seriais)).toEqual([["LOTE1"], ["LOTE2"]]);
    expect(r.total_valor_nf).toBe(2469.12);
  });
  it("mantém ação E somente para conferência, sem omitir a nota ou alterar operação", () => {
    const r = parseHersheyNotfisText(fixture(nf([[213, "E"]])));
    expect(r.itens).toHaveLength(1);
    expect(r.itens[0].raw_jsonb.acao_documento).toBe("E");
    expect(r.itens[0].raw_jsonb.somente_conferencia).toBe(true);
  });
  it("rejeita total de valor divergente", () => {
    const text = fixture().replace(trailer(), line("318", 240, [[4, amount(1)], [19, amount(123.45)], [49, amount(12)]]));
    expect(() => parseHersheyNotfisText(text)).toThrow("Valor total das NFs diverge");
  });
  it("rejeita total de peso divergente", () => {
    expect(() => parseHersheyNotfisText(fixture().replace(trailer(), line("318", 240, [[4, amount(1234.56)], [19, amount(1)], [49, amount(12)]])))).toThrow("Peso total diverge");
  });
  it("rejeita total de volumes divergente", () => {
    expect(() => parseHersheyNotfisText(fixture().replace(trailer(), line("318", 240, [[4, amount(1234.56)], [19, amount(123.45)], [49, amount(1)]])))).toThrow("Volumes totais diverge");
  });
  it("rejeita NF truncada sem importação parcial", () => expect(() => parseHersheyNotfisText(fixture(nf().slice(0, 342)))).toThrow("esperado 343"));
  it("rejeita peso obrigatório ausente", () => expect(() => parseHersheyNotfisText(fixture(nf([[101, "       "]])))).toThrow("Peso obrigatório"));
  it("rejeita data inexistente sem deslocamento UTC", () => expect(() => parseHersheyNotfisText(fixture(nf([[41, "31022026"]])))).toThrow("Data de emissão inválida"));
  it("rejeita data inexistente do intercâmbio", () => expect(() => parseHersheyNotfisText(fixture().replace(header[0], line("000", 240, [[4, "HERSHEY"], [39, "EXPRESSO"], [74, "310226"], [80, "1823"], [84, "NOT091218231"]])))).toThrow("Data do intercâmbio inválida"));
  it("rejeita hora inválida em dados complementares", () => expect(() => parseHersheyNotfisText(fixture(nf(), [line("333", 240, [[8, "0"], [17, "2560"], [48, "N"]])]))).toThrow("Hora de entrega inválida"));
  it("rejeita chave que não corresponde ao número da NF", () => expect(() => parseHersheyNotfisText(fixture(nf([[33, "00114733"]])))).toThrow("Chave não corresponde"));
  it("rejeita NF duplicada", () => expect(() => parseHersheyNotfisText(fixture(nf(), [nf()]))).toThrow("NF duplicada"));
  it("rejeita arquivo sem totalizador", () => expect(() => parseHersheyNotfisText([...header, nf()].join("\n"))).toThrow("terminar com 318"));
  it("detecta o novo layout e conecta a importação existente", async () => {
    expect(isHersheyRtContent(fixture())).toBe(true);
    expect((await parseNotfisFile(fileOf(fixture()))).itens[0].valor_nf_cliente).toBe(1234.56);
  });
  it("layout explícito rejeita arquivo inválido sem recorrer ao leitor antigo", async () => {
    await expect(parseNotfisFile(fileOf(fixture(nf().slice(0, 280))), "hershey_rt")).rejects.toThrow("esperado 343");
  });
  it("preserva o leitor anterior para NOTFIS Hershey de 282 posições", async () => {
    const note = line("313", 282, [[41, "09122026"], [79, amount(12, 7)], [86, "000000000111110"], [101, "00123456"], [239, CHAVE]]);
    const text = [...header, note].join("\r\n");
    expect(isHersheyRtContent(text)).toBe(false);
    expect(await parseNotfisFile(fileOf(text))).toEqual(await parseNotfisFile(fileOf(text), "legado"));
    const r = await parseNotfisFile(fileOf(text));
    expect(r.itens[0].peso_cliente).toBe(111.11);
    expect(r.itens[0].valor_nf_cliente).toBe(1234.56);
  });
});