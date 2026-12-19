// Sessão longa durável — ideias do Omega (future-agi/omega, Apache-2.0)
// reimplementadas com código próprio AGPL, sem copiar código do Omega:
// objetivo persistido na hora, checkpoint a cada passo, recuperação de
// queda sem repetir passo concluído, memória escopada por dono,
// especialistas com fronteira/pronto, vendor:modelo e orçamento
// compartilhado com teto. No navegador não há servidor: a sessão vive
// no aparelho (localStorage) e só anda com a página aberta ou ao
// reabrir — nada roda escondido, nada gasta sem ação nomeada.
// Gustavo decide; executor nunca aprova o próprio trabalho.

export const CATALOGO_PROVEDORES = [
  'openai', 'anthropic', 'google', 'groq', 'openrouter', 'xai',
  'deepseek', 'mistral', 'azure', 'vertex', 'ollama', 'bedrock',
  'cohere', 'watsonx', 'sap-ai-core', 'openai-compativel',
  'personalizado', 'demo',
];

export function analisarVendorModelo(texto) {
  const t = String(texto || '').trim();
  const i = t.indexOf(':');
  if (i <= 0 || i === t.length - 1) {
    throw new Error('modelo no formato vendor:modelo, ex.: openrouter:qwen/qwen3-coder');
  }
  return { provedor: t.slice(0, i), modelo: t.slice(i + 1) };
}

export const ESPECIALISTAS = [
  { nome: 'pesquisadora', papel: 'pesquisa', voz: 'bibliotecária',
    fronteira: 'só fontes nomeadas; NÃO LIDO quando não ler',
    pronto: 'fato com fonte ou lacuna nomeada' },
  { nome: 'trabalhadora', papel: 'execução', voz: 'trabalhadora',
    fronteira: 'só a frente dela, clone isolado, sem guardado/chaves',
    pronto: 'teste vermelho→verde e relatório' },
  { nome: 'revisora', papel: 'revisão', voz: 'revisora',
    fronteira: 'revisa diff alheio; não aprova o próprio trabalho',
    pronto: 'comentários por linha com severidade' },
  { nome: 'adversaria', papel: 'adversária', voz: 'adversária',
    fronteira: 'procura a fuga: download sem pronto, segredo no log, retry escondido',
    pronto: 'fuga reproduzida em teste ou ausência nomeada' },
  { nome: 'verificadora', papel: 'verificadora', voz: 'revisora',
    fronteira: 'lê diff e roda suíte; não escreve o código que confere',
    pronto: 'suíte verde conferida ou falha nomeada' },
  { nome: 'integradora', papel: 'integração', voz: 'integradora',
    fronteira: 'junta só o provado; Gustavo aprova publicar',
    pronto: 'pacote com rollback e prova classificada' },
];

const segredoRe = /(sk-or-v1-|sk-|ghp_|github_pat_|AKIA|AIza|ya29\.|xox[baprs]-)[A-Za-z0-9_\-]{8,}/g;
export const sanitizarSessao = t => String(t).replace(segredoRe, '[segredo removido]');

// --- Memória escopada (ideia Omega Memory, sem vetor, no aparelho) ---
export function criarMemoria() { return { registros: [] }; }

export function guardarMemoria(m, { escopo, dono, texto, tags = [] } = {}) {
  if (!escopo || !dono) throw new Error('memória precisa de escopo e dono nomeados');
  if (!String(texto || '').trim()) throw new Error('memória vazia não guarda');
  const r = {
    id: 'mem-' + (m.registros.length + 1) + '-' + Date.now().toString(36),
    escopo, dono, texto: sanitizarSessao(texto), tags: [...tags],
    em: new Date().toISOString(),
  };
  m.registros.push(r);
  return r;
}

