import assert from 'node:assert/strict';
import { simularCoordenacaoMock } from '../assets/planner.js';
const tres=[{nick:'A',provider:'gemini'},{nick:'B',provider:'openrouter'},{nick:'C',provider:'custom',endpoint:'https://exemplo.invalid/v1'}];
const contexto=['fato1','fato2','fato3'];
let vistos=[];
let r=await simularCoordenacaoMock({madames:tres,contexto,rodadas:1,teto:4,
  modelo:'modelo-x',systemPrompt:'sistema-x',entrada:'entrada-x',
  responder:async(m)=>{vistos.push([m.baseline,m.poolVisivel.length,m.modelo,m.systemPrompt,m.entrada]);
    return 'fala util com palavras suficientes aqui mesmo';}});
assert.equal(r.saida,'custo-produzir-falas-e-coordenacao-separados-nao-valor-debate');
assert.deepEqual([r.leituraHumana.separada,r.leituraHumana.feita],[true,false]);
assert.equal(r.controles.ordem,'sequencial-pool-crescente');
assert.ok(vistos.every(x=>x[2]==='modelo-x'&&x[3]==='sistema-x'&&x[4]==='entrada-x'),'mesmo modelo/system/entrada');
// A renomeado: custo de produzir falas no mesmo teto, falas
// desiguais (única 1 × debate 3); +2 NÃO é coordenação.
let a=r.cenarios.custoProduzirFalasMesmoTeto;
assert.match(a.rotulo,/custo de produzir falas/);
assert.deepEqual([a.unica.tentadas,a.unica.falasUteis,a.debate.tentadas,a.debate.falasUteis,
  a.falasIguais,a.custoProduzirFalas.tentadasExtras],[1,1,3,3,false,2]);
assert.equal(a.custoCoordenacao,undefined,'A não se chama coordenação');
// Sequencial: contexto inicial inteiro repetido + pool crescente.
assert.deepEqual(vistos[0].slice(0,2),['unica-sequencial',3]);
assert.deepEqual(vistos.slice(1,4).map(x=>x[1]),[3,4,5],'debate sequencial pool crescente');
assert.deepEqual(a.debate.token.poolVisivelPorChamada,[3,4,5]);
assert.ok(a.custoProduzirFalas.promptCharsExtras>0,'token/prompt separado de requisição');
assert.equal(a.debate.token.estimativa,'chars/4');
assert.equal(a.debate.token.cachePrefixoMedido,false);
assert.match(r.controles.cachePrefixo,/cache hit/);
assert.match(r.controles.qualidade,/fora-do-mock/);
// B coordenação igualando falas: +2 some. Única 3/3 × debate 3/3.
let b=r.cenarios.custoCoordenacaoMesmoNumeroFalas;
assert.deepEqual([b.alvoFalas,b.unica.tentadas,b.unica.falasUteis,b.debate.tentadas,b.debate.falasUteis,b.falasIguais,b.custoCoordenacao.tentadasExtras],[3,3,3,3,3,true,0]);
assert.deepEqual(b.unica.token.poolVisivelPorChamada,[3,4,5],'única sequencial também cresce');
assert.deepEqual(b.debate.token.poolVisivelPorChamada,[3,4,5]);
assert.equal(b.custoCoordenacao.promptCharsExtras,0,'mesmo prompt sequencial, token igual neste mock');
assert.equal(r.custoCoordenacao.tentadasExtras,0,'topo é B coordenação, não A');
// Batch: A falas desiguais; B única 3 chamadas × debate batch 1.
r=await simularCoordenacaoMock({madames:tres,contexto,rodadas:1,teto:4,batch:true,
  responder:async(m)=>m.baseline.startsWith('unica')?'resposta unica util aqui':
    '=== A ===\nvoz um\n=== B ===\nvoz dois\n=== C ===\nvoz tres'});
assert.deepEqual([r.cenarios.custoProduzirFalasMesmoTeto.custoProduzirFalas.tentadasExtras,
  r.cenarios.custoCoordenacaoMesmoNumeroFalas.unica.tentadas,
  r.cenarios.custoCoordenacaoMesmoNumeroFalas.debate.tentadas,
  r.cenarios.custoCoordenacaoMesmoNumeroFalas.falasIguais,
  r.cenarios.custoCoordenacaoMesmoNumeroFalas.custoCoordenacao.tentadasExtras],[0,3,1,true,-2]);
// Falha separada, sem fingir falas iguais.
r=await simularCoordenacaoMock({madames:tres,contexto,rodadas:1,teto:4,
  responder:async(m)=>{if(m.baseline.startsWith('unica'))throw {tipo:'cota'};return 'fala util do debate aqui';}});
assert.deepEqual([r.unica.uteis,r.unica.desperdicioCota,r.debate.uteis,
  r.cenarios.custoCoordenacaoMesmoNumeroFalas.falasIguais],[0,3,3,false]);
console.log('chat-baseline-coordenacao-labs110 ok');
