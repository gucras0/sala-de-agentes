import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { registrarBloqueio, madameBloqueada, ticketBody, verificarTicket } from '../assets/chat.js';
import { planejarConversa } from '../assets/planner.js';
import { registrarChamadaComCap, marcarChamadaSolicitada, reconciliarChamadasPendentes, lerChamadasPendentes, lerContadorSolicitadas } from '../assets/fichinhas.js';
import { callProvider } from '../assets/escola.js';
import { runBenchmark, benchmarkReportMarkdown } from '../assets/benchmark-madames.js';
import { prepararReprise, guardarReprise, lerReprise } from '../assets/reprise.js';

// Google seção 7-10 incorporado à frente Sala (12/12/2026): mock
// fila-teto-restrito sem rede/chave. Decisões guardadas no diário;
// aqui só o que dá pra provar local, sem cobrar tudo de uma vez.

const storeMock = () => { const m = new Map(); return {
  getItem: k => m.has(k) ? m.get(k) : null,
  setItem: (k, v) => m.set(k, String(v)),
  removeItem: k => m.delete(k) }; };

// 1) Fila: auth(403)/CORS saem na 1ª falha e não voltam nas rodadas
// seguintes; maxcalls exato (teto 6, 8 madames, 2 rodadas = 6).
{
  const pool = [
    { provider: 'nvidia', nick: 'NV', key: 'k-nv', erro: ['NVIDIA respondeu 403. Confira a chave e os créditos.', 403] },
    { provider: 'outro', nick: 'CORS', key: 'k-cors', erro: ['Outro não respondeu do navegador (conexão ou bloqueio CORS)', null] },
    ...Array.from({ length: 6 }, (_, i) => ({ provider: 'p' + i, nick: 'OK' + i, key: 'k' + i })),
  ];
  const bloqueios = new Map(); const chamadas = new Map(); let total = 0;
  const plano = planejarConversa({ logadas: pool.map(k => ({ provider: k.provider, grupo: k.provider })), rodadas: 2, teto: 6 });
  assert.equal(plano.planejadas, 6, 'planejadas = teto exato');
  for (let r = 0; r < 2 && total < 6; r++) for (const k of pool) {
    if (total >= 6) break;
    if (madameBloqueada(bloqueios, k)) continue; // fora da fila, sem gastar
    total++; chamadas.set(k.nick, (chamadas.get(k.nick) || 0) + 1);
    if (k.erro) registrarBloqueio(bloqueios, k, k.erro[0], k.erro[1]);
  }
  assert.equal(total, 6, 'maxcalls exato, nem 5 nem 7');
  assert.equal(chamadas.get('NV'), 1, 'auth chamada 1 vez só');
  assert.equal(chamadas.get('CORS'), 1, 'CORS chamada 1 vez só');
  assert.equal(madameBloqueada(bloqueios, pool[0]), 'auth');
  assert.equal(madameBloqueada(bloqueios, pool[1]), 'rede-cors');
}

// 2) Pending intacto: intenção→solicitada→órfã vira sem-desfecho,
// nunca some nem subtrai contador.
{
  const store = storeMock();
  const { pendenteId } = registrarChamadaComCap(store, 'grupo-teste');
  assert.equal(lerChamadasPendentes(store).length, 1);
  marcarChamadaSolicitada(store, pendenteId);
  assert.equal(lerContadorSolicitadas(store), 1);
  const rec = reconciliarChamadasPendentes(store);
  assert.equal(rec.pendentes.length, 1, 'pending não some');
  assert.equal(rec.pendentes[0].estado, 'sem-desfecho');
  assert.equal(lerContadorSolicitadas(store), 1, 'contador nunca subtrai');
  const rec2 = reconciliarChamadasPendentes(store);
  assert.equal(rec2.pendentes.length, 1, 'reconciliar de novo não duplica nem apaga');
}

// 3) Restrito: zero fetch. callProvider restrito lança antes da rede.
{
  let fetches = 0;
  await assert.rejects(
    callProvider({ provider: 'gemini', apiKey: 'chave-inventada', prompt: 'oi', restricted: true,
      onChamada: async () => ({ pendenteId: 'x' }), onSolicitada: async () => {},
      fetchImpl: async () => { fetches++; throw new Error('não devia chamar'); } }),
    /restrito|só local/);
  assert.equal(fetches, 0, 'restrito = zero fetch');
}

// 4) Replay/reprise: só aparelho, zero fetch no módulo e no uso.
{
  const src = readFileSync('assets/reprise.js', 'utf8');
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src), 'reprise sem rede');
  const store = storeMock();
  const log = [{ author: 'a', text: 'fala um' }, { author: 'b', text: 'fala dois' }];
  guardarReprise(store, log);
  assert.ok(prepararReprise(log).length >= 1);
  assert.ok(lerReprise(store), 'reprise lida do aparelho');
}

// 5) Benchmark n=1: 1 amostra, sem ranking/vencedor inventado.
{
  const bench = await runBenchmark({ agents: [{ provider: 'p', nick: 'Solo', name: 'Solo' }],
    assunto: 'teste', call: async () => 'resposta curta de ensaio' });
  assert.equal(bench.results.length, 1);
  const md = benchmarkReportMarkdown({ results: bench.results, assunto: 'teste', version: 'labs138' });
  assert.ok(md.includes('1 amostra'), 'n=1 declarado');
  assert.ok(md.includes('sem inventar vencedor'), 'sem ranking com n=1');
  assert.ok(!/ranking|1º lugar|vencedora:/i.test(md));
}

// 6) Ticket duplicado/sucesso: mesmo conteúdo = mesmo hash (duplicado
// detectável), íntegro verifica; trava em voo no código.
{
  const a = await ticketBody({ log: [], userAgent: 'linux', version: 'labs138' });
  const b = await ticketBody({ log: [], userAgent: 'linux', version: 'labs138' });
  assert.equal(a, b, 'duplicado idêntico detectável pelo hash');
  assert.equal((await verificarTicket({ body: a })).ok, true, 'ticket íntegro verifica');
  const src = readFileSync('assets/chat.js', 'utf8');
  assert.ok(src.includes('criarTravaTicket') && src.includes('Abrindo o GitHub'));
}

// 7) README: só os 2 blocos reais corrigidos, sem versão velha atual.
{
  const readme = readFileSync('README.md', 'utf8');
  assert.ok(!readme.includes('1.1.192') && !readme.includes('?v=labs114'));
  const V=/CHAT_VERSION='([^']+)'/.exec(readFileSync('assets/chat.js','utf8'))[1];assert.ok(readme.includes('1.1.315') && readme.includes('?v='+V));
}

console.log('chat-fila-teto-restrito-google7-10: ok');
