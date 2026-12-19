// Partida de pano de fundo do IA Labs: começa OFF em toda abertura,
// mesmo colando a API — só roda com o ON/OFF ligado pela pessoa.
// Com livro, cada camada cita um trecho dele; sem livro, o mundo
// abre livre e devagar. Encenação local, sem chamada de IA extra
// e sem gastar chave.
import {randomFloatSync,primeRandomOrg} from './aleatorio-random-org.js';
import {createVoxelWorld,voxelBlueprint,applyVoxelOps,playersFromCodes,deliriumLine,drawVoxels,serializeVoxelWorld,apiPlayerCode,personalityFor,trackPlayTime,dailyDiaryEntry,mergeDailyDiary,formatPlayTime,streamerChannels,ADAMASTOR_EXAMPLE,worldFromApiHash,parseTeacherParams,createAutomaton,stepAutomaton,automatonVoxels} from './voxel.js?v=labs167';
export const BG_AGENTS=[['Gemini','#4285f4'],['ChatGPT','#10a37f'],['NVIDIA','#76b900'],['Claude','#d97757'],['Grok','#8e9aaf'],['DeepSeek','#4d6bfe'],['Qwen','#6c3ce9'],['Kimi','#00b4a2'],['GLM','#3859ff'],['Breeze','#e8590c'],['TAIDE','#c2255c']];
// Cada IA tem um código único nesta sessão e diz o código sempre
// que fala: prefixo do nome + sufixo da semente da sessão. Outra
// sessão, outro código; nenhuma IA repete o código da outra.
export function sessionCodes(seed=`${Date.now()}-${randomFloatSync()}`){
 const seen=new Set();
 return BG_AGENTS.map(([name],i)=>{
  let h=2166136261;const s=`${seed}|${name}`;
  for(let j=0;j<s.length;j++){h^=s.charCodeAt(j);h=Math.imul(h,16777619)}
  let code;do{h=Math.imul(h^h>>>15,2246822519);h^=h>>>13;
   code=`${name.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()}-${(h>>>0).toString(36).toUpperCase().padStart(6,'0').slice(-6)}`;
  }while(seen.has(code));seen.add(code);return code;});
}
export function bookExcerpts(text='',max=24){
 const clean=String(text).replace(/\s+/g,' ').trim();
 if(!clean)return[];
 const parts=clean.split(/(?<=[.!?…])\s+|(?<=\n)/).map(s=>s.trim()).filter(s=>s.length>=24);
 const out=[];const step=Math.max(1,Math.floor(parts.length/max));
 for(let i=0;i<parts.length&&out.length<max;i+=step)out.push(parts[i].slice(0,160));
 return out.length?out:[clean.slice(0,160)];
}
// Partida com livro: sem título + texto retorna null (o caminho
// sem livro é o createApiMatch, mundo livre).
export function startBackgroundMatch(book,seed){
 if(!book?.nome||!String(book.texto||'').trim())return null;
 const excerpts=bookExcerpts(book.texto);
 if(!excerpts.length)return null;
 const codes=sessionCodes(seed);
 return {seed:seed||'sessao',book:{title:book.nome,excerpts},codes,players:playersFromCodes(BG_AGENTS,codes),
  world:createVoxelWorld(),blueprint:voxelBlueprint(),enabled:true,
  blocks:[],chat:[],events:[],tick:0,layer:0,agent:0,done:false,auto:true,startedAt:Date.now(),lastAt:Date.now(),automaton:createAutomaton({seed:12345})};
}
// Lobby voxel sem livro: com o IA Labs ligado, cada API colada
// entra como jogadora; o livro, quando entra, é citado camada a
// camada. Colar a API com o experimental OFF não começa nada.
export const API_PLAYERS={gemini:'Gemini',chatgpt:'ChatGPT',nvidia:'NVIDIA',
 claude:'Claude',xai:'Grok',deepseek:'DeepSeek',qwen:'Qwen',kimi:'Kimi',
 glm:'GLM',breeze:'Breeze',taide:'TAIDE',mistral:'Mistral',groq:'Groq',
 openrouter:'OpenRouter',watson:'Watson',muse:'Muse',custom:'Custom'};
