// Integração pelos documentos oficiais (15/12/2026), mock sem rede:
// OpenAI: max_tokens depreciado -> max_completion_tokens.
// NVIDIA Nemotron Super: reasoning ligado conta no max_tokens;
//   max_tokens pequeno deixa content vazio -> piso 8192.
// Google: v1beta generateContent + x-goog-api-key; Gemini 3 sem
//   temperature (knob clássico em depreciação).
import assert from 'node:assert/strict';
import { callProvider } from '../assets/escola.js';
async function capturar(args, corpoResposta) {
  let pedido = null;
  const texto = await callProvider({ ...args, onChamada: async () => ({}), fetchImpl: async (url, opts) => {
    pedido = { url, headers: opts.headers, body: JSON.parse(opts.body) };
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => corpoResposta };
  }});
  return { pedido, texto };
}
const okChat = { choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] };
let r = await capturar({ provider: 'chatgpt', apiKey: 'sk-falsa', model: 'gpt-4.1-mini', prompt: 'oi', maxTokens: 2000 }, okChat);
assert.equal(r.pedido.url, 'https://api.openai.com/v1/chat/completions');
assert.equal(r.pedido.body.max_completion_tokens, 2000);
assert.ok(!('max_tokens' in r.pedido.body), 'OpenAI sem max_tokens depreciado');
r = await capturar({ provider: 'nvidia', apiKey: 'nvapi-falsa', model: 'nvidia/nemotron-3.5-super-vl-120b-a12b', prompt: 'oi', maxTokens: 2000 }, okChat);
assert.equal(r.pedido.url, 'https://integrate.api.nvidia.com/v1/chat/completions');
assert.equal(r.pedido.body.model, 'nvidia/nemotron-3.5-super-vl-120b-a12b');
assert.equal(r.pedido.body.max_tokens, 8192, 'piso pro reasoning não comer a resposta');
r = await capturar({ provider: 'gemini', apiKey: 'AIza-falsa', model: 'gemini-3.5-flash-lite', prompt: 'oi', maxTokens: 2000 },
  { candidates: [{ content: { parts: [{ text: 'ok' }] }, finishReason: 'STOP' }] });
assert.match(r.pedido.url, /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.5-flash-lite:generateContent/);
assert.equal(r.pedido.headers['x-goog-api-key'], 'AIza-falsa');
assert.ok(!r.pedido.url.includes('AIza'), 'chave fora da URL');
assert.ok(!('temperature' in r.pedido.body.generationConfig), 'Gemini 3 sem temperature');
assert.equal(r.pedido.body.generationConfig.maxOutputTokens, 4000, 'piso pra cápsula completa, sem monossílabo');
console.log('chat-integracao-docs-labs147 ok');
