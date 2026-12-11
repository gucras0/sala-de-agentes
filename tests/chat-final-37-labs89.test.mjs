import assert from 'node:assert';import{readFileSync}from'node:fs';
const baseChatKeys=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).length;
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
assert.equal(langs.length,37);
const leak=["🧠 Madame Sumarizadora — mastiga, analisa e resume a conversa","Quem resume","Teto de chamadas do resumo:","🧠 Resumir a conversa","📋 Copiar resumo","Sem resumo ainda. Logue uma madame, converse, e aperte Resumir.","O resumo aparece aqui, pronto pra copiar e colar pra Muse.","madame sumarizadora","resumo da conversa pra copiar","sai do aparelho"];
const baseChat=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).sort();const baseEsc=Object.keys(JSON.parse(readFileSync('assets/i18n/pt.json','utf8'))).sort();
for(const l of langs){
 const d=JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`,'utf8'));
 assert.equal(Object.keys(d).length,baseChatKeys,l);
 if(l!=='pt')for(const k of leak)assert.notEqual(d[k],k,l+' vazou '+k);
 const e=JSON.parse(readFileSync(`assets/i18n/${l}.json`,'utf8'));assert.deepEqual(Object.keys(e).sort(),baseEsc,l+' chaves escola = pt');
 const r=readFileSync(l==='pt'?'README.md':`README.${l}.md`,'utf8');assert.match(r,/labs\d+/,l+' readme');assert.doesNotMatch(r,/labs39|Licen[çc]a MIT|License MIT/,l+' readme velho');
 const c=readFileSync(`CHANGELOG.${l}.md`,'utf8');assert.match(c,/labs\d+/,l+' changelog');
}
const js=readFileSync('assets/i18n-chat.js','utf8');
assert.ok(js.indexOf("'pt'")<js.indexOf("'gn'")&&js.indexOf("'gn'")<js.indexOf("'en'"));
assert.match(js,/RTL.*ar.*fa.*he/);assert.match(readFileSync('chat.html','utf8'),/labs\d+/);
console.log('chat-final-37-labs89 ok');
