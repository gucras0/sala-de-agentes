// labs149: pacote de campo 15/12 12:39 — bibliotecária e
// integradora Gemini cuspiram cápsula com prova literal que bate,
// declarando leitura em lista com hífen, mas o placar ficou 0/6.
// Causa: o leitor só aceitava "Leitura: item = LIDO" numa linha.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { criarFilaLeitura, atualizarFilaLeitura, placarLeitura, montarPacoteCapsulas, aplicarReforco, ordenarPorPlacar, formarSwarmArmy } from '../assets/swarm-army.js';
import { classeErroBloqueante, registrarBloqueio, madameBloqueada, rotuloErroBloqueio } from '../assets/chat.js';

const material = 'SWARM-SALA-149-01\nRecebido: Sala labs148 publicada. Botões mortos por cache misturado corrigidos, DeepSeek na formação.\nSete posições: guardião do enquadre, trabalhadora, revisora, adversária, bibliotecária, observador do processo, integradora.';
const itens = ['pacote da mula','ficha da posição','https://gucras0.github.io/sala-de-agentes/chat.html','https://github.com/gucras0/sala-de-agentes','https://raw.githubusercontent.com/gucras0/sala-de-agentes/main/assets/chat.js','https://raw.githubusercontent.com/gucras0/sala-de-agentes/main/chat.html'];
const leituraLista = ['Leitura: ','- pacote da mula = LIDO','- ficha da posição = LIDO','- https://gucras0.github.io/sala-de-agentes/chat.html = TRUNCADO','- https://github.com/gucras0/sala-de-agentes = NÃO LIDO','- https://raw.githubusercontent.com/gucras0/sala-de-agentes/main/assets/chat.js = NÃO LIDO','- https://raw.githubusercontent.com/gucras0/sala-de-agentes/main/chat.html = NÃO LIDO'].join('\n');
const capsulaBiblio = leituraLista + '\nPROVA-LEITURA: "Sala labs148 publicada. Botões mortos por cache misturado corrigidos"';
const capsulaIntegradora = leituraLista + '\nPROVA-LEITURA: "Sete posições: guardião do enquadre, trabalhadora, revisora, adversária, bibliotecária, observador do processo, integradora."';

let fila = criarFilaLeitura(itens);
fila = atualizarFilaLeitura(fila, capsulaBiblio, 'Madame Gemini', material);
fila = atualizarFilaLeitura(fila, capsulaIntegradora, 'Madame Gemini 3', material);
const porItem = Object.fromEntries(fila.map(x => [x.item, x.estado]));
assert.equal(porItem['pacote da mula'], 'LIDO', 'prova aprovada marca mula LIDO');
assert.equal(porItem['ficha da posição'], 'LIDO');
assert.equal(porItem['https://gucras0.github.io/sala-de-agentes/chat.html'], 'TRUNCADO', 'TRUNCADO aparece TRUNCADO, não NÃO LIDO');
assert.equal(porItem['https://raw.githubusercontent.com/gucras0/sala-de-agentes/main/assets/chat.js'], 'NÃO LIDO', 'raw não lido continua NÃO LIDO');
assert.equal(placarLeitura(fila).lidos, 2, 'placar sobe de 0/6 para 2/6: ' + placarLeitura(fila).texto);

// Prova que não bate não sobe placar, mesmo em lista com hífen.
let filaFraca = atualizarFilaLeitura(criarFilaLeitura(itens), leituraLista + '\nPROVA-LEITURA: "trecho inventado que nao esta no material mandado"', 'Madame X', material);
assert.equal(placarLeitura(filaFraca).lidos, 0, 'prova fraca não marca LIDO');

// Cinco faltantes com motivo por posição + próximo pacote sem repetir.
const posicoes = [
  { nome:'guardião do enquadre', estado:'faltante', mudou:'saldo esgotado (billing) na OpenAI; sem substituta viva dentro do teto' },
  { nome:'trabalhadora', estado:'faltante', mudou:'saldo esgotado (billing) na DeepSeek; sem substituta viva dentro do teto' },
  { nome:'revisora', estado:'faltante', mudou:'navegador/CORS na NVIDIA; sem substituta viva dentro do teto' },
  { nome:'adversária', estado:'faltante', mudou:'erro da chamada; sem substituta viva dentro do teto' },
  { nome:'bibliotecária', estado:'respondeu', mudou:'cápsula completa' },
  { nome:'observador do processo', estado:'faltante', mudou:'alta demanda na Gemini 2; sem substituta viva dentro do teto' },
  { nome:'integradora', estado:'respondeu', mudou:'cápsula completa' },
];
const pacote = montarPacoteCapsulas([
  { posicao:'bibliotecária', agente:'Madame Gemini', texto:'BLOCO-CÁPSULA biblio' },
  { posicao:'integradora', agente:'Madame Gemini 3', texto:'BLOCO-CÁPSULA integradora' },
], posicoes, fila);
assert.match(pacote, /guardião do enquadre — faltante: saldo esgotado \(billing\)/);
assert.match(pacote, /observador do processo — faltante: alta demanda/);
assert.match(pacote, /Próximo pacote/);
const proximo = pacote.split('Próximo pacote')[1] || '';
assert.ok(proximo.indexOf('guardião do enquadre') > -1 && proximo.indexOf('guardião do enquadre') < proximo.indexOf('bibliotecária') || !proximo.includes('bibliotecária —'), 'faltantes primeiro, sem repetir respondida');
assert.match(proximo, /não repetir|sem repetir/i);
assert.match(pacote, /leitura: 2\/6/);

