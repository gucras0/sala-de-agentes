import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { consultarCotaServidor, lerCotaOpenRouter, lerCotaDeepSeek, provedorInformaCota } from '../assets/cota-servidor.js';

assert.equal(provedorInformaCota('openrouter'),true);
assert.equal(provedorInformaCota('deepseek'),true);
for(const p of ['gemini','claude','meta','groq','sambanova','chatgpt','custom'])assert.equal(provedorInformaCota(p),false,p);

let chamadas=[];
const mock=async(url,opt)=>{chamadas.push({url,opt});return{ok:true,status:200,json:async()=>url.includes('openrouter')
 ?{data:{limit:100,limit_remaining:74.5,limit_reset:'monthly',usage_daily:1.25,free_model_daily_requests:{limit:50,remaining:38,used:12}}}
 :{is_available:true,balance_infos:[{currency:'USD',total_balance:'12.34',granted_balance:'2.34',topped_up_balance:'10.00'}]}};};
let r=await consultarCotaServidor({provider:'openrouter',key:'sk-or-teste',fetchImpl:mock});
assert.equal(r.ok,true);assert.match(r.texto,/restam 38 de 50/);assert.match(r.texto,/US\$ 74\.50/);
assert.equal(chamadas[0].url,'https://openrouter.ai/api/v1/key');
assert.equal(chamadas[0].opt.method,'GET');assert.equal(chamadas[0].opt.headers.Authorization,'Bearer sk-or-teste');
assert.equal(chamadas[0].opt.body,undefined);
r=await consultarCotaServidor({provider:'deepseek',key:'sk-teste',fetchImpl:mock});
assert.match(r.texto,/saldo USD 12\.34/);assert.equal(chamadas[1].url,'https://api.deepseek.com/user/balance');
r=await consultarCotaServidor({provider:'gemini',key:'x',fetchImpl:mock});
assert.equal(r.suportado,false);assert.equal(chamadas.length,2,'sem geração nem consulta inventada');
r=await consultarCotaServidor({provider:'groq',key:'x',fetchImpl:async()=>{throw new Error('não devia chamar');}});
assert.equal(r.suportado,false);
assert.equal(lerCotaOpenRouter({data:{limit:null,limit_remaining:null}}),'chave sem limite de gasto definido no OpenRouter');
assert.equal(lerCotaOpenRouter({data:{}}),null);
assert.match(lerCotaDeepSeek({is_available:false,balance_infos:[]}),/insuficiente/);
r=await consultarCotaServidor({provider:'deepseek',key:'x',fetchImpl:async()=>{throw new TypeError('Failed to fetch');}});
assert.match(r.texto,/CORS/);
const html=readFileSync('chat.html','utf8'),chat=readFileSync('assets/chat.js','utf8');
assert.match(html,/id="perguntar-cota"/);assert.match(html,/OpenRouter e DeepSeek/);
assert.match(chat,/modo-restrito.*consulta de cota/s);assert.match(chat,/slice\(0,12\)/);
assert.match(chat,/cota-servidor-status.*textContent=''/s);
console.log('chat-cota-servidor-labs114 ok');
