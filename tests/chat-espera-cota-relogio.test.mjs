import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { extrairEsperaCota, ehErroCota, decisaoEsperaCota, textoRelogioCota, ROTULO_RELOGIO_COTA } from '../assets/espera-cota.js';

// Campo labs89: Google quota 15/min, retry 22.77s, conversa parou.
const campo = 'You exceeded your current quota, please check your plan and billing details. Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 15, model: gemini-3.5-flash-lite. Please retry in 22.770572144s.';
assert.equal(extrairEsperaCota(campo), 23);
assert.equal(ehErroCota(campo), true);
assert.deepEqual(decisaoEsperaCota({ mensagem: campo, chamadas: 15, teto: 20 }),
  { acao: 'esperar-e-retomar', segundos: 23, motivo: 'retry-do-provedor' });
// Outra empresa livre assume agora, lotada volta depois.
assert.equal(decisaoEsperaCota({ mensagem: campo, chamadas: 3, teto: 20, outraEmpresaLivre: true }).acao, 'outra-assume');
// Teto sem vaga: nunca chamada extra fora do teto.
assert.equal(decisaoEsperaCota({ mensagem: campo, chamadas: 20, teto: 20 }).motivo, 'teto-sem-vaga');
// Já esperou nesta rodada: não espera de novo em loop.
assert.equal(decisaoEsperaCota({ mensagem: campo, chamadas: 3, teto: 20, jaEsperou: true }).acao, 'nao-esperar');
// 429 sem tempo dito: padrão limitado.
assert.equal(decisaoEsperaCota({ mensagem: 'HTTP 429 rate limit', chamadas: 1, teto: 6 }).segundos, 30);
// Erro comum e high demand sem retry não travam a conversa esperando.
assert.equal(ehErroCota('API key not valid'), false);
assert.equal(ehErroCota('This model is currently experiencing high demand.'), false);
assert.equal(extrairEsperaCota('retryDelay: "1200s"'), 120); // teto da espera
assert.equal(textoRelogioCota(23), '00:23');
assert.equal(textoRelogioCota(125), '02:05');
assert.equal(textoRelogioCota(0), '00:00');

// Relógio grande, acessível, na tela acima da conversa.
const html = readFileSync('chat.html', 'utf8');
assert.ok(html.includes('id="relogio-cota"'), 'relógio existe');
assert.ok(html.includes('role="timer"') && html.includes('aria-live="polite"'), 'acessível');
assert.ok(html.includes('font-size:3.5em'), 'número grande');
assert.ok(html.indexOf('id="relogio-cota"') < html.indexOf('id="chatlog"'), 'acima da conversa');
assert.ok(html.includes(ROTULO_RELOGIO_COTA), 'rótulo exato traduzível');

// Rótulo nas 37 línguas, sem vazar português fora do pt.
const langs = readdirSync('assets/i18n-chat').filter(f => f.endsWith('.json'));
assert.equal(langs.length, 37);
for (const f of langs) {
  const d = JSON.parse(readFileSync('assets/i18n-chat/' + f, 'utf8'));
  assert.ok(d[ROTULO_RELOGIO_COTA], f + ' tem o rótulo');
  if (f !== 'pt.json') assert.notEqual(d[ROTULO_RELOGIO_COTA], ROTULO_RELOGIO_COTA, f + ' traduzido');
}
const ru = JSON.parse(readFileSync('assets/i18n-chat/ru.json', 'utf8'));
assert.ok(ru[ROTULO_RELOGIO_COTA].includes('Квота'), 'russo de verdade pro cara da Rússia');

// Fiação no laço: decisão, relógio, Parar cancela, retry conta no teto.
const chat = readFileSync('assets/chat.js', 'utf8');
assert.ok(chat.includes('decisaoEsperaCota'), 'decisão ligada');
assert.ok(chat.includes('esperarComRelogio'), 'relógio ligado');
assert.ok(chat.includes('espera da cota cancelada'), 'Parar tudo cancela a espera');
assert.ok(chat.includes('retomando depois da espera da cota (dentro do teto)'), 'retoma dentro do teto');
assert.ok(chat.includes('outra madame assume agora'), 'outra empresa assume');
console.log('chat-espera-cota-relogio: ok');
