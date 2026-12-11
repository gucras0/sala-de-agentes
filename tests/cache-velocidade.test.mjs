// Velocidade sem gastar mais: cache da aba, clique duplicado
// reaproveita a chamada, curta na sala forte não varre a fila.
import assert from 'node:assert';
import {runSchool,clearSchoolCache,schoolCacheSize} from '../assets/escola.js';
const ok=async()=>({ok:true,status:200,json:async()=>({choices:[{message:{content:'Resposta completa e suficientemente longa para passar.'}}]})});
clearSchoolCache();let calls=0;
const counting=async(...a)=>{calls++;return ok(...a);};
const r1=await runSchool({onChamada:()=>{},task:'Explique frações cache',keys:{deepseek:'k'},fetchImpl:counting});
assert.equal(calls,1);assert.equal(r1.cached,false);assert.ok(r1.elapsedMs>=0);
const r2=await runSchool({onChamada:()=>{},task:'Explique frações cache',keys:{deepseek:'k'},fetchImpl:counting});
assert.equal(calls,1,'repetida vem do cache, sem chamada nova');
assert.equal(r2.cached,true);assert.equal(r2.answer,r1.answer);assert.equal(r2.attempts.length,0);
assert.equal(schoolCacheSize(),1);
// clique duplicado em andamento: uma chamada só
clearSchoolCache();calls=0;
let release;const slow=async()=>{calls++;await new Promise(r=>release=r);return ok();};
const p1=runSchool({onChamada:()=>{},task:'Tarefa lenta duplicada',keys:{deepseek:'k'},fetchImpl:slow});
const p2=runSchool({onChamada:()=>{},task:'Tarefa lenta duplicada',keys:{deepseek:'k'},fetchImpl:slow});
await new Promise(r=>setTimeout(r,20));release();
const [a,b]=await Promise.all([p1,p2]);
assert.equal(calls,1,'duplicado em andamento = 1 chamada');assert.equal(a.answer,b.answer);
// curta já na forte: aceita a melhor curta, não tenta o resto
clearSchoolCache();calls=0;
const short=async()=>{calls++;return{ok:true,status:200,json:async()=>({choices:[{message:{content:'curta'}}],candidates:[{content:{parts:[{text:'curta'}]}}]})};};
const r3=await runSchool({onChamada:()=>{},task:'Tema difícil de arquitetura distribuída',difficulty:'hard',keys:{deepseek:'k',gemini:'k',groq:'k'},fetchImpl:short});
assert.ok(r3.short&&r3.answer==='curta');
assert.ok(calls<=3,`curta na forte parou cedo (${calls} chamadas, fila tinha mais)`);
console.log('cache-velocidade OK');
