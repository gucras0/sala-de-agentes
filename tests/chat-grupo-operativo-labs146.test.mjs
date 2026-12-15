// Grupo operativo labs146: Muse convoca sem gastar fichinha,
// nomeia formação/substitutas e a cadeia só avança com resposta útil.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  POSICOES_SWARM, formarSwarmArmy, textoConvocacaoMuse,
  avaliarFalaSwarm, escolherSubstitutaSwarm,
} from '../assets/swarm-army.js';
import { CHAT_VERSION } from '../assets/chat.js';

assert.equal(CHAT_VERSION, 'labs146');

const agentes = [
  { nick: 'Madame Gemini', name: 'Google Gemini', provider: 'gemini', model: 'gemini-x', grupo: 'gemini|a' },
  { nick: 'SambaNova', name: 'SambaNova', provider: 'sambanova', model: 'gpt-oss-120b', grupo: 'sambanova|b' },
  { nick: 'Madame Groq', name: 'Groq', provider: 'groq', model: 'llama', grupo: 'groq|c' },
  { nick: 'Madame OpenRouter', name: 'OpenRouter', provider: 'openrouter', model: 'free', grupo: 'openrouter|d' },
  { nick: 'Madame Cerebras', name: 'Cerebras', provider: 'cerebras', model: 'gpt-oss-120b', grupo: 'cerebras|e' },
  { nick: 'Madame NVIDIA', name: 'NVIDIA', provider: 'nvidia', model: 'nemotron', grupo: 'nvidia|f' },
  { nick: 'Madame Mistral', name: 'Mistral', provider: 'mistral', model: 'small', grupo: 'mistral|g' },
  { nick: 'Madame DeepSeek', name: 'DeepSeek', provider: 'deepseek', model: 'chat', grupo: 'deepseek|h' },
];
const formacao = formarSwarmArmy(agentes, { teto: 13, rodadas: 1 });
let chamadasApi = 0;
const convocacao = textoConvocacaoMuse(formacao, {
  assunto: 'arrumar a abertura da Sala',
  teto: 13,
  reservas: formacao.reservas,
});
assert.equal(chamadasApi, 0, 'introdução local não chama API');
assert.match(convocacao, /Bem-vindas ao grupo operativo\. Eu sou a Muse/);
assert.match(convocacao, /Tarefa: arrumar a abertura da Sala/);
for (const [i, posicao] of POSICOES_SWARM.entries()) {
  assert.ok(convocacao.includes(`${i + 1}. ${posicao.nome}:`), posicao.nome);
}
for (const entrada of formacao.formacao) assert.ok(convocacao.includes(entrada.agente.nick), entrada.agente.nick);
assert.match(convocacao, /Substitutas na rotação: Madame DeepSeek/);
assert.match(convocacao, /Teto: 13 chamada\(s\)\. Esta introdução não gasta fichinha\./);
assert.match(convocacao, /Nenhuma fica quieta/);
assert.match(convocacao, /Erro, falta de API, eco ou monossílabo chama substituta/);
assert.match(convocacao, /Resposta útil vira o disparador da próxima/);
assert.match(convocacao, /Gustavo decide\. Posição 1, pode conectar e começar\./);
assert.ok(convocacao.length < 1400, 'introdução curta no celular: ' + convocacao.length);
assert.ok(!convocacao.includes('gemini|a'), 'grupo/chave não vaza na convocação');

