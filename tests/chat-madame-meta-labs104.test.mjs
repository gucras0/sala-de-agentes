import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {PROVIDERS,detectProvider,stripProviderHint,callProvider} from '../assets/escola.js';
import {sanitizeTicket} from '../assets/chat.js';
import {sanitizeReprise} from '../assets/reprise.js';
import {sanitizeIrcLine} from '../assets/irc.js';
import {TUTORIAL_CHAVES} from '../assets/tutorial-chaves.js';
const FAKE='LLM_123456_segredoInventadoParaTeste';
test('meta: provedor oficial, modelo muse-spark-1.3, paga',()=>{
 const p=PROVIDERS.meta;assert.ok(p);
 assert.equal(p.endpoint,'https://api.meta.ai/v1/chat/completions');
 assert.equal(p.tiers.mid,'muse-spark-1.3');assert.ok(!p.noKey);});
test('meta: deteccao LLM_ e prefixo meta:',()=>{
 assert.equal(detectProvider(FAKE),'meta');
 assert.deepEqual(stripProviderHint('meta:'+FAKE),{provider:'meta',key:FAKE});
 assert.equal(detectProvider('meta:qualquercoisa'),'meta');});
test('meta: chamada Bearer no endpoint oficial, sem rede de verdade',async()=>{
 let visto=null;
 const fetchImpl=async(url,opts)=>{visto={url,opts};return{ok:true,status:200,json:async()=>({choices:[{message:{content:'oi'}}],usage:{prompt_tokens:3,completion_tokens:1,total_tokens:4}})};};
 const out=await callProvider({onChamada:()=>{},provider:'meta',apiKey:FAKE,prompt:'oi',fetchImpl});
 assert.equal(out,'oi');assert.equal(visto.url,'https://api.meta.ai/v1/chat/completions');
 assert.equal(visto.opts.headers.Authorization,'Bearer '+FAKE);
 assert.equal(JSON.parse(visto.opts.body).model,'muse-spark-1.3');});
test('meta: saneadores apagam LLM_ e meta:CHAVE',()=>{
 for(const f of [sanitizeTicket,sanitizeReprise,sanitizeIrcLine]){
  assert.ok(!f('erro '+FAKE).includes('segredoInventado'));
  assert.ok(!f('meta:'+FAKE).includes('segredoInventado'));}});
test('meta: campo visivel, aviso paga/CORS, tutorial oficial, i18n 37',()=>{
 const html=fs.readFileSync(new URL('../chat.html',import.meta.url),'utf8');
 assert.match(html,/data-provider="meta" data-model="muse-spark-1\.3"/);
 assert.match(html,/Pay-as-you-go, não é grátis/);assert.match(html,/CORS do navegador não provado/);
 assert.match(html,/dev\.meta\.ai\/docs\/quickstart/);
 const t=TUTORIAL_CHAVES.find(x=>x.id==='meta');assert.ok(t);
 assert.match(t.custo,/paga por uso/);assert.match(t.passos,/API keys → Create API key/);
 const langs=fs.readdirSync(new URL('../assets/i18n-chat/',import.meta.url)).filter(f=>f.endsWith('.json'));
 assert.equal(langs.length,37);
 const pt=JSON.parse(fs.readFileSync(new URL('../assets/i18n-chat/pt.json',import.meta.url),'utf8'));
 for(const f of langs){const d=JSON.parse(fs.readFileSync(new URL('../assets/i18n-chat/'+f,import.meta.url),'utf8'));
  assert.deepEqual(Object.keys(d).sort(),Object.keys(pt).sort(),f);
  assert.ok(d['API Madame Meta / Muse Spark (⚠️ paga)'],f);}});
