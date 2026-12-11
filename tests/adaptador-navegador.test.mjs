// Adaptador de API no navegador + CSP : paridade com o Tradutor.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { callProvider, textFromContent } from '../assets/escola.js';

assert.equal(textFromContent([{ type: 'text', text: 'a' }, 'b']), 'ab');
// content em lista vira texto
assert.equal(await callProvider({onChamada:()=>{}, provider: 'groq', apiKey: 'k', model: 'm', prompt: 'oi',
  fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content: [{ type: 'text', text: 'olá' }] } }] }) }) }), 'olá');
// Gemini/Claude sem rede: mensagem CORS acionável, não "Failed to fetch" cru
await assert.rejects(() => callProvider({onChamada:()=>{}, provider: 'gemini', apiKey: 'k', model: 'm', prompt: 'oi',
  fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }), /não respondeu do navegador \(conexão ou bloqueio CORS\)/);
await assert.rejects(() => callProvider({onChamada:()=>{}, provider: 'claude', apiKey: 'k', model: 'm', prompt: 'oi',
  fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }), /bloqueio CORS/);
// LAN http: conteúdo misto dito na mensagem
await assert.rejects(() => callProvider({onChamada:()=>{}, provider: 'ollama', apiKey: '', model: 'm', endpoint: 'http://192.168.0.9:11434/v1/chat/completions', prompt: 'oi',
  fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }), /mesmo Wi-Fi/);
// teto por empresa: parâmetro gigante não vira 400 no Claude
let body;
await callProvider({onChamada:()=>{}, provider: 'claude', apiKey: 'k', model: 'm', prompt: 'oi', maxTokens: 200000,
  fetchImpl: async (u, o) => { body = JSON.parse(o.body); return { ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: 'ok' }] }) }; } });
assert.equal(body.max_tokens, 8192);
// modelo de raciocínio: sem temperature, max_completion_tokens
await callProvider({onChamada:()=>{}, provider: 'chatgpt', apiKey: 'k', model: 'gpt-5-mini', prompt: 'oi', maxTokens: 100,
  fetchImpl: async (u, o) => { body = JSON.parse(o.body); return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'ok' } }] }) }; } });
assert.equal(body.temperature, undefined);
assert.equal(body.max_completion_tokens, 100);
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const need of ["'wasm-unsafe-eval'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"])
  assert.ok(index.includes(need), 'CSP sem ' + need);
console.log('adaptador-navegador: ok');
