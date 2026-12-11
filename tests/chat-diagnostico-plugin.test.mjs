// Plugin de diagnóstico local (Gustavo 11/12/2026 03:30): ticket
// enriquecido com whitelist fechada, ligável/desligável, sem
// chave/conversa/assunto/nome/IP/fingerprint. Implementado local,
// aguardando fim do teste da chave falsa labs102 pra publicar —
// sem deploy durante o teste, Android não validado.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  coletarDiagnostico, diagLinha, diagHumano, diagParaBenchmark,
  validarDiagBenchmark, classificarErro, faixaTela, faixaMemoria,
  zonaHeatmap, limparHeatmap, zonaMaisClicada, iniciarHeatmap,
  obterHeatmap, zerarHeatmap,
} from '../assets/diagnostico.js';
import { ticketBody, verificarTicket, TICKET_TITLE } from '../assets/chat.js';
import { benchEvent } from '../assets/benchmark-pagina.js';

const UA = 'Mozilla/5.0 (Linux; Android 14; moto g15) Chrome/120 Mobile';
const log = [
  { author: 'gustavo', kind: 'humano', text: 'assunto secreto da conversa' },
  { author: 'sistema', kind: 'sistema', text: 'chamada 1/2: Madame Gemini está digitando…' },
  { author: 'sistema', kind: 'sistema', text: 'erro Madame Gemini: API key not valid. Please pass a valid API key.' },
];
const diag = coletarDiagnostico({
  versao: 'labs102',
  modulos: { chat: 'labs', escola: 'labs', voxel: 'labs', malicioso: 'labs102' },
  etapa: 'conversa', log,
  sessao: { quando: '2026-12-11T06:29:17.718Z', assunto: 'segredo', ficha: 'segredo',
    rodadas: 2, planejadas: 2, teto: 6, chamadas: 2, parada: 'rodadas completas sem conclusão fechada' },
  provedores: ['gemini', 'empresa-da-pessoa'],
  userAgent: UA, larguraTela: 360, deviceMemory: 4, idioma: 'pt-BR',
  restrito: false, benchOptin: true, agoraMs: Date.parse('2026-12-11T06:29:47.718Z'),
  chave: 'AIzaSegredo1234567890', nome: 'Pessoa Secreta',
});

// Whitelist: só enums/faixas/contagens; texto livre descartado.
assert.equal(diag.erro, 'auth');
assert.equal(diag.parada, 'rodadas-completas');
assert.equal(diag.tela, 'pequena');
assert.equal(diag.memoria, '4gb');
assert.equal(diag.navegador, 'chrome');
assert.equal(diag.so, 'android');
assert.equal(diag.duracaoSessao, '10s-1min');
assert.deepEqual(diag.provedores, { gemini: 1, outro: 1 }, 'nome digitado nunca entra');
assert.ok(!('malicioso' in diag.modulos), 'módulo fora da lista fora');
const linha = diagLinha(diag);
assert.ok(linha.startsWith('DIAGX: v=labs102|'), linha);
for (const vazou of ['segredo', 'AIza', 'Pessoa', 'moto', 'Mozilla', 'API key not valid'])
  assert.ok(!linha.includes(vazou) && !diagHumano(diag).includes(vazou), 'não vaza: ' + vazou);

// Classificação de erro fechada, sem corpo de resposta.
assert.equal(classificarErro([{ kind: 'sistema', text: 'HTTP 429 rate-limit' }]), 'rate-429');
assert.equal(classificarErro([{ kind: 'sistema', text: 'Failed to fetch (CORS)' }]), 'rede-cors');
assert.equal(classificarErro([]), 'sem-erro');
assert.equal(faixaTela(2000), 'grande');
assert.equal(faixaMemoria(undefined), 'desconhecida');

// Ticket enriquecido: DIAG simples continua, diagnóstico entra,
// integridade confere, nada vaza.
const body = await ticketBody({ log, userAgent: UA, diag });
assert.match(body,/DIAG: v=labs\d+\|dev=and-chr\|site=sala\|logs=3\|code=ERR_CHAT_LOG/);
assert.ok(body.includes('## Diagnóstico (plugin local'));
assert.ok(body.includes(linha));
for (const vazou of ['segredo', 'AIza', 'Mozilla/5.0', 'moto g15'])
  assert.ok(!body.includes(vazou), 'ticket não vaza: ' + vazou);
assert.equal((await verificarTicket({ title: TICKET_TITLE, body })).ok, true);

// Desligado (diag=null) = ticket de antes, sem enriquecido.
// Não-gravar manda acima do plugin: diagnóstico nenhum.
const semPlugin = await ticketBody({ log, userAgent: UA });
assert.ok(!semPlugin.includes('DIAGX:') && /DIAG: v=labs\d+/.test(semPlugin));
const naoGravar = await ticketBody({ log, userAgent: UA, diag, semGravar: true });
assert.ok(!naoGravar.includes('DIAG') && naoGravar.includes('Sem diagnóstico'));

