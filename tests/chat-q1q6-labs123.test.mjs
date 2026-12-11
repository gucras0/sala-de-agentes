// Q1–Q6 (auditoria 11/12/2026): CapLocalError reconhecido, calls
// não conta bloqueada, storage que não salvou lança, idle longo no
// carregar, aviso "baixando de novo". Determinístico, sem rede.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registrarChamadaComCap } from '../assets/fichinhas.js';
import { criarClienteMadameLocal } from '../assets/madame-local.js';
const store=(full=false)=>{const m=new Map();return{getItem:k=>m.get(k)??null,
  setItem:(k,v)=>{if(full)throw new Error('QuotaExceeded');m.set(k,v);}};};
// Q1: erro de cap carrega code CAP_LOCAL (chat reconhece) + name
{const s=store();registrarChamadaComCap(s,'g',{capDia:1,capJanela:99});
 assert.throws(()=>registrarChamadaComCap(s,'g',{capDia:1,capJanela:99}),
   e=>e.name==='CapLocalError'&&e.code==='CAP_LOCAL');}
// Q1/Q2: storage cheio lança StorageNaoSalvouError, não mente "salvou"
{const s=store(true);
 assert.throws(()=>registrarChamadaComCap(s,'g',{capDia:99,capJanela:99}),
   e=>e.name==='StorageNaoSalvouError'&&/storage não salvou/.test(e.message));}
// Q1: chat reconhece CapLocalError/Storage e pré-checa antes de calls++
{const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
 assert.match(chat,/e\.name==='CapLocalError'/,'chat reconhece CapLocalError');
 assert.match(chat,/StorageNaoSalvouError/,'chat reconhece storage não salvou');
 const pre=chat.indexOf('pulada sem gastar chamada, outra assume');
 const inc=chat.indexOf('calls++; if(ehMadameLocal(k))');
 assert.ok(pre>0&&inc>0&&pre<inc,'pré-checagem de cap antes de calls++');
 assert.match(chat,/baixando de novo/,'aviso cache despejado na Sala');}
// Q4: idle no carregar é longo (10x gerar), mas dispara se mudo
function relogio(){let t=0,id=0;const f=new Map();return{
 agendar:(fn,ms)=>{const k=++id;f.set(k,{fn,q:t+ms});return k;},
 cancelar:k=>f.delete(k),
 avancar:ms=>{t+=ms;for(const[k,v]of[...f])if(v.q<=t){f.delete(k);v.fn();}} };}
class Mudo{static ultimo;constructor(){Mudo.ultimo=this;}postMessage(){}terminate(){this.morto=true;}}
{const r=relogio();
 const c=criarClienteMadameLocal({WorkerImpl:Mudo,ociosoMs:1000,...r});
 const p=c.carregar('smollm2-360m');await Promise.resolve();await Promise.resolve();
 const esperado=assert.rejects(p,e=>e.name==='IdleTimeoutError');
 r.avancar(1000); // teto do gerar NÃO mata o carregar
 assert.equal(Mudo.ultimo.morto,undefined);
 r.avancar(9000); // 10x: mudo total mata e libera a fila
 await esperado;assert.equal(Mudo.ultimo.morto,true);}
console.log('q1q6 labs123 ok');
