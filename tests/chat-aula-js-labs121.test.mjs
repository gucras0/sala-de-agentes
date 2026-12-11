// Aula JS 11/12/2026: cap lança no registro + ociosidade local.
// Determinístico: store falso, worker falso, relógio falso.
import assert from 'node:assert/strict';
import { registrarChamadaComCap, lerOrcamentoBolso, lerJanelaChamadas } from '../assets/fichinhas.js';
import { criarClienteMadameLocal } from '../assets/madame-local.js';
const store=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
// cap bolso: 2 ok, 3ª lança e NÃO registra
{const s=store();registrarChamadaComCap(s,'g',{capDia:2,capJanela:99});
 registrarChamadaComCap(s,'g',{capDia:2,capJanela:99});
 assert.throws(()=>registrarChamadaComCap(s,'g',{capDia:2,capJanela:99}),/teto do dia/);
 assert.equal(lerOrcamentoBolso(s,'g'),2);assert.equal(lerJanelaChamadas(s),2);
 // outro bolso não bloqueia junto
 registrarChamadaComCap(s,'outro',{capDia:2,capJanela:99});}
// cap janela lança
{const s=store();registrarChamadaComCap(s,'g',{capDia:99,capJanela:1});
 assert.throws(()=>registrarChamadaComCap(s,'g',{capDia:99,capJanela:1}),/última hora/);}
// ociosidade: worker mudo no gerar -> IdleTimeout, worker morto
function relogio(){let t=0,id=0;const f=new Map();return{
 agendar:(fn,ms)=>{const k=++id;f.set(k,{fn,q:t+ms});return k;},
 cancelar:k=>f.delete(k),
 avancar:ms=>{t+=ms;for(const[k,v]of[...f])if(v.q<=t){f.delete(k);v.fn();}} };}
class W{static ultimo;constructor(){this.posted=[];W.ultimo=this;}
 postMessage(m){this.posted.push(m);
  if(m.tipo==='carregar')queueMicrotask(()=>this.onmessage({data:{id:m.id,tipo:'ok',texto:'ok'}}));
  if(m.tipo==='gerar'&&W.responde)queueMicrotask(()=>{
    this.onmessage({data:{id:m.id,tipo:'progresso',fase:'prefill'}});
    this.onmessage({data:{id:m.id,tipo:'ok',texto:'oi'}});});}
 terminate(){this.morto=true;}}
{const r=relogio();W.responde=false;
 const c=criarClienteMadameLocal({WorkerImpl:W,ociosoMs:30000,...r});
 await c.carregar('smollm2-360m');
 const p=c.gerar({prompt:'oi'});await Promise.resolve();await Promise.resolve();const esperado=assert.rejects(p,e=>e.name==='IdleTimeoutError');
 r.avancar(30000);await esperado;assert.equal(W.ultimo.morto,true);}
// sinal de vida reseta: progresso antes do teto, resposta ok
{const r=relogio();W.responde=true;
 const c=criarClienteMadameLocal({WorkerImpl:W,ociosoMs:30000,...r});
 await c.carregar('smollm2-360m');
 assert.equal(await c.gerar({prompt:'oi'}),'oi');}
console.log('aula-js labs121 ok');
