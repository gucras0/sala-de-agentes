import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { MODELOS_LOCAIS, MODELO_LOCAL_PADRAO, modeloLocalPorId, ehMadameLocal,
  agenteMadameLocal, detectarWebGPU, promptLocal, textoConfirmacaoDownload,
  criarClienteMadameLocal, WEBLLM_RUNTIME_URL } from '../assets/madame-local.js';
import { planejarConversa } from '../assets/planner.js';
import { registroDebate, textoResumoDebate } from '../assets/benchmark-debate.js';
import { criarRecorderDebate } from '../assets/recorder.js';

// Catálogo: pequeno/médio/grande, só Apache-2.0, padrão é o menor,
// download do padrão ≤250 MB, um por vez (cliente guarda um modelo).
assert.equal(MODELOS_LOCAIS.length, 3);
assert.deepEqual(MODELOS_LOCAIS.map(m => m.porte), ['pequeno', 'médio', 'grande']);
assert.ok(MODELOS_LOCAIS.every(m => m.licenca === 'Apache-2.0'));
assert.equal(MODELO_LOCAL_PADRAO.id, 'smollm2-360m');
assert.ok(MODELO_LOCAL_PADRAO.downloadMB <= 250);
assert.ok(MODELOS_LOCAIS[0].downloadMB < MODELOS_LOCAIS[1].downloadMB);
assert.ok(MODELOS_LOCAIS[1].downloadMB < MODELOS_LOCAIS[2].downloadMB);
assert.match(WEBLLM_RUNTIME_URL, /@mlc-ai\/web-llm@0\.2\.89\//);
assert.equal(modeloLocalPorId('nada').id, 'smollm2-360m');
const agente = agenteMadameLocal(MODELO_LOCAL_PADRAO);
assert.equal(ehMadameLocal(agente), true);
assert.equal(agente.key, '');
assert.match(textoConfirmacaoDownload(MODELO_LOCAL_PADRAO), /210 MB/);
assert.match(textoConfirmacaoDownload(MODELO_LOCAL_PADRAO), /sem gastar fichinha/);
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
ctl.abort();
await assert.rejects(pendente, /Parar tudo/);
assert.ok(WorkerFalso.ultimo.msgs.some(m => m.tipo === 'interromper'));
await cliente.apagarCache(MODELO_LOCAL_PADRAO);
assert.equal(cliente.pronta, false);

// Planner: local fora do cap de bolso/janela, dentro do teto.
const plano = planejarConversa({
  logadas: [{ provider: 'gemini', grupo: 'g|1' }, { provider: 'local-webllm', local: true, grupo: 'local' }],
  rodadas: 1, teto: 4, orcamentosBolso: { 'g|1': 500 }, usadasJanela: 20, capJanela: 20,
});
assert.equal(plano.planejadasLocal, 1);
assert.equal(plano.planejadasApi, 0); // bolso cheio sai, local fica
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
assert.match(html, /cdn\.jsdelivr\.net/);
assert.match(html, /wasm-unsafe-eval/);
const chat = readFileSync('assets/chat.js', 'utf8');
assert.match(chat, /textoConfirmacaoDownload/);
assert.match(chat, /chamarMadame/);
assert.match(chat, /resumo local/);
assert.doesNotMatch(chat, /clienteLocal\.carregar\(m\)\s*;/); // só após confirmar
const worker = readFileSync('assets/madame-local-worker.js', 'utf8');
assert.match(worker, /interruptGenerate/);
assert.match(worker, /deleteModelAllInfoInCache/);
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
console.log('chat-madame-local-labs117 ok');
