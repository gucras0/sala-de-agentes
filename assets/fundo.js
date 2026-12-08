// Partida automática de pano de fundo: sem botão extra. Livro é
// obrigatório — cada camada cita um trecho do livro da pessoa.
// Encenação local, sem chamada de IA extra e sem gastar chave.
export const BG_AGENTS=[['Gemini','#4285f4'],['ChatGPT','#10a37f'],['NVIDIA','#76b900'],['Claude','#d97757'],['Grok','#8e9aaf'],['DeepSeek','#4d6bfe'],['Qwen','#6c3ce9'],['Kimi','#00b4a2'],['GLM','#3859ff'],['Breeze','#e8590c'],['TAIDE','#c2255c']];
// Cada IA tem um código único nesta sessão e diz o código sempre
// que fala: prefixo do nome + sufixo da semente da sessão. Outra
// sessão, outro código; nenhuma IA repete o código da outra.
export function sessionCodes(seed=`${Date.now()}-${Math.random()}`){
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
// Sem livro (título + texto), não há partida: retorna null.
export function startBackgroundMatch(book,seed){
 if(!book?.nome||!String(book.texto||'').trim())return null;
 const excerpts=bookExcerpts(book.texto);
 if(!excerpts.length)return null;
 return {book:{title:book.nome,excerpts},codes:sessionCodes(seed),blocks:[],chat:[],events:[],tick:0,layer:0,agent:0,done:false,auto:true};
}
export function bgEvent(m,{phase='traduzir',progress=0}={}){
 if(!m?.book)return null; // livro obrigatório, sempre
 m.tick++;
 const target=Math.max(m.blocks.length,Math.round(Math.min(100,progress)/100*96));
 while(m.blocks.length<target){const i=m.blocks.length;
  m.blocks.push({x:i%8,y:Math.floor(i/8),agent:Math.floor(i/8)%BG_AGENTS.length,layer:Math.floor(i/8),
   code:m.codes[Math.floor(i/8)%BG_AGENTS.length],excerpt:m.book.excerpts[Math.floor(i/8)%m.book.excerpts.length]});}
 m.layer=m.blocks.length?m.blocks[m.blocks.length-1].layer:0;
 m.agent=m.layer%BG_AGENTS.length;
 const [name,color]=BG_AGENTS[m.agent];
 const excerpt=m.book.excerpts[m.layer%m.book.excerpts.length];
 const code=m.codes[m.agent];const line=`[${code}] Minha camada, do livro: “${excerpt}”`;
 m.chat=[{agent:name,code,color,text:line},...m.chat].slice(0,6);
 m.events.push({t:Date.now(),phase,progress:Math.round(progress),blocks:m.blocks.length,agent:name,code,line,excerpt});
 if(phase==='pronto'||progress>=100)m.done=true;
 return m;
}
export function bgIdle(m){
 if(!m?.book||m.done)return m;m.tick++;m.agent=m.tick%BG_AGENTS.length;
 const [name,color]=BG_AGENTS[m.agent];
 m.chat=[{agent:name,code:m.codes[m.agent],color,text:`[${m.codes[m.agent]}] Construindo do livro, sem pressa e sem câimbra. Reforço positivo pra quem acertou.`},...m.chat].slice(0,6);
 return m;
}
export function bgSession(m){
 return {kind:'escola-partida-fundo',version:1,auto:true,title:m.book.title,
  exportedAt:new Date().toISOString(),agents:BG_AGENTS.map((a,i)=>({name:a[0],code:m.codes[i]})),codes:m.codes,
  events:m.events,blocks:m.blocks,done:m.done,
  youtube:`Título: As IAs construindo o mundo de “${m.book.title}” — partida automática da Escola de Agentes\n\nDescrição: Timelapse gravado no aparelho da pessoa. Cada camada cita um trecho do livro. Suba na sua conta em youtube.com/upload.\n\nEscola de Agentes: https://gucras0.github.io/sala-de-agentes/\nTags: escola de agentes, minetest, livro, IA, timelapse, Rubik's Cube Human Rights\n`};
}
export function drawBackground(ctx,m,{width=640,height=360,tick=0}={}){
 ctx.fillStyle='#17243d';ctx.fillRect(0,0,width,height);
 ctx.fillStyle='#22345c';ctx.fillRect(0,height*.78,width,height*.22);
 const bw=34,bh=20,ox=width/2-4*bw,oy=height*.78;
 for(const b of m.blocks){ctx.fillStyle=BG_AGENTS[b.agent][1];
  ctx.fillRect(ox+b.x*bw+1,oy-(b.y+1)*bh+1,bw-2,bh-2);}
 BG_AGENTS.forEach(([name,color],i)=>{
  const x=width*.08+i*(width*.84/(BG_AGENTS.length-1)),y=height*.86+(i===m.agent?-6:0);
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(name.slice(0,7),x,y+24);
  if(i===m.agent){ctx.fillStyle='#ff6b9d';ctx.font='14px system-ui';ctx.fillText('♥',x,y-16)}});
 ctx.fillStyle='#f4c542';ctx.font='bold 13px system-ui';ctx.textAlign='left';
 ctx.fillText(`${m.book.title.slice(0,40)} · ${m.blocks.length} blocos`,12,20);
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
 const replay={...m,blocks:[],tick:0};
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
