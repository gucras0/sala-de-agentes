import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { extrairEsperaCota, ehErroCota, ehCotaDiaria, decisaoEsperaCota, ateQuandoCotaMorta, textoDuracaoCota, textoRelogioCota, ROTULO_RELOGIO_COTA, ROTULO_COTA_MORTA } from '../assets/espera-cota.js';
import { chaveCotaMortaMadame, cotaMortaAte, registrarCotaMorta } from '../assets/chat.js';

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
assert.equal(extrairEsperaCota('retryDelay: "1200s"'), 1200); // segundos reais, sem cortar (labs101)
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

// Campo labs91 (conserto labs101): cota do DIA 500/dia, retry
// 20h11m virou espera errada de 30s e retentou gastando chamada.
const dia = 'You exceeded your current quota, please check your plan and billing details. Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 500, model: gemini-3.5-flash-lite. Please retry in 20h11m3.5s.';
assert.equal(extrairEsperaCota(dia), 72664);
assert.deepEqual(decisaoEsperaCota({ mensagem: dia, chamadas: 3, teto: 6 }),
  { acao: 'cota-morta', segundos: 72664, motivo: 'retry-longo' });
// Morta mesmo com outra livre, teto cheio ou já esperou: nunca
// espera nem retenta.
assert.equal(decisaoEsperaCota({ mensagem: dia, chamadas: 6, teto: 6, outraEmpresaLivre: true, jaEsperou: true }).acao, 'cota-morta');
// quotaId PerDay marca morta mesmo com retry curto/sem retry.
const perDay = 'Quota exceeded: GenerateRequestsPerDayPerProjectPerModel-FreeTier, limit: 500, model: gemini-3.5-flash-lite.';
assert.equal(ehCotaDiaria(perDay), true);
assert.deepEqual(decisaoEsperaCota({ mensagem: perDay, chamadas: 1, teto: 6 }),
  { acao: 'cota-morta', segundos: null, motivo: 'cota-diaria' });
assert.equal(decisaoEsperaCota({ mensagem: '429 quota per day exceeded, retry in 22s', chamadas: 1, teto: 6 }).acao, 'cota-morta');
// Retry longo sozinho (mensagem cortada sem quota) também é morta.
assert.equal(decisaoEsperaCota({ mensagem: 'retryDelay: "72660s"', chamadas: 1, teto: 6 }).acao, 'cota-morta');
// 429 de minuto mantém o reloginho: retry até 120s espera/retoma.
assert.equal(decisaoEsperaCota({ mensagem: '429 rate limit, please retry in 120s', chamadas: 1, teto: 6 }).acao, 'esperar-e-retomar');
assert.equal(decisaoEsperaCota({ mensagem: '429 rate limit, please retry in 121s', chamadas: 1, teto: 6 }).acao, 'cota-morta');
// Até quando: retry dito manda; sem retry, meia-noite do aparelho.
assert.equal(ateQuandoCotaMorta(72660, 1000000), 1000000 + 72660000);
const meiaNoite = new Date(ateQuandoCotaMorta(null, new Date(2026, 11, 11, 8, 56).getTime()));
assert.equal(meiaNoite.getHours(), 0); assert.equal(meiaNoite.getDate(), 12);
assert.equal(textoDuracaoCota(72660), '20h11m');
assert.equal(textoDuracaoCota(180), '3min');
// Marca por chave+modelo: mesmo modelo+chave cai junto (Gemini
// 2/3), outro modelo na mesma chave continua livre, chave
// trocada destrava, hora passada limpa.
const mortas = new Map(); const ate = Date.now() + 72660000;
const g1 = { provider: 'gemini', nick: 'Madame Gemini', key: 'chave-fake-1' };
const g2 = { provider: 'gemini', nick: 'Madame Gemini 2', key: 'chave-fake-1' };
const outroModelo = { provider: 'gemini', nick: 'Outra', key: 'chave-fake-1', model: 'gemini-outro' };
const outraChave = { provider: 'gemini', nick: 'Outra chave', key: 'chave-fake-2' };
registrarCotaMorta(mortas, g1, ate);
assert.equal(cotaMortaAte(mortas, g2), ate);
assert.equal(cotaMortaAte(mortas, outroModelo), 0);
assert.equal(cotaMortaAte(mortas, outraChave), 0);
assert.notEqual(chaveCotaMortaMadame(g1), chaveCotaMortaMadame(outroModelo));
assert.ok(!chaveCotaMortaMadame(g1).includes('chave-fake-1'), 'grupo sem a chave, só impressão');
assert.equal(cotaMortaAte(mortas, g1, ate + 1), 0, 'passou a hora, destrava');
// Fragmento do log da cota morta nas 37 línguas.
for (const f of langs) {
  const d = JSON.parse(readFileSync('assets/i18n-chat/' + f, 'utf8'));
  assert.ok(d[ROTULO_COTA_MORTA], f + ' tem o fragmento da cota morta');
  if (f !== 'pt.json') assert.notEqual(d[ROTULO_COTA_MORTA], ROTULO_COTA_MORTA, f + ' traduzido');
}

// Fiação no laço: decisão, relógio, Parar cancela, retry conta no teto.
const chat = readFileSync('assets/chat.js', 'utf8');
assert.ok(chat.includes('decisaoEsperaCota'), 'decisão ligada');
assert.ok(chat.includes('esperarComRelogio'), 'relógio ligado');
assert.ok(chat.includes('espera da cota cancelada'), 'Parar tudo cancela a espera');
assert.ok(chat.includes('retomando depois da espera da cota (dentro do teto)'), 'retoma dentro do teto');
assert.ok(chat.includes('outra madame assume agora'), 'outra empresa assume');
assert.ok(chat.includes("decisao.acao==='cota-morta'"), 'ramo cota morta no catch');
assert.ok(chat.includes('registrarCotaMorta(cotaMortaSessao,k'), 'marca morta na sessão');
assert.ok(chat.includes('pulada sem gastar chamada'), 'pula morta sem gastar chamada');
assert.ok(chat.includes('sem esperar nem retentar'), 'log claro da cota morta');
console.log('chat-espera-cota-relogio: ok');
