import assert from 'node:assert';import{readFileSync}from'node:fs';
const baseChatKeys=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).length;
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
const pt=JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'));
// toda string visível estática do chat.html tem chave no dicionário
const html=readFileSync('chat.html','utf8').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'');
const texts=[...html.matchAll(/>([^<]+)</g)].map(m=>m[1]).concat([...html.matchAll(/(?:placeholder|aria-label|title)="([^"]+)"/g)].map(m=>m[1]));
for(const raw of texts){
 const t=raw.split('&amp;').join('&').split('&#10;').join('\n').replace(/\s+/g,' ').trim().replace(/labs\d+/g,'labs70');
 if(t.length>=3&&/[A-Za-zÀ-ÿ]/.test(t))assert.ok(t in pt,'sem chave i18n: '+t);
}
// vazamento de campo 08:34 guarani + 08:35 árabe RTL
const campo=['🧹 Limpar diálogo','Limpar diálogo apaga a conversa da tela e a guardada neste aparelho. Não apaga suas chaves, o assunto nem o ZIP colocado.','Você entra na conversa','🙋 Entrar na conversa e continuar','📋 Copiar texto','📌 Colar texto','🗑 Apagar tudo','🗜 Colocar ZIP pras madames analisarem','🐴 Mula de código — contexto igual pra todas','Usar a mula nesta rodada','📋 Copiar esta mensagem','🧹 Tirar chaves que não funcionam'];
for(const l of langs){
 const d=JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`,'utf8'));
 assert.equal(Object.keys(d).length,baseChatKeys,l);
 if(l!=='pt')for(const k of campo)if(!(l==='es'&&k==='📋 Copiar texto'))assert.notEqual(d[k],k,l+' vazou '+k);
 const e=JSON.parse(readFileSync(`assets/i18n/${l}.json`,'utf8'));
 assert.ok(Object.keys(e).length>0,l+' escola');
 for(const k of ['tutorialGoogleTitle','tutorialGoogle2','ticketsTitle','ticketMain','seeTickets','suggestIdea','salaChatLink','noscript'])assert.ok(e[k],l+' escola sem '+k);
 if(l!=='pt'&&l!=='en')for(const k of ['tutorialGoogleTitle','ticketsTitle','ticketMain'])assert.notEqual(e[k],JSON.parse(readFileSync('assets/i18n/pt.json','utf8'))[k],l+' escola vazou '+k);
}
// escola: todo data-i18n do index.html existe no dicionário
const idx=readFileSync('index.html','utf8');
const escPt=JSON.parse(readFileSync('assets/i18n/pt.json','utf8'));
for(const m of idx.matchAll(/data-i18n(?:-ph|-aria|-title)?="([^"]+)"/g))assert.ok(m[1] in escPt,'escola sem chave '+m[1]);
assert.match(readFileSync('chat.html','utf8'),/labs\d+/);
console.log('chat-vazamento-i18n-labs102 ok');
