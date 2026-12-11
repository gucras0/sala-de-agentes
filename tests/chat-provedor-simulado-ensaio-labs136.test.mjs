// Provedor simulado de ensaio (madame campo-que-decide, 11/12/2026):
// sem rede, sem chave, sem gastar requisição — injeta 2xx, 429 de
// minuto, 429 de cota diária, timeout e aba morta entre solicitada
// e desfecho, rodando a máquina de estados real (fichinhas +
// espera-cota) antes de qualquer campo com chave. Ensaio NÃO prova
// cota real, painel, Android nem qualidade: prova só a ordem
// intenção→solicitada→desfecho e o bloqueio sem regasto.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {criarProvedorSimulado,executarEnsaio,classificarDesfechoEnsaio,CENARIOS_ENSAIO}
  from '../assets/provedor-simulado-ensaio.js';
import {lerChamadasPendentes,lerContadorSolicitadas,reconciliarChamadasPendentes}
  from '../assets/fichinhas.js';

const AGORA=new Date('2030-06-01T10:00:00Z'); // dado de teste, não limiar
function memStore(){const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,
  setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),_m:m};}

test('catálogo de cenários fechado, sem rede nem chave',()=>{
  assert.deepEqual([...CENARIOS_ENSAIO].sort(),
    ['429-dia','429-minuto','aba-morta','erro-rede','ok','timeout']);
  assert.throws(()=>criarProvedorSimulado({roteiro:['inventado']}),/cenário/);
});

test('ok: intenção→solicitada→desfecho ok, pending fecha, solicitadas=1',async()=>{
  const s=memStore();
  const r=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['ok'],agora:AGORA});
  assert.equal(r.desfecho,'ok');assert.equal(r.chamadasSimuladas,1);
  assert.equal(lerChamadasPendentes(s).length,0);
  assert.equal(lerContadorSolicitadas(s,AGORA),1);
});

test('429 minuto: desfecho 429, decisão esperar (não cota-morta)',async()=>{
  const s=memStore();
  const r=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['429-minuto'],agora:AGORA,teto:4,chamadas:1});
  assert.equal(r.desfecho,'429');assert.equal(r.decisao.acao,'esperar-e-retomar');
  assert.equal(lerChamadasPendentes(s).length,0);
});

test('429 dia: cota-morta e próxima intenção recusada ANTES de registrar',async()=>{
  const s=memStore();
  const r1=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['429-dia'],agora:AGORA});
  assert.equal(r1.desfecho,'429');assert.equal(r1.decisao.acao,'cota-morta');
  const solicitadasAntes=lerContadorSolicitadas(s,AGORA);
  const r2=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['ok'],agora:AGORA});
  assert.equal(r2.desfecho,'recusada-cota-morta');
  assert.equal(r2.chamadasSimuladas,0); // nem simulada saiu
  assert.equal(lerContadorSolicitadas(s,AGORA),solicitadasAntes);
  assert.equal(lerChamadasPendentes(s).length,0); // sem intenção nova gravada
});

test('timeout: desfecho timeout, nunca ok',async()=>{
  const s=memStore();
  const r=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['timeout'],agora:AGORA});
  assert.equal(r.desfecho,'timeout');assert.equal(lerChamadasPendentes(s).length,0);
});

test('erro-rede: desfecho erro',async()=>{
  const s=memStore();
  const r=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['erro-rede'],agora:AGORA});
  assert.equal(r.desfecho,'erro');
});

test('aba morta: solicitada sem desfecho vira sem-desfecho na reabertura, nunca some',async()=>{
  const s=memStore();
  const r=await executarEnsaio({store:s,grupo:'ensaio',roteiro:['aba-morta'],agora:AGORA});
  assert.equal(r.desfecho,'sem-desfecho');
  assert.equal(lerChamadasPendentes(s)[0].estado,'solicitada'); // antes de reconciliar
  const rec=reconciliarChamadasPendentes(s,{agora:AGORA.getTime()});
  assert.equal(rec.orfaosNovos,1);
  assert.equal(rec.pendentes[0].estado,'sem-desfecho');
  const rec2=reconciliarChamadasPendentes(s,{agora:AGORA.getTime()+10**12});
  assert.equal(rec2.pendentes.length,1); // tempo não apaga nem reembolsa
  assert.equal(lerContadorSolicitadas(s,AGORA),1);
});

test('classificar: 2xx ok, 429, abortada só com sinal da pessoa',()=>{
  assert.equal(classificarDesfechoEnsaio({status:200}),'ok');
  assert.equal(classificarDesfechoEnsaio({status:429}),'429');
  assert.equal(classificarDesfechoEnsaio({erro:Object.assign(new Error('x'),{name:'AbortError'}),abortadaPelaPessoa:true}),'abortada');
  assert.equal(classificarDesfechoEnsaio({erro:Object.assign(new Error('x'),{name:'AbortError'})}),'timeout');
});
