// Plugin de diagnóstico da Sala (pedido do Gustavo 11/12/2026 03:30:
// "data mining melhor nesse ticket, com mais informação" + "plugin
// que tira mais informação/diagnóstico, tipo o outro que parecia
// ter mais").
//
// Desenho: módulo PRÓPRIO, local, sem script de terceiro na página
// que lê chave (risco já registrado: script de terceiro lê o que a
// página lê; iframe de outra origem não). Ideias emprestadas de
// ferramentas conhecidas, sem importar nenhuma: release/environment
// e breadcrumbs fechados (estilo Sentry), atributos fechados
// (estilo OpenTelemetry), agregado sem pessoa (estilo Plausible).
// Autocapture de clique/texto (estilo PostHog) foi RECUSADO: aqui
// nada de texto digitado, conversa, assunto, chave, nome, IP ou
// fingerprint entra — só enums e faixas de uma whitelist fechada.
//
// O plugin alimenta: (1) o ticket de um toque (só com clique da
// pessoa, nunca automático) e (2) o benchmark agregado opt-in
// (só faixas/enums, e só se a pessoa ligou o opt-in; DNT/GPC
// continuam mandando lá). Ligável/desligável na tela; desligado,
// o ticket volta ao DIAG simples de antes. "Não gravar" continua
// acima de tudo: com ele ligado, diagnóstico nenhum vai.
//
// Estado: implementado LOCALMENTE, aguardando o fim do teste da
// chave falsa labs76 pra publicar (deploy durante o teste
// contaminaria a medição). Android não validado.

export const DIAG_PLUGIN_KEY = 'sala-diag-plugin';
export const DIAG_ETAPAS = ['abertura', 'conversa', 'benchmark', 'sumarizadora', 'demo', 'ticket', 'desconhecida'];
export const DIAG_ERROS = ['sem-erro', 'auth', 'rate-429', 'rede-cors', 'timeout', 'servidor-5xx', 'eco', 'teto', 'alta-demanda', 'billing', 'parado-pessoa', 'conclusao', 'formacao-incompleta', 'modelo-invalido', 'desconhecido'];
export const DIAG_PARADAS = ['conversando', 'rodadas-completas', 'teto', 'anti-eco', 'parado-pessoa', 'conclusao', 'sem-sessao', 'desconhecida'];
export const DIAG_TELAS = ['pequena', 'media', 'grande', 'desconhecida'];
export const DIAG_MEMORIAS = ['ate-2gb', '4gb', '6-8gb', 'mais-8gb', 'desconhecida'];
export const DIAG_NAVEGADORES = ['chrome', 'firefox', 'safari', 'edge', 'samsung', 'outro'];
export const DIAG_SOS = ['android', 'ios', 'windows', 'macos', 'linux', 'outro'];
export const DIAG_TEMPOS = ['ate-10s', '10s-1min', '1-5min', '5min-mais', 'desconhecido'];
// Provedores conhecidos: só o ID entra, contado. Nome digitado pela
// pessoa (provedor próprio) NUNCA entra — vira 'custom'.
export const DIAG_PROVEDORES = ['gemini', 'meta', 'claude', 'openai', 'grok', 'deepseek', 'groq', 'nvidia', 'telekom', 'custom', 'desconhecida', 'outro'];

const umDe = (v, lista, padrao) => (lista.includes(v) ? v : padrao);
const conta = (v, teto = 999) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(teto, n) : 0;
};
const versaoOk = (v) => (/^labs\d{1,4}$/.test(String(v || '')) ? String(v) : 'desconhecida');

