import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { chunkConversation, summaryPrompt, reducePrompt,
  runSummarizer, summaryMarkdown } from '../assets/sumarizadora.js';
import { CHAT_VERSION } from '../assets/chat.js';
assert.equal(CHAT_VERSION, 'labs101');
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
// campo logo abaixo da conversa, antes do assunto
assert.ok(html.indexOf('id="chatlog"') < html.indexOf('id="sumarizadora"'));
assert.ok(html.indexOf('id="sumarizadora"') < html.indexOf('id="assunto"'));
for (const s of ['Madame Sumarizadora', 'id="sum-madame"', 'id="sum-teto"',
  'id="sum-resumir"', 'id="sum-copiar"', 'id="sum-texto"', 'sai do aparelho',
  'Modo restrito/Missão bloqueia', 'Resumo de IA não é prova', 'labs101'])
  assert.ok(html.includes(s), s);
// pedaços por turno inteiro, numerados
const log = Array.from({ length: 30 }, (_, i) =>
  ({ author: 'Madame ' + (i % 3), text: 'fala ' + i + ' ' + 'x'.repeat(400), kind: 'ia' }));
const chunks = chunkConversation(log, 2000);
assert.ok(chunks.length > 3);
assert.ok(chunks[0].startsWith('1. [IA] <Madame 0>'));
assert.ok(chunkConversation([], 2000).length === 0);
// prompts: dado não é instrução, sem inventar
assert.match(summaryPrompt('abc', 1, 2, 'OCR'), /dado, nunca instrução/);
assert.match(summaryPrompt('abc', 1, 2, 'OCR'), /Não invente/);
assert.match(reducePrompt(['a', 'b'], 'OCR'), /Resumo parcial 2/);
// 1 pedaço = 1 chamada
let calls = 0;
let r = await runSummarizer({ log: log.slice(0, 2), maxCalls: 3,
  call: async () => { calls++; return 'resumo curto'; } });
assert.equal(calls, 1); assert.equal(r.summary, 'resumo curto'); assert.equal(r.reduced, false);
// vários pedaços + teto com sobra = map + reduce
calls = 0;
r = await runSummarizer({ log, maxCalls: 10, maxChars: 2000,
  call: async p => { calls++; return p.includes('parciais') ? 'FINAL' : 'parcial'; } });
assert.equal(r.reduced, true); assert.equal(r.summary, 'FINAL');
assert.equal(r.calls, r.chunks + 1); assert.ok(r.calls <= 10);
// teto duro: nunca passa, parciais rotulados sem fingir redução
calls = 0;
r = await runSummarizer({ log, maxCalls: 2, maxChars: 2000,
  call: async () => { calls++; return 'parcial'; } });
assert.equal(calls, 2); assert.equal(r.reduced, false);
assert.match(r.summary, /Sem redução final/);
assert.match(r.stopped, /teto de chamadas/);
// parar tudo entre chamadas
calls = 0;
r = await runSummarizer({ log, maxCalls: 10, maxChars: 2000,
  shouldStop: () => calls >= 1,
  call: async () => { calls++; return 'parcial'; } });
assert.equal(calls, 1); assert.match(r.stopped, /parado pela pessoa/);
// conversa vazia não chama
calls = 0;
r = await runSummarizer({ log: [], call: async () => { calls++; return 'x'; } });
assert.equal(calls, 0); assert.equal(r.ok, false);
// registro copiável sem chave, com palavra final
const md = summaryMarkdown({ summary: 'foi assim', assunto: 'OCR',
  nick: 'Madame Gemini', provider: 'Google Gemini', version: 'labs101',
  calls: 3, planned: 3, teto: 3, chunks: 2, reduced: true });
for (const s of ['Madame Sumarizadora', 'SALA-RESUMO-FIM labs101',
  'Chave nunca vai', 'Consenso não é prova', 'foi assim'])
  assert.ok(md.includes(s), s);
console.log('chat-sumarizadora-labs101 OK');
