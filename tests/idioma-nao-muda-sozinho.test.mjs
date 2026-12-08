// Campo: "website muda idioma sozinho". Corrida setLang /
// dicionário / fallback / preferência sobrescrita.
import assert from 'node:assert';import fs from 'node:fs';
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
// normalizeLang de verdade, extraído do app.js (sem DOM)
const LANGS=[['pt','Português'],['gn','guarani'],['en','English'],['he','עברית'],['zh','中文'],['zh-TW','繁體中文']];
const src=app.slice(app.indexOf('function normalizeLang'),app.indexOf('async function fetchDict'));
const normalizeLang=eval(src+';normalizeLang');
assert.equal(normalizeLang('he'),'he');
assert.equal(normalizeLang('he-IL'),'he','região não derruba pra pt');
assert.equal(normalizeLang('pt-BR'),'pt');
assert.equal(normalizeLang('zh-TW'),'zh-TW');
assert.equal(normalizeLang('zh-tw'),'zh-TW');
assert.equal(normalizeLang('xx-YY'),null,'desconhecido não vira pt');
assert.equal(normalizeLang(''),null);assert.equal(normalizeLang(null),null);
// preferência só grava em escolha da pessoa, com dicionário válido
assert.ok(app.includes('if(chosenByUser)saveLocal(\'sala-lang\',lang)'),'só escolha grava');
assert.ok(app.includes('setLang(sel.value,true)'),'seletor é escolha');
assert.ok(!/void setLang\([^)]*true\)/.test(app),'abertura não grava preferência');
assert.ok(app.includes('loaded.title&&loaded.send'),'dicionário validado antes de aplicar');
assert.ok(app.includes('if(!loaded)'),'falha mantém idioma atual');
assert.ok(app.includes('sua preferência continua guardada'),'falha dita na tela, preferência intacta');
assert.ok(!app.includes("catch{loaded={};}"),'sem dicionário vazio aplicado');
assert.ok(app.includes('mine!==langToken'),'corrida: última escolha vence');
assert.ok(app.includes('normalizeLang(navigator.language)'),'sistema normalizado');
console.log('idioma-nao-muda-sozinho OK');