export function faixaTela(largura) {
  const w = Number(largura);
  if (!Number.isFinite(w) || w <= 0) return 'desconhecida';
  if (w < 480) return 'pequena';
  if (w < 1024) return 'media';
  return 'grande';
}
export function faixaMemoria(deviceMemory) {
  const m = Number(deviceMemory);
  if (!Number.isFinite(m) || m <= 0) return 'desconhecida';
  if (m <= 2) return 'ate-2gb';
  if (m <= 4) return '4gb';
  if (m <= 8) return '6-8gb';
  return 'mais-8gb';
}
export function faixaDuracao(ms) {
  if (!Number.isFinite(ms) || ms < 0) return 'desconhecido';
  if (ms < 10000) return 'ate-10s';
  if (ms < 60000) return '10s-1min';
  if (ms < 300000) return '1-5min';
  return '5min-mais';
}
export function familiaNavegador(userAgent = '') {
  const ua = String(userAgent || '').toLowerCase();
  if (/samsungbrowser/.test(ua)) return 'samsung';
  if (/edg\//.test(ua)) return 'edge';
  if (/firefox|fxios/.test(ua)) return 'firefox';
  if (/chrome|crios/.test(ua)) return 'chrome';
  if (/safari/.test(ua)) return 'safari';
  return 'outro';
}
export function familiaSO(userAgent = '') {
  const ua = String(userAgent || '').toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/windows/.test(ua)) return 'windows';
  if (/macintosh|mac os/.test(ua)) return 'macos';
  if (/linux/.test(ua)) return 'linux';
  return 'outro';
}
// UMA régua só de erro (labs162, triagem dos tickets #8/#9/#10):
// esta é a lista única de falha do sistema. O código do ticket
// (salaDiagLine no chat.js), a classe daqui e o sinal desconhecido
// (sensores-ticket.js) chamam esta função — antes cada um tinha a
// sua régua e o ticket se contradizia (NO_PROOF com "onde bugou"
// acusando, ou falha real sem acusação nenhuma). Aviso informativo
// não acusa ("se der erro...", rede local aberta, parada da
// pessoa); falha real acusa, inclusive posição não cumprida,
// respondeu vazio, interface/patch/proposta recusada e fora desta
// rodada. O texto do erro nunca sai daqui — só a classe fechada.
export const ehMensagemSistema = (m) => !!m && (m.kind === 'sistema' || m.author === 'sistema');
export function classificarMensagemSistema(texto = '') {
  const t = String(texto || '').toLowerCase();
  // Informativo primeiro: falar de erro não é erro.
  if (/se der (erro|alguma coisa)|erro não vira disparador/.test(t)) return 'sem-erro';
  if (/nenhuma (chave|madame|empresa)[^.]*falhou|não houve erro|sem erro no log/.test(t)) return 'sem-erro';
  if (/parado por você|parar pedido|cancelado por você/.test(t)) return 'sem-erro'; // parada da pessoa, não falha; vai no campo parada
  if (/rede local[^.]*\b(aberta|disponível|pronta)\b/.test(t)) return 'sem-erro';
  if (/exige saldo/.test(t) && !/saldo esgotado/.test(t)) return 'sem-erro'; // aviso de saldo, não esgotou
  // labs165 (varredura 17/12, defeito 5): formação curta com
  // posições vazias é falha nomeada, não sem-erro/NO_PROOF — a
  // pessoa clicou porque a conversa saiu incompleta (ticket #10).
  if (/formação curta|formacao curta/.test(t) && /vazia/.test(t)) return 'formacao-incompleta';
  // labs165 (defeito 8): 400/404 de modelo tem classe própria;
  // aviso de modelo digitado fora da lista conferida não acusa.
  if (/\b(400|404)\b[^.]*\b(model|modelo)\b|\b(model|modelo)\b[^.]*\b(400|404|not found|não existe|nao existe|not supported|não suportado|nao suportado|invalid|inválido|invalido)\b|models\/[^\s]+ is not found/.test(t)) return 'modelo-invalido';
  if (/high demand|alta demanda|overloaded/.test(t)) return 'alta-demanda';
  if (/saldo esgotado|insufficient|sem créditos|sem creditos|billing|no credits/.test(t)) return 'billing';
  if (/\b429\b|rate.?limit|quota|cota (lotada|esgotada)|limite de chamadas|too many/.test(t)) return 'rate-429';
  if (/api key not valid|invalid api key|incorrect api key|\b401\b|\b403\b|unauthorized|forbidden|autentica|chave recusada/.test(t)) return 'auth';
  if (/cors|failed to fetch|network error|load failed|não respondeu do navegador|erro de rede|falha de rede|sem conexão/.test(t)) return 'rede-cors';
  if (/timeout|timed out|tempo esgotado|demorou demais|\babort/.test(t)) return 'timeout';
  if (/\b5\d\d\b|server error|internal error/.test(t)) return 'servidor-5xx';
  if (/repetiu o anterior|anti-eco|eco detectado|parou por eco/.test(t)) return 'eco';
  if (/teto de .* atingido|fora pelo teto/.test(t)) return 'teto';
  if (/\bfalhou\b|\bfalha\b|\berro\b|\berror\b|\bfailed\b/.test(t)) return 'desconhecido';
  if (/não cumprida|respondeu vazio|resposta vazia|recusad[ao]\b|fora desta rodada|\bfaltante\b|não deu pra|fora por erro|batch sem formato/.test(t)) return 'desconhecido';
  if (/não (ligou|salvou|carregou|abriu|achei|devolveu|respondeu)\b/.test(t)) return 'desconhecido';
  return 'sem-erro';
}
// Classifica o ÚLTIMO erro do log pela régua única. Conversa
// (humano/IA falando erro) nunca conta.
export function classificarErro(log = []) {
  const msgs = (Array.isArray(log) ? log : []).filter(ehMensagemSistema);
  for (let i = msgs.length - 1; i >= 0; i--) {
    const classe = classificarMensagemSistema(msgs[i].text);
    if (classe !== 'sem-erro') return classe;
  }
  return 'sem-erro';
}
export function classificarParada(parada = '', temSessao = false) {
  const t = String(parada || '').toLowerCase();
  if (!temSessao && !t) return 'sem-sessao';
  if (/conversando/.test(t)) return 'conversando';
  if (/rodadas completas/.test(t)) return 'rodadas-completas';
  if (/teto/.test(t)) return 'teto';
  if (/anti-eco|eco/.test(t)) return 'anti-eco';
  if (/parado/.test(t)) return 'parado-pessoa';
  if (/conclus/.test(t)) return 'conclusao';
  return t ? 'desconhecida' : 'sem-sessao';
}
function contarProvedores(provedores = []) {
  const out = {};
  for (const p of Array.isArray(provedores) ? provedores : []) {
    const id = DIAG_PROVEDORES.includes(p) ? p : 'outro';
    out[id] = Math.min(99, (out[id] || 0) + 1);
  }
  return out;
}
// Modelo: só ID com cara de modelo (minúsculas, dígitos, . _ / -),
// nunca valor de chave (prefixos conhecidos derrubam). Contado.
export function modeloOk(m) {
  const s = String(m || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._/-]{1,60}$/.test(s)) return null;
  if (/^(aiza|nvapi|sk-|gsk_|xai-|hf_|llm_\d+_)/.test(s)) return null;
  return s;
}
function contarModelos(modelos = []) {
  const out = {};
  for (const m of Array.isArray(modelos) ? modelos : []) {
    const id = modeloOk(m) || 'outro';
    out[id] = Math.min(99, (out[id] || 0) + 1);
  }
  return out;
}
export const DIAG_CONCLUSOES = ['resolvido', 'medir-no-aparelho', 'decisao-do-gustavo', 'sem-conclusao', 'outra'];
function conclusaoOk(c) {
  const s = String(c || '').toLowerCase().replace(/_/g, '-').replace(/\s+/g, '-');
  if (!s) return 'sem-conclusao';
  return DIAG_CONCLUSOES.includes(s) ? s : 'outra';
}
// Onde a IA bugou: classe de cada erro do log + turno do último,
// só contagem/índice — texto do erro nunca sai.
function errosDoLog(log = []) {
  const msgs = Array.isArray(log) ? log : [];
  const porClasse = {}; let ultimoTurno = 0;
  msgs.forEach((m, i) => {
    if (!ehMensagemSistema(m)) return;
    const classe = classificarErro([m]);
    if (classe !== 'sem-erro') { porClasse[classe] = Math.min(99, (porClasse[classe] || 0) + 1); ultimoTurno = i + 1; }
  });
  return { porClasse, ultimoTurno };
}
function idiomaOk(idioma) {
  const s = String(idioma || '');
  return /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(s) ? s : 'outro';
}

