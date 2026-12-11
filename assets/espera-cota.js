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
//
// Campo labs91 (conserto labs94): cota do DIA do Gemini (500/dia)
// com retry de 20h11m virou espera errada de 30s e retentou,
// gastando chamada à toa. Causa: o parser só lia segundos e ainda
// cortava tudo em 120s — "20h11m" não casava, caía no padrão de
// 30s. Regra nova: erro de cota diária (PerDay/per day/daily) OU
// retry dito maior que 2 minutos NÃO espera nem retenta: a
// madame (chave+modelo) fica marcada morta até a hora do retry
// (sem retry dito, até a meia-noite do aparelho) e a conversa
// pula pra outra sem gastar chamada. 429 de minuto (retry até
// 120s) mantém o reloginho de sempre.
export const ESPERA_COTA_MAX_S = 120;
export const ESPERA_COTA_PADRAO_S = 30;

// Extrai segundos de espera REAIS da mensagem do provedor, sem
// cortar: quem decide esperar ou marcar morta é a decisão abaixo.
// Aceita os formatos reais vistos em campo: "Please retry in
// 22.77s" (Google minuto), "Please retry in 20h11m3.5s" (Google
// dia), retryDelay: "22s" / "72660s", Retry-After: 23, "try again
// in 1 minute", "try again in 2 hours", "aguarde 2 horas". Sem
// tempo dito: null (quem chama decide o padrão só pra cota/429 de
// minuto, nunca pra erro comum nem pra cota do dia).
export function extrairEsperaCota(mensagem = '') {
  const t = String(mensagem || '');
  const dur = String.raw`(?:([\d.]+)\s*h(?:ours?|oras?)?)?\s*(?:([\d.]+)\s*m(?:in(?:utes?|utos?)?)?)?\s*(?:([\d.]+)\s*s(?:ec(?:onds?)?|egundos?)?)?`;
  const padroes = [
    new RegExp(String.raw`retry\s+(?:in|after)\s+` + dur, 'i'),
    new RegExp(String.raw`retrydelay["']?\s*[:=]\s*["']?` + dur, 'i'),
    new RegExp(String.raw`retry-after["']?\s*[:=]\s*["']?([\d.]+)`, 'i'),
    new RegExp(String.raw`try again in\s+` + dur, 'i'),
    new RegExp(String.raw`tente (?:novamente|de novo) em\s+` + dur, 'i'),
    new RegExp(String.raw`(?:aguarde|espere)\s+` + dur, 'i'),
  ];
  for (const re of padroes) {
    const m = t.match(re);
    if (!m) continue;
    // Retry-After puro é só segundos (um grupo só).
    if (m.length === 2) {
      const s = parseFloat(m[1]);
      if (Number.isFinite(s) && s > 0) return Math.ceil(s);
      continue;
    }
    const h = parseFloat(m[1] || 0), min = parseFloat(m[2] || 0), seg = parseFloat(m[3] || 0);
    const s = h * 3600 + min * 60 + seg;
    if (Number.isFinite(s) && s > 0) return Math.ceil(s);
  }
  return null;
}

// É cota do DIA (não volta em segundos)? quotaId do Google traz
// PerDay (ex.: GenerateRequestsPerDayPerProjectPerModel), outros
// dizem per day/daily/por dia. "500/day" também é do dia.
export function ehCotaDiaria(mensagem = '') {
  const t = String(mensagem || '').toLowerCase();
  return /per\s?-?day|perday|\/\s?day\b|daily (?:quota|limit)|quota (?:diária|diaria|do dia)|cota (?:diária|diaria|do dia)|limite diário|por dia/.test(t);
}

// É erro de cota/limite que vale tratar? 429, quota, rate limit.
// High demand/503 NÃO entra sem tempo dito: esperar no chute
// travaria a conversa; com retry dito pelo provedor, entra.
export function ehErroCota(mensagem = '') {
  const t = String(mensagem || '').toLowerCase();
  if (/\b429\b|quota|rate.?limit|too many requests|limite de chamadas|exceeded your current quota/.test(t)) return true;
  if (ehCotaDiaria(mensagem)) return true;
  if (/high demand|\b503\b|overloaded/.test(t) && extrairEsperaCota(mensagem) !== null) return true;
  return false;
}

// Até quando a madame fica morta: retry dito pelo provedor manda
// (agora + retry). Cota do dia sem retry dito: meia-noite do
// aparelho — estimativa honesta dita no log, nunca espera curta
// inventada que retenta e gasta chamada.
export function ateQuandoCotaMorta(segundosRetry = null, agora = Date.now()) {
  if (Number.isFinite(segundosRetry) && segundosRetry > ESPERA_COTA_MAX_S) return agora + segundosRetry * 1000;
  const d = new Date(agora);
  d.setHours(24, 0, 0, 0);
  return d.getTime();
}

// Duração longa legível pro log: 72660 -> "20h11m", 180 -> "3min".
export function textoDuracaoCota(segundos = 0) {
  const s = Math.max(0, Math.round(segundos));
  const h = Math.floor(s / 3600), min = Math.floor((s % 3600) / 60);
  if (h > 0) return h + 'h' + String(min).padStart(2, '0') + 'm';
  if (min > 0) return min + 'min';
  return s + 's';
}

// Decisão pura, testável sem relógio de verdade:
// - cota-morta: cota do dia ou retry > 2min — não espera, não
//   retenta, não gasta chamada; marca chave+modelo até a hora e
//   pula pra outra. Vale mesmo com outra livre ou teto cheio.
// - nao-esperar: não é cota, ou teto não tem vaga pra retomada
//   (retomar gastaria chamada fora do teto — proibido), ou já
//   esperou por esta madame nesta rodada (uma espera por vez).
// - outra-assume: outra empresa pode falar agora; a lotada entra
//   em cooldown e volta depois, sem travar a conversa.
// - esperar-e-retomar: ninguém mais pra assumir; relógio conta e
//   a mesma madame tenta de novo dentro do teto.
export function decisaoEsperaCota({ mensagem = '', chamadas = 0, teto = 0, outraEmpresaLivre = false, jaEsperou = false } = {}) {
  const retry = extrairEsperaCota(mensagem);
  // Retry longo dito pelo provedor marca morta mesmo se a mensagem
  // veio cortada sem a palavra quota/429: esperar 30s e retentar
  // foi exatamente o defeito de campo.
  if (ehCotaDiaria(mensagem) || (retry !== null && retry > ESPERA_COTA_MAX_S)) {
    return { acao: 'cota-morta', segundos: retry, motivo: ehCotaDiaria(mensagem) ? 'cota-diaria' : 'retry-longo' };
  }
  if (!ehErroCota(mensagem)) return { acao: 'nao-esperar', segundos: 0, motivo: 'nao-e-cota' };
  const segundos = retry ?? ESPERA_COTA_PADRAO_S;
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
// Fragmento do log da cota morta (traduzido nos 37 dicionários).
export const ROTULO_COTA_MORTA = 'cota esgotada por muito tempo neste modelo — fora até a hora dita, sem esperar nem retentar.';
export function textoRelogioCota(segundosRestantes = 0) {
  const s = Math.max(0, Math.ceil(segundosRestantes));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return mm + ':' + ss;
}
