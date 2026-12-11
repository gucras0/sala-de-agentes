// Benchmark das madames (labs63, pedido do Gustavo 01:53): a Sala
// vira plataforma de benchmark — TODAS recebem a MESMA ficha de
// dúvida/assunto, uma chamada cada, em sequência (paralelo
// misturaria tempo e 429). Mede o que dá pra medir neste aparelho:
// tempo da chamada inteira, tokens estimados entrada/saída (custo
// em dinheiro NÃO se inventa: sem preço conferido, é desconhecido),
// conclusão declarada, eco (repetiu a ficha ou outra resposta) e
// erro. Sem ranking inventado: 1 amostra por madame, rede do
// momento e ordem influenciam — a tabela mostra, quem decide é o
// Gustavo/medição repetida. Teto de chamadas e parar entre
// chamadas; a chamada já enviada pode terminar (dito na tela).
import { estTokens } from './escola.js';

export function benchmarkPrompt(assunto = '', ficha = '', zipTexto = '') {
  return ['Benchmark da Sala de Agentes: todas as IAs recebem esta MESMA ficha, sem ver a resposta das outras.',
  'Responda curto e direto. Confirme, corrija ou complete elo a elo — só concordar não resolve.',
  'Separe fato×relato×hipótese×opinião; sem inventar número, pacote, resultado ou capacidade.',
  'Termine com uma linha exata: CONCLUSAO: resolvido | nao resolvido | medir no aparelho | decisao do gustavo',
  '', 'Assunto: ' + String(assunto || '(sem assunto)').slice(0, 1000),
  '', 'Ficha de dúvida:', String(ficha || '(sem ficha)').slice(0, 4000),
  ...(zipTexto ? ['', String(zipTexto)] : [])].join('\n');
}

const norm = s => String(s || '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ')
  .replace(/\s+/g, ' ').trim();
const words = s => new Set(norm(s).split(' ').filter(w => w.length > 3));
// Semelhança 0..1 pelas palavras relevantes (mesma régua do
// anti-eco da conversa: >=0.85 é eco).
export function similarity(a, b) {
  const wa = words(a), wb = words(b);
  if (wa.size < 6 || wb.size < 6) return 0;
  let inter = 0; for (const w of wa) if (wb.has(w)) inter++;
  return inter / Math.min(wa.size, wb.size);
}
export function parseBenchConclusion(text) {
  const m = String(text || '').match(/CONCLUSAO:\s*(resolvido|nao resolvido|medir no aparelho|decisao do gustavo)/i);
  return m ? norm(m[1]) : null;
}

// Uma chamada por madame, em sequência, mesmo prompt. `call` é
// injetado (na tela: callProvider com a chave da pessoa; no teste:
// função falsa) — este módulo não faz rede nenhuma.
export async function runBenchmark({ agents = [], assunto = '', ficha = '', zipTexto = '',
  call, now = () => performance.now(), shouldStop = () => false,
  onEvent = () => {}, maxCalls = null } = {}) {
  const prompt = benchmarkPrompt(assunto, ficha, zipTexto);
  const list = (agents || []).filter(a => a && a.provider);
  const teto = Math.max(0, Math.min(list.length,
    maxCalls == null ? list.length : Math.floor(maxCalls) || 0));
  const results = [], answers = [];
  let stopped = null;
  for (const agent of list) {
    if (results.length >= teto) { stopped = 'teto de chamadas'; break; }
    if (shouldStop()) { stopped = 'parado pela pessoa'; break; }
    onEvent({ type: 'start', agent, index: results.length + 1, planned: teto });
    const t0 = now();
    try {
      const text = String(await call(agent, prompt) || '');
      const ms = Math.max(0, now() - t0);
      const ecoFicha = similarity(text, prompt);
      const ecoOutra = answers.length
        ? Math.max(...answers.map(a => similarity(text, a))) : 0;
      answers.push(text);
      results.push({ nick: agent.nick || agent.name, provider: agent.provider,
        name: agent.name, ok: true, ms, chars: text.length,
        tokensInEst: estTokens(prompt), tokensOutEst: estTokens(text),
        conclusao: parseBenchConclusion(text),
        eco: Math.max(ecoFicha, ecoOutra) >= 0.85,
        ecoFicha: Math.round(ecoFicha * 100) / 100,
        ecoOutra: Math.round(ecoOutra * 100) / 100,
        text });
    } catch (e) {
      results.push({ nick: agent.nick || agent.name, provider: agent.provider,
        name: agent.name, ok: false, ms: Math.max(0, now() - t0),
        chars: 0, tokensInEst: estTokens(prompt), tokensOutEst: 0,
        conclusao: null, eco: false, ecoFicha: 0, ecoOutra: 0,
        error: String(e?.message || e || 'erro').slice(0, 300), text: '' });
    }
    onEvent({ type: 'done', result: results[results.length - 1] });
  }
  if (!stopped && results.length < list.length) stopped = 'teto de chamadas';
  return { prompt, results, planned: teto, totalAgents: list.length, stopped };
}

