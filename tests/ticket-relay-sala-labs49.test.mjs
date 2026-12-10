// labs49: ticket de um toque da Sala via relay do Worker.
// Payload fechado {site,title,body} com site='sala', DIAG simples
// sem conversa/chave/pessoal, saneamento de chave/e-mail, reserva
// honesta em erro/offline/não-gravar e toque único (sem rede quando
// bloqueado). Rede aqui é simulada: nenhum fetch de verdade.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION, sanitizeTicket, salaDiagLine, ticketBody, ticketUmToque } from '../assets/chat.js';
import { TICKET_RELAY_URL, ticketRelayPayload, sendTicketRelay } from '../assets/ticket-relay.js';

assert.equal(CHAT_VERSION, 'labs49');
assert.equal(TICKET_RELAY_URL, 'https://tradutor-livros-rpg-api.guca0.workers.dev/v1/ticket');

const CHAVE = 'gemini:AIzaSyChaveSecreta1234567890';
const EMAIL = 'pessoa@exemplo.com';
const CONVERSA = 'segredo da conversa do canal';
const log = [
  { author: 'gustavo', kind: 'humano', text: CONVERSA },
  { author: 'sistema', kind: 'sistema', text: 'erro ao chamar a IA' },
];
const body = ticketBody({ tentou: 'abrir a demo ' + CHAVE, aconteceu: 'travou, fala com ' + EMAIL, log, userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/120' });

// DIAG: formato fechado, aparelho resumido, só contagem do log.
const diag = salaDiagLine({ log, aconteceu: 'travou', userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/120' });
assert.equal(diag, 'DIAG: v=labs49|dev=and-chr|site=sala|logs=2|code=ERR_CHAT_LOG');
assert.ok(body.includes(diag), 'ticketBody leva a linha DIAG');
// Sem conversa, sem chave, sem e-mail, sem user-agent inteiro.
for (const vazou of [CONVERSA, 'AIzaSyChaveSecreta', EMAIL, 'Mozilla/5.0'])
  assert.ok(!body.includes(vazou), 'não vaza: ' + vazou);
assert.ok(body.includes('[chave apagada]') && body.includes('[e-mail removido]'));
// Toque sem escrever nada também gera corpo válido (nada exigido).
const bodyVazio = ticketBody({ log: [], userAgent: '' });
assert.ok(bodyVazio.includes('DIAG: v=labs49|dev=other|site=sala|logs=0|code=NO_PROOF'));

// Saneamento direto: prefixo empresa:CHAVE, Bearer, e-mail.
const limpo = sanitizeTicket(CHAVE + ' Bearer abcdefghij123456 ' + EMAIL + ' sk-ant-abcdefghij1234');
assert.ok(!/AIza|abcdefghij123456|@exemplo|sk-ant/.test(limpo), limpo);

// Payload: esquema fechado, site padrão sala, saneado de novo no relay.
const payload = ticketRelayPayload({ title: '[problema] Sala de Agentes #sala', body });
assert.deepEqual(Object.keys(payload).sort(), ['body', 'site', 'title']);
assert.equal(payload.site, 'sala');
assert.ok(!payload.body.includes('AIza') && !payload.body.includes(EMAIL));
assert.throws(() => ticketRelayPayload({ title: 'x', body }, 'site-inventado'), /desconhecido/);
assert.throws(() => ticketRelayPayload({ title: 'x', body: 'curto' }), /vazio/);

// Envio simulado ok: POST no endpoint certo, corpo = payload fechado.
let chamadas = [];
const fetchOk = async (url, opts) => {
  chamadas.push({ url, opts });
  return { ok: true, status: 201, json: async () => ({ ok: true, number: 42, url: 'https://github.com/gucras0/sala-de-agentes/issues/42' }) };
};
const enviado = await sendTicketRelay({ title: '[problema] Sala de Agentes #sala', body }, { fetchImpl: fetchOk });
assert.equal(enviado.number, 42);
assert.equal(chamadas.length, 1);
assert.equal(chamadas[0].url, TICKET_RELAY_URL);
assert.equal(chamadas[0].opts.method, 'POST');
assert.deepEqual(Object.keys(JSON.parse(chamadas[0].opts.body)).sort(), ['body', 'site', 'title']);
assert.equal(JSON.parse(chamadas[0].opts.body).site, 'sala');

// Worker ainda sem segredo (configured:false) = erro honesto, nunca ok.
const fetchSemSegredo = async () => ({ ok: false, status: 503, json: async () => ({ ok: false, error: { code: 'not_configured', message: 'ticket relay não configurado' } }) });
await assert.rejects(() => sendTicketRelay({ title: 't', body }, { fetchImpl: fetchSemSegredo }), /não configurado/);
// Resposta sem link de issue válido também é erro, não sucesso fingido.
const fetchMentiroso = async () => ({ ok: true, status: 200, json: async () => ({ ok: true, number: 1, url: 'https://exemplo.com/x' }) });
await assert.rejects(() => sendTicketRelay({ title: 't', body }, { fetchImpl: fetchMentiroso }), /sem link/);

// Toque único: bloqueado/offline não chamam rede; erro vira reserva.
let redes = 0;
const send = async () => { redes++; return { number: 7, url: 'https://github.com/gucras0/sala-de-agentes/issues/7' }; };
assert.deepEqual(await ticketUmToque({ body, blocked: true, send }), { ok: false, reason: 'blocked' });
assert.deepEqual(await ticketUmToque({ body, online: false, send }), { ok: false, reason: 'offline' });
assert.equal(redes, 0, 'bloqueado/offline: zero rede');
const okToque = await ticketUmToque({ body, send });
assert.equal(okToque.ok, true); assert.equal(redes, 1, 'um toque = um envio');
const erroToque = await ticketUmToque({ body, send: async () => { throw new Error('relay respondeu 503'); } });
assert.equal(erroToque.ok, false); assert.equal(erroToque.reason, 'error');

// Tela: botão único, status, não-gravar visível, versão labs49.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.ok(html.includes('<button id="ticket" type="button">Não funcionou? Clique aqui</button>'));
assert.ok(html.includes('id="ticket-status"') && html.includes('id="sala-sem-gravar"'));
assert.ok(html.includes('assets/chat.js?v=labs49'));
const chatSrc = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.ok(chatSrc.includes("import('./ticket-relay.js?v=labs49')"));
assert.ok(chatSrc.includes("localStorage.getItem('sala-sem-gravar')"));
assert.ok(!chatSrc.includes("getElementById('restrito')") && !chatSrc.includes('ia-labs-restrito'),
  'IDs inexistentes do patch externo não entram');
assert.ok(chatSrc.includes('enviandoTicket'), 'trava de toque repetido enquanto envia');
// sw.js: versão vem do registro (?v=labs49 em app.js), cache com
// prefixo próprio e ticket-relay no pré-cache na mesma versão.
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
assert.ok(sw.includes("searchParams.get('v')") && sw.includes('sala-agentes-${VERSION}'));
assert.ok(sw.includes('`assets/ticket-relay.js?v=${VERSION}`'), 'relay no pré-cache');
const appSrc = readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
assert.ok(appSrc.includes("register('sw.js?v=labs49'"), 'SW registrado labs49');
// Contador de visitas intocado nesta versão (decisão do Gustavo).
const visitas = readFileSync(new URL('../assets/visitas.js', import.meta.url), 'utf8');
assert.ok(html.includes('contadorVisitas("sala"') && visitas.length > 0);

console.log('ticket-relay-sala-labs49.test OK');
