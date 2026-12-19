import {PROVIDERS,detectProvider,stripProviderHint,localEndpoint,runSchool,classify,buildPrompt,trainSchool,memoryPrompt,examSchool,reportCard,notebookMarkdown,graduated,EXAMPLE_SCHOOL} from './escola.js?v=labs175';
// fichinhas lazy: carrega no clique
let fichinhasP=null;const carregarFichinhas=async()=>fichinhasP??=import('./fichinhas.js?v=labs175');
const carregarRegistroDia=async()=>{const m=await carregarFichinhas();return meta=>m.registrarChamadaComCapSerializado(localStorage,(meta?.provider||'')+'|'+(meta?.endpoint||''));};
const carregarConfirmarPendente=async()=>{const m=await carregarFichinhas();return id=>m.confirmarChamadaPendente(localStorage,id);};
const carregarSolicitada=async()=>{const m=await carregarFichinhas();return id=>m.marcarChamadaSolicitada(localStorage,id);};
const SPOTIFY_PLAYLIST_URL='https://open.spotify.com/playlist/4FcsvqnYYddP4p4T5T4K4C';
let fundo=null,fundoP=null;
function loadFundo(){if(fundo)return Promise.resolve(fundo);
 if(!fundoP)fundoP=import('./fundo.js?v=labs175').then(m=>fundo=m);
 return fundoP;}
const idle=fn=>{if('requestIdleCallback'in window)requestIdleCallback(fn,{timeout:2500});
 else setTimeout(fn,1200);};
