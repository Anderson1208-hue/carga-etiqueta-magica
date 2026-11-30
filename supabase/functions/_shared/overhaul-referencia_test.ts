import { assert, assertEquals } from 'jsr:@std/assert@1';
import { coordenadaConfere, enderecoReferenciaConfere, extrairFormularioReferencia, nomeReferenciaConfere } from './overhaul-referencia.ts';

Deno.test('formulário da referência preserva telefone, campos ocultos e seleções atuais', () => {
  const html = `<form action="referencia/editar/123">
    <input type="hidden" name="id" value="123">
    <input name="descricao" value="02905110001957 CLIENTE ANTIGO">
    <input name="telefone1" value="(21) 99999-0000">
    <input type="checkbox" name="possuiPatioFechado" value="S" checked>
    <input type="checkbox" name="possuiSeguranca24h" value="S">
    <select name="classeReferencia"><option value="1">Outra</option><option value="23" selected>Cliente</option></select>
    <textarea name="texto">Observa&ccedil;&atilde;o atual</textarea>
    <input type="submit" value="Salvar">
  </form>`;
  const campos = extrairFormularioReferencia(html);
  assertEquals(campos.find(([k]) => k === 'id')?.[1], '123');
  assertEquals(campos.find(([k]) => k === 'telefone1')?.[1], '(21) 99999-0000');
  assertEquals(campos.find(([k]) => k === 'classeReferencia')?.[1], '23');
  assert(campos.some(([k, v]) => k === 'possuiPatioFechado' && v === 'S'));
  assert(!campos.some(([k]) => k === 'possuiSeguranca24h'));
  assert(!campos.some(([, v]) => v === 'Salvar'));
});

Deno.test('confirmação de coordenadas aceita arredondamento e rejeita divergência', () => {
  assert(coordenadaConfere('-22,9114856', -22.9114856));
  assert(coordenadaConfere(-22.91149, -22.9114856));
  assert(!coordenadaConfere(-22.92, -22.9114856));
  assert(!coordenadaConfere('', -22.9114856));
});

Deno.test('cliente com CNPJ errado pode ser encontrado pelo mesmo nome', () => {
  assert(nomeReferenciaConfere('00000000000000 GR SERVICOS E ALIMENTACAO LTDA - CENTRO', 'GR Serviços e Alimentação Ltda'));
  assert(!nomeReferenciaConfere('00000000000000 OUTRA EMPRESA LTDA', 'GR Serviços e Alimentação Ltda'));
});

Deno.test('endereço complementar aceita abreviação e exige logradouro e cidade', () => {
  const e = { logradouro: 'R México', numero: '31', bairro: 'Centro', cidade: 'Rio de Janeiro', uf: 'RJ' };
  assert(enderecoReferenciaConfere('Rua Mexico, 31, Centro, Rio de Janeiro, RJ', e));
  assert(!enderecoReferenciaConfere('Rua Mexico, 32, Centro, Rio de Janeiro, RJ', e));
  assert(!enderecoReferenciaConfere('Rua Mexico, 31, Centro, Niterói, RJ', e));
  assert(!enderecoReferenciaConfere('', e));
});
