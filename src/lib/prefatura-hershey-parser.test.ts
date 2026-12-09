import { describe, expect, it } from "vitest";
import { conferirPrefatura, parsePrefaturaHersheyText } from "./prefatura-hershey-parser";

const pad = (s: string, n: number) => s.padEnd(n, " ");
const v = (x: number) => String(Math.round(x * 100)).padStart(15, "0");
function arquivo(opts: { cbs?: boolean; total?: number } = {}) {
  const l000 = pad("000" + pad("HERSHEY", 35) + pad("EXPRESSO EBENEZER", 35) + "0912261200" + "PRE091212000", 200);
  const l390 = pad("390PREFAT", 200);
  const l391 = pad("391004429377000979", 200);
  const l392 = pad("392" + "123".padStart(20, "0") + "01122026" + "15122026" + "0001" + v(opts.total ?? 1000) + "I", 200);
  const l393 = pad(pad("393" + "12345678000199" + " " + pad("", 5) + pad("NOTA FISCAL", 20) + "01122026" + "1".padStart(5, "0") + "77".padStart(12, "0") + "01122026" + pad("04429377000979", 15) + pad("31598974000142", 15) + "J" + v(1000) + v(1000) + "N" + v(0), 200), 200) + pad("EVT1", 20);
  let l394 = "394" + Array.from({ length: 15 }, (_, i) => v(i === 11 ? 120 : i === 14 ? 500 : 0)).join("");
  if (opts.cbs !== false) l394 += v(1000) + v(0.9) + v(9) + v(1000) + v(0.1) + v(1) + v(1000) + v(0) + v(0);
  const l396 = pad("396" + "1".padStart(3, "0") + "4621911".padStart(8, "0"), 199);
  const l399 = pad("399" + v(opts.total ?? 1000) + v(1), 200);
  return [l000, l390, l391, l392, l393, l394, l396, l399].join("\r\n");
}

describe("pré-fatura Hershey's", () => {
  it("lê pré-fatura, CT-e, valores, CBS/IBS e NFs nas posições do manual", () => {
    const p = parsePrefaturaHersheyText(arquivo());
    expect(p.numero).toBe("123");
    expect(p.dataPagamento).toBe("2026-12-15");
    expect(p.docs).toHaveLength(1);
    const d = p.docs[0];
    expect([d.serieCte, d.numeroCte, d.emissaoCte, d.freteEmbarcador, d.eventoEntrega]).toEqual(["1", "77", "2026-12-01", 1000, "EVT1"]);
    expect(d.valores!.vIcms).toBe(120);
    expect(d.valores!.peso).toBe(500);
    expect(d.valores!.cbs).toEqual({ vBC: 1000, p: 0.9, v: 9 });
    expect(d.valores!.ibsUf!.v).toBe(1);
    expect(d.nfs).toEqual([{ serie: "1", numero: "4621911" }]);
    expect(p.avisos).toEqual([]);
  });
  it("aceita layout antigo sem CBS/IBS como ausente, não zero", () => {
    expect(parsePrefaturaHersheyText(arquivo({ cbs: false })).docs[0].valores!.cbs).toBeNull();
  });
  it("avisa quando totais não fecham", () => {
    expect(parsePrefaturaHersheyText(arquivo({ total: 999 })).avisos.join()).toMatch(/Soma do frete/);
  });
  it("bloqueia registro truncado", () => {
    expect(() => parsePrefaturaHersheyText(arquivo().replace(/\r\n394[^\r]*/, "\r\n394000"))).toThrow(/truncado/);
  });
  it("confere com o CT-e do sistema e aponta divergências", () => {
    const p = parsePrefaturaHersheyText(arquivo());
    const base = { serie: "1", numero: "77", chave: "x", valorTotal: 1000, vIcms: 120, cbs: 9, ibsUf: 1, ibsMun: 0 };
    expect(conferirPrefatura(p, [base])[0].status).toBe("ok");
    const r = conferirPrefatura(p, [{ ...base, valorTotal: 990, cbs: null }])[0];
    expect(r.status).toBe("divergente");
    expect(r.diferencas.join()).toMatch(/Frete Hershey.*CBS: ausente no CT-e/);
    expect(conferirPrefatura(p, [])[0].status).toBe("nao_encontrado");
  });
});
