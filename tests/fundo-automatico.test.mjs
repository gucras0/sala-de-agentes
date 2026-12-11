import assert from 'node:assert';import fs from 'node:fs';
import {startBackgroundMatch,bgEvent,bgIdle,bgSession,pickVideoMime,timelapsePlan,bookExcerpts,scaleProof,saveSessionToLibrary,sessionLibrarySummary} from '../assets/fundo.js';
// partida com livro: sem título/texto, startBackgroundMatch retorna null
// (sem livro o caminho é o createApiMatch, mundo livre — IA Labs OFF por padrão)
assert.equal(startBackgroundMatch(null),null);
assert.equal(startBackgroundMatch({nome:'x.txt',texto:'  '}),null);
const book={nome:'livro.txt',texto:'A escola constrói o mundo com informação. Cada camada cita o livro obrigatoriamente. O reforço positivo ajuda a aprender.'};
const m=startBackgroundMatch(book);assert.ok(m&&m.auto);
bgEvent(m,{phase:'traduzir',progress:50});
assert.ok(m.blocks.length>0&&m.blocks[0].excerpt,'camada cita trecho do livro');
assert.match(m.chat[0].text,/O livro diz/);
const b=m.blocks.length;bgIdle(m);assert.equal(m.blocks.length,b,'espera não finge progresso');
bgEvent(m,{phase:'pronto',progress:100});assert.equal(m.done,true);
assert.equal(new Set(m.codes).size,11,'código único por IA');assert.ok(m.chat.every(c=>c.text.includes(`[${c.code}]`)),'cada IA diz seu código');assert.notDeepEqual(startBackgroundMatch(book,'sessao-a').codes,startBackgroundMatch(book,'sessao-b').codes,'outra sessão, outro código');
const s=bgSession(m);assert.equal(s.auto,true);assert.deepEqual(s.codes,m.codes);assert.ok(s.agents.every(a=>a.name&&a.code));assert.match(s.youtube,/youtube\.com\/upload/);
assert.equal(pickVideoMime(t=>t==='video/mp4'),'video/mp4');
assert.equal(pickVideoMime(t=>t.includes('webm')),'video/webm;codecs=vp9');
assert.equal(timelapsePlan(m.events).length,m.events.length);
assert.ok(bookExcerpts(book.texto).length>=2);
// pano de fundo atrás do ON/OFF do IA Labs: salva e baixa ao terminar
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../assets/app.css',import.meta.url),'utf8');
assert.ok(app.includes('bgStart(livros[0])'),'livro adicionado alimenta a partida (se o IA Labs estiver ligado)');
assert.ok(app.includes("localStorage.getItem('sala-livros')"),'restaura e liga ao abrir');
assert.ok(app.includes('recordTimelapse')&&app.includes('escola-partida-replay.'));
assert.ok(css.includes('#bg-match')&&css.includes('pointer-events:none'));
assert.ok(app.includes("atualizacao.js?v=labs101"));
// artigos coreanos citados na documentação
const docs=fs.readFileSync(new URL('../docs/README.md',import.meta.url),'utf8');
for(const cite of ['LIM','PARK','10.22804/kjep.2015.12.2.004','10.1080/03050068.2022.2147633','10.1080/03050068.2020.1812233'])
 assert.ok(docs.includes(cite),cite);
let lib=saveSessionToLibrary([],{title:'a',exportedAt:'2026-12-07',blocks:[1,2],done:true});lib=saveSessionToLibrary(lib,{title:'a',exportedAt:'2026-12-07',blocks:[1,2],done:true});assert.equal(lib.length,1,'sem duplicar reprise');lib=saveSessionToLibrary(lib,{title:'b',exportedAt:'2026-12-08',blocks:96,done:true});assert.equal(sessionLibrarySummary(lib)[0].blocks,96);
const proof=scaleProof();assert.ok(proof.ok&&proof.blocks>=9000&&proof.agents===11,JSON.stringify(proof));
console.log('fundo-automatico.test OK',proof);
