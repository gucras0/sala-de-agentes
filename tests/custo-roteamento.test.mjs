// Estimativa de custo em faixa (preço datado/desconhecido),
// roteamento com motivo e sobrescrita registrada, SW novo.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estimateTokenRange, estimateCost, classifyWithReason, routeDecision, runSchool } from '../assets/escola.js';

const range = estimateTokenRange('x'.repeat(400));
assert.deepEqual([range.min, range.approx, range.max], [80, 100, 134]);

const unknown = estimateCost({ prompt: 'x'.repeat(400), provider: 'nvidia', model: 'meta/llama-3.3-70b-instruct' });
assert.equal(unknown.price.known, false);
assert.equal(unknown.costRange, null, 'sem preço conhecido, custo é null — não inventado');
assert.ok(unknown.price.asOf, 'tabela datada');
assert.ok(unknown.tokens.total.max > unknown.tokens.total.min, 'tokens em faixa');

const known = estimateCost({ prompt: 'x'.repeat(400), provider: 'custom', model: 'm',
  prices: { m: { inputPer1M: 1, outputPer1M: 2, asOf: '2026-12-01' } } });
assert.equal(known.price.known, true);
assert.equal(known.price.asOf, '2026-12-01');
assert.ok(known.costRange.min < known.costRange.max);

const cls = classifyWithReason('Explique o que é uma fração');
assert.equal(cls.difficulty, 'simple');
assert.ok(cls.factors.length, 'motivo da classificação registrado');

const keys = { gemini: 'k1', claude: 'k2' };
const auto = routeDecision({ difficulty: 'simple', keys });
assert.ok(auto.reason.includes('cheap'));
assert.equal(auto.override, null);
const over = routeDecision({ difficulty: 'simple', keys,
  override: { provider: 'claude', reason: 'quero a Claude nesta' } });
assert.equal(over.candidates[0].provider, 'claude', 'sobrescrita vai pra frente');
assert.equal(over.override.by, 'pessoa');
assert.equal(over.override.reason, 'quero a Claude nesta');
assert.ok(over.override.from && over.override.to && over.override.at, 'de quem pra quem, quando');
assert.equal(over.override.applied, true);
const miss = routeDecision({ difficulty: 'simple', keys, override: { provider: 'xai', reason: 'sem chave' } });
assert.equal(miss.override.applied, false, 'sobrescrita sem candidata registrada como não aplicada');

const fetchOk = async () => ({ ok: true, status: 200,
  json: async () => ({ candidates: [{ content: { parts: [{ text: 'resposta longa o bastante para passar no guardrail da escola' }] } }] }) });
const res = await runSchool({onChamada:()=>{}, task: 'Explique frações', keys: { gemini: 'k' }, fetchImpl: fetchOk });
assert.ok(res.routing.reason && res.routing.factors !== undefined);
assert.ok(res.estimate.tokens.total.max > res.estimate.tokens.total.min);
assert.equal(res.estimate.price.known, false);

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
assert.match(sw, /Promise\.allSettled\(CORE\.map\(url=>c\.add\(url\)\)\)/, 'install allSettled por arquivo');
assert.doesNotMatch(sw, /\.addAll\(/, 'sem addAll tudo-ou-nada');
assert.match(sw, /manifest\.webmanifest/);
assert.match(sw, /assets\/i18n\/pt\.json/, 'pt no pré-cache crítico');
assert.doesNotMatch(sw, /LANGUAGES\.map/, '37 dicionários fora do pré-cache (cache ao usar)');
assert.match(sw, /3500/, 'fetch com teto antes do cache');

console.log('custo-roteamento ok');
