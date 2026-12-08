// Interface guiada KISS: um caminho, 3 passos, resto em Mais opções.
import assert from 'node:assert';import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../assets/app.css',import.meta.url),'utf8');
// tela única (teste de campo 08/12/2026): tarefa/livros, chave ali
// mesmo, um botão principal, resposta — sem etapa intermediária
assert.ok(!html.includes('class="step"')&&!html.includes('guideNext')&&!html.includes('guideBar'),'sem etapas');
for(const id of ['task','books','rooms','send','answer','newTask'])assert.ok(html.includes(`id="${id}"`),id);
assert.ok(html.indexOf('id="task"')<html.indexOf('id="rooms"'));
assert.ok(html.indexOf('id="rooms"')<html.indexOf('id="send"'));
assert.ok(html.indexOf('id="send"')<html.indexOf('id="answer"'));
// treinamento/prova/boletim recolhidos, não competem com o caminho
assert.ok(html.includes('<details class="card" id="moreSchool">'));
assert.ok(html.indexOf('id="moreSchool"')>html.indexOf('id="answer"'));
assert.ok(app.includes("$('#example').onclick")&&app.includes("send();};"),'exemplo manda direto');
assert.ok(app.includes("document.createElement('details')"),'salas recolhidas em Mais opções');
console.log('guia.test OK');
// Playground: templates de aula dentro de Mais opções, sem competir
const escola=fs.readFileSync(new URL('../assets/escola.js',import.meta.url),'utf8');
const docs=fs.readFileSync(new URL('../docs/README.md',import.meta.url),'utf8');
assert.ok(html.indexOf('id="playgroundBtns"')>html.indexOf('id="moreSchool"'));
for(const n of [1,2,3,4])assert.ok(html.includes(`data-pg="${n}"`));
assert.ok(app.includes("t('pg'+n+'Task')")&&app.includes("$('#moreSchool').open=false"),'template preenche tarefa e volta pra tela única');
assert.ok(escola.includes('reforço positivo'),'professora reforça acerto');
assert.ok(docs.includes('pedagogia marista')&&docs.includes('construtivismo')&&docs.includes('sem vínculo'),'inspiração declarada, sem vínculo inventado');
console.log('playground.test OK');
// Minecraft/voxel/exemplo/stream atrás de Mais opções (tela única)
assert.ok(html.includes('id="seeMinecraft"'),'botão Minecraft existe');
assert.ok(html.includes('href="minecraft/replay.html?play=1"'),'botão abre o replay já tocando');
assert.ok(html.indexOf('id="seeMinecraft"')>html.indexOf('id="moreSchool"'),'Minecraft atrás de Mais opções');
for(const id of ['voxelOn','adamastorExample','voxelBubble','voxelSide','example'])
  assert.ok(html.indexOf(`id="${id}"`)>html.indexOf('id="moreSchool"'),id+' atrás de Mais opções');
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
