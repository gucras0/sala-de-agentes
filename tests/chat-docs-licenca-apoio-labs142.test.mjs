// labs142: ponto cego docs — LICENSE/autor/analytics/tiers.
// NOTICE estava velho (catálogo de 3 modelos, "Llama fora" com o
// catálogo em 66 incl. Llama), sem autor seguro declarado, apoio
// (Patreon) sem dizer que não compra vantagem/tier, e contador de
// visitas sem divulgação no README. Sem nome completo em lugar
// nenhum: autor é o projeto/banda, já público.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const notice = readFileSync('NOTICE.md', 'utf8');
const readme = readFileSync('README.md', 'utf8');
const readmeEn = readFileSync('README.en.md', 'utf8');
const license = readFileSync('LICENSE', 'utf8');

assert.ok(license.includes('GNU AFFERO GENERAL PUBLIC LICENSE'), 'LICENSE é o texto AGPL');
assert.ok(notice.includes("© 2026 Rubik's Cube Human Rights"), 'autor seguro declarado, sem nome completo');
assert.ok(notice.includes('AGPL-3.0-or-later'), 'NOTICE alinhado ao README (or-later)');
assert.ok(notice.includes('66 modelos'), 'NOTICE com o catálogo atual de 66');
assert.ok(!notice.includes('Llama ficou fora'), 'sem afirmação velha sobre Llama');
assert.ok(/licença de cada modelo|licença escrita em cada item/.test(notice), 'licença por modelo dita');

for (const [nome, texto, frases] of [
  ['README pt', readme, ['apoio não compra vantagem', 'sem tier pago', 'sem rastreador de terceiro', 'contador de visitas agregado']],
  ['README en', readmeEn, ['support buys no advantage', 'no paid tier', 'no third-party tracker', 'aggregate visit counter']],
]) for (const f of frases) assert.ok(texto.toLowerCase().includes(f), nome + ' diz: ' + f);

assert.ok(readme.includes('tickets #1–#7') && /campo.*frio|aparelho frio/.test(readme),
  'roadmap/tickets pendentes de campo frio ditos no README');
console.log('chat-docs-licenca-apoio-labs142 OK');
