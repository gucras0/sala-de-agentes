import assert from 'node:assert';import{readFileSync}from'node:fs';
const baseChatKeys=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).length;
// Campo labs102 russo 11/12/2026 09:21: botão "Copiar esta mensagem"
// e linha de sistema do log em português na tela russa. Causa: o
// i18n pulava a .msg inteira. Conversa de madame/humano continua
// sem traduzir; sistema + botão copiar são interface.
const i18n=readFileSync('assets/i18n-chat.js','utf8');
assert.ok(i18n.includes("e.closest('.msg-text')&&!e.closest('.msg-sistema-text')"),'skip só conversa, não sistema');
assert.ok(!i18n.includes("'#chatlog .msg'"),'não pula a mensagem inteira');
assert.ok(i18n.includes('n.nodeType===3'),'texto dinâmico novo traduz');
assert.ok(i18n.includes('window.__salaTraduzir=translateString'),'confirm traduzível');
const chat=readFileSync('assets/chat.js','utf8');
assert.ok(chat.includes("m.kind==='sistema'?' msg-sistema-text'"),'render marca sistema');
assert.ok(chat.includes('const confirmar='),'confirm passa pelo tradutor');
assert.ok(!/[^r]confirm\(/.test(chat.replace('const confirmar=t=>confirm(','')),'sem confirm cru');
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
const campo=['<sistema>','📋 Copiar esta mensagem','teto de ',' chamada(s) atingido — conversa parada pelo freio','log copiado — agora cole pra Muse aqui no chat','está digitando… (gasta token da sua chave)','disparador: a fala de ','parado por você — nenhuma chamada nova saiu','Apagar todas as chaves guardadas neste aparelho?'];
for(const l of langs){
 const d=JSON.parse(readFileSync(`assets/i18n-chat/${l}.json`,'utf8'));
 assert.equal(Object.keys(d).length,baseChatKeys,l);
 if(l!=='pt')for(const k of campo)assert.ok(d[k]&&(d[k]!==k||(k==='<sistema>'&&['es','it'].includes(l))),l+' vazou '+k); // es/it: sistema é cognato legítimo
}
// simula a troca de fragmentos do campo russo
const ru=JSON.parse(readFileSync('assets/i18n-chat/ru.json','utf8'));
const keys=Object.keys(ru).sort((a,b)=>b.length-a.length);
let out='[08:49] <sistema> teto de 6 chamada(s) atingido — conversa parada pelo freio';
for(const k of keys)if(k.length>=4&&out.includes(k))out=out.split(k).join(ru[k]);
assert.ok(!/sistema|teto|chamada|atingido|conversa|parada|freio/.test(out),'russo ainda vaza: '+out);
assert.match(readFileSync('chat.html','utf8'),/labs\d+/);
console.log('chat-vazamento-sistema-labs102 ok');
