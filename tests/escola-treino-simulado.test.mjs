// Escola simulada (campo 08/12/2026: "escola das IAs não
// funciona", "só barra IAs delirando funciona"): treino completo
// com fetch falso — aluna barata, professora forte corrigindo,
// aprendido na memória — e falta de chave/matéria com erro
// legível, nunca silêncio. Sem rede, sem chave de verdade.
import assert from 'node:assert';import fs from 'node:fs';
import {trainSchool,examSchool,runSchool,clearSchoolCache} from '../assets/escola.js';
clearSchoolCache();
const seen=[];
const fake=async(url,opts)=>{
  const body=JSON.parse(opts.body);
  const prompt=body.messages?.[0]?.content||body.contents?.[0]?.parts?.[0]?.text||'';
  seen.push({url,model:body.model||url,prompt:prompt.slice(0,60)});
  let text;
  if(prompt.includes('professora')&&prompt.includes('Corrija a resposta da aluna'))
    text='Você acertou a ideia principal e o exemplo. Próximo passo: citar a fonte.\nfracao = parte de um todo\nnumerador = parte de cima da fração';
  else if(prompt.includes('Faça uma prova')) text='1. O que é fração?\n2. Exemplo?\n3. Numerador?';
  else if(prompt.includes('Corrija a prova')) text='Acertou as três com exemplo próprio. Nota: 9/10';
  else text='Fração é parte de um todo, por exemplo metade de uma pizza é 1/2 do todo inteiro.';
  return {ok:true,status:200,json:async()=>({choices:[{message:{content:text}}],
    candidates:[{content:{parts:[{text}]}}]})};
};
// treino: uma chave só já treina (aluna barata + professora forte)
const tr=await trainSchool({onChamada:()=>{},topic:'frações',keys:{deepseek:'k'},fetchImpl:fake});
assert.ok(tr.student.answer.includes('Fração'),'aluna respondeu');
assert.ok(tr.teacher.answer.includes('acertou'),'professora corrigiu com reforço específico');
assert.ok(tr.learned.some(g=>g.term==='fracao'),'termo aprendido');
assert.ok(tr.example&&tr.example.topic==='frações','exemplo pra memória');
assert.ok(seen.length>=2,'duas chamadas: aluna e professora');
// prova completa com nota
clearSchoolCache();
const ex=await examSchool({onChamada:()=>{},topic:'frações',keys:{deepseek:'k'},fetchImpl:fake});
assert.equal(ex.score,9,'prova corrigida com nota');
// sem chave: prompt pronto, sem fingir resposta
clearSchoolCache();
const nk=await runSchool({onChamada:()=>{},task:'Explique frações sem chave',keys:{},fetchImpl:fake});
assert.equal(nk.answer,'');assert.ok(nk.prompt.includes('Explique frações'),'prompt pra copiar');
const trNk=await trainSchool({onChamada:()=>{},topic:'frações',keys:{},fetchImpl:fake});
assert.equal(trNk.teacher,null);assert.ok(trNk.prompt,'treino sem chave devolve prompt, não silêncio');
// tela: erro legível pt/en pra falta de chave, matéria e tarefa
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
for(const m of ['Falta chave: cole uma chave na tela principal','Missing key: paste a key on the main screen',
  'Falta a matéria: escreva o assunto ou adicione um livro','Escreva a tarefa primeiro',
  'Não reconheci essa chave','a professora corrigiu a aluna'])
  assert.ok(app.includes(m),m);
// delírio/voxel desligado não gasta: fundo só lazy, OFF na abertura
assert.ok(app.includes('let voxelOn=false'),'experimental OFF');
assert.ok(!/^import .*fundo/m.test(app),'fundo fora da abertura');
console.log('escola-treino-simulado OK chamadas='+seen.length);
