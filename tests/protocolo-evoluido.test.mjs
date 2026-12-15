// Testes do protocolo evoluído (LIC-098, 14/12/2026) — módulo local
// isolado, não importado pelo fluxo do site. Vermelho antes do verde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VOZES, boot, registrarVoz, registrarDivergencia, registrarEvidencia,
  subirStatus, registrarNegativo, passagemAdversaria, uFiltro,
  passagemDeBastao, gerarPerguntas, registrarAcordo,
} from '../assets/protocolo-evoluido.js';

test('BOOT: sete vozes, cadeira vazia nunca pré-preenchida', () => {
  assert.equal(VOZES.length, 7);
  for (const v of VOZES) assert.ok(v.interdicao, v.id);
  const s = boot({ objetivo: 'descobrir se X é reproduzível', decisaoGustavo: 'sim' });
  assert.equal(s.decisaoGustavo, '');
  assert.equal(s.objetivo, 'descobrir se X é reproduzível');
  assert.deepEqual(s.vozes, {});
});

test('voz exige recebido/mudou/passa/cegueira e voz conhecida', () => {
  const s = boot({ objetivo: 'x' });
  assert.throws(() => registrarVoz(s, 'desconhecida', {}));
  assert.throws(() => registrarVoz(s, 'revisora', { recebido: 'a' }));
  registrarVoz(s, 'revisora', {
    recebido: 'a', mudou: 'b', passa: 'c', cegueira: 'd',
    observacao: 'o', evidencia: 'e', duvida: 'u',
    contraexemplo: 'ce', proximoTeste: 't',
  });
  assert.equal(s.vozes.revisora.observacao, 'o');
});

test('divergência ganha ID, fica aberta e sobrevive ao bastão', () => {
  const s = boot({ objetivo: 'x' });
  const d = registrarDivergencia(s, { a: 'X', b: 'não X', baseA: 'REF-1', baseB: 'EXP-1', proximoTeste: 'T-1' });
  assert.equal(d.id, 'D-001');
  assert.equal(d.status, 'ABERTO');
  const h = passagemDeBastao(s);
  assert.match(h, /D-001/);
  assert.match(h, /DECISAO-GUSTAVO: *\n/);
  assert.ok(h.trimEnd().endsWith('pagina'));
});

test('evidência: status não sobe sem evidência nova', () => {
  const s = boot({ objetivo: 'x' });
  const e = registrarEvidencia(s, { claim: 'X', source: 'REF-1', agent: 'revisora' });
  assert.equal(e.id, 'E-001');
  assert.equal(e.status, 'HIPOTESE');
  assert.equal(e.reproduced, false);
  assert.throws(() => subirStatus(s, 'E-001', 'FATO'));
  subirStatus(s, 'E-001', 'OBSERVADO', { evidenciaNova: 'EXP-9' });
  assert.equal(s.evidencias[0].status, 'OBSERVADO');
});

test('memória negativa é informação de primeira classe', () => {
  const s = boot({ objetivo: 'x' });
  registrarNegativo(s, 'NOT_READ', 'artigo Y');
  registrarNegativo(s, 'NOT_MEASURED', 'custo');
  assert.throws(() => registrarNegativo(s, 'INVENTADO', 'z'));
  const h = passagemDeBastao(s);
  assert.match(h, /NOT_READ: artigo Y/);
  assert.match(h, /NOT_MEASURED: custo/);
});

test('passagem adversária: sobreviver ao ataque não é provar', () => {
  const r = passagemAdversaria('conclusão X', [{ texto: 'ataque fraco', derruba: false }]);
  assert.equal(r.survivedAttack, true);
  assert.equal(r.proven, false);
  const r2 = passagemAdversaria('conclusão X', [{ texto: 'contraexemplo', derruba: true }]);
  assert.equal(r2.survivedAttack, false);
  assert.equal(r2.proven, false);
});

test('U-FILTRO preserva bruto, calcula resíduo, nunca sobrenaturaliza', () => {
  const r = uFiltro(
    { id: 'UF-1', entrada: 'a', saida: 'b', observacoes: ['obs1', 'obs2'] },
    [{ observacao: 'obs1', mecanismo: 'contexto' }],
  );
  assert.equal(r.bruto.entrada, 'a');
  assert.deepEqual(r.residuo, ['obs2']);
  assert.equal(r.status, 'RESIDUO-UF');
  assert.equal(r.sobrenatural, false);
  assert.ok(r.nivel0.length > 0);
  assert.deepEqual(Object.keys(r.filtros).sort(),
    ['anomalos', 'computacionais', 'epistemicos', 'humanos'].sort());
  const r2 = uFiltro({ id: 'UF-2', observacoes: ['obs1'] },
    [{ observacao: 'obs1', mecanismo: 'contexto' }]);
  assert.equal(r2.status, 'EXPLICADO');
  assert.deepEqual(r2.residuo, []);
});

test('consenso é acordo, não verdade; perguntas geradas do aberto', () => {
  const s = boot({ objetivo: 'x' });
  const ac = registrarAcordo(s, 'X', ['a', 'b', 'c']);
  assert.equal(ac.agreement, 3);
  assert.equal(ac.truth, null);
  registrarDivergencia(s, { a: 'X', b: 'Y', proximoTeste: 'T-9' });
  registrarNegativo(s, 'NOT_PROVEN', 'X');
  const qs = gerarPerguntas(s);
  assert.ok(qs.some(q => q.includes('T-9')));
  assert.ok(qs.some(q => q.includes('não está vendo')));
  assert.ok(qs.some(q => q.includes('copiar e colar')));
});