export const LANGS=[['pt','Português'],['gn',"Avañe'ẽ (guarani)"],['en','English'],['es','Español'],['fr','Français'],['ar','العربية'],['da','Dansk'],['de','Deutsch'],['zh','中文'],['ja','日本語'],['ru','Русский'],['sl','Slovenščina'],['uk','Українська'],['az','Azərbaycan'],['it','Italiano'],['rm','Rumantsch'],['fa','فارسی'],['af','Afrikaans'],['zu','isiZulu'],['xh','isiXhosa'],['id','Bahasa Indonesia'],['eo','Esperanto'],['sv','Svenska'],['ga','Gaeilge'],['jv','Basa Jawa'],['zh-TW','繁體中文'],['hi','हिन्दी'],['ko','한국어'],['tr','Türkçe'],['vi','Tiếng Việt'],['th','ไทย'],['pl','Polski'],['nl','Nederlands'],['he','עברית'],['tup','Tupi (tupinambá)'],['sux','Eme-ĝir15 (sumério)'],['ms','Bahasa Melayu']];
const RTL=new Set(['ar','fa','he']);
const $=s=>document.querySelector(s);
let dict={},lang='pt';
const t=k=>dict[k]||k;
const msg=(pt,en)=>lang==='en'?en:pt; // erro legível pt/en, nunca silêncio
function saveLocal(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}
function applyDict(){
  document.documentElement.lang=lang;document.documentElement.dir=RTL.has(lang)?'rtl':'ltr';
  document.title=t('title');
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>e.placeholder=t(e.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.i18nAria)));
  document.querySelectorAll('[data-i18n-title]').forEach(e=>e.title=t(e.dataset.i18nTitle));
  renderRooms();renderStats();renderLibrary();renderSessionLibrary();renderMemory();renderVoxelSide();if($('#moreSchool')?.open)renderRoomCards();
}
let langToken=0;
// Idioma escolhido fica: dicionário que falha não apaga a escolha,
// código com região (pt-BR) não sobrescreve, abrir não grava sistema.
function normalizeLang(code){
  const raw=String(code||'').trim();if(!raw)return null;
  const exact=LANGS.find(l=>l[0]===raw);if(exact)return exact[0];
  const lower=LANGS.find(l=>l[0].toLowerCase()===raw.toLowerCase());if(lower)return lower[0];
  const base=raw.toLowerCase().split('-')[0];
  const byBase=LANGS.find(l=>l[0]===base);return byBase?byBase[0]:null;
}
async function fetchDict(code){
  for(let attempt=0;attempt<2;attempt++){
    try{const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),4000);
     const r=await fetch(`assets/i18n/${code}.json?v=labs175`,{signal:ctl.signal});
     clearTimeout(timer);
     if(!r.ok)continue;
     const loaded=await r.json();
     if(loaded&&loaded.title&&loaded.send)return loaded;
    }catch{/* tenta de novo; falhar não troca idioma nenhum */}
  }
  return null;
}
async function setLang(code,chosenByUser=false){
  const mine=++langToken; // troca rápida: só a última escolha aplica
  const wanted=normalizeLang(code);
  if(!wanted)return; // código desconhecido: nada muda, nada grava
  const loaded=await fetchDict(wanted);
  if(mine!==langToken)return; // escolha mais nova venceu a corrida
  if(!loaded){ // dicionário não veio: mantém idioma e preferência
    const sel=$('#lang');if(sel)sel.value=lang;
    const st=$('#status');
    if(st)st.textContent=msg('Não consegui carregar o idioma escolhido; mantive o atual e sua preferência continua guardada.','Could not load the chosen language; I kept the current one and your preference stays saved.');
    return;
  }
  lang=wanted;dict=loaded;
  if(chosenByUser)saveLocal('sala-lang',lang); // só escolha da pessoa grava
  const sel=$('#lang');if(sel)sel.value=lang;
  applyDict();
}
// chaves: só memória da aba, nunca localStorage
const keys={},models={},endpoints={};let projectId='';let teacherParams={};
// Último texto colado no campo único: só memória da aba (nunca
// storage), pra trocar de idioma não apagar o campo com chave ativa.
let lastKeyRaw='';
// localStorage corrompido não pode derrubar a abertura: lê com rede.
function storedList(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch{return[];}}
// Download: revogar a URL na hora cancela em Safari/mobile; espera.
function downloadBlob(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
// Copiar: clipboard pode faltar/falhar (http, permissão); tenta o
// caminho antigo e devolve false em vez de quebrar o clique.
async function copyText(text){
  try{await navigator.clipboard.writeText(text);return true;}catch{}
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
    document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch{return false;}}
function renderRooms(){
  const box=$('#rooms');if(!box)return;box.replaceChildren();
  // Um campo só: empresa detectada pelo formato da chave.
  const k=document.createElement('input');k.type='password';k.autocomplete='off';k.spellcheck=false;
  k.placeholder=t('keys');k.setAttribute('aria-label',t('keys'));k.value=lastKeyRaw;
  const status=document.createElement('p');status.className='status';status.setAttribute('aria-live','polite');
  const added=Object.keys(keys).filter(id=>keys[id]||endpoints[id]).map(id=>'✓ '+PROVIDERS[id].name);
  status.textContent=added.length?added.join(' · '):t('waiting');
  const projectField=id=>{if(!PROVIDERS[id]?.needsProjectId||box.querySelector('#watsonProject'))return;
    const e=document.createElement('input');e.id='watsonProject';
    e.placeholder=PROVIDERS[id].projectLabel||t('projectId');e.setAttribute('aria-label',e.placeholder);
    e.value=projectId;e.oninput=()=>projectId=e.value.trim();box.append(e);};
  const sync=()=>{lastKeyRaw=k.value;const raw=k.value.trim(),id=detectProvider(raw),v=stripProviderHint(raw).key;
    if(!raw)return;
    if(!id){status.textContent=msg('Não reconheci essa chave. Confira se colou inteira; se a empresa não tem formato próprio, cole com prefixo, ex.: mistral:sua-chave.','I did not recognize that key. Check you pasted it whole; if the company has no format of its own, paste with a prefix, e.g. mistral:your-key.');return;}
    const ep=localEndpoint(raw);if(ep)endpoints[id]=ep;const key=PROVIDERS[id].noKey?'':v;if(keys[id]!==key||ep){keys[id]=key;apiJoin(id).catch(()=>{});}
    status.textContent=Object.keys(keys).filter(x=>keys[x]||endpoints[x]).map(x=>'✓ '+PROVIDERS[x].name).join(' · ');
    projectField(id);};
  // Colar já dispara input: sem onpaste duplicado.
  k.oninput=sync;
  box.append(k,status);
  // Trocar de idioma recria os campos: o Project/Account ID já
  // digitado (Watson/Cloudflare) volta com o valor, sem sumir.
  for(const id of Object.keys(keys))if(keys[id]||endpoints[id])projectField(id);
  if(projectId&&!box.querySelector('#watsonProject'))
    for(const[id,p]of Object.entries(PROVIDERS))if(p.needsProjectId){projectField(id);break;}
}
function renderRoomCards(){
  const box=$('#roomsCards');if(!box)return;box.replaceChildren();
  // salas só como quadro de status, em Mais opções (sem campo por empresa)
  for(const[id,p]of Object.entries(PROVIDERS)){
    if(id==='custom')continue;
    const card=document.createElement('details');card.className='room';card.id='room-'+id;
    const sum=document.createElement('summary'),strong=document.createElement('strong');
    strong.textContent=(keys[id]||endpoints[id]?'✓ ':'')+p.name;sum.append(strong);card.append(sum);
    const tiers=document.createElement('p');tiers.className='tiers';
    for(const tier of['cheap','mid','strong']){const sp=document.createElement('span');
      sp.textContent=`${t(tier)}: ${p.tiers[tier]||'—'}`;tiers.append(sp);}
    card.append(tiers);
    const st=document.createElement('p');st.className='status';st.setAttribute('aria-live','polite');
    st.textContent=(keys[id]||endpoints[id])?'✓ '+p.name:t('waiting');card.append(st);
    box.append(card);
  }
}
function stats(){try{return JSON.parse(localStorage.getItem('sala-stats')||'{"tasks":0,"calls":0,"saved":0}');}catch{return{tasks:0,calls:0,saved:0};}}
function renderStats(){const s=stats();const e=$('#stats');if(e)e.textContent=`${t('tasks')}: ${s.tasks} · ${t('calls')}: ${s.calls} · ${t('tokensSaved')}: ${s.saved}`;}
function library(){try{return JSON.parse(localStorage.getItem('sala-library')||'[]');}catch{return[];}}
function renderLibrary(){
  const box=$('#library');if(!box)return;const items=library();box.replaceChildren();if(!items.length){const p0=document.createElement('p');p0.textContent=t('empty');box.append(p0);}
  items.forEach((it,i)=>{const d=document.createElement('div');d.className='lib-item';
    const sp=document.createElement('span');sp.textContent=String(it.task||'').slice(0,90);d.append(sp);
    const b=document.createElement('button');b.className='secondary';b.textContent=t('delete');
    b.onclick=()=>{const a=library();a.splice(i,1);saveLocal('sala-library',JSON.stringify(a));renderLibrary();};
    d.append(b);box.append(d);});
}
let lastAnswer='',lastPrompt='';
// Tela única: tarefa/livros, chave ali mesmo, um botão, resposta.
// Livros da pessoa na primeira página: texto fica no aparelho, vira
// contexto da tarefa e matéria do treino/prova. Sem upload pra nós.
let livros=[];
async function addBooks(files){
 const status=$('#booksStatus');const falhas=[];
 const {extractBookText}=await import('./livros.js?v=labs175');
 // Extração local em paralelo (ordem preservada): vários livros
 // não esperam um pelo outro; imagem sem texto falha sem fingir.
 const extracted=await Promise.all(files.map(async f=>{
  try{return{nome:f.name,texto:await extractBookText(f)};}
  catch{falhas.push(f.name);return null;}}));
 for(const l of extracted)if(l){livros=livros.filter(x=>x.nome!==l.nome);livros.push(l);}
 livros=livros.slice(-10);
 // Tetos explícitos e consistentes: o campo da tarefa usa até
 // 30000 caracteres; o que fica guardado no aparelho é um trecho
 // de até 20000 por livro e 120000 no total (cota do navegador).
 // Guardar é best-effort: se falhar, a tarefa continua igual e o
 // aviso diz que não guardou — sem fingir que salvou tudo.
 const BOOK_CODE_CHARS=30000,BOOK_SAVE_PER_BOOK=20000,BOOK_SAVE_TOTAL=120000;
 $('#code').value=livros.map(l=>'📚 '+l.nome+'\n'+l.texto).join('\n\n').slice(0,BOOK_CODE_CHARS);
 let saveBudget=BOOK_SAVE_TOTAL,truncated=false;
 const savedBooks=livros.map(l=>{const cap=Math.max(0,Math.min(BOOK_SAVE_PER_BOOK,saveBudget));
   if(l.texto.length>cap)truncated=true;saveBudget-=Math.min(cap,l.texto.length);
   return{nome:l.nome,texto:l.texto.slice(0,cap)};});
 const savedOk=saveLocal('sala-livros',JSON.stringify(savedBooks));
 if(!livros.length){if(falhas.length)status.textContent=falhas.join(', ')+': '+t('error');return;}
 $('#topic').value=livros[0].nome.replace(/\.[^.]+$/,'');
 status.textContent=t('booksAdded').replace('{0}',livros.length)
   .replace('{1}',livros.map(l=>l.nome).join(', '));
 if(truncated)status.textContent+=' · '+(lang==='en'?'only an excerpt is kept on this device (20000 chars per book)':'fica guardado só um trecho neste aparelho (20000 caracteres por livro)');
 if(!savedOk)status.textContent+=' · '+(lang==='en'?'could not keep the books on this device; the task still works':'não deu pra guardar os livros neste aparelho; a tarefa funciona igual');
 if(falhas.length)status.textContent+=' · '+falhas.join(', ')+': '+t('error');
 $('#nextOptions').hidden=false;
 bgStart(livros[0]).catch(()=>{}); // só anda se o IA Labs estiver ligado (bgStart confere)
}
function booksTopic(){return livros.map(l=>l.nome.replace(/\.[^.]+$/,'')).join(', ');}
function renderSubjects(){const e=$('#subjects');if(!e)return;e.replaceChildren();
 for(const sub of EXAMPLE_SCHOOL.subjects){const b=document.createElement('button');b.className='secondary';
  b.textContent=`${t(sub.key)} · ${t(sub.tier)}`;
  b.onclick=()=>{const topic=lang==='pt'?sub.topic:t(sub.key);$('#topic').value=topic;$('#task').value=topic;$('#moreSchool').open=true;$('#topic').scrollIntoView({behavior:'smooth'});};
  e.append(b);}}
function memory(){try{return JSON.parse(localStorage.getItem('sala-memory')||'{"examples":[],"glossary":[]}');}catch{return{examples:[],glossary:[]};}}
function recordAttempts(list=[]){const a=storedList('sala-attempts');
 a.push(...list.map(x=>({provider:x.provider,name:x.name,ok:!!x.ok,score:x.score})));saveLocal('sala-attempts',JSON.stringify(a.slice(-500)));renderReport();}
function exams(){try{return JSON.parse(localStorage.getItem('sala-exams')||'[]');}catch{return[];}}
function renderReport(){const e=$('#report');if(!e)return;const a=storedList('sala-attempts');
 const r=reportCard(a);e.textContent=r.length?r.map(x=>`${x.name}: ${x.ok}/${x.tries} (${x.rate}%)${x.avg!=null?` · ${t('score')} ${x.avg}`:''}`).join('\n'):t('empty');
 const g=$('#graduation');if(g)g.textContent=graduated({memory:memory(),exams:exams()})?`🎓 ${t('passed')} ${t('certificate')}: Sala de Agentes — ${exams().filter(x=>x.score>=7).map(x=>x.topic).join(', ')}`:t('notYet');}
function renderMemory(){const e=$('#memory');if(!e)return;const m=memory();
 e.textContent=m.glossary.length||m.examples.length?m.glossary.map(g=>`${g.term} = ${g.meaning}`).join('\n')+`\n(${m.examples.length} exemplos)`:t('empty');}
let sending=false;
async function send(){
  if(sending)return; // clique duplicado não vira chamada duplicada
  const task=$('#task').value.trim(),code=$('#code').value;
  const status=$('#status'),out=$('#answer');
  if(!task){status.textContent=msg('Escreva a tarefa primeiro — ou adicione um livro.','Write the task first — or add a book.');$('#task').focus();return;}
  sending=true;
  $('#send').disabled=true;out.textContent='';
  // Onde o tempo vai, dito na tela: a chamada direta à IA da
  // pessoa. Aqui não há servidor nosso no meio segurando nada.
  const t0=Date.now();let who='';
  const tick=()=>{const sec=Math.round((Date.now()-t0)/1000);
    status.textContent=`${t('working')}${who?' '+who:''} · ${sec}s · `+(lang==='en'?'the wait is your AI answering, direct from your browser':'a espera é a sua IA respondendo, direto do seu navegador');};
  tick();const clock=setInterval(tick,1000);
  document.querySelectorAll('.room .status').forEach(e=>e.textContent=t('waiting'));
  try{
    const registrarDia=await carregarRegistroDia();
    const res=await runSchool({task:task+memoryPrompt(memory(),task),code,difficulty:$('#difficulty').value,keys,models,endpoints,projectId,onChamada:registrarDia,onSolicitada:await carregarSolicitada(),onResultado:await carregarConfirmarPendente(),
      onEvent:ev=>{bgProgress(ev.type==='done'?'pronto':'traduzir',ev.type==='done'?90:45);if(ev.type==='start'){who=ev.model;tick();}const el=document.querySelector(`#room-${ev.provider} .status`);if(!el)return;
        el.textContent=ev.type==='start'?`${t('working')} ${ev.model}`:ev.type==='done'?`${t('done')} · ${ev.model}`:`${t('failed')} (${ev.error||t('answer')})`;
        document.querySelector(`#room-${ev.provider}`)?.classList.toggle('active',ev.type==='start');}});
    lastPrompt=buildPrompt(task,code);
    if(res.answer){
      lastAnswer=res.answer;out.textContent=res.answer;
      status.textContent=`${t('route')}: ${res.chosen.name} · ${res.chosen.model} (${t(res.chosen.tier)}) · ${res.estimate?res.estimate.tokens.total.min+'–'+res.estimate.tokens.total.max:res.tokens} ${t('estTokens')} · ${res.escalated?t('escalated'):t('firstTry')} · ${res.cached?(lang==='en'?'from this tab cache, no new call':'do cache desta aba, sem chamada nova'):Math.round((res.elapsedMs||0)/1000)+'s'}`;
      bgProgress('pronto',100);recordAttempts(res.attempts);const s=stats();s.tasks++;s.calls+=res.attempts.length;s.saved+=res.saved;
      saveLocal('sala-stats',JSON.stringify(s));renderStats();
    }else{
      out.textContent=lastPrompt;
      status.textContent=res.attempts.length?`${t('error')}: ${res.attempts.at(-1).error||''}`
        :msg('Falta chave: cole uma chave acima (uma ou várias, só nesta aba) e aperte mandar de novo. Sem chave, a resposta é este prompt pronto pra copiar e colar na IA que quiser.','Missing key: paste a key above (one or several, only in this tab) and press send again. Without a key, the answer is this ready prompt to copy and paste into any AI.');
    }
  }catch(e){status.textContent=`${t('error')}: ${e.message||e}`;}
  clearInterval(clock);sending=false;$('#send').disabled=false;
}

// Partida de pano de fundo do IA Labs: OFF em toda abertura, mesmo
// colando a API ou adicionando livro. Ligando o ON/OFF, ela roda
// atrás da interface (com livro citando trechos; sem livro, mundo
// livre devagar) e termina salvando a sessão e baixando replay
// JSON + vídeo.
let bgMatch=null,bgCanvas=null,bgTimer=null,bgSaved=false;
let voxelOn=false; // experimental OFF a cada abertura
// Lateral do delírio: cada código API é um usuário jogando, com
// personalidade única, falando a partir do livro. Só texto, sem HTML.
let voxelSideOpen=true;
function renderVoxelSide(){
 const side=$('#voxelSide');if(!side||!fundo)return;
 side.hidden=!voxelOn||!bgMatch||!voxelSideOpen;
 const bubble=$('#voxelBubble');if(bubble){bubble.hidden=!voxelOn||!bgMatch;
  bubble.setAttribute('aria-expanded',String(voxelSideOpen&&!side.hidden));
  const bc=$('#voxelBubbleCount');if(bc)bc.textContent=bgMatch?.chat?.length?String(bgMatch.chat.length):'';}
 if(side.hidden)return;
 const players=$('#voxelPlayers'),chat=$('#voxelChat');
 players.replaceChildren(...bgMatch.players.filter(pl=>pl.joined).map(pl=>{
  const li=document.createElement('li');
  const who=document.createElement('span');who.className='who';who.style.color=pl.color;
  who.textContent=`${pl.username} · ${pl.name}`;
  li.append(who,document.createTextNode(` — ${pl.personality.signature} · ${pl.placed} voxels · ⏱ ${fundo.formatPlayTime(pl.playSeconds||0)} · 🔴 ${fundo.streamerChannels(bgMatch.players,bgMatch.tick).find(c=>c.username===pl.username)?.viewers||0} assistindo (encenação)`));
  return li;}));
 const ss=$('#serverStatus');if(ss)ss.textContent=`${voxelOn?'ON':'OFF'} · bots: ${bgMatch.players.filter(pl=>pl.joined&&pl.online).length}`;
 const gb=$('#gollyBot');if(gb)gb.textContent=bgMatch.automaton?`🤖 Bot Golly (B3/S23): geração ${bgMatch.automaton.generation} · ${bgMatch.automaton.cells.size} células vivas`:'';
 chat.replaceChildren(...bgMatch.chat.map(line=>{
  const li=document.createElement('li');
  const who=document.createElement('span');who.className='who';who.style.color=line.color;
  who.textContent=line.username+': ';
  li.append(who,document.createTextNode(line.text));return li;}));
}
function bgDraw(){if(!fundo)return;if(bgCanvas&&bgMatch)fundo.drawBackground(bgCanvas.getContext('2d'),bgMatch,{width:bgCanvas.width,height:bgCanvas.height,tick:bgMatch.tick});renderVoxelSide();}
function bgCanvasEnsure(){
 if(!bgCanvas){bgCanvas=document.createElement('canvas');bgCanvas.id='bg-match';
  bgCanvas.width=640;bgCanvas.height=360;bgCanvas.setAttribute('aria-hidden','true');
  document.body.prepend(bgCanvas);}
 bgCanvas.hidden=!voxelOn;
}
function bgTimerStart(){
 clearInterval(bgTimer);
 bgTimer=setInterval(()=>{if(document.hidden||!bgMatch||bgMatch.done||!voxelOn)return;fundo.bgIdle(bgMatch);bgDraw();},9000);
}
// Com o IA Labs ligado, colar a API põe ela como jogadora no mundo.
// Com o experimental OFF (padrão de toda abertura), não começa nada.
async function apiJoin(provider){
 if(!voxelOn)return;await loadFundo();if(!voxelOn)return;
 if(!bgMatch){bgMatch=fundo.createApiMatch();bgSaved=false;
  if(livros.length)fundo.attachBook(bgMatch,livros[0]);}
 bgCanvasEnsure();
 fundo.joinApiPlayer(bgMatch,provider);bgDraw();bgTimerStart();
}
async function bgStart(book){
 if(!voxelOn)return false;await loadFundo();if(!voxelOn)return false;
 if(bgMatch){if(!fundo.attachBook(bgMatch,book))return false;bgCanvasEnsure();
  fundo.bgEvent(bgMatch,{phase:'planejar',progress:5});bgDraw();bgTimerStart();return true;}
 const m=fundo.startBackgroundMatch(book);if(!m)return false;
 bgMatch=m;bgSaved=false;
 bgCanvasEnsure();
 fundo.bgEvent(bgMatch,{phase:'planejar',progress:5});bgDraw();bgTimerStart();
 return true;
}
function bgProgress(phase,progress){if(!fundo||!bgMatch||!voxelOn)return;fundo.bgEvent(bgMatch,{phase,progress});bgDraw();
 if(bgMatch.done)bgFinish();}
async function bgFinish(){
 if(!fundo||bgSaved||!bgMatch?.done||!voxelOn)return;bgSaved=true;clearInterval(bgTimer);
 const session=fundo.bgSession(bgMatch);
 try{const diario=fundo.mergeDailyDiary(JSON.parse(localStorage.getItem('sala-diario')||'[]'),session.diary);
  saveLocal('sala-diario',JSON.stringify(diario));}catch{}
 try{saveLocal('sala-partida-sessao',JSON.stringify(session));
  const lib=fundo.saveSessionToLibrary(JSON.parse(localStorage.getItem('sala-partida-biblioteca')||'[]'),session);
  saveLocal('sala-partida-biblioteca',JSON.stringify(lib));renderSessionLibrary();}catch{}
 const dl=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);};
 dl('escola-partida-sessao.json',new Blob([JSON.stringify(session,null,2)],{type:'application/json'}));
 try{const video=await fundo.recordTimelapse(bgCanvas,bgMatch,{seconds:8});
  if(video)dl('escola-partida-replay.'+video.ext,video.blob);}catch{}
}

