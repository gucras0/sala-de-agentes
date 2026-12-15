// Pedido do Gustavo 11/12/2026: embaixo da caixa do assunto,
// botões grandes de copiar, colar, apagar tudo e parar.
// Apagar limpa só a caixa; colar negado tem fallback honesto.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { precisaConfirmarApagar, inserirTextoColado } from '../assets/chat.js';

const html = fs.readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const js = fs.readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');

// Botões logo depois da caixa, grandes e acessíveis.
const iCaixa = html.indexOf('id="assunto"');
const iBotoes = html.indexOf('class="assunto-botoes"');
assert.ok(iCaixa > 0 && iBotoes > iCaixa, 'botões embaixo da caixa');
assert.ok(iBotoes - iCaixa < 400, 'botões colados na caixa');
for (const id of ['copiar-assunto', 'colar-assunto', 'parar-assunto'])
  assert.ok(html.includes(`id="${id}" type="button"`), id);
for (const rotulo of ['📋 Copiar texto', '📌 Colar texto', '⏹ Parar tudo'])
  assert.ok(html.includes(rotulo), rotulo);
assert.ok(html.includes('.assunto-botoes button{min-height:64px'), 'alvo de toque grande');
assert.ok(html.includes('id="assunto-status" aria-live="polite"'), 'status acessível');
assert.ok(html.includes('id="parar-assunto" type="button" disabled'), 'parar nasce desligado');

// Deletar longe: apagar-assunto saiu da vizinhança e foi ao fundo.
assert.ok(html.indexOf('id="apagar-assunto"') > html.indexOf('id="area-destrutiva"'));
assert.ok(html.includes('Apagar texto do assunto'));
// Apagar: confirma só texto longo; limpa só a caixa.
assert.equal(precisaConfirmarApagar('curto'), false);
assert.equal(precisaConfirmarApagar('x'.repeat(200)), false);
assert.equal(precisaConfirmarApagar('x'.repeat(201)), true);
assert.ok(js.includes("ta.value='';"), 'apagar limpa a caixa');
assert.ok(js.includes('Chaves e log não foram mexidos'), 'avisa o que não mexe');
assert.ok(!/apagar-assunto[\s\S]{0,600}localStorage\.removeItem/.test(js),
  'apagar não toca armazenamento de chave/log');

// Colar: insere no cursor, troca seleção, limites seguros.
assert.deepEqual(inserirTextoColado('abc', 'X', 1, 1), { value: 'aXbc', cursor: 2 });
assert.deepEqual(inserirTextoColado('abc', 'X', 0, 3), { value: 'X', cursor: 1 });
assert.deepEqual(inserirTextoColado('', 'oi', null, null), { value: 'oi', cursor: 2 });
assert.deepEqual(inserirTextoColado('abc', 'X', 99, 99), { value: 'abcX', cursor: 4 });
assert.ok(js.includes('navigator.clipboard.readText()'), 'colar usa clipboard API');
assert.ok(js.includes('toque e segure na caixa e aperte Colar'),
  'fallback honesto quando navegador nega');
assert.ok(js.includes('navigator.clipboard.writeText(ta.value)'), 'copiar usa clipboard API');

// Parar da caixa é o mesmo freio, estado sincronizado nos dois botões.
assert.ok(js.includes("$('parar-assunto').onclick=()=>$('stop')?.click()"));
assert.ok(js.includes('const setPararDisabled=v=>'));
assert.equal(js.split("$('stop').disabled=").length - 1, 1,
  'só o sincronizador liga o parar antigo');

console.log('chat-botoes-assunto ok');
