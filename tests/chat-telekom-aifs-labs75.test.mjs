import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import {collectAgents,CHAT_VERSION} from '../assets/chat.js';
import {PROVIDERS,detectProvider,stripProviderHint} from '../assets/escola.js';
assert.equal(CHAT_VERSION,'labs101');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const s of ['Madame Telekom','data-provider="telekom"','data-model="gpt-oss-120b"','telekom:SUA-CHAVE','5 milhões de tokens','€ 1.000/mês','não é grátis pra sempre','sem parceria nem endosso','Magenta AI do aplicativo é produto de consumidor','CORS não provado','livro restrito','ai-data.telekom.com/en/solutions/platform/llm-serving-hub','ai.t-systems.net/en','labs101'])assert.ok(html.includes(s),s);
assert.equal(PROVIDERS.telekom.endpoint,'https://llm-server.llmhub.t-systems.net/v2/chat/completions');
assert.equal(PROVIDERS.telekom.tiers.mid,'gpt-oss-120b');
assert.equal(detectProvider('telekom:chave-exemplo'),'telekom');
assert.equal(detectProvider('tsystems:chave-exemplo'),'telekom');
assert.equal(detectProvider('aifs:chave-exemplo'),'telekom');
assert.deepEqual(stripProviderHint('telekom:chave-exemplo'),{provider:'telekom',key:'chave-exemplo'});
const a=collectAgents([{provider:'telekom',nick:'Madame Telekom',key:'chave-exemplo',model:'gpt-oss-120b'}]);
assert.equal(a[0].provider,'telekom');assert.equal(a[0].model,'gpt-oss-120b');assert.equal(a[0].nick,'Madame Telekom');
// formato ambíguo no campo conhecido não rouba pra outra empresa
const b=collectAgents([{provider:'telekom',nick:'Madame Telekom',key:'A'.repeat(40),model:'gpt-oss-120b'}]);
assert.equal(b[0].provider,'telekom');
// campo vazio nunca entra sozinho (não é padrão)
assert.equal(collectAgents([{provider:'telekom',nick:'Madame Telekom',key:'',model:'gpt-oss-120b'}]).length,0);
const doc=readFileSync(new URL('../docs/deutsche-telekom-aifs.md',import.meta.url),'utf8');
for(const s of ['sem inventar parceria','5 milhões de tokens','€ 1.000/mês','CORS','não existe','Magenta AI'])assert.ok(doc.includes(s),s);
console.log('chat-telekom-aifs-labs101 OK');
