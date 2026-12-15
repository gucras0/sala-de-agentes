import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { MODELOS_LOCAIS, MODELO_LOCAL_PADRAO, modeloLocalPorId, ehMadameLocal,
  agenteMadameLocal, detectarWebGPU, promptLocal, textoConfirmacaoDownload,
  criarClienteMadameLocal, pedirPersistenciaCache, WEBLLM_RUNTIME_URL, WEBLLM_RUNTIME_SHA256,
  carregarMotorVerificado, sha256Hex } from '../assets/madame-local.js';
import { metricasResumo, textoMetricasResumo, summaryMarkdown } from '../assets/sumarizadora.js';
import { planejarConversa } from '../assets/planner.js';
import { registroDebate, textoResumoDebate } from '../assets/benchmark-debate.js';
import { criarRecorderDebate } from '../assets/recorder.js';

// Catálogo (Gustavo 11/12/2026: todas do mercado, por ordem de
// peso): famílias de chat do WebLLM 0.2.89 ordenadas pela memória
// estimada; licença do modelo escrita (nem tudo é Apache-2.0);
// padrão continua SmolLM2 360M, download ≤250 MB, um por vez.
assert.equal(MODELOS_LOCAIS.length, 66);
assert.ok(MODELOS_LOCAIS.every((m, i) => i === 0 || MODELOS_LOCAIS[i - 1].memoriaMB <= m.memoriaMB), 'ordenado por peso');
assert.equal(new Set(MODELOS_LOCAIS.map(m => m.modelId)).size, 66);
assert.equal(new Set(MODELOS_LOCAIS.map(m => m.id)).size, 66);
assert.ok(MODELOS_LOCAIS.every(m => m.licenca && m.downloadMB > 0 && m.memoriaMB > 0));
assert.ok(MODELOS_LOCAIS.some(m => /Llama/.test(m.nome)) && MODELOS_LOCAIS.some(m => /Gemma/.test(m.nome)) && MODELOS_LOCAIS.some(m => /Phi/.test(m.nome)) && MODELOS_LOCAIS.some(m => /Mistral/.test(m.nome)) && MODELOS_LOCAIS.some(m => /DeepSeek/.test(m.nome)));
assert.equal(MODELO_LOCAL_PADRAO.id, 'smollm2-360m');
assert.ok(MODELO_LOCAL_PADRAO.downloadMB <= 250);
assert.match(WEBLLM_RUNTIME_URL, /@mlc-ai\/web-llm@0\.2\.89\/lib\/index\.js$/);
assert.doesNotMatch(WEBLLM_RUNTIME_URL, /\+esm/); // gerado na hora: sem SRI confiável
assert.match(WEBLLM_RUNTIME_SHA256, /^[0-9a-f]{64}$/);
assert.equal(modeloLocalPorId('nada').id, 'smollm2-360m');
const agente = agenteMadameLocal(MODELO_LOCAL_PADRAO);
assert.equal(ehMadameLocal(agente), true);
assert.equal(agente.key, '');
assert.match(textoConfirmacaoDownload(MODELO_LOCAL_PADRAO), /210 MB/);
assert.match(textoConfirmacaoDownload(MODELO_LOCAL_PADRAO), /sem gastar fichinha/);
assert.match(textoConfirmacaoDownload(MODELO_LOCAL_PADRAO), /pesos, WASM e tokenizer, ainda sem hash fixado/);
assert.match(textoConfirmacaoDownload(MODELO_LOCAL_PADRAO), /cache do navegador não tem assinatura/);
assert.match(promptLocal('oi'), /português simples/);
assert.match(promptLocal('x'.repeat(20000)), /corte honesto/);

// Detecção sem baixar: sem WebGPU / sem adaptador / sem shader-f16.
assert.equal((await detectarWebGPU({})).ok, false);
assert.equal((await detectarWebGPU({ gpu: { requestAdapter: async () => null } })).ok, false);
const semF16 = await detectarWebGPU({ gpu: { requestAdapter: async () => ({ features: new Set() }) } });
assert.equal(semF16.ok, false); assert.match(semF16.motivo, /shader-f16/);
const comF16 = await detectarWebGPU({ gpu: { requestAdapter: async () => ({ features: new Set(['shader-f16']) }) } });
assert.equal(comF16.ok, true);

