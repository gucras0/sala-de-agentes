// Gemini dez/2026: chave nova AQ. detectada, tiers novos.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { PROVIDERS, detectProvider, stripProviderHint, route } from '../assets/escola.js';

// AQ. = chave de autorização do AI Studio (desde 28/05/2026);
// AIza = chave antiga, continua valendo. Detecção local, sem sondar.
assert.equal(detectProvider('AQ.' + 'Ab8RN6IxkvazkDr16g5K'.repeat(2)), 'gemini');
assert.equal(detectProvider('AIza' + 'x'.repeat(35)), 'gemini');
assert.equal(detectProvider('AQ.curta'), null, 'AQ. curta demais não chuta empresa');
assert.equal(detectProvider('gemini:qualquercoisa'), 'gemini', 'prefixo força a empresa');
assert.deepEqual(stripProviderHint('gemini:AQ.' + 'x'.repeat(30)),
  { provider: 'gemini', key: 'AQ.' + 'x'.repeat(30) }, 'hint sai, chave fica inteira');

// 01/12/2026: 2.5-flash -> 3.5-flash-lite e 2.5-pro -> 3.8-flash
// (roteados e cobrados pelo modelo novo); 2.5-flash-lite segue vivo
// e continua sendo a sala barata.
assert.deepEqual(PROVIDERS.gemini.tiers, {
  cheap: 'gemini-2.5-flash-lite', mid: 'gemini-3.5-flash-lite', strong: 'gemini-3.8-flash' });
assert.equal(route({ difficulty: 'hard', keys: { gemini: 'k' } })[0].model, 'gemini-3.8-flash');
assert.equal(route({ difficulty: 'medium', keys: { gemini: 'k' } })[0].model, 'gemini-3.5-flash-lite');
const escola = readFileSync(new URL('../assets/escola.js', import.meta.url), 'utf8');
assert.ok(escola.includes("'x-goog-api-key':apiKey"),
  'chave AQ. vai no cabeçalho x-goog-api-key, nunca Bearer nem na URL');
console.log('revisao-gemini-aq-modelos OK');
