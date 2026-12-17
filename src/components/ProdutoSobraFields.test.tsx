import { describe, it, expect, vi } from "vitest";
import { useState } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

let produtos: any[] = [];
vi.mock("@/integrations/supabase/client", () => {
  const builder = (rows: () => any[]) => {
    const b: any = { select: () => b, eq: () => b, or: () => b, in: () => b, order: () => b, limit: () => Promise.resolve({ data: rows(), error: null }) };
    return b;
  };
  return { supabase: { from: (t: string) => builder(() => (t === "produtos" ? produtos : [])) } };
});
import { ProdutoSobraFields } from "./ProdutoSobraFields";

function Tela() {
  const [c, setC] = useState(""); const [d, setD] = useState("");
  return <ProdutoSobraFields codigo={c} descricao={d} embarcador="IBAC" onChange={(a, b) => { setC(a); setD(b); }} />;
}
const cod = () => screen.getByLabelText("Código do produto de sobra");
const desc = () => screen.getByLabelText("Descrição do produto de sobra") as HTMLInputElement;

describe("descrição da sobra", () => {
  it("código fora do cadastro e das notas libera a descrição manual", async () => {
    produtos = [];
    render(<Tela />);
    fireEvent.change(cod(), { target: { value: "1003974" } });
    fireEvent.blur(cod());
    await waitFor(() => expect(desc().readOnly).toBe(false));
    fireEvent.change(desc(), { target: { value: "PRODUTO DA CAIXA" } });
    fireEvent.blur(cod());
    expect(desc().value).toBe("PRODUTO DA CAIXA");
  });
  it("código cadastrado traz a descrição do cadastro e não permite editar", async () => {
    produtos = [{ id: "1", codigo: "000000000001003977", codigo_alternativo: null, descricao: "GOTAS BRANCAS", cnpj_embarcador: "61472205000407" }];
    render(<Tela />);
    fireEvent.change(cod(), { target: { value: "1003977" } });
    fireEvent.blur(cod());
    await waitFor(() => expect(desc().value).toBe("GOTAS BRANCAS"));
    expect(desc().readOnly).toBe(true);
  });
});
