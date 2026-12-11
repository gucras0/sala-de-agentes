import assert from 'node:assert/strict';
import { novidadeFala, registrarChamadaComCapSerializado, lerOrcamentoBolso } from '../assets/fichinhas.js';
import { readFile } from 'node:fs/promises';

// Fala curta nova em russo/chinês não pode ter novidade 0 (parada indevida).
assert.ok(novidadeFala('Кот спит дома',['Собака бежит быстро'])>0.5,'russo curto novo');
assert.equal(novidadeFala('Кот спит дома',['Кот спит дома']),0,'russo curto repetido');
assert.ok(novidadeFala('猫在睡觉',['狗在奔跑'])>0.5,'chinês curto novo');
assert.equal(novidadeFala('猫在睡觉',['猫在睡觉']),0,'chinês curto repetido');

// Duas abas: lock serializa read-modify-write do cap; sem lock a corrida fura.
function store(){const m=new Map();return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};}
let dentro=0,maxDentro=0;let fila=Promise.resolve();
const locks={request:(nome,fn)=>{const run=async()=>{dentro++;maxDentro=Math.max(maxDentro,dentro);await new Promise(r=>setTimeout(r,5));try{return await fn({name:nome});}finally{dentro--;}};const p=fila.then(run,run);fila=p.catch(()=>{});return p;}};
const s=store();
await Promise.all([
 registrarChamadaComCapSerializado(s,'g',{capDia:1,capJanela:99,locks}),
 assert.rejects(registrarChamadaComCapSerializado(s,'g',{capDia:1,capJanela:99,locks}),/teto do dia/),
]);
assert.equal(maxDentro,1,'lock serializa');
assert.equal(lerOrcamentoBolso(s,'g'),1,'só uma registra');

// Fiação: callProvider espera onChamada (registro sob lock antes do fetch).
const escola=await readFile(new URL('../assets/escola.js',import.meta.url),'utf8');
assert.match(escola,/await onChamada\(/,'callProvider aguarda registro');
const chat=await readFile(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.match(chat,/registrarChamadaComCapSerializado/,'chat usa registro serializado');
console.log('verde deepseek sala');
