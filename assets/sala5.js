// Sala 5 — conferir as opções antes de fazer a chamada aos agentes.
// Esta página não chama API, não lê chave e não gasta fichinha:
// ela monta a conferência (modo, rota, teto, cache, substituta,
// privacidade) e a cápsula para a pessoa aprovar antes de qualquer
// chamada de verdade na Sala das madames ou no futuro PR Agent.
import { POSICOES_SWARM } from './swarm-army.js';
import { limparTarefaSala3 } from './sala3.js';

const clampInt = (valor, min, max, padrao) => {
  const n = Math.trunc(Number(valor));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : padrao;
};

export const MODOS_CHAMADA_SALA5 = {
  ensaio: { nome: 'Ensaio — conferir sem gastar', agentesPorRodada: 0 },
  uma: { nome: 'Uma agente', agentesPorRodada: 1 },
  cruzada: { nome: 'Revisão cruzada — trabalhadora, revisora e adversária', agentesPorRodada: 3 },
  swarm: { nome: 'Swarm completo — sete posições', agentesPorRodada: 7 },
  benchmark: { nome: 'Benchmark — uma chamada de cada configurada', agentesPorRodada: null },
};

export const ROTAS_CHAMADA_SALA5 = {
  deterministico: 'determinístico local primeiro (teste, grep, lint, sanitizador); IA só no que sobrar',
  gratis: 'OpenRouter/API grátis configurada pela pessoa, respeitando quota e termos',
  barata: 'configurada grátis/barata da pessoa',
  forte: 'modelo forte só com justificativa escrita e dentro do teto',
  local: 'modelo local no aparelho/computador da pessoa, sem sair daqui',
};

const POSICOES_CRUZADA = ['trabalhadora', 'revisora', 'adversaria'];

export function montarPlanoChamadaSala5(opcoes = {}) {
  const modo = MODOS_CHAMADA_SALA5[opcoes.modo] ? opcoes.modo : 'ensaio';
  const rotaPedida = ROTAS_CHAMADA_SALA5[opcoes.rota] ? opcoes.rota : 'deterministico';
  const teto = clampInt(opcoes.teto, 1, 20, 4);
  const rodadas = clampInt(opcoes.rodadas, 1, 5, 1);
  const tempoPorAgenteSeg = clampInt(opcoes.tempoPorAgenteSeg, 15, 120, 120);
  const restrito = opcoes.restrito === true;
  const substituta = opcoes.substituta !== false;
  const saida = ['capsula', 'patch', 'resumo', 'ticket'].includes(opcoes.saida)
    ? opcoes.saida : 'capsula';
  const cacheModo = ['mesma-tarefa', 'nunca'].includes(opcoes.cache)
    ? opcoes.cache : 'mesma-tarefa';

  const avisos = [];
  let rotaEfetiva = rotaPedida;
  if (restrito && !['deterministico', 'local'].includes(rotaPedida)) {
    rotaEfetiva = 'local-ou-ensaio';
    avisos.push('material restrito/só-local: rota de nuvem barrada; só determinístico, modelo local ou ensaio sem chamada');
  }
  if (modo === 'swarm' && teto < 7)
    avisos.push(`teto ${teto} não cobre as sete posições do Swarm: aumente o teto ou aceite formação incompleta nomeada, sem fingir Swarm completo`);
  if (modo === 'forte' || rotaPedida === 'forte')
    avisos.push('modelo forte exige justificativa escrita antes de gastar');
  if (!substituta)
    avisos.push('sem substituta: erro, eco ou silêncio de uma posição encerra aquela posição nomeada, sem trocar de IA');

  const porRodada = MODOS_CHAMADA_SALA5[modo].agentesPorRodada;
  const chamadasEstimadas = modo === 'ensaio' ? 0
    : porRodada === null ? teto
    : Math.min(teto, porRodada * rodadas);

  const posicoes = modo === 'swarm' ? POSICOES_SWARM
    : modo === 'cruzada' ? POSICOES_SWARM.filter(p => POSICOES_CRUZADA.includes(p.id))
    : modo === 'uma' ? POSICOES_SWARM.filter(p => p.id === 'trabalhadora')
    : [];

  return {
    nome: 'Sala 5 — conferir opções antes da chamada',
    tarefa: limparTarefaSala3(opcoes.tarefa) || 'tarefa ainda não escrita',
    modo,
    modoNome: MODOS_CHAMADA_SALA5[modo].nome,
    rotaPedida,
    rotaEfetiva,
    rotaRegra: rotaEfetiva === 'local-ou-ensaio'
      ? 'restrito: determinístico/modelo local ou ensaio; nada sai do aparelho'
      : ROTAS_CHAMADA_SALA5[rotaEfetiva],
    teto,
    rodadas,
    tempoPorAgenteSeg,
    chamadasEstimadas,
    restrito,
    substituta,
    saida,
    posicoes: posicoes.map(p => ({ id: p.id, nome: p.nome, funcao: p.funcao })),
    cache: {
      modo: cacheModo,
      regra: cacheModo === 'nunca'
        ? 'nunca reaproveitar resposta guardada nesta chamada'
        : 'reaproveitar guardado só com a mesma tarefa, mesma versão e mesma rota; mudou qualquer um, é chamada nova nomeada',
      fingeRespostaNova: false,
    },
    conferencia: [
      'tarefa escrita sem chave, nome completo, livro restrito ou dado pessoal',
      `modo ${modo} e teto ${teto} conferidos: no máximo ${chamadasEstimadas} chamada(s) estimada(s)`,
      'chaves já configuradas na Sala das madames; nenhuma chave é pedida ou mostrada aqui',
      'Parar tudo visível durante a chamada; parar não apaga guardado nem chaves',
      '429/402 pausa e guarda o progresso para Retomar, sem loop cego de retry',
      substituta
        ? 'substituta entra na mesma posição dentro do teto quando houver eco, silêncio ou erro classificado'
        : 'sem substituta nesta chamada, por escolha da pessoa',
      'consenso não é prova; quem decide é o Gustavo',
    ],
    avisos,
    execucaoNestaPagina: 'somente-conferencia-sem-api-sem-chave',
    gastaChamadasNestaPagina: 0,
    decide: 'Gustavo',
  };
}