// Cadeia mock: erro e monossílabo não fecham posição; substituta
// completa fecha e vira disparador. Nenhuma chamada real sai daqui.
const respostas = new Map([
  ['Madame Gemini', () => { chamadasApi++; throw new Error('CORS mock'); }],
  ['Madame DeepSeek', () => {
    chamadasApi++;
    return [
      'Posição: guardião do enquadre',
      'Postura: parcial, porque a abertura precisa nomear a fila antes da chamada.',
      'Informação nova: a convocação local pode ser o disparador inicial sem gastar fichinha.',
      'Natureza: fato no código local; hipótese no aparelho até o campo frio.',
      'Risco ou contraexemplo: nome repetido pode confundir quem ocupa a posição.',
      'Passa para a próxima posição: A1 conferir se a fila visual bate com o motor.',
    ].join('\n');
  }],
]);
let atual = formacao.formacao[0].agente;
let falaUtil = '';
for (let tentativa = 0; tentativa < 3 && !falaUtil; tentativa++) {
  try {
    const texto = respostas.get(atual.nick)();
    const avaliacao = avaliarFalaSwarm(texto, []);
    if (avaliacao.cumpre) falaUtil = texto;
  } catch { /* erro chama substituta */ }
  if (!falaUtil) {
    atual = escolherSubstitutaSwarm({
      formacao: formacao.formacao,
      reservas: formacao.reservas,
      posicaoId: 'guardiao',
      jaTentaram: ['Madame Gemini'],
    });
  }
}
assert.equal(atual.nick, 'Madame DeepSeek');
assert.match(falaUtil, /Informação nova:/);
assert.equal(chamadasApi, 2, 'só as tentativas das IAs contam; convocação é zero');
assert.equal(avaliarFalaSwarm('Sim.', []).cumpre, false);

// Fiação na tela/log: Muse fala antes da mula/primeira chamada,
// estados de conexão aparecem e preservação segue no mesmo fluxo.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.match(chat, /say\('Muse',convocacaoMuse,'ia'\)/);
assert.ok(chat.indexOf("say('Muse',convocacaoMuse,'ia')") < chat.indexOf("say('sistema',linhaLogMula(mulaTexto),'sistema')"));
assert.match(chat, /grupo operativo aberto: a Muse chamou as posições/);
assert.match(chat, /está conectando e respondendo/);
assert.match(chat, /conectou e respondeu na posição/);
assert.match(chat, /falhou:/);
assert.match(chat, /rotação Swarm: .* entra na posição/);
assert.match(chat, /disparador .*resposta útil.*vira pergunta disparadora/);
assert.match(html, /labs146/);
assert.match(html, /cole suas chaves, uma por linha/i);
assert.match(chat, /normalizarRelaySambaNova/);
assert.match(chat, /nemotron/i);

console.log('chat-grupo-operativo-labs146 ok');

