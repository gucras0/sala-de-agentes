import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { collectAgents, CHAT_VERSION } from '../assets/chat.js';
assert.equal(CHAT_VERSION,'labs101');
const agents=collectAgents([
 {provider:'gemini',nick:'Madame Gemini',key:'AIza12345678901234567890'},
 {provider:'claude',nick:'Madame Gemini',key:'sk-ant-teste123456'},
 {provider:'xai',nick:'Madame Grok',key:''},
 {provider:'groq',nick:'',key:'chave-sem-formato-conhecido'},
],'sambanova:uuid-teste');
assert.equal(agents.length,4);
assert.equal(agents[0].provider,'gemini');
assert.equal(agents[1].nick,'Madame Gemini 2');
assert.equal(agents[2].provider,'groq'); // campo conhecido entra
assert.equal(agents[3].provider,'sambanova');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.equal((html.match(/class="agent-key"/g)||[]).length,25);
assert.equal((html.match(/class="agent-nick"/g)||[]).length,25);
for(const s of ['id="assunto"','Cada API no seu campo','elas conversam sozinhas','id="stop"','id="maxcalls"','manifest.webmanifest','labs101','AGPL-3.0'])assert.ok(html.includes(s),s);
// ordem da tela: APIs -> canal/assunto -> código; demo/IRC depois
assert.ok(html.indexOf('sec-canal')<html.indexOf('sec-chaves'));
assert.ok(html.indexOf('sec-canal')<html.indexOf('sec-codigo'));
assert.ok(html.indexOf('sec-codigo')<html.indexOf('sec-demo'));
console.log('chat-tela-agentes-labs101 OK');
