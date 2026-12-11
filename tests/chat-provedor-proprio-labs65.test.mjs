import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION, validateOwnProvider, collectAgents } from '../assets/chat.js';
assert.equal(CHAT_VERSION, 'labs101');
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const s of ['id="provedor-proprio"','Seu provedor próprio','entre com o seu negócio','id="proprio-nome"','id="proprio-apelido"','id="proprio-base"','id="proprio-modelo"','id="proprio-chave"','id="proprio-add"','Entrar com meu provedor','sem chave pública','dados saem do aparelho','livro restrito','labs101']) assert.ok(html.includes(s), s);
const ok = validateOwnProvider({name:'Minha Empresa', baseUrl:'https://api.exemplo.com/v1', model:'meu-modelo', key:'sk-teste123'});
assert.equal(ok.ok, true); assert.equal(ok.endpoint, 'https://api.exemplo.com/v1/chat/completions');
assert.equal(ok.nick, 'Madame Minha Empresa');
assert.equal(validateOwnProvider({name:'X',baseUrl:'https://a.com/v1/chat/completions',model:'m',key:'k',nick:'Chefe'}).nick, 'Chefe');
assert.equal(validateOwnProvider({name:'Local',baseUrl:'http://localhost:11434/v1',model:'llama',key:'x'}).ok, true);
for (const bad of [{},{name:'X'},{name:'X',model:'m',key:'k',baseUrl:'http://api.exemplo.com/v1'},{name:'X',model:'m',key:'k',baseUrl:'https://user:pass@api.exemplo.com/v1'},{name:'X',model:'m',baseUrl:'https://api.exemplo.com/v1'}])
  assert.equal(validateOwnProvider(bad).ok, false, JSON.stringify(bad));
// chave com cara de outra empresa não rouba o provedor próprio
const agents = collectAgents([{provider:'custom',name:'Minha Empresa',nick:'Chefe',key:'sk-abcdefghij',model:'meu-modelo',endpoint:ok.endpoint}]);
assert.equal(agents[0].provider, 'custom'); assert.equal(agents[0].name, 'Minha Empresa');
assert.equal(agents[0].endpoint, ok.endpoint); assert.equal(agents[0].model, 'meu-modelo');
console.log('chat-provedor-proprio-labs101 OK');
