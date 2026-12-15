import test from 'node:test';import fs from 'node:fs';import assert from 'node:assert/strict';
import {sanitizeTicket,validateOwnProvider} from '../assets/chat.js';
import {sanitizeReprise} from '../assets/reprise.js';
import {sanitizeIrcLine} from '../assets/irc.js';
import {impressaoEntrada} from '../assets/benchmark-debate.js';
const segredo='abcdefghijklmnop';
const texto=`custom:${segredo} meta:${segredo} https://api.exemplo.com/v1?api_key=segredo123&x=1`;
test('labs105: chave so-letras e token em URL somem dos saneadores',()=>{
 for(const f of [sanitizeTicket,sanitizeReprise,sanitizeIrcLine]){
  const s=f(texto);assert.ok(!s.includes(segredo),s);assert.ok(!s.includes('segredo123'),s);assert.ok(s.includes('x=1'),s);}
 assert.equal(sanitizeTicket('Claude: texto comum fica'),'Claude: texto comum fica');});
test('labs105: provedor proprio recusa credencial/query no endereco',()=>{
 assert.equal(validateOwnProvider({name:'X',baseUrl:'https://api.exemplo.com/v1?api_key=segredo123',model:'m',key:'k'}).ok,false);
 assert.equal(validateOwnProvider({name:'X',baseUrl:'https://api.exemplo.com/v1#segredo',model:'m',key:'k'}).ok,false);
 assert.equal(validateOwnProvider({name:'X',baseUrl:'https://api.exemplo.com/v1',model:'m',key:'k'}).ok,true);});
test('labs105: benchmark distingue provedor proprio pelo endpoint',()=>{
 const a=impressaoEntrada({assunto:'a',madames:[{provider:'custom',model:'m',endpoint:'https://a.exemplo.com/v1'}]});
 const b=impressaoEntrada({assunto:'a',madames:[{provider:'custom',model:'m',endpoint:'https://b.exemplo.com/v1'}]});
 assert.notEqual(a,b);});

// Nova auditoria: faixa, Retry-After, safety vazio, guarda 500, planned
import { faixa } from '../assets/benchmark-debate.js';
import { callProvider } from '../assets/escola.js';
assert.equal(faixa(25,[[20,'11-20'],[Infinity,'21+']]),'21+');
const chatSrc=fs.readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(chatSrc.includes('planejarConversa({logadas:'),'planned via planner labs106, não morto nem sem import');
assert.ok(!chatSrc.includes('bloqueioCap'),'labs147: sem pausa horária bloqueando a conversa');
assert.ok(chatSrc.includes('abortAtual?.abort()'),'Parar aborta em voo');
const html105=fs.readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.ok(html105.includes('id="rounds" type="number" value="1"')&&html105.includes('id="maxcalls" type="number" value="13"'),'default HTML Swarm Army 1 rodada/teto 13');
await assert.rejects(()=>callProvider({onChamada:()=>{},provider:'custom',apiKey:'x',model:'m',endpoint:'https://exemplo.invalid/v1/chat/completions',prompt:'oi',fetchImpl:async()=>({ok:false,status:429,headers:{get:h=>h==='retry-after'?'37':null},json:async()=>({error:{message:'quota'}})})}),/Retry-After: 37/);
await assert.rejects(()=>callProvider({onChamada:()=>{},provider:'custom',apiKey:'x',model:'m',endpoint:'https://exemplo.invalid/v1/chat/completions',prompt:'oi',fetchImpl:async()=>({ok:true,status:200,headers:{get:()=>null},json:async()=>({choices:[{message:{content:''},finish_reason:'content_filter'}]})})}),/content_filter/);
console.log('labs105 extra ok');
