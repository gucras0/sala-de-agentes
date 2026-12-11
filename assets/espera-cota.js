// Espera da cota (Gustavo 11/12/2026): "colocar esse tempo de
// espera aí" + "um reloginho pro cara da Rússia não ficar
// surtando". Campo labs89: Google quota 15/min, "Please retry in
// 22.770572144s" e a conversa simplesmente seguia/parava sem
// esperar. Regra: erro de cota/429 com tempo de retry dito pelo
// provedor vira espera visível com relógio grande contando, e a
// madame retoma sozinha — sempre dentro do teto (a retomada conta
// como chamada, nunca é chamada extra fora do teto), Parar tudo
// cancela a espera, e se outra empresa pode falar agora ela assume
// primeiro e a lotada volta depois da espera.
export const ESPERA_COTA_MAX_S = 120;
export const ESPERA_COTA_PADRAO_S = 30;

// Extrai segundos de espera da mensagem do provedor. Aceita os
// formatos reais vistos em campo: "Please retry in 22.77s" (Google),
// retryDelay: "22s" / "retryDelay":"22.7s", Retry-After: 23,
// "try again in 1 minute". Sem tempo dito: null (quem chama decide
// o padrão só pra cota/429, nunca pra erro comum).
export function extrairEsperaCota(mensagem = '') {
  const t = String(mensagem || '');
  const padroes = [
    /retry\s+in\s+([\d.]+)\s*s/i,
    /retrydelay["']?\s*[:=]\s*["']?([\d.]+)\s*s/i,
    /retry-after["']?\s*[:=]\s*["']?([\d.]+)/i,
    /try again in\s+([\d.]+)\s*(s|sec|seconds?|min|minutes?)/i,
    /aguarde\s+([\d.]+)\s*(s|segundos?|min|minutos?)/i,
    /espere\s+([\d.]+)\s*(s|segundos?|min|minutos?)/i,
  ];
  for (const re of padroes) {
    const m = t.match(re);
    if (m) {
      let s = parseFloat(m[1]);
      if (/min/i.test(m[2] || '')) s *= 60;
      if (Number.isFinite(s) && s > 0) return Math.min(ESPERA_COTA_MAX_S, Math.ceil(s));
    }
  }
  return null;
}

// É erro de cota/limite que vale esperar? 429, quota, rate limit.
// High demand/503 NÃO entra sem tempo dito: esperar no chute
// travaria a conversa; com retry dito pelo provedor, entra.
export function ehErroCota(mensagem = '') {
  const t = String(mensagem || '').toLowerCase();
  if (/\b429\b|quota|rate.?limit|too many requests|limite de chamadas|exceeded your current quota/.test(t)) return true;
  if (/high demand|\b503\b|overloaded/.test(t) && extrairEsperaCota(mensagem) !== null) return true;
  return false;
}

// Decisão pura, testável sem relógio de verdade:
// - nao-esperar: não é cota, ou teto não tem vaga pra retomada
//   (retomar gastaria chamada fora do teto — proibido), ou já
//   esperou por esta madame nesta rodada (uma espera por vez).
// - outra-assume: outra empresa pode falar agora; a lotada entra
//   em cooldown e volta depois, sem travar a conversa.
// - esperar-e-retomar: ninguém mais pra assumir; relógio conta e
//   a mesma madame tenta de novo dentro do teto.
export function decisaoEsperaCota({ mensagem = '', chamadas = 0, teto = 0, outraEmpresaLivre = false, jaEsperou = false } = {}) {
  if (!ehErroCota(mensagem)) return { acao: 'nao-esperar', segundos: 0, motivo: 'nao-e-cota' };
  const segundos = extrairEsperaCota(mensagem) ?? ESPERA_COTA_PADRAO_S;
  if (jaEsperou) return { acao: 'nao-esperar', segundos, motivo: 'ja-esperou-nesta-rodada' };
  if (outraEmpresaLivre) return { acao: 'outra-assume', segundos, motivo: 'outra-empresa-livre' };
  if (chamadas >= teto) return { acao: 'nao-esperar', segundos, motivo: 'teto-sem-vaga' };
  return { acao: 'esperar-e-retomar', segundos, motivo: 'retry-do-provedor' };
}

// Relógio grande e acessível: rótulo traduzível (texto pt exato,
// entra nos 37 dicionários) + número enorme separado (número é
// igual em toda língua, não precisa traduzir a cada segundo).
// aria-live só anuncia começo/fim, não cada segundo (senão o leitor
// de tela surta junto); role=timer com aria-label do total.
export const ROTULO_RELOGIO_COTA = '⏳ Cota lotada — esperando pra retomar sozinho. Parar tudo cancela a espera.';
export function textoRelogioCota(segundosRestantes = 0) {
  const s = Math.max(0, Math.ceil(segundosRestantes));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return mm + ':' + ss;
}
