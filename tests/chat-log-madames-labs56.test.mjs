import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { exportLogMarkdown, CHAT_VERSION } from '../assets/chat.js';
assert.equal(CHAT_VERSION,'labs101');
const md=exportLogMarkdown([
 {author:'gustavo',text:'como acelerar o OCR?',kind:'humano',ts:Date.UTC(2026,11,11,4,49)},
 {author:'Madame Grok',text:'medir renderMs x reconhecerMs\nCONCLUSAO: medir no aparelho',kind:'ia',ts:Date.UTC(2026,11,11,4,50)},
 {author:'sistema',text:'chave vazada AIza1234567890abcdef nao entra',kind:'sistema'}],
 'DÚVIDA: onde demora?',
 {versao:'labs101',quando:'2026-12-11T04:49:00.000Z',assunto:'acelerar OCR',
  agentes:[{nick:'Madame Grok',name:'xAI Grok',key:'xai-segredo'}],
  rodadas:2,planejadas:4,teto:6,chamadas:1,parada:'conclusão: medir no aparelho'});
for(const s of ['# Sala de Agentes — log das madames','cole pra Muse','- Versão: labs101','- Assunto: acelerar OCR','Madame Grok (xAI Grok)','- Teto: rodadas 2 · chamadas planejadas 4 de teto 6 · chamadas feitas 1','- Parada: conclusão: medir no aparelho','- Conclusão/dúvida: medir no aparelho','1. [humano]','<gustavo> como acelerar','2. [IA]','<Madame Grok> medir','SALA-LOG-FIM labs101'])assert.ok(md.includes(s),s);
assert.ok(!md.includes('xai-segredo')&&!md.includes('AIza1234567890abcdef'),'sem chave no log');
assert.ok(md.includes('[chave apagada]'));
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const s of ['id="copy-log"','Copiar log pra colar pra Muse','id="export-log"','id="export-log-txt"','SALA-LOG-FIM','labs101'])assert.ok(html.includes(s),s);
console.log('chat-log-madames-labs101 OK');
