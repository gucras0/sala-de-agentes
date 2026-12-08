// Revisão Gemini (voxel + i18n): material inexistente, fallback,
// setVoxel finito, vidro transparente, jogador por profundidade,
// trim da paleta, parâmetros do professor e chaves novas nas 37.
import assert from 'node:assert';
import fs from 'node:fs';
import {VOXEL_MATERIALS,createVoxelWorld,setVoxel,getVoxel,voxelBlueprint,
 worldFromApiHash,parseTeacherParams,createAutomaton,automatonVoxels,
 drawVoxels,shade} from '../assets/voxel.js';

// --- materiais: nada de 'light'/'wood' sem cor ---
const voxelSrc=fs.readFileSync(new URL('../assets/voxel.js',import.meta.url),'utf8');
assert.ok(!voxelSrc.includes("'light'"),"sem material 'light' inexistente");
assert.ok(voxelSrc.includes("'#999999'"),'fallback de cor com 6 dígitos');
assert.ok(VOXEL_MATERIALS.wood&&VOXEL_MATERIALS.glow,'wood e glow têm cor');
const glider=createAutomaton({pattern:'glider'});
assert.ok(automatonVoxels(glider).every(v=>v.material==='glow'),'autômato usa glow');
const bp=voxelBlueprint();
assert.ok(bp.every(o=>VOXEL_MATERIALS[o.material]),'todo material da planta existe');
assert.ok(bp.some(o=>o.material==='wood'),'planta tem wood (fonte do trim)');
// trim/wall/roof da paleta aparecem de verdade, em qualquer hash
for(let i=0;i<40;i++){
 const w=worldFromApiHash('provedor'+i,'COD-'+i);
 const mats=new Set(w.blueprint.map(o=>o.material));
 for(const papel of ['wall','roof','trim'])
  assert.ok(mats.has(w.palette[papel]),`${papel}=${w.palette[papel]} aparece (hash ${i})`);
 assert.ok(w.blueprint.every(o=>VOXEL_MATERIALS[o.material]),'paleta só material com cor');
}
// shade aceita 3 dígitos e o fallback desconhecido desenha cinza certo
assert.equal(shade('#999',1),'rgb(153,153,153)');
assert.equal(shade('#999999',1),'rgb(153,153,153)');
assert.equal(shade('#abc',1),'rgb(170,187,204)');
function recordingCtx(){
 const events=[];let fill='';
 return {events,
  set fillStyle(v){fill=v;events.push(['fillStyle',v]);},
  get fillStyle(){return fill;},
  set font(v){},set textAlign(v){},
  beginPath(){},moveTo(){},lineTo(){},closePath(){},
  fill(){events.push(['fill',fill]);},
  arc(){events.push(['arc',fill]);},
  fillRect(){events.push(['fillRect',fill]);},
  fillText(t){events.push(['fillText',t]);}};
}
{
 const w=createVoxelWorld();setVoxel(w,2,0,2,'material-que-nao-existe');
 const ctx=recordingCtx();assert.equal(drawVoxels(ctx,w,[],{}),1);
 const cores=ctx.events.filter(e=>e[0]==='fillStyle').map(e=>e[1]);
 assert.ok(cores.includes('rgb(181,181,181)'),'fallback #999999 sombreado: '+cores);
}
// --- setVoxel valida Number.isFinite ---
{
 const w=createVoxelWorld();
 for(const ruim of [NaN,Infinity,-Infinity,'2',null,undefined,{}])
  assert.equal(setVoxel(w,ruim,0,0,'stone'),false,`x=${String(ruim)} recusado`);
 assert.equal(setVoxel(w,0,NaN,0,'stone'),false);
 assert.equal(setVoxel(w,0,0,Infinity,'stone'),false);
 assert.equal(w.cells.size,0,'nada entrou no mundo com coordenada inválida');
 assert.equal(setVoxel(w,1.9,0,0,'stone'),true,'float válido trunca');
 assert.equal(getVoxel(w,1,0,0).material,'stone');
}
// --- vidro não oclui ---
{
 const comVizinhos=material=>{
  const w=createVoxelWorld();
  setVoxel(w,2,0,2,'stone'); // centro
  setVoxel(w,2,1,2,material);setVoxel(w,3,0,2,material);setVoxel(w,2,0,3,material);
  return drawVoxels(recordingCtx(),w,[],{});
 };
 assert.equal(comVizinhos('stone'),3,'vizinho opaco tampa o centro');
 assert.equal(comVizinhos('glass'),4,'vidro é transparente: centro continua desenhado');
}
// --- jogadores intercalados por profundidade, não sempre na frente ---
{
 const w=createVoxelWorld();
 setVoxel(w,0,0,0,'stone');   // atrás da jogadora
 setVoxel(w,4,0,4,'stone'); // na frente da jogadora
 const jogadora={username:'GEM-TESTE',online:true,color:'#ff0000',
  position:{x:2,y:1,z:2}};
 const ctx=recordingCtx();
 assert.equal(drawVoxels(ctx,w,[jogadora],{}),2);
 const seq=ctx.events.filter(e=>e[0]==='fill'||e[0]==='arc')
  .map(e=>e[0]==='arc'?'jogadora':e[1]);
 const iJog=seq.indexOf('jogadora');
 assert.ok(iJog>0,'bloco de trás desenhado antes da jogadora: '+seq);
 assert.ok(iJog<seq.length-1,'bloco da frente desenhado depois da jogadora: '+seq);
 // offline não desenha
 const ctx2=recordingCtx();
 drawVoxels(ctx2,w,[{...jogadora,online:false}],{});
 assert.ok(!ctx2.events.some(e=>e[0]==='arc'),'offline fora do desenho');
}
// --- parseTeacherParams: só string/number, chave lowercase ---
{
 const r=parseTeacherParams(JSON.stringify({
  PROVIDER:'claude',Temperature:'0.5',MAXTOKENS:1000,Modelo:'x',
  style:true,subject:null,language:{code:'pt'},reinforcement:['a'],
  apiKey:'SEGREDO'}));
 assert.deepEqual(r.params,{provider:'claude',temperature:0.5,
  maxTokens:1000,model:'x'});
 for(const k of ['style','subject','language','reinforcement','apiKey'])
  assert.ok(r.ignored.includes(k),`${k} ignorado`);
 const r2=parseTeacherParams('{"Max_Tokens":"2000","TEMPERATURA":1,"model":123}');
 assert.deepEqual(r2.params,{maxTokens:2000,temperature:1,model:'123'});
 assert.deepEqual(parseTeacherParams('[1,2]'),{params:{},ignored:[]});
 assert.deepEqual(parseTeacherParams('"texto"'),{params:{},ignored:[]});
 assert.ok(parseTeacherParams('{"temperature":""}').ignored.includes('temperature'),
  'temperatura vazia não vira 0');
}
// --- i18n: chaves novas nas 37, rótulos distintos, title traduzido ---
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
const novas=['voxelToggle','onOff','adamastorExample','streamingTitle',
 'apiStreamers','minecraftServer','streamOff','serverOnOff','teacherParams'];
