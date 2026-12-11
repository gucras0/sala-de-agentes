import assert from 'node:assert';import{readFileSync,readdirSync}from'node:fs';
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
assert.equal(langs.length,37);
const pt=JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'));const keys=Object.keys(pt);
assert.ok(keys.length>=500,'strings da interface');
for(const l of langs){const d=JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`,'utf8'));assert.deepEqual(Object.keys(d).sort(),[...keys].sort(),l+' chaves');for(const k of keys)assert.ok(String(d[k]).trim(),l+' vazio '+k);}
const js=readFileSync('assets/i18n-chat.js','utf8');
assert.ok(js.indexOf("'pt'")<js.indexOf("'gn'")&&js.indexOf("'gn'")<js.indexOf("'en'"),'pt gn en primeiro');
assert.match(js,/RTL.*ar.*fa.*he/);assert.match(js,/msg-text/,'não traduz conversa');
const html=readFileSync('chat.html','utf8');assert.match(html,/i18n-chat\.js/);
for(const l of langs){assert.ok(readFileSync(l==='pt'?'README.md':`README.${l}.md`,'utf8').length>500,'README '+l);}
console.log('chat-i18n-37 ok',keys.length);
