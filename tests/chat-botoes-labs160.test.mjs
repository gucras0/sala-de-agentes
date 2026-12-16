// labs160: auditoria botão a botão. Mock comportamental do boot
// (módulo principal morto): Sugerir ideia tem que abrir sugestão,
// não ticket de problema; Enviar ticket e Sugerir do topo não
// podem ficar mortos. Inventário: todo botão do chat.html tem
// handler em chat.js/boot-botoes.js/reprise.js, sem onclick inline.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const boot = readFileSync(new URL('../assets/boot-botoes.js', import.meta.url), 'utf8');
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
const reprise = readFileSync(new URL('../assets/reprise.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

// Inventário botão -> handler (chat completo)
const botoes = [...html.matchAll(/<button[^>]*>/g)].map(m => m[0]);
assert.equal(botoes.length, 80, '80 botões no chat.html');
assert.ok(!/onclick=/.test(html), 'nenhum onclick inline');
const fonte = chat + boot + reprise;
for (const tag of botoes) {
  const id = tag.match(/ id="([^"]+)"/)?.[1];
  if (!id) { assert.match(tag, /data-camera=/, 'botão sem id é câmera da demo: ' + tag); continue; }
  assert.ok(fonte.includes(`'${id}'`), 'handler referencia #' + id);
}
assert.match(chat, /querySelectorAll\('\[data-camera\]'\)/, 'câmera da demo ligada');
for (const href of [
  'https://gucras0.github.io/sala-de-agentes/chat.html',
  'https://gucras0.github.io/Tradutor-ccxp-pax-tokyogameshow-vibecods/',
  'https://github.com/gucras0/sala-de-agentes/issues',
  'https://www.patreon.com/RubiksCubeHumanRights',
  'https://humanrights.bio.link/',
  'https://gucras0.github.io/carrodogolpe.com/',
]) assert.ok(html.includes(`href="${href}"`), 'link do rodapé: ' + href);
assert.match(html, /<details id="mais-opcoes"><summary>/, 'mais opções é details nativo');

// Enviar vazio não é botão morto: avisa igual ao humano-enviar.
assert.match(chat, /\$\('send'\)\.onclick=\(\)=>\{ const v=\$\('msg'\)\.value\.trim\(\); if\(!v\)\{ const st=\$\('humano-status'\); if\(st\)st\.textContent='Escreva alguma coisa pra entrar na conversa\.'; return; \}/,
  'send vazio avisa em vez de silêncio');

// Boot morto: clicar de verdade nos botões de ticket/sugestão.
function elemento(id) {
  return { id, textContent: '', innerText: 'log', open: false, style: {}, children: [], onclick: null,
    scrollIntoView() {}, focus() {}, append(e) { this.children.push(e); }, setAttribute() {},
    click() { if (this.onclick) this.onclick(); } };
}
const ids = [...new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]))];
const els = Object.fromEntries(ids.map(id => [id, elemento(id)]));
const aberto = [];
const documentMock = { readyState: 'complete', documentElement: {}, fullscreenElement: null,
  body: elemento('body'), getElementById: id => els[id] || null,
  querySelector: () => elemento('chave'), createElement: () => elemento('novo'), addEventListener() {} };
const sandbox = { document: documentMock,
  window: { __salaBootOk: false, addEventListener() {}, open: u => aberto.push(u), scrollTo() {} },
  navigator: { clipboard: { writeText() {} } }, location: { reload() {} },
  setTimeout: () => 1, console };
vm.createContext(sandbox);
vm.runInContext(boot, sandbox);

els['sugerir-rodape'].click();
assert.match(decodeURIComponent(aberto.at(-1) || ''), /title=\[sugestão\]/,
  'sugerir do rodapé abre sugestão no boot, não problema');
els['sugerir'].click();
assert.match(decodeURIComponent(aberto.at(-1) || ''), /title=\[sugestão\]/,
  'sugerir do topo funciona no boot');
els['ticket-enviar'].click();
assert.match(decodeURIComponent(aberto.at(-1) || ''), /title=\[problema\]/,
  'enviar ticket funciona no boot');
els['ticket'].click();
assert.match(decodeURIComponent(aberto.at(-1) || ''), /title=\[problema\]/,
  'ticket principal segue problema no boot');

const V=/CHAT_VERSION='([^']+)'/.exec(readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8'))[1];assert.ok(sw.includes("const VERSION='"+V+"'"));
assert.ok(html.includes('Sala de Agentes '+V));
console.log('chat-botoes-labs160 ok');
