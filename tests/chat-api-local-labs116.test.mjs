import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { validateOwnProvider } from '../assets/chat.js';
import { callProvider } from '../assets/escola.js';
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
const guia=readFileSync(new URL('../docs/api-local-computador-celular.md',import.meta.url),'utf8');
// localhost e IP privado entram; público http não.
assert.equal(validateOwnProvider({name:'Ollama',baseUrl:'http://localhost:11434/v1',model:'llama3.2:3b',key:'ollama'}).ok,true);
const lan=validateOwnProvider({name:'Ollama',baseUrl:'http://192.168.0.10:11434/v1',model:'llama3.2:3b',key:'ollama'});
assert.equal(lan.ok,true);assert.equal(lan.redeLocal,true);
assert.equal(lan.endpoint,'http://192.168.0.10:11434/v1/chat/completions');
assert.equal(validateOwnProvider({name:'X',baseUrl:'http://10.0.0.5:1234/v1',model:'m',key:'lm-studio'}).ok,true);
assert.equal(validateOwnProvider({name:'X',baseUrl:'http://172.20.0.5:1234/v1',model:'m',key:'k'}).ok,true);
for(const bad of ['http://8.8.8.8:11434/v1','http://172.32.0.5:11434/v1','http://0.0.0.0:11434/v1','http://api.exemplo.com/v1'])
  assert.equal(validateOwnProvider({name:'X',baseUrl:bad,model:'m',key:'k'}).ok,false,bad);
// Chamada LAN declara espaço local pro Chrome pedir permissão.
let opts;const fetchImpl=async(u,o)=>{opts=o;return{ok:true,json:async()=>({choices:[{message:{content:'ok'}}]})}};
assert.equal(await callProvider({onChamada:()=>{},provider:'custom',apiKey:'ollama',model:'m',endpoint:lan.endpoint,prompt:'oi',fetchImpl}),'ok');
assert.equal(opts.targetAddressSpace,'local');
let opts2;const fetch2=async(u,o)=>{opts2=o;return{ok:true,json:async()=>({choices:[{message:{content:'ok'}}]})}};
await callProvider({onChamada:()=>{},provider:'custom',apiKey:'ollama',model:'m',endpoint:'http://localhost:11434/v1/chat/completions',prompt:'oi',fetchImpl:fetch2});
assert.equal(opts2.targetAddressSpace,'loopback');
assert.ok(html.includes('connect-src https: http:'));
assert.ok(html.includes('docs/api-local-computador-celular.md'));
for(const s of ['OLLAMA_ORIGINS','Serve on Local Network','Enable CORS','teto 1','nunca abra a porta pra internet','Termux'])assert.ok(guia.includes(s),s);
console.log('chat-api-local-labs116 OK');
