import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PENDENTES_KEY, lerChamadasPendentes, reconciliarChamadasPendentes } from '../assets/fichinhas.js';
import { callProvider } from '../assets/escola.js';
import { enviarEventosBenchmark, criarContadoresBenchmark } from '../assets/benchmark-pagina.js';

const store=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};

// Pending órfão de aba morta: reconcilia uma vez, continua visível
// como gasto presumido/desfecho desconhecido, sem reembolso e sem
// contar de novo a cada reabertura.
let s=store();
s.setItem(PENDENTES_KEY,JSON.stringify([{id:'a',grupo:'gemini',em:1000},{id:'b',grupo:'openrouter',em:2000,reconciliadoEm:3000}]));
let rec=reconciliarChamadasPendentes(s,{agora:4000});
assert.equal(rec.pendentes.length,2,'pending reconciliado não some');
assert.equal(rec.orfaosNovos,1,'só o ainda não reconciliado entra agora');
assert.equal(rec.orfaos,2);
assert.ok(lerChamadasPendentes(s).every(x=>x.reconciliadoEm),'todos marcados reconciliados');
rec=reconciliarChamadasPendentes(s,{agora:5000});
assert.equal(rec.orfaosNovos,0,'reabrir de novo não conta órfão duas vezes');
assert.equal(rec.orfaos,2);

// Outcome real: sucesso, 429, abortada e erro não viram todos "ok".
async function outcomeDe(fetchImpl,signal){
  const vistos=[];
  try{
    await callProvider({provider:'gemini',apiKey:'chave-falsa',model:'modelo-falso',prompt:'oi',
      fetchImpl,signal,onChamada:async()=>({pendenteId:'p1'}),onSolicitada:async()=>{},onResultado:(id,resultado)=>vistos.push([id,resultado])});
  }catch{}
  return vistos;
}
const resp=(status,body)=>async()=>({ok:status>=200&&status<300,status,json:async()=>body,text:async()=>JSON.stringify(body)});
assert.deepEqual(await outcomeDe(resp(200,{candidates:[{content:{parts:[{text:'ok'}]}}]})),[['p1','ok']]);
assert.deepEqual(await outcomeDe(resp(429,{error:{message:'quota'}})),[['p1','429']]);
assert.deepEqual(await outcomeDe(async()=>{throw Object.assign(new Error('abortado'),{name:'AbortError'});},AbortSignal.abort()),[['p1','abortada']]);
assert.deepEqual(await outcomeDe(async()=>{throw new Error('rede caiu');}),[['p1','erro']]);

// Benchmark: catch grava desfecho falho no contador (não some).
const contadores=criarContadoresBenchmark(); contadores.gerados=1;
await enviarEventosBenchmark([{event:'benchmark-pagina'}],{fetchImpl:async()=>{throw new Error('rede');},contadores});
assert.deepEqual(contadores,{gerados:1,enviados:0,falhos:1});

// Fiação da tela: outcome classificado no ledger e pending órfão
// reconciliado na abertura com rótulo de gasto presumido.
const chat=readFileSync('assets/chat.js','utf8');
assert.match(chat,/reconciliarChamadasPendentes\(localStorage\)/,'reconcilia pending na abertura');
assert.match(chat,/gasto presumido, desfecho desconhecido/,'rótulo honesto do órfão');
assert.match(chat,/tipo:'outcome',resultado/,'ledger recebe outcome classificado, não ok fixo');
assert.doesNotMatch(chat,/tipo:'outcome',resultado:'ok'/,'outcome não é ok fixo');
const bench=readFileSync('assets/benchmark-pagina.js','utf8');
assert.match(bench,/Falha de envio registrada/,'falha do benchmark aparece na tela');
console.log('chat-hayaku-pending-outcome-labs132 ok');