export function lembrarMemoria(m, { escopo, dono, busca = '' } = {}) {
  const q = String(busca).toLowerCase();
  return m.registros.filter(r =>
    r.escopo === escopo && r.dono === dono &&
    (!q || r.texto.toLowerCase().includes(q) ||
     r.tags.some(t => t.toLowerCase().includes(q))));
}

export function apagarMemoria(m, { escopo, dono } = {}) {
  const antes = m.registros.length;
  m.registros = m.registros.filter(r => !(r.escopo === escopo && r.dono === dono));
  return {
    reciboId: 'apagado-' + Date.now().toString(36),
    apagados: antes - m.registros.length, escopo, dono,
    em: new Date().toISOString(),
  };
}

// --- Sessão longa com checkpoint e recuperação ---
export function armazenamentoMemoria() {
  const dados = new Map();
  return {
    get: k => dados.has(k) ? dados.get(k) : null,
    set: (k, v) => dados.set(k, String(v)),
    remove: k => dados.delete(k),
  };
}

export function armazenamentoAparelho() {
  try {
    const ls = globalThis.localStorage;
    if (!ls) return armazenamentoMemoria();
    return {
      get: k => ls.getItem(k),
      set: (k, v) => ls.setItem(k, v),
      remove: k => ls.removeItem(k),
    };
  } catch { return armazenamentoMemoria(); }
}

let seq = 0;
export function criarSessao({ objetivo, tetoFichinhas, passos = [] } = {}) {
  if (!String(objetivo || '').trim()) throw new Error('objetivo nomeado é obrigatório');
  if (!(tetoFichinhas >= 0)) throw new Error('teto de fichinhas decidido pela pessoa');
  const ids = new Set();
  const ps = passos.map(p => {
    if (!p.id || ids.has(p.id)) throw new Error('passo precisa de id único: ' + p.id);
    ids.add(p.id);
    return {
      id: p.id, especialista: p.especialista || 'trabalhadora',
      custo: Number(p.custo) || 0, dependeDe: [...(p.dependeDe || [])],
      estado: 'na-fila', resultado: null,
    };
  });
  return {
    id: 'sessao-' + Date.now().toString(36) + '-' + (++seq),
    objetivo: sanitizarSessao(objetivo), tetoFichinhas,
    gasto: 0, estado: 'na-fila', retry: false, passos: ps,
    eventos: [{ tipo: 'criada', em: new Date().toISOString() }],
    recuperada: false, aviso: '',
  };
}

export function checkpoint(sessao, store) {
  const copia = JSON.parse(JSON.stringify(sessao));
  copia.eventos.push({ tipo: 'checkpoint', em: new Date().toISOString() });
  store.set('sessao-longa:' + sessao.id, JSON.stringify(copia));
  store.set('sessao-longa:ultima', sessao.id);
  return copia;
}

export function concluirPasso(sessao, passoId, resultado) {
  const p = sessao.passos.find(x => x.id === passoId);
  if (!p) throw new Error('passo desconhecido: ' + passoId);
  if (p.estado === 'concluido') return p; // idempotente: não repete nem cobra
  const faltam = p.dependeDe.filter(d =>
    sessao.passos.find(x => x.id === d)?.estado !== 'concluido');
  if (faltam.length) throw new Error('dependência não concluída: ' + faltam.join(', '));
  if (sessao.gasto + p.custo > sessao.tetoFichinhas) {
    sessao.estado = 'pausado-teto'; sessao.retry = false;
    throw new Error('teto de fichinhas estouraria: pausado-teto, sem retry, pergunta antes de gastar');
  }
  sessao.gasto += p.custo;
  p.estado = 'concluido';
  p.resultado = sanitizarSessao(resultado ?? '');
  sessao.eventos.push({ tipo: 'passo-concluido', passo: passoId, em: new Date().toISOString() });
  if (sessao.passos.every(x => x.estado === 'concluido')) sessao.estado = 'concluida-aguardando-gustavo';
  return p;
}

