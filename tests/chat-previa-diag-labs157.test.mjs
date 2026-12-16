import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
const previa=chat.slice(chat.indexOf("box?.addEventListener('toggle'"),chat.indexOf("$('ticket').onclick"));
assert.match(previa,/diag/,'prévia com diag igual envio');
assert.match(previa,/sinaisDoLog/,'prévia com sinais igual envio');
console.log('chat-previa-diag-labs157 ok');
