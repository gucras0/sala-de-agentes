import assert from 'node:assert';import{readFileSync}from'node:fs';
const baseChatKeys=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).length;
// labs102: promo code Muse discreto no rodapé (autorizado pelo
// Gustavo), string i18n nas 37 línguas nos dois dicionários.
const PT='promo code muse inscreva assim até quarenta e oito horas: LIEYSY';
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
assert.equal(langs.length,37);
for(const l of langs){
 const chat=JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`,'utf8'));
 assert.equal(Object.keys(chat).length,baseChatKeys,l+' chat');
 assert.ok(chat[PT]&&chat[PT].includes('LIEYSY')&&chat[PT].includes('Muse')||chat[PT].includes('muse'),l+' chat promo');
 if(l!=='pt')assert.notEqual(chat[PT],PT,l+' chat vazou pt');
 const esc=JSON.parse(readFileSync(`assets/i18n/${l}.json`,'utf8'));
 assert.ok(Object.keys(esc).length>0,l+' escola');
 assert.ok(esc.promoMuse&&esc.promoMuse.includes('LIEYSY'),l+' escola promo');
 if(l!=='pt')assert.notEqual(esc.promoMuse,PT,l+' escola vazou pt');
}
for(const f of ['index.html','chat.html']){
 const h=readFileSync(f,'utf8');
 assert.ok(h.includes('class="promo-muse"'),f+' promo no rodapé');
 assert.ok(h.indexOf('promo-muse')>h.indexOf('<footer'),f+' promo dentro do footer');
 assert.ok(h.includes(PT),f+' texto pt exato');
 assert.ok(h.includes('font-size:.8em;opacity:.65'),f+' discreto');
 assert.match(h,/labs\d+/,f+' versão');
}
assert.ok(readFileSync('index.html','utf8').includes('data-i18n="promoMuse"'),'index liga na chave i18n');
console.log('chat-promo-muse-labs102 ok');
