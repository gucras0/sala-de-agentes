import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { classeErroBloqueante, impressaoChave, chaveBloqueioMadame, madameBloqueada, registrarBloqueio } from '../assets/chat.js';

// Campo labs80 (11/12/2026): humano entrou 2x, Gemini respondeu,
// disparador chamou as outras e cada entrada repetia o loop de 6
// chamadas — chave incorreta/inválida e NVIDIA/CORS errando de
// novo até o teto. Regra: auth/CORS fora da sessão até trocar a
// chave; temporário não bloqueia. Fragmentos reais não entram aqui.

// Classificação: só auth e navegador/CORS bloqueiam.
assert.equal(classeErroBloqueante('Incorrect API key provided: [chave apagada].'),'auth');
assert.equal(classeErroBloqueante('Invalid API Key'),'auth');
assert.equal(classeErroBloqueante('API key not valid. Please pass a valid API key.'),'auth');
assert.equal(classeErroBloqueante('NVIDIA não respondeu do navegador (conexão ou bloqueio CORS)'),'rede-cors');
assert.equal(classeErroBloqueante('Failed to fetch'),'rede-cors');
// Temporário segue chamável: high demand, 429, 5xx, timeout.
assert.equal(classeErroBloqueante('This model is currently experiencing high demand. Please try again later.'),null);
assert.equal(classeErroBloqueante('HTTP 429 rate limit'),null);
assert.equal(classeErroBloqueante('HTTP 503 server error'),null);
assert.equal(classeErroBloqueante('timeout'),null);
assert.equal(classeErroBloqueante(''),null);

// Impressão: mesma chave = mesma impressão; trocada = outra; a
// chave em si não aparece na impressão nem na chave do bloqueio.
const k1={provider:'openai',nick:'Madame OpenAI',key:'chave-inventada-um'};
const k1b={provider:'openai',nick:'Outra',key:'chave-inventada-um'};
const k2={provider:'openai',nick:'Madame OpenAI',key:'chave-inventada-dois'};
assert.equal(impressaoChave(k1.key),impressaoChave(k1b.key));
assert.notEqual(impressaoChave(k1.key),impressaoChave(k2.key));
assert.ok(!chaveBloqueioMadame(k1).includes(k1.key));

// Registrar e consultar: bloqueada com a mesma chave, livre com
// chave trocada, livre se provedor/endereço forem outros.
const bloqueios=new Map();
assert.equal(madameBloqueada(bloqueios,k1),null);
assert.equal(registrarBloqueio(bloqueios,k1,'Incorrect API key provided'),'auth');
assert.equal(madameBloqueada(bloqueios,k1),'auth');
assert.equal(madameBloqueada(bloqueios,k1b),'auth');
assert.equal(madameBloqueada(bloqueios,k2),'auth','labs148: freio por empresa corta as outras chaves iguais na sessão');
assert.equal(madameBloqueada(bloqueios,{...k1,provider:'mistral'}),null);

// Repetidas com mesma chave/endereço caem juntas (GLM/NVIDIA/NVIDIA 2).
const glm={provider:'nvidia',nick:'Madame GLM',key:'chave-inventada-nv'};
const nv2={provider:'nvidia',nick:'NVIDIA 2',key:'chave-inventada-nv'};
assert.equal(registrarBloqueio(bloqueios,glm,'NVIDIA não respondeu do navegador (conexão ou bloqueio CORS)'),'rede-cors');
assert.equal(madameBloqueada(bloqueios,nv2),'rede-cors');
// Temporário não registra bloqueio.
const gem={provider:'gemini',nick:'Madame Gemini',key:'chave-inventada-g'};
assert.equal(registrarBloqueio(bloqueios,gem,'high demand, try again later'),null);
assert.equal(madameBloqueada(bloqueios,gem),null);

// Laço: filtra antes de confirmar, pula sem gastar chamada,
// registra no catch, apagar chaves limpa; nada guardado.
const src=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(src.includes('const bloqueiosSessao=new Map();'));
assert.ok(src.includes('fora desta rodada, sem gastar chamada'));
assert.ok(src.includes('pulada sem gastar chamada'));
assert.ok(src.includes('registrarBloqueio(bloqueiosSessao,k,e.message,e.status)'));
assert.ok(src.includes('bloqueiosSessao.clear()'));
assert.ok(src.includes('fica fora das próximas chamadas desta sessão até trocar a chave'));
assert.ok(!src.includes("localStorage.setItem('sala-bloqueios"));
console.log('chat-bloqueio-erro-sessao OK');
