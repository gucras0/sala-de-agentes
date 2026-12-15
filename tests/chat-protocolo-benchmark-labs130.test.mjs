import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {criarProtocoloBenchmark,fecharProtocoloBenchmark,registroDebate,resumoPorVersao,textoResumoDebate,eventoAgregadoDebate} from '../assets/benchmark-debate.js';

// Pré-registro: limiar nasce antes da rodada e não muda no fechamento.
const protocolo=criarProtocoloBenchmark({repeticoesMinimas:3,falhosMaximo:0});
assert.equal(protocolo.campo,'PROTOCOLO');
assert.equal(protocolo.preRegistro,true);
assert.deepEqual(protocolo.contadores,{gerados:0,enviados:0,falhos:0});
assert.throws(()=>{protocolo.limiares.falhosMaximo=9;},TypeError);
const fechado=fecharProtocoloBenchmark(protocolo,{gerados:4,enviados:5,falhos:1});
assert.deepEqual(fechado.limiares,protocolo.limiares);
assert.deepEqual(fechado.contadores,{gerados:4,enviados:5,falhos:1});
assert.equal(fechado.veredito,'fora-do-limiar');

const reg=registroDebate({versao:'labs130',chamadas:5,chamadasApi:4,chamadasLocal:1,planejadas:5,teto:6,rodadas:2,madames:3,
  falasUteis:4,desperdicioErro:1,conclusao:'medir no aparelho',novidades:[1,.5,.4,.3],protocolo});
assert.deepEqual(reg.protocolo.contadores,{gerados:4,enviados:4,falhos:1});
assert.equal(reg.protocolo.limiares.repeticoesMinimas,3);
assert.equal(reg.protocolo.veredito,'fora-do-limiar');
assert.match(textoResumoDebate([reg]),/PROTOCOLO pré-registro.*gerados 4 · enviados 4 · falhos 1/);
assert.equal(resumoPorVersao([reg])[0].protocolo.veredito,'fora-do-limiar');
assert.equal(eventoAgregadoDebate(reg).protocoloVeredito,'fora-do-limiar');
assert.ok(!JSON.stringify(eventoAgregadoDebate(reg)).match(/gerados|enviados|falhos/));

// Fiação: protocolo criado antes do laço e entregue ao registro.
const chat=readFileSync('assets/chat.js','utf8');
assert.match(chat,/const protocoloBenchmark=criarProtocoloBenchmark\(\)/);
assert.ok(chat.indexOf('const protocoloBenchmark=')<chat.indexOf('while(tarefas.length'));
assert.match(chat,/protocolo:protocoloBenchmark/);
console.log('chat-protocolo-benchmark-labs130 ok');
