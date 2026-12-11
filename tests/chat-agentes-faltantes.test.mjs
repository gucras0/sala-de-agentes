import assert from 'node:assert';import{readFileSync}from'node:fs';import{PROVIDERS,detectProvider,stripProviderHint}from'../assets/escola.js';
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const id of['perplexity','qwen','kimi','minimax','fireworks','scaleway']){assert.ok(PROVIDERS[id],id);assert.ok(html.includes(`data-provider="${id}"`),id);assert.equal(detectProvider(id+':chave-exemplo'),id);assert.deepEqual(stripProviderHint(id+':chave-exemplo'),{provider:id,key:'chave-exemplo'});}
assert.equal(detectProvider('pplx-exemplo'),'perplexity');assert.equal(detectProvider('fw_exemplo'),'fireworks');
for(const s of['Sem API grátis hoje','Trial Singapura','Sem tier grátis relatado','não é grátis garantido','trial incerto','cartão pode ser exigido','CORS não provado'])assert.ok(html.includes(s),s);
console.log('chat-agentes-faltantes OK');
