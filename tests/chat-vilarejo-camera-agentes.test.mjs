import assert from 'node:assert';
import {createVoxelWorld,setVoxel,voxelCameraFrame,drawVoxels} from '../assets/voxel.js';
import {demoStep} from '../assets/chat.js';

// Print do Gustavo (11/12/2026): céu azul, casinha minúscula no
// rodapé, "não dá pra ver". A câmera tem que enquadrar a cena
// inteira e todas as agentes no centro, grande e legível.
function recordingCtx(){
 const events=[];let fill='';
 return {events,set fillStyle(v){fill=v;},get fillStyle(){return fill;},
  set font(v){events.push(['font',v]);},set textAlign(v){},
  beginPath(){},moveTo(x,y){events.push(['pt',x,y]);},
  lineTo(x,y){events.push(['pt',x,y]);},closePath(){},fill(){},
  arc(x,y,r){events.push(['arc',x,y,r]);},
  fillRect(x,y,w,h){events.push(['rect',x,y,w,h]);},
  fillText(t,x,y){events.push(['text',t,x,y]);}};
}
for(let step=0;step<20;step++){
 const d=demoStep(step);
 const w=createVoxelWorld({width:16,height:6,depth:16});
 for(const b of d.blocks)setVoxel(w,b.x,b.y+1,b.z,b.material);
 const frame=voxelCameraFrame(w,d.agents,{width:640,height:320});
 assert.ok(frame.tw>=34,`zoom grande no passo ${step}: tw=${frame.tw}`);
 const ctx=recordingCtx();
 assert.ok(drawVoxels(ctx,w,d.agents,{width:640,height:320,tick:step})>50);
 for(const e of ctx.events){
  if(e[0]==='pt')assert.ok(e[1]>=-2&&e[1]<=642&&e[2]>=-2&&e[2]<=322,
   `bloco dentro da câmera passo ${step}: ${e}`);
  if(e[0]==='arc')assert.ok(e[1]-e[3]>=0&&e[1]+e[3]<=640&&e[2]-e[3]>=0&&e[2]+e[3]<=320,
   `agente inteira na câmera passo ${step}: ${e}`);
  if(e[0]==='text')assert.ok(e[2]>=40&&e[2]<=600&&e[3]>=0&&e[3]<=320,
   `nome legível dentro da câmera passo ${step}: ${e}`);
 }
 const fonts=ctx.events.filter(e=>e[0]==='font').map(e=>parseFloat(e[1].match(/(\d+)px/)[1]));
 assert.ok(fonts.length===d.agents.length&&Math.min(...fonts)>=12,'nomes >=12px: '+fonts);
}
// Agentes nas bordas opostas: o enquadramento segue e mantém todas.
{
 const w=createVoxelWorld({width:24,height:8,depth:24});
 setVoxel(w,12,0,12,'grass');
 const agents=[
  {username:'Gemini API',color:'#4285f4',online:true,position:{x:0,y:0,z:23}},
  {username:'Claude API',color:'#d97757',online:true,position:{x:23,y:0,z:0}},
  {username:'Qwen API',color:'#7c3aed',online:true,position:{x:0,y:0,z:0}},
  {username:'OpenAI API',color:'#10a37f',online:true,position:{x:23,y:0,z:23}}];
 const ctx=recordingCtx();
 drawVoxels(ctx,w,agents,{width:640,height:320});
 const arcs=ctx.events.filter(e=>e[0]==='arc');
 assert.equal(arcs.length,4,'quatro agentes desenhadas');
 for(const e of arcs)assert.ok(e[1]-e[3]>=0&&e[1]+e[3]<=640&&e[2]-e[3]>=0&&e[2]+e[3]<=320,
  'agente da borda continua na câmera: '+e);
}
console.log('chat-vilarejo-camera-agentes OK');
