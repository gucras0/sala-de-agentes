import assert from 'node:assert/strict';
import {novidadeFala,decisaoNadaMuda,registrarChamadaComCap,registrarChamadaJanela,lerJanelaChamadas,ORCAMENTO_BOLSOS_KEY,ORCAMENTO_DIA_KEY,JANELA_KEY} from '../assets/fichinhas.js';
// D3: curta que avança não para; repetida para; vazia = null não-mensurável (não conta nem reseta)
assert.ok(novidadeFala('换个思路',['好的，试试'])>0.15,'zh curto novo mensurável');
assert.equal(novidadeFala('换个思路',['换个思路']),0,'zh curto repetido');
assert.ok(novidadeFala('не согласен',['согласен полностью'])>0.15,'negação russa не conta');
assert.ok(novidadeFala('לא מסכים',['מסכים לגמרי'])>0.15,'negação hebraica לא conta');
assert.equal(novidadeFala('👍👍',['algo anterior aqui']),null,'sem palavra = null');
assert.equal(decisaoNadaMuda({historicoNovidade:[0,null],texto:'👍'}).parar,false,'null não completa 2 seguidas');
assert.equal(decisaoNadaMuda({historicoNovidade:[0,0],texto:'concordo'}).parar,true,'repetida para');
// D4: capJanela explícito >200 bloqueia de verdade
const agora=new Date('2026-12-11T12:00:00');
function store(seed={}){const m=new Map(Object.entries(seed));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};}
const s4=store(); for(let i=0;i<250;i++)registrarChamadaJanela(s4,agora.getTime(),250);
assert.equal(lerJanelaChamadas(s4,agora.getTime()),250,'janela guarda 250 quando cap pede');
assert.throws(()=>registrarChamadaComCap(s4,'g',{capDia:9999,capJanela:250,agora}),e=>e.code==='CAP_LOCAL','capJanela 250 bloqueia');
// D1 pós-checagem sem locks: corrida reentrante em 499 libera no máximo 1
const seed={dia:'2026-12-11',bolsos:{g:499}};
const s1=store({[ORCAMENTO_BOLSOS_KEY]:JSON.stringify(seed),[ORCAMENTO_DIA_KEY]:JSON.stringify({dia:'2026-12-11',chamadas:499}),[JANELA_KEY]:'[]'});
let n=0,res={};const orig=s1.setItem.bind(s1);
s1.setItem=(k,v)=>{n++;if(n===1){try{res.B=registrarChamadaComCap(s1,'g',{capDia:500,capJanela:99,agora});}catch(e){res.B=e;}}orig(k,v);};
try{res.A=registrarChamadaComCap(s1,'g',{capDia:500,capJanela:99,agora});}catch(e){res.A=e;}
const liberadas=[res.A,res.B].filter(x=>x&&typeof x==='object'&&!x.code).length;
assert.ok(liberadas<=1,'corrida sem locks libera <=1, liberou '+liberadas);
console.log('verde d1d3d4 labs127');
