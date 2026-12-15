import assert from 'node:assert';
import { criarPonte } from '../assets/mythic-ponte.js';
import { promptCena, registrarUso, sanitizarLog, medirEco, medirContradicao, embaralhar, avaliarFixture, logFixture } from '../assets/mythic-cena.js';
import { montarOraculo } from '../assets/mythic-ui.js';

// F1: prompt p/ agente leva o dado decidido; IA interpreta, nunca decide/promove.
const ponte = criarPonte(); ponte.ligar();
const r = ponte.consultar('abrir baú');
assert.equal(r.ok, true);
for (let i = 0; i < 10; i++) assert.equal(ponte.consultar('abrir baú').resultado.rotulo, r.resultado.rotulo, '10/10 mesmo dado');
const p = promptCena({ premissa: 'Uma floresta sussurra.', resultado: r.resultado, fios: ['baú'], caos: 1 });
assert.match(p, /700 caracteres/); assert.ok(p.includes(r.resultado.rotulo));
assert.match(p, /nunca decida o dado|não decida o dado/i); assert.match(p, /cânone/);

// F4: usage ausente = NÃO MEDIDO, nunca zero; presente registra números reais.
assert.deepEqual(registrarUso(null), { medido: false, rotulo: 'NÃO MEDIDO' });
assert.deepEqual(registrarUso({ prompt_tokens: 10, completion_tokens: 5 }), { medido: true, entrada: 10, saida: 5, total: 15 });

// F8: log sem chave nem texto bruto de cena.
const log = sanitizarLog({ evento: 'cena', chave: 'sk-segredo123', texto: 'cena inteira', caracteres: 42, apiKey: 'x' });
assert.ok(!JSON.stringify(log).includes('segredo') && !JSON.stringify(log).includes('cena inteira'));
assert.equal(log.caracteres, 42);

// F3: harness fixture — eco n-grama 7, ordem cega determinística, sem IA real aqui.
const a = 'a floresta sussurra segredos esquecidos sob a lua cheia hoje';
assert.equal(medirEco([a, a]).paresComEco, 1);
assert.equal(medirEco([a, 'outra cena curta sem repetir nada disso aqui']).paresComEco, 0);
assert.deepEqual(embaralhar(['A', 'B', 'C'], 'abrir baú'), embaralhar(['A', 'B', 'C'], 'abrir baú'));
const fx = avaliarFixture({ cenas: [a, 'cena dois curta', 'cena tres curta'], fiosPorCena: [1, 2, 3], usos: [null, null, null] });
assert.equal(fx.eco, 0); assert.equal(fx.fiosOk, true); assert.equal(fx.fichinha, 'NÃO MEDIDO');
assert.equal(fx.qualidade, 'NÃO PROVADA', 'harness não prova qualidade sem Gustavo assinar/ler');

// F2: fios na tela da Sala 2 — teto 3, 4º rejeitado.
function elemento(tag) { return { tag, children: [], listeners: {}, textContent: '', value: '', attrs: {},
  append(...f) { this.children.push(...f); }, remove() { this.removido = true; },
  setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, fn) { this.listeners[t] = fn; },
  clicar() { this.listeners.click?.(); } }; }
const ui = montarOraculo({ documento: { createElement: elemento }, raiz: elemento('main'), armazenamento: null });
ui.botao.clicar();
for (const fio of ['baú', 'floresta', 'lua']) { ui.campoFio.value = fio; ui.abrirFio.clicar(); assert.match(ui.saida.textContent, /Fio aberto/); }
ui.campoFio.value = 'quarto'; ui.abrirFio.clicar();
assert.match(ui.saida.textContent, /teto de 3/);
ui.campoFio.value = 'baú'; ui.fecharFio.clicar();
assert.match(ui.saida.textContent, /Fio fechado/);
// RESET-05 F/G: prova local zero fichinha — contradicao por codigo e log honesto.
assert.equal(medirContradicao(['a floresta esta silenciosa hoje', 'a floresta esta barulhenta hoje']).paresComContradicao, 1);
assert.equal(medirContradicao(['a floresta esta silenciosa hoje', 'o bau esta fechado agora']).paresComContradicao, 0);
const fx2 = avaliarFixture({ cenas: ['a floresta esta silenciosa hoje', 'a floresta esta barulhenta hoje', 'cena tres curta'], fiosPorCena: [1, 2, 4], usos: [null, null, null] });
assert.equal(fx2.contradicao, 1); assert.equal(fx2.fiosOk, false); assert.equal(fx2.fichinha, 'NÃO MEDIDO');
const logFx = logFixture({ teto: 3, usos: [null, null, null], avaliacao: fx2 });
assert.equal(logFx.length, 3);
assert.deepEqual(logFx.map(r => r.chamada), [1, 2, 3]);
assert.ok(logFx.every(r => r.uso === 'NÃO MEDIDO' && r.tetoRespeitado === true));
assert.ok(!JSON.stringify(logFx).match(/sk-|Bearer|floresta/));
assert.equal(logFixture({ teto: 2, usos: [null, null, null], avaliacao: fx2 })[2].tetoRespeitado, false);
console.log('mythic-cena ok');
