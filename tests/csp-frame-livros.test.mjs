import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOOK_ACCEPT, bookKind, subtitleText, extractBookText } from '../assets/livros.js';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const fakeFile = (name, text) => ({
  name, size: text.length,
  text: async () => text,
  arrayBuffer: async () => new TextEncoder().encode(text).buffer,
});

test('CSP frame-src libera a própria origem (iframe Sala x Tradutor) e YouTube, sem Spotify', () => {
  const idx = read('index.html');
  assert.ok(idx.includes("frame-src 'self' https://www.youtube.com;"));
  assert.ok(!/frame-src[^;"]*spotify/.test(idx), 'Spotify segue só link');
});

test('accept de livros cobre PDF/CBZ/ZIP e legendas, igual ao módulo', () => {
  const idx = read('index.html');
  assert.ok(idx.includes(`accept="${BOOK_ACCEPT}"`));
  for (const ext of ['.pdf', '.cbz', '.zip', '.srt', '.vtt', '.ass']) assert.ok(BOOK_ACCEPT.includes(ext), ext);
  assert.equal(bookKind('livro.PDF'), 'pdf');
  assert.equal(bookKind('manga.cbz'), 'zip');
  assert.equal(bookKind('filme.srt'), 'legenda');
  assert.equal(bookKind('foto.png'), null);
  assert.ok(read('assets/app.js').includes('extractBookText(f)'), 'leitor ligado, não só accept');
  assert.ok(read('assets/app.js').includes("import('./livros.js"), 'livros lazy, fora da abertura');
  assert.ok(!read('sw.js').includes('assets/livros.js'), 'livros fora do pré-cache (cache ao usar)');
});

test('legenda vira só a fala (srt/vtt/ass)', () => {
  assert.equal(subtitleText('1\n00:00:01,000 --> 00:00:02,000\nMba\'éichapa\n\n2\n00:00:03,000 --> 00:00:04,000\n<b>Aguyje</b>\n', 'srt'),
    "Mba'éichapa\nAguyje");
  assert.equal(subtitleText('WEBVTT\n\n00:01.000 --> 00:02.000\nOlá\n', 'vtt'), 'Olá');
  assert.equal(subtitleText('[Events]\nDialogue: 0,0:00:01.00,0:00:02.00,Default,,0,0,0,,{\\pos(1,2)}Oi\\Nvocê\n', 'ass'), 'Oi você');
});

test('PDF extrai texto página a página (motor injetado, sem rede)', async () => {
  const loadPdf = async () => ({
    getDocument: () => ({ promise: Promise.resolve({
      numPages: 2,
      getPage: async p => ({
        getTextContent: async () => ({ items: [{ str: 'página ' + p, hasEOL: true }] }),
        cleanup() {},
      }),
      destroy: async () => {},
    }) }),
  });
  assert.equal(await extractBookText(fakeFile('livro.pdf', '%PDF'), { loadPdf }), 'página 1\n\npágina 2\n\n');
});

test('ZIP/CBZ com texto dentro lê; CBZ só imagem recusa sem fingir', async () => {
  const zipOf = files => async () => ({
    loadAsync: async () => ({
      files: Object.fromEntries(Object.entries(files).map(([name, text]) => [name, {
        name, dir: false, async: async () => text,
      }])),
    }),
  });
  assert.equal(
    await extractBookText(fakeFile('livro.zip', 'PK'), { loadZip: zipOf({ 'cap2.txt': 'dois', 'cap1.txt': 'um' }) }),
    'um\ndois\n');
  await assert.rejects(
    extractBookText(fakeFile('manga.cbz', 'PK'), { loadZip: zipOf({ '001.jpg': '', '002.png': '' }) }),
    /sem-texto/);
  await assert.rejects(extractBookText(fakeFile('foto.png', 'x')), /formato/);
});
