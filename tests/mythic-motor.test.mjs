import assert from 'node:assert';
import { MODULOS, FONTES, criarMotor, promptSwarm, exportarMarkdown } from '../assets/mythic-motor.js';

// Catálogo: toda fonte lida citada, todo módulo com fonte/dependências.
for (const v of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,26,27,28,29,30,31,32,33])
  assert.ok(FONTES.some(f => f.volume === v), `falta volume ${v}`);
assert.ok(FONTES.some(f => f.id === 'livro-2e'));
assert.ok(FONTES.some(f => f.id === 'creature-crafter'));
for (const m of MODULOS) {
  assert.ok(m.fonte && m.nome && Array.isArray(m.dependencias), m.id);
  assert.ok(FONTES.some(f => f.id === m.fonte), `${m.id} fonte ${m.fonte}`);
}
assert.ok(MODULOS.length >= 40, 'catálogo cobre as revistas');

// Determinístico e expectativa-primeiro: PASSO não rola dado nem gasta.
const a = criarMotor({ semente: 'mesa-teste', tema: 'mistério' });
const b = criarMotor({ semente: 'mesa-teste', tema: 'mistério' });
assert.equal(a.estado().caos, 5);
const passo = a.gateExpectativa({ detalhe: 'cor da porta', importa: false, expectativa: 'madeira escura' });
assert.equal(passo.decisao, 'PASSO'); assert.equal(passo.rolagens, 0);
assert.equal(a.estado().rolagens, 0);
const q1 = a.perguntar({ pergunta: 'A porta abre?', chance: 'provavel' });
const q2 = b.perguntar({ pergunta: 'A porta abre?', chance: 'provavel' });
assert.deepEqual(q1, q2);
assert.ok(['sim','nao','sim-excepcional','nao-excepcional'].includes(q1.resposta));
assert.equal(q1.chanceDeclaradaAntes, 'provavel');

// Cena esperada/alterada/interrompida + dial de intensidade.
const cena = a.testarCena({ esperada: 'entrar no salão' });
assert.ok(['esperada','alterada','interrompida'].includes(cena.tipo));
const alt = a.alterarCena({ esperada: 'entrar no salão', intensidade: 1 });
assert.equal(alt.elementosTrocados, 1); assert.equal(alt.nucleoPreservado, true);

// Listas ponderadas: peso até 3, protegido não fecha por evento, compactação.
a.adicionarElemento({ lista: 'fios', nome: 'segredo da torre', protegido: true });
a.adicionarElemento({ lista: 'fios', nome: 'segredo da torre' });
a.adicionarElemento({ lista: 'fios', nome: 'segredo da torre' });
a.adicionarElemento({ lista: 'fios', nome: 'segredo da torre' });
assert.equal(a.estado().listas.fios[0].peso, 3);
assert.equal(a.fecharElemento({ lista: 'fios', nome: 'segredo da torre', por: 'evento' }).ok, false);
assert.equal(a.fecharElemento({ lista: 'fios', nome: 'segredo da torre', por: 'gustavo' }).ok, true);

// Evento aleatório: foco de lista + par original; presságio sem obrigação.
a.adicionarElemento({ lista: 'personagens', nome: 'guardiã' });
const ev = a.eventoAleatorio();
assert.ok(ev.foco && ev.par.length === 2 && ev.fonte);
const pr = a.guardarPressagio({ detalhe: 'sino sem som' });
assert.equal(pr.obrigacao, false);
assert.equal(a.reusarPressagio({ detalhe: 'sino sem som', encaixeDeclarado: false }).ok, false);
assert.equal(a.reusarPressagio({ detalhe: 'sino sem som', encaixeDeclarado: true }).ok, true);

// Comportamento, criatura, região, confronto: um modificador, escala relativa.
const comp = a.comportamento({ agente: 'guardiã', expectativa: 'vigiar', contexto: 1 });
assert.ok(['passiva','ativa'].includes(comp.disposicao)); assert.equal(comp.modificadores, 1);
const cri = a.criarCriatura({ baseline: 'lobo comum', escala: 2, modo: 'quantidade' });
assert.equal(cri.quantidade > 1, true); assert.equal(cri.forcaIndividual, 'baseline');
assert.ok(cri.fraqueza);
const reg = a.explorarArea({ regiao: 'cidade', escala: 'vila' });
assert.ok(reg.lugar && reg.encontro && reg.objeto && reg.conector);
const conf = a.resolverConfronto({ lados: [{ nome:'A', descritores:['rápida','teimosa','ferida'] }, { nome:'B', descritores:['lenta','forte','calma'] }] });
assert.ok(conf.vencedor === 'A' || conf.vencedor === 'B'); assert.equal(conf.consultas, 1);

// Conhecimento por agente, hipótese×evidência, gatilho, fila de devidos.
a.registrarConhecimento({ agente: 'guardiã', fato: 'chave no poço', escopo: 'confiavel' });
assert.equal(a.podePerguntar({ agente: 'guardiã', fato: 'chave no poço' }).decisao, 'PASSO');
a.registrarHipotese({ hipotese: 'torre vazia', evidencia: 'janela acesa', peso: 1 });
assert.equal(a.estado().hipoteses[0].evidencias.length, 1);
a.armarGatilho({ nome: 'cena-chave', condicao: 'caos>=7', limiar: 2 });
a.avancarGatilho({ nome: 'cena-chave' }); const g = a.avancarGatilho({ nome: 'cena-chave' });
assert.equal(g.disparou, true);
a.enfileirarDevido({ evento: 'cobrança antiga' });
assert.equal(a.estado().devidos.length, 1);
assert.equal(a.consumirDevido().evento, 'cobrança antiga');

// Overlay emocional só fictício e opt-in; ritmo e fases.
assert.equal(a.overlayEmocional({ personagem: 'guardiã', questao: 'confiar', optIn: false }).ok, false);
assert.equal(a.overlayEmocional({ personagem: 'guardiã', questao: 'confiar', optIn: true, ficticio: true }).ok, true);
assert.ok(a.governarRitmo({ cenas: 9, tamanhoDeclarado: 10 }).fase);
assert.ok(a.faseMissao({ fase: 'executar' }).proxima);

// Prompt Swarm conciso, exportação sem chave, log sanitizado.
const p = promptSwarm({ estado: a.estado(), cena: 'salão', resultado: q1 });
assert.match(p, /trabalhadora/); assert.match(p, /adversária/); assert.match(p, /nunca promova cânone/i);
assert.match(exportarMarkdown(a.estado()), /caos/i);
assert.equal(JSON.stringify(a.exportar()).includes('sk-'), false);
console.log('mythic-motor ok', MODULOS.length, 'módulos', FONTES.length, 'fontes');