function renderSessionLibrary(){
 const box=$('#library');if(!box||!fundo)return; // sessões só com fundo carregado (Mais opções)
 let list=[];try{list=JSON.parse(localStorage.getItem('sala-partida-biblioteca')||'[]');}catch{}
 document.querySelectorAll('.session-lib').forEach(e=>e.remove());
 for(const item of fundo.sessionLibrarySummary(list)){
  const d=document.createElement('div');d.className='lib-item session-lib';
  const sp=document.createElement('span');
  sp.textContent=`🎬 ${item.title} · ${item.blocks} · ${String(item.exportedAt).slice(0,10)}`;
  const b=document.createElement('button');b.className='secondary';b.textContent='JSON';
  b.onclick=()=>{const s=list.find(x=>x.title===item.title&&x.exportedAt===item.exportedAt);
   downloadBlob('escola-partida-sessao.json',new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));};
  d.append(sp,b);box.append(d);}
}
async function init(){
  const sel=$('#lang');
  for(const[code,name]of LANGS){const o=document.createElement('option');o.value=code;o.textContent=name;sel.append(o);}
  sel.onchange=()=>setLang(sel.value,true);
  const sys=normalizeLang(navigator.language)||'pt';
  // Tela responde já: campo de chave e botões existem antes do
  // dicionário chegar. Antes, tudo esperava o fetch da língua
  // (até 1,5s de tela morta no Android = "não funciona").
  renderRooms();renderStats();renderLibrary();renderMemory();
  void setLang(normalizeLang((()=>{try{return localStorage.getItem('sala-lang')}catch{return null}})())||sys);
  $('#send').onclick=send;
  $('#newTask').onclick=()=>{$('#task').value='';$('#code').value='';$('#answer').textContent='';$('#status').textContent='';$('#task').focus()};
  $('#seeMinecraft').onclick=e=>{let tem=livros.length>0;
  try{tem=tem||JSON.parse(localStorage.getItem('sala-livros')||'[]').length>0;}catch{}
  if(!tem){e.preventDefault();$('#booksStatus').textContent=t('bookRequired');$('#books').focus();}};
  $('#serverToggle')?.addEventListener('click',()=>{const t=$('#voxelOn');if(t){t.checked=!t.checked;t.dispatchEvent(new Event('change'));}});
$('#streamOff')?.addEventListener('click',()=>{const t=$('#voxelOn');if(t){t.checked=false;t.dispatchEvent(new Event('change'));}});
$('#adamastorExample')?.addEventListener('click',async()=>{await loadFundo();
 if(!bgMatch)bgMatch=fundo.createApiMatch();
 if(!bgMatch.players.some(pl=>pl.joined&&pl.online))fundo.joinApiPlayer(bgMatch,'gemini');
 fundo.attachBook(bgMatch,{nome:fundo.ADAMASTOR_EXAMPLE.title,texto:fundo.ADAMASTOR_EXAMPLE.text});
 voxelOn=true;const t=$('#voxelOn');if(t)t.checked=true;fundo.setBackgroundEnabled(bgMatch,true);
 bgCanvasEnsure();fundo.bgEvent(bgMatch,{progress:15});bgTimerStart();bgDraw();});
$('#voxelBubble')?.addEventListener('click',()=>{voxelSideOpen=!voxelSideOpen;renderVoxelSide();});
const voxelToggle=$('#voxelOn');voxelToggle.checked=voxelOn;
const iaLabsOn=$('#iaLabsOn');if(iaLabsOn){iaLabsOn.checked=voxelOn;iaLabsOn.onchange=()=>{voxelToggle.checked=iaLabsOn.checked;voxelToggle.dispatchEvent(new Event('change'));};}
  voxelToggle.onchange=async()=>{voxelOn=voxelToggle.checked;const il=$('#iaLabsOn');if(il)il.checked=voxelOn;
   try{saveLocal('sala-voxel-on',voxelOn?'1':'0');}catch{}
   if(voxelOn){await loadFundo();if(!voxelOn)return;$('#moreSchool').open=true;}
   if(bgMatch&&fundo)fundo.setBackgroundEnabled(bgMatch,voxelOn);
   if(!voxelOn){clearInterval(bgTimer);if(bgCanvas)bgCanvas.hidden=true;
    if(bgMatch&&fundo)try{const diario=fundo.mergeDailyDiary(JSON.parse(localStorage.getItem('sala-diario')||'[]'),fundo.bgSession(bgMatch).diary);
     saveLocal('sala-diario',JSON.stringify(diario));}catch{}
    renderVoxelSide();}
   else{ // ON sem livro: mundo/stream ligam mesmo assim
    if(!bgMatch){bgMatch=fundo.createApiMatch();bgSaved=false;
     if(livros.length)fundo.attachBook(bgMatch,livros[0]);}
    bgCanvasEnsure();bgDraw();bgTimerStart();}};
  $('#books').onchange=e=>addBooks([...e.target.files]);
  $('#moreSchool').addEventListener('toggle',e=>{if(!e.target.open)return;
    renderRoomCards();renderReport();renderMemory();
    loadFundo().then(()=>renderSessionLibrary()).catch(()=>{});});
 try{livros=JSON.parse(localStorage.getItem('sala-livros')||'[]');
  if(livros.length)$('#nextOptions').hidden=false;}catch{}
 // IA Labs OFF na abertura: nada de fundo/voxel carrega aqui.
  $('#optTrainBooks').onclick=()=>{$('#topic').value=booksTopic();$('#moreSchool').open=true;$('#train').scrollIntoView({behavior:'smooth'});$('#train').click();};
  $('#optAskBooks').onclick=()=>{$('#task').value=t('askBooks')+': '+booksTopic();$('#send').focus();};
  $('#optExamBooks').onclick=()=>{$('#topic').value=booksTopic();$('#moreSchool').open=true;$('#exam').scrollIntoView({behavior:'smooth'});$('#exam').click();};
  $('#example').onclick=()=>{$('#task').value=t('exampleTask');$('#code').value='function soma(a,b){return a+b}';send();};
  $('#copy').onclick=async()=>{$('#status').textContent=await copyText(lastAnswer||$('#answer').textContent)?t('copied'):t('error');};
  $('#copyPrompt').onclick=async()=>{$('#status').textContent=await copyText(lastPrompt||buildPrompt($('#task').value,$('#code').value))?t('copied'):t('error');};
  $('#saveTask').onclick=()=>{const a=library();a.unshift({task:$('#task').value,code:$('#code').value,at:Date.now()});saveLocal('sala-library',JSON.stringify(a.slice(0,200)));renderLibrary();};
  $('#train').onclick=async()=>{const topic=$('#topic').value.trim();
  if(!topic){$('#trainStatus').textContent=msg('Falta a matéria: escreva o assunto ou adicione um livro na tela principal primeiro.','Missing subject: write the topic or add a book on the main screen first.');$('#topic').focus();return;}
  if(!Object.keys(keys).some(id=>keys[id]||endpoints[id])){
    $('#trainStatus').textContent=msg('Falta chave: cole uma chave na tela principal (uma ou várias, só nesta aba). Sem chave não há treino — a aluna e a professora são IAs de verdade, com a sua chave.','Missing key: paste a key on the main screen (one or several, only in this tab). Without a key there is no training — student and teacher are real AIs, using your key.');
    $('#moreSchool').open=false;document.querySelector('#rooms input')?.focus();return;}
  $('#train').disabled=true;$('#trainStatus').textContent=t('working');
  const ev=ev=>{const el=document.querySelector(`#room-${ev.provider} .status`);if(el)el.textContent=ev.type==='start'?`${t('working')} ${ev.model}`:ev.type==='done'?t('done'):t('failed');};
  try{const r=await trainSchool({topic,keys,models,endpoints,projectId,onEvent:ev,onChamada:await carregarRegistroDia(),onSolicitada:await carregarSolicitada(),onResultado:await carregarConfirmarPendente(),teacherParams});
   $('#studentOut').textContent=r.student.answer||r.prompt||'';
   $('#teacherOut').textContent=r.teacher?.answer||t('noKey');
   if(r.example){const m=memory();m.examples.push(r.example);
     for(const g of r.learned)if(!m.glossary.some(x=>x.term.toLowerCase()===g.term.toLowerCase()))m.glossary.push(g);
     saveLocal('sala-memory',JSON.stringify({examples:m.examples.slice(-50),glossary:m.glossary.slice(-300)}));renderMemory();}
   $('#learned').textContent=r.learned.map(g=>`${g.term} = ${g.meaning}`).join('\n')||t('empty');
   $('#trainStatus').textContent=r.teacher?.answer?msg('Pronto: a professora corrigiu a aluna e o aprendido entrou na memória.','Done: the teacher corrected the student and what was learned entered memory.'):msg('A professora não respondeu: confira a chave e tente de novo.','The teacher did not answer: check the key and try again.');
  }catch(e){$('#trainStatus').textContent=`${t('error')}: ${e.message||e}`;}
  $('#train').disabled=false;};
  document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{const n=b.dataset.pg;$('#task').value=t('pg'+n+'Task');$('#topic').value=t('pg'+n);$('#moreSchool').open=false;$('#task').focus();});