// Benchmark opt-in: recorte fechado válido entra; campo estranho
// ou valor fora da whitelist derruba o recorte inteiro.
const ev = benchEvent('clicou-ticket', { versao: 'labs102', dia: '2026-12-11', diag });
assert.deepEqual(ev.diag, { etapa: 'conversa', erro: 'auth', tela: 'pequena',
  memoria: '4gb', zona: 'nenhuma' });
assert.equal(validarDiagBenchmark({ ...diagParaBenchmark(diag), chave: 'x' }), null);
assert.equal(validarDiagBenchmark({ ...diagParaBenchmark(diag), tela: '360px' }), null);
assert.deepEqual(benchEvent('clicou-ticket', { versao: 'labs102', dia: '2026-12-11' }),
  { event: 'benchmark-pagina', site: 'sala', protocol_id:'campo-v1', schema_version:1, consent_version:1, acao: 'clicou-ticket', dia: '2026-12-11', versao: 'labs102' },
  'sem diag, evento de antes intacto');

// Tela: interruptor visível do plugin ao lado do não-gravar.
// Sem script de terceiro novo na página.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.ok(html.includes('id="sala-diag-plugin"'), 'interruptor do plugin visível');
assert.ok(html.includes('sem chave, sem conversa'), 'rótulo honesto');
assert.ok(!/sentry|posthog|plausible|gtag|analytics\.js/i.test(html), 'sem rastreador de terceiro');
const chatSrc = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.ok(/diagnostico\.js\?v=labs\d+/.test(chatSrc), 'módulo próprio local');
assert.ok(chatSrc.includes('DIAG_PLUGIN_KEY'), 'liga/desliga guardado no aparelho');

// Heatmap grade grossa 3×3: só zona contada, sem coordenada fina,
// sem conteúdo; zona fora da lista e contagem suja são descartadas.
assert.equal(zonaHeatmap(10, 10, 360, 800), 'topo-esquerda');
assert.equal(zonaHeatmap(180, 400, 360, 800), 'meio-centro');
assert.equal(zonaHeatmap(359, 799, 360, 800), 'baixo-direita');
assert.equal(zonaHeatmap(1, 1, 0, 800), null);
assert.deepEqual(limparHeatmap({ 'meio-centro': 3, 'zona-inventada': 9, 'topo-centro': -2 }),
  { 'meio-centro': 3 });
assert.equal(zonaMaisClicada({ 'baixo-centro': 5, 'meio-centro': 2 }), 'baixo-centro');
assert.equal(zonaMaisClicada({}), 'nenhuma');
const diagHeat = coletarDiagnostico({ versao: 'labs102', etapa: 'conversa', log,
  heatmap: { 'baixo-centro': 4, 'meio-centro': 1, segredo: 7 } });
assert.ok(diagLinha(diagHeat).includes('|heat=meio-centro=1,baixo-centro=4'), diagLinha(diagHeat));
assert.ok(diagHumano(diagHeat).includes('Zonas de clique (grade grossa 3×3, sem conteúdo)'));
assert.ok(!diagLinha(diagHeat).includes('segredo'));
const bodyHeat = await ticketBody({ log, userAgent: UA, diag: diagHeat });
assert.ok(bodyHeat.includes('|heat=') && !bodyHeat.includes('segredo da conversa'));
assert.equal((await verificarTicket({ title: TICKET_TITLE, body: bodyHeat })).ok, true);
// Benchmark leva só a zona mais clicada, nunca a grade.
const evHeat = benchEvent('clicou-ticket', { versao: 'labs102', dia: '2026-12-11', diag: diagHeat });
assert.equal(evHeat.diag.zona, 'baixo-centro');
assert.ok(!JSON.stringify(evHeat).includes('meio-centro'), 'grade inteira não vai no agregado');
// Escuta: clique em campo de chave/texto não conta; bloqueado zera.
zerarHeatmap();
let ouvinte = null;
const docFalso = { addEventListener: (tipo, fn) => { if (tipo === 'click') ouvinte = fn; } };
let bloqueia = false;
assert.equal(iniciarHeatmap({ doc: docFalso, win: { innerWidth: 360, innerHeight: 800 },
  bloqueado: () => bloqueia }), true);
const clique = (x, y, emCampo) => ouvinte({ clientX: x, clientY: y,
  target: { closest: () => (emCampo ? {} : null) } });
clique(180, 700, false); clique(180, 700, false);
clique(180, 700, true); // campo de chave/texto: não conta
assert.deepEqual(obterHeatmap(), { 'baixo-centro': 2 });
bloqueia = true; clique(10, 10, false); // não-gravar/DNT: zera e não conta
assert.deepEqual(obterHeatmap(), {});

console.log('chat-diagnostico-plugin OK');