// Saldo = billing, empresa fora sem repetir; CORS fora; rótulos honestos.
assert.equal(classeErroBloqueante('insufficient balance', 402), 'billing');
assert.equal(rotuloErroBloqueio('billing'), 'saldo esgotado (billing)');
assert.equal(rotuloErroBloqueio('rede-cors'), 'navegador/CORS');
assert.equal(rotuloErroBloqueio('alta-demanda'), 'alta demanda');
const bloqueios = new Map();
registrarBloqueio(bloqueios, { provider:'deepseek', key:'k1' }, 'insufficient balance', 402);
assert.equal(madameBloqueada(bloqueios, { provider:'deepseek', key:'k2' }), 'billing', 'DeepSeek sem saldo sai da rotação na sessão');
registrarBloqueio(bloqueios, { provider:'nvidia', key:'k3' }, 'Failed to fetch', null);
assert.equal(madameBloqueada(bloqueios, { provider:'nvidia', key:'k4' }), 'rede-cors');

// Reforço: Gemini sobe, saldo/CORS descem, próxima formação reordena.
let placar = {};
placar = aplicarReforco(placar, 'gemini', 'capsulaCompleta');
placar = aplicarReforco(placar, 'gemini', 'provaAprovada');
placar = aplicarReforco(placar, 'chatgpt', 'erro');
placar = aplicarReforco(placar, 'deepseek', 'erro');
placar = aplicarReforco(placar, 'nvidia', 'erro');
assert.ok(placar.gemini > 0 && placar.chatgpt < 0 && placar.deepseek < 0 && placar.nvidia < 0);
const ordem = ordenarPorPlacar([{provider:'chatgpt'},{provider:'nvidia'},{provider:'gemini'},{provider:'deepseek'}], placar);
assert.equal(ordem[0].provider, 'gemini', 'Gemini que respondeu entra primeiro');
const agentes = ['chatgpt','nvidia','gemini','deepseek','groq','mistral','sambanova'].map((p,i)=>({provider:p,nick:'Madame '+p,name:p,grupo:'g'+i}));
const formacao = formarSwarmArmy(agentes, { teto:13, placarReforco:placar });
assert.equal(formacao.formacao[0].agente.provider, 'gemini', 'formação reordena pelo placar guardado');

// Fiação no chat: placar guardado no aparelho, sem apagar guardado.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /sala-placar-reforco/, 'placar de reforço guardado no aparelho');
assert.match(chat, /aplicarReforco/, 'chat aplica reforço de verdade');
assert.match(chat, /placarReforco/, 'formação usa o placar');
assert.doesNotMatch(chat, /localStorage\.clear\(\)/, 'nunca limpa guardado');
console.log('chat-placar-leitura-labs149 ok');

// Campo 12:42: só bibliotecária, prova longa aprovada, placar 0/6
// de novo; e invenção de canal IRC #sala não vira fato.
import { avaliarFalaSwarm, recompensaPlacar } from '../assets/swarm-army.js';
let fila1 = atualizarFilaLeitura(criarFilaLeitura(itens),
  'Leitura: pacote da mula = LIDO\nPROVA-LEITURA: "Sala labs148 publicada. Botões mortos por cache misturado corrigidos, DeepSeek na formação"',
  'Madame Gemini', material);
assert.equal(placarLeitura(fila1).lidos, 1, '1 cápsula com prova aprovada sobe placar da mula: ' + placarLeitura(fila1).texto);
const capsulaInventada = ['BLOCO-CÁPSULA','ID: SWARM-BIBLIOTECARIA-02','Posição: bibliotecária','Recebido: pacote.','Mudou: leitura declarada.','Passa: corrigir placar.','Postura: concordo com acréscimo.','Informação nova: o canal IRC #sala já está no ar com as madames conversando.','Fato: canal IRC #sala funcionando.','Relato: campo.','Hipótese: causa.','Invenção: nenhuma.','Natureza: fato × relato × hipótese × invenção.','Sete níveis: fato; mecanismo; causa; consequência; alternativa; risco/limite; decisão/próxima prova.','Patch/teste: sem patch.','Leitura: pacote da mula = LIDO','PROVA-LEITURA: "Sala labs148 publicada. Botões mortos por cache misturado corrigidos"','NÃO LIDO: resto da fila.','Risco: invenção virar fato.','Próxima prova: campo frio.','DECISAO-GUSTAVO:','pagina'].join('\n');
const avalInv = avaliarFalaSwarm(capsulaInventada, [], { material });
assert.equal(avalInv.cumpre, false, 'cápsula completa com invenção detectável não cumpre');
assert.match(avalInv.motivo, /invencao|invenção/i);
assert.ok(recompensaPlacar('invencao') < 0, 'invenção penaliza no reforço');
console.log('campo-1242 uma-capsula/invencao labs149 ok');
