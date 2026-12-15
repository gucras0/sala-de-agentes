import assert from 'node:assert';
import {classify,route,runSchool,PROVIDERS,clearSchoolCache} from '../assets/escola.js';
assert.equal(classify('Explique o que faz soma','function soma(a,b){return a+b}'),'simple');
assert.equal(classify('Refatorar arquitetura distribuída com segurança e concorrência','x\n'.repeat(200)),'hard');
let r=route({difficulty:'simple',keys:{claude:'k',gemini:'k'}});
assert.equal(r[0].provider,'gemini');assert.equal(r[0].tier,'cheap');
r=route({difficulty:'hard',keys:{gemini:'k'}});assert.equal(r[0].model,'gemini-4-hydrogen');
// escala: barata falha, próxima resolve
let calls=0;
const fake=async(url)=>{calls++;if(calls===1)return{ok:false,status:500,json:async()=>({error:{message:'boom'}})};
 return{ok:true,status:200,json:async()=>({candidates:[{content:{parts:[{text:'Resposta completa e suficientemente longa para passar no teste da escola.'}]}}]})};};
let res=await runSchool({onChamada:()=>{},task:'Explique soma',keys:{deepseek:'k',gemini:'k'},fetchImpl:fake});
assert.ok(res.answer.length>=40);assert.equal(res.escalated,true);assert.ok(res.saved>=0);
// sem chave: prompt pra copiar
res=await runSchool({onChamada:()=>{},task:'Explique soma',keys:{}});
assert.equal(res.answer,'');assert.ok(res.prompt.includes('Explique soma'));
console.log('escola.test OK',Object.keys(PROVIDERS).length,'provedores');
import {trainSchool,parseLearned,memoryPrompt} from '../assets/escola.js';
assert.deepEqual(parseLearned('- Wild Die = Dado Selvagem\ntexto'),[{term:'Wild Die',meaning:'Dado Selvagem'}]);
assert.ok(memoryPrompt({examples:[],glossary:[{term:'Wild Die',meaning:'Dado Selvagem'}]},'o que é Wild Die?').includes('Dado Selvagem'));
let n=0;const fake2=async()=>{n++;return{ok:true,status:200,json:async()=>({candidates:[{content:{parts:[{text:n===1?'Resposta da aluna, curta e com um erro qualquer aqui dentro.':'Correção da professora, completa e direta.\n- Wild Die = Dado Selvagem'}]}}]})};};
const tr=await trainSchool({onChamada:()=>{},topic:'Savage Worlds',keys:{gemini:'k'},fetchImpl:fake2});
assert.equal(tr.learned[0].term,'Wild Die');assert.ok(tr.example.correction.includes('professora'));
console.log('treinamento.test OK');
import {reportCard,parseScore,notebookMarkdown,graduated} from '../assets/escola.js';
assert.equal(parseScore('muito bem. Nota: 8,5/10'),8.5);
const rc=reportCard([{provider:'gemini',name:'Gemini',ok:true},{provider:'gemini',name:'Gemini',ok:false}]);
assert.equal(rc[0].rate,50);
assert.ok(notebookMarkdown({memory:{examples:[{topic:'RPG',correction:'x'}],glossary:[{term:'a',meaning:'b'}]},exams:[{topic:'RPG',score:8,grading:'ok'}]}).includes('Nota: 8/10'));
assert.equal(graduated({memory:{examples:[{}],glossary:[]},exams:[{score:7}]}),true);
assert.equal(graduated({memory:{examples:[],glossary:[]},exams:[{score:9}]}),false);
console.log('boletim-prova-caderno-formatura OK');
import {EXAMPLE_SCHOOL} from '../assets/escola.js';
assert.equal(EXAMPLE_SCHOOL.subjects.length,8);
assert.ok(EXAMPLE_SCHOOL.subjects.every(s=>['cheap','mid','strong'].includes(s.tier)));
console.log('exemplo-escola OK');
import {WORKFLOW_GRAPH,guardrailAnswer,boardState} from '../assets/escola.js';
assert.ok(WORKFLOW_GRAPH.nodes.includes('handoff'));
assert.deepEqual(guardrailAnswer(''),{ok:false,reason:'empty'});
assert.equal(guardrailAnswer('curta').reason,'short');
assert.equal(guardrailAnswer('x'.repeat(40)).ok,true);
clearSchoolCache();let ev=[];let m=0;
const fake3=async()=>{m++;return m===1?{ok:true,status:200,json:async()=>({choices:[{message:{content:'curta'}}]})}:{ok:true,status:200,json:async()=>({choices:[{message:{content:'Resposta completa e suficientemente longa para passar no guardrail.'}}],candidates:[{content:{parts:[{text:'Resposta completa e suficientemente longa para passar no guardrail.'}]}}]})};};
const r3=await runSchool({onChamada:()=>{},task:'Explique soma',keys:{deepseek:'k',gemini:'k'},fetchImpl:fake3,onEvent:e=>ev.push(e.type)});
assert.ok(ev.includes('handoff'));assert.deepEqual(r3.trace.slice(0,2),['classify','route']);
assert.equal(r3.trace.at(-1),'done');assert.equal(r3.board.done.length,1);
assert.equal(boardState(r3.attempts,r3.chosen).doing.length,1);
console.log('bases-foss-conceitos OK');
// revisão: fallback, guardrail, chave, XSS, SW
import {readFileSync} from 'node:fs';
const appSrc=readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const escolaSrc=readFileSync(new URL('../assets/escola.js',import.meta.url),'utf8');
const swSrc=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
assert.ok(!appSrc.includes('innerHTML'),'sem innerHTML (XSS)');
assert.ok(!escolaSrc.includes('localStorage')&&!escolaSrc.includes('sessionStorage'),'chave só memória');
assert.ok(appSrc.includes("k.type='password'")&&appSrc.includes("autocomplete='off'"));
assert.ok(swSrc.includes("url.origin!==location.origin")&&swSrc.includes('r.status===200'),'SW não cacheia API nem erro');
// resposta curta legítima não escala
assert.equal(guardrailAnswer('4','Quanto é 2+2?').ok,true);
assert.equal(guardrailAnswer('curta','Explique soma detalhadamente').ok,false);
// chave recusada: mesma sala não tenta outros níveis
let authCalls=0;
const authFake=async()=>{authCalls++;return{ok:false,status:401,json:async()=>({error:{message:'bad key'}})};};
let rAuth=await runSchool({onChamada:()=>{},task:'Explique soma com detalhes suficientes aqui',keys:{deepseek:'k'},fetchImpl:authFake});
assert.equal(authCalls,1,'401 não repete a sala');assert.equal(rAuth.answer,'');
// só resposta curta de todas: devolve a curta, não joga fora
const shortFake=async()=>({ok:true,status:200,json:async()=>({choices:[{message:{content:'curta mas é o que há'}}]})});
let rShort=await runSchool({onChamada:()=>{},task:'Explique soma com detalhes suficientes aqui',keys:{deepseek:'k'},fetchImpl:shortFake});
assert.equal(rShort.answer,'curta mas é o que há');assert.equal(rShort.short,true);
// endpoint custom http recusado (chave aberta)
let rHttp=await runSchool({onChamada:()=>{},task:'Explique soma com detalhes suficientes aqui',keys:{custom:'k'},models:{custom:'m'},endpoints:{custom:'http://exemplo.com/v1/chat/completions'},fetchImpl:async()=>{throw new Error('não devia chamar');}});
assert.ok(rHttp.attempts[0].error.includes('https'));
console.log('revisao-seguranca-fallback OK');
