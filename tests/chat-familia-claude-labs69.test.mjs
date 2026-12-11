import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { PROVIDERS, callProvider } from '../assets/escola.js';
import { collectAgents } from '../assets/chat.js';

const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const s of [
  'claude-fable-5-2','claude-opus-5-5','claude-sonnet-5-5','claude-haiku-5-5',
  'Madame Claude Fable 5.2','API Claude Haiku 5.5 (⚠️ paga)',
  'não tem nível grátis nem trial self-serve','US$ 8 entrada / US$ 40 saída',
  'organização ZDR/CMEK pode bloquear','labs'
]) assert.ok(html.includes(s), s);

assert.equal(PROVIDERS.claude.tiers.cheap, 'claude-haiku-5-5');
assert.equal(PROVIDERS.claude.tiers.mid, 'claude-sonnet-5-5');
assert.equal(PROVIDERS.claude.tiers.strong, 'claude-opus-5-5');

const agents = collectAgents([
  {provider:'claude',model:'claude-fable-5-2',name:'Claude Fable 5.2',nick:'Madame Claude Fable 5.2',key:'sk-ant-teste'},
  {provider:'claude',model:'claude-haiku-5-5',name:'Claude Haiku 5.5',nick:'Madame Claude Haiku 5.5',key:'sk-ant-teste'}
]);
assert.equal(agents.length, 2);
assert.deepEqual(agents.map(a=>a.model), ['claude-fable-5-2','claude-haiku-5-5']);

let seen;
await callProvider({onChamada:()=>{},provider:'claude',apiKey:'sk-ant-teste',model:'claude-fable-5-2',prompt:'oi',maxTokens:20,
  fetchImpl: async (url, init) => { seen={url,init}; return {ok:true,json:async()=>({content:[{type:'text',text:'ok'}]})}; }});
assert.equal(seen.url, 'https://api.anthropic.com/v1/messages');
assert.equal(seen.init.headers['anthropic-dangerous-direct-browser-access'], 'true');
const body = JSON.parse(seen.init.body);
assert.equal(body.model, 'claude-fable-5-2');
assert.ok(!('temperature' in body), 'modelos Claude atuais rejeitam temperature não-padrão');
console.log('chat-familia-claude-labs102 ok');
