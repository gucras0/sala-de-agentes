import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION, decisaoLimparDialogo, limparDialogoGuardado, DIALOGO_STORE_KEYS } from '../assets/chat.js';

assert.match(CHAT_VERSION,/^labs\d+$/);
// Decisão: rodando não limpa no meio; vazio avisa; com conversa confirma.
assert.equal(decisaoLimparDialogo({ rodando: true, total: 10 }), 'rodando');
assert.equal(decisaoLimparDialogo({ rodando: false, total: 0 }), 'vazio');
assert.equal(decisaoLimparDialogo({ rodando: false, total: 3 }), 'confirmar');
assert.equal(decisaoLimparDialogo(), 'vazio');
// Limpa só log/meta guardados + log-edit do rascunho; chaves ficam.
const store = new Map([
  ['sala-chat-log', '[{"author":"x","text":"oi"}]'],
  ['sala-chat-meta', '{"assunto":"oi"}'],
  ['sala-chat-keys-v1', '{"rows":[]}'],
  ['sala-rascunho-atualizacao', JSON.stringify({ assunto: 'fica', ficha: 'fica', 'log-edit': 'sai' })],
]);
const fake = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
limparDialogoGuardado(fake);
assert.deepEqual(DIALOGO_STORE_KEYS, ['sala-chat-log', 'sala-chat-meta']);
assert.ok(!store.has('sala-chat-log') && !store.has('sala-chat-meta'), 'conversa guardada apagada (não volta ao reabrir)');
assert.ok(store.has('sala-chat-keys-v1'), 'chaves NÃO são mexidas');
const rascunho = JSON.parse(store.get('sala-rascunho-atualizacao'));
assert.equal(rascunho.assunto, 'fica'); assert.equal(rascunho.ficha, 'fica');
assert.ok(!('log-edit' in rascunho), 'rascunho do log sai junto');
// Tela: botão grande logo abaixo da conversa, antes de entrar na conversa.
const html = readFileSync('chat.html', 'utf8');
const iLog = html.indexOf('id="chatlog"'), iBtn = html.indexOf('id="limpar-dialogo"'), iHumano = html.indexOf('id="humano-input"');
assert.ok(iLog > -1 && iBtn > iLog && iBtn < iHumano, 'botão perto da conversa');
assert.match(html, /🧹 Limpar diálogo/);
assert.match(html, /id="limpar-dialogo-status" aria-live="polite"/);
assert.match(html, /Não apaga suas chaves, o assunto nem o ZIP colocado/);
const js = readFileSync('assets/chat.js', 'utf8');
assert.match(js, /confirmar\('Limpar todo o diálogo/);
assert.match(js, /Diálogo limpo\. Chaves, assunto e ZIP ficaram\./);
assert.match(js, /b\.disabled=v/, 'rodando desabilita o botão');
assert.ok(!/limpar-dialogo[\s\S]{0,900}KEYS_STORE/.test(js.slice(js.indexOf("if($('limpar-dialogo'))"))), 'handler não toca nas chaves');
console.log('chat-limpar-dialogo-labs102 OK');
