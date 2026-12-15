// Validador local da folha de decisão P1–P4 (MYTHIC-RESET-09).
// Parser puro, zero rede/DOM/global: lê o texto colado de volta e devolve só
// o registro mínimo + o que destrava por item. Inválido sempre cai p/ recuso;
// nunca interpreta a favor de gastar ou publicar. Assinar não executa nada.

const VINCULO = { P1: 'D1', P2: 'gasto', P3: 'D2', P4: 'D3' };
const ITENS = ['P1', 'P2', 'P3', 'P4'];

function rejeitada(motivo) {
  const itens = {};
  for (const p of ITENS) itens[p] = { decisao: 'recuso', libera: null };
  return { ok: false, motivo, registro: null, teto: null, d1FixtureValida: false, liberados: 0, itens };
}

function dataValida(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

// texto: folha colada. opcoes.dataMinima: 'AAAA-MM-DD' — folha anterior rejeita inteira.
export function validarFolha(texto, opcoes = {}) {
  if (typeof texto !== 'string' || !texto.trim()) return rejeitada('folha vazia');
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const datas = linhas.filter((l) => /^Data:/i.test(l));
  if (datas.length !== 1) return rejeitada(datas.length ? 'data duplicada' : 'folha truncada: falta Data');
  const data = datas[0].replace(/^Data:\s*/i, '').trim();
  if (!dataValida(data)) return rejeitada('data inválida');
  if (opcoes.dataMinima && data < opcoes.dataMinima) return rejeitada('folha de rodada velha');

  const itens = {};
  let teto = null;
  for (const p of ITENS) {
    const achadas = linhas.filter((l) => new RegExp(`^${p}\\b`).test(l));
    if (achadas.length === 0) return rejeitada(`folha truncada: falta ${p}`);
    if (achadas.length > 1) return rejeitada(`folha duplicada: ${p} repetido`);
    const linha = achadas[0];
    const assino = /\[\s*x\s*\]\s*assino/i.test(linha);
    const recuso = /\[\s*x\s*\]\s*recuso/i.test(linha);
    // branco ou as duas marcas = recuso daquele item
    let decisao = assino && !recuso ? 'assino' : 'recuso';
    if (p === 'P2' && decisao === 'assino') {
      const m = /Teto:\s*(\d+)\s+chamadas\b/i.exec(linha);
      const n = m ? Number(m[1]) : null;
      if (!n || n <= 0) decisao = 'recuso'; // branco/zero/não inteiro/sem unidade
      else teto = n;
    }
    itens[p] = { decisao, libera: decisao === 'assino' ? VINCULO[p] : null };
  }

  const liberados = ITENS.filter((p) => itens[p].libera).length;
  const decisoes = ITENS.map((p) => `${p} ${itens[p].decisao}`).join(', ');
  return {
    ok: true,
    motivo: null,
    data,
    registro: `${data} | ${decisoes} | ${teto === null ? 'sem teto' : `teto ${teto} chamadas`}`,
    teto,
    // D1 é fixture de 3 chamadas: teto menor não roda como fixture válida
    d1FixtureValida: itens.P1.decisao === 'assino' && teto !== null && teto >= 3,
    liberados,
    itens,
  };
}
