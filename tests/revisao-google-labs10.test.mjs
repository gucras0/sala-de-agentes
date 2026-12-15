import assert from 'node:assert';import fs from 'node:fs';
import {detectProvider,stripProviderHint,PROVIDERS,callProvider} from '../assets/escola.js';
import {createMinetesterEnv} from '../assets/voxel.js';
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.ok(!index.includes('freePick')&&!index.includes('useAllFree')&&!index.includes('freeAll'),'sem checkbox falso');
assert.match(index,/data-i18n-ph="searchFree"/,'busca gratuita i18n');
assert.ok(!app.includes('k.onpaste'),'sem disparo duplicado');
assert.equal(detectProvider('csk-abc12345'),'cerebras');
assert.equal(detectProvider('hf_abc12345'),'huggingface');
assert.equal(detectProvider('ghp_abc12345'),'github');
assert.equal(detectProvider('123e4567-e89b-12d3-a456-426614174000'),null,'labs148: UUID ambígua pede prefixo, sem chutar SambaNova');
assert.equal(detectProvider('A'.repeat(40)),null); // ambígua pede prefixo
assert.equal(stripProviderHint('sambanova:abc123').key,'abc123');
for(const id of ['cerebras','sambanova','github','cloudflare','huggingface'])
  assert.ok(PROVIDERS[id].endpoint.startsWith('https://'),id);
let seen='';await callProvider({onChamada:()=>{},provider:'cloudflare',apiKey:'x'.repeat(40),model:'@cf/meta/llama-3.1-8b-instruct',projectId:'conta123',prompt:'oi',
  fetchImpl:async(url)=>{seen=url;return{ok:true,status:200,json:async()=>({choices:[{message:{content:'olá'}}]})}}});
assert.ok(seen.includes('/accounts/conta123/ai/v1/chat/completions'),seen);
const env=createMinetesterEnv({seed:'t',goal:1});
env.step({type:'place',player:'a',x:0,y:0,z:0});
const total=env.totalReward;
assert.equal(env.step({type:'idle',player:'a'}).reward,0);
assert.equal(env.totalReward,total);
assert.equal(createMinetesterEnv({seed:'t',goal:99}).step({type:'move',player:'a',x:NaN,y:1,z:1}).reward,-0.1);
console.log('revisao-google-labs19 ok');
