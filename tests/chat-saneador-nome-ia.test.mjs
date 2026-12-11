// Campo 11/12/2026 03:40: log labs102 mutilado pelo saneador —
// "Claude:**", "Qwen:**", "OpenAI:**" e "gemini:1" viraram
// [chave apagada]. Nome de IA + dois-pontos + palavra comum não é
// chave; marcador e chave plausível continuam apagados.
import assert from 'node:assert/strict';
import { sanitizeTicket } from '../assets/chat.js';
import { sanitizeIrcLine } from '../assets/irc.js';

const texto = [
  '- **Claude:** você já leu o README',
  '- **Qwen:** vocês só leem o colado',
  '- **OpenAI:** input à prova de reset',
  'provedor só ID contado (`gemini=1`; nome digitado vira custom)',
  'gemini:1 na contagem antiga também é texto',
].join('\n');
assert.equal(sanitizeTicket(texto), texto, 'nome de IA preservado no ticket/log');
assert.ok(sanitizeIrcLine('OpenAI:** texto comum').includes('OpenAI:'),
  'nome de IA preservado no IRC');

const sujo = 'marcador AIzaTESTE-FAKE-123 e gemini:AIzaSyA1234567890abcd ' +
  'qwen:AbCd1234EfGh5678IjKl azure:RECURSO/DEPLOYMENT:CHAVE1234567890abcd ' +
  'Bearer abcdefghij1234567890';
const limpo = sanitizeTicket(sujo);
for (const vazou of ['TESTE-FAKE', 'AIzaSyA', 'AbCd1234', 'RECURSO', 'abcdefghij1234567890'])
  assert.ok(!limpo.includes(vazou), 'não vaza: ' + vazou);
assert.ok(limpo.includes('[chave apagada]'));
assert.ok(!sanitizeIrcLine('qwen:AbCd1234EfGh5678IjKl').includes('AbCd1234'),
  'chave plausível apagada no IRC');

console.log('chat-saneador-nome-ia ok');
