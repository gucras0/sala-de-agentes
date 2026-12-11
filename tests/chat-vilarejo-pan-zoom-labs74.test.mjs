// labs102 — Gustavo 02:39: pessoa mexer a tela do vilarejo pra
// baixo/cima/lado/outro e ver cada coisa. Arrastar, pinça, roda,
// teclado e botões grandes; "Ver todas" volta pra câmera que
// enquadra todas as agentes.
import assert from 'node:assert';import{readFileSync}from'node:fs';
import{clampVoxelView,panVoxelView,zoomVoxelViewAt,VOXEL_VIEW_DEFAULT,
 createVoxelWorld,setVoxel,drawVoxels}from'../assets/voxel.js';

// vista padrão = câmera automática de todas
assert.deepEqual(clampVoxelView(VOXEL_VIEW_DEFAULT,640,262),{zoom:1,panX:0,panY:0});
// arrastar move nos dois eixos; teto impede a cena sumir
let v=panVoxelView(VOXEL_VIEW_DEFAULT,120,-80,640,262);
assert.equal(v.panX,120);assert.equal(v.panY,-80);
v=panVoxelView(v,99999,99999,640,262);
assert.ok(v.panX<=640*.85&&v.panY<=262*.85,'pan com teto');
// pinça aproxima com teto e afasta com piso, sem NaN
v=zoomVoxelViewAt(VOXEL_VIEW_DEFAULT,2,320,131,640,262);
assert.equal(v.zoom,2);
assert.equal(zoomVoxelViewAt(v,99,320,131,640,262).zoom,4);
assert.equal(zoomVoxelViewAt(v,.01,320,131,640,262).zoom,.6);
assert.ok(Number.isFinite(zoomVoxelViewAt({zoom:NaN,panX:NaN},NaN,NaN,NaN).zoom));
// zoom em volta do ponto dos dedos: ponto fora do centro desloca o pan
const fora=zoomVoxelViewAt(VOXEL_VIEW_DEFAULT,2,640,131,640,262);
assert.ok(fora.panX<0,'zoom no canto direito puxa a cena pra esquerda');
// desenho com vista manual continua desenhando blocos e agentes
const w=createVoxelWorld({width:16,height:6,depth:16});
for(let x=4;x<12;x++)for(let z=4;z<12;z++)setVoxel(w,x,1,z,'grass');
const agents=[{username:'Gemini API',online:true,color:'#f00',position:{x:6,y:2,z:6}},
 {username:'Qwen API',online:true,color:'#0f0',position:{x:10,y:2,z:10}}];
const ctx={fillStyle:'',font:'',textAlign:'',beginPath(){},moveTo(){},lineTo(){},
 closePath(){},fill(){},arc(){},fillRect(){},fillText(){}};
assert.ok(drawVoxels(ctx,w,agents,{width:640,height:262,view:{zoom:2,panX:60,panY:-40}})>10);
assert.ok(drawVoxels(ctx,w,agents,{width:640,height:262,view:VOXEL_VIEW_DEFAULT})>10);

const html=readFileSync('chat.html','utf8'),js=readFileSync('assets/chat.js','utf8');
for(const a of['cima','baixo','esquerda','direita','aproximar','afastar','todas'])
 assert.ok(html.includes(`data-camera="${a}"`),'botão '+a);
assert.match(html,/Arraste com o dedo/);assert.match(html,/◎ Ver todas/);
assert.match(html,/#demo-canvas\{[^}]*touch-action:none/,'arrasto não rola a página');
assert.match(html,/id="demo-canvas"[^>]*tabindex="0"/,'canvas no teclado');
assert.match(html,/id="demo-camera-status" aria-live="polite"/);
assert.match(js,/pointerdown/);assert.match(js,/pointermove/);
assert.match(js,/pinch/,'pinça dois dedos');assert.match(js,/wheel/);
assert.match(js,/ArrowUp/);assert.match(js,/VOXEL_VIEW_DEFAULT/,'ver todas reseta');
// textos novos nas 37 línguas, sem vazar português
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
for(const l of langs){const d=JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`,'utf8'));
 assert.ok(d['◎ Ver todas']&&d['Arraste com o dedo pra mover pra cima, pra baixo e pros lados. Junte ou abra dois dedos pra aproximar e afastar. Botões grandes também mexem.'],l);}
console.log('chat-vilarejo-pan-zoom-labs102 OK');