export function textoCapsulaSala5(plano = montarPlanoChamadaSala5()) {
  return [
    'SALA5-CHAMADA-AGENTES',
    'Conferir as opções antes de fazer a chamada. Modo Swarm permanente: sete vozes, sete níveis, fato × hipótese × invenção.',
    'Quem decide é o Gustavo. IA nenhuma fecha ticket, declara pronto ou gasta acima do teto.',
    `Tarefa: ${plano.tarefa}`,
    `Modo: ${plano.modoNome}. Rodadas: ${plano.rodadas}. Teto: ${plano.teto} chamada(s). Estimativa máxima: ${plano.chamadasEstimadas} chamada(s). Tempo por agente: até ${plano.tempoPorAgenteSeg}s com relógio visível.`,
    `Rota: ${plano.rotaRegra}.`,
    `Cache: ${plano.cache.regra}; guardado nunca finge ser resposta nova.`,
    `Substituta: ${plano.substituta ? 'sim, na mesma posição e dentro do teto' : 'não, por escolha da pessoa'}. Saída pedida: ${plano.saida}.`,
    ...(plano.posicoes.length ? [
      'Posições desta chamada:',
      ...plano.posicoes.map((p, i) => `${i + 1}. ${p.nome}: ${p.funcao}.`),
    ] : ['Posições: nenhuma chamada de IA neste modo.']),
    'Conferência antes de chamar:',
    ...plano.conferencia.map(c => `- ${c}.`),
    ...(plano.avisos.length ? ['Avisos:', ...plano.avisos.map(a => `- ${a}.`)] : []),
    'Durante a chamada: Parar tudo sempre visível; 429/402 pausa e guarda para Retomar, sem loop cego; erro classificado nunca vira eco nem silêncio.',
    'Declare LIDO/TRUNCADO/NÃO LIDO/NÃO MEDIDO/NÃO PROVADO. O que a gente não está vendo neste negócio?',
    'pagina',
  ].join('\n');
}

export function montarSala5(doc = globalThis.document) {
  if (!doc?.getElementById) return null;
  const campo = id => doc.getElementById(id);
  const tarefa = campo('sala5-tarefa');
  const gerar = campo('sala5-gerar');
  const copiar = campo('sala5-copiar');
  const saida = campo('sala5-saida');
  const status = campo('sala5-status');
  if (!tarefa || !gerar || !saida) return null;

  const atualizar = () => {
    const plano = montarPlanoChamadaSala5({
      tarefa: tarefa.value,
      modo: campo('sala5-modo')?.value,
      rota: campo('sala5-rota')?.value,
      teto: campo('sala5-teto')?.value,
      rodadas: campo('sala5-rodadas')?.value,
      tempoPorAgenteSeg: campo('sala5-tempo')?.value,
      cache: campo('sala5-cache')?.value,
      saida: campo('sala5-saida-tipo')?.value,
      substituta: campo('sala5-substituta')?.checked,
      restrito: campo('sala5-restrito')?.checked,
    });
    saida.value = textoCapsulaSala5(plano);
    if (status) status.textContent = plano.avisos.length
      ? `Confira os avisos antes de chamar: ${plano.avisos.join(' · ')} Nenhuma API foi chamada.`
      : `Opções conferidas: no máximo ${plano.chamadasEstimadas} chamada(s) estimada(s). Nenhuma API foi chamada nesta página.`;
    return plano;
  };
  gerar.addEventListener('click', atualizar);
  for (const id of ['sala5-modo', 'sala5-rota', 'sala5-teto', 'sala5-rodadas',
    'sala5-tempo', 'sala5-cache', 'sala5-saida-tipo', 'sala5-substituta', 'sala5-restrito'])
    campo(id)?.addEventListener?.('input', atualizar);
  copiar?.addEventListener('click', async () => {
    atualizar();
    try {
      await globalThis.navigator?.clipboard?.writeText(saida.value);
      if (status) status.textContent = 'Cápsula da chamada copiada. Confira antes de colar ou chamar.';
    } catch {
      saida.focus();
      saida.select?.();
      if (status) status.textContent = 'Não consegui copiar sozinho: o texto está selecionado para copiar.';
    }
  });
  atualizar();
  return { atualizar };
}

if (typeof document !== 'undefined') montarSala5(document);
