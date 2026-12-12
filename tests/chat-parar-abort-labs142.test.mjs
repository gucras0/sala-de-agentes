// labs142: ponto cego Google — Parar tudo aborta chamada em voo?
// Auditoria do código real (labs141): conversa/benchmark das
// madames/resumo passavam signal (abortAtual) até o fetch, e a
// madame local (stream no worker) recebia 'interromper' + watchdog.
// Furos: benchmark de chaves (todas em paralelo), IA organiza a
// interface, abrir arquivo do GitHub e consulta de cota rodavam
// SEM signal do Parar tudo — e com o botão Parar desabilitado,
// porque running=false. Mock sem rede/chave: prova o que já
// abortava e barra o que não abortava.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { criarRegistroAbortos } from '../assets/chat.js';
import { callProvider } from '../assets/escola.js';
import { criarClienteMadameLocal, MODELO_LOCAL_PADRAO } from '../assets/madame-local.js';

// Registro de abortos em voo: Parar aborta TODOS os vivos;
// liberado sai do registro e não é abortado depois.
{
  assert.equal(typeof criarRegistroAbortos, 'function', 'registro de abortos existe');
  const reg = criarRegistroAbortos();
  const a = reg.novo(), b = reg.novo(), c = reg.novo();
  assert.equal(reg.tamanho, 3);
  reg.liberar(c);
  assert.equal(reg.abortarTodos(), 2, 'aborta só os vivos');
  assert.ok(a.signal.aborted && b.signal.aborted, 'em voo abortados');
  assert.ok(!c.signal.aborted, 'liberado não aborta');
  assert.equal(reg.tamanho, 0, 'registro esvazia no Parar');
}

// Já abortava (conversa/benchmark/resumo): signal externo chega
// no fetch, abort no meio sobe AbortError (nunca CORS) e o
// desfecho registrado é 'abortada', sem bloquear a madame.
{
  const ctl = new AbortController();
  let outcome = null, viuSignal = false;
  const fetchImpl = (url, opts) => new Promise((res, rej) => {
    viuSignal = !!opts.signal;
    opts.signal.addEventListener('abort', () =>
      rej(Object.assign(new Error('The operation was aborted'), { name: 'AbortError' })));
    setTimeout(() => ctl.abort(), 5);
  });
  await assert.rejects(
    callProvider({ provider: 'gemini', apiKey: 'chave-inventada', prompt: 'oi',
      signal: ctl.signal, fetchImpl,
      onChamada: async () => ({ pendenteId: 'p1' }),
      onSolicitada: async () => {},
      onResultado: async (id, r) => { outcome = r; } }),
    e => e.name === 'AbortError' && !/CORS|não respondeu/.test(e.message));
  assert.ok(viuSignal, 'fetch recebeu signal');
  assert.equal(outcome, 'abortada');
}

// Já abortava (local/stream): abort posta 'interromper' no worker
// e rejeita quem chamou na hora, sem API externa.
{
  class WorkerFalso {
    static ultimo = null;
    constructor() { this.msgs = []; WorkerFalso.ultimo = this; }
    postMessage(m) {
      this.msgs.push(m);
      queueMicrotask(() => {
        if (m.tipo === 'carregar') this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'carregada' } });
        // gerar: nunca responde (stream em voo); só o abort resolve
      });
    }
    terminate() {}
  }
  const cliente = criarClienteMadameLocal({ WorkerImpl: WorkerFalso, workerUrl: 'x', watchdogAbortMs: 10, ociosoMs: 50 });
  await cliente.carregar(MODELO_LOCAL_PADRAO);
  const ctl = new AbortController();
  const pendente = cliente.gerar({ prompt: 'demora', signal: ctl.signal });
  await Promise.resolve();
  ctl.abort();
  await assert.rejects(pendente, /Parar tudo/);
  assert.ok(WorkerFalso.ultimo.msgs.some(m => m.tipo === 'interromper'), 'interromper postado no worker');
}

// Fiação: Parar tudo aborta o registro inteiro + local; cada
// saída lateral entra no registro, passa signal e liga o botão.
const src = readFileSync('assets/chat.js', 'utf8');
const bloco = (inicio, fim) => {
  const a = src.indexOf(inicio); assert.ok(a >= 0, 'bloco presente: ' + inicio);
  const b = src.indexOf(fim, a); assert.ok(b > a, 'fim do bloco: ' + fim);
  return src.slice(a, b);
};
{
  const b = bloco("$('stop').onclick", '// Botões embaixo da caixa do assunto');
  assert.ok(b.includes('abortAtual?.abort()'), 'Parar aborta conversa/benchmark/resumo');
  assert.ok(b.includes('abortos.abortarTodos()'), 'Parar aborta as saídas laterais em voo');
  assert.ok(b.includes('clienteLocal.interromper()'), 'Parar interrompe a local');
}
{
  const b = bloco('const comAbortEmVoo', 'let sessao=');
  assert.ok(b.includes('abortos.novo()') && b.includes('setPararDisabled(false)'),
    'saída lateral registra abort e liga o botão Parar');
  assert.ok(b.includes('abortos.liberar(ctl)'), 'saída lateral libera o registro no fim');
}
for (const [nome, inicio, fim, chamada] of [
  ['iface-ask', "$('iface-ask').onclick", 'applyInterface(ifaceAtual);', 'callProvider({'],
  ['bench-keys', "$('bench-keys').onclick", "if($('bench-madames'))", 'callProvider({'],
  ['ghload', "$('ghload').onclick", '// Editor tipo Vim', 'fetch(url'],
  ['cota', "$('perguntar-cota').onclick", "if($('tirar-chaves-ruins'))", 'consultarCotaServidor({'],
]) {
  const b = bloco(inicio, fim);
  assert.ok(b.includes('comAbortEmVoo'), nome + ' entra no registro do Parar');
  assert.ok(/signal:ctl\?\.signal|signal:cotaAbort\.signal/.test(b), nome + ' passa signal pra rede');
  assert.ok(b.indexOf('comAbortEmVoo') < b.indexOf(chamada), nome + ': registro antes da rede');
}
console.log('chat-parar-abort-labs142 OK');
