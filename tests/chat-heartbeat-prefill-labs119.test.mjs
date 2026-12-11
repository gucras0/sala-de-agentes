import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Worker não é importável em Node (self/postMessage): régua é o
// fonte + comportamento do cliente já testado em labs117/118.
// Heartbeat de prefill: sinal visível ANTES do primeiro delta,
// senão prompt curto na primeira compilação de shader continua
// caixa-preta (auditoria 11/12/2026).
const worker = readFileSync(new URL('../assets/madame-local-worker.js', import.meta.url), 'utf8');
assert.match(worker, /fase: 'preparando'/, 'emite preparando antes de criar o fluxo');
assert.match(worker, /setInterval/, 'heartbeat durante o prefill');
assert.match(worker, /fase: 'prefill'/, 'heartbeat rotulado prefill');
assert.match(worker, /clearInterval\(heartbeat\)/, 'heartbeat para no primeiro token/fim');
assert.match(worker, /primeiroTokenMs/, 'primeiro token medido');
assert.match(worker, /stream: true/);
assert.match(worker, /Math\.min\(400/);
console.log('chat-heartbeat-prefill-labs119 ok');
