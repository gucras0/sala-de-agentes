import assert from 'node:assert/strict';
import { autoAjustePromptLocal, parseVozesToleranteMock, resumoCanaisLocalMock,
  classificarGovernancaMock, realocarOrcamentoMock, simularGovernancaMock } from '../assets/planner.js';
// Auto-ajuste local por novidade: 0 chamada extra.
let a=autoAjustePromptLocal({promptBase:'base',falas:['alpha beta gamma delta epsilon zeta','alpha beta gamma delta epsilon zeta']});
assert.deepEqual([a.chamadasExtras,a.ajustou,a.paradaPrimaria],[0,true,'teto']);
assert.match(a.prompt,/fato novo/);
// Parse isolado tolerante, sem ligar real.
assert.deepEqual(parseVozesToleranteMock('**A**\num\nB:\ndois\n### C\ntres',['A','B','C']).map(x=>x.nome),['A','B','C']);
assert.equal(parseVozesToleranteMock('sem formato',['A','B']),null);
// Canal privado fora do resumo público local.
let c=resumoCanaisLocalMock({publico:['publico'],privado:['segredo']});
assert.deepEqual([c.chamadasExtras,c.publicoResumo,c.privadoForaDoResumo],[0,'publico',true]);
// Planner classifica local.
assert.equal(classificarGovernancaMock({entrada:'oi'}).modo,'uma-resolve');
assert.equal(classificarGovernancaMock({entrada:'audite e compare o risco'}).modo,'debate');
// Realoca só mesmo bolso, sem furar cap.
let r=realocarOrcamentoMock({bolsos:{gemini:10,custom:10},gasto:{gemini:498,custom:0},capDia:500});
assert.deepEqual([r.bolsos.gemini.realocavelMesmoBolso,r.bolsos.gemini.furaCap,r.realocaEntreBolsos],[2,false,false]);
// Confiança novidade bloqueia terceira; teto primário.
const tres=[{nick:'A',provider:'gemini'},{nick:'B',provider:'openrouter'},{nick:'C',provider:'custom'}];
let g=await simularGovernancaMock({madames:tres,entrada:'audite compare risco decida',teto:4,
  responder:async()=>'alpha beta gamma delta epsilon zeta eta theta'});
assert.deepEqual([g.tentadas,g.bloqueadasConfianca,g.ligadoReal],[2,1,false]);
g=await simularGovernancaMock({madames:tres,entrada:'oi',teto:4,responder:async()=>'resposta util aqui'});
assert.deepEqual([g.classe.modo,g.tentadas],[ 'uma-resolve',1]);
console.log('chat-governanca-mock-labs111 ok');