// Cliente RPC com worker falso: carregar, gerar, Parar cancela,
// apagar cache; gerar sem carregar erra honesto sem API externa.
class WorkerFalso {
  constructor() { this.msgs = []; WorkerFalso.ultimo = this; }
  postMessage(m) {
    this.msgs.push(m);
    if (!m.id) return;
    queueMicrotask(() => {
      if (m.tipo === 'carregar') this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'carregada' } });
      else if (m.tipo === 'gerar') this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'resposta local', uso: { totalTokens: 10 } } });
      else if (m.tipo === 'apagar-cache') this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'cache apagado' } });
      else if (m.tipo === 'tem-cache') this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'sim' } });
    });
  }
  terminate() {}
}
const cliente = criarClienteMadameLocal({ WorkerImpl: WorkerFalso, workerUrl: 'x' });
await assert.rejects(() => cliente.gerar({ prompt: 'oi' }), /nenhuma API externa/);
await cliente.carregar(MODELO_LOCAL_PADRAO);
assert.equal(cliente.pronta, true);
assert.equal(await cliente.gerar({ prompt: 'oi' }), 'resposta local');
assert.equal(await cliente.temCache(MODELO_LOCAL_PADRAO), true);
const ctl = new AbortController();
const pendente = cliente.gerar({ prompt: 'demora', signal: ctl.signal });
await Promise.resolve(); // sai da fila e entra em voo no worker
ctl.abort();
await assert.rejects(pendente, /Parar tudo/);
assert.ok(WorkerFalso.ultimo.msgs.some(m => m.tipo === 'interromper'));
await cliente.apagarCache(MODELO_LOCAL_PADRAO);
assert.equal(cliente.pronta, false);

// Planner labs148: sem limite local por hora/dia; local e API
// planejam dentro do teto da conversa, contador não bloqueia.
const plano = planejarConversa({
  logadas: [{ provider: 'gemini', grupo: 'g|1' }, { provider: 'local-webllm', local: true, grupo: 'local' }],
  rodadas: 1, teto: 4, orcamentosBolso: { 'g|1': 500 }, usadasJanela: 20,
});
assert.equal(plano.planejadasLocal, 1);
assert.equal(plano.planejadasApi, 1);
assert.equal(plano.bloqueioCap, null);
assert.ok(plano.disponiveis.includes(1));

// Benchmark separado: API × local, tokens locais à parte.
const rec = criarRecorderDebate();
rec.registrarUso({ uso: { totalTokens: 100 }, prompt: 'a', texto: 'b' });
rec.registrarUso({ uso: { totalTokens: 10 }, prompt: 'a', texto: 'b', local: true });
const snap = rec.snapshot();
assert.equal(snap.tokensReais, 100);
assert.equal(snap.chamadasLocais, 1);
assert.equal(snap.tokensLocaisReais, 10);
const reg = registroDebate({ versao: 'labs117', chamadas: 2, chamadasApi: 1, chamadasLocal: 1,
  planejadas: 2, planejadasApi: 1, planejadasLocal: 1, teto: 4, rodadas: 1, madames: 2,
  uteis: 2, falasUteis: 2, conclusao: 'resolvido', entrada: 'abcd1234', ...snap });
assert.equal(reg.chamadasApi, 1);
assert.equal(reg.chamadasLocal, 1);
assert.match(textoResumoDebate([reg]), /requisição\(ões\) de API/);
assert.match(textoResumoDebate([reg]), /geração\(ões\) local/);

// Tela: botão visível, painel, CSP do worker/CDN, sem baixar sozinho.
const html = readFileSync('chat.html', 'utf8');
assert.match(html, /id="madame-local-abrir"[^>]*>🆓 De graça, sem fichinha/);
assert.match(html, /id="madame-local-modelo"/);
assert.match(html, /id="madame-local-apagar"/);
assert.match(html, /worker-src 'self' blob:/);
assert.match(html, /script-src 'self' blob:/); // import do motor conferido via blob
assert.match(html, /cdn\.jsdelivr\.net/);
assert.match(html, /wasm-unsafe-eval/);
const chat = readFileSync('assets/chat.js', 'utf8');
assert.match(chat, /textoConfirmacaoDownload/);
assert.match(chat, /chamarMadame/);
assert.match(chat, /resumo local/);
assert.doesNotMatch(chat, /clienteLocal\.carregar\(m\)\s*;/); // só após confirmar
const worker = readFileSync('assets/madame-local-worker.js', 'utf8');
assert.match(worker, /carregarMotorVerificado/);
assert.doesNotMatch(worker, /import\(WEBLLM_RUNTIME_URL\)/);
assert.match(worker, /interruptGenerate/);
assert.match(worker, /deleteModelAllInfoInCache/);
assert.match(worker, /filaWorker = filaWorker\.then/); // serial no worker
assert.match(worker, /'interromper'.*fura a fila|fura a fila/);
const tutorial = readFileSync('docs/tutorial-modelo-local.md', 'utf8');
assert.match(tutorial, /pesos.*WASM.*tokenizer|WASM, tokenizer/);
assert.match(tutorial, /sem assinatura da Sala/);
assert.match(tutorial, /blob:/);
assert.match(tutorial, /wasm-unsafe-eval/);
assert.match(readFileSync('scripts/conferir-hash-webllm.mjs', 'utf8'), /WEBLLM_RUNTIME_SHA256/);
assert.doesNotMatch(worker, /localStorage\./);