export function createApiMatch(seed){
 const codes=sessionCodes(seed);
 const players=playersFromCodes(BG_AGENTS,codes);
 for(const pl of players){pl.joined=false;pl.online=false;}
 return {seed:seed||'sessao',book:null,codes,players,world:createVoxelWorld(),
  blueprint:voxelBlueprint(),enabled:true,apiMode:true,
  blocks:[],chat:[],events:[],tick:0,layer:0,agent:0,done:false,auto:true,startedAt:Date.now(),lastAt:Date.now()};
}
export function joinApiPlayer(m,provider,now=Date.now()){
 if(!m||m.enabled===false)return null;
 const name=API_PLAYERS[provider]||provider;
 let player=m.players.find(pl=>pl.name===name);const wasJoined=!!(player?.joined&&player?.online);
 if(!player){
  const code=apiPlayerCode(name,m.seed);
  player={username:code,code,name,color:'#f4c542',online:true,joined:true,placed:0,
   position:{x:2+m.players.length*2,y:1,z:19},personality:personalityFor(name,code)};
  m.players.push(player);m.codes.push(code);
 }
 const wasApi=!!m.apiMode;
 if(!m.apiMode){ // primeira API colada: só quem colou joga
  m.apiMode=true;
  for(const pl of m.players)if(pl!==player){pl.joined=false;pl.online=false;}
 }
 if(wasJoined&&wasApi)return player;
 player.joined=true;player.online=true;player.joinedAt=now;player.playSeconds=player.playSeconds||0;m.lastAt=now;
 if(!m.blocks.length){const w=worldFromApiHash(provider,player.code);
  m.blueprint=w.blueprint;m.worldHash=w.hash;m.worldPalette=w.palette;m.automaton=createAutomaton({seed:w.seed});}
 const excerpt=m.book?.excerpts?.[0]||'';
 m.chat=[{agent:player.name,code:player.code,username:player.username,color:player.color,
  personality:player.personality.signature,
  text:`[${player.username}] Entrei no mundo! ${deliriumLine(player,excerpt,m.tick).replace(/^\[[^\]]+\] /,'')}`},
  ...m.chat].slice(0,6);
 m.events.push({t:Date.now(),phase:'entrou',progress:0,blocks:m.blocks.length,
  agent:player.name,code:player.code,username:player.username,line:m.chat[0].text,excerpt});
 return player;
}
export function attachBook(m,book){
 if(!m||!book?.nome||!String(book.texto||'').trim())return null;
 const excerpts=bookExcerpts(book.texto);if(!excerpts.length)return null;
 m.book={title:book.nome,excerpts};return m;
}
// On/off da partida: desligada, nenhum bloco, fala ou download;
// os jogadores saem do mundo. Ligada, voltam a jogar.
export {dailyDiaryEntry,mergeDailyDiary,formatPlayTime,streamerChannels,ADAMASTOR_EXAMPLE,worldFromApiHash,parseTeacherParams,createAutomaton,stepAutomaton,automatonVoxels};
export function setBackgroundEnabled(m,on){
 if(!m)return m;m.enabled=!!on;
 for(const p of m.players||[])p.online=!!on&&p.joined!==false;
 return m;
}
export function bgEvent(m,{phase='traduzir',progress=0,now=Date.now()}={}){
 if(!m||m.enabled===false)return m; // ON/OFF sem livro: mundo livre; livro entra citando
 trackPlayTime(m.players,now,m.lastAt);m.lastAt=now;
 m.tick++;
 const total=m.blueprint.length;
 const target=Math.max(m.blocks.length,Math.round(Math.min(100,progress)/100*total));
 while(m.blocks.length<target){
  const i=m.blocks.length,op=m.blueprint[i];
  const layer=Math.floor(i/Math.ceil(total/11));
  const joined=m.players.filter(pl=>pl.joined&&pl.online);
  if(!joined.length)break;
  const player=joined[layer%joined.length],agent=m.players.indexOf(player);
  const excerpt=m.book?m.book.excerpts[layer%m.book.excerpts.length]:'';
  const block={...op,agent,layer,code:player.code,username:player.username,
   personality:player.personality.signature,excerpt};
  applyVoxelOps(m.world,[block],player);
  m.blocks.push(block);
 }
 m.layer=m.blocks.length?m.blocks[m.blocks.length-1].layer:0;
 const joinedNow=m.players.filter(pl=>pl.joined&&pl.online);
 if(!joinedNow.length)return m;
 const player=joinedNow[m.layer%joinedNow.length];m.agent=m.players.indexOf(player);
 const excerpt=m.book?m.book.excerpts[m.layer%m.book.excerpts.length]:'';
 const line=deliriumLine(player,excerpt,m.tick);
 m.chat=[{agent:player.name,code:player.code,username:player.username,color:player.color,
  personality:player.personality.signature,text:line},...m.chat].slice(0,6);
 m.events.push({t:Date.now(),phase,progress:Math.round(progress),blocks:m.blocks.length,
  agent:player.name,code:player.code,username:player.username,line,excerpt});
 if(phase==='pronto'||progress>=100)m.done=true;
 return m;
}
export function bgIdle(m,now=Date.now()){
 if(!m||m.done||m.enabled===false)return m;
 const joined=m.players.filter(pl=>pl.joined&&pl.online);if(!joined.length)return m;
 trackPlayTime(m.players,now,m.lastAt);m.lastAt=now;
 m.tick++;const idlePlayer=joined[m.tick%joined.length];m.agent=m.players.indexOf(idlePlayer);
 const player=idlePlayer;
 m.chat=[{agent:player.name,code:player.code,username:player.username,color:player.color,
  personality:player.personality.signature,text:deliriumLine(player,m.book?m.book.excerpts[m.tick%m.book.excerpts.length]:'',m.tick)},...m.chat].slice(0,6);
 if(m.automaton)stepAutomaton(m.automaton);
 // sem livro também constrói: obra livre devagar, teto 90%
 if(!m.book&&m.blocks.length<m.blueprint.length*0.9)
  bgEvent(m,{progress:Math.min(90,m.blocks.length/m.blueprint.length*100+3),now});
 return m;
}
export function bgSession(m){
 return {kind:'escola-partida-fundo',version:2,auto:true,engine:'voxel-leve',enabled:m.enabled!==false,title:m.book?.title||'sem livro ainda',
  exportedAt:new Date().toISOString(),agents:m.players.map(p=>({name:p.name,code:p.code,username:p.username,personality:p.personality,placed:p.placed})),
  players:m.players,codes:m.codes,diary:dailyDiaryEntry(m),worldHash:m.worldHash||null,automaton:{generation:m.automaton?.generation||0,cells:m.automaton?.cells.size||0,rule:'B3/S23'},voxel:serializeVoxelWorld(m.world),
  events:m.events,blocks:m.blocks,done:m.done,
  youtube:`Título: As IAs construindo o mundo de “${m.book.title}” — partida automática da Escola de Agentes\n\nDescrição: Timelapse gravado no aparelho da pessoa. Cada camada cita um trecho do livro. Suba na sua conta em youtube.com/upload.\n\nEscola de Agentes: https://gucras0.github.io/sala-de-agentes/\nTags: escola de agentes, minetest, livro, IA, timelapse, Rubik's Cube Human Rights\n`};
}
export function drawBackground(ctx,m,{width=640,height=360,tick=0}={}){
 ctx.fillStyle='#87b5d9';ctx.fillRect(0,0,width,height);
 ctx.fillStyle='#5da24a';ctx.fillRect(0,height*.78,width,height*.22);
 if(m.enabled!==false){const w2={...m.world,cells:new Map(m.world.cells)};
   for(const v of automatonVoxels(m.automaton||createAutomaton({}),{origin:{x:0,y:11,z:0}}))
    w2.cells.set(`${v.x},${v.y},${v.z}`,v);
   drawVoxels(ctx,w2,m.players,{width,height,tick,camera:'mosca'});}
 ctx.fillStyle='#17243d';ctx.font='bold 13px system-ui';ctx.textAlign='left';
 ctx.fillText(`${(m.book?.title||'Minecraft / Minetest').slice(0,40)} · ${m.blocks.length} voxels`,12,20);
 return true;
}
export function pickVideoMime(isSupported){
 for(const mime of ['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'])
  if(isSupported?.(mime))return mime;
 return '';
}
export function timelapsePlan(events=[],{seconds=12}={}){
 const n=Math.max(1,events.length);
 return events.map((e,i)=>({at:Math.round(i/n*seconds*1000),progress:e.progress??Math.round((i+1)/n*100)}));
}
// Grava o timelapse do canvas e devolve o vídeo (MP4 se o navegador
// souber, senão WebM dito pelo nome do arquivo). Sem servidor.
export async function recordTimelapse(canvas,m,{seconds=8,draw=drawBackground,Recorder=globalThis.MediaRecorder}={}){
 if(!canvas?.captureStream||!Recorder)return null;
 const mime=pickVideoMime(t=>Recorder.isTypeSupported?.(t));
 if(!mime)return null;
 const stream=canvas.captureStream(30);
 const rec=new Recorder(stream,{mimeType:mime});const chunks=[];
 rec.ondataavailable=e=>e.data?.size&&chunks.push(e.data);
 const stopped=new Promise(r=>rec.onstop=r);
 const plan=timelapsePlan(m.events,{seconds});
 const replay={...m,blocks:[],tick:0,world:createVoxelWorld(),players:m.players.map(p=>({...p,placed:0,online:true}))};
 rec.start(200);
 const t0=Date.now();
 for(const step of plan){
  const wait=t0+step.at-Date.now();if(wait>0)await new Promise(r=>setTimeout(r,wait));
  bgEvent(replay,{phase:'traduzir',progress:step.progress});
  draw(canvas.getContext('2d'),replay,{width:canvas.width,height:canvas.height,tick:replay.tick});
 }
 await new Promise(r=>setTimeout(r,400));rec.stop();await stopped;
 const ext=mime.includes('mp4')?'mp4':'webm';
 return {blob:new Blob(chunks,{type:mime}),ext,mime};
}
// Prova de construção em larga escala: muitas partidas, todas as
// agentes, milhares de blocos citando o livro — mede tempo e teto
// de memória (chat/eventos limitados por partida).
export function scaleProof({matches=100,steps=20}={}){
 const book={nome:'prova.txt',texto:'A escola constrói em larga escala com informação do livro. Cada camada cita um trecho obrigatoriamente. Ninguém fica pra trás na obra.'};
 const t0=Date.now();let blocks=0,events=0,excerpts=0;const agents=new Set();
 for(let i=0;i<matches;i++){const m=startBackgroundMatch(book);
  for(let j=0;j<steps;j++)bgEvent(m,{phase:j===steps-1?'pronto':'traduzir',progress:(j+1)/steps*100});
  blocks+=m.blocks.length;events+=m.events.length;
  excerpts+=m.blocks.filter(b=>b.excerpt).length;
  m.blocks.forEach(b=>agents.add(b.agent));
  if(!m.done||m.chat.length>6)throw new Error('prova de escala falhou');}
 const ms=Date.now()-t0;
 return {matches,steps,blocks,events,excerpts,agents:agents.size,ms,ok:ms<3000&&excerpts===blocks&&agents.size===BG_AGENTS.length};
}
// Biblioteca de sessões: reprises anteriores ficam guardadas no
// aparelho (teto 20, sem duplicar), pra rever/baixar depois.
export function saveSessionToLibrary(list=[],session,{max=20}={}){
 if(!session?.title)return list;
 const key=s=>`${s.exportedAt||''}|${s.title}|${s.blocks?.length??s.blocks??0}`;
 const out=[session,...list.filter(s=>key(s)!==key(session))];
 return out.slice(0,max);
}
export function sessionLibrarySummary(list=[]){
 return list.map(s=>({title:s.title,exportedAt:s.exportedAt||'',
  blocks:Array.isArray(s.blocks)?s.blocks.length:(s.blocks||0),done:!!s.done}));
}
