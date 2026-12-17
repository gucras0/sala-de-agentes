// SWARM-GOOGLE-36: a UI da Sala passa pelo formador/substituta e
// mostra cadeira vazia/fora pelo teto; Sala 3/5 existem na árvore
// local e estão ligadas nos rodapés (publicação se confere no blob).
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { formarSwarmArmy, escolherSubstitutaSwarm, textoConfirmacaoSwarm }
  from '../assets/swarm-army.js';

const agentes = [
  ...Array.from({ length: 6 }, (_, i) => ({
    nick: `Gemini ${i + 1}`, name: 'Google Gemini', provider: 'gemini',
    model: 'gemini-x', grupo: `gemini|chave-${i + 1}`,
  })),
  { nick: 'Groq', name: 'Groq', provider: 'groq', model: 'llama',
    grupo: 'groq|chave-g' },
  { nick: 'OpenRouter', name: 'OpenRouter', provider: 'openrouter',
    model: 'free', grupo: 'openrouter|chave-o' },
];
const formacao = formarSwarmArmy(agentes, { teto: 4, rodadas: 1 });
assert.equal(formacao.planejadas, 4, 'teto manda nas chamadas planejadas');
assert.equal(formacao.foraTeto.length, 3, 'fora pelo teto fica declarado');
assert.ok(formacao.formacao.some(x => x.agente?.provider === 'groq'));
assert.ok(formacao.formacao.some(x => x.agente?.provider === 'openrouter'));
const confirmacao = textoConfirmacaoSwarm(formacao, { teto: 4, rodadas: 1 });
assert.match(confirmacao, /fora pelo teto/);
assert.match(confirmacao, /DECISAO-GUSTAVO/);

const sub = escolherSubstitutaSwarm({
  formacao: formacao.formacao,
  reservas: agentes,
  posicaoId: formacao.formacao[0].posicao.id,
  respondidas: [],
  bloqueadas: new Set(),
  reservasEscolhidas: null,
  jaTentaram: [formacao.formacao[0].agente.nick],
});
assert.ok(!sub || sub.nick !== formacao.formacao[0].agente.nick,
  'substituta não repete quem já tentou na posição');

const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /resultado:formarSwarmArmy\(disponiveis/);
assert.match(chat, /resultadoSwarm=formarSwarmArmy\(p/);
assert.match(chat, /sub=escolherSubstitutaSwarm\(/);
assert.match(chat, /fora pelo teto/);
assert.match(chat, /posição .* faltante|faltante declarada/);

for (const page of ['sala3.html', 'sala5.html', 'assets/sala3.js',
  'assets/sala5.js']) {
  assert.ok(existsSync(new URL('../' + page, import.meta.url)), page);
}
for (const page of ['index.html', 'chat.html', 'sala2.html', 'sala3.html',
  'sala5.html']) {
  const html = readFileSync(new URL('../' + page, import.meta.url), 'utf8');
  assert.match(html, /sala3\.html/, `${page} liga Sala 3 no rodapé`);
  assert.match(html, /sala5\.html/, `${page} liga Sala 5 no rodapé`);
}

console.log('google36-sala-formacao-sala3 OK');