// Heatmap nosso (Gustavo 03:32: "no mínimo adicionar heat map ao
// diagnóstico do ticket"). Regra dele: nada de heatmap/detalhe
// técnico MOSTRADO na tela — DIAG por trás, invisível pra pessoa.
// Desenho: grade grossa 3×3 da tela (topo/meio/baixo ×
// esquerda/centro/direita), só contagem por zona, em memória da
// sessão (nada guardado entre visitas). Sem conteúdo, sem
// coordenada fina, sem elemento clicado: clique em campo de
// chave/texto/select/editável nem entra na contagem. Só sai do
// aparelho se a pessoa clicar no ticket ou ligar o benchmark
// opt-in; não-gravar e DNT/GPC desligam a coleta.
export const HEATMAP_ZONAS = [
  'topo-esquerda', 'topo-centro', 'topo-direita',
  'meio-esquerda', 'meio-centro', 'meio-direita',
  'baixo-esquerda', 'baixo-centro', 'baixo-direita',
];
export function zonaHeatmap(x, y, largura, altura) {
  const w = Number(largura), h = Number(altura);
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return null;
  const col = Math.min(2, Math.max(0, Math.floor((x / w) * 3)));
  const lin = Math.min(2, Math.max(0, Math.floor((y / h) * 3)));
  return HEATMAP_ZONAS[lin * 3 + col];
}
export function limparHeatmap(bruto) {
  const out = {};
  if (!bruto || typeof bruto !== 'object') return out;
  for (const zona of HEATMAP_ZONAS) {
    const n = conta(bruto[zona], 999);
    if (n > 0) out[zona] = n;
  }
  return out;
}
export function zonaMaisClicada(heatmap) {
  const limpo = limparHeatmap(heatmap);
  let melhor = 'nenhuma', max = 0;
  for (const zona of HEATMAP_ZONAS) {
    if ((limpo[zona] || 0) > max) { max = limpo[zona]; melhor = zona; }
  }
  return melhor;
}
let heatmapSessao = {};
let heatmapLigado = false;
export function obterHeatmap() { return limparHeatmap(heatmapSessao); }
export function zerarHeatmap() { heatmapSessao = {}; }
// Liga a escuta de clique (uma vez). bloqueado() é consultado a
// cada clique: não-gravar/plugin desligado/DNT/GPC = não conta e
// zera o já contado. Campo de chave/texto nunca conta.
export function iniciarHeatmap({ doc = globalThis.document, win = globalThis.window, bloqueado = () => false } = {}) {
  if (heatmapLigado || !doc?.addEventListener || !win) return false;
  heatmapLigado = true;
  doc.addEventListener('click', (e) => {
    try {
      if (bloqueado()) { zerarHeatmap(); return; }
      const alvo = e.target?.closest?.('input,textarea,select,[contenteditable]');
      if (alvo) return;
      const zona = zonaHeatmap(e.clientX, e.clientY, win.innerWidth, win.innerHeight);
      if (zona) heatmapSessao[zona] = Math.min(999, (heatmapSessao[zona] || 0) + 1);
    } catch { /* diagnóstico nunca quebra a sala */ }
  }, true);
  return true;
}

