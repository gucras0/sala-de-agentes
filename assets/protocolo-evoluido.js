// protocolo-evoluido.js — LIC-098 (14/12/2026), local isolado,
// NÃO publicado e NÃO importado pelo fluxo do site. Não toca chave,
// guardado, PDF, complete, service worker nem UI. G0 segue aberto.
//
// Evolução do protocolo a partir de tudo conversado/colado em
// 14/12/2026: Swarm é o primeiro comando; depois BOOT, objetivo da
// rodada, sete vozes com interdição, sete níveis, registro de
// divergências, livro de evidências, memória negativa, passagem
// adversária, U-FILTRO com resíduo, passagem de bastão e gerador de
// perguntas. Consenso é acordo, nunca verdade. Nenhuma transformação
// sobe o status de uma afirmação sem evidência nova. A cadeira vazia
// DECISAO-GUSTAVO nasce em branco e o código nunca a preenche.

export const VOZES = [
  { id: 'guardiao', nome: 'Guardião do enquadre',
    interdicao: 'não deixo passar desvio da tarefa primária' },
  { id: 'trabalhadora', nome: 'Trabalhadora',
    interdicao: 'não deixo passar implementação antes da prova' },
  { id: 'revisora', nome: 'Revisora',
    interdicao: 'não deixo passar confusão entre fato e hipótese' },
  { id: 'adversaria', nome: 'Adversária',
    interdicao: 'não deixo passar sobrevivente sem contraexemplo' },
  { id: 'bibliotecaria', nome: 'Bibliotecária',
    interdicao: 'não deixo passar citação fantasma' },
  { id: 'observador', nome: 'Observador do processo',
    interdicao: 'não deixo passar repetição, pressa e concordância fácil sem nome' },
  { id: 'integradora', nome: 'Integradora',
    interdicao: 'não deixo passar merge que apaga divergência' },
];

export const SETE_NIVEIS = ['fato', 'mecanismo', 'causa', 'consequencia',
  'alternativa', 'risco-limite', 'decisao-ou-proxima-prova'];

const NEGATIVOS = ['NOT_READ', 'NOT_FOUND', 'NOT_MEASURED',
  'NOT_REPRODUCED', 'NOT_PROVEN', 'REJECTED', 'CONTRADICTED'];
const STATUS = ['HIPOTESE', 'OBSERVADO', 'REPRODUZIDO', 'FATO', 'REJEITADO'];

// BOOT: abre a rodada com estado mínimo herdado. A decisão de Gustavo
// é forçada em branco mesmo se alguém tentar pré-preencher.
export function boot({ objetivo = '', estado = {}, jaFeito = [],
  proibidoRepetir = [], contador = '' } = {}) {
  return {
    objetivo, estado, jaFeito, proibidoRepetir, contador,
    decisaoGustavo: '',
    vozes: {}, divergencias: [], evidencias: [], negativos: [],
    acordos: [], status: 'ABERTO',
  };
}

const CAMPOS_VOZ = ['recebido', 'mudou', 'passa', 'cegueira',
  'observacao', 'evidencia', 'duvida', 'contraexemplo', 'proximoTeste'];

export function registrarVoz(state, vozId, registro = {}) {
  if (!VOZES.some(v => v.id === vozId)) throw new Error(`voz desconhecida: ${vozId}`);
  for (const c of CAMPOS_VOZ)
    if (!registro[c]) throw new Error(`voz ${vozId} sem campo obrigatório: ${c}`);
  state.vozes[vozId] = { ...registro };
  return state.vozes[vozId];
}

// Divergência nunca é resolvida automaticamente nem apagada no merge.
export function registrarDivergencia(state, { a, b, baseA = '', baseB = '', proximoTeste = '' } = {}) {
  const d = { id: `D-${String(state.divergencias.length + 1).padStart(3, '0')}`,
    a, b, baseA, baseB, proximoTeste, status: 'ABERTO' };
  state.divergencias.push(d);
  return d;
}

export function registrarEvidencia(state, { claim, source = '', agent = '', status = 'HIPOTESE' } = {}) {
  if (!STATUS.includes(status)) throw new Error(`status inválido: ${status}`);
  const e = { id: `E-${String(state.evidencias.length + 1).padStart(3, '0')}`,
    claim, source, agent, status, reproduced: false, historico: [] };
  state.evidencias.push(e);
  return e;
}

