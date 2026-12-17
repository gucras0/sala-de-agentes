import assert from 'node:assert';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// MYTHIC-NEXT-03: copia isolada sala2-public/ autossuficiente, SEM publicar.
// PASS: 3 arquivos, 0 referencia absoluta/externa/fora da pasta, Sala 1 sem importar.
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = join(raiz, 'sala2-public');
const esperados = ['index.html', 'assets/mythic-ui.js', 'assets/mythic-ponte.js', 'assets/mythic-folha.js', 'assets/mythic-motor.js'];

for (const rel of esperados) assert.ok(existsSync(join(pasta, rel)), `falta sala2-public/${rel}`);

function arquivos(dir) {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : [relative(pasta, p)];
  }).sort();
}
assert.deepEqual(arquivos(pasta), [...esperados].sort(), 'so os 5 arquivos, nada a mais');

// Toda referencia (import/src/href) e relativa e resolve DENTRO da pasta.
let refs = 0;
for (const rel of esperados) {
  const texto = readFileSync(join(pasta, rel), 'utf8');
  for (const m of texto.matchAll(/(?:from\s+|src=|href=)['"]([^'"]+)['"]/g)) {
    refs++;
    const ref = m[1];
    assert.ok(!ref.startsWith('/') && !/^[a-z]+:/i.test(ref), `referencia absoluta/externa em ${rel}: ${ref}`);
    const destino = resolve(dirname(join(pasta, rel)), ref);
    assert.ok(!relative(pasta, destino).startsWith('..'), `referencia sai da pasta em ${rel}: ${ref}`);
    assert.ok(existsSync(destino), `referencia quebrada em ${rel}: ${ref}`);
  }
}
assert.ok(refs >= 4, 'index importa ui e ui importa ponte+folha+motor');

// Copias fieis as fontes locais (sem divergencia silenciosa).
const hash = p => createHash('sha256').update(readFileSync(p)).digest('hex');
assert.equal(hash(join(pasta, 'assets/mythic-ui.js')), hash(join(raiz, 'assets/mythic-ui.js')));
assert.equal(hash(join(pasta, 'assets/mythic-ponte.js')), hash(join(raiz, 'assets/mythic-ponte.js')));
assert.equal(hash(join(pasta, 'assets/mythic-folha.js')), hash(join(raiz, 'assets/mythic-folha.js')));
assert.equal(hash(join(pasta, 'assets/mythic-motor.js')), hash(join(raiz, 'assets/mythic-motor.js')));

// Sala 1 nao importa o experimento; link de rodapé para Sala 2/Sala 3
// (pedido do Gustavo 17/12/2026) nao carrega Mythic nem acopla a Sala 1.
const sala1 = readFileSync(join(raiz, 'chat.html'), 'utf8');
assert.ok(!/mythic/i.test(sala1), 'chat.html nao pode importar Mythic');
assert.match(sala1, /href="sala2\.html"/, 'rodapé sem link Sala 2');
assert.match(sala1, /href="sala3\.html"/, 'rodapé sem link Sala 3');

console.log(`mythic-copia-isolada: PASS arquivos=5 referencias=${refs} externas=0 foraDaPasta=0 sala1Importa=0`);