// Coleta fechada: entra objeto solto da página, sai SÓ a whitelist.
// Qualquer campo fora da lista (chave, assunto, conversa, nome,
// texto livre) é descartado aqui, antes de ticket/benchmark.
export function coletarDiagnostico({
  versao = '', modulos = {}, etapa = 'desconhecida', log = [], sessao = null, sessaoAtual = true,
  provedores = [], modelos = [], userAgent = '', larguraTela = null, deviceMemory = null,
  idioma = '', restrito = false, benchOptin = false, agoraMs = null, heatmap = null,
} = {}) {
  const s = sessao && typeof sessao === 'object' ? sessao : null;
  // labs165 (defeito 1): sessão guardada de outra abertura não
  // empresta número pra esta — atuais zerados, velhos só nomeados
  // como sessão anterior. Duração/conclusão idem.
  const atual = sessaoAtual !== false;
  const sessaoAnterior = (!atual && s && (conta(s.planejadas, 99) || conta(s.teto, 99) || conta(s.chamadas, 99) || conta(s.rodadas, 99)))
    ? Object.freeze({ rodadas: conta(s.rodadas, 99), planejadas: conta(s.planejadas, 99), teto: conta(s.teto, 99), chamadas: conta(s.chamadas, 99) })
    : null;
  const inicio = atual && s?.quando ? Date.parse(s.quando) : NaN;
  const duracaoMs = Number.isFinite(inicio) && Number.isFinite(agoraMs) ? agoraMs - inicio : null;
  const mods = {};
  for (const nome of ['chat', 'escola', 'voxel', 'benchmark', 'sumarizadora', 'diagnostico']) {
    if (modulos && modulos[nome] !== undefined) mods[nome] = versaoOk(modulos[nome]);
  }
  return Object.freeze({
    versao: versaoOk(versao),
    modulos: mods,
    etapa: umDe(etapa, DIAG_ETAPAS, 'desconhecida'),
    erro: classificarErro(log),
    // labs162 (ticket #8): parada só vale se for da sessão atual.
    // Abertura sem chamada nova, ou sessão guardada de outra
    // abertura (sessaoAtual=false, marca do chat.js), não herda a
    // parada velha — diz sem-sessao, sem fingir que parou agora.
    parada: (sessaoAtual === false || etapa === 'abertura')
      ? 'sem-sessao' : classificarParada(s?.parada || '', !!s),
    mensagens: conta(Array.isArray(log) ? log.length : 0),
    rodadas: atual ? conta(s?.rodadas, 99) : 0,
    planejadas: atual ? conta(s?.planejadas, 99) : 0,
    teto: atual ? conta(s?.teto, 99) : 0,
    chamadas: atual ? conta(s?.chamadas, 99) : 0,
    sessaoAnterior,
    madames: conta(Array.isArray(provedores) ? provedores.length : 0, 99),
    chavesUsadas: conta(Array.isArray(provedores) ? provedores.length : 0, 99),
    provedores: contarProvedores(provedores),
    modelos: contarModelos(modelos),
    perguntas: conta((Array.isArray(log) ? log : []).filter((m) => m && m.kind === 'humano').length),
    falasIA: conta((Array.isArray(log) ? log : []).filter((m) => m && m.kind === 'ia').length),
    errosPorClasse: errosDoLog(log).porClasse,
    ultimoErroTurno: conta(errosDoLog(log).ultimoTurno),
    conclusao: atual ? conclusaoOk(s?.conclusao) : 'sem-conclusao',
    disparadores: conta((Array.isArray(log) ? log : []).filter((m) => ehMensagemSistema(m) && /disparador/i.test(String(m.text || ''))).length, 99),
    duracaoSessao: faixaDuracao(duracaoMs),
    tela: faixaTela(larguraTela),
    memoria: faixaMemoria(deviceMemory),
    navegador: familiaNavegador(userAgent),
    so: familiaSO(userAgent),
    idioma: idiomaOk(idioma),
    restrito: restrito === true,
    benchOptin: benchOptin === true,
    heatmap: limparHeatmap(heatmap),
  });
}

