import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PENDENTES_KEY, lerChamadasPendentes, reconciliarChamadasPendentes,
  registrarChamadaComCap, confirmarChamadaPendente, marcarChamadaSolicitada, lerOrcamentoDia, lerOrcamentoBolso } from '../assets/fichinhas.js';
import { callProvider } from '../assets/escola.js';
import { ledgerEvento } from '../assets/ledger-local.js';

const store=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};

// Estado explícito (labs135): intent nasce 'intencao', solicitada
// antes do fetch; órfão solicitada reconciliado vira
// 'sem-desfecho' permanente — nunca some, nunca subtrai contador.
let s=store();
const r=registrarChamadaComCap(s,'gemini');
let pend=lerChamadasPendentes(s);
assert.equal(pend.length,1);
assert.equal(pend[0].estado,'intencao','intent não finge enviada');
marcarChamadaSolicitada(s,r.pendenteId);
const diaAntes=lerOrcamentoDia(s), bolsoAntes=lerOrcamentoBolso(s,'gemini');
let rec=reconciliarChamadasPendentes(s,{agora:Date.now()+10**12});
assert.equal(rec.pendentes[0].estado,'sem-desfecho','órfão vira sem-desfecho');
rec=reconciliarChamadasPendentes(s,{agora:Date.now()+10**13});
assert.equal(rec.pendentes.length,1,'pending não some com o tempo');
assert.equal(rec.orfaosNovos,0,'não conta órfão duas vezes');
assert.equal(lerOrcamentoDia(s),diaAntes,'pending nunca subtrai contador do dia');
assert.equal(lerOrcamentoBolso(s,'gemini'),bolsoAntes,'pending nunca subtrai bolso');

// Outcome na mesma sessão fecha o pending, mas contador NÃO volta:
// gasto presumido fica contado (sem reembolso/subtração).
s=store();
const r2=registrarChamadaComCap(s,'gemini');
assert.equal(confirmarChamadaPendente(s,r2.pendenteId),true);
assert.equal(lerChamadasPendentes(s).length,0,'outcome fecha pending em voo');
assert.equal(lerOrcamentoBolso(s,'gemini'),1,'outcome não subtrai contador');

// Lista de pending não corta em silêncio (slice(-200) apagava órfão).
s=store();
s.setItem(PENDENTES_KEY,JSON.stringify(Array.from({length:205},(_,i)=>({id:'p'+i,grupo:'g',em:i,estado:'sem-desfecho',reconciliadoEm:1}))));
registrarChamadaComCap(s,'gemini');
assert.equal(lerChamadasPendentes(s).length,206,'pending antigo não é cortado em silêncio');

// Estados de outcome: timeout é estado próprio, não erro/abortada.
async function outcomeDe(fetchImpl,signal){
  const vistos=[];
  try{await callProvider({provider:'gemini',apiKey:'chave-falsa',model:'m',prompt:'oi',
    fetchImpl,signal,onChamada:async()=>({pendenteId:'p1'}),onSolicitada:async()=>{},onResultado:(id,res)=>vistos.push([id,res])});}catch{}
  return vistos;
}
assert.deepEqual(await outcomeDe(async()=>{throw new Error('A IA demorou demais e a sala desistiu dela (timeout).');}),[['p1','timeout']],'timeout classificado');
assert.equal(ledgerEvento({tipo:'outcome',resultado:'timeout'})?.resultado,'timeout','ledger aceita timeout');
assert.equal(ledgerEvento({tipo:'pending',resultado:'sem-desfecho'})?.resultado,'sem-desfecho','ledger aceita sem-desfecho');

// Cap local rotulado na tela: neste aparelho/navegador, outra
// ferramenta/aparelho com a mesma chave não aparece, não é cota
// do provedor.
const chat=readFileSync('assets/chat.js','utf8');
assert.match(chat,/contador local neste aparelho\/navegador/,'cap rotulado local');
assert.match(chat,/outra ferramenta ou aparelho com a mesma chave não aparece aqui/,'limite do cap dito');
assert.match(chat,/não é a cota do provedor/,'cap não finge cota do provedor');
assert.match(chat,/resultado:'sem-desfecho'/,'ledger registra sem-desfecho');
console.log('chat-parte4-pending-nunca-subtrai-labs133 ok');