// Registro copiável pra colar pra Muse: tabela de critérios +
// respostas inteiras + palavra final (sem ela, veio cortado).
// Sem chave nunca: só apelido/provedor. Sem vencedor: os números
// são de 1 amostra, nesta rede, nesta ordem.
export function benchmarkReportMarkdown({ results = [], assunto = '', ficha = '',
  version = 'labs63', planned = results.length, totalAgents = results.length,
  stopped = null, when = '' } = {}) {
  const cell = s => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  const lines = [
    '# Sala de Agentes — benchmark das madames (mesma ficha pra todas)',
    '',
    'Pra Muse ler: compare pelos critérios da tabela, sem inventar vencedor — 1 amostra por madame, rede e ordem influenciam. Consenso não é prova.',
    '',
    '- Versão: ' + version,
    when ? '- Quando: ' + when : null,
    '- Assunto: ' + (cell(assunto) || '(sem assunto)'),
    '- Chamadas: ' + results.length + ' feita(s) de ' + planned +
      ' planejada(s) (' + totalAgents + ' madame(s) logada(s))' +
      (stopped ? ' · parada: ' + stopped : ''),
    '- Custo: tokens são ESTIMATIVA por tamanho do texto; preço em dinheiro desconhecido aqui (não inventado). Chave nunca vai neste registro.',
    '',
    '## Ficha de dúvida (a mesma pra todas)',
    String(ficha || '(sem ficha)'),
    '',
    '## Critérios medidos',
    '| Madame | Provedor | Tempo | Tokens entrada (est.) | Tokens saída (est.) | Caracteres | Conclusão | Eco | Erro |',
    '|---|---|---:|---:|---:|---:|---|---|---|',
  ].filter(x => x != null);
  for (const r of results) {
    lines.push('| ' + [cell(r.nick), cell(r.name || r.provider),
      Math.round(r.ms) + 'ms', r.tokensInEst, r.tokensOutEst, r.chars,
      r.ok ? (r.conclusao || 'sem conclusão declarada') : '—',
      r.ok ? (r.eco ? 'SIM (ficha ' + r.ecoFicha + ' · outra ' + r.ecoOutra + ')' : 'não') : '—',
      r.ok ? '—' : cell(r.error || 'erro')].join(' | ') + ' |');
  }
  lines.push('', '## Respostas inteiras');
  results.forEach((r, i) => {
    lines.push('', '### ' + (i + 1) + '. <' + cell(r.nick) + '> (' + cell(r.name || r.provider) + ')',
      r.ok ? String(r.text || '(resposta vazia)') : 'FALHOU: ' + (r.error || 'erro'));
  });
  lines.push('', 'SALA-BENCH-FIM ' + version);
  return lines.join('\n') + '\n';
}
