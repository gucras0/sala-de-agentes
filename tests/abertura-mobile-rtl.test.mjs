// Orçamento de abertura + template mobile + RTL (teste de campo
// 08/12/2026: demora, complexidade, Android retrato, hebraico).
// Mede o caminho crítico estático: o que o navegador baixa e
// executa antes da primeira tela responder.
import assert from 'node:assert';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const size=p=>fs.statSync(new URL('../'+p,import.meta.url)).size;
const html=read('index.html'),app=read('assets/app.js'),css=read('assets/app.css'),sw=read('sw.js');
// 1) Só escola.js é import estático; resto é lazy sob demanda
const staticImports=[...app.matchAll(/^import .*from '([^']+)'/gm)].map(m=>m[1]);
assert.equal(staticImports.length,1,'um import estático só');assert.match(staticImports[0],/^\.\/escola\.js\?v=labs\d+$/);
for(const lazy of ["import('./fundo.js","import('./musica.js","import('./livros.js"])
  assert.ok(app.includes(lazy),lazy+' lazy');
assert.ok(read('assets/escola.js').includes("import('./qualidade.js"),'qualidade lazy');
assert.ok(!/^import .*qualidade/m.test(read('assets/escola.js')),'qualidade fora da abertura');
// 2) Orçamento: JS crítico (app+escola) e total da abertura
const jsCritico=size('assets/app.js')+size('assets/escola.js');
assert.ok(jsCritico<75000,`JS crítico ${jsCritico} < 75000 (antes 131554 com fundo/voxel/música/livros/qualidade)`);
const abertura=size('index.html')+size('assets/app.css')+jsCritico+size('assets/i18n/pt.json');
assert.ok(abertura<109500,`abertura ${abertura} < 109500 (antes 162178; labs128 pending/outcome no caminho crítico +~0,9KB, enxugado antes de subir o teto)`);
// 3) Pré-cache só do crítico; 37 dicionários e módulos pesados fora
assert.ok(!sw.includes('assets/voxel.js')&&!sw.includes('assets/fundo.js')
  &&!sw.includes('assets/musica.js')&&!sw.includes('assets/livros.js'),'pesados fora do pré-cache');
assert.ok(sw.includes('assets/i18n/pt.json')&&sw.includes('assets/i18n/en.json'),'pt/en no pré-cache');
assert.ok(!sw.includes('LANGUAGES.map'),'37 dicionários fora do pré-cache');
// 4) Tela única: um botão principal antes de Mais opções
const antes=html.split('id="moreSchool"')[0];
const primarios=[...antes.matchAll(/<button(?![^>]*class="secondary")[^>]*id="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(primarios,['send'],'um botão principal: mandar');
for(const id of ['seeMinecraft','voxelOn','adamastorExample','voxelBubble','voxelSide','example','train','exam'])
  assert.ok(html.indexOf(`id="${id}"`)>html.indexOf('id="moreSchool"'),id+' atrás de Mais opções');
assert.ok(html.includes('<details id="footerMore">'),'rodapé recolhido');
assert.ok(html.indexOf('id="footerMore"')>html.indexOf('id="moreSchool"'),'rodapé depois, sem competir');
// 5) Template mobile: toque grande, sem zoom, sem rolagem horizontal
assert.ok(html.includes('width=device-width,initial-scale=1'),'viewport mobile');
assert.match(css,/button\{min-height:56px/,'toque >=56px');
assert.match(css,/#send\{[^}]*min-height:60px/,'botão principal maior');
assert.match(css,/font-size:16px/,'input 16px: sem zoom automático no Android');
assert.match(css,/overflow-x:hidden/,'sem rolagem horizontal');
assert.match(css,/max-width:640px/,'coluna de celular, não parede larga');
assert.match(css,/:focus-visible\{outline:3px/,'foco visível');
assert.match(css,/@media\(max-width:560px\)/,'retrato pequeno tratado');
// 6) RTL hebraico: dir espelhado, lógicas, chave LTR, sem estouro
assert.ok(app.includes("RTL=new Set(['ar','fa','he'])"),'hebraico é RTL');
assert.ok(app.includes("document.documentElement.dir=RTL.has(lang)?'rtl':'ltr'"),'dir aplicado');
assert.ok(css.includes('inset-inline-end'),'posições lógicas espelham');
assert.ok(!/\[dir=rtl\][^{]*\{[^}]*left:/.test(css),'RTL sem left físico solto');
assert.match(css,/\[dir=rtl\] #rooms input\[type=password\]\{direction:ltr/,'chave sempre LTR');
assert.match(css,/\[dir=rtl\] #music iframe\{transform-origin:top right\}/,'player espelhado');
const he=JSON.parse(read('assets/i18n/he.json')),pt=JSON.parse(read('assets/i18n/pt.json'));
assert.deepEqual(Object.keys(he).sort(),Object.keys(pt).sort(),'hebraico paridade de chaves');
assert.notEqual(he.send,pt.send,'botão principal em hebraico');
console.log('abertura-mobile-rtl OK jsCritico='+jsCritico+' abertura='+abertura);
