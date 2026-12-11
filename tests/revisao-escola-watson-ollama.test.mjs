// Revisão externa do escola.js: Watson, Ollama, HARD/SIMPLE, glossário.
import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, classifyWithReason, route, routeDecision, callProvider, memoryPrompt, parseLearned } from '../assets/escola.js';

test('watson: IAM usa o fetch injetado, sem ReferenceError', async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    if (url.includes('iam.cloud.ibm.com'))
      return { ok: true, status: 200, json: async () => ({ access_token: 'tok', expires_in: 3600 }) };
    return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'resposta watson' } }] }) };
  };
  const out = await callProvider({onChamada:()=>{}, provider: 'watson', apiKey: 'chave-teste-watson', model: 'ibm/granite-3-3-8b-instruct', projectId: 'proj', prompt: 'oi', fetchImpl });
  assert.equal(out, 'resposta watson');
  assert.ok(urls[0].includes('iam.cloud.ibm.com'));
  assert.ok(urls[1].includes('ml.cloud.ibm.com'));
});

test('ollama: endpoint sozinho (sem keys) entra na rota; sem nada, não', () => {
  assert.equal(route({ keys: {} }).some(c => c.provider === 'ollama'), false);
  assert.equal(route({ keys: {}, endpoints: { ollama: 'http://localhost:11434/v1/chat/completions' } })
    .some(c => c.provider === 'ollama'), true);
  assert.equal(route({ keys: { ollama: '' } }).some(c => c.provider === 'ollama'), true);
});

test('HARD: imigração não é migração; tema difícil não ganha desconto SIMPLE', () => {
  assert.equal(classify('Explique o que é imigração'), 'simple');
  assert.notEqual(classify('Explique a arquitetura distribuída'), 'simple');
  assert.ok(classifyWithReason('Explique a arquitetura distribuída').factors.includes('tema difícil'));
  assert.ok(!classifyWithReason('Explique a arquitetura distribuída').factors.includes('pedido simples e curto'));
});

test('glossário: termo curto só como palavra inteira', () => {
  const mem = { examples: [], glossary: [{ term: 'ia', meaning: 'inteligência artificial' }, { term: 'api', meaning: 'interface' }] };
  assert.equal(memoryPrompt(mem, 'a família viajou de avião'), '');
  assert.ok(memoryPrompt(mem, 'o que é ia?').includes('inteligência artificial'));
  assert.ok(memoryPrompt(mem, 'use a api nova').includes('interface'));
});

test('parseLearned: nota e fórmula fora, termo de verdade dentro', () => {
  const g = parseLearned('- Wild Die = Dado Selvagem\nNota final = 8/10\nx2 = quadrado\nTermo Solto = significado válido\numa frase bem longa demais aqui = explicação qualquer');
  assert.deepEqual(g, [
    { term: 'Wild Die', meaning: 'Dado Selvagem' },
    { term: 'Termo Solto', meaning: 'significado válido' },
  ]);
});

test('override com modelo digitado aplica no candidato da empresa', () => {
  const d = routeDecision({ difficulty: 'simple', keys: { gemini: 'AIza-teste' }, override: { provider: 'gemini', model: 'modelo-da-pessoa', reason: 'teste' } });
  assert.equal(d.candidates[0].model, 'modelo-da-pessoa');
  assert.equal(d.override.applied, true);
});

test('deepseek-reasoner sem temperature, com max_tokens', async () => {
  let body;
  const fetchImpl = async (url, opts) => { body = JSON.parse(opts.body);
    return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'ok' } }] }) }; };
  await callProvider({onChamada:()=>{}, provider: 'deepseek', apiKey: 'sk-teste', model: 'deepseek-reasoner', prompt: 'oi', maxTokens: 100, fetchImpl });
  assert.equal('temperature' in body, false);
  assert.equal(body.max_tokens, 100);
});
