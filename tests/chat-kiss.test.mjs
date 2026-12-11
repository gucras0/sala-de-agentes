import assert from 'node:assert';import {readFileSync} from 'node:fs';
const h=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.ok(h.includes('IA Lab')&&h.includes('elas conversam sozinhas'));
assert.ok(h.indexOf('sec-chaves')<h.indexOf('sec-canal'),'APIs primeiro, sala logo abaixo (labs56)');
assert.ok((h.match(/<details>/g)||[]).length>=4,'resto recolhido');
for(const id of ['keys','chatlog','msg','ask','editor','iface-ask'])assert.ok(h.includes(`id="${id}"`),id);
console.log('chat-kiss.test OK');
