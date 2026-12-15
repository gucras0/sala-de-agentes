import assert from 'node:assert';
import { executarFixture, CHAVE_CHECKPOINT } from '../assets/mythic-executor.js';

// Executor D1 local: provedor injetado (simulado aqui, zero fichinha).
// Gate da folha: sem P1+P2 teto>=3 nao chama nada. Teto para. Checkpoint
// apos cada chamada; retomar nao repete chamada ja feita.
const folhaOk = 'Data: 2026-12-14\nP1 [x] assino [ ] recuso\nP2 [x] assino [ ] recuso Teto: 3 chamadas\nP3 [ ] assino [x] recuso\nP4 [ ] assino [x] recuso';
const mem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), _m: m }; };

// 1. Sem assinatura: 0 chamadas.
let chamadas = 0;
const provedor = async (prompt) => { chamadas++; return { texto: `cena ${chamadas} sim resumo`, usage: null }; };
let r = await executarFixture({ folha: 'Data: 2026-12-14\nP1 [ ] assino [x] recuso\nP2 [ ] assino [x] recuso\nP3 [ ] assino [x] recuso\nP4 [ ] assino [x] recuso', premissa: 'floresta', sementes: ['abrir bau', 'fechar porta', 'acender vela'], provedor, armazenamento: mem() });
assert.equal(chamadas, 0); assert.equal(r.ok, false);

// 2. Assinado teto 3: exatamente 3 chamadas, ordem cega, log sem texto/chave, usage NAO MEDIDO.
chamadas = 0;
const st = mem();
r = await executarFixture({ folha: folhaOk, premissa: 'floresta', sementes: ['abrir bau', 'fechar porta', 'acender vela'], provedor, armazenamento: st });
assert.equal(r.ok, true); assert.equal(chamadas, 3); assert.equal(r.chamadas, 3);
assert.equal(r.avaliacao.fichinha, 'NÃO MEDIDO'); assert.equal(r.avaliacao.qualidade, 'NÃO PROVADA');
assert.equal(r.log.length, 3); assert.ok(!JSON.stringify(r.log).includes('cena 1'));
assert.ok(st._m.has(CHAVE_CHECKPOINT));

// 3. Retomar com checkpoint completo: 0 chamadas novas (nao repete pago).
r = await executarFixture({ folha: folhaOk, premissa: 'floresta', sementes: ['abrir bau', 'fechar porta', 'acender vela'], provedor, armazenamento: st });
assert.equal(chamadas, 3, 'retomada nao repete'); assert.equal(r.retomadas, 3);

// 4. Crash na 2a chamada: checkpoint guarda 1; retomar faz so as 2 restantes.
let n = 0; const st2 = mem();
const provedorCrash = async () => { n++; if (n === 2) throw new Error('travou'); return { texto: `cena ${n} sim`, usage: { prompt_tokens: 10, completion_tokens: 5 } }; };
r = await executarFixture({ folha: folhaOk, premissa: 'floresta', sementes: ['abrir bau', 'fechar porta', 'acender vela'], provedor: provedorCrash, armazenamento: st2 });
assert.equal(r.ok, false); assert.equal(r.chamadas, 1);
const provedorBom = async () => { n++; return { texto: `cena ${n} sim`, usage: { prompt_tokens: 10, completion_tokens: 5 } }; };
r = await executarFixture({ folha: folhaOk, premissa: 'floresta', sementes: ['abrir bau', 'fechar porta', 'acender vela'], provedor: provedorBom, armazenamento: st2 });
assert.equal(r.ok, true); assert.equal(r.retomadas, 1); assert.equal(r.chamadas, 3);
assert.equal(r.avaliacao.fichinha, 45, 'usage real somado, nao inventado');

// 5. Teto menor que 3: nao roda.
chamadas = 0;
r = await executarFixture({ folha: folhaOk.replace('3 chamadas', '2 chamadas'), premissa: 'x', sementes: ['abrir bau', 'fechar porta', 'acender vela'], provedor, armazenamento: mem() });
assert.equal(chamadas, 0); assert.equal(r.ok, false);
console.log('mythic-executor ok');
