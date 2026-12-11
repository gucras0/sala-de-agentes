import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {instrucaoBatch,parseBatch,escolherBatch,planejadasBatch} from '../assets/batch-rodada.js';
import {registroDebate,resumoPorVersao} from '../assets/benchmark-debate.js';
test('batch: instrução nomeia vozes e formato',()=>{const s=instrucaoBatch(['A','B']);assert.match(s,/=== NOME ===/);assert.match(s,/A · B/);});
test('batch: parse vozes, sem formato volta null sem inventar',()=>{
 assert.deepEqual(parseBatch('=== A ===\num\n=== B ===\ndois\nCONCLUSAO: medir no aparelho',['A','B']).map(v=>v.nome),['A','B']);
 assert.equal(parseBatch('texto cru',['A','B']),null);});
test('batch: roda entre empresas pulando indisponível, planejadas=rodadas',()=>{
 assert.equal(escolherBatch(3,1,i=>i!==1),2);assert.equal(escolherBatch(3,0,()=>false),-1);
 assert.equal(planejadasBatch(5,4),4);});
test('batch: benchmark não mistura batch com normal',()=>{
 const a=registroDebate({versao:'labs101',chamadas:1,rodadas:1,teto:4,madames:3,planejadas:1,batch:true,conclusao:'medir no aparelho',novidades:[1]});
 const b=registroDebate({versao:'labs101',chamadas:3,rodadas:1,teto:4,madames:3,planejadas:1,batch:false,conclusao:'medir no aparelho',novidades:[1]});
 assert.equal(resumoPorVersao([a,b]).length,2);});
test('batch: UI opcional e honesta, i18n 37',()=>{
 const html=fs.readFileSync(new URL('../chat.html',import.meta.url),'utf8');
 assert.match(html,/id="batch-rodada"/);assert.match(html,/representadas por ela/);
 const langs=fs.readdirSync(new URL('../assets/i18n-chat/',import.meta.url)).filter(f=>f.endsWith('.json'));
 assert.equal(langs.length,37);
 for(const f of langs){const d=JSON.parse(fs.readFileSync(new URL('../assets/i18n-chat/'+f,import.meta.url),'utf8'));
  assert.ok(d['Rodada inteira numa chamada só (batch, economiza fichinha)'],f);}});
