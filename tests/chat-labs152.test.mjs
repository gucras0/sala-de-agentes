// labs158: log de campo 15/12 17:02 UTC (labs151). Formação
// 6 Gemini + OpenAI, 4 chamadas, nenhuma cápsula. Recuo de 90s
// funcionou, mas a Sala encerrou com faltantes sem esperar o
// recuo e tentar de novo as Gemini que nunca chamaram.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  formarSwarmArmy, filaBenchmarkSwarm, textoConfirmacaoSwarm,
} from '../assets/swarm-army.js';
import {
  CHAT_VERSION, exportLogMarkdown, decisaoRetornoRecuo,
  registrarForaGuardado, foraGuardadoVigente, limparForaGuardado,
  textoFalhaComTempo, FORA_GUARDADO_PRAZO_MS,
} from '../assets/chat.js';

assert.match(CHAT_VERSION, /^labs\d+$/);

// 1) Retorno do recuo: alta demanda é temporária. Titular em
// recuo com outra empresa viva adia (não some); sem outra viva,
// espera o recuo com relógio; recuo acabou, tenta de novo dentro
// do teto; já respondeu ou teto acabou, não tenta.
const agora = 1_000_000;
assert.equal(decisaoRetornoRecuo({ recuoAte: agora + 80000, agora, outraViva: true, calls: 4, teto: 13 }), 'adiar');
assert.equal(decisaoRetornoRecuo({ recuoAte: agora + 80000, agora, outraViva: false, calls: 4, teto: 13 }), 'esperar');
assert.equal(decisaoRetornoRecuo({ recuoAte: agora - 1, agora, outraViva: false, calls: 4, teto: 13 }), 'tentar');
assert.equal(decisaoRetornoRecuo({ recuoAte: 0, agora, outraViva: false, calls: 4, teto: 13 }), 'tentar');
assert.equal(decisaoRetornoRecuo({ recuoAte: agora + 80000, agora, outraViva: false, calls: 13, teto: 13 }), 'faltante');
assert.equal(decisaoRetornoRecuo({ recuoAte: agora + 80000, agora, outraViva: false, calls: 4, teto: 13, respondida: true }), 'faltante');
// Retorno já tentou e caiu alta demanda de novo: não espera outra
// vez pelas outras posições do mesmo recuo.
assert.equal(decisaoRetornoRecuo({ recuoAte: agora + 80000, agora, outraViva: false, calls: 5, teto: 13, retornoFalhouAltaDemanda: true }), 'faltante');
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /retornoRecuo/, 'titular em recuo volta pra fila, não some');
assert.match(chat, /decisaoRetornoRecuo/);
console.log('chat-labs158 retorno-recuo ok');

