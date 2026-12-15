// labs147 (Gustavo, 15/12/2026): ele tirou o limite de 20
// chamadas na última hora — não pediu esse limite. Padrão e null
// significam SEM limite local por hora/dia bloqueando conversa
// ou sumarizadora. Freio: teto da conversa confirmado, Parar
// tudo e anti-loop/eco. Cap finito só em mock explícito.
import assert from 'node:assert/strict';
import { preflightCapLocal, registrarChamadaComCap, CAP_JANELA_PADRAO, CAP_DIA_PADRAO } from '../assets/fichinhas.js';
assert.equal(CAP_JANELA_PADRAO, Infinity);
assert.equal(CAP_DIA_PADRAO, Infinity);
assert.equal(preflightCapLocal({ hoje: 9999, planejadas: 7, usadasJanela: 20 }).ok, true);
assert.equal(preflightCapLocal({ hoje: 9999, planejadas: 7, usadasJanela: 20, capJanela: null, tetoDia: null }).ok, true);
const store = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; } };
for (let i = 0; i < 25; i++) registrarChamadaComCap(store, 'g');
console.log('verde sem limite horário labs147');
