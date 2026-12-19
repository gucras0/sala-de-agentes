// Teste do portal isolado: links grandes, música sempre, salas,
// bio.link, sem nome completo/segredo, sem URL inventada.
// Rodar: node --test tests/portal.test.mjs   (na raiz do isolado)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'portal.html'), 'utf8');
const css = readFileSync(join(root, 'assets/portal.css'), 'utf8');
const portalJs = readFileSync(join(root, 'assets/portal.js'), 'utf8');
const musica = readFileSync(join(root, 'assets/musica-portal.js'), 'utf8');

// Varre só o que seria publicado (portal + assets), não o teste.
const tudo = [html, css, portalJs, musica].join('\n');

const LINKS_OBRIGATORIOS = [
  // bio.link lido 19/12 e itens verificados
  'https://humanrights.bio.link/',
  'https://legacy.drivethrurpg.com/product/564750/Rubiks-Cube-Human-Rights-the-RPG',
  'https://www.patreon.com/RubiksCubeHumanRights',
  'https://www.instagram.com/rubikscubehumanrightsngo/',
  'https://open.spotify.com/artist/6TpTu5wCFKov9Z9sOOdzjP',
  'https://open.spotify.com/intl-pt/album/2RqarseaKjRdlcYph3nCSl',
  'https://youtube.com/channel/UCk__pW8pXLwLfpKcbJyisug',
  'OLAK5uy_loo9g5go1DV0dzWZta7rjRMWSqnDaHLiM',
  // projetos
  'https://gucras0.github.io/Tradutor-ccxp-pax-tokyogameshow-vibecods/?v=1.1.403',
  'https://gucras0.github.io/carrodogolpe.com/',
  'https://gucras0.github.io/carrodogolpe.com/noticia-doadores-2026.html',
  'https://gucras0.github.io/carrodogolpe.com/noticia-cia-haldol.html',
  // GitHub
  'https://github.com/gucras0/sala-de-agentes',
  'https://github.com/gucras0/Tradutor-ccxp-pax-tokyogameshow-vibecods',
  'https://github.com/gucras0/carrodogolpe.com',
];
const SALAS_RELATIVAS = ['chat.html', 'sala2.html', 'sala3.html', 'sala5.html', 'swarm.html', 'index.html'];

test('todos os links verificados estão no portal', () => {
  for (const link of LINKS_OBRIGATORIOS) assert.ok(html.includes(link), `falta: ${link}`);
});

test('salas das madames são links relativos clicáveis', () => {
  for (const sala of SALAS_RELATIVAS)
    assert.ok(html.includes(`href="${sala}"`), `falta sala relativa: ${sala}`);
});

test('bio.link é a fonte completa, em destaque', () => {
  const ocorrencias = html.split('https://humanrights.bio.link/').length - 1;
  assert.ok(ocorrencias >= 2, 'bio.link no topo e na seção da banda');
});

test('links grandes para celular: alvo >=64px e texto >=18px', () => {
  const bloco = css.match(/\.big-link\s*\{([^}]+)\}/)[1];
  const minHeight = Number(bloco.match(/min-height:\s*(\d+)px/)[1]);
  const fontRem = Number(bloco.match(/font-size:\s*([\d.]+)rem/)[1]);
  assert.ok(minHeight >= 64, `min-height ${minHeight}px < 64px`);
  assert.ok(fontRem * 16 >= 18, `font-size ${fontRem}rem < 18px`);
  assert.ok(html.includes('name="viewport"'), 'viewport de celular');
  assert.ok(html.includes('lang="pt-BR"'));
  const grandes = (html.match(/class="big-link/g) || []).length;
  assert.ok(grandes >= 20, `só ${grandes} links grandes`);
});

test('música sempre: liga na abertura, sem opt-in, watchdog retoma', () => {
  assert.ok(portalJs.includes('createMusic({ enabled: true })'), 'portal liga a música');
  assert.ok(musica.includes('if (enabled) load()'), 'carrega na abertura');
  assert.ok(musica.includes('autoplay: 1'), 'autoplay');
  assert.ok(musica.includes('mute: interacted ? 0 : 1'), 'mudo até o primeiro toque');
  assert.ok(musica.includes("addEventListener?.(ev, onInteract"), 'primeiro toque desmuta');
  assert.ok(musica.includes('player.unMute'), 'desmuta sem recarregar');
  assert.ok(musica.includes('setInterval?.(ensurePlaying, 1000)'), 'watchdog permanente');
  assert.ok(musica.includes('width: 200, height: 200'), 'player visível 200x200');
  assert.ok(musica.includes('setShuffle?.(true)') && musica.includes('setLoop?.(true)'));
  assert.ok(musica.includes('OLAK5uy_loo9g5go1DV0dzWZta7rjRMWSqnDaHLiM'), 'playlist do CD');
  assert.ok(html.includes('id="credits-end"'), 'rodapé persistente do player');
  assert.ok(html.includes('id="music-toggle"'), 'botão pausar/retomar');
});

test('Fix My Code em construção, sem link falso', () => {
  assert.ok(html.includes('Fix My Code') && html.includes('em construção'));
  assert.ok(!/<a[^>]*>[^<]*Fix My Code/.test(html), 'Fix My Code não pode ser link');
});

test('nenhuma URL inventada (Twitch/TikTok/Substack/archive)', () => {
  for (const dominio of ['twitch.tv', 'tiktok.com', 'substack.com', 'archive.org'])
    assert.ok(!tudo.toLowerCase().includes(dominio), `URL não confirmada: ${dominio}`);
});

test('sem nome completo, sem segredo, sem chave', () => {
  assert.ok(!/gustavo/i.test(tudo), 'nome pessoal não entra no portal');
  const segredos = [/sk-[A-Za-z0-9]{16,}/, /ghp_[A-Za-z0-9]{16,}/, /github_pat_/,
    /api[_-]?key\s*[:=]/i, /authorization\s*:/i, /bearer\s+[A-Za-z0-9]/i,
    /-----BEGIN/, /password\s*[:=]/i];
  for (const re of segredos) assert.ok(!re.test(tudo), `padrão de segredo: ${re}`);
});
