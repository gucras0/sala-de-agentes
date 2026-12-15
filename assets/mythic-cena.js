// Cena Mythic x Swarm (Sala 2, local, NAO publicado). F1/F3/F4/F8 do MYTHIC-TUDO-01.
// Modulo puro, sem rede/chave: monta o prompt do agente com o dado JA decidido
// pela ponte; quem chama o provedor e o chat, com a chave da propria pessoa.
// IA interpreta o dado, nunca decide o dado nem promove canone (Gustavo fecha).
import { orcamentoCena } from './mythic-ponte.js';

export function promptCena({ premissa = '', resultado, fios = [], caos = 1 } = {}) {
  if (!resultado?.rotulo) throw new Error('prompt precisa do resultado do oraculo');
  return [
    `Premissa: ${premissa}`,
    `Dado do oráculo (já decidido, cite na cena): "${resultado.rotulo}". Não decida o dado de novo.`,
    `Escreva 1 cena de no máximo ${orcamentoCena(caos)} caracteres, 1 pergunta por vez.`,
    `Fios abertos (teto 3): ${fios.length ? fios.join('; ') : 'nenhum'}. Fio novo só se outro fechar.`,
    'Termine com resumo de no máximo 2 linhas. Nunca promova cânone: quem fecha o capítulo é o Gustavo.',
  ].join('\n');
}

// F4: fichinha = token do provedor. Sem usage = NAO MEDIDO, nunca zero.
export function registrarUso(usage) {
  const entrada = usage?.prompt_tokens ?? usage?.input_tokens;
  const saida = usage?.completion_tokens ?? usage?.output_tokens;
  if (!Number.isFinite(entrada) || !Number.isFinite(saida)) return { medido: false, rotulo: 'NÃO MEDIDO' };
  return { medido: true, entrada, saida, total: entrada + saida };
}

// F8: log so com contadores/rotulos; chave e texto bruto nunca entram.
const PROIBIDO = /chave|key|token|senha|secret|texto|cena|prompt|conversa/i;
export function sanitizarLog(registro = {}) {
  const limpo = {};
  for (const [k, v] of Object.entries(registro)) {
    if (PROIBIDO.test(k)) continue;
    if (typeof v === 'number' || typeof v === 'boolean') limpo[k] = v;
    else if (typeof v === 'string' && v.length <= 40 && !/sk-|Bearer/i.test(v)) limpo[k] = v;
  }
  return limpo;
}

// F3: harness da fixture 3x3 (sem IA real aqui; gasto/assinatura sao do Gustavo).
function ngramas(texto, n = 7) {
  const palavras = String(texto).toLowerCase().split(/\s+/).filter(Boolean);
  const conjunto = new Set();
  for (let i = 0; i + n <= palavras.length; i++) conjunto.add(palavras.slice(i, i + n).join(' '));
  return conjunto;
}
export function medirEco(cenas) {
  let paresComEco = 0;
  const conjuntos = cenas.map(c => ngramas(c));
  for (let i = 0; i < conjuntos.length; i++)
    for (let j = i + 1; j < conjuntos.length; j++)
      if ([...conjuntos[i]].some(g => conjuntos[j].has(g))) paresComEco++;
  return { paresComEco };
}
// Contradicao por codigo: pares de opostos originais, sem juiz de cena.
// Limite honesto: so pega oposicao literal da lista; nao entende ironia/contexto.
const OPOSTOS = [['silenciosa','barulhenta'],['aberto','fechado'],['vivo','morto'],['aceso','apagado'],['presente','ausente'],['cheio','vazio']];
export function medirContradicao(cenas) {
  const textos = cenas.map(c => ' ' + String(c).toLowerCase() + ' ');
  let paresComContradicao = 0;
  for (let i = 0; i < textos.length; i++)
    for (let j = i + 1; j < textos.length; j++)
      if (OPOSTOS.some(([a, b]) =>
        (textos[i].includes(' ' + a + ' ') && textos[j].includes(' ' + b + ' ')) ||
        (textos[i].includes(' ' + b + ' ') && textos[j].includes(' ' + a + ' ')))) paresComContradicao++;
  return { paresComContradicao };
}
export function embaralhar(itens, semente) {
  // Ordem cega reproduzivel: mesma semente, mesma ordem (auditoria sem juiz).
  let h = 2166136261 >>> 0;
  for (const ch of String(semente)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    h = (Math.imul(h, 16777619) + 0x6d2b79f5) >>> 0;
    const j = h % (i + 1); [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
export function avaliarFixture({ cenas = [], fiosPorCena = [], usos = [] } = {}) {
  const registros = usos.map(registrarUso);
  return {
    eco: medirEco(cenas).paresComEco,
    contradicao: medirContradicao(cenas).paresComContradicao,
    fiosOk: fiosPorCena.every(n => n <= 3),
    caracteres: cenas.map(c => String(c).length),
    fichinha: registros.every(r => r.medido) && registros.length
      ? registros.reduce((s, r) => s + r.total, 0) : 'NÃO MEDIDO',
    qualidade: 'NÃO PROVADA', // so rubrica assinada + leitura do Gustavo provam
  };
}

// G: log da fixture p/ economia nao mentir — so contadores/rotulos, sem
// chave/texto bruto; usage ausente vira NAO MEDIDO, nunca numero inventado.
export function logFixture({ teto = null, usos = [], avaliacao = {} } = {}) {
  return usos.map((usage, i) => {
    const r = registrarUso(usage);
    return sanitizarLog({
      chamada: i + 1,
      uso: r.medido ? r.total : 'NÃO MEDIDO',
      eco: avaliacao.eco ?? 'NÃO DECLARADO',
      contradicao: avaliacao.contradicao ?? 'NÃO DECLARADO',
      fiosOk: avaliacao.fiosOk ?? 'NÃO DECLARADO',
      tetoRespeitado: Number.isFinite(teto) ? i + 1 <= teto : 'NÃO DECLARADO',
    });
  });
}
