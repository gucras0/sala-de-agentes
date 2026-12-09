import assert from 'node:assert';import {readFileSync} from 'node:fs';
import {benchStats,benchReport,demoStress} from '../assets/chat.js';
const h=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const id of ['bench-demo','bench-keys','bench-result'])assert.ok(h.includes(`id="${id}"`),id);
assert.ok(h.includes('Benchmark')&&h.includes('gasta')&&h.includes('não é tempo-ao-primeiro-token'));
const st=benchStats([{ok:true,ms:100},{ok:true,ms:300},{ok:false,ms:50}]);
assert.deepEqual([st.n,st.ok,st.falhas,st.minMs,st.maxMs],[3,2,1,100,300]);
assert.equal(benchStats([]).medianaMs,null);
let t=0;const d=demoStress(10,()=>t+=5);
assert.ok(d.actions===50&&d.frames===10&&d.msPerFrame>0);
const r=benchReport({demo:d,firstMoveMs:12.4,providers:[
 {name:'Gemini',index:1,ok:true,ms:321.6,reply:'ok'},
 {name:'Qwen',index:2,ok:false,ms:99,error:'429'}]});
assert.ok(r.includes('primeiro bot se mexer: 12ms'));
assert.ok(r.includes('Gemini (chave #1): 322ms'));
assert.ok(r.includes('Qwen (chave #2): FALHOU'));
assert.ok(r.includes('1 amostra por chave'));
console.log('chat-benchmark.test OK');
