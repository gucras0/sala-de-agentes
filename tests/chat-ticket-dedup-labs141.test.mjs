// labs141: dedup do ticket de um toque, auditado com mock.
// Regra: sucesso retém a trava 30s contra duplicado (voltar do
// GitHub/bfcache dentro da janela não abre outro; depois dos 30s
// solta — na labs140 a trava do sucesso nunca soltava e o botão
// morria). Falha libera na hora pra tentar de novo. Duplicado
// durante a trava é ignorado sem falso erro. Corpo segue
// sanitizado (sem chave/conversa/e-mail) e com hash íntegro.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CHAT_VERSION, TICKET_TITLE, TICKET_TRAVA_MS, criarTravaTicket,
  ticketBody, ticketUrl, verificarTicket,
} from '../assets/chat.js';

assert.match(CHAT_VERSION, /^labs\d+$/);
assert.equal(TICKET_TRAVA_MS, 30000, 'trava pós-sucesso é 30s');

// Relógio e timers falsos: nenhum teste espera 30s de verdade.
function relogioFalso() {
  let agora = 1_000_000;
  const timers = [];
  return {
    agora: () => agora,
    avancar: (ms) => { agora += ms; },
    agendar: (fn, ms) => { const t = { fn, ms, cancelado: false }; timers.push(t); return t; },
    cancelar: (t) => { if (t) t.cancelado = true; },
    dispararTimers: () => { for (const t of timers.splice(0)) if (!t.cancelado) t.fn(); },
    timers,
  };
}
const novaTrava = (r, fases) => criarTravaTicket({
  agora: r.agora, agendar: r.agendar, cancelar: r.cancelar,
  aoMudar: (fase) => fases.push(fase),
});

// 1) Duplo clique em voo: a ação roda 1 vez só; o segundo clique
//    volta como duplicado, sem lançar erro (sem falso erro).
{
  const r = relogioFalso(); const fases = [];
  const trava = novaTrava(r, fases);
  let navegacoes = 0; let soltar;
  const emVoo = trava.executar(() => new Promise((res) => {
    navegacoes++; soltar = () => res('github');
  }));
  const duplicado = await trava.executar(async () => { navegacoes++; });
  assert.deepEqual(duplicado, { ok: false, duplicado: true, fase: 'em-voo' });
  soltar();
  assert.deepEqual(await emVoo, { ok: true, duplicado: false, resultado: 'github' });
  assert.equal(navegacoes, 1, 'duplo clique navega uma vez só');
  assert.deepEqual(fases, ['em-voo', 'retida']);
}

// 2) Pós-sucesso: retém 30s; duplicado dentro da janela é
//    ignorado sem erro; aos 30s solta (timer) e aceita de novo.
{
  const r = relogioFalso(); const fases = [];
  const trava = novaTrava(r, fases);
  let navegacoes = 0;
  const acao = async () => { navegacoes++; };
  assert.equal((await trava.executar(acao)).ok, true);
  assert.equal(trava.travada, true, 'sucesso retém a trava');
  r.avancar(29999);
  assert.deepEqual(await trava.executar(acao),
    { ok: false, duplicado: true, fase: 'retida' }, 'duplicado aos 29,999s barrado sem erro');
  assert.equal(navegacoes, 1);
  r.avancar(1); // 30s exatos
  r.dispararTimers();
  assert.equal(trava.travada, false, 'aos 30s a trava solta');
  assert.equal(fases.at(-1), 'livre', 'botão reabilita aos 30s');
  assert.equal((await trava.executar(acao)).ok, true, 'depois dos 30s aceita novo ticket');
  assert.equal(navegacoes, 2);
}

