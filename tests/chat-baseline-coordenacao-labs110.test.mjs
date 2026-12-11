import assert from 'node:assert/strict';
import { simularCoordenacaoMock } from '../assets/planner.js';
const tres=[{nick:'A',provider:'gemini'},{nick:'B',provider:'openrouter'},{nick:'C',provider:'custom',endpoint:'https://exemplo.invalid/v1'}];
const contexto=['fato1','fato2','fato3'];
let vistos=[];
let r=await simularCoordenacaoMock({madames:tres,contexto,rodadas:1,teto:4,
  modelo:'modelo-x',systemPrompt:'sistema-x',entrada:'entrada-x',
  responder:async(m)=>{vistos.push([m.baseline,m.poolVisivel.length,m.modelo,m.systemPrompt,m.entrada]);
    return 'fala util com palavras suficientes aqui mesmo';}});
assert.equal(r.saida,'custo-coordenacao-nao-valor-debate');
assert.deepEqual([r.leituraHumana.separada,r.leituraHumana.feita],[true,false]);
assert.ok(vistos.every(x=>x[2]==='modelo-x'&&x[3]==='sistema-x'&&x[4]==='entrada-x'),'mesmo modelo/system/entrada');
// A mesmo teto: única 1, debate 3, custo +2.
let a=r.cenarios.mesmoTetoRequisicoes;
assert.deepEqual([a.unica.tentadas,a.debate.tentadas,a.custoCoordenacao.tentadasExtras],[1,3,2]);
assert.deepEqual(vistos[0].slice(0,2),['unica-pool-inteiro',3]);
assert.deepEqual(vistos.slice(1,4).map(x=>x[1]),[1,1,1],'pool fatiado');
// B mesmo número falas: única 3 chamadas/3 falas, debate 3/3, custo 0.
let b=r.cenarios.mesmoNumeroFalas;
assert.deepEqual([b.alvoFalas,b.unica.tentadas,b.unica.falasUteis,b.debate.tentadas,b.debate.falasUteis,b.falasIguais,b.custoCoordenacao.tentadasExtras],[3,3,3,3,3,true,0]);
// Batch: A custo requisição 0; B única 3 chamadas × debate batch 1, falas 3=3.
r=await simularCoordenacaoMock({madames:tres,contexto,rodadas:1,teto:4,batch:true,
  responder:async(m)=>m.baseline.startsWith('unica')?'resposta unica util aqui':
    '=== A ===\nvoz um\n=== B ===\nvoz dois\n=== C ===\nvoz tres'});
assert.deepEqual([r.cenarios.mesmoTetoRequisicoes.custoCoordenacao.tentadasExtras,
  r.cenarios.mesmoNumeroFalas.unica.tentadas,r.cenarios.mesmoNumeroFalas.debate.tentadas,
  r.cenarios.mesmoNumeroFalas.falasIguais,r.cenarios.mesmoNumeroFalas.custoCoordenacao.tentadasExtras],[0,3,1,true,-2]);
// Falha separada, sem fingir falas iguais.
r=await simularCoordenacaoMock({madames:tres,contexto,rodadas:1,teto:4,
  responder:async(m)=>{if(m.baseline.startsWith('unica'))throw {tipo:'cota'};return 'fala util do debate aqui';}});
assert.deepEqual([r.unica.uteis,r.unica.desperdicioCota,r.debate.uteis,r.cenarios.mesmoNumeroFalas.falasIguais],[0,1,3,false]);
console.log('chat-baseline-coordenacao-labs110 ok');