// Subir status exige evidência nova nomeada; cópia/concordância não sobe.
export function subirStatus(state, id, novo, { evidenciaNova = '' } = {}) {
  const e = state.evidencias.find(x => x.id === id);
  if (!e) throw new Error(`evidência desconhecida: ${id}`);
  if (!STATUS.includes(novo)) throw new Error(`status inválido: ${novo}`);
  if (!evidenciaNova) throw new Error('status não sobe sem evidência nova');
  e.historico.push({ de: e.status, para: novo, evidenciaNova });
  e.status = novo;
  if (novo === 'REPRODUZIDO') e.reproduced = true;
  return e;
}

export function registrarNegativo(state, tipo, descricao) {
  if (!NEGATIVOS.includes(tipo)) throw new Error(`memória negativa inválida: ${tipo}`);
  const n = { tipo, descricao };
  state.negativos.push(n);
  return n;
}

// Sobreviver ao ataque não é estar provado: proven é sempre false aqui;
// prova vem de teste reproduzido e palavra de Gustavo, fora do módulo.
export function passagemAdversaria(conclusao, ataques = []) {
  return { conclusao,
    survivedAttack: !ataques.some(a => a.derruba),
    proven: false, ataques };
}

// U-FILTRO: preservar antes de explicar. Nível 0 pergunta quais
// pressupostos decidem o que o fenômeno é. Quatro filtros paralelos.
// Resíduo = observação menos explicações conhecidas controladas.
// Resíduo aberto é RESIDUO-UF, nunca entidade afirmada.
export function uFiltro(evento = {}, explicacoes = []) {
  const observacoes = evento.observacoes || [];
  const explicadas = new Set(explicacoes.map(e => e.observacao));
  const residuo = observacoes.filter(o => !explicadas.has(o));
  return {
    id: evento.id || 'UF-SEM-ID',
    bruto: structuredClone(evento),
    nivel0: 'quais pressupostos estou usando para decidir o que isto é? ' +
      'coincidência é hipótese, não observação',
    filtros: {
      epistemicos: 'o que sabemos, com fonte e nível de leitura',
      computacionais: 'como o sistema poderia ter produzido isto',
      humanos: 'como expectativa, linguagem e percepção intermediaram',
      anomalos: 'sobrou algo depois dos três filtros anteriores?',
    },
    explicacoes, residuo,
    status: residuo.length ? 'RESIDUO-UF' : 'EXPLICADO',
    sobrenatural: false,
  };
}

// Consenso registra acordo; verdade fica null até prova fora daqui.
export function registrarAcordo(state, claim, agentes = []) {
  const ac = { claim, agreement: agentes.length, agentes, truth: null };
  state.acordos.push(ac);
  return ac;
}

// Passagem de bastão: cápsula curta para a próxima conversa nascer
// inteira, sem apagar divergência, negativo nem incerteza.
export function passagemDeBastao(state) {
  const linhas = [
    'BLOCO-CAPSULA protocolo-evoluido',
    `OBJETIVO-DA-RODADA: ${state.objetivo}`,
    `CONTADOR: ${state.contador}`,
    'DECISAO-GUSTAVO: ',
    `VOZES-REGISTRADAS: ${Object.keys(state.vozes).join(', ') || 'nenhuma'}`,
    'EVIDENCIAS:',
    ...state.evidencias.map(e => `- ${e.id} [${e.status}] ${e.claim} (fonte: ${e.source || 'AUSENTE'})`),
    'DIVERGENCIAS:',
    ...state.divergencias.map(d => `- ${d.id} [${d.status}] ${d.a} × ${d.b}; próximo teste: ${d.proximoTeste || 'AUSENTE'}`),
    'MEMORIA-NEGATIVA:',
    ...state.negativos.map(n => `- ${n.tipo}: ${n.descricao}`),
    `STATUS: ${state.status}`,
    'pagina',
  ];
  return linhas.join('\n');
}

// Gerador de perguntas: a rodada fecha gerando a próxima investigação.
export function gerarPerguntas(state) {
  const qs = [];
  for (const d of state.divergencias.filter(d => d.status === 'ABERTO'))
    qs.push(`Divergência ${d.id} aberta: rodar o próximo teste ${d.proximoTeste || 'ainda AUSENTE'}?`);
  for (const n of state.negativos)
    qs.push(`Memória negativa ${n.tipo}: ${n.descricao} — o que fecharia isto?`);
  qs.push('O que a gente não está vendo nesse negócio?');
  qs.push('Qual é o seu limite de copiar e colar, em caracteres?');
  return qs;
}
