import assert from 'node:assert';import fs from 'node:fs';
import {callProvider,trainSchool} from '../assets/escola.js';
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
assert.match(app,/teacherParamsFile/,'upload de parâmetros ligado');
assert.match(app,/teacherParams\}\)/,'params passados ao treino/prova');
// parâmetros do professor na chamada
let body;await callProvider({onChamada:()=>{},provider:'groq',apiKey:'x',model:'m',prompt:'oi',params:{temperature:0.3,maxTokens:222},
 fetchImpl:async(u,o)=>{body=JSON.parse(o.body);return{ok:true,status:200,json:async()=>({choices:[{message:{content:'ok'}}]})}}});
assert.deepEqual([body.temperature,body.max_tokens],[0.3,222]);
// treino: professora usa params, aluna não
const bodies=[];
const fetchImpl=async(u,o)=>{bodies.push(JSON.parse(o.body));
 return{ok:true,status:200,json:async()=>({choices:[{message:{content:'Resposta longa o bastante para passar no guardrail da escola, com exemplo prático e termos. Termo = significado'}}]})}};
await trainSchool({onChamada:()=>{},topic:'frações',keys:{groq:'x'},teacherParams:{temperature:0.3,maxTokens:222},fetchImpl});
assert.ok(bodies.length>=2);
assert.equal(bodies[0].temperature,0.2,'aluna sem params do professor');
assert.deepEqual([bodies.at(-1).temperature,bodies.at(-1).max_tokens],[0.3,222],'professora com params');
console.log('sala revisao-google-labs19 ok');
