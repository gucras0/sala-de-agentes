// Worker isolado da madame local (labs117). Roda fora da página:
// sem DOM, sem localStorage, sem acesso às chaves guardadas. Só
// importa o motor WebLLM (versão fixada, Apache-2.0) depois que a
// pessoa confirmou o download na tela, e só aceita os modelos do
// catálogo da Sala. Geração é local (WebGPU); rede só no download
// dos pesos/motor e na leitura do cache. Erro sobe honesto — este
// worker nunca chama API de empresa.
import { MODELOS_LOCAIS, WEBLLM_RUNTIME_URL } from './madame-local.js?v=labs117';

let webllm = null, engine = null, modeloAtual = '';
const permitido = (modelId) => MODELOS_LOCAIS.some(m => m.modelId === modelId);
async function motor() {
  if (!webllm) webllm = await import(WEBLLM_RUNTIME_URL);
  return webllm;
}
const responder = (id, tipo, extra = {}) => self.postMessage({ id, tipo, ...extra });

self.onmessage = async (e) => {
  const { id, tipo, modelId, prompt, maxTokens } = e.data || {};
  try {
    if (tipo === 'interromper') { try { engine?.interruptGenerate?.(); } catch {} return; }
    if (tipo === 'descarregar') {
      try { await engine?.unload?.(); } catch {}
      engine = null; modeloAtual = '';
      if (id) responder(id, 'ok', { texto: 'descarregada' });
      return;
    }
    if (!permitido(modelId) && tipo !== 'gerar')
      throw new Error('modelo fora do catálogo local da Sala — nada foi baixado');
    if (tipo === 'carregar') {
      const lib = await motor();
      const initProgressCallback = (p) => responder(id, 'progresso',
        { texto: String(p?.text || ''), progresso: Number.isFinite(p?.progress) ? p.progress : null });
      if (engine && modeloAtual === modelId) { responder(id, 'ok', { texto: 'já carregada' }); return; }
      if (engine) {
        // Um modelo por vez: trocar descarrega o anterior da memória.
        engine.setInitProgressCallback?.(initProgressCallback);
        await engine.reload(modelId);
      } else {
        engine = await lib.CreateMLCEngine(modelId, { initProgressCallback });
      }
      modeloAtual = modelId;
      responder(id, 'ok', { texto: 'carregada' });
      return;
    }
    if (tipo === 'gerar') {
      if (!engine || !modeloAtual)
        throw new Error('madame local não está carregada neste aparelho');
      await engine.resetChat?.().catch(() => {});
      const r = await engine.chat.completions.create({
        messages: [{ role: 'user', content: String(prompt || '') }],
        temperature: 0.4,
        max_tokens: Math.max(16, Math.min(1200, +maxTokens || 700)),
      });
      const texto = r?.choices?.[0]?.message?.content || '';
      const u = r?.usage || null;
      responder(id, 'ok', { texto, uso: u ? {
        promptTokens: u.prompt_tokens ?? null,
        respostaTokens: u.completion_tokens ?? null,
        totalTokens: u.total_tokens ?? null,
        cachedTokens: null,
      } : null });
      return;
    }
    if (tipo === 'tem-cache') {
      const lib = await motor();
      const tem = lib.hasModelInCache ? await lib.hasModelInCache(modelId) : false;
      responder(id, 'ok', { texto: tem ? 'sim' : 'nao' });
      return;
    }
    if (tipo === 'apagar-cache') {
      const lib = await motor();
      if (modeloAtual === modelId) {
        try { await engine?.unload?.(); } catch {}
        engine = null; modeloAtual = '';
      }
      if (!lib.deleteModelAllInfoInCache)
        throw new Error('esta versão do WebLLM não expõe apagar cache — limpe os dados do site no navegador');
      await lib.deleteModelAllInfoInCache(modelId);
      responder(id, 'ok', { texto: 'cache apagado' });
      return;
    }
    throw new Error('pedido desconhecido pra madame local: ' + String(tipo || ''));
  } catch (err) {
    if (id) responder(id, 'erro', {
      erro: 'madame local: ' + String(err?.message || err || 'erro sem mensagem') +
        ' — nenhuma API externa foi chamada no lugar dela',
    });
  }
};
