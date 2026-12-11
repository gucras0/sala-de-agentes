import assert from 'node:assert';
import { NVIDIA_MODELOS, NVIDIA_CATALOGO_META, validarModeloNVIDIA, diffCatalogoNVIDIA, aplicarDiffAprovadoNVIDIA, serializarCatalogoNVIDIA, desserializarCatalogoNVIDIA, buscarModelosNVIDIA, modeloNVIDIAConferido } from '../assets/nvidia-catalogo.js';

assert.equal(NVIDIA_CATALOGO_META.fonte,'https://build.nvidia.com/models');
assert.equal(NVIDIA_CATALOGO_META.checagemPropostaDias,7);
assert.ok(validarModeloNVIDIA(NVIDIA_MODELOS[0]).ok);
assert.ok(!validarModeloNVIDIA({id:'inventado',nome:'X',pagina:'https://exemplo.com/x'}).ok);
const candidato=[
 ...NVIDIA_MODELOS.slice(1),
 {id:'novo/modelo-conferido',nome:'Novo',pagina:'https://build.nvidia.com/novo/modelo-conferido'},
 {id:'ruim/sem-fonte',nome:'Ruim',pagina:'https://exemplo.com/ruim'},
];
const diff=diffCatalogoNVIDIA(NVIDIA_MODELOS,candidato);
assert.deepEqual(diff.novos.map(m=>m.id),['novo/modelo-conferido']);
assert.deepEqual(diff.sumiram.map(m=>m.id),[NVIDIA_MODELOS[0].id]);
assert.equal(diff.rejeitados.length,1);
// sem aprovação humana nada muda
let r=aplicarDiffAprovadoNVIDIA(NVIDIA_MODELOS,candidato,{});
assert.equal(r.modelos.length,NVIDIA_MODELOS.length);
assert.ok(!r.modelos.some(m=>m.id==='novo/modelo-conferido'));
// aprovado: novo entra, sumido marcado e não apagado, busca esconde sumido
r=aplicarDiffAprovadoNVIDIA(NVIDIA_MODELOS,candidato,{aprovarNovos:['novo/modelo-conferido'],aprovarSumidos:[NVIDIA_MODELOS[0].id],hoje:'2026-12-18'});
assert.ok(r.modelos.some(m=>m.id==='novo/modelo-conferido'&&m.status==='ativo'));
const sumido=r.modelos.find(m=>m.id===NVIDIA_MODELOS[0].id);
assert.equal(sumido.status,'sumiu'); assert.equal(sumido.sumiuEm,'2026-12-18');
assert.ok(!buscarModelosNVIDIA('',r.modelos).some(m=>m.id===sumido.id));
assert.ok(buscarModelosNVIDIA('',r.modelos,{incluirSumidos:true}).some(m=>m.id===sumido.id));
assert.ok(!modeloNVIDIAConferido(sumido.id,r.modelos));
// cache leve ida e volta dentro do teto
const texto=serializarCatalogoNVIDIA(r.modelos);
assert.ok(new TextEncoder().encode(texto).length<=NVIDIA_CATALOGO_META.cacheMaxBytes);
assert.deepEqual(desserializarCatalogoNVIDIA(texto).map(m=>m.id),r.modelos.map(m=>m.id));
console.log('chat-nvidia-showroom ok');
