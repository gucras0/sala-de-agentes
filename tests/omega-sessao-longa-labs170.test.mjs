// labs170 — ideias do Omega (future-agi/omega, Apache-2.0) reimplementadas
// com código próprio: sessão longa durável, checkpoint, recuperação de
// queda sem repetir passo concluído, memória escopada, especialistas,
// vendor:modelo e orçamento compartilhado. Nenhum código do Omega copiado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ESPECIALISTAS, CATALOGO_PROVEDORES, analisarVendorModelo,
  criarMemoria, guardarMemoria, lembrarMemoria, apagarMemoria,
  criarSessao, checkpoint, concluirPasso, recuperarSessao,
  exportarSessao, armazenamentoMemoria,
} from '../assets/sessao-longa.js';
import { PROVEDORES } from '../assets/laboratorio.js';

test('vendor:modelo separa provedor e modelo, sem inventar', () => {
  assert.deepEqual(analisarVendorModelo('openrouter:qwen/qwen3-coder'),
    { provedor: 'openrouter', modelo: 'qwen/qwen3-coder' });
  assert.throws(() => analisarVendorModelo('sem-dois-pontos'), /vendor:modelo/);
  assert.ok(CATALOGO_PROVEDORES.length >= 15);
  assert.ok(CATALOGO_PROVEDORES.includes('openrouter'));
});

test('laboratório ganha rotas OpenAI-compatíveis nomeadas, CORS não provado', () => {
  for (const id of ['groq', 'deepseek', 'mistral', 'xai']) {
    assert.ok(PROVEDORES[id], id);
    assert.equal(PROVEDORES[id].tipo, 'openai');
    assert.match(PROVEDORES[id].url, /^https:\/\//);
  }
});

test('especialistas têm papel, fronteira e pronto; verificador separado', () => {
  assert.ok(ESPECIALISTAS.length >= 5);
  for (const e of ESPECIALISTAS) {
    assert.ok(e.nome && e.papel && e.fronteira && e.pronto, e.nome);
  }
  assert.ok(ESPECIALISTAS.some(e => e.papel === 'verificadora'));
});

test('memória escopada: dono não lê memória de outro; apagar deixa recibo', () => {
  const m = criarMemoria();
  guardarMemoria(m, { escopo: 'sala', dono: 'gustavo', texto: 'prefere pt-BR simples', tags: ['lingua'] });
  guardarMemoria(m, { escopo: 'sala', dono: 'outra-pessoa', texto: 'segredo de outra pessoa', tags: [] });
  const achou = lembrarMemoria(m, { escopo: 'sala', dono: 'gustavo', busca: 'pt-BR' });
  assert.equal(achou.length, 1);
  assert.match(achou[0].texto, /pt-BR/);
  const recibo = apagarMemoria(m, { escopo: 'sala', dono: 'gustavo' });
  assert.ok(recibo.reciboId);
  assert.equal(lembrarMemoria(m, { escopo: 'sala', dono: 'gustavo', busca: 'pt-BR' }).length, 0);
});

test('sessão longa: checkpoint persiste e queda recupera sem repetir concluído', () => {
  const store = armazenamentoMemoria();
  const s = criarSessao({
    objetivo: 'revisar PR longo', tetoFichinhas: 10,
    passos: [
      { id: 'ler', especialista: 'pesquisadora', custo: 2 },
      { id: 'revisar', especialista: 'revisora', custo: 3, dependeDe: ['ler'] },
      { id: 'verificar', especialista: 'verificadora', custo: 1, dependeDe: ['revisar'] },
    ],
  });
  concluirPasso(s, 'ler', 'fatos lidos');
  checkpoint(s, store);
  // simula queda: passo em andamento marcado, processo morre, recupera do store
  s.passos[1].estado = 'trabalhando';
  checkpoint(s, store);
  const r = recuperarSessao(store, s.id);
  assert.equal(r.passos[0].estado, 'concluido');
  assert.equal(r.passos[0].resultado, 'fatos lidos');
  assert.equal(r.passos[1].estado, 'na-fila');
  assert.equal(r.recuperada, true);
  assert.match(r.aviso, /sem repetir/);
  // concluir de novo o mesmo passo não duplica gasto
  const gasto = r.gasto;
  concluirPasso(r, 'ler', 'de novo');
  assert.equal(r.gasto, gasto);
});

test('orçamento compartilhado estoura = pausa nomeada, sem retry', () => {
  const s = criarSessao({ objetivo: 'x', tetoFichinhas: 3,
    passos: [{ id: 'a', especialista: 'revisora', custo: 5 }] });
  assert.throws(() => concluirPasso(s, 'a', 'ok'), /teto/);
  assert.equal(s.estado, 'pausado-teto');
  assert.equal(s.retry, false);
});

test('exportar sessão nunca leva chave e sanitiza segredo colado', () => {
  const falsa = 'sk-or-' + 'v1-' + '1234567890abcdef';
  const s = criarSessao({ objetivo: 'usar ' + falsa, tetoFichinhas: 1,
    passos: [{ id: 'a', especialista: 'revisora', custo: 0 }] });
  const txt = exportarSessao(s);
  assert.ok(!txt.includes(falsa));
  assert.match(txt, /segredo removido/);
});

test('páginas ligam sessão longa, crédito Omega Apache-2.0, versão única', () => {
  const lab = readFileSync(new URL('../laboratorio.html', import.meta.url), 'utf8');
  const swarm = readFileSync(new URL('../swarm.html', import.meta.url), 'utf8');
  const credits = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(lab, /Sessão longa/);
  assert.match(lab, /future-agi\/omega/);
  assert.match(swarm, /sessão longa/i);
  assert.match(credits, /future-agi\/omega \(Apache-2\.0\)/);
  assert.match(sw, /sessao-longa\.js/);
  const v = sw.match(/const VERSION='(labs\d+)'/)[1];
  assert.ok(lab.includes('?v=' + v), 'laboratorio na versão ' + v);
});
