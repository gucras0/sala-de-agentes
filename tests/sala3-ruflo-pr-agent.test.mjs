// Sala 3: laboratório Ruflo × madames × futuro PR Agent.
// Página de plano/cápsula: sem API, sem chave, sem instalação e
// sem copiar código do Ruflo antes de auditoria/licença/teste.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  limparTarefaSala3, montarPlanoSala3, textoCapsulaSala3,
} from '../assets/sala3.js';

const plano = montarPlanoSala3({
  tarefa: 'auditar ticket sem vazar sk-1234567890abcdef',
  teto: 4, rodadas: 2, autonomia: 'branch-pr',
});
assert.equal(plano.hospedagem, 'computador-da-pessoa');
assert.equal(plano.execucaoNestaPagina, 'somente-plano-sem-api-sem-instalacao');
assert.equal(plano.gastaChamadas, 0);
assert.equal(plano.decide, 'Gustavo');
assert.equal(plano.mergeRuflo.codigoCopiado, false);
assert.deepEqual(plano.fases.map(f => f.id), ['plan', 'aprovacao', 'build', 'prova']);
assert.equal(plano.posicoes.length, 7);
assert.equal(plano.coordenacao.topologia, 'hierarquica');
assert.equal(plano.coordenacao.checkpointAposCadaPosicao, true);
assert.ok(!plano.tarefa.includes('sk-1234567890abcdef'));
assert.match(plano.tarefa, /\[chave removida\]/);
assert.equal(limparTarefaSala3('  uma   tarefa  '), 'uma tarefa');

const capsula = textoCapsulaSala3(plano);
assert.match(capsula, /^SALA3-RUFLO-PR-AGENT/);
assert.match(capsula, /computador da pessoa/);
assert.match(capsula, /chaves fora do sandbox/);
assert.match(capsula, /licença no commit exato/);
assert.ok(capsula.endsWith('pagina'));

const root = new URL('../', import.meta.url);
const sala3 = readFileSync(new URL('sala3.html', root), 'utf8');
assert.match(sala3, /Sala 3 — Ruflo/);
assert.match(sala3, /connect-src 'none'/);
assert.match(sala3, /assets\/sala3\.js/);
assert.match(sala3, /href="chat\.html"/);
assert.match(sala3, /href="sala2\.html"/);
assert.match(sala3, /github\.com\/ruvnet\/ruflo/);

for (const arquivo of ['index.html', 'chat.html', 'sala2.html']) {
  const html = readFileSync(new URL(arquivo, root), 'utf8');
  assert.match(html, /href="sala3\.html"/, `${arquivo} sem link da Sala 3 no rodapé`);
}
const licencas = readFileSync(new URL('licencas-js.html', root), 'utf8');
assert.match(licencas, /assets\/sala3\.js/);
const sw = readFileSync(new URL('sw.js', root), 'utf8');
assert.match(sw, /'sala3\.html'/);
assert.match(sw, /'assets\/sala3\.js'/);

console.log('ok sala3-ruflo-pr-agent');
