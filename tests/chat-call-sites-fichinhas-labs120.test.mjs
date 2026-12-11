// labs120 — call sites das fichinhas (auditoria DeepSeek/Google):
// toda requisição de empresa = 1 registro ANTES do fetch. Watsonx
// faz 2 fetches (IAM + chat) e registrava 1; sem onChamada o fetch
// saía sem registro. Fetch falso contando chamadas, sem rede/relógio.
import assert from 'node:assert/strict';
import { callProvider } from '../assets/escola.js';

const resp = (obj, status = 200) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null },
  json: async () => obj,
});
function montar({ iamOk = true, chatOk = true } = {}) {
  const fetchLog = [], registros = [];
  const fetchImpl = async (url) => {
    fetchLog.push(String(url));
    if (String(url).includes('iam.cloud.ibm.com'))
      return iamOk ? resp({ access_token: 'tok-teste', expires_in: 3600 }) : resp({ errorMessage: 'iam recusou' }, 401);
    if (String(url).includes('generativelanguage'))
      return resp({ candidates: [{ content: { parts: [{ text: 'ok' }] }, finishReason: 'STOP' }] });
    if (String(url).includes('ml.cloud.ibm.com'))
      return chatOk ? resp({ choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] })
                    : resp({ errors: [{ message: 'cota' }] }, 429);
    return resp({ choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] });
  };
  // Registro anota quantos fetches já tinham saído: prova ordem antes.
  const onChamada = (meta) => registros.push({ tipo: meta?.tipo || null, fetchesAntes: fetchLog.length });
  return { fetchLog, registros, fetchImpl, onChamada };
}

// 1) gemini sucesso: 1 fetch, 1 registro tipo chat, antes do fetch
{
  const c = montar();
  const out = await callProvider({ provider: 'gemini', apiKey: 'k-teste', model: 'm', prompt: 'oi', fetchImpl: c.fetchImpl, onChamada: c.onChamada });
  assert.equal(out, 'ok');
  assert.equal(c.fetchLog.length, 1);
  assert.deepEqual(c.registros, [{ tipo: 'chat', fetchesAntes: 0 }]);
}
// 2) watsonx sucesso: 2 fetches (IAM+chat), 2 registros iam/chat
{
  const c = montar();
  const out = await callProvider({ provider: 'watson', apiKey: 'k-watson-labs120-a', model: 'ibm/granite', projectId: 'proj', prompt: 'oi', fetchImpl: c.fetchImpl, onChamada: c.onChamada });
  assert.equal(out, 'ok');
  assert.equal(c.fetchLog.length, 2);
  assert.deepEqual(c.registros, [
    { tipo: 'iam', fetchesAntes: 0 },
    { tipo: 'chat', fetchesAntes: 1 },
  ]);
  // 2b) mesma chave de novo: token IAM em cache = sem fetch IAM,
  //     então só 1 registro novo (chat) — não conta o que não saiu.
  const c2 = montar();
  await callProvider({ provider: 'watson', apiKey: 'k-watson-labs120-a', model: 'ibm/granite', projectId: 'proj', prompt: 'oi', fetchImpl: c2.fetchImpl, onChamada: c2.onChamada });
  assert.equal(c2.fetchLog.length, 1);
  assert.deepEqual(c2.registros, [{ tipo: 'chat', fetchesAntes: 0 }]);
}
// 3) watsonx IAM falha: 1 fetch, 1 registro iam, chat nem tentou
{
  const c = montar({ iamOk: false });
  await assert.rejects(
    callProvider({ provider: 'watson', apiKey: 'k-watson-labs120-b', model: 'ibm/granite', projectId: 'proj', prompt: 'oi', fetchImpl: c.fetchImpl, onChamada: c.onChamada }),
    /recusou|401/);
  assert.equal(c.fetchLog.length, 1);
  assert.deepEqual(c.registros, [{ tipo: 'iam', fetchesAntes: 0 }]);
}
// 4) watsonx chat 429: os 2 registros saíram (tentada conta)
{
  const c = montar({ chatOk: false });
  await assert.rejects(
    callProvider({ provider: 'watson', apiKey: 'k-watson-labs120-c', model: 'ibm/granite', projectId: 'proj', prompt: 'oi', fetchImpl: c.fetchImpl, onChamada: c.onChamada }));
  assert.equal(c.fetchLog.length, 2);
  assert.equal(c.registros.length, 2);
}
// 5) sem onChamada: recusa antes de qualquer fetch
{
  const c = montar();
  await assert.rejects(
    callProvider({ provider: 'gemini', apiKey: 'k-teste', model: 'm', prompt: 'oi', fetchImpl: c.fetchImpl }),
    /exige onChamada/);
  assert.equal(c.fetchLog.length, 0);
}
console.log('ok chat-call-sites-fichinhas-labs120');
