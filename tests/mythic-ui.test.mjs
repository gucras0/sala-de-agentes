import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { montarOraculo, TEXTOS } from '../assets/mythic-ui.js';

// DOM falso mínimo: só o que a ligação usa. Sem navegador, sem rede, sem fichinha.
function elemento(tag) {
  return { tag, children: [], listeners: {}, textContent: '', value: '', style: {}, attrs: {},
    append(...filhos) { this.children.push(...filhos); },
    remove() { this.removido = true; },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(tipo, fn) { this.listeners[tipo] = fn; },
    clicar() { this.listeners.click?.(); } };
}
const documento = { createElement: elemento };
const raiz = elemento('main');
const mem = new Map();
const armazenamento = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };

const ui = montarOraculo({ documento, raiz, armazenamento });

// Nasce desligado e visível só pelo botão; painel fechado.
assert.equal(ui.botao.textContent, 'Oráculo Mythic (desligado)');
assert.equal(ui.painel, null);
assert.equal(raiz.children.length, 1, 'só o botão na tela');

// Um toque liga: painel aparece com campo e textos exatos.
ui.botao.clicar();
assert.equal(ui.botao.textContent, 'Oráculo Mythic (ligado)');
assert.ok(ui.painel);
assert.equal(ui.campo.attrs['aria-label'], TEXTOS.campo);
ui.campo.value = 'abrir baú';
ui.consultar.clicar();
assert.match(ui.saida.textContent, /^Resposta do oráculo: (sim|não)(, (e|mas|excepcional))?$/);
const primeira = ui.saida.textContent;
ui.consultar.clicar();
assert.equal(ui.saida.textContent, primeira, 'mesma semente, mesma resposta');

// Semente errada avisa sem quebrar.
ui.campo.value = 'abrir';
ui.consultar.clicar();
assert.match(ui.saida.textContent, /2 palavras/);

// Salvar/restaurar estado (checklist frio): grava e volta igual.
ui.campo.value = 'abrir baú'; ui.consultar.clicar();
ui.salvar.clicar();
assert.match(ui.saida.textContent, /Estado salvo/);
ui.restaurar.clicar();
assert.match(ui.saida.textContent, /Estado restaurado: abrir baú/);

// Fechar desliga e remove o painel: tela volta a ser só o botão.
ui.fechar.clicar();
assert.equal(ui.botao.textContent, 'Oráculo Mythic (desligado)');
assert.equal(ui.painel, null);
assert.equal(ui.painelRemovido.removido, true);

// Sala 1 intocada: chat.html não importa nem a ponte nem a ligação.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.doesNotMatch(html, /mythic-(ponte|ui)/, 'Sala 1 sem Mythic');
// Sala 2 é página separada e liga a ponte visível.
const sala2 = readFileSync(new URL('../sala2.html', import.meta.url), 'utf8');
assert.match(sala2, /mythic-ui\.js/);
assert.doesNotMatch(sala2, /chat\.js/, 'Sala 2 não carrega o chat da Sala 1');
console.log('mythic-ui ok', primeira);

// Folha P1-P4 na tela: colar e validar mostra registro, sem executar nada.
ui.botao.clicar();
ui.campoFolha.value = 'Data: 2026-12-14\nP1 [x] assino [ ] recuso\nP2 [x] assino [ ] recuso Teto: 3 chamadas\nP3 [ ] assino [x] recuso\nP4 [ ] assino [x] recuso';
ui.validarFolha.clicar();
assert.match(ui.saida.textContent, /2026-12-14 \| P1 assino, P2 assino, P3 recuso, P4 recuso \| teto 3 chamadas/);
// Checklist campo frio na tela: 6 passos numerados.
ui.checklist.clicar();
assert.match(ui.saida.textContent, /1\/6/); assert.match(ui.saida.textContent, /6\/6/);
assert.match(ui.saida.textContent, /não limpar dados nem chaves/i);
console.log('mythic-ui folha+checklist ok');
