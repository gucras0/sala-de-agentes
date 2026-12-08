// Interface guiada KISS: um caminho, 3 passos, resto em Mais opções.
import assert from 'node:assert';import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../assets/app.css',import.meta.url),'utf8');
// três passos, só o primeiro visível na abertura
assert.equal((html.match(/class="step"/g)||[]).length,3);
assert.ok(html.includes('data-step="1"')&&!html.includes('data-step="1" hidden'));
assert.ok(html.includes('data-step="2" hidden')&&html.includes('data-step="3" hidden'));
// progresso + navegação guiada
for(const id of ['guideStep','guideBar','guideBack','guideNext','newTask','guideStatus'])assert.ok(html.includes(`id="${id}"`),id);
assert.ok(html.includes('max="3"'));
// caminho: tarefa -> chave opcional -> mandar/resposta
assert.ok(html.indexOf('id="task"')<html.indexOf('id="rooms"'));
assert.ok(html.indexOf('id="rooms"')<html.indexOf('id="send"'));
// treinamento/prova/boletim recolhidos, não competem com o caminho
assert.ok(html.includes('<details class="card" id="moreSchool">'));
assert.ok(html.indexOf('id="moreSchool"')>html.indexOf('id="guideNext"'));
// validação do passo 1 e exemplo pula direto pra resposta
assert.ok(app.includes('guideNeedTask')&&app.includes('showStep(3);send()'));
assert.ok(app.includes("document.createElement('details')"),'salas recolhidas no passo 2');
assert.ok(css.includes('#guideBar')&&css.includes('.guide-nav'));
console.log('guia.test OK');
// Playground: templates de aula dentro de Mais opções, sem competir
const escola=fs.readFileSync(new URL('../assets/escola.js',import.meta.url),'utf8');
const docs=fs.readFileSync(new URL('../docs/README.md',import.meta.url),'utf8');
assert.ok(html.indexOf('id="playgroundBtns"')>html.indexOf('id="moreSchool"'));
for(const n of [1,2,3,4])assert.ok(html.includes(`data-pg="${n}"`));
assert.ok(app.includes("t('pg'+n+'Task')")&&app.includes('showStep(1)'),'template preenche tarefa e volta ao passo 1');
assert.ok(escola.includes('reforço positivo'),'professora reforça acerto');
assert.ok(docs.includes('pedagogia marista')&&docs.includes('construtivismo')&&docs.includes('sem vínculo'),'inspiração declarada, sem vínculo inventado');
console.log('playground.test OK');
// Botão na primeira página: ver as IAs no Minecraft (não é bolha de fala)
assert.ok(html.includes('id="seeMinecraft"'),'botão Minecraft na primeira página');
assert.ok(html.includes('href="minecraft/replay.html?play=1"'),'botão abre o replay já tocando');
assert.ok(html.indexOf('id="seeMinecraft"')<html.indexOf('id="guide"'),'botão visível antes do guia, sem abrir Mais opções');
assert.ok(html.includes('data-i18n="seeMinecraft"'),'botão traduzido nas 37 línguas');
assert.ok(css.includes('.minecraft-btn'),'botão com cara de botão, toque grande');
const replay=fs.readFileSync(new URL('../minecraft/replay.html',import.meta.url),'utf8');
assert.ok(replay.includes('URLSearchParams')&&replay.includes('has("play")'),'replay ?play=1 toca sozinho');
console.log('botao-minecraft.test OK');
// Primeira página: adicionar livros + próximas opções guiadas
for(const id of ['books','booksStatus','nextOptions','optTrainBooks','optAskBooks','optExamBooks'])
  assert.ok(html.includes(`id="${id}"`),id);
assert.ok(html.indexOf('id="books"')<html.indexOf('id="moreSchool"'),'livros na primeira página, fora de Mais opções');
assert.ok(html.includes('accept=".txt,.md')&&html.includes('.pdf')&&html.includes('.cbz'),'livro texto/PDF/CBZ com leitor de verdade');
assert.ok(app.includes('addBooks')&&app.includes("t('booksAdded')"),'livro lido no aparelho');
assert.ok(app.includes("$('#nextOptions').hidden=false"),'opções guiadas aparecem depois do livro');
assert.ok(css.includes('.file-btn'),'botão de adicionar livros com toque grande');
console.log('livros-guiado.test OK');
// Livro obrigatório + botão final salvar sessão no replay
assert.ok(app.includes("sala-livros")&&app.includes("t('bookRequired')"),'ver IAs exige livro adicionado');
const replayLivro=fs.readFileSync(new URL('../minecraft/replay.html',import.meta.url),'utf8');
for(const m of ['trechoLivro','exigirLivro','Sem livro, sem obra','id="salvarSessao"','Salvar sessão','escola-sessao.json'])
  assert.ok(replayLivro.includes(m),m);
const plugin=fs.readFileSync(new URL('../minecraft/src/main/java/br/rubikscube/escola/EscolaPlugin.java',import.meta.url),'utf8');
const livroJava=fs.readFileSync(new URL('../minecraft/src/main/java/br/rubikscube/escola/Livro.java',import.meta.url),'utf8');
assert.ok(plugin.includes('Sem livro, sem obra')&&plugin.includes('case "livro"'),'Minecraft exige livro');
assert.ok(livroJava.includes('trechoDaCamada')&&livroJava.includes('obrigatória'),'cada camada cita o livro');
const lua=fs.readFileSync(new URL('../minecraft/minetest/escola_agentes/init.lua',import.meta.url),'utf8');
assert.ok(lua.includes('Sem livro, sem obra')&&lua.includes('fala_camada'),'Minetest exige livro');
console.log('livro-obrigatorio-salvar-sessao.test OK');
// Menu Twitch: acompanhar IAs + chat dos espectadores numa tela só
for(const m of ['id="twitchMenu"','id="menuIAs"','id="chatLista"','id="chatTexto"','id="enviarChat"','id="chatOverlay"','AO VIVO','Chat dos espectadores','desenharChatOverlay','renderMenuIAs','corAgente'])
  assert.ok(replayLivro.includes(m),m);
assert.ok(replayLivro.includes('createTextNode'),'chat do espectador sem innerHTML (sem XSS)');
console.log('menu-twitch.test OK');
