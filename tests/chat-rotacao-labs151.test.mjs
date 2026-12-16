// labs151: log de campo 15/12 16:44 UTC (labs150). Seis chamadas,
// nenhuma cápsula: Gemini×3 alta demanda seguidas, OpenAI/DeepSeek
// saldo, NVIDIA CORS. Defeitos da Sala: NVIDIA 2 nomeada substituta
// de quatro posições e depois pulada; DeepSeek 2 e integradora
// OpenAI puladas com motivo CORS quando era saldo; Gemini 3 e
// Gemini 2 com a mesma chave ocupando duas posições.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  formarSwarmArmy, filaBenchmarkSwarm, escolherSubstitutaBenchmark,
  grupoExatoSwarm,
} from '../assets/swarm-army.js';
import { CHAT_VERSION, rotuloErroBloqueio } from '../assets/chat.js';

assert.match(CHAT_VERSION, /^labs\d+$/);

// Mesma chave (mesmo grupo) com endpoint/modelo diferentes continua
// duplicada exata: não ocupa duas posições, nem por escolha salva.
const mesmaChave = [
  { nick: 'Madame Gemini 3', name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', endpoint: 'https://a.exemplo', grupo: 'gemini|https://a.exemplo|hashmesma' },
  { nick: 'Madame Gemini 2', name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', endpoint: 'https://b.exemplo', grupo: 'gemini|https://b.exemplo|hashmesma' },
  { nick: 'Madame Gemini', name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', grupo: 'gemini|outra|hashoutra' },
  { nick: 'Madame OpenAI', name: 'ChatGPT / OpenAI', provider: 'chatgpt', model: 'gpt-6-luna', grupo: 'chatgpt|h1' },
  { nick: 'NVIDIA', name: 'NVIDIA', provider: 'nvidia', model: 'nvidia/nemotron-3.5-super-vl-120b-a12b', grupo: 'nvidia|h2' },
  { nick: 'Madame DeepSeek', name: 'Madame DeepSeek', provider: 'deepseek', model: 'deepseek-flash', grupo: 'deepseek|h3' },
  { nick: 'ChatGPT / OpenAI', name: 'ChatGPT / OpenAI', provider: 'chatgpt', model: 'gpt-6-luna', grupo: 'chatgpt|h4' },
];
assert.equal(grupoExatoSwarm(mesmaChave[0]), grupoExatoSwarm(mesmaChave[1]),
  'mesma chave = mesmo grupo exato, endpoint não separa');
const bench = filaBenchmarkSwarm(mesmaChave, { teto: 13 });
const titulares = bench.inicio.map(x => x.agente.nick);
assert.ok(!(titulares.includes('Madame Gemini 3') && titulares.includes('Madame Gemini 2')),
  'mesma chave não ocupa duas posições: ' + titulares.join(','));
const escolhidaDup = formarSwarmArmy(mesmaChave, {
  teto: 7, escolhas: { guardiao: 'Madame Gemini 3', trabalhadora: 'Madame Gemini 2' },
});
const nicksFormacao = escolhidaDup.formacao.map(x => x.agente?.nick).filter(Boolean);
assert.ok(!(nicksFormacao.includes('Madame Gemini 3') && nicksFormacao.includes('Madame Gemini 2')),
  'escolha salva também não põe a mesma chave em duas posições');

// Substituta do benchmark: nunca a mesma IA nomeada para duas
// posições, nunca empresa fora (saldo/CORS/auth), outra empresa
// primeiro, quem já chamou não repete.
const reservas = [
  { nick: 'NVIDIA 2', provider: 'nvidia', name: 'NVIDIA', model: 'm', grupo: 'nvidia|a' },
  { nick: 'NVIDIA 3', provider: 'nvidia', name: 'NVIDIA', model: 'm', grupo: 'nvidia|b' },
  { nick: 'ChatGPT / OpenAI 2', provider: 'chatgpt', name: 'ChatGPT / OpenAI', model: 'm', grupo: 'chatgpt|a' },
  { nick: 'Madame DeepSeek 2', provider: 'deepseek', name: 'Madame DeepSeek', model: 'm', grupo: 'deepseek|a' },
  { nick: 'Madame Groq', provider: 'groq', name: 'Groq', model: 'm', grupo: 'groq|a' },
];
// Log labs150 refeito: Gemini falha, NVIDIA 2 entra numa posição;
// na próxima falha, NVIDIA 2 já nomeada não entra de novo.
let nomeadas = [];
const sub1 = escolherSubstitutaBenchmark({
  reservas, jaChamaram: ['Madame Gemini 3'], nomeadas, tentaram: ['Madame Gemini 3'],
  empresasFora: new Set(), empresaFalhou: 'gemini',
});
assert.equal(sub1.nick, 'NVIDIA 2');
nomeadas = [sub1.nick];
const sub2 = escolherSubstitutaBenchmark({
  reservas, jaChamaram: ['Madame Gemini 3', 'Madame Gemini 2'], nomeadas,
  tentaram: ['Madame Gemini 2'], empresasFora: new Set(), empresaFalhou: 'gemini',
});
assert.notEqual(sub2.nick, 'NVIDIA 2', 'mesma substituta não é nomeada para duas posições');
// NVIDIA fora por CORS e OpenAI/DeepSeek fora por saldo: só sobra
// empresa viva; nenhuma das fora é nomeada de novo.
const sub3 = escolherSubstitutaBenchmark({
  reservas, jaChamaram: [], nomeadas: [],
  tentaram: [], empresasFora: new Set(['nvidia', 'chatgpt', 'deepseek']), empresaFalhou: 'gemini',
});
assert.equal(sub3.nick, 'Madame Groq', 'substituta é de empresa ainda viva');
assert.equal(escolherSubstitutaBenchmark({
  reservas, jaChamaram: [], nomeadas: [], tentaram: [],
  empresasFora: new Set(['nvidia', 'chatgpt', 'deepseek', 'groq']), empresaFalhou: 'gemini',
}), null, 'sem empresa viva, nenhuma substituta fingida');
// Quem já chamou no benchmark não repete para tapar buraco.
assert.equal(escolherSubstitutaBenchmark({
  reservas, jaChamaram: reservas.map(a => a.nick), nomeadas: [], tentaram: [],
  empresasFora: new Set(), empresaFalhou: 'gemini',
}), null);

// Motivo real da falta: saldo é saldo, CORS é CORS, auth é auth.
assert.equal(rotuloErroBloqueio('billing'), 'saldo esgotado (billing)');
assert.equal(rotuloErroBloqueio('rede-cors'), 'navegador/CORS');
assert.equal(rotuloErroBloqueio('auth'), 'chave recusada');
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
// Pulada sem gastar diz o motivo real da classe, não CORS genérico.
assert.match(chat, /pulada sem gastar chamada — '\+rotuloErroBloqueio\(classe\)/);
// Alta demanda põe empresa+modelo em recuo na sessão: as próximas
// da mesma empresa/modelo não queimam chamada seguida.
assert.match(chat, /recuoAltaDemanda/);
assert.match(chat, /alta demanda.*recuo|recuo.*alta demanda/is);
console.log('chat-rotacao-labs151 ok');

// Log labs150 16:47 UTC: só Madame Gemini e Gemini 2 na formação,
// cinco posições vazias, outras empresas sumiram sem explicação.
// Formação não perde agente configurado em silêncio.
import { linhasForaFormacao } from '../assets/swarm-army.js';
const foraLog = [
  { nick: 'Madame OpenAI', name: 'ChatGPT / OpenAI', provider: 'chatgpt', motivo: 'saldo esgotado (billing)' },
  { nick: 'ChatGPT / OpenAI', name: 'ChatGPT / OpenAI', provider: 'chatgpt', motivo: 'saldo esgotado (billing)' },
  { nick: 'NVIDIA', name: 'NVIDIA', provider: 'nvidia', motivo: 'navegador/CORS' },
  { nick: 'NVIDIA 2', name: 'NVIDIA', provider: 'nvidia', motivo: 'navegador/CORS' },
  { nick: 'Madame DeepSeek', name: 'Madame DeepSeek', provider: 'deepseek', motivo: 'saldo esgotado (billing)' },
];
const linhasFora = linhasForaFormacao(foraLog, { titulares: 2, vazias: 5 }).join('\n');
assert.match(linhasFora, /ChatGPT \/ OpenAI ×2 \(saldo esgotado \(billing\)\)/);
assert.match(linhasFora, /NVIDIA ×2 \(navegador\/CORS\)/);
assert.match(linhasFora, /Madame DeepSeek ×1 \(saldo esgotado \(billing\)\)/);
assert.match(linhasFora, /não sumiram|continuam configuradas/i);
assert.match(linhasFora, /caixa única/);
assert.match(linhasFora, /nada foi apagado/i);
assert.match(linhasFora, /Formação curta: 2 IA\(s\) ligada\(s\) para 7 posições, 5 vazia\(s\)/);
// Formação com duas chaves só: duas titulares, cinco vazias, aviso.
const duasChaves = filaBenchmarkSwarm([
  { nick: 'Madame Gemini', name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', grupo: 'gemini|a|h1' },
  { nick: 'Madame Gemini 2', name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', grupo: 'gemini|a|h2' },
], { teto: 13 });
assert.equal(duasChaves.inicio.length, 2);
assert.equal(duasChaves.formacao.vazias.length, 5);
assert.match(linhasForaFormacao([], { titulares: 2, vazias: 5 }).join('\n'), /caixa única/);
// Com todas as empresas: sete titulares, nenhuma vazia, sem aviso curto.
const todasEmpresas = filaBenchmarkSwarm([
  { nick: 'Madame OpenAI', name: 'ChatGPT / OpenAI', provider: 'chatgpt', model: 'gpt-6-luna', grupo: 'chatgpt|h1' },
  { nick: 'NVIDIA', name: 'NVIDIA', provider: 'nvidia', model: 'm', grupo: 'nvidia|h2' },
  { nick: 'Madame Gemini', name: 'Google Gemini', provider: 'gemini', model: 'gemini-4-hydrogen', grupo: 'gemini|h3' },
  { nick: 'Madame DeepSeek', name: 'Madame DeepSeek', provider: 'deepseek', model: 'deepseek-flash', grupo: 'deepseek|h4' },
  { nick: 'SambaNova', name: 'SambaNova', provider: 'sambanova', model: 'gpt-oss-120b', grupo: 'sambanova|h5' },
  { nick: 'Madame Groq', name: 'Groq', provider: 'groq', model: 'llama', grupo: 'groq|h6' },
  { nick: 'Madame OpenRouter', name: 'OpenRouter', provider: 'openrouter', model: 'free', grupo: 'openrouter|h7' },
], { teto: 13 });
assert.equal(todasEmpresas.inicio.length, 7);
assert.equal(todasEmpresas.formacao.vazias.length, 0);
assert.ok(!linhasForaFormacao([], { titulares: 7, vazias: 0 }).join('\n').includes('Formação curta'));
// Alta demanda com alternativa de outro modelo da mesma empresa:
// substituta pode ser o outro modelo, não repete o modelo em recuo
// (quem filtra o recuo é o chat; aqui a escolha aceita a alternativa).
const subOutroModelo = escolherSubstitutaBenchmark({
  reservas: [{ nick: 'Madame Gemini leve', provider: 'gemini', name: 'Google Gemini', model: 'gemini-lite', grupo: 'gemini|h9' }],
  jaChamaram: ['Madame Gemini'], nomeadas: [], tentaram: ['Madame Gemini'],
  empresasFora: new Set(), empresaFalhou: 'gemini',
});
assert.equal(subOutroModelo.nick, 'Madame Gemini leve');
// Chat anuncia os fora na confirmação e no log da sessão, toda vez.
assert.match(chat, /linhasForaFormacao/);
console.log('chat-rotacao-labs151 formacao-curta ok');

// Ticket #10 (labs150, 16:48 UTC): sensores diziam erros429=0,
// CORS=0, auth=0 e sem erro no log, com duas falhas de alta
// demanda no log. Diagnóstico conta igual ao log, sem zero falso.
import { sinaisDoLog } from '../assets/sensores-ticket.js';
import { classificarErro, coletarDiagnostico, diagHumano } from '../assets/diagnostico.js';
const logTicket10 = [
  { kind: 'sistema', text: 'chamada 1/2: Madame Gemini na posição guardião do enquadre está conectando e respondendo…' },
  { kind: 'sistema', text: 'Madame Gemini falhou: This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.' },
  { kind: 'sistema', text: 'chamada 2/2: Madame Gemini 2 na posição trabalhadora está conectando e respondendo…' },
  { kind: 'sistema', text: 'Madame Gemini 2 falhou: This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.' },
];
assert.equal(classificarErro(logTicket10), 'alta-demanda');
const sinais10 = sinaisDoLog(logTicket10.map(m => m.text).join('\n'));
assert.equal(sinais10.errosAltaDemanda, 2, 'alta demanda contada igual ao log');
assert.equal(sinais10.ultimoSinal, 'alta-demanda');
const diag10 = coletarDiagnostico({ versao: 'labs151', log: logTicket10, sessao: { chamadas: 2, planejadas: 2, teto: 13 } });
assert.equal(diag10.errosPorClasse['alta-demanda'], 2);
assert.ok(!diagHumano(diag10).includes('sem erro no log'), 'sem zero falso no diagnóstico');
// CORS/auth/saldo contados por mensagem, sem inflar por repetição.
const sinaisMistos = sinaisDoLog([
  'NVIDIA falhou: não respondeu do navegador (conexão ou bloqueio CORS) — fica fora desta sessão, sem mandar trocar a chave',
  'Madame OpenAI falhou: saldo esgotado (billing) — empresa fora da rotação nesta sessão, sem repetir. You have no credits remaining.',
  'Madame DeepSeek falhou: saldo esgotado (billing) — Insufficient Balance',
  'SambaNova falhou: chave recusada pela empresa — incorrect API key 401',
  'Gemini falhou: 429 rate limit, cota lotada',
].join('\n'));
assert.equal(sinaisMistos.errosCORS, 1);
assert.equal(sinaisMistos.errosBilling, 2);
assert.equal(sinaisMistos.errosAuth, 1);
assert.equal(sinaisMistos.erros429, 1);
assert.equal(classificarErro([{ kind: 'sistema', text: 'Madame OpenAI falhou: saldo esgotado (billing)' }]), 'billing');
console.log('chat-rotacao-labs151 ticket10-diag ok');