// 2) Formação titular diversificada: seis da mesma empresa é
// frágil. Mesmo com escolha salva concentrada, titular no
// máximo 2 por empresa quando há outras empresas vivas; quem
// ficou na rotação aparece com o porquê.
const agentesLog = [
  ...[1, 2, 3, 4, 5, 6].map(i => ({ nick: 'Gemini ' + i, name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', grupo: 'gemini|h' + i })),
  { nick: 'Madame OpenAI', name: 'ChatGPT / OpenAI', provider: 'chatgpt', model: 'gpt-6-luna', grupo: 'chatgpt|h1' },
  { nick: 'NVIDIA 2', name: 'NVIDIA', provider: 'nvidia', model: 'm', grupo: 'nvidia|h2' },
  { nick: 'NVIDIA 3', name: 'NVIDIA', provider: 'nvidia', model: 'm', grupo: 'nvidia|h3' },
  { nick: 'Madame DeepSeek 2', name: 'Madame DeepSeek', provider: 'deepseek', model: 'deepseek-flash', grupo: 'deepseek|h4' },
  { nick: 'Madame DeepSeek 3', name: 'Madame DeepSeek', provider: 'deepseek', model: 'deepseek-flash', grupo: 'deepseek|h5' },
];
const escolhasConcentradas = {
  guardiao: 'Gemini 1', trabalhadora: 'Gemini 2', revisora: 'Gemini 3',
  adversaria: 'Gemini 4', bibliotecaria: 'Gemini 5', observador: 'Gemini 6',
  integradora: 'Madame OpenAI',
};
const bench = filaBenchmarkSwarm(agentesLog, { teto: 13, escolhas: escolhasConcentradas });
const titulares = bench.inicio.map(x => x.agente);
const porEmpresa = {};
for (const a of titulares) porEmpresa[a.provider] = (porEmpresa[a.provider] || 0) + 1;
assert.ok((porEmpresa.gemini || 0) <= 2, 'titular no máximo 2 da mesma empresa: ' + JSON.stringify(porEmpresa));
assert.ok(porEmpresa.nvidia >= 1 && porEmpresa.deepseek >= 1 && porEmpresa.chatgpt >= 1,
  'outras empresas vivas entram de titular: ' + JSON.stringify(porEmpresa));
assert.equal(titulares.length, 7);
const conf = textoConfirmacaoSwarm(bench.formacao, { teto: 13, benchmark: true, fila: bench.fila });
assert.match(conf, /rotação/i);
assert.match(conf, /diversidade|mesma empresa/i, 'confirmação diz quem ficou na rotação e por quê');
// Sem outras empresas, seis da mesma continuam titulares (não
// inventa empresa que não existe nem deixa posição vazia à toa).
const soGemini = formarSwarmArmy(agentesLog.slice(0, 6), { teto: 7 });
assert.equal(soGemini.formacao.filter(x => x.agente).length, 6);
console.log('chat-labs158 formacao-diversa ok');

// 3) Saldo/CORS lembrados entre sessões com prazo e reteste
// manual: guardado vigente barra nomear substituta já sabida
// fora; prazo vencido libera; limpar (reteste manual) libera já.
let guardado = {};
guardado = registrarForaGuardado(guardado, 'deepseek', 'billing', agora);
guardado = registrarForaGuardado(guardado, 'nvidia', 'rede-cors', agora);
assert.ok(FORA_GUARDADO_PRAZO_MS > 0);
let vigente = foraGuardadoVigente(guardado, agora + 60000);
assert.equal(vigente.deepseek.classe, 'billing');
assert.equal(vigente.nvidia.classe, 'rede-cors');
assert.ok(vigente.deepseek.ate > agora, 'prazo registrado, não trava pra sempre');
vigente = foraGuardadoVigente(guardado, agora + FORA_GUARDADO_PRAZO_MS + 1);
assert.deepEqual(vigente, {}, 'prazo vencido libera sozinho');
guardado = limparForaGuardado(guardado, 'deepseek');
assert.ok(!foraGuardadoVigente(guardado, agora + 60000).deepseek, 'reteste manual limpa na hora');
assert.ok(foraGuardadoVigente(guardado, agora + 60000).nvidia, 'limpar uma não limpa a outra');
// Alta demanda/auth não viram fora guardado de empresa inteira.
assert.deepEqual(registrarForaGuardado({}, 'gemini', 'alta-demanda', agora), {});
assert.match(chat, /sala-fora-guardado/, 'fora guardado persiste no aparelho');
assert.match(chat, /retestar/i, 'reteste manual claro na tela/log');
console.log('chat-labs158 fora-guardado ok');

// 4) Cadeira vazia: cápsula colada nunca entra na conclusão do
// log. DECISAO-GUSTAVO sai em branco sempre no log.
const capsulaColada = 'SWARM-SALA-152-01\nRecebido: Sala labs151.\nDECISAO-GUSTAVO:\npagina';
const logMd = exportLogMarkdown(
  [{ kind: 'sistema', author: 'sistema', text: 'teste', ts: agora }],
  '',
  { versao: 'labs160', assunto: 'teste', decisaoGustavo: capsulaColada, posicoes: [] },
);
assert.match(logMd, /^DECISAO-GUSTAVO:\s*$/m, 'cadeira em branco no log');
assert.ok(!logMd.includes('SWARM-SALA-152-01'), 'cápsula não entra no log pela cadeira');
console.log('chat-labs158 cadeira-vazia ok');

// 5) Chamada longa que falha alta demanda mostra tempo decorrido
// e próximo passo, sem prender a tela.
const falha = textoFalhaComTempo('Madame Gemini', 98000, 'alta-demanda');
assert.match(falha, /98s/);
assert.match(falha, /recuo|tentar de novo/i);
assert.match(textoFalhaComTempo('Madame OpenAI', 2000, 'billing'), /2s/);
assert.match(chat, /textoFalhaComTempo\(/, 'falha na tela/log mostra tempo e próximo passo');
console.log('chat-labs158 tempo-falha ok');

// 6) OpenAI Astra atual (docs oficiais developers.openai.com,
// conferido 15/12/2026): padrão sai da Luna pro gpt-6.3-astra,
// pago sem nível grátis — fora da rotação grátis, aviso na tela.
import { PROVIDERS } from '../assets/escola.js';
assert.equal(PROVIDERS.chatgpt.tiers.mid, 'gpt-6.3-astra');
assert.equal(PROVIDERS.chatgpt.cartao, true, 'Astra exige saldo pago: fora da rotação grátis');
const html152 = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.match(html152, /gpt-6\.3-astra/);
assert.match(html152, /sem nível grátis|não é grátis/i);
console.log('chat-labs158 astra ok');
