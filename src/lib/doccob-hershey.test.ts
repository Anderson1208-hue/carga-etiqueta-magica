import { describe, it, expect } from "vitest";
import { gerarDoccob } from "./doccob-hershey";
import type { CteConemb } from "./conemb-hershey";

const nfKey = "33261104429377000979550010004621911000000001";
const cte: CteConemb = {
  chave: "x", serie: "1", numero: "151294", dataEmissao: "2026-11-13", cfop: "5353", tpCte: "0", toma: "0",
  cnpjEmitente: "31598974000142", razaoEmitente: "EXPRESSO EBENEZER", cnpjRemetente: "04429377000979", cnpjConsignatario: "",
  peso: 100, valorTotal: 1234.56, icms: { vBC: 1234.56, pICMS: 12, vICMS: 148.15, st: false }, componentes: [],
  nfs: [nfKey], ibscbs: { vBC: 1000, pCBS: 0.9, vCBS: 9, pIBSUF: 0.1, vIBSUF: 1, pIBSMun: 0, vIBSMun: 0 },
};
const fat = { numero: "987", emissao: "2026-12-01", vencimento: "2026-12-31", tipoCobranca: "BCO" as const, banco: "ITAU" };
const nfs = new Map([[nfKey, { chave: nfKey, dataEmissao: "2026-11-12", peso: 50.5, valor: 9999.99 }]]);

describe("DOCCOB Hershey", () => {
  it("gera registros com tamanhos do layout", () => {
    const r = gerarDoccob(fat, [cte], nfs, new Date(2026, 11, 9, 17, 5));
    const l = r.conteudo.split("\r\n").filter(Boolean);
    expect(l.map((x) => x.slice(0, 3))).toEqual(["000", "350", "351", "352", "353", "354", "355"]);
    expect(l.map((x) => x.length)).toEqual([95, 17, 57, 212, 109, 58, 22]);
    expect(r.nomeArquivo).toBe("COB09121705.TXT");
  });
  it("posiciona valores, CBS/IBS e totais", () => {
    const l = gerarDoccob(fat, [cte], nfs).conteudo.split("\r\n");
    expect(l[3].slice(17, 27)).toBe("0000000987");
    expect(l[3].slice(43, 58)).toBe("000000000123456");
    expect(l[3].slice(167, 182)).toBe("000000000000900");
    expect(l[3].slice(197, 212)).toBe("000000000000100");
    expect(l[5].slice(6, 14)).toBe("00462191");
    expect(l[5].slice(22, 29)).toBe("0005050");
    expect(l[6]).toBe("3550001000000000123456");
  });
  it("bloqueia NF ausente no sistema", () => {
    expect(() => gerarDoccob(fat, [cte], new Map())).toThrow(/não estão no sistema/);
  });
});