export function recuperarSessao(store, id) {
  const bruto = store.get('sessao-longa:' + id);
  if (!bruto) throw new Error('sessão não encontrada no aparelho: ' + id);
  const s = JSON.parse(bruto);
  let voltou = 0;
  for (const p of s.passos) {
    if (p.estado === 'trabalhando') { p.estado = 'na-fila'; voltou++; }
  }
  s.recuperada = true;
  s.aviso = 'Sessão recuperada do checkpoint: ' + voltou +
    ' passo(s) em andamento voltaram para a fila, sem repetir os concluídos nem cobrar de novo.';
  s.eventos.push({ tipo: 'recuperada', em: new Date().toISOString() });
  return s;
}

export function exportarSessao(sessao) {
  return sanitizarSessao(JSON.stringify({
    tipo: 'sessao-longa', id: sessao.id, objetivo: sessao.objetivo,
    estado: sessao.estado, tetoFichinhas: sessao.tetoFichinhas,
    gasto: sessao.gasto, retry: false, chave: 'nunca exportada',
    passos: sessao.passos, eventos: sessao.eventos,
  }, null, 2));
}

// --- UI do laboratório (demo sem chave, sem rede) ---
if (typeof document !== 'undefined' && document.querySelector('#sessao-criar')) {
  const $ = s => document.querySelector(s);
  const store = armazenamentoAparelho();
  const memoria = criarMemoria();
  let sessao = null;
  const mostrar = () => {
    $('#sessao-saida').textContent = sessao
      ? exportarSessao(sessao) + (sessao.aviso ? '\n\n' + sessao.aviso : '')
      : 'Sem sessão ainda.';
  };
  $('#sessao-criar').onclick = () => {
    try {
      sessao = criarSessao({
        objetivo: $('#sessao-objetivo').value || 'sessão longa de teste',
        tetoFichinhas: Number($('#teto').value) || 10,
        passos: [
          { id: 'pesquisar', especialista: 'pesquisadora', custo: 1 },
          { id: 'revisar', especialista: 'revisora', custo: 1, dependeDe: ['pesquisar'] },
          { id: 'verificar', especialista: 'verificadora', custo: 1, dependeDe: ['revisar'] },
        ],
      });
      checkpoint(sessao, store);
      mostrar();
    } catch (e) { $('#sessao-saida').textContent = 'Parado: ' + e.message; }
  };
  $('#sessao-avancar').onclick = () => {
    if (!sessao) return mostrar();
    try {
      const prox = sessao.passos.find(p => p.estado === 'na-fila');
      if (prox) {
        prox.estado = 'trabalhando'; checkpoint(sessao, store);
        concluirPasso(sessao, prox.id, 'demo sem chave: passo simulado e rotulado');
        checkpoint(sessao, store);
      }
      mostrar();
    } catch (e) { $('#sessao-saida').textContent = 'Parado: ' + e.message; }
  };
  $('#sessao-queda').onclick = () => {
    if (!sessao) return mostrar();
    const prox = sessao.passos.find(p => p.estado === 'na-fila');
    if (prox) prox.estado = 'trabalhando';
    checkpoint(sessao, store);
    sessao = recuperarSessao(store, sessao.id);
    mostrar();
  };
  $('#memoria-guardar').onclick = () => {
    const r = guardarMemoria(memoria, {
      escopo: 'laboratorio', dono: 'pessoa-deste-aparelho',
      texto: $('#memoria-texto').value, tags: [],
    });
    $('#sessao-saida').textContent = 'Guardado na memória deste aparelho: ' + r.texto;
  };
  $('#memoria-lembrar').onclick = () => {
    const achou = lembrarMemoria(memoria, {
      escopo: 'laboratorio', dono: 'pessoa-deste-aparelho',
      busca: $('#memoria-texto').value,
    });
    $('#sessao-saida').textContent = achou.length
      ? achou.map(r => '• ' + r.texto).join('\n')
      : 'Nada lembrado com essa busca neste aparelho.';
  };
}