$('#loadExample').onclick=()=>{renderSubjects();const topic=lang==='pt'?EXAMPLE_SCHOOL.subjects[0].topic:t(EXAMPLE_SCHOOL.subjects[0].key);$('#topic').value=topic;$('#task').value=topic;};
  $('#exam').onclick=async()=>{const topic=$('#topic').value.trim();
  if(!topic){$('#examStatus').textContent=msg('Falta a matéria: escreva o assunto ou adicione um livro na tela principal primeiro.','Missing subject: write the topic or add a book on the main screen first.');$('#topic').focus();return;}
  if(!Object.keys(keys).some(id=>keys[id]||endpoints[id])){
    $('#examStatus').textContent=msg('Falta chave: cole uma chave na tela principal (uma ou várias, só nesta aba). Sem chave não há prova.','Missing key: paste a key on the main screen (one or several, only in this tab). Without a key there is no exam.');
    $('#moreSchool').open=false;document.querySelector('#rooms input')?.focus();return;}
  $('#exam').disabled=true;$('#examStatus').textContent=t('working');
  const ev=ev=>{const el=document.querySelector(`#room-${ev.provider} .status`);if(el)el.textContent=ev.type==='start'?`${t('working')} ${ev.model}`:ev.type==='done'?t('done'):t('failed');};
  try{const r=await examSchool({topic,keys,models,endpoints,projectId,onEvent:ev,onChamada:await carregarRegistroDia(),onSolicitada:await carregarSolicitada(),onResultado:await carregarConfirmarPendente(),teacherParams});
   $('#examOut').textContent=[r.questions?.answer,r.answers?.answer,r.grading?.answer].filter(Boolean).join('\n\n')||r.prompt||t('noKey');
   recordAttempts([...(r.questions?.attempts||[]),...(r.answers?.attempts||[]),...(r.grading?.attempts||[])]);
   if(r.score!=null){const a=exams();a.push({topic,score:r.score,grading:r.grading.answer,at:Date.now()});saveLocal('sala-exams',JSON.stringify(a.slice(-100)));}
   $('#examStatus').textContent=r.score!=null?`${t('score')}: ${r.score}/10 ${r.score>=7?'· '+t('passed'):''}`:t('noKey');renderReport();
  }catch(e){$('#examStatus').textContent=`${t('error')}: ${e.message||e}`;}
  $('#exam').disabled=false;};
  $('#downloadNotebook').onclick=()=>{const md=notebookMarkdown({memory:memory(),exams:exams(),report:reportCard(storedList('sala-attempts'))});
   downloadBlob('caderno-sala-de-agentes.md',new Blob([md],{type:'text/markdown'}));};
  $('#clearMemory').onclick=()=>{if(!confirm('Apagar memória?'))return;localStorage.removeItem('sala-memory');renderMemory();};
  $('#clearStats').onclick=()=>{if(!confirm('Apagar estatísticas?'))return;localStorage.removeItem('sala-stats');renderStats();};
  $('#spotify').href=SPOTIFY_PLAYLIST_URL;
  {const mt=$('#musicOn');try{mt.checked=localStorage.getItem('sala-musica-on')!=='0'}catch{}
   let music=null,musicP=null;
   const loadMusic=()=>{if(music||musicP||!mt.checked)return;
     musicP=import('./musica.js?v=labs175').then(m=>{music=m.createMusic({bgMount:$('#music'),enabled:mt.checked,consent:localStorage.getItem('sala-musica-on')=='1'});music.setEnabled(mt.checked);}).catch(()=>{});};
   mt.onchange=()=>{try{saveLocal('sala-musica-on',mt.checked?'1':'0')}catch{}
     if(mt.checked){loadMusic();music?.setEnabled(true,true);}else music?.setEnabled(false);};
   // Fora do caminho crítico: player do YouTube só no idle ou na
   // primeira interação — a tela abre e rola sem ele.
   if(mt.checked){idle(loadMusic);
     const first=()=>{window.__interacted=true;loadMusic();
       for(const ev of['pointerdown','keydown'])window.removeEventListener(ev,first);};
     for(const ev of['pointerdown','keydown'])window.addEventListener(ev,first,{passive:true});}}
  const rc=$('#repairCache');if(rc)rc.onclick=async()=>{const m=await import('./qualidade.js?v=labs175');await m.repairCache(window.caches,['sala-agentes-']);location.reload()};
  import('./atualizacao.js?v=labs175').then(m=>m.vigiarAtualizacao()).catch(()=>{});
  {const fs=document.querySelector('#freeSearch');if(fs)fs.oninput=()=>{const q=fs.value.toLowerCase();document.querySelectorAll('#freeIndex li').forEach(li=>li.hidden=!li.dataset.free.includes(q));};}
  // Upload de parâmetros do professor: vale nas chamadas da
  // professora (treino/prova). Chave de API no arquivo é ignorada.
  {const f=document.querySelector('#teacherParamsFile');
   if(f)f.onchange=async()=>{const file=f.files?.[0];if(!file)return;
    const{parseTeacherParams}=await loadFundo();const{params,ignored}=parseTeacherParams(await file.text());teacherParams=params;
    const st=document.querySelector('#teacherParamsStatus');
    if(st)st.textContent=JSON.stringify(params)+(ignored.length?' · ignorado: '+ignored.join(', '):'');};}
}
init();
