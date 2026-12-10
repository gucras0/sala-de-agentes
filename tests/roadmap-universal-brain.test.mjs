// Roadmap 10/12/2026: Universal Brain Model da Meta como pesquisa
// opcional desligada — licença partida e privacidade registradas,
// item ABERTO, nada fingido como implementado.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const pt = read('README.md'), en = read('README.en.md'), docs = read('docs/README.md');
for (const [name, text] of [['README pt', pt], ['docs/README', docs]])
  assert.ok(text.includes('- [ ] **Universal Brain Model da Meta'), name + ' sem item aberto');
assert.ok(en.includes('- [ ] **Meta Universal Brain Model'), 'README en sem item aberto');
for (const need of ['EEG', 'fMRI', 'CC BY-NC 4.0', 'código MIT', 'não é API de chat', 'consentimento', 'docs/universal-brain-roadmap.md'])
  assert.ok(pt.includes(need), 'README pt sem: ' + need);
const doc = read('docs/universal-brain-roadmap.md');
for (const need of ['facebookresearch/universal-brain', '113 mil horas', 'Código: MIT. Pesos: CC BY-NC 4.0', 'nada disso existe ainda', 'consentimento explícito', 'ler pensamento', 'Reprova na hora', 'EN summary'])
  assert.ok(doc.includes(need), 'doc sem: ' + need);
assert.ok(!doc.includes('- [x]'), 'doc marca etapa feita sem prova');
const diario = read('docs/diario-de-desenvolvimento.md');
assert.ok(diario.includes('Universal Brain Model da Meta, pesquisa opcional'), 'diário sem entrada');
assert.ok(diario.includes('nenhum peso/código de terceiro baixado ou copiado'), 'diário sem limite de cópia');
assert.ok(read('CHANGELOG.md').includes('Universal Brain Model da Meta — pesquisa opcional'), 'CHANGELOG sem entrada');
console.log('roadmap-universal-brain: ok');
