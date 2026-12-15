import assert from 'node:assert';
import { validarFolha } from '../assets/mythic-folha.js';

const folha = (p1, p2, teto, p3, p4, data = '2026-12-14') =>
  `Data: ${data}\nP1 ${p1}\nP2 ${p2}   Teto: ${teto}\nP3 ${p3}\nP4 ${p4}`;
const A = '[x] assino [ ] recuso', R = '[ ] assino [x] recuso', B = '[ ] assino [ ] recuso', D = '[x] assino [x] recuso';

// 1. tudo assinado + teto 3 chamadas: registro válido, roteiro futuro liberado, nada executado
let v = validarFolha(folha(A, A, '3 chamadas', A, A));
assert.equal(v.ok, true); assert.equal(v.teto, 3); assert.equal(v.d1FixtureValida, true);
assert.equal(v.registro, '2026-12-14 | P1 assino, P2 assino, P3 assino, P4 assino | teto 3 chamadas');
assert.deepEqual([v.itens.P1.libera, v.itens.P2.libera, v.itens.P3.libera, v.itens.P4.libera], ['D1', 'gasto', 'D2', 'D3']);

// 2. parte: só P1 destrava D1; resto travado
v = validarFolha(folha(A, R, '', R, R));
assert.equal(v.ok, true); assert.equal(v.itens.P1.libera, 'D1');
assert.deepEqual([v.itens.P2.libera, v.itens.P3.libera, v.itens.P4.libera], [null, null, null]);

// 3. nada assinado: 0/0/0
v = validarFolha(folha(R, R, '', R, R));
assert.equal(v.ok, true); assert.equal(v.liberados, 0);

// 4. item em branco = recuso daquele item
v = validarFolha(folha(B, A, '3 chamadas', A, A));
assert.equal(v.itens.P1.decisao, 'recuso'); assert.equal(v.itens.P1.libera, null);

// 5. assino+recuso juntos = inválido/recuso
v = validarFolha(folha(A, D, '3 chamadas', A, A));
assert.equal(v.itens.P2.decisao, 'recuso'); assert.equal(v.teto, null);

// 6-9. teto em branco/zero/não inteiro/sem unidade = P2 recuso, sem gasto
for (const teto of ['', '0 chamadas', '2,5 chamadas', '3']) {
  v = validarFolha(folha(A, A, teto, A, A));
  assert.equal(v.itens.P2.decisao, 'recuso', `teto "${teto}"`); assert.equal(v.teto, null);
}

// 10. teto 2 chamadas: P2 assino, mas D1 não roda como fixture válida
v = validarFolha(folha(A, A, '2 chamadas', A, A));
assert.equal(v.itens.P2.decisao, 'assino'); assert.equal(v.teto, 2); assert.equal(v.d1FixtureValida, false);

// 11. teto alto vale como teto, parada no estouro é do executor
v = validarFolha(folha(A, A, '10 chamadas', A, A));
assert.equal(v.teto, 10); assert.equal(v.d1FixtureValida, true);

// 12. truncada (falta P4): rejeitar inteira
v = validarFolha('Data: 2026-12-14\nP1 [x] assino [ ] recuso');
assert.equal(v.ok, false); assert.equal(v.liberados, 0);

// 13. duplicada (P1 duas vezes): rejeitar inteira, nunca escolher a favor de gastar
v = validarFolha(folha(A, A, '3 chamadas', A, A) + '\nP1 [ ] assino [x] recuso');
assert.equal(v.ok, false);

// 14. rodada velha: data anterior à esperada rejeita; data inválida também
v = validarFolha(folha(A, A, '3 chamadas', A, A, '2026-12-01'), { dataMinima: '2026-12-14' });
assert.equal(v.ok, false);
v = validarFolha(folha(A, A, '3 chamadas', A, A, '2026-13-40'));
assert.equal(v.ok, false);

console.log('mythic-folha ok');
