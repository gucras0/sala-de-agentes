// labs148: print do Gustavo 15/12 12:09 — tela vazia, contador
// "conferindo" e nenhum botão funcionando. Causa: cache misturando
// versões (HTML/chat.js de uma, fichinhas de outra sem os exports
// textoPausaUltimaHora/quandoLiberaJanela/textoPausaMeioConversa)
// matava o módulo inteiro antes de ligar qualquer botão.
// Correção: exports restaurados, SW sem ignoreSearch em ?v=,
// boot-botoes.js clássico ligando botões antes dos módulos e
// boot resiliente por etapa. DeepSeek visível na formação/fila.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as fichinhas from '../assets/fichinhas.js';
import { PROVIDERS, detectProvider } from '../assets/escola.js';
import { PRIORIDADE_FORMACAO, formarSwarmArmy, filaBenchmarkSwarm } from '../assets/swarm-army.js';

// Exports que o chat.js da versão anterior importa: sem eles o
// módulo morre no import e nenhum botão liga.
for (const nome of ['textoPausaUltimaHora','quandoLiberaJanela','textoPausaMeioConversa'])
  assert.equal(typeof fichinhas[nome], 'function', nome);
assert.equal(fichinhas.quandoLiberaJanela(), 0, 'sem limite por hora: libera já');
assert.match(fichinhas.textoPausaUltimaHora(), /Sem pausa por hora/);

const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const boot = readFileSync(new URL('../assets/boot-botoes.js', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');

// Boot clássico antes dos módulos, ligando os botões da tela vazia.
const V=/CHAT_VERSION='([^']+)'/.exec(chat)[1];assert.ok(html.indexOf('assets/boot-botoes.js?v='+V) > -1, 'boot-botoes no html');
assert.ok(html.indexOf('assets/boot-botoes.js') < html.indexOf('assets/chat.js'), 'boot antes do módulo');
for (const id of ['vazio-chaves','vazio-assunto','vazio-demo','vazio-tutorial','vazio-local','tela-cheia-fixo','copy-log-fixo'])
  assert.ok(boot.includes("'"+id+"'"), 'boot liga '+id);
assert.match(boot, /__salaBootOk/, 'vigia do boot');
assert.match(boot, /Recarregar a Sala/, 'erro honesto com recarregar');
assert.doesNotMatch(boot, /localStorage\.(clear|removeItem)/, 'boot nunca apaga guardado/chaves');

// SW não serve módulo de outra versão para asset com ?v=.
assert.match(sw, /temVersao\?undefined:await caches\.match\(e\.request,\{ignoreSearch:true\}\)/);
assert.match(sw, /boot-botoes\.js\?v=\$\{VERSION\}/, 'boot no precache');
assert.match(sw, /fichinhas\.js\?v=\$\{VERSION\}/, 'fichinhas no precache');

