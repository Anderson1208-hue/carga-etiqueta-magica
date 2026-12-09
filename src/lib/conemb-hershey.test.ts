import { describe, it, expect } from "vitest";
import { parseCteXml, gerarConemb, isHershey } from "./conemb-hershey";

const XML = `<cteProc><CTe><infCte versao="4.00" Id="CTe33261131598974000142570010001512941006109558"><ide><CFOP>5353</CFOP><serie>1</serie><nCT>151294</nCT><dhEmi>2026-11-13T16:57:25-03:00</dhEmi><tpCTe>0</tpCTe><toma3><toma>0</toma></toma3></ide><emit><CNPJ>31598974000142</CNPJ><xNome>EXPRESSO EBENEZER TRANSPORTES LTDA</xNome></emit><rem><CNPJ>04429377000979</CNPJ></rem><vPrest><vTPrest>76.36</vTPrest><vRec>76.36</vRec><Comp><xNome>FRETE PESO</xNome><vComp>61.09</vComp></Comp><Comp><xNome>A EMBUTIR</xNome><vComp>15.27</vComp></Comp></vPrest><imp><ICMS><ICMS00><CST>00</CST><vBC>76.36</vBC><pICMS>20.00</pICMS><vICMS>15.27</vICMS></ICMS00></ICMS><IBSCBS><gIBSCBS><vBC>61.09</vBC><gIBSUF><pIBSUF>0.10</pIBSUF><vIBSUF>0.06</vIBSUF></gIBSUF><gIBSMun><pIBSMun>0.00</pIBSMun><vIBSMun>0.00</vIBSMun></gIBSMun><gCBS><pCBS>0.90</pCBS><vCBS>0.55</vCBS></gCBS></gIBSCBS></IBSCBS></imp><infCTeNorm><infCarga><infQ><cUnid>01</cUnid><tpMed>PESO</tpMed><qCarga>100.1430</qCarga></infQ></infCarga><infDoc><infNFe><chave>32261104429377000979550050001147321000052213</chave></infNFe></infDoc></infCTeNorm></infCte></CTe></cteProc>`;

describe("CONEMB Hershey", () => {
  const c = parseCteXml(XML);
  const { conteudo } = gerarConemb([c], new Date(2026, 11, 9, 17, 45));
  const linhas = conteudo.split("\r\n").filter(Boolean);
  const l322 = linhas[3];

  it("identifica Hershey pelo CNPJ do remetente", () => expect(isHershey(c)).toBe(true));
  it("sequência e tamanhos de linha do layout", () => {
    expect(linhas.map((l) => l.slice(0, 3))).toEqual(["000", "320", "321", "322", "329", "323"]);
    expect(linhas.map((l) => l.length)).toEqual([680, 680, 57, 788, 698, 680]);
  });
  it("campos do CT-e nas posições do manual", () => {
    expect(l322.slice(18, 30).trim()).toBe("151294");
    expect(l322.slice(30, 38)).toBe("13112026");
    expect(l322.slice(38, 39)).toBe("C");
    expect(l322.slice(39, 46)).toBe("0010014");
    expect(l322.slice(46, 61)).toBe("000000000007636");
    expect(l322.slice(76, 80)).toBe("2000");
    expect(l322.slice(95, 110)).toBe("000000000006109");
    expect(l322.slice(218, 232)).toBe("04429377000979");
    expect(l322.slice(232, 243)).toBe("5  00114732");
    expect(l322.slice(675, 680).trim()).toBe("5353");
  });
  it("CBS/IBS nas posições 681–788", () => {
    expect(l322.slice(680, 695)).toBe("000000000006109");
    expect(l322.slice(725, 730)).toBe("00090");
    expect(l322.slice(730, 735)).toBe("00010");
    expect(l322.slice(740, 755)).toBe("000000000000055");
    expect(l322.slice(770, 785)).toBe("000000000000006");
  });
  it("totais e chave no 329", () => {
    expect(linhas[4].slice(17, 61)).toBe(c.chave);
    expect(linhas[5].slice(3, 22)).toBe("0001000000000007636");
  });
});
