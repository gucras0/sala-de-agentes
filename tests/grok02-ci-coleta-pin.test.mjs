// Grok-02: ci-local da Sala coleta TODAS as falhas da suíte (não aborta
// na primeira), usa maxBuffer grande e o workflow declara permissions
// mínimas + actions pinadas por SHA completo.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const ci = readFileSync(new URL('../ci-local.mjs', import.meta.url), 'utf8');
assert.match(ci, /maxBuffer: 64 \* 1024 \* 1024/, 'suíte sem maxBuffer 64MB');
assert.match(ci, /const falhas = \[\]/, 'suíte não coleta falhas');
assert.match(ci, /arquivo\(s\) falharam/, 'suíte não lista todas as falhas');
const wf = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
assert.match(wf, /permissions:\s*\n\s+contents: read/, 'workflow sem permissions contents: read');
assert.match(wf, /actions\/checkout@[0-9a-f]{40}/, 'checkout sem pin SHA');
assert.match(wf, /actions\/setup-node@[0-9a-f]{40}/, 'setup-node sem pin SHA');
assert.match(wf, /node ci-local\.mjs/, 'workflow não roda ci-local');
console.log('grok02-ci-coleta-pin ok');
