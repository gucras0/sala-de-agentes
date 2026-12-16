// Ticket #130 do Tradutor, mesma causa na Sala: modelo
// SambaNova salvo fora da lista atual do relay tomava 400.
// completarAgenteAutomatico migra para gpt-oss-120b; modelo da
// lista atual fica como a pessoa escolheu.
import assert from 'node:assert/strict';
import { completarAgenteAutomatico } from '../assets/chat.js';

const antigo = completarAgenteAutomatico(
  { provider: 'sambanova', model: 'Meta-Llama-3.3-70B-Instruct' });
assert.equal(antigo.model, 'gpt-oss-120b',
  'modelo antigo migra para o padrao do relay');
assert.match(antigo.endpoint, /sala-sambanova-relay/);

const atual = completarAgenteAutomatico(
  { provider: 'sambanova', model: 'GLM-5.3' });
assert.equal(atual.model, 'GLM-5.3', 'modelo atual nao e trocado');

const semModelo = completarAgenteAutomatico({ provider: 'sambanova' });
assert.equal(semModelo.model, 'gpt-oss-120b');
console.log('ticket130-sambanova-modelo-salvo ok');
