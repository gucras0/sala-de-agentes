// Auditoria Frankenstein (labs101): sem piadinha escondida nem afirmação falsa.
// Varre produto (html/js da raiz e assets) por unicode oculto, rickroll,
// ISO 7000 inventado e frases que fingem teste não feito.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const files = ['index.html', 'chat.html', 'README.md', 'README.en.md', 'LICENSE',
  ...readdirSync('assets').filter(f => f.endsWith('.js')).map(f => 'assets/' + f)];
const text = Object.fromEntries(files.map(f => [f, readFileSync(f, 'utf8')]));

test('licença única AGPL no site e nos README pt/en', () => {
  assert.match(text['LICENSE'], /GNU AFFERO GENERAL PUBLIC LICENSE/);
  assert.match(text['chat.html'], /AGPL-3\.0/);
  for (const f of ['README.md', 'README.en.md']) {
    assert.match(text[f], /AGPL-3\.0-or-later/, f);
    // MIT só pode aparecer citando a licença do código de terceiro no
    // item de roadmap Universal Brain (pesos CC BY-NC fora do produto);
    // fora dessa linha, licença do produto é só AGPL.
    const semUniversalBrain = text[f].split('\n').filter(l => !l.includes('Universal Brain')).join('\n');
    assert.doesNotMatch(semUniversalBrain, /\bMIT\b/, f);
    assert.match(text[f], /labs101/, f);
  }
});

test('sem unicode oculto, rickroll ou ISO 7000 no produto', () => {
  const hidden = /[\u200b\u200d\u2060\ufeff\u202a-\u202e\u2066-\u2069\u{e0000}-\u{e007f}]/u;
  for (const [f, t] of Object.entries(text)) {
    assert.doesNotMatch(t, hidden, f);
    assert.doesNotMatch(t, /rickroll|dQw4w9WgXcQ|ISO\s*7000/i, f);
  }
});

test('demo não finge teste de Android nem evolução sozinha', () => {
  assert.doesNotMatch(text['assets/chat.js'], /testei no Android/);
  assert.doesNotMatch(text['chat.html'], /evolui sozinho/);
  assert.match(text['assets/chat.js'], /CHAT_VERSION='labs101'/);
});
