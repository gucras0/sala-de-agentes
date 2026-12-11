import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION, collectAgents, madameBloqueada, registrarBloqueio, madamesQueNaoFuncionam } from '../assets/chat.js';
import { opcoesSumarizadora } from '../assets/sumarizadora.js';

// labs101: só Gemini falava em campo (OpenAI/Mistral chave inválida,
// NVIDIA navegador/CORS). Gemini 2/3 = mesma chave/modelo/empresa,
// rotulado, pra conversa andar sem fingir outra IA.
assert.equal(CHAT_VERSION, 'labs101');
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const i1 = html.indexOf('value="Madame Gemini"');
const i2 = html.indexOf('value="Madame Gemini 2"');
const i3 = html.indexOf('value="Madame Gemini 3"');
const iClaude = html.indexOf('Madame Claude Fable');
assert.ok(i1 >= 0 && i1 < i2 && i2 < i3 && i3 < iClaude, 'Gemini, 2, 3 logo depois, antes das outras');
assert.equal((html.match(/class="agent-key" data-provider="gemini"/g) || []).length, 3);
for (const s of ['não é outra IA', 'mesma chave', 'cada chamada gasta cota/token da mesma chave', 'labs101'])
  assert.ok(html.includes(s), s);

// Mesma chave nos três campos: três madames distintas pelo apelido,
// mesmo provedor; identidade da sumarizadora não colide.
const chave = 'chave-inventada-gemini';
const pool = collectAgents([
  { provider: 'gemini', nick: 'Madame Gemini', key: chave },
  { provider: 'gemini', nick: 'Madame Gemini 2', key: chave },
  { provider: 'gemini', nick: 'Madame Gemini 3', key: chave },
]);
assert.equal(pool.length, 3);
assert.deepEqual(pool.map(k => k.nick), ['Madame Gemini', 'Madame Gemini 2', 'Madame Gemini 3']);
assert.ok(pool.every(k => k.provider === 'gemini'));
assert.equal(new Set(opcoesSumarizadora(pool).map(o => o.valor)).size, 3);

// Inválida de outra empresa não bloqueia as Gemini; high demand não
// bloqueia; se a chave Gemini for recusada, as três caem juntas
// (mesma chave — honesto, sem gastar teto provando 3 vezes).
const bloqueios = new Map();
registrarBloqueio(bloqueios, { provider: 'chatgpt', nick: 'Madame OpenAI', key: 'chave-inventada-x' }, 'Incorrect API key provided');
assert.ok(pool.every(k => madameBloqueada(bloqueios, k) === null));
assert.equal(registrarBloqueio(bloqueios, pool[0], 'high demand, try again later'), null);
assert.ok(pool.every(k => madameBloqueada(bloqueios, k) === null));
registrarBloqueio(bloqueios, pool[0], 'API key not valid');
assert.ok(pool.every(k => madameBloqueada(bloqueios, k) === 'auth'));

// Botão tirar chaves que não funcionam: visível, lista só apelidos,
// nenhuma falhou = nada apaga, CORS sem prova definitiva.
for (const t of ['id="tirar-chaves-ruins"','Tirar chaves que não funcionam','id="tirar-chaves-status"'])
  assert.ok(html.includes(t), t);
const src = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
for (const t of ['Nenhuma chave falhou nesta sessão — nada foi apagado','não é prova definitiva','Só esses campos são apagados','salvarChaves(); renderPool();'])
  assert.ok(src.includes(t), t);
const b2 = new Map();
assert.deepEqual(madamesQueNaoFuncionam(b2, pool), []);
registrarBloqueio(b2, {provider:'chatgpt',nick:'Madame OpenAI',key:'chave-inventada-x'}, 'Incorrect API key provided');
registrarBloqueio(b2, {provider:'nvidia',nick:'Madame NVIDIA',key:'chave-inventada-y'}, 'NVIDIA não respondeu do navegador (conexão ou bloqueio CORS)');
const ruins = madamesQueNaoFuncionam(b2, [...pool,
  {provider:'chatgpt',nick:'Madame OpenAI',key:'chave-inventada-x'},
  {provider:'nvidia',nick:'Madame NVIDIA',key:'chave-inventada-y'}]);
assert.deepEqual(ruins, [{nick:'Madame OpenAI',classe:'auth'},{nick:'Madame NVIDIA',classe:'rede-cors'}]);
assert.ok(!JSON.stringify(ruins).includes('chave-inventada'));
console.log('chat-gemini-repetida-labs101 OK');
