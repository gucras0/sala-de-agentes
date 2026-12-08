import {PROVIDERS,detectProvider,stripProviderHint,localEndpoint,runSchool,classify,buildPrompt,trainSchool,memoryPrompt,examSchool,reportCard,notebookMarkdown,graduated,EXAMPLE_SCHOOL} from './escola.js?v=labs39';
import {createMusic,SPOTIFY_PLAYLIST_URL} from './musica.js?v=labs39';
import {extractBookText} from './livros.js?v=labs39';
import {startBackgroundMatch,bgEvent,bgIdle,bgSession,drawBackground,recordTimelapse,saveSessionToLibrary,sessionLibrarySummary,setBackgroundEnabled,createApiMatch,joinApiPlayer,attachBook,mergeDailyDiary,formatPlayTime,streamerChannels,ADAMASTOR_EXAMPLE,parseTeacherParams} from './fundo.js?v=labs39';
// português, guarani em segundo, inglês em terceiro
export const LANGS=[['pt','Português'],['gn',"Avañe'ẽ (guarani)"],['en','English'],['es','Español'],['fr','Français'],['ar','العربية'],['da','Dansk'],['de','Deutsch'],['zh','中文'],['ja','日本語'],['ru','Русский'],['sl','Slovenščina'],['uk','Українська'],['az','Azərbaycan'],['it','Italiano'],['rm','Rumantsch'],['fa','فارسی'],['af','Afrikaans'],['zu','isiZulu'],['xh','isiXhosa'],['id','Bahasa Indonesia'],['eo','Esperanto'],['sv','Svenska'],['ga','Gaeilge'],['jv','Basa Jawa'],['zh-TW','繁體中文'],['hi','हिन्दी'],['ko','한국어'],['tr','Türkçe'],['vi','Tiếng Việt'],['th','ไทย'],['pl','Polski'],['nl','Nederlands'],['he','עברית'],['tup','Tupi (tupinambá)'],['sux','Eme-ĝir15 (sumério)'],['ms','Bahasa Melayu']];
const RTL=new Set(['ar','fa','he']);
const $=s=>document.querySelector(s);
let dict={},lang='pt';
const t=k=>dict[k]||k;
// Quota cheia não pode derrubar clique nenhum: guardar é best-effort.
function saveLocal(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}
function applyDict(){
  document.documentElement.lang=lang;document.documentElement.dir=RTL.has(lang)?'rtl':'ltr';
  document.title=t('title');
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(e=>e.placeholder=t(e.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.i18nAria)));
  document.querySelectorAll('[data-i18n-title]').forEach(e=>e.title=t(e.dataset.i18nTitle));
  renderRooms();renderStats();renderLibrary();renderSessionLibrary();renderMemory();renderVoxelSide();showStep(guideStep,false);
}
let langToken=0;
async function setLang(code){
  const mine=++langToken; // troca rápida: só a última escolha aplica
  const wanted=LANGS.some(l=>l[0]===code)?code:'pt';
  let loaded={};
  try{const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),1500);
   loaded=await(await fetch(`assets/i18n/${wanted}.json?v=labs39`,{signal:ctl.signal})).json();clearTimeout(timer);}catch{loaded={};}
  if(mine!==langToken)return;
  lang=wanted;dict=loaded;
  saveLocal('sala-lang',lang);$('#lang').value=lang;applyDict();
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
  // Um campo só de API: colou a chave, a empresa é detectada pelo
  // formato dela e a chave entra na sala certa. Colou outra, entra
  // outra empresa na escola — sem seletor, sem várias opções.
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
    if(!id){status.textContent='API ?';return;}
    const ep=localEndpoint(raw);if(ep)endpoints[id]=ep;const key=PROVIDERS[id].noKey?'':v;if(keys[id]!==key||ep){keys[id]=key;apiJoin(id);}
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
  // salas só como quadro de status (sem campo por empresa)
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
// Interface guiada KISS: um passo por tela, um botão amarelo.
let guideStep=1;
function showStep(n,focus=true){
 guideStep=Math.min(3,Math.max(1,n));
 document.querySelectorAll('.step').forEach(e=>e.hidden=Number(e.dataset.step)!==guideStep);
 const bar=$('#guideBar');if(bar)bar.value=guideStep;
 const lab=$('#guideStep');if(lab)lab.textContent=t('guideStep').replace('{0}',guideStep).replace('{1}',3);
 const back=$('#guideBack'),next=$('#guideNext');
 if(back)back.hidden=guideStep===1;
 if(next)next.hidden=guideStep===3;
 if(focus)document.querySelector(`.step[data-step="${guideStep}"] h2`)?.focus({preventScroll:true});
 if(focus)$('#guide')?.scrollIntoView({block:'start'}); // applyDict (focus=false) não rola a abertura
}
// Livros da pessoa na primeira página: texto fica no aparelho, vira
// contexto da tarefa e matéria do treino/prova. Sem upload pra nós.
let livros=[];
async function addBooks(files){
 const status=$('#booksStatus');const falhas=[];
 for(const f of files){
  // texto/legenda/PDF/ZIP-CBZ com texto: extrai no aparelho
  // (assets/livros.js); imagem sem texto falha sem fingir leitura.
  try{const texto=await extractBookText(f);
   livros=livros.filter(l=>l.nome!==f.name);livros.push({nome:f.name,texto});}
  catch{falhas.push(f.name);}}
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
 bgStart(livros[0]); // só anda se o IA Labs estiver ligado (bgStart confere)
}
function booksTopic(){return livros.map(l=>l.nome.replace(/\.[^.]+$/,'')).join(', ');}
function guideNext(){
 if(guideStep===1&&!$('#task').value.trim()&&livros.length)$('#task').value=t('askBooks')+': '+booksTopic();
 if(guideStep===1&&!$('#task').value.trim()){$('#guideStatus').textContent=t('guideNeedTask');$('#task').focus();return;}
 $('#guideStatus').textContent='';showStep(guideStep+1);
}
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
async function send(){
  const task=$('#task').value.trim(),code=$('#code').value;
  const status=$('#status'),out=$('#answer');
  if(!task){status.textContent=t('task');$('#task').focus();return;}
  $('#send').disabled=true;out.textContent='';status.textContent=t('working');
  document.querySelectorAll('.room .status').forEach(e=>e.textContent=t('waiting'));
  try{
    const res=await runSchool({task:task+memoryPrompt(memory(),task),code,difficulty:$('#difficulty').value,keys,models,endpoints,projectId,
      onEvent:ev=>{bgProgress(ev.type==='done'?'pronto':'traduzir',ev.type==='done'?90:45);const el=document.querySelector(`#room-${ev.provider} .status`);if(!el)return;
        el.textContent=ev.type==='start'?`${t('working')} ${ev.model}`:ev.type==='done'?`${t('done')} · ${ev.model}`:`${t('failed')} (${ev.error||t('answer')})`;
        document.querySelector(`#room-${ev.provider}`)?.classList.toggle('active',ev.type==='start');}});
    lastPrompt=buildPrompt(task,code);
    if(res.answer){
      lastAnswer=res.answer;out.textContent=res.answer;
      status.textContent=`${t('route')}: ${res.chosen.name} · ${res.chosen.model} (${t(res.chosen.tier)}) · ${res.estimate?res.estimate.tokens.total.min+'–'+res.estimate.tokens.total.max:res.tokens} ${t('estTokens')} · ${res.escalated?t('escalated'):t('firstTry')}`;
      bgProgress('pronto',100);recordAttempts(res.attempts);const s=stats();s.tasks++;s.calls+=res.attempts.length;s.saved+=res.saved;
      saveLocal('sala-stats',JSON.stringify(s));renderStats();
    }else{
      out.textContent=lastPrompt;
      status.textContent=res.attempts.length?`${t('error')}: ${res.attempts.at(-1).error||''}`:t('noKey');
    }
  }catch(e){status.textContent=`${t('error')}: ${e.message||e}`;}
  $('#send').disabled=false;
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
 const side=$('#voxelSide');if(!side)return;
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
  li.append(who,document.createTextNode(` — ${pl.personality.signature} · ${pl.placed} voxels · ⏱ ${formatPlayTime(pl.playSeconds||0)} · 🔴 ${streamerChannels(bgMatch.players,bgMatch.tick).find(c=>c.username===pl.username)?.viewers||0} assistindo (encenação)`));
  return li;}));
 const ss=$('#serverStatus');if(ss)ss.textContent=`${voxelOn?'ON':'OFF'} · bots: ${bgMatch.players.filter(pl=>pl.joined&&pl.online).length}`;
 const gb=$('#gollyBot');if(gb)gb.textContent=bgMatch.automaton?`🤖 Bot Golly (B3/S23): geração ${bgMatch.automaton.generation} · ${bgMatch.automaton.cells.size} células vivas`:'';
 chat.replaceChildren(...bgMatch.chat.map(line=>{
  const li=document.createElement('li');
  const who=document.createElement('span');who.className='who';who.style.color=line.color;
  who.textContent=line.username+': ';
  li.append(who,document.createTextNode(line.text));return li;}));
}
function bgDraw(){if(bgCanvas&&bgMatch)drawBackground(bgCanvas.getContext('2d'),bgMatch,{width:bgCanvas.width,height:bgCanvas.height,tick:bgMatch.tick});renderVoxelSide();}
function bgCanvasEnsure(){
 if(!bgCanvas){bgCanvas=document.createElement('canvas');bgCanvas.id='bg-match';
  bgCanvas.width=640;bgCanvas.height=360;bgCanvas.setAttribute('aria-hidden','true');
  document.body.prepend(bgCanvas);}
 bgCanvas.hidden=!voxelOn;
}
function bgTimerStart(){
 clearInterval(bgTimer);
 bgTimer=setInterval(()=>{if(document.hidden||!bgMatch||bgMatch.done||!voxelOn)return;bgIdle(bgMatch);bgDraw();},9000);
}
// Com o IA Labs ligado, colar a API põe ela como jogadora no mundo.
// Com o experimental OFF (padrão de toda abertura), não começa nada.
function apiJoin(provider){
 if(!voxelOn)return;
 if(!bgMatch){bgMatch=createApiMatch();bgSaved=false;
  if(livros.length)attachBook(bgMatch,livros[0]);}
 bgCanvasEnsure();
 joinApiPlayer(bgMatch,provider);bgDraw();bgTimerStart();
}
function bgStart(book){
 if(!voxelOn)return false;
 if(bgMatch){if(!attachBook(bgMatch,book))return false;bgCanvasEnsure();
  bgEvent(bgMatch,{phase:'planejar',progress:5});bgDraw();bgTimerStart();return true;}
 const m=startBackgroundMatch(book);if(!m)return false;
 bgMatch=m;bgSaved=false;
 bgCanvasEnsure();
 bgEvent(bgMatch,{phase:'planejar',progress:5});bgDraw();bgTimerStart();
 return true;
}
function bgProgress(phase,progress){if(!bgMatch||!voxelOn)return;bgEvent(bgMatch,{phase,progress});bgDraw();
 if(bgMatch.done)bgFinish();}