const dicts=Object.fromEntries(langs.map(l=>
 [l,JSON.parse(fs.readFileSync(new URL(`../assets/i18n/${l}.json`,import.meta.url),'utf8'))]));
for(const l of langs){
 assert.deepEqual(Object.keys(dicts[l]).sort(),Object.keys(dicts.pt).sort(),`${l} paridade`);
 for(const k of novas)assert.ok(String(dicts[l][k]).trim(),`${l}.${k} preenchido`);
 assert.notEqual(dicts[l].voxelToggle,dicts[l].seeMinecraft,`${l} toggle != link Minecraft`);
 assert.ok(dicts[l].adamastorExample.includes('Adamastor'),`${l} nome próprio mantido`);
 assert.ok(dicts[l].exampleSchool.includes('Colégio Marista Arquidiocesano'),`${l} Colégio Marista`);
}
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
assert.equal((html.match(/data-i18n="seeMinecraft"/g)||[]).length,1,'seeMinecraft só no link');
for(const k of novas.filter(k=>k!=='streamingTitle'))
 assert.ok(html.includes(`data-i18n="${k}"`),`index usa data-i18n=${k}`);
assert.ok(html.includes('data-i18n-title="streamingTitle"'),'title do streaming traduzido');
assert.ok(html.includes('data-i18n-aria="streamingTitle"'),'aria do streaming traduzido');
assert.ok(app.includes("document.querySelectorAll('[data-i18n-title]')"),'app.js suporta data-i18n-title');
assert.ok(app.includes('e.title=t(e.dataset.i18nTitle)'),'title vem do dicionário');
// texto padrão do HTML = pt (title/aria inclusive)
assert.ok(html.includes(`title="${dicts.pt.streamingTitle}"`));
assert.ok(html.includes(`aria-label="${dicts.pt.streamingTitle}"`));
for(const k of novas.filter(k=>k!=='streamingTitle'))
 assert.ok(html.includes(`>${dicts.pt[k]}<`),`fallback pt de ${k}`);
// rótulo traduzido não é apagado pelo status dinâmico nem pelo input
assert.ok(html.includes('<span data-i18n="minecraftServer">'),'rótulo do servidor em span próprio');
assert.ok(html.includes('<span id="serverStatus">OFF</span>'),'status dinâmico em span separado');
assert.ok(!app.includes("Servidor Minecraft: ${"),'app.js não sobrescreve o rótulo traduzido');
assert.match(html,/<span data-i18n="teacherParams">[^<]*<\/span> <input id="teacherParamsFile"/,
 'teacherParams em span: applyDict não apaga o input');
console.log('revisao-gemini-voxel-i18n OK 37 línguas x',Object.keys(dicts.pt).length,'chaves');
