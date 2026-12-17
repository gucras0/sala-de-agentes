import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  montarPlanoChamadaSala5,
  textoCapsulaSala5,
} from '../assets/sala5.js';

const root = new URL('../', import.meta.url);
const ler = p => readFileSync(new URL(p, root), 'utf8');

// Ensaio não gasta e não chama API.
const ensaio = montarPlanoChamadaSala5({ tarefa: 'auditar ticket', modo: 'ensaio' });
assert.equal(ensaio.chamadasEstimadas, 0);
assert.equal(ensaio.gastaChamadasNestaPagina, 0);
assert.equal(ensaio.execucaoNestaPagina, 'somente-conferencia-sem-api-sem-chave');

// Swarm completo precisa de teto para as sete posições.
const curto = montarPlanoChamadaSala5({ modo: 'swarm', teto: 4, rodadas: 1 });
assert.equal(curto.posicoes.length, 7);
assert.equal(curto.chamadasEstimadas, 4);
assert.ok(curto.avisos.some(a => /teto.*7|sete/i.test(a)));
const inteiro = montarPlanoChamadaSala5({ modo: 'swarm', teto: 13, rodadas: 1 });
assert.equal(inteiro.chamadasEstimadas, 7);

// Uma agente e revisão cruzada contam certo, sempre presos ao teto.
assert.equal(montarPlanoChamadaSala5({ modo: 'uma', teto: 9, rodadas: 2 }).chamadasEstimadas, 2);
assert.equal(montarPlanoChamadaSala5({ modo: 'cruzada', teto: 5, rodadas: 2 }).chamadasEstimadas, 5);

// Restrito/só-local nunca vira rota de nuvem.
const restrito = montarPlanoChamadaSala5({ modo: 'swarm', rota: 'gratis', restrito: true });
assert.equal(restrito.rotaEfetiva, 'local-ou-ensaio');
assert.ok(restrito.avisos.some(a => /restrito/i.test(a)));

// Cache só reaproveita com mesma tarefa/versão; nunca finge resposta nova.
const cache = montarPlanoChamadaSala5({ cache: 'mesma-tarefa' });
assert.match(cache.cache.regra, /mesma tarefa/i);
assert.equal(cache.cache.fingeRespostaNova, false);

// Chave colada na tarefa é removida da cápsula.
const capsula = textoCapsulaSala5(montarPlanoChamadaSala5({
  tarefa: 'testar com sk-1234567890abcdefghij',
  modo: 'cruzada', rota: 'gratis', teto: 6, substituta: true,
}));
assert.doesNotMatch(capsula, /sk-1234567890/);
assert.match(capsula, /SALA5-CHAMADA-AGENTES/);
assert.match(capsula, /Parar tudo/);
assert.match(capsula, /429\/402/);
assert.match(capsula, /\npagina$/);

const sala5 = ler('sala5.html');
assert.match(sala5, /Sala 5 — chamada/);
assert.match(sala5, /connect-src 'none'/);
assert.match(sala5, /assets\/sala5\.js/);
for (const arquivo of ['index.html', 'chat.html', 'sala2.html', 'sala3.html', 'sala5.html']) {
  assert.match(ler(arquivo), /href="sala5\.html"/, `${arquivo} sem link da Sala 5 no rodapé`);
}
assert.match(ler('licencas-js.html'), /assets\/sala5\.js/);
const sw = ler('sw.js');
assert.match(sw, /'sala5\.html'/);
assert.match(sw, /'assets\/sala5\.js'/);

console.log('ok sala5-chamada-opcoes');
