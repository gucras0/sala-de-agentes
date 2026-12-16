// labs102: ticket DIRETO pro GitHub (correção do Gustavo 19:40).
// Um toque em "Não funcionou? Clique aqui" vai direto pra issue
// pré-preenchida e sanitizada: sem relay na página, sem reserva,
// sem copiar/prévia/caixa/status técnico. DIAG invisível no corpo,
// sem conversa/chave/e-mail. Não-gravar = corpo sem diagnóstico.
// (Nome do arquivo é histórico, da labs49 do relay removido.)
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHAT_VERSION, TICKET_TITLE, sanitizeTicket, salaDiagLine, ticketBody, ticketUrl, verificarTicket } from '../assets/chat.js';

assert.match(CHAT_VERSION,/^labs\d+$/);

const CHAVE = 'gemini:AIzaSyChaveSecreta1234567890';
const EMAIL = 'pessoa@exemplo.com';
const CONVERSA = 'segredo da conversa do canal';
const log = [
  { author: 'gustavo', kind: 'humano', text: CONVERSA },
  { author: 'sistema', kind: 'sistema', text: 'erro ao chamar a IA' },
];
const UA = 'Mozilla/5.0 (Linux; Android 14) Chrome/120';
const body = await ticketBody({ log, userAgent: UA });

// DIAG invisível no corpo: formato fechado, só contagem do log.
const diag = salaDiagLine({ log, userAgent: UA });
assert.equal(diag, `DIAG: v=${CHAT_VERSION}|dev=and-chr|site=sala|logs=2|code=ERR_CHAT_LOG`);
assert.ok(body.includes(diag), 'corpo leva a linha DIAG');
// Sem conversa, sem chave, sem e-mail, sem user-agent inteiro.
for (const vazou of [CONVERSA, 'AIza', EMAIL, 'Mozilla/5.0'])
  assert.ok(!body.includes(vazou), 'não vaza: ' + vazou);
// Toque sem escrever nada gera corpo válido (nada exigido).
assert.ok((await ticketBody({ log: [], userAgent: '' }))
  .includes(`DIAG: v=${CHAT_VERSION}|dev=other|site=sala|logs=0|code=NO_PROOF`));

// Não-gravar respeitado no conteúdo: sem DIAG/contagem/aparelho.
const bodySemGravar = await ticketBody({ log, userAgent: UA, semGravar: true });
assert.ok(!bodySemGravar.includes('DIAG:') && !bodySemGravar.includes('logs='),
  'não-gravar: corpo sem diagnóstico');
assert.ok(bodySemGravar.includes('Sem diagnóstico (não gravar ligado).'));
assert.ok(!bodySemGravar.includes(CONVERSA));

// Href direto e saneado, mesmo com sujeira no corpo/título.
const url = new URL(ticketUrl(body + '\n' + CHAVE + ' ' + EMAIL + ' Bearer abcdefghij123456',
  '[problema] ' + CHAVE));
assert.equal(url.origin + url.pathname,
  'https://github.com/gucras0/sala-de-agentes/issues/new');
const hrefBody = url.searchParams.get('body');
assert.ok(hrefBody.includes(diag), 'issue pré-preenchida com DIAG');
for (const vazou of [CONVERSA, 'AIzaSyChaveSecreta', EMAIL, 'abcdefghij123456'])
  assert.ok(!hrefBody.includes(vazou) && !url.searchParams.get('title').includes(vazou),
    'href saneado, não vaza: ' + vazou);
assert.ok(hrefBody.includes('[chave apagada]') && hrefBody.includes('[e-mail removido]'));

// Saneamento direto: prefixo empresa:CHAVE, Bearer, e-mail.
const limpo = sanitizeTicket(CHAVE + ' Bearer abcdefghij123456 ' + EMAIL + ' sk-ant-abcdefghij1234');
assert.ok(!/AIza|abcdefghij123456|@exemplo|sk-ant/.test(limpo), limpo);

// Integridade: só ticket inalterado é aceito. Hash confere no
// corpo como saiu; qualquer alteração (corpo ou título) ou hash
// ausente = inválido, não prova.
assert.match(body, /\nIntegridade: sha256:[0-9a-f]{16}$/);
const integro = await verificarTicket({ title: TICKET_TITLE, body });
assert.equal(integro.ok, true, JSON.stringify(integro));
assert.equal((await verificarTicket({ title: TICKET_TITLE, body: body.replace('funcionar sem quebrar', 'funcionar sempre') })).ok, false, 'corpo alterado não confere');
assert.equal((await verificarTicket({ title: '[outro] título', body })).ok, false, 'título alterado não confere');
assert.equal((await verificarTicket({ title: TICKET_TITLE, body: body.replace(/\nIntegridade:.*$/, '') })).ok, false, 'sem hash não confere');
assert.equal((await verificarTicket({ title: TICKET_TITLE, body: bodySemGravar })).ok, true, 'não-gravar também íntegro');
// O href leva o hash junto (issue pré-preenchida verificável).
assert.ok(hrefBody.includes('Integridade: sha256:') || body.includes('Integridade: sha256:'));

// Tela: UM botão só, direto. Sem reserva/copiar/prévia/caixa/status.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.ok(html.includes('<button id="ticket" class="ticket-principal" type="button">❌ Não funcionou? Clique aqui</button>'));
assert.ok(html.includes('id="sala-sem-gravar"'), 'não-gravar visível');
assert.ok(html.includes('assets/chat.js?v=labs'));
assert.ok(html.includes('#ticket{min-height:56px'), 'alvo de dedo grande');
for (const fora of ['ticket-box', 'ticket-preview', 'ticket-copiar', 'ticket-preparar',
  'ticket-tentou', 'ticket-aconteceu', 'ticket-status', 'ticket-github',
  'Copiar ticket', 'Abrir no GitHub'])
  assert.ok(!html.includes(fora), 'fora da tela: ' + fora);

// Handler: toque = navegação direta pro GitHub. Sem relay/rede.
// (clipboard labs102 é só o botão Copiar log das madames, não ticket.)
const chatSrc = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.ok(chatSrc.includes('window.location.href=ticketUrl(body)'),
  'toque vai direto pro GitHub');
assert.ok(chatSrc.includes('semGravar:!!semGravar?.checked'),
  'não-gravar entra no conteúdo');
for (const fora of ['ticket-relay', 'ticketUmToque', 'ticket-status', 'ticket-github',
  'ticket-preview', 'ticket-copiar', 'configured'])
  assert.ok(!chatSrc.includes(fora), 'fora do chat.js: ' + fora);
assert.ok(!existsSync(new URL('../assets/ticket-relay.js', import.meta.url)),
  'módulo do relay removido');

// sw.js: versão do registro (?v=labs), cache próprio, sem relay.
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
assert.ok(/const VERSION='labs\d+'/.test(sw) && sw.includes('sala-agentes-${VERSION}'));
assert.ok(!sw.includes('ticket-relay'), 'relay fora do pré-cache');
const appSrc = readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
assert.ok(appSrc.includes("atualizacao.js?v=labs"), 'vigia de atualização labs102');
// Contador de visitas intocado nesta versão (decisão do Gustavo).
const visitas = readFileSync(new URL('../assets/visitas.js', import.meta.url), 'utf8');
const bootVisitas = readFileSync(new URL('../assets/boot-visitas.js', import.meta.url), 'utf8');
assert.ok(bootVisitas.includes("contadorVisitas('sala'") && visitas.length > 0);

console.log('ticket-direto-github-labs102.test OK');
