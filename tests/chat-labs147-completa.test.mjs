// labs148 completa: sem limite 20/hora, até 2 min digitando com
// relógio, scroll direto sem prender, interface perto do polegar
// e BLOCO-CÁPSULA obrigatório por posição.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TIMEOUT_MS } from '../assets/escola.js';
import { ESPERA_IA_MS, textoRelogioDigitando, pertoDoFimChat, exportLogMarkdown } from '../assets/chat.js';
import { avaliarFalaSwarm, extrairCapsulaSwarm, montarPacoteCapsulas, fichaPosicaoSwarm, criarFilaLeitura, atualizarFilaLeitura, placarLeitura, formarSwarmArmy, filaBenchmarkSwarm, PRIORIDADE_FORMACAO } from '../assets/swarm-army.js';
assert.equal(TIMEOUT_MS, 120000);
assert.equal(ESPERA_IA_MS, 120000);
assert.match(textoRelogioDigitando('Madame Gemini · revisora', 7000), /digitando… 0:07 de até 2:00 · Parar tudo cancela; depois disso a substituta entra/);
assert.equal(pertoDoFimChat({ scrollTop: 900, clientHeight: 100, scrollHeight: 1000 }), true);
assert.equal(pertoDoFimChat({ scrollTop: 0, clientHeight: 100, scrollHeight: 1000 }), false, 'rolou pra cima: não prende');
const capsula = ['BLOCO-CÁPSULA','ID: SWARM-REVISORA-01','Posição: revisora','Recebido: pacote.','Mudou: formação visível.','Passa: A1 atacar teto.','Postura: parcial com motivo.','Informação nova: teto antigo cortava posição sem gastar bem.','Fato: log.','Relato: campo.','Hipótese: causa.','Invenção: ganho inventado fora.','Natureza: fato × relato × hipótese × invenção.','Sete níveis: fato; mecanismo; causa; consequência; alternativa; risco/limite; decisão/próxima prova.','Patch/teste: sem patch; prova no campo.','NÃO LIDO: LIDO/TRUNCADO/NÃO LIDO por link; Android não lido.','Risco: auth fecha rodada.','Risco ou contraexemplo: auth fecha rodada.','Passa para a próxima posição: atacar teto.','Próxima prova: campo frio.','CONCLUSAO: medir no aparelho','DECISAO-GUSTAVO:','pagina'].join('\n');
assert.equal(avaliarFalaSwarm(capsula, []).cumpre, true);
assert.equal(avaliarFalaSwarm(capsula.replace('BLOCO-CÁPSULA\n',''), []).cumpre, false, 'sem cápsula não cumpre');
assert.equal(avaliarFalaSwarm(capsula.replace('DECISAO-GUSTAVO:','DECISAO-GUSTAVO: eu decidi'), []).cumpre, false, 'IA não preenche a cadeira');
assert.ok(extrairCapsulaSwarm(capsula).endsWith('pagina'));
assert.match(fichaPosicaoSwarm('revisora'), /BLOCO-CÁPSULA[\s\S]*DECISAO-GUSTAVO:\npagina/);
const pacote = montarPacoteCapsulas([{ posicao: 'revisora', agente: 'Madame Gemini', texto: capsula }], [{ nome: 'revisora' }, { nome: 'adversária' }]);
assert.match(pacote, /PACOTE SWARM PARA A MUSE/);
assert.match(pacote, /Posições sem cápsula completa: adversária/);
const log = exportLogMarkdown([], '', { versao: 'labs148', posicoes: [{ nome: 'revisora', agente: 'Madame Gemini', estado: 'respondeu' }], pacotesCapsula: [{ posicao: 'revisora', agente: 'Madame Gemini', texto: capsula }] });
assert.match(log, /Pacotes Swarm para a Muse \(cápsulas por posição\)/);
assert.match(log, /BLOCO-CÁPSULA/);
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const id of ['relogio-digitando','copy-log-conversa','copy-pacote','parar-fixo','copy-pacote-fixo','contador-conversa','keys','assunto']) assert.ok(html.includes('id="'+id+'"'), id);
assert.ok(html.indexOf('id="contador-conversa"') < html.indexOf('id="chatlog"'), 'contador ao lado/acima da conversa');
assert.ok(html.indexOf('id="copy-pacote"') > html.indexOf('id="chatlog"'), 'copiar pacote perto da conversa');
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /seguirConversa=true; \$\('sec-canal'\)\?\.scrollIntoView/);
assert.match(chat, /if\(seguirConversa\)box\.scrollTop=1e9/);
assert.match(chat, /relogio-digitando/);
assert.doesNotMatch(chat, /timeout visível de 60s|textoPausaUltimaHora|CAP_JANELA/);
// Fila NÃO LIDO compartilhada: próxima pega o não lido da anterior.
let fila = criarFilaLeitura(['pacote da mula', 'chat.js', 'chat.html']);
fila = atualizarFilaLeitura(fila, 'Leitura: pacote da mula = LIDO\nLeitura: chat.js = TRUNCADO\nLeitura: chat.html = NÃO LIDO', 'Madame Gemini');
assert.equal(placarLeitura(fila).fechada, false);
assert.match(placarLeitura(fila).texto, /faltam ler: chat\.js \(TRUNCADO\) · chat\.html \(NÃO LIDO\)/);
assert.match(fichaPosicaoSwarm('adversaria', { filaLeitura: fila }), /Fila NÃO LIDO compartilhada[\s\S]*chat\.html = NÃO LIDO/);
fila = atualizarFilaLeitura(fila, 'Leitura: chat.js = LIDO\nLeitura: chat.html = IMPOSSÍVEL', 'SambaNova');
assert.equal(placarLeitura(fila).fechada, false, 'impossível sem motivo não fecha');
fila = atualizarFilaLeitura(fila, 'Leitura: chat.html = IMPOSSÍVEL sem navegador nesta API', 'SambaNova');
assert.equal(placarLeitura(fila).fechada, true);
assert.match(montarPacoteCapsulas([], [], fila), /Placar de leitura[\s\S]*fila de leitura fechada/);
// OpenAI, NVIDIA e Google primeiro; outras depois, sem apagar.
assert.deepEqual(PRIORIDADE_FORMACAO, ['chatgpt', 'nvidia', 'gemini', 'deepseek']);
const agentes = [
  { nick: 'SambaNova', provider: 'sambanova', name: 'SambaNova', model: 'gpt-oss-120b', grupo: 's|1' },
  { nick: 'Madame Gemini', provider: 'gemini', name: 'Google Gemini', model: 'gemini-3.5-flash-lite', grupo: 'g|1' },
  { nick: 'Groq', provider: 'groq', name: 'Groq', model: 'llama', grupo: 'q|1' },
  { nick: 'NVIDIA 1', provider: 'nvidia', name: 'NVIDIA', model: 'nvidia/nemotron-3.5-super-vl-120b-a12b', grupo: 'n|1' },
  { nick: 'OpenAI 1', provider: 'chatgpt', name: 'ChatGPT / OpenAI', model: 'gpt-4.1-mini', grupo: 'o|1' },
];
const benchP = filaBenchmarkSwarm(agentes, { teto: 13 });
assert.deepEqual(benchP.inicio.slice(0, 3).map(x => x.agente.provider), ['chatgpt', 'nvidia', 'gemini']);
assert.deepEqual(benchP.inicio.slice(3).map(x => x.agente.provider).sort(), ['groq', 'sambanova'], 'outras depois, sem apagar');
assert.match(html, /⭐ OpenAI, NVIDIA, Google e DeepSeek primeiro/);
console.log('chat-labs148-completa ok');
