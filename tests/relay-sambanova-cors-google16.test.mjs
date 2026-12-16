// Google 16: relay expoe Retry-After/x-ratelimit e repassa
// status/headers do upstream inclusive em 429.
import assert from 'node:assert/strict';
import { handleSambaNovaRelay } from '../relay/sambanova-worker.mjs';

const req = (method = 'POST') => new Request(
  'https://sala-sambanova-relay.guca0.workers.dev/v1/chat/completions',
  { method, headers: { Origin: 'https://gucras0.github.io',
      Authorization: 'Bearer chave-teste',
      'Content-Type': 'application/json' },
    body: method === 'POST' ? JSON.stringify({
      model: 'gpt-oss-120b',
      messages: [{ role: 'user', content: 'oi' }] }) : undefined });

const pre = await handleSambaNovaRelay(req('OPTIONS'),
  async () => { throw new Error('preflight nao chama upstream'); });
assert.equal(pre.status, 204);
assert.match(pre.headers.get('Access-Control-Expose-Headers') || '',
  /Retry-After/);
assert.equal(pre.headers.get('Vary'), 'Origin');

const upstream429 = async () => new Response(
  JSON.stringify({ error: { message: 'rate limited' } }),
  { status: 429, headers: { 'Content-Type': 'application/json',
      'Retry-After': '17',
      'x-ratelimit-remaining-requests': '0' } });
const res = await handleSambaNovaRelay(req(), upstream429);
assert.equal(res.status, 429, 'status upstream preservado');
assert.equal(res.headers.get('Retry-After'), '17');
assert.equal(res.headers.get('x-ratelimit-remaining-requests'), '0');
assert.match(res.headers.get('Access-Control-Expose-Headers') || '',
  /x-ratelimit-remaining-requests/);
console.log('relay cors google16 ok');
