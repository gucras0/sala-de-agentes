// labs150: Gustavo 15/12 13:36 — Sala não abre no celular,
// todos os links e botões mortos. Mock do módulo principal morto:
// só o boot clássico roda; botão essencial e link do rodapé têm
// que funcionar mesmo assim, com erro honesto e Recarregar.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const boot = readFileSync(new URL('../assets/boot-botoes.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

// Rodapé: âncora simples, sem depender de JS, alvo de toque e
// nada interceptando o toque.
for (const href of [
  'https://gucras0.github.io/sala-de-agentes/chat.html',
  'https://gucras0.github.io/Tradutor-ccxp-pax-tokyogameshow-vibecods/',
  'https://github.com/gucras0/sala-de-agentes',
  'https://www.patreon.com/RubiksCubeHumanRights',
  'https://humanrights.bio.link/',
  'https://gucras0.github.io/carrodogolpe.com/',
  'https://github.com/gucras0/sala-de-agentes/issues',
]) assert.ok(html.includes(`href="${href}"`), 'link do rodapé: ' + href);
assert.match(html, /footer nav a[^{]*\{[^}]*pointer-events:auto/, 'link do rodapé recebe toque');
assert.match(html, /#barra-fixa\{[^}]*pointer-events:none/, 'barra fixa não intercepta a tela');
assert.match(html, /#barra-fixa button\{[^}]*pointer-events:auto/, 'botão da barra fixa recebe toque');

// DOM mock mínimo: elementos clicáveis, details, contador.
function elemento(id) {
  return {
    id, textContent: id === 'contador-conversa' ? '📞 Chamadas: conferindo as madames logadas…' : '',
    innerText: 'log da conversa', open: false, style: {}, children: [],
    onclick: null, focado: false, rolou: false,
    scrollIntoView() { this.rolou = true; },
    focus() { this.focado = true; },
    after(el) { this.depois = el; },
    append(el) { this.children.push(el); },
    setAttribute() {},
    click() { if (this.onclick) this.onclick(); },
  };
}
const ids = ['contador-conversa','chatlog','madames-chaves','campos-api','sec-chaves','tutorial-chaves',
  'assunto','mais-opcoes','sec-local','sec-demo','vazio-chaves','vazio-tutorial','vazio-assunto',
  'vazio-local','vazio-demo','tela-cheia','tela-cheia-fixo','copy-log','copy-log-fixo','copy-log-conversa',
  'copy-pacote','copy-pacote-fixo','ask','send','stop','parar-fixo','abrir-chaves','abrir-tutorial',
  'ticket','ticket-topo','sugerir-rodape','colocar-zip','zip-arquivo','msg'];
const els = Object.fromEntries(ids.map(id => [id, elemento(id)]));
let copiado = '', aberto = '', recarregou = false, timers = [];
const documentMock = {
  readyState: 'complete', documentElement: {}, fullscreenElement: null, body: elemento('body'),
  getElementById: id => els[id] || null,
  querySelector: sel => sel === '.agent-key' ? elemento('chave') : null,
  createElement: () => elemento('novo'),
  addEventListener() {},
};
const windowMock = {
  __salaBootOk: false,
  addEventListener() {},
  open(url) { aberto = url; },
};
const sandbox = {
  document: documentMock, window: windowMock, navigator: { clipboard: { writeText: t => { copiado = t; } } },
  location: { reload() { recarregou = true; } },
  setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
  console,
};
sandbox.window.document = documentMock;
vm.createContext(sandbox);
vm.runInContext(boot, sandbox);

// Módulo principal morto: cada botão essencial responde no boot.
els['vazio-chaves'].click();
assert.equal(els['madames-chaves'].open, true, 'colocar APIs abre as chaves sem módulo');
els['ask'].click();
assert.match(els['contador-conversa'].textContent, /não terminou de carregar|Recarregar/, 'Abrir a sala avisa honesto, não fica morto');
els['copy-pacote'].click();
assert.ok(copiado.includes('log da conversa'), 'copiar pacote funciona sem módulo');
els['ticket'].click();
assert.match(aberto, /github\.com\/gucras0\/sala-de-agentes\/issues/, 'ticket abre o GitHub sem módulo');
els['abrir-tutorial'].click();
assert.equal(els['tutorial-chaves'].open, true, 'tutorial abre sem módulo');

// Vigia: erro visível com Recarregar, sem apagar guardado/chaves.
assert.ok(timers.length >= 1 && timers[0].ms <= 5000, 'vigia do boot em até 5s');
timers.forEach(t => t.fn());
const banner = documentMock.body.children.find(e => /não terminou de carregar/.test(e.textContent || ''));
assert.ok(banner, 'banner de erro de boot visível no topo');
const botaoRecarregar = banner.children.find(e => /Recarregar/.test(e.textContent || ''));
assert.ok(botaoRecarregar, 'banner tem botão Recarregar');
botaoRecarregar.click();
assert.equal(recarregou, true, 'Recarregar recarrega');
assert.doesNotMatch(boot, /localStorage\.(clear|removeItem)|indexedDB\.deleteDatabase/, 'boot nunca apaga guardado/chaves');
assert.match(boot, /addEventListener\('error'/, 'boot escuta erro de módulo');
assert.match(boot, /unhandledrejection/, 'boot escuta promessa rejeitada');

// SW: versão única, asset com ?v= só casa exato, navegação rede primeiro.
const V=/CHAT_VERSION='([^']+)'/.exec(readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8'))[1];assert.ok(sw.includes("const VERSION='"+V+"'"));
assert.match(sw, /temVersao\?undefined:await caches\.match\(e\.request,\{ignoreSearch:true\}\)/);
assert.ok(html.includes('Sala de Agentes '+V));
console.log('chat-boot-morto-labs150 ok');
