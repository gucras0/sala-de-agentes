// Ponte Mythic x Swarm (Sala 2, local, NAO publicado, NAO importada pela Sala 1).
// Inspiracao apenas nas mecanicas gerais: oraculo, caos, fios.
// Nenhuma tabela, texto, probabilidade ou marca do produto comercial.
// Modulo puro, sem global, sem DOM, sem rede: ligar = importar+ligar();
// desligar = desligar() ou remover o import. A IA interpreta; quem
// decide o dado e este codigo deterministico; IA nunca promove canone.

export const CHAVE_ESTADO = 'sala2-mythic-ponte-v1';
const TETO_FIOS = 3;

function normalizarSemente(semente) {
  const palavras = String(semente || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (palavras.length !== 2) throw new Error('semente precisa ter exatamente 2 palavras (verbo+substantivo)');
  return palavras.join(' ');
}

function hash(texto) {
  let h = 2166136261 >>> 0;
  for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

function dado(semente, pergunta) {
  let a = (hash(`${semente}::${pergunta}`) + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Limiares NOSSOS, hipotese ajustavel pelo Gustavo. Nao sao do Mythic.
export function consultarOraculo(semente, { pergunta = '', caos = 1 } = {}) {
  const s = normalizarSemente(semente);
  if (![0, 1, 2].includes(caos)) throw new Error('caos deve ser 0, 1 ou 2');
  const d = dado(s, pergunta);
  const resposta = d >= 0.5 - caos * 0.05 ? 'sim' : 'nao';
  const resto = d % 0.2;
  const modificador = resto < 0.03 ? 'excepcional' : resto < 0.09 ? 'e' : resto < 0.15 ? 'mas' : '';
  return { semente: s, pergunta, caos, dado: Number(d.toFixed(6)), resposta, modificador,
           rotulo: modificador ? `${resposta}, ${modificador}` : resposta };
}

export function orcamentoCena(caos = 1) { return 800 - caos * 100; } // 800/700/600

export function criarPonte() {
  let ligada = false;
  let caos = 1;
  let semente = null;
  const abertos = []; const fechados = []; const resumos = {};
  const estado = () => ({ semente, caos, abertos: [...abertos], fechados: [...fechados], resumos: { ...resumos } });
  return {
    ligada: () => ligada,
    ligar() { ligada = true; return { ok: true }; },
    desligar() { ligada = false; return { ok: true }; },
    estado,
    consultar(s, opcoes = {}) {
      if (!ligada) return { ok: false, motivo: 'ponte desligada' };
      try {
        const resultado = consultarOraculo(s, { caos, ...opcoes });
        semente = resultado.semente;
        return { ok: true, resultado };
      } catch (e) { return { ok: false, motivo: e.message }; }
    },
    abrirFio(fio, { gustavoAutorizou = false } = {}) {
      if (!ligada) return { ok: false, motivo: 'ponte desligada' };
      if (abertos.includes(fio)) return { ok: false, motivo: 'fio ja aberto' };
      if (abertos.length >= TETO_FIOS && !gustavoAutorizou)
        return { ok: false, motivo: `teto de ${TETO_FIOS} fios abertos` };
      abertos.push(fio); return { ok: true };
    },
    fecharFio(fio, { resumo = '' } = {}) {
      const i = abertos.indexOf(fio);
      if (i < 0) return { ok: false, motivo: 'fio nao estava aberto' };
      abertos.splice(i, 1); fechados.push(fio);
      if (resumo) resumos[fio] = String(resumo).split('\n').slice(0, 2).join('\n');
      caos = Math.max(0, caos - 1); // fechar fio: causa narrativa registrada
      return { ok: true, caos };
    },
    ajustarCaos({ causa } = {}) {
      // Caos so muda com causa narrativa; timeout tecnico nunca muda.
      if (causa === 'cena-fugiu') { caos = Math.min(2, caos + 1); return { ok: true, caos }; }
      if (causa === 'cena-fechou') { caos = Math.max(0, caos - 1); return { ok: true, caos }; }
      return { ok: false, motivo: 'causa narrativa obrigatoria (cena-fugiu|cena-fechou)' };
    },
    validar({ texto, resumo, semente: s, resultado, fiosNovos = [], fiosFechados = [], promoveCanone = false, caos: c = caos } = {}) {
      const erros = [];
      if (typeof texto !== 'string' || !texto.trim()) erros.push('cena vazia');
      if (texto && texto.length > orcamentoCena(c))
        erros.push(`cena com ${texto.length} caracteres, orcamento ${orcamentoCena(c)}`);
      if (!resumo || resumo.trim().split('\n').filter(Boolean).length > 2)
        erros.push('resumo precisa ter no maximo 2 linhas');
      try { normalizarSemente(s); } catch (e) { erros.push(e.message); }
      if (resultado && texto && !texto.toLowerCase().includes(resultado.rotulo.toLowerCase()))
        erros.push(`cena ignorou o dado: nao cita "${resultado.rotulo}"`);
      if (fiosNovos.length > 1 && fiosFechados.length === 0)
        erros.push('mais de 1 fio novo sem fechar nenhum');
      if (promoveCanone) erros.push('IA nao promove canone');
      return { ok: erros.length === 0, erros, caracteres: texto ? texto.length : 0 };
    },
    _restaurar(e) {
      semente = e.semente ?? null;
      caos = [0, 1, 2].includes(e.caos) ? e.caos : 1;
      abertos.length = 0; abertos.push(...(Array.isArray(e.abertos) ? e.abertos.slice(0, TETO_FIOS) : []));
      fechados.length = 0; fechados.push(...(Array.isArray(e.fechados) ? e.fechados : []));
      for (const k of Object.keys(resumos)) delete resumos[k];
      Object.assign(resumos, e.resumos && typeof e.resumos === 'object' ? e.resumos : {});
      return { ok: true };
    },
  };
}

// Salvamento local: storage injetavel (localStorage no aparelho, Map no teste).
// Guardar so semente/caos/fios/resumo; nunca chave, conversa ou dado pessoal.
export function salvarEstado(storage, estado) {
  try { storage.setItem(CHAVE_ESTADO, JSON.stringify(estado)); return { ok: true }; }
  catch (e) { return { ok: false, motivo: e.message }; }
}

export function restaurarEstado(storage, ponte) {
  try {
    const bruto = storage.getItem(CHAVE_ESTADO);
    if (!bruto) return { ok: false, motivo: 'sem estado salvo' };
    return ponte._restaurar(JSON.parse(bruto));
  } catch (e) { return { ok: false, motivo: e.message }; }
}
