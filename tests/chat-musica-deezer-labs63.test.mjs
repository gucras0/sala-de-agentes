import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const chat = read('chat.html'), index = read('index.html');
const musica = read('assets/musica.js'), chatJs = read('assets/chat.js');

// Deezer oficial conferido: artista + último CD, sem inventar faixa.
for (const html of [chat, index]) {
  assert.match(html, /https:\/\/www\.deezer\.com\/artist\/298489131/);
  assert.match(html, /https:\/\/www\.deezer\.com\/album\/1140508301/);
}
assert.match(musica, /DEEZER_ARTIST_URL = 'https:\/\/www\.deezer\.com\/artist\/298489131'/);
assert.match(musica, /1140508301/);
assert.match(musica, /1125531792/);
assert.match(musica, /1034471432/);
// Um player só: fundo continua YouTube últimos 3 CDs; Deezer é link
// (deslogado só prévia curta), sem segundo player fingindo faixa inteira.
assert.match(musica, /OLAK5uy_mXbMQyDNyUSP-72ESQAX5FAA2FlO5fBEo/);
assert.doesNotMatch(musica + chat, /widget\.deezer\.com/);
assert.match(chat, /Deezer deslogado toca só prévia curta/);
// Música rolando também no #sala, com ON/OFF e mount próprio.
assert.match(chat, /id="sec-musica"/);
assert.match(chat, /id="musicOn"/);
assert.match(chat, /id="music"/);
assert.match(chatJs, /import\('\.\/musica\.js\?v=labs\d+'\)/);
assert.match(chatJs, /sala-musica-on/);
// CSP do chat libera só o player do YouTube, nada além.
assert.match(chat, /script-src 'self' blob: 'wasm-unsafe-eval' https:\/\/www\.youtube\.com https:\/\/cdn\.jsdelivr\.net;worker-src 'self' blob:/); // labs117: worker isolado + motor conferido via blob
assert.match(chat, /frame-src 'self' https:\/\/www\.youtube\.com/);
assert.match(chat,/labs\d+/);
console.log('chat-musica-deezer-labs102 OK');
