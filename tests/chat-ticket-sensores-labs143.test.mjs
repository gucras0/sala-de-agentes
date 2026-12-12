import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { coletarSensores } from '../assets/sensores-ticket.js';
import { ticketBody, verificarTicket } from '../assets/chat.js';

const sensores = await coletarSensores({ versao: 'labs143', site: 'sala',
  categoria: 'sala', gravarLog: true,
  progresso: { chamadas: 4, teto: 4, pendentes: 1 },
  nav: { language: 'pt-BR', deviceMemory: 4, hardwareConcurrency: 8, onLine: false },
  win: { innerWidth: 390, innerHeight: 800, matchMedia: () => ({ matches: false }) },
  doc: { documentElement: { lang: 'pt-BR' } } });
assert.equal(sensores.display, 'aba');
assert.equal(sensores.online, 'nao');
assert.equal(sensores.bateria.faixa, 'desconhecida');
const body = await ticketBody({ log: [{ kind: 'sistema', text: 'erro 429' }],
  version: 'labs143', sensores, categoria: 'sala' });
assert.match(body, /SENSORES: v=labs143\|site=sala/);
assert.match(body, /Só humano decide/);
assert.equal((await verificarTicket({ body })).ok, true);
const sem = await ticketBody({ version: 'labs143', semGravar: true, sensores });
assert.doesNotMatch(sem, /SENSORES/);
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /coletarSensores/);
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const id of ['ticket-categoria', 'ticket-previa', 'ticket-enviar'])
  assert.ok(html.includes(id), 'UI Sala sem ' + id);
console.log('chat-ticket-sensores-labs143 ok');
