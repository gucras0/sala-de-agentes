import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { novidadeFala, decisaoNadaMuda, registrarChamadaComCap,
  lerChamadasPendentes, confirmarChamadaPendente, lerOrcamentoBolso } from '../assets/fichinhas.js';

// Perplexity #3: fala curta REPETIDA para; fala curta NOVA não para.
assert.equal(novidadeFala('sim concordo', ['sim concordo']), 0, 'curta repetida = 0');
assert.ok(novidadeFala('preço subiu', ['sim concordo']) > 0.5, 'curta nova tem novidade');
assert.equal(novidadeFala('кот спит', ['собака бежит']), 1, 'russo 2 tokens novo');
assert.equal(decisaoNadaMuda({ historicoNovidade: [0, 0], texto: 'sim concordo' }).parar, true,
  'duas curtas repetidas param');
assert.equal(decisaoNadaMuda({ historicoNovidade: [0, 1], texto: 'preço subiu' }).parar, false,
  'curta nova não para');

// Pending separado: intent conta no teto já no registro; pending é
// contador à parte até o outcome; confirmar NÃO reembolsa o teto.
function store() { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null,
  setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; }
const s = store();
const r = registrarChamadaComCap(s, 'g', { capDia: 10, capJanela: 99 });
assert.ok(r.pendenteId, 'registro devolve id pendente');
assert.equal(lerChamadasPendentes(s).length, 1, 'pending = 1 antes do outcome');
assert.equal(lerOrcamentoBolso(s, 'g'), 1, 'intent já conta no teto');
assert.equal(confirmarChamadaPendente(s, r.pendenteId), true, 'outcome confirma');
assert.equal(lerChamadasPendentes(s).length, 0, 'pending zera no outcome');
assert.equal(lerOrcamentoBolso(s, 'g'), 1, 'sem reembolso: teto segue 1');
assert.equal(confirmarChamadaPendente(s, r.pendenteId), false, 'confirmar 2x não inventa');
// Aba morta entre intent e outcome: pending fica visível, teto conta.
const r2 = registrarChamadaComCap(s, 'g', { capDia: 10, capJanela: 99 });
assert.equal(lerChamadasPendentes(s).length, 1, 'morte da aba deixa pending visível');
assert.equal(lerOrcamentoBolso(s, 'g'), 2, 'pending conta no teto (conservador)');

// Lock só no registro, nunca segurando o fetch: a função serializada
// não conhece fetch; callProvider aguarda registro e só depois busca;
// outcome confirma no finally, fora do lock.
const fich = await readFile(new URL('../assets/fichinhas.js', import.meta.url), 'utf8');
const serial = fich.slice(fich.indexOf('registrarChamadaComCapSerializado'));
assert.ok(!/fetch/.test(serial), 'lock de registro não segura fetch');
const escola = await readFile(new URL('../assets/escola.js', import.meta.url), 'utf8');
assert.match(escola, /onResultado/, 'callProvider tem outcome');
assert.match(escola, /finally/, 'outcome no finally (sucesso e erro)');
const chat = await readFile(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /pendente\(s\)/, 'contador mostra pending separado');
console.log('verde perplexity3 sala');
