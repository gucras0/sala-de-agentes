// Google25: CSP sem 'unsafe-inline' exige zero script/handler
// inline no chat.html; CDN do LibreJS com URL exata na 1a coluna.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
for (const pagina of ['chat.html', 'index.html']) {
const chat = readFileSync(new URL(pagina, root), 'utf8');
assert.doesNotMatch(chat, /script-src[^;]*'unsafe-inline'/, pagina + ' script-src com unsafe-inline');
for (const m of chat.matchAll(/<script\b([^>]*)>/g))
  assert.match(m[1], /\bsrc=/, `script inline bloqueado pela CSP: ${m[0]}`);
assert.doesNotMatch(chat, /\son(click|change|input|submit|load|error|keydown|keyup)=/,
  'handler inline bloqueado pela CSP');
assert.ok(chat.includes('assets/boot-visitas.js?v=labs165'), 'boot-visitas nao ligado em ' + pagina);
}
assert.ok(existsSync(new URL('assets/boot-visitas.js', root)), 'boot-visitas.js ausente');
const boot = readFileSync(new URL('assets/boot-visitas.js', root), 'utf8');
assert.match(boot, /contadorVisitas\(['"]sala['"]/);
const sw = readFileSync(new URL('sw.js', root), 'utf8');
assert.ok(sw.includes('assets/boot-visitas.js'), 'boot-visitas fora do precache');
const lic = readFileSync(new URL('licencas-js.html', root), 'utf8');
assert.ok(lic.includes('assets/boot-visitas.js'), 'boot-visitas fora do LibreJS');
for (const url of [
  'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/lib/index.js',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.min.mjs',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.worker.min.mjs',
  'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm',
]) assert.ok(lic.includes(`<a href="${url}">`), `CDN sem href exato: ${url}`);
console.log('google25-inline-librejs OK');
