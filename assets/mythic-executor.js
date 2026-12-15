// Executor D1 da fixture Mythic x Swarm (Sala 2, local, NAO publicado).
// Provedor injetado por quem chama (chave da propria pessoa, no aparelho);
// este modulo nao tem rede/chave propria. Gate: folha valida com P1+P2 e
// teto >= 3 chamadas, senao 0 chamadas. Teto para sem renovar. Checkpoint
// apos cada chamada: travar/esquentar retoma sem repetir chamada ja feita.
// Log so contadores; usage ausente = NAO MEDIDO, nunca zero.
import { validarFolha } from './mythic-folha.js';
import { consultarOraculo } from './mythic-ponte.js';
import { promptCena, avaliarFixture, logFixture, embaralhar } from './mythic-cena.js';

export const CHAVE_CHECKPOINT = 'sala2-mythic-fixture-checkpoint-v1';

function lerCheckpoint(armazenamento, assinatura) {
  try {
    const bruto = armazenamento?.getItem(CHAVE_CHECKPOINT);
    if (!bruto) return null;
    const cp = JSON.parse(bruto);
    return cp?.assinatura === assinatura && Array.isArray(cp.feitas) ? cp : null;
  } catch { return null; }
}

export async function executarFixture({ folha, premissa = '', sementes = [], caos = 1, provedor, armazenamento } = {}) {
  const v = validarFolha(folha);
  if (!v.ok || !v.d1FixtureValida)
    return { ok: false, motivo: v.ok ? 'folha sem P1+P2 teto>=3 chamadas: D1 nao roda' : v.motivo, chamadas: 0, retomadas: 0 };
  if (typeof provedor !== 'function') return { ok: false, motivo: 'sem provedor injetado', chamadas: 0, retomadas: 0 };
  if (sementes.length !== 3) return { ok: false, motivo: 'fixture precisa de exatamente 3 sementes', chamadas: 0, retomadas: 0 };

  const assinatura = `${v.data}|${premissa}|${sementes.join('|')}|teto${v.teto}`;
  const cp = lerCheckpoint(armazenamento, assinatura) || { assinatura, feitas: [] };
  const retomadas = cp.feitas.length;
  const ordem = embaralhar([0, 1, 2], assinatura); // ordem cega reproduzivel

  for (let passo = cp.feitas.length; passo < 3; passo++) {
    if (passo >= v.teto) break; // teto: para, sem renovacao automatica
    const resultado = consultarOraculo(sementes[ordem[passo]], { caos });
    const prompt = promptCena({ premissa, resultado, caos });
    let resposta;
    try { resposta = await provedor(prompt); }
    catch (e) {
      return { ok: false, motivo: `provedor falhou na chamada ${passo + 1}: ${e.message}; checkpoint guardado, retomar nao repete`,
               chamadas: cp.feitas.length, retomadas };
    }
    cp.feitas.push({ texto: String(resposta?.texto ?? ''), usage: resposta?.usage ?? null });
    try { armazenamento?.setItem(CHAVE_CHECKPOINT, JSON.stringify(cp)); } catch { /* sem storage: segue, sem fingir checkpoint */ }
  }

  const cenas = cp.feitas.map(f => f.texto);
  const usos = cp.feitas.map(f => f.usage);
  const avaliacao = avaliarFixture({ cenas, fiosPorCena: cenas.map(() => 0), usos });
  return { ok: cp.feitas.length === 3, chamadas: cp.feitas.length, retomadas,
           ordemCega: ordem, avaliacao, log: logFixture({ teto: v.teto, usos, avaliacao }),
           registro: v.registro };
}
