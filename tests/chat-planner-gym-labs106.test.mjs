import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planejarConversa, outraEmpresaLivrePlano, simularDebateMock, simularCascataMock } from '../assets/planner.js';

const tres=[{nick:'A',provider:'gemini'},{nick:'B',provider:'openrouter'},{nick:'C',provider:'custom',endpoint:'https://exemplo.invalid/v1'}];
// Padrão econômico por construção: 1 rodada, teto 4, 3 planejadas.
let plano=planejarConversa({logadas:tres});
assert.deepEqual([plano.rodadas,plano.teto,plano.planejadas,plano.batch],[1,4,3,false]);
plano=planejarConversa({logadas:tres,rodadas:2,teto:6});
assert.equal(plano.planejadas,6);
plano=planejarConversa({logadas:tres,rodadas:2,teto:6,batch:true});
assert.deepEqual([plano.batch,plano.planejadas],[true,2]);
// Cota morta/cooldown/bloqueada fora sem gastar; custom é outro bolso.
plano=planejarConversa({logadas:[tres[0],{...tres[1],cotaMorta:true},{...tres[2],cooldownAte:Date.now()+60000}],orcamentosBolso:{'gemini|':500}});
assert.deepEqual(plano.disponiveis,[0]); // labs148: cota morta/cooldown saem; contador local não bloqueia
assert.equal(outraEmpresaLivrePlano({logadas:tres,atual:0}),true);
assert.equal(outraEmpresaLivrePlano({logadas:[tres[0]],atual:0}),false);

// Laboratório mock, zero API: 1/4 × 2/6 × batch.
const fala=async(m,pool)=>'fala nova de '+m.nick+' sobre o assunto com palavras suficientes aqui';
let r=await simularDebateMock({madames:tres,rodadas:1,teto:4,responder:fala});
assert.deepEqual([r.tentadas,r.uteis,r.falasUteis],[3,3,3]);
r=await simularDebateMock({madames:tres,rodadas:2,teto:6,responder:fala});
assert.deepEqual([r.tentadas,r.uteis,r.falasUteis],[6,6,6]);
r=await simularDebateMock({madames:tres,rodadas:1,teto:4,batch:true,
  responder:async()=>'=== A ===\nprimeira voz representada\n=== B ===\nsegunda voz representada\n=== C ===\nterceira voz representada'});
assert.deepEqual([r.tentadas,r.uteis,r.falasUteis],[1,1,3],'batch: 1 requisição útil, 3 falas');
// Falha conta separada: cota, erro, formato batch.
r=await simularDebateMock({madames:tres,rodadas:1,teto:4,responder:async(m)=>{
  if(m.nick==='A')throw {tipo:'cota'}; if(m.nick==='B')throw new Error('rede'); return 'ok fala valida aqui';}});
assert.deepEqual([r.tentadas,r.uteis,r.desperdicioCota,r.desperdicioErro],[3,1,1,1]);
r=await simularDebateMock({madames:tres,rodadas:1,teto:4,batch:true,responder:async()=>'sem formato nenhum'});
assert.deepEqual([r.tentadas,r.uteis,r.desperdicioFormato],[1,0,1]);
// Rodada cega: mesma contagem, pool da rodada escondido.
const vistos=[];
r=await simularDebateMock({madames:tres,rodadas:1,teto:4,cega:true,
  responder:async(m,pool)=>{vistos.push(pool.length);return fala(m,pool);}});
assert.deepEqual(vistos,[0,0,0]); assert.equal(r.tentadas,3);
// chat.js usa planner (e não chama função sem import, bug labs105).
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(chat.includes("from './planner.js?v="),'planner importado');
assert.ok(chat.includes('planejarConversa({logadas:agentesPlano.map'),'planner no caminho principal');
assert.ok(!chat.includes('chamadasPlanejadasEconomia({'),'sem chamada sem import');
const planner=readFileSync(new URL('../assets/planner.js',import.meta.url),'utf8');
assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|document\.|localStorage/.test(planner),'planner puro sem rede/DOM');
// Cascata: porteiro local 0 chamada × barato+escalada; total soma.
const casc=simularCascataMock({itens:[
  {texto:'alpha beta gamma delta epsilon zeta eta theta',anteriores:[]},
  {texto:'alpha beta gamma delta epsilon zeta eta theta',anteriores:['alpha beta gamma delta epsilon zeta eta theta'],confiancaBaixa:true},
  {texto:'iotaa kappaa lambdaa omicronn sigmaa taauu',anteriores:[],confiancaBaixa:true}]});
assert.deepEqual(casc.porteiroLocal,{chamadasPorteiro:0,barato:3,forte:1,total:4});
assert.deepEqual(casc.cascataModelo,{barato:3,forte:2,total:5});
assert.deepEqual(casc.forteSempre,{forte:3,total:3});
assert.equal(casc.economizaRequisicaoBruta,false,'escalada não finge economia de requisição');
// Dublê manual callProvider (DeepSeek): vazio 200, 429+outra livre.
r=await simularDebateMock({madames:tres,rodadas:1,teto:4,responder:async()=>'   '});
assert.deepEqual([r.tentadas,r.uteis,r.desperdicioErro],[3,0,3],'vazio 200 não é útil');
let chamadas429=0;
r=await simularDebateMock({madames:tres,rodadas:1,teto:4,batch:true,responder:async(m)=>{
  chamadas429++; if(m.nick==='A')throw {tipo:'cota'};
  return '=== A ===\nvoz um representada\n=== B ===\nvoz dois representada\n=== C ===\nvoz tres representada';}});
assert.deepEqual([r.tentadas,r.uteis,r.falasUteis,r.desperdicioCota],[2,1,3,1],'429 na primeira, segunda livre assume mesma rodada no teto');
assert.equal(planejarConversa({logadas:tres,orcamentosBolso:{'gemini|':500}}).disponiveis.length,3,'labs148: contador local não tira ninguém');
assert.equal(planejarConversa({logadas:tres}).planejadas,3,'default 1/4 planned 3');
assert.equal(planejarConversa({logadas:tres,rodadas:2,teto:6}).planejadas,6,'2/6 planned 6');
console.log('chat-planner-gym-labs106 ok');