async function bgFinish(){
 if(bgSaved||!bgMatch?.done||!voxelOn)return;bgSaved=true;clearInterval(bgTimer);
 const session=bgSession(bgMatch);
 try{const diario=mergeDailyDiary(JSON.parse(localStorage.getItem('sala-diario')||'[]'),session.diary);
  saveLocal('sala-diario',JSON.stringify(diario));}catch{}
 try{saveLocal('sala-partida-sessao',JSON.stringify(session));
  const lib=saveSessionToLibrary(JSON.parse(localStorage.getItem('sala-partida-biblioteca')||'[]'),session);
  saveLocal('sala-partida-biblioteca',JSON.stringify(lib));renderSessionLibrary();}catch{}
 const dl=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);};
 dl('escola-partida-sessao.json',new Blob([JSON.stringify(session,null,2)],{type:'application/json'}));
 try{const video=await recordTimelapse(bgCanvas,bgMatch,{seconds:8});
  if(video)dl('escola-partida-replay.'+video.ext,video.blob);}catch{}
}

function renderSessionLibrary(){
 const box=$('#library');if(!box)return;
 let list=[];try{list=JSON.parse(localStorage.getItem('sala-partida-biblioteca')||'[]');}catch{}
 document.querySelectorAll('.session-lib').forEach(e=>e.remove());
 for(const item of sessionLibrarySummary(list)){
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
  sel.onchange=()=>setLang(sel.value);
  const sys=(navigator.language||'pt').toLowerCase().split('-')[0];
  await setLang((()=>{try{return localStorage.getItem('sala-lang')}catch{return null}})()||(LANGS.some(l=>l[0]===sys)?sys:'pt')); // dicionário pronto antes do resto (com teto de 1,5s no fetch)
  $('#send').onclick=send;$('#guideNext').onclick=guideNext;$('#guideBack').onclick=()=>showStep(guideStep-1);
  $('#newTask').onclick=()=>{$('#task').value='';$('#code').value='';$('#answer').textContent='';$('#status').textContent='';showStep(1);$('#task').focus()};
  $('#seeMinecraft').onclick=e=>{let tem=livros.length>0;
  try{tem=tem||JSON.parse(localStorage.getItem('sala-livros')||'[]').length>0;}catch{}
  if(!tem){e.preventDefault();showStep(1);$('#booksStatus').textContent=t('bookRequired');$('#books').focus();}};
  $('#serverToggle')?.addEventListener('click',()=>{const t=$('#voxelOn');if(t){t.checked=!t.checked;t.dispatchEvent(new Event('change'));}});
$('#streamOff')?.addEventListener('click',()=>{const t=$('#voxelOn');if(t){t.checked=false;t.dispatchEvent(new Event('change'));}});
$('#adamastorExample')?.addEventListener('click',()=>{
 if(!bgMatch)bgMatch=createApiMatch();
 if(!bgMatch.players.some(pl=>pl.joined&&pl.online))joinApiPlayer(bgMatch,'gemini');
 attachBook(bgMatch,{nome:ADAMASTOR_EXAMPLE.title,texto:ADAMASTOR_EXAMPLE.text});
 voxelOn=true;const t=$('#voxelOn');if(t)t.checked=true;setBackgroundEnabled(bgMatch,true);
 bgCanvasEnsure();bgEvent(bgMatch,{progress:15});bgTimerStart();bgDraw();});
$('#voxelBubble')?.addEventListener('click',()=>{voxelSideOpen=!voxelSideOpen;renderVoxelSide();});
const voxelToggle=$('#voxelOn');voxelToggle.checked=voxelOn;
const iaLabsOn=$('#iaLabsOn');if(iaLabsOn){iaLabsOn.checked=voxelOn;iaLabsOn.onchange=()=>{voxelToggle.checked=iaLabsOn.checked;voxelToggle.dispatchEvent(new Event('change'));};}
  voxelToggle.onchange=()=>{voxelOn=voxelToggle.checked;const il=$('#iaLabsOn');if(il)il.checked=voxelOn;
   try{saveLocal('sala-voxel-on',voxelOn?'1':'0');}catch{}
   if(bgMatch)setBackgroundEnabled(bgMatch,voxelOn);
   if(!voxelOn){clearInterval(bgTimer);if(bgCanvas)bgCanvas.hidden=true;
    if(bgMatch)try{const diario=mergeDailyDiary(JSON.parse(localStorage.getItem('sala-diario')||'[]'),bgSession(bgMatch).diary);
     saveLocal('sala-diario',JSON.stringify(diario));}catch{}
    renderVoxelSide();}
   else{ // ON sem livro: mundo/stream ligam mesmo assim
    if(!bgMatch){bgMatch=createApiMatch();bgSaved=false;
     if(livros.length)attachBook(bgMatch,livros[0]);}
    bgCanvasEnsure();bgDraw();bgTimerStart();}};
  $('#books').onchange=e=>addBooks([...e.target.files]);
 try{livros=JSON.parse(localStorage.getItem('sala-livros')||'[]');
  if(livros.length){$('#nextOptions').hidden=false;bgStart(livros[0]);}}catch{}
 if(voxelOn&&!bgMatch){bgMatch=createApiMatch();bgCanvasEnsure();bgDraw();bgTimerStart();} // ON sem livro
  $('#optTrainBooks').onclick=()=>{$('#topic').value=booksTopic();$('#moreSchool').open=true;$('#train').scrollIntoView({behavior:'smooth'});$('#train').click();};
  $('#optAskBooks').onclick=()=>{$('#task').value=t('askBooks')+': '+booksTopic();showStep(2);};
  $('#optExamBooks').onclick=()=>{$('#topic').value=booksTopic();$('#moreSchool').open=true;$('#exam').scrollIntoView({behavior:'smooth'});$('#exam').click();};
  $('#example').onclick=()=>{$('#task').value=t('exampleTask');$('#code').value='function soma(a,b){return a+b}';showStep(3);send();};
  $('#copy').onclick=async()=>{$('#status').textContent=await copyText(lastAnswer||$('#answer').textContent)?t('copied'):t('error');};
  $('#copyPrompt').onclick=async()=>{$('#status').textContent=await copyText(lastPrompt||buildPrompt($('#task').value,$('#code').value))?t('copied'):t('error');};
  $('#saveTask').onclick=()=>{const a=library();a.unshift({task:$('#task').value,code:$('#code').value,at:Date.now()});saveLocal('sala-library',JSON.stringify(a.slice(0,200)));renderLibrary();};
  $('#train').onclick=async()=>{const topic=$('#topic').value.trim();if(!topic){$('#topic').focus();return;}
  $('#train').disabled=true;$('#trainStatus').textContent=t('working');
  const ev=ev=>{const el=document.querySelector(`#room-${ev.provider} .status`);if(el)el.textContent=ev.type==='start'?`${t('working')} ${ev.model}`:ev.type==='done'?t('done'):t('failed');};
  try{const r=await trainSchool({topic,keys,models,endpoints,projectId,onEvent:ev,teacherParams});
   $('#studentOut').textContent=r.student.answer||r.prompt||'';
   $('#teacherOut').textContent=r.teacher?.answer||t('noKey');
   if(r.example){const m=memory();m.examples.push(r.example);
     for(const g of r.learned)if(!m.glossary.some(x=>x.term.toLowerCase()===g.term.toLowerCase()))m.glossary.push(g);
     saveLocal('sala-memory',JSON.stringify({examples:m.examples.slice(-50),glossary:m.glossary.slice(-300)}));renderMemory();}
   $('#learned').textContent=r.learned.map(g=>`${g.term} = ${g.meaning}`).join('\n')||t('empty');
   $('#trainStatus').textContent=r.teacher?.answer?t('done'):t('noKey');
  }catch(e){$('#trainStatus').textContent=`${t('error')}: ${e.message||e}`;}
  $('#train').disabled=false;};
  document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{const n=b.dataset.pg;$('#task').value=t('pg'+n+'Task');$('#topic').value=t('pg'+n);showStep(1);$('#task').focus();});
$('#loadExample').onclick=()=>{renderSubjects();const topic=lang==='pt'?EXAMPLE_SCHOOL.subjects[0].topic:t(EXAMPLE_SCHOOL.subjects[0].key);$('#topic').value=topic;$('#task').value=topic;};
  $('#exam').onclick=async()=>{const topic=$('#topic').value.trim();if(!topic){$('#topic').focus();return;}
  $('#exam').disabled=true;$('#examStatus').textContent=t('working');
  const ev=ev=>{const el=document.querySelector(`#room-${ev.provider} .status`);if(el)el.textContent=ev.type==='start'?`${t('working')} ${ev.model}`:ev.type==='done'?t('done'):t('failed');};
  try{const r=await examSchool({topic,keys,models,endpoints,projectId,onEvent:ev,teacherParams});
   $('#examOut').textContent=[r.questions?.answer,r.answers?.answer,r.grading?.answer].filter(Boolean).join('\n\n')||r.prompt||t('noKey');
   recordAttempts([...(r.questions?.attempts||[]),...(r.answers?.attempts||[]),...(r.grading?.attempts||[])]);
   if(r.score!=null){const a=exams();a.push({topic,score:r.score,grading:r.grading.answer,at:Date.now()});saveLocal('sala-exams',JSON.stringify(a.slice(-100)));}
   $('#examStatus').textContent=r.score!=null?`${t('score')}: ${r.score}/10 ${r.score>=7?'· '+t('passed'):''}`:t('noKey');renderReport();
  }catch(e){$('#examStatus').textContent=`${t('error')}: ${e.message||e}`;}
  $('#exam').disabled=false;};
  $('#downloadNotebook').onclick=()=>{const md=notebookMarkdown({memory:memory(),exams:exams(),report:reportCard(storedList('sala-attempts'))});
   downloadBlob('caderno-sala-de-agentes.md',new Blob([md],{type:'text/markdown'}));};
  $('#clearMemory').onclick=()=>{localStorage.removeItem('sala-memory');renderMemory();};
  $('#clearStats').onclick=()=>{localStorage.removeItem('sala-stats');renderStats();};
  $('#spotify').href=SPOTIFY_PLAYLIST_URL;
  try{const music=createMusic({bgMount:$('#music')});const mt=$('#musicOn');try{mt.checked=localStorage.getItem('sala-musica-on')!=='0'}catch{}const apply=()=>music.setEnabled(mt.checked);mt.onchange=()=>{try{saveLocal('sala-musica-on',mt.checked?'1':'0')}catch{}apply()};apply();}catch{}
  const rc=$('#repairCache');if(rc)rc.onclick=async()=>{const m=await import('./qualidade.js?v=labs39');await m.repairCache(window.caches,['sala-agentes-']);location.reload()};
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js?v=labs39',{updateViaCache:'none'}).catch(()=>{});
  {const fs=document.querySelector('#freeSearch');if(fs)fs.oninput=()=>{const q=fs.value.toLowerCase();document.querySelectorAll('#freeIndex li').forEach(li=>li.hidden=!li.dataset.free.includes(q));};}
  // Upload de parâmetros do professor: vale nas chamadas da
  // professora (treino/prova). Chave de API no arquivo é ignorada.
  {const f=document.querySelector('#teacherParamsFile');
   if(f)f.onchange=async()=>{const file=f.files?.[0];if(!file)return;
    const{params,ignored}=parseTeacherParams(await file.text());teacherParams=params;
    const st=document.querySelector('#teacherParamsStatus');
    if(st)st.textContent=JSON.stringify(params)+(ignored.length?' · ignorado: '+ignored.join(', '):'');};}
}
init();
