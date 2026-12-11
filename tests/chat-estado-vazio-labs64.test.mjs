import assert from 'node:assert';import{readFileSync}from'node:fs';
const h=readFileSync('chat.html','utf8'),j=readFileSync('assets/chat.js','utf8');
for(const s of ['estado-vazio','A sala está vazia','vazio-chaves','vazio-assunto','vazio-demo','demo simulada','labs101'])assert.ok(h.includes(s),s);
assert.ok(j.includes('if(!log.length)'),'render vazio');
assert.ok(j.includes('bindVazio'),'botões vazio');
assert.ok(!h.includes('<div id="chatlog" aria-live="polite"></div>'),'chatlog não vazio');
console.log('ok estado vazio labs101');
