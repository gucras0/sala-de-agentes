// Campo labs79 11/12/2026 04:47: disparador chamou 6 madames, todas
// erraram; o erro da OpenAI trouxe fragmento mascarado da chave
// (início****fim) e ele foi pro log copiado. Fragmento de chave é
// dado da chave: apaga no ticket/log e no IRC, e o erro já entra
// limpo na tela (sanitizeTicket no catch). Fragmentos aqui são
// inventados, nunca o real.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sanitizeTicket } from '../assets/chat.js';
import { sanitizeIrcLine } from '../assets/irc.js';

const erros = [
  'erro Madame OpenAI: Incorrect API key provided: ab12cd34' + '*'.repeat(20) + 'wxyz. You can find your API key at https://platform.openai.com/account/api-keys.',
  'erro: Invalid API key: zz99yy88' + '*'.repeat(12) + 'qq11',
  'erro: chave inválida: mn34op56' + '•'.repeat(10) + 'st78',
  'erro NVIDIA: nvapi-ABCDEFGHIJ1234567890 recusada',
  'erro: pplx-ABCDEFGHIJ1234567890 e hf_ABCDEFGHIJ1234567890',
];
for (const e of erros) {
  for (const limpo of [sanitizeTicket(e), sanitizeIrcLine(e)]) {
    for (const vazou of ['ab12cd34', 'wxyz', 'zz99yy88', 'qq11', 'mn34op56', 'st78',
      'nvapi-ABCD', 'pplx-ABCD', 'hf_ABCD'])
      assert.ok(!limpo.includes(vazou), 'não vaza fragmento: ' + vazou + ' em ' + limpo);
    assert.ok(limpo.includes('[chave apagada]'), 'marca a remoção: ' + limpo);
  }
}

// Texto comum continua inteiro: nome de IA, negrito markdown e erro
// sem fragmento (Mistral/Gemini/NVIDIA do mesmo campo) não mutilam.
const comuns = [
  '- **Claude:** você já leu o README',
  'erro Madame Mistral: Invalid API Key',
  'erro Madame Gemini: This model is currently experiencing high demand.',
  'erro Madame GLM: NVIDIA não respondeu do navegador (conexão ou bloqueio CORS).',
];
for (const t of comuns) assert.equal(sanitizeTicket(t), t, 'texto comum preservado: ' + t);

// Erro limpo na origem: nenhum catch joga e.message cru na tela/log.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.ok(!/say\('sistema','erro[^']*': '\+e\.message/.test(chat),
  'catch da conversa/sumarizadora sanitiza o erro');
assert.ok(chat.includes("sanitizeTicket(e.message)"), 'sanitizeTicket aplicado no erro');

console.log('chat-saneador-fragmento-erro ok');
