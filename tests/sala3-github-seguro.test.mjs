// Sala 3 × GitHub: o Ruflo mexe nos arquivos a partir do GitHub,
// mas só no computador da pessoa, em branch própria e via PR.
// Esta página não recebe token, não chama API e não faz push.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  limparBranchGitHub, limparCaminhosGitHub, montarPlanoSala3,
  parseRepositorioGitHub, textoCapsulaSala3,
} from '../assets/sala3.js';

assert.deepEqual(parseRepositorioGitHub('gucras0/sala-de-agentes'), {
  dono: 'gucras0', repo: 'sala-de-agentes', slug: 'gucras0/sala-de-agentes',
});
assert.equal(
  parseRepositorioGitHub('https://github.com/gucras0/sala-de-agentes.git').slug,
  'gucras0/sala-de-agentes',
);
for (const mau of [
  'https://evil.example/gucras0/sala-de-agentes',
  'https://usuario:segredo@github.com/gucras0/sala-de-agentes',
  'gucras0/../segredo',
  'gucras0/sala-de-agentes?token=segredo',
]) assert.equal(parseRepositorioGitHub(mau), null, mau);

assert.equal(limparBranchGitHub('sala3/ruflo-github'), 'sala3/ruflo-github');
for (const mau of ['-main', 'a..b', 'a b', 'a//b', 'a.lock', 'a@{1}', '/main'])
  assert.equal(limparBranchGitHub(mau), null, mau);

const caminhos = limparCaminhosGitHub([
  'assets/sala3.js', './sala3.html', '../segredo.txt', '/etc/passwd',
  '.env', '.github/workflows/ci.yml', 'assets/sala3.js',
].join('\n'));
assert.deepEqual(caminhos.aceitos, ['assets/sala3.js', 'sala3.html']);
assert.equal(caminhos.recusados.length, 4);

const plano = montarPlanoSala3({
  tarefa: 'ligar Ruflo ao GitHub sem colar token',
  autonomia: 'branch-pr',
  github: {
    repositorio: 'https://github.com/gucras0/sala-de-agentes',
    branchBase: 'main',
    branchTrabalho: 'sala3/ruflo-github',
    caminhos: 'assets/sala3.js\nsala3.html',
  },
});
assert.equal(plano.github.valido, true);
assert.equal(plano.github.slug, 'gucras0/sala-de-agentes');
assert.equal(plano.github.pushDiretoNaBase, false);
assert.equal(plano.github.mergeAutomatico, false);
assert.equal(plano.github.tokenNestaPagina, false);
assert.deepEqual(plano.github.permissoesToken, {
  contents: 'write', pull_requests: 'write',
});
assert.match(plano.github.links.token, /^https:\/\/github\.com\/settings\/personal-access-tokens\/new\?/);
assert.match(plano.github.links.token, /target_name=gucras0/);
assert.match(plano.github.links.token, /expires_in=30/);
assert.match(plano.github.links.token, /contents=write/);
assert.match(plano.github.links.token, /pull_requests=write/);
assert.equal(
  plano.github.links.comparar,
  'https://github.com/gucras0/sala-de-agentes/compare/main...sala3%2Fruflo-github?expand=1',
);
assert.deepEqual(plano.github.links.arquivos, [
  'https://github.com/gucras0/sala-de-agentes/blob/main/assets/sala3.js',
  'https://github.com/gucras0/sala-de-agentes/blob/main/sala3.html',
]);

const capsula = textoCapsulaSala3(plano);
assert.match(capsula, /GitHub: gucras0\/sala-de-agentes/);
assert.match(capsula, /branch de trabalho sala3\/ruflo-github/);
assert.match(capsula, /nunca push direto na main/);
assert.match(capsula, /token.*fora do sandbox/i);
assert.match(capsula, /gh pr create/);
assert.doesNotMatch(capsula, /github_pat_|ghp_[A-Za-z0-9]/);

const soComentar = montarPlanoSala3({
  autonomia: 'comentar',
  github: { repositorio: 'gucras0/sala-de-agentes' },
});
assert.deepEqual(soComentar.github.permissoesToken, {
  contents: 'read', pull_requests: 'write',
});

const invalido = montarPlanoSala3({
  autonomia: 'branch-pr',
  github: {
    repositorio: 'https://evil.example/dono/repo',
    branchBase: 'main', branchTrabalho: 'main', caminhos: '.env',
  },
});
assert.equal(invalido.github.valido, false);
assert.equal(invalido.github.links, null);
assert.ok(invalido.github.erros.length >= 2);

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('sala3.html', root), 'utf8');
for (const id of [
  'sala3-github-repo', 'sala3-github-base', 'sala3-github-branch',
  'sala3-github-caminhos', 'sala3-github-links',
]) assert.match(html, new RegExp(`id="${id}"`), id);
assert.match(html, /Nunca cole o token nesta página/);
assert.match(html, /connect-src 'none'/);
assert.doesNotMatch(html, /id="[^"]*token[^"]*"/i);

console.log('ok sala3-github-seguro');
