import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { chatPrompt, decisaoAposConclusao, disparadorPrompt, parseConclusion, proximoDisparador, sequenciaDisparadores, collectAgents, cortarComAviso } from '../assets/chat.js';

// Decisão do Gustavo (11/12/2026 03:44): conclusão de uma madame
// vira pergunta disparadora pra quem ainda não falou na rodada;
// não cala as outras. Campo: Gemini concluiu e a GLM nunca falou.
assert.equal(decisaoAposConclusao({conclusao:'decisao do gustavo',restantes:1,chamadas:1,teto:6}),'disparar');
assert.equal(decisaoAposConclusao({conclusao:'medir no aparelho',restantes:2,chamadas:1,teto:6}),'disparar');
// Todas já falaram na rodada: encerra.
assert.equal(decisaoAposConclusao({conclusao:'decisao do gustavo',restantes:0,chamadas:2,teto:6}),'parar');
// Teto no limite: freio manda, não dispara chamada nova.
assert.equal(decisaoAposConclusao({conclusao:'decisao do gustavo',restantes:1,chamadas:6,teto:6}),'parar');
// Resolvido dispara as outras (decisão Gustavo 11/12 04:42; campo
// labs102: 8 logadas, 1 chamada, resolvido calou as outras 7).
assert.equal(decisaoAposConclusao({conclusao:'resolvido',restantes:7,chamadas:1,teto:6}),'disparar');
assert.equal(decisaoAposConclusao({conclusao:'resolvido',restantes:0,chamadas:3,teto:6}),'parar');
assert.equal(decisaoAposConclusao({conclusao:'resolvido',restantes:2,chamadas:6,teto:6}),'parar');
assert.equal(decisaoAposConclusao({conclusao:null,restantes:1,chamadas:1,teto:6}),'seguir');
assert.equal(decisaoAposConclusao({conclusao:'nao resolvido',restantes:1,chamadas:1,teto:6}),'seguir');

// Texto do disparador: palavras do Gustavo, contribuição nova,
// divergência/confirmação com prova, anti-eco dito.
const d=disparadorPrompt({conclusao:'decisao do gustavo',de:'Madame Gemini',para:'Madame GLM'});
assert.ok(d.includes('pergunta disparadora'));
assert.ok(d.includes('Madame Gemini')&&d.includes('Madame GLM'));
assert.ok(d.includes('"decisao do gustavo"'));
assert.ok(d.includes('O que mais você pode dizer e contribuir pro assunto, pra conversa?'));
assert.ok(d.includes('anti-eco'));

// Prompt da próxima madame carrega o disparador; sem disparador, não.
const log=[{author:'Madame Gemini',text:'auditoria feita\nCONCLUSAO: decisao do gustavo'}];
const com=chatPrompt(log,'Madame GLM','','','', {conclusao:'decisao do gustavo',de:'Madame Gemini',para:'Madame GLM'});
assert.ok(com.includes('Pergunta disparadora pra você, Madame GLM'));
assert.equal(parseConclusion(log[0].text),'decisao do gustavo');
const sem=chatPrompt(log,'Madame GLM','','','');
assert.ok(!sem.includes('Pergunta disparadora pra você'));

// Toda fala dispara (Gustavo 05:20): sequência Gemini->2->3 com
// disparador em cada passagem, mesmo sem conclusão nenhuma.
const tres=collectAgents([
 {provider:'gemini',nick:'Madame Gemini',key:'chave-inventada-g'},
 {provider:'gemini',nick:'Madame Gemini 2',key:'chave-inventada-g'},
 {provider:'gemini',nick:'Madame Gemini 3',key:'chave-inventada-g'}]);
assert.deepEqual(sequenciaDisparadores(tres,1,6),[
 {de:'Madame Gemini',para:'Madame Gemini 2'},
 {de:'Madame Gemini 2',para:'Madame Gemini 3'}]);
assert.deepEqual(sequenciaDisparadores(tres,2,6).length,5);
assert.deepEqual(sequenciaDisparadores(tres,2,2),[
 {de:'Madame Gemini',para:'Madame Gemini 2'}]);
assert.equal(proximoDisparador({de:'Madame Gemini',proxima:tres[1],chamadas:6,teto:6}),null);
assert.equal(proximoDisparador({de:'Madame Gemini',proxima:null,chamadas:1,teto:6}),null);
const d2=disparadorPrompt({de:'Madame Gemini',para:'Madame Gemini 2',fala:'resposta qualquer'});
for(const t of ['a fala anterior de Madame Gemini é a sua pergunta disparadora','não é consenso','discorde com motivo','construa em cima','anti-eco'])assert.ok(d2.includes(t),t);
const com2=chatPrompt([{author:'Madame Gemini',text:'resposta qualquer'}],'Madame Gemini 2','','','',{de:'Madame Gemini',para:'Madame Gemini 2'});
assert.ok(com2.includes('Pergunta disparadora pra você, Madame Gemini 2'));

// Laço: disparador a cada fala no log, humano dispara, conclusão
// não encerra nem declara consenso; parada só freios planejados.
const src=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(src.includes('a resposta útil de ${k.nick||k.name} na posição ${posicao.nome} vira pergunta disparadora pra ${disparador.para}'));
assert.ok(src.includes('sua fala vira pergunta disparadora pra ${k.nick||k.name}'));
assert.ok(src.includes("sessao.parada='teto de chamadas atingido (sem consenso)'"));
assert.ok(src.includes('não cumprida por')&&src.includes('avaliarFalaSwarm')); // eco chama substituta, não encerra
assert.ok(src.includes("sessao.parada='parado pelo Gustavo (Parar tudo, sem consenso)'"));
assert.ok(src.includes('chamadas planejadas acabaram (rodadas completas, sem consenso)'));
assert.ok(!src.includes('todas falaram e contribuíram, cadeia para'));
assert.ok(!src.includes("sessao.parada='conclusão: '"));
assert.equal(cortarComAviso('curto',4000),'curto');
const cortado=cortarComAviso('x'.repeat(5000),4000);
assert.ok(cortado.includes('TEXTO CORTADO AQUI')&&cortado.length<4200);
assert.ok(chatPrompt([],'Madame Gemini','','','y'.repeat(9000)).includes('TEXTO CORTADO AQUI'));
console.log('chat-disparador-conclusao OK');
