import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION } from '../assets/chat.js';
assert.match(CHAT_VERSION,/^labs\d+$/);
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
// Submeter ticket é o botão principal (Gustavo 02:26): gigante,
// largura inteira, nos dois lugares; ver/sugerir secundários.
for(const s of ['id="ticket-topo" class="ticket-principal"','id="ticket" class="ticket-principal"','.ticket-principal{display:block;width:100%;min-height:80px','.ticket-secundarios .btn-link{flex:1;background:transparent'])
  assert.ok(html.includes(s),s);
assert.equal((html.match(/class="ticket-secundarios"/g)||[]).length,2,'ver/sugerir secundários nos dois lugares');
assert.ok(html.indexOf('id="ticket-topo"')<html.indexOf('👀 Ver tickets'),'principal antes de ver tickets');
const idx=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.ok(idx.includes('class="ticket-principal" href="chat.html#sec-tickets"'),'index principal');
assert.ok(idx.includes('class="ticket-secundarios"'),'index secundários');
const css=readFileSync(new URL('../assets/app.css',import.meta.url),'utf8');
assert.ok(css.includes('.ticket-principal{display:block;width:100%'),'css principal index');
console.log('chat-ticket-principal-labs102 OK');
