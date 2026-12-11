import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { chatPrompt, decisaoAposConclusao, disparadorPrompt, parseConclusion } from '../assets/chat.js';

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
// labs80: 8 logadas, 1 chamada, resolvido calou as outras 7).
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

// Laço: disparador registrado no log, teto/anti-eco/Parar intactos,
// conclusão só encerra quando todas da rodada falaram.
const src=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(src.includes("say('sistema',`disparador:"));
assert.ok(src.includes('todas as madames da rodada falaram e contribuíram'));
assert.ok(src.includes('ainda não há consenso'));
assert.ok(src.includes('sem consenso: nem todas falaram'));
assert.ok(!src.includes("sessao.parada='conclusão resolvido'"));
assert.ok(src.includes('todas as madames da rodada já falaram'));
assert.ok(src.includes("sessao.parada='anti-eco: repetiu o anterior'"));
assert.ok(src.includes("sessao.parada='teto de chamadas atingido'"));
assert.ok(src.includes("sessao.parada='parado pelo Gustavo (Parar tudo)'"));
assert.ok(!src.includes("conclusão: '+concl+' — cadeia para aqui, não gasta mais fichinha'"));
console.log('chat-disparador-conclusao OK');