// 3) Volta tardia (bfcache: timer congelado nunca disparou):
//    o relógio manda — expirada, liberaSeExpirou/executar soltam.
{
  const r = relogioFalso(); const fases = [];
  const trava = novaTrava(r, fases);
  await trava.executar(async () => {});
  r.avancar(5 * 60 * 1000); // 5 min no GitHub, timer não rodou
  assert.equal(trava.liberarSeExpirou(), true, 'pageshow tardio solta a trava');
  assert.equal(trava.travada, false);
  assert.equal(fases.at(-1), 'livre');
  // E sem pageshow: executar depois da janela também não trava.
  await trava.executar(async () => {});
  r.avancar(30000);
  assert.equal((await trava.executar(async () => 'de novo')).ok, true);
}

// 4) Falha libera na hora: erro sobe pra tela avisar, e o toque
//    seguinte tenta de verdade (sem esperar 30s).
{
  const r = relogioFalso(); const fases = [];
  const trava = novaTrava(r, fases);
  await assert.rejects(
    trava.executar(async () => { throw new Error('crypto indisponível'); }),
    /crypto indisponível/);
  assert.equal(trava.travada, false, 'falha não retém trava');
  assert.deepEqual(fases, ['em-voo', 'livre']);
  assert.equal((await trava.executar(async () => 'foi')).ok, true, 'retry imediato após falha');
}

// 5) Sanitização + hash no caminho do clique (mock de navegação):
//    log com conversa/chave e texto com chave/e-mail não vazam;
//    corpo decodificado da URL verifica íntegro; alterado, não.
{
  const CONVERSA = 'segredo da conversa do canal';
  const CHAVE = 'gemini:AIzaSyFAKEFAKEFAKEFAKEFAKE1234';
  const log = [
    { author: 'pessoa', kind: 'humano', text: CONVERSA + ' ' + CHAVE },
    { author: 'sistema', kind: 'sistema', text: 'erro ao chamar a IA' },
  ];
  const r = relogioFalso(); const fases = [];
  const trava = novaTrava(r, fases);
  let urlAberta = '';
  const clique = () => trava.executar(async () => {
    const body = await ticketBody({
      tentou: 'usei ' + CHAVE + ' e pessoa@exemplo.com',
      log, userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/120',
    });
    urlAberta = ticketUrl(body); // mock: em vez de window.location
  });
  assert.equal((await clique()).ok, true);
  const url = new URL(urlAberta);
  const corpo = url.searchParams.get('body');
  for (const vazou of [CONVERSA, 'AIza', 'pessoa@exemplo.com', 'Mozilla/5.0'])
    assert.ok(!corpo.includes(vazou) && !url.searchParams.get('title').includes(vazou),
      'não vaza: ' + vazou);
  assert.equal((await verificarTicket({ title: TICKET_TITLE, body: corpo })).ok, true,
    'hash íntegro no corpo que saiu');
  assert.equal((await verificarTicket({
    title: TICKET_TITLE, body: corpo.replace('funcionar sem quebrar', 'funcionar sempre'),
  })).ok, false, 'corpo alterado não verifica');
  // Duplicado pós-sucesso: mesma URL não abre de novo, sem erro.
  const antes = urlAberta; urlAberta = '';
  assert.equal((await clique()).duplicado, true);
  assert.equal(urlAberta, '', 'duplicado não navega de novo');
  assert.ok(antes.includes('/issues/new'));
}

// 6) Fiação na tela: handler usa a trava, pageshow solta expirada,
//    duplicado não cai no aviso de erro.
{
  const src = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
  assert.ok(src.includes('criarTravaTicket('), 'handler usa a trava dedup');
  assert.ok(src.includes("addEventListener('pageshow'"), 'volta do GitHub confere expiração');
  assert.ok(src.includes('window.location.href=ticketUrl(body)'), 'toque vai direto pro GitHub');
  assert.ok(src.includes('Abrindo o GitHub'), 'aviso simples ao abrir');
  assert.ok(!src.includes('ticketEmVoo'), 'trava eterna da labs140 removida');
}

console.log('chat-ticket-dedup-labs141 OK');
