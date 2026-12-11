// i18n da página #sala (labs71): 37 línguas do projeto, seletor
// português → guarani → inglês primeiro, RTL hebraico/árabe/persa.
// Dicionário local assets/i18n-chat/<língua>.json: texto pt exato →
// tradução. Sem script externo na página que toca chave. Conteúdo da
// conversa das madames/humano (.msg-text) e o que a pessoa digitou
// nunca são traduzidos; mensagem de SISTEMA (.msg-sistema-text) e o
// botão copiar de cada mensagem são interface e traduzem (labs104:
// campo russo vazou 'Copiar esta mensagem' + log de sistema em pt).
export const CHAT_LANGS=[['pt','Português'],['gn',"Avañe'ẽ (guarani)"],['en','English'],['es','Español'],['fr','Français'],['ar','العربية'],['da','Dansk'],['de','Deutsch'],['zh','中文'],['ja','日本語'],['ru','Русский'],['sl','Slovenščina'],['uk','Українська'],['az','Azərbaycan'],['it','Italiano'],['rm','Rumantsch'],['fa','فارسی'],['af','Afrikaans'],['zu','isiZulu'],['xh','isiXhosa'],['id','Bahasa Indonesia'],['eo','Esperanto'],['sv','Svenska'],['ga','Gaeilge'],['jv','Basa Jawa'],['zh-TW','繁體中文'],['hi','हिन्दी'],['ko','한국어'],['tr','Türkçe'],['vi','Tiếng Việt'],['th','ไทย'],['pl','Polski'],['nl','Nederlands'],['he','עברית'],['tup','Tupi (tupinambá)'],['sux','Eme-ĝir15 (sumério)'],['ms','Bahasa Melayu']];
const RTL=new Set(['ar','fa','he']);
let dict={},lang='pt',keys=[];
const origText=new WeakMap(),origAttr=new WeakMap();
export function translateString(s){
  if(lang==='pt'||!s)return s;
  // versão nunca fica velha na tradução: dicionário guarda labs70,
  // a tela mostra a versão que veio no texto (labs76, labs76…)
  const versao=String(s).match(/labs\d+/)?.[0]||'labs70';
  const trimmed=String(s).trim().replace(/labs\d+/g,'labs70');
  if(dict[trimmed])return dict[trimmed].replace(/labs\d+/g,versao);
  let out=String(s).replace(/labs\d+/g,'labs70');
  for(const k of keys){if(k.length>=4&&out.includes(k))out=out.split(k).join(dict[k]);}
  return out.replace(/labs\d+/g,versao);
}
function skipNode(n){const e=n.parentElement;return !e||e.closest('script,style,textarea,input,code,pre,#editor,#log-edit')||(e.closest('.msg-text')&&!e.closest('.msg-sistema-text'));}
function apply(root=document.body){
  if(!root)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const n of nodes){
    if(skipNode(n))continue;
    if(!origText.has(n))origText.set(n,n.nodeValue);
    const src=origText.get(n),norm=src.replace(/\s+/g,' ').trim();
    if(!norm)continue;
    const lead=src.match(/^\s*/)[0],tail=src.match(/\s*$/)[0];
    n.nodeValue=lang==='pt'?src:lead+translateString(norm)+tail;
  }
  root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(e=>{
    if(e.closest('.msg-text')&&!e.closest('.msg-sistema-text'))return;
    if(!origAttr.has(e))origAttr.set(e,{placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label'),title:e.getAttribute('title')});
    const o=origAttr.get(e);
    if(o.placeholder)e.setAttribute('placeholder',lang==='pt'?o.placeholder:translateString(o.placeholder));
    if(o.aria)e.setAttribute('aria-label',lang==='pt'?o.aria:translateString(o.aria));
    if(o.title)e.setAttribute('title',lang==='pt'?o.title:translateString(o.title));
  });
  document.title=lang==='pt'?'#sala — IA Lab · Sala de Agentes':translateString('#sala — IA Lab · Sala de Agentes');
}
export async function setChatLang(code,save=true){
  lang=CHAT_LANGS.some(l=>l[0]===code)?code:'pt';
  dict={};keys=[];
  if(lang!=='pt'){
    const r=await fetch(`assets/i18n-chat/${lang}.json?v=labs104`);
    if(!r.ok)throw new Error('i18n '+lang+' '+r.status);
    dict=await r.json();keys=Object.keys(dict).sort((a,b)=>b.length-a.length);
  }
  document.documentElement.lang=lang==='pt'?'pt-BR':lang;
  document.documentElement.dir=RTL.has(lang)?'rtl':'ltr';
  const sel=document.querySelector('#lang-chat');if(sel)sel.value=lang;
  if(save)try{localStorage.setItem('sala-lang',lang);}catch{}
  apply(document.body);
  return lang;
}
export function initChatI18n(){
  if(typeof window!=='undefined')window.__salaTraduzir=translateString;
  const h1=document.querySelector('h1');if(!h1||document.querySelector('#lang-chat'))return;
  const label=document.createElement('label');
  label.style.cssText='display:block;margin:8px 0;font-size:1.05em';
  label.textContent='🌐 ';
  const sel=document.createElement('select');sel.id='lang-chat';sel.setAttribute('aria-label','Language · Idioma · Язык · Мова');
  sel.style.cssText='font:inherit;padding:12px;border-radius:10px;min-height:56px';
  for(const[code,name]of CHAT_LANGS){const o=document.createElement('option');o.value=code;o.textContent=name;sel.append(o);}
  label.append(sel);h1.after(label);
  sel.onchange=()=>setChatLang(sel.value).catch(()=>{sel.value=lang;});
  let saved='pt';try{saved=localStorage.getItem('sala-lang')||navigator.language?.slice(0,2)||'pt';}catch{}
  if(!CHAT_LANGS.some(l=>l[0]===saved))saved='pt';
  setChatLang(saved,false).catch(()=>setChatLang('pt',false));
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType===1)apply(n);else if(n.nodeType===3&&n.parentElement)apply(n.parentElement);}}).observe(document.body,{childList:true,subtree:true});
}
if(typeof document!=='undefined'&&document.querySelector('#sec-canal'))initChatI18n();
