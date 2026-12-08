// Revisão externa : quota do localStorage não derruba clique,
// idioma aplica só a última escolha e listeners moram no init().
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');

test('todo guardar passa pelo saveLocal com rede (quota)', () => {
  const direct = [...app.matchAll(/localStorage\.setItem\(/g)];
  assert.equal(direct.length, 1, 'só dentro do saveLocal');
  assert.match(app, /function saveLocal\(key,value\)\{try\{localStorage\.setItem/);
  for (const k of ['sala-attempts', 'sala-library', 'sala-stats', 'sala-memory', 'sala-exams', 'sala-lang'])
    assert.ok(app.includes(`saveLocal('${k}'`), k);
});

test('setLang: última escolha vence, fetch com teto, tela não espera', () => {
  assert.match(app, /let langToken=0/);
  assert.match(app, /if\(mine!==langToken\)return/);
  assert.match(app, /setTimeout\(\(\)=>ctl\.abort\(\),1500\)/);
  assert.match(app, /async function init\(\)/);
  assert.match(app, /void setLang\(/, 'tela responde antes do dicionário');
});

test('freeSearch e teacherParamsFile registrados dentro do init', () => {
  const initAt = app.indexOf('async function init()');
  const initCall = app.lastIndexOf('\ninit();');
  for (const id of ['#freeSearch', '#teacherParamsFile']) {
    const at = app.indexOf(id);
    assert.ok(at > initAt && at < initCall, id + ' dentro do init');
  }
});
