// Qwen 16/12/2026: auditoria apontou provaLeitura sem grupo de
// captura e fila sem escapes — conferido no código local, era
// falso positivo do extrator dela, que comeu as barras
// invertidas do arquivo real. Este teste nomeado trava o
// comportamento certo para a próxima auditoria não reabrir.
import assert from 'node:assert/strict';
import { provaLeitura, criarFilaLeitura, atualizarFilaLeitura }
  from '../assets/swarm-army.js';

const material = 'SWARM-QWEN-19\nRecebido: Tradutor v1.1.330 publicado, '
  + 'Sala labs162 publicada, campo frio no Moto G15 não provado ainda.';

// Grupo de captura existe: trecho literal volta e bate.
const prova = provaLeitura(
  'PROVA-LEITURA: "Tradutor v1.1.330 publicado, Sala labs162 publicada"',
  material);
assert.equal(prova.ok, true, 'trecho literal aprova: ' + prova.motivo);
assert.equal(prova.trecho,
  'Tradutor v1.1.330 publicado, Sala labs162 publicada');

// Sem prova, genérico ou inventado: NÃO LIDO, sem exceção.
assert.equal(provaLeitura('li tudo, confia', material).ok, false);
assert.equal(provaLeitura(
  'PROVA-LEITURA: "assunto recebido pacote responda tarefa agora"',
  material).ok, false, 'abertura genérica não prova leitura');
assert.equal(provaLeitura(
  'PROVA-LEITURA: "trecho inventado que nao esta no material mandado"',
  material).ok, false, 'trecho inventado não prova leitura');
assert.equal(provaLeitura(
  'PROVA-LEITURA: "curto demais"', material).ok, false,
  'trecho abaixo de 24 caracteres não prova');

// Fila: escapes reais aceitam lista e "Leitura:", item com
// caractere de regex não quebra, IMPOSSÍVEL exige motivo e
// LIDO declarado sem prova que bate volta para NÃO LIDO.
let fila = criarFilaLeitura(['pacote da mula', 'assets/chat.js (raw)']);
fila = atualizarFilaLeitura(fila,
  '- pacote da mula = LIDO\n- assets/chat.js (raw) = IMPOSSÍVEL',
  'Madame Qwen', material);
assert.equal(fila[0].estado, 'NÃO LIDO',
  'LIDO sem prova que bate não fecha');
assert.equal(fila[1].estado, 'NÃO LIDO',
  'IMPOSSÍVEL sem motivo não fecha');

fila = atualizarFilaLeitura(fila,
  'Leitura: assets/chat.js (raw) = IMPOSSÍVEL — raw não abriu no aparelho\n'
  + 'PROVA-LEITURA: "campo frio no Moto G15 não provado ainda"',
  'Madame Qwen', material);
assert.equal(fila[0].estado, 'LIDO', 'prova aprovada fecha a mula');
assert.equal(fila[1].estado, 'IMPOSSÍVEL',
  'IMPOSSÍVEL com motivo fecha, item com regex escapado');

console.log('chat-qwen-prova-fila-20261216 ok');
