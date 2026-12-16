// Relay SambaNova da Sala de Agentes.
//
// Por que existe: a documentação oficial da SambaNova registra que
// chamada direta do navegador para api.sambanova.ai pode falhar por
// CORS. Este Worker só repassa POST /v1/chat/completions para a
// SambaNova, com a chave da própria pessoa no cabeçalho. Não guarda
// chave, não guarda texto, não escreve log de conteúdo e não aceita
// outro destino, outro caminho ou modelo fora da lista atual.

const DESTINO = 'https://api.sambanova.ai/v1/chat/completions';
const ORIGENS = new Set([
  'https://gucras0.github.io',
]);
const MODELOS = new Set([
  'gpt-oss-120b',
  'gemma-4-31B-it',
  'MiniMax-M3.1-Flash',
  'GLM-5.3',
]);
const MAX_CORPO = 220000;
const MAX_TOKENS = 8192;

function corsHeaders(origem) {
  return {
    'Access-Control-Allow-Origin': origem,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    // LIC-307 (Google 16): sem Expose-Headers o navegador
    // esconde Retry-After/x-ratelimit do JS e a espera vira cega.
    'Access-Control-Expose-Headers':
      'Retry-After, x-ratelimit-remaining-requests, ' +
      'x-ratelimit-remaining-tokens, x-ratelimit-reset-requests, ' +
      'x-ratelimit-reset, x-ratelimit-remaining',
    'Vary': 'Origin',
  };
}

function respostaJson(origem, status, corpo) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origem) },
  });
}

export async function handleSambaNovaRelay(request, fetchImpl = fetch) {
  const origem = request.headers.get('Origin') || '';
  if (!ORIGENS.has(origem)) {
    return new Response(JSON.stringify({ error: { message: 'origem não permitida neste relay' } }), {
      status: 403,
      headers: { 'Content-Type': 'application/json', 'Vary': 'Origin' },
    });
  }
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origem) });
  }
  if (request.method !== 'POST' || url.pathname !== '/v1/chat/completions') {
    return respostaJson(origem, 404, { error: { message: 'relay só aceita POST /v1/chat/completions' } });
  }
  const auth = request.headers.get('Authorization') || '';
  if (!/^Bearer\s+\S+$/.test(auth)) {
    return respostaJson(origem, 401, { error: { message: 'falta Authorization Bearer da própria pessoa' } });
  }
  const bruto = await request.text();
  if (bruto.length > MAX_CORPO) {
    return respostaJson(origem, 413, { error: { message: 'corpo grande demais para este relay' } });
  }
  let corpo;
  try { corpo = JSON.parse(bruto); } catch {
    return respostaJson(origem, 400, { error: { message: 'JSON inválido' } });
  }
  if (!MODELOS.has(corpo?.model)) {
    return respostaJson(origem, 400, { error: { message: 'modelo fora da lista atual da SambaNova neste relay' } });
  }
  if (!Array.isArray(corpo.messages) || !corpo.messages.length) {
    return respostaJson(origem, 400, { error: { message: 'messages obrigatório' } });
  }
  const maxTokens = Math.min(MAX_TOKENS, Math.max(1, Math.floor(+corpo.max_tokens) || MAX_TOKENS));
  const temperatura = Number.isFinite(+corpo.temperature)
    ? Math.min(2, Math.max(0, +corpo.temperature)) : 0.2;
  const limpo = {
    model: corpo.model,
    messages: corpo.messages,
    temperature: temperatura,
    max_tokens: maxTokens,
  };
  const upstream = await fetchImpl(DESTINO, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(limpo),
  });
  const textoResposta = await upstream.text();
  const headers = {
    'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
    ...corsHeaders(origem),
  };
  // Repassa espera/limite do upstream (inclusive 429/5xx) p/ o
  // cliente ler via Expose-Headers; nada de chave/texto logado.
  for (const nome of ['Retry-After', 'x-ratelimit-remaining-requests',
    'x-ratelimit-remaining-tokens', 'x-ratelimit-reset-requests',
    'x-ratelimit-reset', 'x-ratelimit-remaining']) {
    const valor = upstream.headers.get(nome);
    if (valor) headers[nome] = valor;
  }
  return new Response(textoResposta, {
    status: upstream.status, headers });
}

export default {
  fetch(request) {
    return handleSambaNovaRelay(request);
  },
};
