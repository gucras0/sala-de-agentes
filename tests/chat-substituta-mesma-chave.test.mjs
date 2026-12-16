// Auditoria labs154 (tickets #8/#9/#10): a formação já barra a
// mesma chave em duas posições, mas a substituta só era barrada
// contra quem falhou. Reserva com a mesma chave de OUTRA titular
// entrava na posição que falhou: mesma chave em duas posições,
// queimando a mesma cota em dobro (campo labs150). Mock sem rede,
// sem chave de verdade: grupo = provider|endpoint|impressão.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  formarSwarmArmy, escolherSubstitutaSwarm, escolherSubstitutaBenchmark,
  grupoExatoSwarm,
} from '../assets/swarm-army.js';

const gem = { nick: 'Madame Gemini', provider: 'gemini', name: 'Google Gemini', grupo: 'gemini|https://a|mesmachave' };
const gem2 = { nick: 'Madame Gemini 2', provider: 'gemini', name: 'Google Gemini', grupo: 'gemini|https://b|mesmachave' };
const deep = { nick: 'Madame DeepSeek', provider: 'deepseek', name: 'DeepSeek', grupo: 'deepseek|https://d|outrachave' };
const groq = { nick: 'Madame Groq', provider: 'groq', name: 'Groq', grupo: 'groq|https://g|chavegroq' };
const cerebras = { nick: 'Madame Cerebras', provider: 'cerebras', name: 'Cerebras', grupo: 'cerebras|https://c|chavec' };

const f = formarSwarmArmy([gem, deep, gem2, groq], { teto: 7, rodadas: 1 });
assert.ok(f.formacao.some(x => x.agente?.nick === 'Madame Gemini'), 'Gemini titular');
const posDeep = f.formacao.find(x => x.agente?.nick === 'Madame DeepSeek');
assert.ok(posDeep, 'DeepSeek titular');

// DeepSeek falha: Gemini 2 (mesma chave da titular Gemini) não
// entra; Cerebras, reserva de chave livre, assume a posição.
const sub = escolherSubstitutaSwarm({
  formacao: f.formacao, reservas: [gem2, cerebras], posicaoId: posDeep.posicao.id,
});
assert.equal(sub?.nick, 'Madame Cerebras',
  'substituta não pode ter a mesma chave de outra titular');
// Sem reserva de chave livre: posição faltante declarada (null),
// nunca a mesma chave fingindo ser outra IA.
assert.equal(escolherSubstitutaSwarm({
  formacao: f.formacao, reservas: [gem2], posicaoId: posDeep.posicao.id,
}), null, 'sem chave livre, nenhuma substituta fingida');
// Nem por escolha explícita de reserva: mesma chave em duas
// posições continua barrada (regra labs152 da formação).
assert.equal(escolherSubstitutaSwarm({
  formacao: f.formacao, reservas: [gem2], posicaoId: posDeep.posicao.id,
  reservasEscolhidas: ['Madame Gemini 2'],
}), null, 'escolha de reserva não põe a mesma chave em duas posições');
// Regressão: duplicada da que falhou, escolhida e sem outra
// titular com a chave, continua podendo entrar (comportamento
// anterior preservado).
const posGem = f.formacao.find(x => x.agente?.nick === 'Madame Gemini');
const subDup = escolherSubstitutaSwarm({
  formacao: f.formacao.filter(x => x.agente?.nick !== 'Madame Gemini'
    ? x : { ...x, agente: deep }),
  reservas: [gem2], posicaoId: posGem.posicao.id,
  reservasEscolhidas: ['Madame Gemini 2'],
});
assert.equal(subDup?.nick, 'Madame Gemini 2',
  'duplicada escolhida da que falhou segue permitida sem outra titular com a chave');

// Benchmark: mesma chave de quem já chamou ou já está nomeada
// (grupo exato usado) não é nomeada de novo com outro apelido.
const subB = escolherSubstitutaBenchmark({
  reservas: [gem2, groq], jaChamaram: ['Madame Gemini'],
  nomeadas: ['Madame Gemini'], tentaram: [],
  empresasFora: new Set(), empresaFalhou: 'deepseek',
  gruposUsados: [grupoExatoSwarm(gem)],
});
assert.equal(subB?.nick, 'Madame Groq',
  'benchmark: mesma chave já usada não volta com outro apelido');
assert.equal(escolherSubstitutaBenchmark({
  reservas: [gem2], jaChamaram: ['Madame Gemini'], nomeadas: [],
  tentaram: [], empresasFora: new Set(), empresaFalhou: 'deepseek',
  gruposUsados: [grupoExatoSwarm(gem)],
}), null, 'benchmark sem chave livre: nenhuma substituta fingida');

// Fiação no chat: a chamada do benchmark passa os grupos exatos
// de quem já chamou e de quem está nomeado na fila de tarefas.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /gruposUsados/, 'chat passa gruposUsados à substituta do benchmark');
assert.match(chat, /grupoExatoSwarm/, 'chat usa o grupo exato (impressão da chave)');

console.log('chat-substituta-mesma-chave ok');
