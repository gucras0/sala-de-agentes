// Madame Local (labs117, pedido do Gustavo): IA gratuita rodada no
// próprio computador/celular, via WebLLM + WebGPU, num Web Worker
// isolado. Desligada por padrão: nada baixa sem a pessoa apertar o
// botão "De graça, sem fichinha", escolher o modelo e confirmar o
// download com tamanho estimado na tela. Geração é local: zero
// chamada de API de empresa, zero fichinha. Erro é honesto e nunca
// cai em silêncio pra API externa.
//
// Catálogo conferido em 11/12/2026 (WebLLM 0.2.89, model cards
// oficiais): só Apache-2.0. Llama ficou fora (licença própria da
// Meta, não Apache/MIT). Download = estimativa dos arquivos MLC
// (pesos + tokenizer + biblioteca WebGPU); memória = VRAM estimada
// do catálogo WebLLM. Padrão é o menor. Um modelo por vez.
export const WEBLLM_VERSAO = '0.2.89';
export const WEBLLM_RUNTIME_URL =
  'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@' + WEBLLM_VERSAO + '/+esm';
export const MODELOS_LOCAIS = [
  { id: 'smollm2-360m', porte: 'pequeno', nome: 'SmolLM2 360M',
    modelId: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
    downloadMB: 210, memoriaMB: 376, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-0.5b', porte: 'médio', nome: 'Qwen2.5 0.5B',
    modelId: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
    downloadMB: 270, memoriaMB: 945, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-1.5b', porte: 'grande', nome: 'Qwen2.5 1.5B',
    modelId: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    downloadMB: 880, memoriaMB: 1638, licenca: 'Apache-2.0', contexto: 4096 },
];
export const MODELO_LOCAL_PADRAO = MODELOS_LOCAIS[0];
export function modeloLocalPorId(id) {
  return MODELOS_LOCAIS.find(m => m.id === id || m.modelId === id) || MODELO_LOCAL_PADRAO;
}
export function ehMadameLocal(k = {}) {
  return k?.provider === 'local-webllm' || k?.local === true;
}
export function agenteMadameLocal(modelo = MODELO_LOCAL_PADRAO) {
  const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
  return { provider: 'local-webllm', local: true, key: '', endpoint: '',
    name: 'Madame Local · ' + m.nome + ' (no aparelho, sem fichinha)',
    nick: 'Madame Local', model: m.modelId, modeloLocalId: m.id };
}
// Detecção sem baixar nada: só pergunta ao navegador se há WebGPU,
// adaptador e shader-f16 (os builds q4f16 exigem). Não cria worker,
// não importa runtime, não toca rede.
export async function detectarWebGPU(nav = globalThis.navigator) {
  if (!nav?.gpu?.requestAdapter)
    return { ok: false, webgpu: false, shaderF16: false,
      motivo: 'este navegador não mostra WebGPU — a madame local não roda aqui; nada foi baixado' };
  let adapter = null;
  try { adapter = await nav.gpu.requestAdapter(); } catch { adapter = null; }
  if (!adapter)
    return { ok: false, webgpu: true, shaderF16: false,
      motivo: 'WebGPU existe, mas nenhum adaptador de GPU respondeu — a madame local não roda aqui; nada foi baixado' };
  const shaderF16 = !!adapter.features?.has?.('shader-f16');
  if (!shaderF16)
    return { ok: false, webgpu: true, shaderF16: false,
      motivo: 'a GPU deste aparelho não tem shader-f16, que os modelos locais da Sala exigem — nada foi baixado e nenhuma API externa foi chamada' };
  return { ok: true, webgpu: true, shaderF16: true,
    motivo: 'WebGPU com shader-f16 detectado, sem baixar nada' };
}
// Contexto do modelo pequeno é 4k tokens: prompt gigante (mula/ZIP/
// log) é cortado com marca honesta, guardando começo e fim. A
// instrução de português vai sempre, porque modelo pequeno erra a
// língua fácil. Qualidade fraca é dita, nunca disfarçada.
export const PROMPT_LOCAL_MAX_CHARS = 9000;
export function promptLocal(prompt = '') {
  let texto = String(prompt || '');
  if (texto.length > PROMPT_LOCAL_MAX_CHARS) {
    const cabeca = texto.slice(0, 3500);
    const cauda = texto.slice(-(PROMPT_LOCAL_MAX_CHARS - 3500 - 120));
    texto = cabeca + '\n\n[…corte honesto da madame local: o meio não coube no modelo pequeno…]\n\n' + cauda;
  }
  return 'Responda em português simples e curto. Você é um modelo pequeno rodando no aparelho da pessoa: se não souber, diga que não sabe; não invente fato, número nem fonte.\n\n' + texto;
}
export function textoConfirmacaoDownload(modelo = MODELO_LOCAL_PADRAO) {
  const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
  return 'Baixar a madame local ' + m.nome + ' (' + m.porte + ', licença ' + m.licenca + ')?\n\n' +
    'Download estimado: cerca de ' + m.downloadMB + ' MB, uma vez só, do Hugging Face (pesos) e do jsDelivr (motor WebLLM ' + WEBLLM_VERSAO + '). ' +
    'Memória estimada ao rodar: cerca de ' + m.memoriaMB + ' MB. Um modelo por vez; aparelho fraco pode ficar lento, esquentar ou fechar a aba.\n\n' +
    'Depois do download ela conversa e resume neste aparelho, sem chave, sem chamada de API e sem gastar fichinha. ' +
    'O download mostra ao hospedeiro seu endereço de internet e qual modelo baixou; o texto da conversa não sai do aparelho. ' +
    'Modelo pequeno erra mais e pode escrever português fraco. Dá pra apagar o cache depois.\n\nBaixar agora?';
}
// Cliente RPC do worker isolado. O worker não tem acesso ao DOM nem
// ao localStorage (chaves guardadas ficam fora do alcance dele);
// recebe só o prompt e devolve texto. Um worker, um modelo por vez.
export function criarClienteMadameLocal({ WorkerImpl = globalThis.Worker, workerUrl = null } = {}) {
  let worker = null, seq = 0, modeloCarregado = null;
  const pendentes = new Map();
  const garantirWorker = () => {
    if (worker) return worker;
    if (typeof WorkerImpl !== 'function')
      throw new Error('este navegador não tem Web Worker — a madame local não roda aqui; nenhuma API externa foi chamada');
    worker = new WorkerImpl(workerUrl || new URL('./madame-local-worker.js?v=labs117', import.meta.url),
      { type: 'module' });
    worker.onmessage = (e) => {
      const { id, tipo, texto, progresso, erro, uso } = e.data || {};
      const p = pendentes.get(id);
      if (!p) return;
      if (tipo === 'progresso') { p.onProgress?.({ texto, progresso }); return; }
      pendentes.delete(id);
      if (tipo === 'erro') p.reject(new Error(erro || 'madame local falhou sem dizer o motivo'));
      else p.resolve({ texto, uso: uso || null });
    };
    worker.onerror = (e) => {
      const erro = new Error('worker da madame local quebrou: ' + (e?.message || 'erro sem mensagem') +
        ' — nenhuma API externa foi chamada');
      for (const p of pendentes.values()) p.reject(erro);
      pendentes.clear();
      try { worker.terminate(); } catch {}
      worker = null; modeloCarregado = null;
    };
    return worker;
  };
  const chamar = (tipo, dados = {}, { onProgress = null, signal = null } = {}) =>
    new Promise((resolve, reject) => {
      let w;
      try { w = garantirWorker(); } catch (e) { reject(e); return; }
      const id = ++seq;
      const limpar = () => { pendentes.delete(id); signal?.removeEventListener?.('abort', aoAbortar); };
      const aoAbortar = () => {
        // Parar tudo: pede interrupção ao motor e rejeita já; resultado
        // tardio é ignorado. Sem fallback pra API externa, nunca.
        try { w.postMessage({ tipo: 'interromper' }); } catch {}
        limpar();
        reject(Object.assign(new Error('parado pela pessoa (Parar tudo) — geração local cancelada, nenhuma API externa foi chamada'),
          { name: 'AbortError' }));
      };
      if (signal?.aborted) { aoAbortar(); return; }
      signal?.addEventListener?.('abort', aoAbortar, { once: true });
      pendentes.set(id, {
        onProgress,
        resolve: (v) => { limpar(); resolve(v); },
        reject: (e) => { limpar(); reject(e); },
      });
      w.postMessage({ id, tipo, ...dados });
    });
  return {
    get modeloCarregado() { return modeloCarregado; },
    get pronta() { return !!modeloCarregado; },
    async carregar(modelo, { onProgress = null, signal = null } = {}) {
      const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
      await chamar('carregar', { modelId: m.modelId }, { onProgress, signal });
      modeloCarregado = m;
      return m;
    },
    async gerar({ prompt = '', maxTokens = 700, signal = null, onUsage = null } = {}) {
      if (!modeloCarregado)
        throw new Error('madame local não está carregada — aperte “De graça, sem fichinha”, escolha o modelo e confirme o download; nenhuma API externa foi chamada no lugar dela');
      const r = await chamar('gerar',
        { prompt: promptLocal(prompt), maxTokens: Math.max(16, Math.min(1200, +maxTokens || 700)) },
        { signal });
      try { onUsage?.(r.uso); } catch {}
      return String(r.texto || '');
    },
    interromper() { try { worker?.postMessage({ tipo: 'interromper' }); } catch {} },
    async temCache(modelo) {
      const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
      const r = await chamar('tem-cache', { modelId: m.modelId });
      return r.texto === 'sim';
    },
    async apagarCache(modelo) {
      const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
      await chamar('apagar-cache', { modelId: m.modelId });
      if (modeloCarregado?.modelId === m.modelId) modeloCarregado = null;
      return m;
    },
    descarregar() {
      try { worker?.postMessage({ tipo: 'descarregar' }); } catch {}
      modeloCarregado = null;
    },
    terminar() {
      for (const p of pendentes.values())
        p.reject(new Error('madame local desligada — nenhuma API externa foi chamada'));
      pendentes.clear();
      try { worker?.terminate(); } catch {}
      worker = null; modeloCarregado = null;
    },
  };
}