// Sessão/pausa do log labs144: cápsula nova não rodou porque a
// pausa saiu antes da sessão nova. Agora introdução vem primeiro,
// log antigo não entra e pausa diz quando libera.
import { exportLogMarkdown, collectAgents, parsePool, rotaDaChave } from '../assets/chat.js';
import { PROVIDERS, callProvider, detectProvider } from '../assets/escola.js';
import { textoPausaUltimaHora, quandoLiberaJanela, JANELA_KEY } from '../assets/fichinhas.js';
const agora = Date.UTC(2026, 11, 15, 14, 23);
const stamps = Array.from({ length: 20 }, (_, i) => agora - (50 - i) * 60000);
const store = { getItem: k => k === JANELA_KEY ? JSON.stringify(stamps) : null };
const libera = quandoLiberaJanela(store, 7, 20, agora);
assert.equal(libera, stamps[6] + 3600000);
const pausa = textoPausaUltimaHora({ usadas: 20, planejadas: 7, capJanela: 20, liberaEm: libera, agora });
assert.match(pausa, /20 de 20 chamadas na última hora/);
assert.match(pausa, /Nenhuma chamada saiu e a introdução da Muse não gastou fichinha/);
assert.match(pausa, /Libera espaço para esta conversa às \d{2}:\d{2}/);
assert.match(pausa, /Agora cabem 0 chamada\(s\): reduza teto\/rodadas para 0 ou espere/);
const logNovo = exportLogMarkdown([
  { author: 'Muse', text: convocacao, kind: 'ia', ts: agora },
  { author: 'sistema', text: pausa, kind: 'sistema', ts: agora + 1000 },
], '', {
  versao: 'labs146', quando: new Date(agora).toISOString(), assunto: 'SWARM-SALA-145-01',
  inicioLog: 0, turnosAnteriores: 99, rodadas: 1, planejadas: 7, teto: 13, chamadas: 0,
  benchmark: true, convocacaoMuse: convocacao, parada: pausa,
  agentes: formacao.formacao.map(x => ({ nick: x.agente.nick, name: x.agente.name, provider: x.agente.provider, model: x.agente.model, estado: x.posicao.nome })),
  posicoes: formacao.formacao.map(x => ({ nome: x.posicao.nome, agente: x.agente.nick, provedor: x.agente.name, modelo: x.agente.model, estado: 'aguardando' })),
});
assert.match(logNovo, /Data\/hora: 2026-12-15T14:23:00\.000Z/);
assert.match(logNovo, /Plano: benchmark Swarm Army.*planejadas 7 de teto 13 · chamadas feitas 0/);
assert.match(logNovo, /Introdução da Muse ao grupo operativo: presente nesta sessão, sem gastar fichinha/);
assert.match(logNovo, /turnos anteriores fora desta sessão: 99/);
assert.ok(!logNovo.includes('turno antigo'));
assert.equal((logNovo.match(/^\d+\. \[/gm) || []).length, 2, 'só introdução + pausa na sessão nova');
const chatSrc = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.ok(chatSrc.indexOf('iniciarSessaoNova();') < chatSrc.indexOf('if(plano.bloqueioCap){') + 200);
assert.match(chatSrc, /log=\[\]; logEditado=false; saveLog\(\); render\(\);/);
assert.match(chatSrc, /sessao\.parada=pausa; sessao\.chamadas=0/);

// Roteamento: cada prefixo/formato vai para a empresa certa, com
// endpoint/modelo próprios; ambígua não sonda ninguém.
const caixa = parsePool([
  'AIza' + 'x'.repeat(30),
  'nvapi-chave-falsa',
  'sambanova:123e4567-e89b-12d3-a456-426614174000',
  'gsk_chave-falsa',
  'sk-or-chave-falsa',
  'sk-ant-chave-falsa',
  'xai-chave-falsa',
  'pplx-chave-falsa',
  'fw_chave-falsa',
  'hf_chave-falsa',
  'kilo:chave-falsa',
  'zai:chave-falsa',
  'cohere:chave-falsa',
  'agnes:chave-falsa',
  'chave-ambigua-sem-prefixo',
].join('\n'));
const porRota = Object.fromEntries(caixa.map(a => [a.rotaId || a.provider || 'desconhecida', a]));
assert.equal(porRota.gemini.provider, 'gemini');
assert.equal(porRota.nvidia.endpoint, 'https://integrate.api.nvidia.com/v1/chat/completions');
assert.equal(porRota.sambanova.provider, 'sambanova');
assert.equal(porRota.groq.endpoint, PROVIDERS.groq.endpoint);
assert.equal(porRota.openrouter.endpoint, PROVIDERS.openrouter.endpoint);
assert.equal(porRota.claude.provider, 'claude');
assert.equal(porRota.xai.endpoint, PROVIDERS.xai.endpoint);
assert.equal(porRota.perplexity.endpoint, PROVIDERS.perplexity.endpoint);
assert.equal(porRota.fireworks.endpoint, PROVIDERS.fireworks.endpoint);
assert.equal(porRota.huggingface.endpoint, PROVIDERS.huggingface.endpoint);
assert.equal(porRota.kilo.provider, 'custom');
assert.equal(porRota.kilo.endpoint, 'https://api.kilo.ai/api/gateway/chat/completions');
assert.equal(porRota.zai.endpoint, 'https://api.z.ai/api/paas/v4/chat/completions');
assert.equal(porRota.cohere.endpoint, 'https://api.cohere.ai/compatibility/v1/chat/completions');
assert.equal(porRota.desconhecida.provider, null, 'agnes sem endereço provado e ambígua não chamam');
assert.equal(rotaDaChave('agnes'), null);
// Campo errado: prefixo manda, modelo/endereço do campo não vazam.
const campoErrado = collectAgents([{ provider: 'chatgpt', nick: 'Madame OpenAI', key: 'sambanova:chave-falsa', model: 'gpt-4.1-mini', endpoint: 'https://api.openai.com/v1/chat/completions' }])[0];
assert.equal(campoErrado.provider, 'sambanova');
assert.equal(campoErrado.model, 'gpt-oss-120b');
assert.match(campoErrado.endpoint, /sala-sambanova-relay/);
const caixaSamba = collectAgents([], '123e4567-e89b-12d3-a456-426614174000')[0];
assert.equal(caixaSamba.provider, 'sambanova');
assert.match(caixaSamba.endpoint, /sala-sambanova-relay/, 'caixa única SambaNova usa relay, não direto CORS');
const caixaNvidia = collectAgents([], 'nvapi-chave-falsa')[0];
assert.equal(caixaNvidia.provider, 'nvidia');
assert.equal(caixaNvidia.model, 'nvidia/nemotron-3.5-super-vl-120b-a12b');
// Mock de chamada por rota principal: URL e autenticação certas.
async function mockRota(provider, key, endpoint, model) {
  let pedido = null;
  const texto = await callProvider({
    provider, apiKey: key, endpoint, model, prompt: 'oi', maxTokens: 2000,
    onChamada: async () => ({}),
    fetchImpl: async (url, opts) => {
      pedido = { url, headers: opts.headers, body: JSON.parse(opts.body) };
      const corpo = provider === 'gemini'
        ? { candidates: [{ content: { parts: [{ text: 'ok' }] }, finishReason: 'STOP' }] }
        : provider === 'claude'
          ? { content: [{ type: 'text', text: 'ok' }], stop_reason: 'end_turn' }
          : { choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }] };
      return { ok: true, status: 200, headers: { get: () => null }, json: async () => corpo };
    },
  });
  assert.equal(texto, 'ok');
  return pedido;
}
let pedido = await mockRota('gemini', 'chave-falsa', '', 'gemini-3.5-flash-lite');
assert.match(pedido.url, /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.5-flash-lite:generateContent/);
assert.equal(pedido.headers['x-goog-api-key'], 'chave-falsa');
assert.equal(pedido.headers.Authorization, undefined);
pedido = await mockRota('claude', 'chave-falsa', '', 'claude-sonnet-5-5');
assert.equal(pedido.url, 'https://api.anthropic.com/v1/messages');
assert.equal(pedido.headers['x-api-key'], 'chave-falsa');
for (const id of ['chatgpt', 'groq', 'openrouter', 'nvidia', 'deepseek', 'mistral', 'xai', 'cerebras', 'perplexity', 'qwen', 'kimi', 'minimax', 'fireworks', 'scaleway', 'github', 'huggingface', 'aion', 'telekom', 'meta']) {
  pedido = await mockRota(id, 'chave-falsa', '', PROVIDERS[id].tiers.mid);
  assert.equal(pedido.url, PROVIDERS[id].endpoint, id);
  assert.equal(pedido.headers.Authorization, 'Bearer chave-falsa', id);
  assert.equal(pedido.body.model, PROVIDERS[id].tiers.mid, id);
}
pedido = await mockRota('sambanova', 'chave-falsa', caixaSamba.endpoint, caixaSamba.model);
assert.match(pedido.url, /sala-sambanova-relay/);
assert.equal(pedido.headers.Authorization, 'Bearer chave-falsa');
assert.equal(pedido.body.model, 'gpt-oss-120b');
assert.equal(detectProvider('chave-ambigua-sem-prefixo'), null);
console.log('chat-grupo-operativo-labs146 sessão/pausa/rotas ok');
