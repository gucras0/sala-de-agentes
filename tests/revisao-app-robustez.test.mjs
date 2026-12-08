// Revisão do app.js da Sala (labs35): versão única, books, scroll
// na abertura, JSON corrompido, Watson ao trocar idioma, revoke
// imediato e clipboard sem rede — nada disso pode regredir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const app = read('assets/app.js');
const idx = read('index.html');

test('versão única labs35 em index e imports; books aceita PDF/CBZ/legenda', () => {
  const versions = new Set([...(idx + app).matchAll(/\?v=(labs\d+)/g)].map(m => m[1]));
  assert.deepEqual([...versions], ['labs35']);
  for (const ext of ['.pdf', '.cbz', '.zip', '.srt', '.vtt', '.ass'])
    assert.ok(idx.includes(ext), ext);
});

test('applyDict não rola a página: scroll só na navegação do passo', () => {
  assert.ok(app.includes('showStep(guideStep,false)'));
  assert.ok(app.includes("if(focus)$('#guide')?.scrollIntoView"));
  assert.ok(!/^\s*\$\('#guide'\)\?\.scrollIntoView/m.test(app), 'sem scroll incondicional');
});

test('sala-attempts corrompido não derruba boletim nem caderno', () => {
  assert.ok(!app.includes("JSON.parse(localStorage.getItem('sala-attempts')"));
  assert.ok(app.includes("storedList('sala-attempts')"));
  assert.match(app, /function storedList\(key\)\{try\{/);
});

test('trocar idioma restaura o campo Project/Account ID com o valor', () => {
  assert.ok(app.includes('projectField(id)'));
  assert.match(app, /for\(const id of Object\.keys\(keys\)\)[\s\S]{0,120}projectField\(id\)/);
  assert.ok(app.includes('e.value=projectId'));
});

test('download não revoga a URL na hora (Safari/mobile)', () => {
  assert.ok(!app.includes('a.click();URL.revokeObjectURL'));
  assert.match(app, /function downloadBlob[\s\S]{0,300}setTimeout\(\(\)=>URL\.revokeObjectURL\(a\.href\),4000\)/);
  assert.ok(app.includes("downloadBlob('caderno-sala-de-agentes.md'"));
  assert.ok(app.includes("downloadBlob('escola-partida-sessao.json'"));
});

test('copiar tem try/catch com caminho antigo, sem quebrar o clique', () => {
  assert.ok(!app.includes('await navigator.clipboard.writeText(lastAnswer'));
  assert.match(app, /async function copyText[\s\S]{0,200}catch\{\}/);
  assert.ok(app.includes("document.execCommand('copy')"));
  assert.ok(app.includes('await copyText(lastAnswer'));
  assert.ok(app.includes('await copyText(lastPrompt'));
});
