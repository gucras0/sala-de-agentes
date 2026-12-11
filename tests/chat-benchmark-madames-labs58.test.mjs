import assert from 'node:assert';import {readFileSync} from 'node:fs';
import {benchmarkPrompt,runBenchmark,benchmarkReportMarkdown,similarity,parseBenchConclusion} from '../assets/benchmark-madames.js';
const h=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const id of ['bench-madames','bench-copy','bench-text'])assert.ok(h.includes(`id="${id}"`),id);
assert.ok(h.includes('mesma ficha')&&h.includes('sem ranking'));
// mesmo prompt pra todas, sem ver resposta alheia
const agents=[{nick:'Madame A',name:'A',provider:'gemini',key:'SEGREDO-A'},
 {nick:'Madame B',name:'B',provider:'groq',key:'SEGREDO-B'},
 {nick:'Madame C',name:'C',provider:'xai',key:'SEGREDO-C'}];
const prompts=[];let t=0;
const {results,planned,stopped}=await runBenchmark({agents,assunto:'OCR lento',ficha:'DÚVIDA: onde demora?',
 now:()=>t+=100,
 call:async(a,p)=>{prompts.push(p);
   if(a.provider==='groq')throw new Error('429 limite');
   return 'O gargalo precisa de medição na página controlada com relógios separados por etapa.\nCONCLUSAO: medir no aparelho';}});
assert.equal(planned,3);assert.equal(stopped,null);assert.equal(results.length,3);
assert.ok(prompts.every(p=>p===prompts[0])&&prompts[0].includes('DÚVIDA: onde demora?'));
assert.equal(results[0].ok,true);assert.equal(results[0].conclusao,'medir no aparelho');
assert.equal(results[1].ok,false);assert.ok(results[1].error.includes('429'));
assert.ok(results[0].ms>0&&results[0].tokensInEst>0&&results[0].tokensOutEst>0);
// eco: terceira repetiu a primeira palavra por palavra
assert.equal(results[2].eco,true);
// teto e parar
let calls=0;
const teto=await runBenchmark({agents,assunto:'x',ficha:'y',maxCalls:1,call:async()=>{calls++;return 'resposta curta diferente das outras todas aqui mesmo';}});
assert.equal(calls,1);assert.equal(teto.stopped,'teto de chamadas');
const parado=await runBenchmark({agents,assunto:'x',ficha:'y',shouldStop:()=>true,call:async()=>{calls++;return 'nunca';}});
assert.equal(parado.results.length,0);assert.equal(parado.stopped,'parado pela pessoa');
// relatório copiável: critérios, sem chave, sem vencedor, palavra final
const md=benchmarkReportMarkdown({results,assunto:'OCR lento',ficha:'DÚVIDA: onde demora?',planned,totalAgents:3,version:'labs102'});
for(const need of ['| Madame |','Tempo','Tokens entrada','Conclusão','Eco','Erro','429','SALA-BENCH-FIM labs102','sem inventar vencedor','preço em dinheiro desconhecido'])assert.ok(md.includes(need),need);
assert.ok(!md.includes('SEGREDO'));
assert.equal(parseBenchConclusion('CONCLUSAO: resolvido'),'resolvido');
assert.ok(similarity('palavra outra coisa diferente aqui agora mesmo','palavra outra coisa diferente aqui agora mesmo')>=0.85);
assert.ok(benchmarkPrompt('a','f').includes('MESMA ficha'));
console.log('chat-benchmark-madames-labs102.test OK');
