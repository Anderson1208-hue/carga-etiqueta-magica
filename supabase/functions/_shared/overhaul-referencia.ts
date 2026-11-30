export type CampoFormulario = [string, string];

const decode = (s: string) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function atributo(tag: string, nome: string): string | null {
  const valor = tag.match(new RegExp(`\\s${nome}\\s*=\\s*"([^"]*)"`, 'i'))?.[1]
    ?? tag.match(new RegExp(`\\s${nome}\\s*=\\s*'([^']*)'`, 'i'))?.[1];
  return valor == null ? null : decode(valor);
}

// Preserves the portal's current values; the caller replaces only the fields it owns.
export function extrairFormularioReferencia(html: string): CampoFormulario[] {
  const formularios = html.match(/<form\b[\s\S]*?<\/form>/gi) ?? [];
  const form = formularios.find((f) => /<input\b[^>]*name=["']descricao["']/i.test(f));
  if (!form) throw new Error('Formulário do cliente não encontrado na Overhaul');
  const campos: CampoFormulario[] = [];

  for (const tag of form.match(/<input\b[^>]*>/gi) ?? []) {
    const nome = atributo(tag, 'name');
    const tipo = (atributo(tag, 'type') ?? 'text').toLowerCase();
    if (!nome || ['submit', 'button', 'reset', 'file', 'image'].includes(tipo)) continue;
    if (['checkbox', 'radio'].includes(tipo) && !/\schecked(?:\s|=|>)/i.test(tag)) continue;
    campos.push([nome, atributo(tag, 'value') ?? '']);
  }
  for (const bloco of form.match(/<textarea\b[^>]*>[\s\S]*?<\/textarea>/gi) ?? []) {
    const tag = bloco.match(/<textarea\b[^>]*>/i)?.[0] ?? '';
    const nome = atributo(tag, 'name');
    if (!nome) continue;
    const valor = bloco.replace(/^<textarea\b[^>]*>/i, '').replace(/<\/textarea>$/i, '');
    campos.push([nome, decode(valor)]);
  }
  for (const bloco of form.match(/<select\b[^>]*>[\s\S]*?<\/select>/gi) ?? []) {
    const tag = bloco.match(/<select\b[^>]*>/i)?.[0] ?? '';
    const nome = atributo(tag, 'name');
    if (!nome) continue;
    const opcoes = bloco.match(/<option\b[^>]*>[\s\S]*?<\/option>/gi) ?? [];
    const escolhida = opcoes.find((o) => /\sselected(?:\s|=|>)/i.test(o)) ?? opcoes[0];
    campos.push([nome, escolhida ? atributo(escolhida, 'value') ?? '' : '']);
  }
  return campos;
}

const numero = (v: unknown) => Number(String(v ?? '').trim().replace(',', '.'));
export function coordenadaConfere(portal: unknown, esperada: number): boolean {
  const atual = numero(portal);
  return Number.isFinite(atual) && Number.isFinite(esperada) && Math.abs(atual - esperada) <= 0.00002;
}

const texto = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
const enderecoNormalizado = (s: unknown) => texto(s).replace(/[^A-Z0-9 ]/g, ' ')
  .replace(/\bR\b/g, 'RUA').replace(/\bAV\b/g, 'AVENIDA').replace(/\bROD\b/g, 'RODOVIA').replace(/\s+/g, ' ').trim();

export function nomeReferenciaConfere(descricaoPortal: unknown, razaoSocial: unknown): boolean {
  const razao = texto(razaoSocial);
  const descricao = texto(descricaoPortal).replace(/^\d{11,14}\s*/, '');
  return razao.length >= 5 && descricao.includes(razao.slice(0, 60));
}

export function enderecoReferenciaConfere(enderecoPortal: unknown, e: { logradouro?: string | null; numero?: string | null; bairro?: string | null; cidade?: string | null; uf?: string | null }): boolean {
  const atual = enderecoNormalizado(enderecoPortal);
  if (!atual || !e.logradouro || !e.cidade) return false;
  const partes = [e.logradouro, e.numero, e.bairro, e.cidade, e.uf].filter((p) => p != null && String(p).trim());
  return partes.every((p) => atual.includes(enderecoNormalizado(p)));
}
