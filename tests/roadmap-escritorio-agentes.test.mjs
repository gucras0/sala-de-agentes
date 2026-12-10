// Roadmap 10/12/2026: escritório de agentes (funcionários virtuais +
// gerente de IA) registrado pt/en/docs/diário e continua ABERTO —
// nada fingido como pronto antes de chave real no Android.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

const pt = read('README.md');
assert.ok(pt.includes('- [ ] **Escritório de agentes — funcionários virtuais com gerente de IA (Gustavo, 10/12/2026):**'), 'README pt sem item aberto do escritório');
for (const need of ['marketing, vendas, finanças e suporte', 'teto de gasto', 'anti-loop/eco', 'circuit breaker', 'kill switch', 'Minetest', 'chave real no Android'])
  assert.ok(pt.includes(need), 'README pt sem: ' + need);

const en = read('README.en.md');
assert.ok(en.includes('- [ ] **Agent office — virtual employees with an AI manager (Gustavo, 2026-12-10):**'), 'README en sem item aberto do escritório');
for (const need of ['marketing, sales, finance and support', 'spending cap', 'anti-loop/echo', 'circuit breaker', 'kill switch', 'Minetest', 'real key on Android'])
  assert.ok(en.includes(need), 'README en sem: ' + need);

const docs = read('docs/README.md');
assert.ok(docs.includes('- [ ] **Escritório de agentes'), 'docs/README sem item do escritório');

const diario = read('docs/diario-de-desenvolvimento.md');
assert.ok(diario.includes('## 10/12/2026 — Roadmap: escritório de agentes'), 'diário sem entrada do escritório');
assert.ok(diario.includes('nenhum código de terceiro foi visto nem copiado'), 'diário sem limite de cópia');

const changelog = read('CHANGELOG.md');
assert.ok(changelog.includes('## Roadmap: escritório de agentes'), 'CHANGELOG sem entrada do escritório');


// 5 etapas (FIM-ESCRITORIO): ordem, critérios e pendências salvos.
const doc = read('docs/escritorio-agentes-roadmap.md');
for (const need of [
  '1. Freios primeiro', 'teto de gasto', 'botão de parar tudo',
  '2. Programador + revisor, gerente só propondo',
  '3. Disjuntor, anti-eco e filtro',
  'chave nunca entra no texto que a IA lê',
  '4. Testador e tela de equipe pronta',
  '5. Vilarejo por último, como ilustração que se desliga',
  'Reprova na hora', 'gastou sem estimativa', 'vazou chave',
  'O que ainda falta colar', 'qualidade.js', 'avaliacao.js',
  'não foram abertas nem', 'FIM-ESCRITORIO',
]) assert.ok(doc.includes(need), 'docs/escritorio-agentes-roadmap.md sem: ' + need);
assert.ok(!doc.includes('- [x] **1.'), 'etapa 1 marcada feita sem prova');
for (const [name, text] of [['README pt', pt], ['docs/README', docs]])
  assert.ok(text.includes('docs/escritorio-agentes-roadmap.md'), name + ' sem link do roadmap em 5 etapas');
assert.ok(en.includes('docs/escritorio-agentes-roadmap.md'), 'README en sem link do roadmap em 5 etapas');
assert.ok(diario.includes('ordem em 5 etapas, critérios e o que falta'), 'diário sem entrada das 5 etapas');
assert.ok(changelog.includes('escritório de agentes em 5 etapas'), 'CHANGELOG sem entrada das 5 etapas');

console.log('roadmap-escritorio-agentes: ok');
