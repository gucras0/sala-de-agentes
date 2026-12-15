// Três chaves Google distintas ao mesmo tempo (Gustavo): cada uma
// numa posição/chamada, sem deduplicar errada, sem trocar chave,
// erro numa não contamina outra, monossílabo não cumpre posição.
import assert from 'node:assert/strict';
import { collectAgents, chaveBloqueioMadame, identidadeInstancia, registrarBloqueio, madameBloqueada, exportLogMarkdown } from '../assets/chat.js';
import { filaBenchmarkSwarm, avaliarFalaSwarm } from '../assets/swarm-army.js';
import { callProvider } from '../assets/escola.js';
const chaves = ['AIza' + 'a'.repeat(30), 'AIza' + 'b'.repeat(30), 'AIza' + 'c'.repeat(30)];
const agentes = collectAgents([], chaves.join('\n'));
assert.equal(agentes.length, 3);
assert.ok(agentes.every(a => a.provider === 'gemini'));
assert.equal(new Set(agentes.map(a => a.nick)).size, 3, 'apelidos distintos');
for (const a of agentes) a.grupo = chaveBloqueioMadame(a);
assert.equal(new Set(agentes.map(a => a.grupo)).size, 3, 'bolsos distintos por chave');
assert.equal(new Set(agentes.map(a => identidadeInstancia(a))).size, 3, 'instâncias distintas sem valor da chave');
assert.ok(!identidadeInstancia(agentes[0]).includes('aaaa'));
const bench = filaBenchmarkSwarm(agentes, { teto: 13 });
assert.equal(bench.inicio.length, 3, 'três Google em três posições');
assert.equal(new Set(bench.inicio.map(x => x.agente.nick)).size, 3);
// Cada chamada leva a própria chave no header, sem trocar.
const headers = [];
for (const a of agentes) {
  await callProvider({ provider: 'gemini', apiKey: a.key, model: 'gemini-3.5-flash-lite', prompt: 'oi', maxTokens: 2000,
    onChamada: async () => ({}),
    fetchImpl: async (url, opts) => { headers.push(opts.headers['x-goog-api-key']);
      return { ok: true, status: 200, headers: { get: () => null },
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'ok' }] }, finishReason: 'STOP' }] }) }; } });
}
assert.deepEqual(headers, chaves, 'ordem e chave de cada instância preservadas');
// Erro auth numa não bloqueia as outras.
const bloqueios = new Map();
registrarBloqueio(bloqueios, agentes[0], 'API key not valid', 400);
assert.ok(madameBloqueada(bloqueios, agentes[0]));
assert.equal(madameBloqueada(bloqueios, agentes[1]), null);
assert.equal(madameBloqueada(bloqueios, agentes[2]), null);
// Monossílabo não cumpre; log mostra instância sem valor da chave.
assert.equal(avaliarFalaSwarm('Sim.', []).cumpre, false);
const log = exportLogMarkdown([], '', { versao: 'labs148',
  agentes: agentes.map(a => ({ nick: a.nick, name: a.name, provider: a.provider, model: a.model, instancia: identidadeInstancia(a), estado: 'formação' })),
  posicoes: bench.inicio.map(x => ({ nome: x.posicao.nome, agente: x.agente.nick, provedor: x.agente.name, modelo: x.agente.model, instancia: identidadeInstancia(x.agente), estado: 'aguardando' })) });
for (const c of chaves) assert.ok(!log.includes(c), 'chave fora do log');
assert.match(log, /gemini#[0-9a-f]{6}/);
console.log('chat-google-tres-chaves-labs148 ok');