// Boot do chat.js por etapa isolada + sinal de boot completo.
assert.match(chat, /for\(const etapa of \[\(\)=>render\(\),\(\)=>atualizarContador\(\)/);
assert.match(chat, /window\.__salaBootOk=true/);

// Madame DeepSeek visível: prioridade, formação, fila, caixa única, campo.
assert.deepEqual(PRIORIDADE_FORMACAO, ['chatgpt','nvidia','gemini','deepseek']);
assert.equal(PROVIDERS.deepseek.name, 'Madame DeepSeek');
assert.equal(PROVIDERS.deepseek.endpoint, 'https://api.deepseek.com/chat/completions');
assert.equal(PROVIDERS.deepseek.tiers.mid, 'deepseek-flash');
assert.equal(detectProvider('sk-'+'a'.repeat(32)), 'deepseek', 'caixa única reconhece DeepSeek');
assert.equal(detectProvider('deepseek:sk-qualquer'), 'deepseek', 'prefixo deepseek: na caixa única');
const agentes = [
  { provider:'groq', nick:'Madame Groq', name:'Groq', model:'llama', grupo:'g1' },
  { provider:'deepseek', nick:'Madame DeepSeek', name:'Madame DeepSeek', model:'deepseek-flash', grupo:'g2', cartao:true },
  { provider:'gemini', nick:'Madame Gemini', name:'Google Gemini', model:'gemini', grupo:'g3' },
];
const formacao = formarSwarmArmy(agentes, { teto:13, rodadas:1 });
const nomes = formacao.formacao.map(x=>x.agente?.nick).filter(Boolean);
assert.ok(nomes.includes('Madame DeepSeek'), 'DeepSeek na formação: '+nomes.join(','));
assert.ok(nomes.indexOf('Madame DeepSeek') < nomes.indexOf('Madame Groq'), 'DeepSeek antes das outras');
const bench = filaBenchmarkSwarm(agentes, { teto:13 });
assert.ok([...bench.inicio.map(x=>x.agente.nick), ...bench.fila.map(x=>x.agente.nick)].includes('Madame DeepSeek'), 'DeepSeek na fila benchmark');
assert.match(html, /OpenAI, NVIDIA, Google e DeepSeek primeiro/);
assert.match(html, /Madame DeepSeek: modelo <code>deepseek-flash<\/code>[\s\S]*?402/);
console.log('chat-boot-botoes-deepseek-labs148 ok');

// Prova de leitura: declaração LIDO sozinha não vale.
import { provaLeitura, avaliarFalaSwarm as avaliar2, atualizarFilaLeitura, criarFilaLeitura, validarPatchSwarm } from '../assets/swarm-army.js';
const material = 'Tarefa: corrigir os botões da Sala. Trecho exato do pacote mandado para todas lerem juntas.';
assert.equal(provaLeitura('PROVA-LEITURA: "corrigir os botões da Sala. Trecho exato"', material).ok, true, 'trecho certo passa');
assert.equal(provaLeitura('PROVA-LEITURA: "eu li tudo e entendi tudo"', material).ok, false, 'leitura inventada barrada');
assert.equal(provaLeitura('li tudo, confia', material).ok, false, 'sem prova não vale');
const capsulaProva = ['BLOCO-CÁPSULA','ID: SWARM-REVISORA-01','Posição: revisora','Recebido: pacote.','Mudou: formação visível.','Passa: A1 atacar teto.','Postura: parcial com motivo.','Informação nova: teto antigo cortava posição sem gastar bem.','Fato: log.','Relato: campo.','Hipótese: causa.','Invenção: ganho inventado fora.','Natureza: fato × relato × hipótese × invenção.','Sete níveis: fato; mecanismo; causa; consequência; alternativa; risco/limite; decisão/próxima prova.','Patch/teste: sem patch; prova no campo.','NÃO LIDO: Android não lido.','Risco: auth fecha rodada.','Risco ou contraexemplo: auth fecha rodada.','Passa para a próxima posição: atacar teto.','Próxima prova: campo frio.','CONCLUSAO: medir no aparelho','DECISAO-GUSTAVO:','pagina'].join('\n');
assert.equal(avaliar2(capsulaProva, [], { material }).cumpre, false, 'cápsula sem prova de leitura não cumpre');
assert.equal(avaliar2(capsulaProva.replace('DECISAO-GUSTAVO:','PROVA-LEITURA: "Trecho exato do pacote mandado para todas"\nDECISAO-GUSTAVO:'), [], { material }).cumpre, true, 'com prova que bate cumpre');
assert.equal(avaliar2('Sim.', [], { material }).cumpre, false, 'monossílabo chama substituta');
let fila = criarFilaLeitura(['pacote da mula']);
fila = atualizarFilaLeitura(fila, 'Leitura: pacote da mula = LIDO', 'Madame X', material);
assert.equal(fila[0].estado, 'NÃO LIDO', 'LIDO sem prova vira NÃO LIDO na fila');
fila = atualizarFilaLeitura(fila, 'Leitura: pacote da mula = LIDO\nPROVA-LEITURA: "Trecho exato do pacote mandado para todas"', 'Madame Y', material);
assert.equal(fila[0].estado, 'LIDO', 'LIDO com prova que bate fecha');
const patchInventado = 'PATCH-SWARM\nCaminho: assets/chat.js\nAntes literal:\n```js\ncodigo que nao existe no arquivo\n```\nDepois completo:\n```js\nnovo\n```\nTeste vermelho→verde: node teste\nRisco: baixo\nNão lido: campo';
assert.equal(validarPatchSwarm(patchInventado, { arquivoAtual: 'conteudo real do arquivo' }).ok, false, 'antes inventado = patch recusado');
console.log('prova-leitura labs148 ok');

// Log de campo labs147 15:22: 13 chamadas queimadas só na posição 1,
// SambaNova 7x chave recusada, NVIDIA 4x CORS, OpenAI sem créditos.
import { registrarBloqueio, madameBloqueada, classeErroBloqueante } from '../assets/chat.js';
import { detectProvider as detect2 } from '../assets/escola.js';
assert.equal(detect2('123e4567-e89b-12d3-a456-426614174000'), null, 'UUID ambígua não vira SambaNova no chute');
assert.equal(detect2('sambanova:123e4567-e89b-12d3-a456-426614174000'), 'sambanova', 'prefixo liga o agente SambaNova');
assert.equal(classeErroBloqueante('insufficient credits', 402), 'billing', 'OpenAI sem créditos é billing');
const bloqueios = new Map();
registrarBloqueio(bloqueios, { provider:'sambanova', key:'chave-1' }, 'Incorrect API key', 401);
assert.equal(madameBloqueada(bloqueios, { provider:'sambanova', key:'chave-2' }), 'auth', 'freio corta a empresa, não queima 7 iguais');
assert.equal(madameBloqueada(bloqueios, { provider:'deepseek', key:'chave-3' }), null, 'outra empresa segue livre');
registrarBloqueio(bloqueios, { provider:'nvidia', key:'nvapi-x' }, 'Failed to fetch', null);
assert.equal(madameBloqueada(bloqueios, { provider:'nvidia', key:'nvapi-y' }), 'rede-cors', 'CORS corta NVIDIA na sessão');
const chatSrc = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chatSrc, /tarefas\.push\(\{k:sub,posicao,rodada,substituta:true\}\)/, 'substituta no fim da fila: sete titulares primeiro');
assert.doesNotMatch(chatSrc, /tarefas\.unshift\(\{k:sub/, 'substituta não fura a fila queimando o teto numa posição');
console.log('freio-empresa/fila-justa labs148 ok');

// Campo Gemini: prova genérica "Assunto: Responda o pacote" não prova.
import { recompensaPlacar, ordenarPorPlacar, resumoReforco } from '../assets/swarm-army.js';
assert.equal(provaLeitura('PROVA-LEITURA: "Assunto: Responda o pacote"', 'Assunto: Responda o pacote da mula com trechos exatos').ok, false, 'prova genérica reprovada');
assert.equal(recompensaPlacar('capsulaCompleta') + recompensaPlacar('provaFraca'), 0, 'cápsula com prova fraca: ponto parcial, perde leitura');
const ordem = ordenarPorPlacar([{provider:'sambanova'},{provider:'deepseek'},{provider:'gemini'}], { sambanova:-4, deepseek:2, gemini:0 });
assert.deepEqual(ordem.map(a=>a.provider), ['deepseek','gemini','sambanova'], 'próxima formação reordena pelo placar');
assert.match(resumoReforco({ deepseek: 2 }), /NÃO MEDIDAS/);
console.log('prova-forte/reforco labs148 ok');
