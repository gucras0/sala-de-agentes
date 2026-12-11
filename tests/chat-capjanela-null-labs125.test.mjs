// Auditoria GPL 11/12/2026: capJanela:null desligava o teto da
// última hora em silêncio (cj=null pulava a checagem). Nenhum
// chamador passa null hoje — furo latente: null tem que cair no
// padrão CAP_JANELA_PADRAO, nunca em "sem teto".
import assert from 'node:assert/strict';
import { preflightCapLocal, registrarChamadaComCap, CAP_JANELA_PADRAO } from '../assets/fichinhas.js';

// preflight: janela cheia + capJanela null = bloqueia pelo padrão
{
  const pre = preflightCapLocal({ hoje: 0, planejadas: 1, usadasJanela: CAP_JANELA_PADRAO, capJanela: null });
  assert.equal(pre.ok, false, 'capJanela null não pode desligar o teto da janela');
  assert.equal(pre.motivo, 'cap-janela');
  assert.equal(pre.restamJanela, 0, 'restamJanela é número, não null (sem teto)');
}
// preflight: janela com vaga + null = passa, restam pelo padrão
{
  const pre = preflightCapLocal({ hoje: 0, planejadas: 1, usadasJanela: 3, capJanela: null });
  assert.equal(pre.ok, true);
  assert.equal(pre.restamJanela, CAP_JANELA_PADRAO - 3);
}
// registro: encher a janela com capJanela null lança na (padrão+1)ª
{
  const m = new Map();
  const store = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  for (let i = 0; i < CAP_JANELA_PADRAO; i++)
    registrarChamadaComCap(store, 'g', { capDia: 9999, capJanela: null });
  assert.throws(
    () => registrarChamadaComCap(store, 'g', { capDia: 9999, capJanela: null }),
    e => e.name === 'CapLocalError' && e.motivo === 'cap-janela',
    'capJanela null registra até o teto padrão e depois lança');
}
console.log('verde capJanela null');