// Linha de máquina (minerável) + leitura humana curta. Só enums,
// faixas e contagens — conferir no olho que não há texto livre.
export function diagLinha(diag) {
  if (!diag) return '';
  // '=' e não ':': "gemini:1" colidiria com o saneamento de chave
  // empresa:CHAVE do ticket e comeria o resto da linha.
  const prov = Object.entries(diag.provedores || {}).sort().map(([k, v]) => k + '=' + v).join(',');
  const mods = Object.entries(diag.modulos || {}).sort().map(([k, v]) => k + '=' + v).join(',');
  return 'DIAGX: v=' + diag.versao
    + (mods ? '|mod=' + mods : '')
    + '|etapa=' + diag.etapa + '|erro=' + diag.erro + '|parada=' + diag.parada
    + '|msgs=' + diag.mensagens + '|rodadas=' + diag.rodadas
    + '|chamadas=' + diag.chamadas + '/' + diag.planejadas + '|teto=' + diag.teto
    + (diag.sessaoAnterior ? '|sessaoAnterior=' + diag.sessaoAnterior.chamadas + '/' + diag.sessaoAnterior.planejadas + ',teto=' + diag.sessaoAnterior.teto + ',rodadas=' + diag.sessaoAnterior.rodadas : '')
    + '|madames=' + diag.madames + '|chaves=' + (diag.chavesUsadas ?? diag.madames) + (prov ? '|prov=' + prov : '')
    + (Object.keys(diag.modelos || {}).length ? '|modelos=' + Object.entries(diag.modelos).sort().map(([k, v]) => k + '=' + v).join(',') : '')
    + '|perguntas=' + (diag.perguntas ?? 0) + '|falasIA=' + (diag.falasIA ?? 0)
    + (Object.keys(diag.errosPorClasse || {}).length ? '|erros=' + Object.entries(diag.errosPorClasse).sort().map(([k, v]) => k + '=' + v).join(',') + '|ultimoErroTurno=' + (diag.ultimoErroTurno ?? 0) : '')
    + '|conclusao=' + (diag.conclusao || 'sem-conclusao') + '|disparadores=' + (diag.disparadores ?? 0)
    + '|duracao=' + diag.duracaoSessao + '|tela=' + diag.tela
    + '|mem=' + diag.memoria + '|nav=' + diag.navegador + '|so=' + diag.so
    + '|idioma=' + diag.idioma
    + '|restrito=' + (diag.restrito ? 1 : 0) + '|bench=' + (diag.benchOptin ? 1 : 0)
    + (Object.keys(diag.heatmap || {}).length
      ? '|heat=' + HEATMAP_ZONAS.filter((z) => diag.heatmap[z]).map((z) => z + '=' + diag.heatmap[z]).join(',')
      : '');
}
export function diagHumano(diag) {
  if (!diag) return '';
  return [
    '## Diagnóstico (plugin local, sem chave/conversa/assunto)',
    '- Versão da página: ' + diag.versao
      + (Object.keys(diag.modulos || {}).length
        ? ' · módulos: ' + Object.entries(diag.modulos).sort().map(([k, v]) => k + ' ' + v).join(', ') : ''),
    '- Etapa: ' + diag.etapa + ' · parada: ' + diag.parada + ' · erro classificado: ' + diag.erro,
    '- Contagens: mensagens ' + diag.mensagens + ' · rodadas ' + diag.rodadas
      + ' · chamadas ' + diag.chamadas + '/' + diag.planejadas + ' (teto ' + diag.teto + ')'
      + ' · madames logadas ' + diag.madames
      + (Object.keys(diag.provedores || {}).length
        ? ' (' + Object.entries(diag.provedores).sort().map(([k, v]) => k + '×' + v).join(', ') + ')' : '')
      + ' · chaves usadas ' + (diag.chavesUsadas ?? diag.madames) + ' (só contagem, nunca o valor)'
      + (Object.keys(diag.modelos || {}).length
        ? ' · modelos: ' + Object.entries(diag.modelos).sort().map(([k, v]) => k + '×' + v).join(', ') : '')
      + ' · perguntas da pessoa ' + (diag.perguntas ?? 0) + ' · falas de IA ' + (diag.falasIA ?? 0)
      + (Object.keys(diag.errosPorClasse || {}).length
        ? ' · onde bugou: ' + Object.entries(diag.errosPorClasse).sort().map(([k, v]) => k + '×' + v).join(', ') + ' (último no turno ' + (diag.ultimoErroTurno ?? 0) + ')' : ' · sem erro no log')
      + ' · conclusão ' + (diag.conclusao || 'sem-conclusao') + ' · disparadores ' + (diag.disparadores ?? 0),
    '- Aparelho em faixas: tela ' + diag.tela + ' · memória ' + diag.memoria
      + ' · navegador ' + diag.navegador + ' · sistema ' + diag.so + ' · idioma ' + diag.idioma,
    ...(diag.sessaoAnterior
      ? ['- Sessão anterior (não é esta abertura): chamadas ' + diag.sessaoAnterior.chamadas + '/' + diag.sessaoAnterior.planejadas
        + ' (teto ' + diag.sessaoAnterior.teto + ') · rodadas ' + diag.sessaoAnterior.rodadas]
      : []),
    '- Sessão: duração ' + diag.duracaoSessao + ' · modo restrito ' + (diag.restrito ? 'ligado' : 'desligado')
      + ' · benchmark agregado ' + (diag.benchOptin ? 'ligado' : 'desligado'),
    ...(Object.keys(diag.heatmap || {}).length
      ? ['- Zonas de clique (grade grossa 3×3, sem conteúdo): '
        + HEATMAP_ZONAS.filter((z) => diag.heatmap[z]).map((z) => z + '×' + diag.heatmap[z]).join(', ')]
      : []),
    diagLinha(diag),
  ].join('\n');
}

