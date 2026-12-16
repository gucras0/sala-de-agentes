// labs148: Gustavo tirou o limite de 20 chamadas na última hora.
// Conversa e sumarizadora não pausam por contador local; freio é
// teto da conversa confirmado + Parar tudo + anti-loop/eco.
// Nemotron Super continua padrão. Guardado/chaves não são apagados.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preflightCapLocal, registrarChamadaComCap, CAP_JANELA_PADRAO, CAP_DIA_PADRAO } from '../assets/fichinhas.js';
import { planejarConversa } from '../assets/planner.js';
import { CHAT_VERSION } from '../assets/chat.js';
assert.match(CHAT_VERSION, /^labs\d+$/);
assert.equal(CAP_JANELA_PADRAO, Infinity);
assert.equal(CAP_DIA_PADRAO, Infinity);
assert.equal(preflightCapLocal({ hoje: 9999, planejadas: 13, usadasJanela: 20 }).ok, true);
const tres = [{ nick: 'A', provider: 'gemini' }, { nick: 'B', provider: 'nvidia' }, { nick: 'C', provider: 'sambanova' }];
const plano = planejarConversa({ logadas: tres, rodadas: 1, teto: 13, usadasJanela: 20, orcamentosBolso: { 'gemini|': 9999 } });
assert.equal(plano.bloqueioCap, null);
assert.equal(plano.parar, false);
assert.equal(plano.planejadas, 3);
const store = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; } };
for (let i = 0; i < 30; i++) registrarChamadaComCap(store, 'g');
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.doesNotMatch(chat, /textoPausaUltimaHora|CAP_JANELA|bloqueioCap|quandoLiberaJanela|sumarizadora não começou/);
assert.match(chat, /Parar tudo|stopRequested/);
const catalogo = readFileSync(new URL('../assets/nvidia-catalogo.js', import.meta.url), 'utf8') + chat;
assert.match(catalogo, /nvidia\/nemotron-3\.5-super-vl-120b-a12b/);
console.log('chat-sem-limite-hora-labs148 ok');
