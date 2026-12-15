import assert from 'node:assert/strict';
import { planejarConversa, simularCamadasMock, repeticaoIntencaoLocalMock } from '../assets/planner.js';
const tres=[{nick:'A',provider:'gemini'},{nick:'B',provider:'openrouter'},{nick:'C',provider:'custom',endpoint:'https://exemplo.invalid/v1'}];
// Aviso 80% não bloqueia.
let p=planejarConversa({logadas:tres,capDia:500,orcamentosBolso:{'gemini|':399}});
assert.deepEqual([p.avisosCap80.length,p.avisosCap80[0].bloqueia,p.planejadas],[1,false,3]);
// Sub-orçamento esgotado pula madame, bolso segue, só normal.
let r=await simularCamadasMock({madames:tres,contexto:['fato um','fato dois','fato tres'],teto:4,
  gastoPorMadame:{A:2},responder:async()=>({texto:'fala util nova aqui',latenciaMs:10})});
assert.deepEqual([r.benchmark.requisicoes.tentadas,r.benchmark.requisicoes.puladasSub,r.topologia.economiaRequisicao],[2,1,false]);
assert.ok(r.benchmark.tokens.entradaEstimados>=0);
// Teto latência desperdiça, não conta útil.
r=await simularCamadasMock({madames:tres.slice(0,1),teto:4,tetoLatenciaMs:100,
  responder:async()=>({texto:'tarde demais',latenciaMs:200})});
assert.deepEqual([r.benchmark.requisicoes.uteis,r.benchmark.requisicoes.desperdicioLatencia],[0,1]);
// Repetição intenção local.
assert.equal(repeticaoIntencaoLocalMock({falas:['economizar fichinha agora sempre','economizar fichinha agora sempre']}).parar,true);
console.log('chat-camadas-labs113 ok');