// Recorte pro benchmark agregado opt-in: ainda mais fechado que o
// ticket (só faixas/enums que viram contador). Quem chama só pode
// enviar se o opt-in estiver ligado — a trava mora no
// benchmark-pagina.js; aqui só o esquema.
export function diagParaBenchmark(diag) {
  if (!diag) return null;
  // Sem navegador/SO aqui: o benchmark agregado nunca tocou em
  // user-agent (guarda antiga do projeto) e continua sem tocar.
  // Família de navegador/SO só vai no ticket clicado pela pessoa.
  return {
    etapa: umDe(diag.etapa, DIAG_ETAPAS, 'desconhecida'),
    erro: umDe(diag.erro, DIAG_ERROS, 'desconhecido'),
    tela: umDe(diag.tela, DIAG_TELAS, 'desconhecida'),
    memoria: umDe(diag.memoria, DIAG_MEMORIAS, 'desconhecida'),
    // Heatmap no agregado: só a zona mais clicada (enum), nunca a
    // grade inteira nem coordenada. Sem clique contado = nenhuma.
    zona: zonaMaisClicada(diag.heatmap),
  };
}
export function validarDiagBenchmark(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const out = diagParaBenchmark(obj);
  if ([...HEATMAP_ZONAS, 'nenhuma'].includes(obj.zona)) out.zona = obj.zona;
  // Só devolve se TODOS os campos já vieram dentro da whitelist:
  // campo estranho ou valor fora da lista derruba o recorte inteiro.
  for (const k of Object.keys(obj)) if (!(k in out)) return null;
  for (const k of Object.keys(out)) if (obj[k] !== out[k]) return null;
  return out;
}