// 37 línguas: botão traduzido e mesmo conjunto de chaves.
const langs = ['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
const botao = '🆓 De graça, sem fichinha — madame local no seu aparelho';
const base = Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json', 'utf8'))).sort();
for (const l of langs) {
  const d = JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`, 'utf8'));
  assert.deepEqual(Object.keys(d).sort(), base, l);
  if (l !== 'pt') assert.notEqual(d[botao], botao, l + ' botão vazou');
}
// Integridade do motor: hash confere importa; divergiu, nada executa.
{
  const bytes = new TextEncoder().encode('motor falso');
  const hash = await sha256Hex(bytes);
  let importou = null; const revogadas = [];
  const lib = await carregarMotorVerificado({
    sha256: hash,
    fetchImpl: async () => ({ ok: true, status: 200, arrayBuffer: async () => bytes.buffer }),
    criarBlobUrl: () => 'blob:falso',
    revogarBlobUrl: (u) => revogadas.push(u),
    importImpl: async (u) => { importou = u; return { CreateMLCEngine: () => {} }; },
  });
  assert.equal(importou, 'blob:falso');
  assert.deepEqual(revogadas, ['blob:falso']); // sem vazar blob do motor
  assert.ok(lib.CreateMLCEngine);
  let importouErrado = false;
  await assert.rejects(() => carregarMotorVerificado({
    sha256: '0'.repeat(64),
    fetchImpl: async () => ({ ok: true, status: 200, arrayBuffer: async () => bytes.buffer }),
    criarBlobUrl: () => 'blob:falso',
    importImpl: async () => { importouErrado = true; return {}; },
  }), /integridade do motor WebLLM não confere/);
  assert.equal(importouErrado, false);
  await assert.rejects(() => carregarMotorVerificado({
    fetchImpl: async () => ({ ok: false, status: 503 }),
  }), /download do motor WebLLM falhou/);
  // Import que quebra também revoga o blob.
  const revogadasErro = [];
  await assert.rejects(() => carregarMotorVerificado({
    sha256: hash,
    fetchImpl: async () => ({ ok: true, status: 200, arrayBuffer: async () => bytes.buffer }),
    criarBlobUrl: () => 'blob:quebra',
    revogarBlobUrl: (u) => revogadasErro.push(u),
    importImpl: async () => { throw new Error('import quebrou'); },
  }), /import quebrou/);
  assert.deepEqual(revogadasErro, ['blob:quebra']);
}

// Corrida do worker: erro tardio do worker velho não mata o novo.
{
  const instancias = [];
  class WorkerCorrida {
    constructor() { this.msgs = []; this.morto = false; instancias.push(this); }
    postMessage(m) {
      this.msgs.push(m);
      if (!m.id) return;
      queueMicrotask(() => this.onmessage?.({ data: { id: m.id, tipo: 'ok', texto: 'ok' } }));
    }
    terminate() { this.morto = true; }
  }
  const c = criarClienteMadameLocal({ WorkerImpl: WorkerCorrida, workerUrl: 'x' });
  await c.carregar(MODELO_LOCAL_PADRAO);
  const velho = instancias[0];
  velho.onerror({ message: 'gpu caiu' }); // quebra geração 1
  assert.equal(c.pronta, false);
  await c.carregar(MODELO_LOCAL_PADRAO); // nasce worker novo
  const novo = instancias[1];
  assert.ok(novo && novo !== velho);
  velho.onerror({ message: 'erro tardio' }); // não pode matar o novo
  velho.onmessage({ data: { id: 999, tipo: 'ok', texto: 'fantasma' } });
  assert.equal(novo.morto, false);
  assert.equal(c.pronta, true);
  assert.equal(await c.gerar({ prompt: 'oi' }), 'ok');
  c.terminar();
  assert.equal(novo.morto, true);
}

// Métricas locais do resumo: compressão, ROUGE-1, entidade nova.
{
  const original = 'Gemini: a cota acabou hoje. OpenRouter: outra empresa assume a rodada.';
  const bom = metricasResumo(original, 'A cota acabou, outra empresa assume.');
  assert.ok(bom.compressao < 1 && bom.compressao > 0);
  assert.equal(bom.rouge1Precisao, 1);
  assert.ok(bom.rouge1Cobertura > 0 && bom.rouge1Cobertura < 1);
  assert.deepEqual(bom.entidadesNovas, []);
  assert.equal(bom.pontuacaoIntegra, true);
  const inventado = metricasResumo(original, 'O Presidente Zorblax aprovou tudo (sem fechar');
  assert.ok(inventado.entidadesNovas.includes('zorblax'));
  assert.equal(inventado.pontuacaoIntegra, false);
  assert.match(textoMetricasResumo(inventado), /nomes novos fora da conversa: .*zorblax/);
  assert.match(summaryMarkdown({ summary: 'x.', metricas: bom }), /Métricas locais do resumo/);
}

// Concorrência Parar→gerar: fila serial segura a próxima operação
// até a interrompida assentar no worker. Antes, gerar:3 era postado
// com gerar:2 ainda em voo (provado em 11/12/2026). Teste
// determinístico: deferred manual, sem setTimeout — relógio de CI
// sob contenção não inverte a sequência (auditoria 11/12/2026).
{
  const micro = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
  class WorkerDeferred {
    constructor() { this.msgs = []; this.pendentes = new Map(); WorkerDeferred.ultimo = this; }
    postMessage(m) {
      this.msgs.push(m.tipo + (m.id ? ':' + m.id : ''));
      if (!m.id) return;
      if (m.tipo === 'gerar') { this.pendentes.set(m.id, m); return; } // só responde quando o teste mandar
      queueMicrotask(() => this.onmessage?.({ data: { id: m.id, tipo: 'ok', texto: m.tipo } }));
    }
    responderGerar(id) {
      const m = this.pendentes.get(id); assert.ok(m, 'gerar ' + id + ' em voo');
      this.pendentes.delete(id);
      this.onmessage?.({ data: { id, tipo: 'ok', texto: 'gerar' } });
    }
    terminate() { this.morto = true; }
  }
  const c = criarClienteMadameLocal({ WorkerImpl: WorkerDeferred, workerUrl: 'x' });
  await c.carregar(MODELO_LOCAL_PADRAO);
  const ctl = new AbortController();
  const p1 = c.gerar({ prompt: '1', signal: ctl.signal });
  await micro(); // geração 1 em voo no worker, sem relógio
  assert.deepEqual(WorkerDeferred.ultimo.msgs, ['carregar:1', 'gerar:2']);
  ctl.abort();
  await assert.rejects(p1, /Parar tudo/);
  const p2 = c.gerar({ prompt: '2' });
  await micro();
  // Logo após Parar→gerar, a segunda NÃO pode ter sido postada.
  assert.deepEqual(WorkerDeferred.ultimo.msgs, ['carregar:1', 'gerar:2', 'interromper']);
  WorkerDeferred.ultimo.responderGerar(2); // interrompida assenta
  await micro();
  assert.deepEqual(WorkerDeferred.ultimo.msgs, ['carregar:1', 'gerar:2', 'interromper', 'gerar:3']);
  WorkerDeferred.ultimo.responderGerar(3);
  assert.equal(await p2, 'gerar');
  // Abort na fila: nunca posta, e a seguinte anda.
  const ctlFila = new AbortController();
  const q1 = c.gerar({ prompt: 'a' });
  const q2 = c.gerar({ prompt: 'b', signal: ctlFila.signal });
  ctlFila.abort();
  await assert.rejects(q2, /Parar tudo/);
  await micro();
  WorkerDeferred.ultimo.responderGerar(4);
  assert.equal(await q1, 'gerar');
  const q3 = c.gerar({ prompt: 'c' });
  await micro();
  WorkerDeferred.ultimo.responderGerar(6);
  assert.equal(await q3, 'gerar');
  assert.equal(WorkerDeferred.ultimo.msgs.filter(m => m.startsWith('gerar')).length, 4); // b nunca saiu
  // Signal já abortado: não posta nem 'interromper' alheio.
  const antes = WorkerDeferred.ultimo.msgs.length;
  const ctlPre = new AbortController(); ctlPre.abort();
  await assert.rejects(c.gerar({ prompt: 'x', signal: ctlPre.signal }), /Parar tudo/);
  assert.equal(WorkerDeferred.ultimo.msgs.length, antes);
  c.terminar();
}

// terminar() esvazia a fila externa na hora + watchdog pós-abort:
// worker congelado (nunca responde) não pode travar a fila pra
// sempre. Timer falso manual: nada de relógio real no teste.
{
  const micro = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
  class WorkerCongelado {
    constructor() { this.msgs = []; WorkerCongelado.instancias.push(this); }
    postMessage(m) {
      this.msgs.push(m.tipo + (m.id ? ':' + m.id : ''));
      if (m.tipo === 'carregar')
        queueMicrotask(() => this.onmessage?.({ data: { id: m.id, tipo: 'ok', texto: 'ok' } }));
      else if (m.tipo === 'gerar' && WorkerCongelado.instancias.length > 1)
        queueMicrotask(() => this.onmessage?.({ data: { id: m.id, tipo: 'erro', erro: 'madame local não está carregada neste aparelho' } }));
      // gerar na 1ª instância: congela, nunca responde
    }
    terminate() { this.morto = true; }
  }
  WorkerCongelado.instancias = [];
  // terminar(): em voo + enfileirada rejeitam já, enfileirada nunca posta.
  const c = criarClienteMadameLocal({ WorkerImpl: WorkerCongelado, workerUrl: 'x' });
  await c.carregar(MODELO_LOCAL_PADRAO);
  const p1 = c.gerar({ prompt: '1' });
  const p2 = c.gerar({ prompt: '2' });
  await micro();
  assert.deepEqual(WorkerCongelado.instancias[0].msgs, ['carregar:1', 'gerar:2']);
  c.terminar();
  await assert.rejects(p1, (e) => e.name === 'WorkerTerminatedError');
  await assert.rejects(p2, (e) => e.name === 'WorkerTerminatedError' && /fila/.test(e.message));
  assert.equal(WorkerCongelado.instancias[0].morto, true);
  assert.deepEqual(WorkerCongelado.instancias[0].msgs, ['carregar:1', 'gerar:2']); // p2 nunca postou

  // Watchdog: abort com worker congelado arma timer; disparar mata
  // o worker, libera a fila e a próxima assenta com erro honesto.
  WorkerCongelado.instancias = [];
  const timers = [];
  const c2 = criarClienteMadameLocal({ WorkerImpl: WorkerCongelado, workerUrl: 'x',
    watchdogAbortMs: 15000,
    agendar: (fn, ms) => { const t = { fn, ms, cancelado: false }; timers.push(t); return t; },
    cancelarTimer: (t) => { t.cancelado = true; } });
  await c2.carregar(MODELO_LOCAL_PADRAO);
  const ctl = new AbortController();
  const q1 = c2.gerar({ prompt: '1', signal: ctl.signal });
  const q2 = c2.gerar({ prompt: '2' });
  await micro();
  ctl.abort();
  await assert.rejects(q1, /Parar tudo/);
  // labs121: timer de ociosidade (30000) + watchdog do abort (15000)
  const watchdog = timers.filter(t => t.ms === 15000);
  assert.equal(watchdog.length, 1);
  assert.equal(WorkerCongelado.instancias[0].morto, undefined); // ainda na graça
  watchdog[0].fn(); // watchdog dispara: worker morto, fila anda
  assert.equal(WorkerCongelado.instancias[0].morto, true);
  await assert.rejects(q2, /não está carregada/); // worker novo sem modelo: honesto, sem travar
  assert.equal(c2.pronta, false);
  c2.terminar();
}

console.log('chat-madame-local-labs117 ok');

// Auditoria revisão: pré-teste separa WebGPU ausente de buffer; persist mitiga sem garantir.
const comLimites = await detectarWebGPU({ gpu: { requestAdapter: async () => ({ features: new Set(['shader-f16']), limits: { maxBufferSize: 268435456 } }) } });
assert.equal(comLimites.limites.maxBufferSize, 268435456);
assert.equal((await pedirPersistenciaCache({})).persistente, false);
assert.equal((await pedirPersistenciaCache({ storage: { persist: async () => true, persisted: async () => false } })).persistente, true);
assert.match((await pedirPersistenciaCache({ storage: { persist: async () => false } })).motivo, /despejar/);
console.log('chat-madame-local-labs117 ok');
