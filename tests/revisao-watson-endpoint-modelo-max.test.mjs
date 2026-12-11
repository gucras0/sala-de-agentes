// Revisão: endpoint do Watson, fallback de modelo e teto de tokens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { callProvider, runSchool } from '../assets/escola.js';

const okJson = (body) => ({ ok: true, status: 200, json: async () => body });

test('watson: endpoint/região da pessoa vence o padrão us-south', async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    if (url.includes('iam.cloud.ibm.com')) return okJson({ access_token: 'tok2', expires_in: 3600 });
    return okJson({ choices: [{ message: { content: 'resposta eu-de' } }] });
  };
  const out = await callProvider({onChamada:()=>{}, provider: 'watson', apiKey: 'chave-watson-eu', projectId: 'proj',
    endpoint: 'https://eu-de.ml.cloud.ibm.com/', prompt: 'oi', fetchImpl });
  assert.equal(out, 'resposta eu-de');
  assert.ok(urls[1].startsWith('https://eu-de.ml.cloud.ibm.com/ml/v1/text/chat'), urls[1]);
});

test('modelo: sem model, cai no nível da própria empresa (nunca undefined)', async () => {
  let body;
  const fetchImpl = async (url, opts) => { body = JSON.parse(opts.body);
    return okJson({ choices: [{ message: { content: 'resposta longa o bastante pra passar' } }] }); };
  await callProvider({onChamada:()=>{}, provider: 'groq', apiKey: 'gsk_x', prompt: 'oi', fetchImpl });
  assert.equal(body.model, 'llama-3.3-70b-versatile');
});

test('modelo do professor de outra empresa não vaza na fila', async () => {
  const seen = [];
  const fetchImpl = async (url, opts) => { seen.push([url, JSON.parse(opts.body).model]);
    return okJson({ choices: [{ message: { content: 'resposta longa o bastante pra passar no guardrail' } }] }); };
  const r = await runSchool({onChamada:()=>{}, task: 'Explique frações com um exemplo completo e detalhado',
    difficulty: 'hard', keys: { groq: 'gsk_x' },
    params: { provider: 'claude', model: 'claude-opus-4-5' }, fetchImpl });
  assert.ok(r.answer);
  assert.ok(seen.length && seen.every(([, m]) => m !== 'claude-opus-4-5'), JSON.stringify(seen));
});

test('max: Gemini corta em 65536; empresa sem teto próprio, 32768', async () => {
  let gBody;
  await callProvider({onChamada:()=>{}, provider: 'gemini', apiKey: 'AIza_x', prompt: 'oi', maxTokens: 999999,
    fetchImpl: async (url, opts) => { gBody = JSON.parse(opts.body);
      return okJson({ candidates: [{ content: { parts: [{ text: 'oi' }] } }] }); } });
  assert.equal(gBody.generationConfig.maxOutputTokens, 65536);
  let oBody;
  await callProvider({onChamada:()=>{}, provider: 'groq', apiKey: 'gsk_x', prompt: 'oi', maxTokens: 999999,
    fetchImpl: async (url, opts) => { oBody = JSON.parse(opts.body);
      return okJson({ choices: [{ message: { content: 'oi' } }] }); } });
  assert.equal(oBody.max_tokens, 32768);
});
