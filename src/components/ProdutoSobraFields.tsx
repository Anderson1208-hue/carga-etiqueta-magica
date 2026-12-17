import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";
import { normalizarCodigoSobra, produtosDaSobra } from "@/lib/produto-sobra";

export function ProdutoSobraFields({ codigo, descricao, embarcador, onChange }: { codigo: string; descricao: string; embarcador: string; onChange: (codigo: string, descricao: string) => void }) {
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState("");
  const versao = useRef(0);
  // Código fora do cadastro e das notas: libera a descrição digitada à mão (só relatório, nada é cadastrado).
  const [manual, setManual] = useState(false);
  const codigoManual = useRef("");
  async function buscar() {
    const n = normalizarCodigoSobra(codigo);
    if (!n) return;
    if (manual && codigoManual.current === n) return;
    const atual = ++versao.current;
    setBuscando(true); setErro(""); setManual(false); onChange(codigo, "");
    try {
      if (!/^[A-Z0-9_-]+$/.test(n)) throw new Error("Informe um código válido do cadastro.");
      const { data, error } = await supabase.from("produtos")
        .select("id, codigo, codigo_alternativo, descricao, cnpj_embarcador")
        .eq("ativo", true).or(`codigo.ilike.%${n},codigo_alternativo.ilike.%${n}`).order("id").limit(101);
      if (error) throw error;
      if ((data ?? []).length > 100) throw new Error("Busca com muitos resultados; confira o código completo.");
      let encontrados = produtosDaSobra(data ?? [], n, embarcador);
      if (!encontrados.length) {
        // Produto ainda não cadastrado: procura nos itens das NFs já importadas do embarcador.
        const variantes = Array.from(new Set([n, n.padStart(18, "0"), n.padStart(14, "0")]));
        const { data: itens, error: ei } = await supabase.from("itens_nf")
          .select("id, c_prod, x_prod, notas_fiscais!inner(cnpj_emitente)")
          .in("c_prod", variantes).order("id").limit(100);
        if (ei) throw ei;
        encontrados = produtosDaSobra((itens ?? []).map((i: any) => ({
          id: i.id, codigo: i.c_prod, codigo_alternativo: null, descricao: i.x_prod, cnpj_embarcador: i.notas_fiscais?.cnpj_emitente ?? null,
        })), n, embarcador);
      }
      if (!encontrados.length) {
        if (atual === versao.current) { codigoManual.current = n; setManual(true); }
        return;
      }
      if (new Set(encontrados.map((p) => p.descricao)).size > 1) throw new Error("Código com descrições diferentes no cadastro; confira o cadastro de produtos.");
      if (atual === versao.current) onChange(codigo, encontrados[0].descricao);
    } catch (e) { if (atual === versao.current) setErro(e instanceof Error ? e.message : "Falha ao consultar o produto."); }
    finally { if (atual === versao.current) setBuscando(false); }
  }
  return <>
    <div className="space-y-1">
      <Label>Código do produto</Label>
      <div className="flex gap-2">
        <Input aria-label="Código do produto de sobra" value={codigo} onChange={(e) => { versao.current++; setBuscando(false); setErro(""); setManual(false); onChange(e.target.value, ""); }} onBlur={buscar} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); buscar(); } }} />
        <Button type="button" variant="outline" size="icon" title="Buscar produto" aria-label="Buscar produto" disabled={buscando || !codigo.trim()} onClick={buscar}>
          {buscando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        </Button>
      </div>
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      {manual && <p role="status" className="text-sm text-muted-foreground">Código não encontrado no cadastro nem nas notas deste embarcador. Confira o código e digite a descrição da caixa.</p>}
    </div>
    <div className="space-y-1"><Label>Descrição</Label><Input aria-label="Descrição do produto de sobra" value={descricao} readOnly={!manual} maxLength={120} onChange={(e) => { if (manual) onChange(codigo, e.target.value); }} placeholder={buscando ? "Buscando…" : manual ? "Digite a descrição da caixa" : "Descrição do cadastro"} /></div>
  </>;
}