// Auditoria Ruflo oficial (17/12/2026): ideia de topologia
// hierárquica + checkpoint anti-deriva reimplementada com código
// próprio. Nenhum código do Ruflo copiado; consenso não é prova,
// Gustavo decide e o plano não gasta chamada.
import assert from 'node:assert/strict';
import {
  formarSwarmArmy, planoCoordenacaoSwarm, textoConfirmacaoSwarm,
  textoConvocacaoMuse,
} from '../assets/swarm-army.js';

const agentes = [
  { nick: 'A', provider: 'gemini', model: 'g', grupo: 'gemini|a' },
  { nick: 'B', provider: 'deepseek', model: 'd', grupo: 'deepseek|b' },
  { nick: 'C', provider: 'groq', model: 'q', grupo: 'groq|c' },
  { nick: 'D', provider: 'openrouter', model: 'free', grupo: 'openrouter|d' },
];
const resultado = formarSwarmArmy(agentes, { teto: 4, rodadas: 2 });
const plano = planoCoordenacaoSwarm(resultado, { teto: 4, rodadas: 2 });

assert.equal(plano.topologia, 'hierarquica');
assert.equal(plano.coordenadora, 'guardiao');
assert.equal(plano.maxAgentes, 4);
assert.equal(plano.checkpointAposCadaPosicao, true);
assert.equal(plano.memoriaCompartilhada, 'pacote-da-mula-e-fila-nao-lido');
assert.equal(plano.consensoEhProva, false);
assert.equal(plano.decide, 'Gustavo');
assert.equal(plano.gastaChamadas, 0);
assert.ok(plano.circuitoAbreEm.includes('teto'));
assert.ok(plano.circuitoAbreEm.includes('eco-ou-sem-informacao-nova'));
assert.ok(plano.circuitoAbreEm.includes('erro-sem-substituta'));
assert.deepEqual(plano.roteamento, [
  'deterministico-local', 'configurada-gratis-ou-barata',
  'forte-so-com-justificativa',
]);

const conf = textoConfirmacaoSwarm(resultado, { teto: 4, rodadas: 2 });
assert.match(conf, /Coordenação anti-deriva: topologia hierárquica/);
assert.match(conf, /checkpoint depois de cada posição/);
assert.match(conf, /consenso não é prova; Gustavo decide/i);
assert.ok(!conf.includes('gemini|a'));

const convocacao = textoConvocacaoMuse(resultado, {
  teto: 4, assunto: 'auditar código',
});
assert.match(convocacao, /Anti-deriva: hierarquia curta/);
assert.match(convocacao, /checkpoint por posição/);
assert.match(convocacao, /Gustavo decide/);

console.log('ok ruflo-coordenacao-antideriva');
