import assert from 'node:assert';import {readFileSync} from 'node:fs';
import {demoStep,DEMO_AGENTS,sanitizeTicket,ticketBody,ticketUrl,CHAT_VERSION} from '../assets/chat.js';
const h=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const id of ['demo-canvas','demo-log','demo-toggle','ticket','sala-sem-gravar'])
  assert.ok(h.includes(`id="${id}"`),id);
for(const fora of ['ticket-preparar','ticket-preview','ticket-abrir','ticket-copiar','ticket-box','ticket-status'])
  assert.ok(!h.includes(fora),fora);
assert.ok(h.indexOf('sec-chaves')<h.indexOf('sec-canal')&&h.indexOf('sec-canal')<h.indexOf('sec-demo'),'APIs e sala primeiro, demo depois (labs58)');
assert.ok(h.includes('encenação')&&h.includes('sem chave')&&h.includes('Tutorial'));
assert.ok(DEMO_AGENTS.some(a=>a.name.includes('OpenAI')));
const a=demoStep(0),b=demoStep(3);
assert.ok(a.line&&a.agents.length===4&&a.blocks.length>50);
assert.notDeepEqual(a.agents.map(x=>x.position),b.agents.map(x=>x.position),'bots andam');
const dirty='AIza1234567890abcdefghij sk-ant-1234567890abcdefghij ghp_1234567890abcdefghij Bearer abcdefghij1234567890';
const clean=sanitizeTicket(dirty);
assert.ok(!/AIza|sk-ant|ghp_|abcdefghij1234/.test(clean),clean);
const body=await ticketBody({tentou:'abrir demo '+dirty,aconteceu:'travou',log:[{author:'x',kind:'humano',text:dirty}],userAgent:'Android'});
assert.ok(body.includes(CHAT_VERSION)&&!body.includes('AIza'));
const url=ticketUrl(body);
assert.ok(url.startsWith('https://github.com/gucras0/sala-de-agentes/issues/new?'));
assert.ok(!decodeURIComponent(url).includes('sk-ant-1234'));
console.log('chat-demo-ticket.test OK');
