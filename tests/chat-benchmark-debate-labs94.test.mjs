import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {registroDebate,resumoPorVersao,textoResumoDebate,eventoAgregadoDebate,enviarFeedbackAgregado,qualidadeDebate} from '../assets/benchmark-debate.js';
const baseChatKeys=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).length;
const r1=registroDebate({versao:'labs92',chamadas:6,planejadas:6,teto:6,rodadas:2,madames:3,promptChars:48000,respostaChars:8000,tempoMs:60000,conclusao:'medir no aparelho',novidades:[.5,.4,.3],erros:0});
const r2=registroDebate({versao:'labs102',chamadas:3,planejadas:3,teto:4,rodadas:1,madames:3,promptChars:24000,respostaChars:4000,tempoMs:30000,conclusao:'medir no aparelho',novidades:[.5,.4,.3],erros:0});
assert.equal(r1.tokensEstimados,14000); assert.equal(r2.chamadas,3);
const resumo=resumoPorVersao([r1,r2]); assert.equal(resumo[0].requisicoesPorDebate,6); assert.equal(resumo[1].requisicoesPorDebate,3);
assert.match(textoResumoDebate([r1,r2]),/labs102 \(.*1 debate/);
assert.equal(qualidadeDebate({conclusao:'x',novidades:[],erros:1}).passa,false); // labs102: porteira, não nota
const ev=eventoAgregadoDebate(r2); assert.equal(ev.acao,'debate-benchmark');
assert.ok(!JSON.stringify(ev).match(/nome|chave|conversa|assunto|fingerprint|userAgent/i));
// Sem opt-in/DNT/GPC/restrito: nada sai. Com opt-in: só faixas.
let enviados=0; const fetchImpl=async()=>{enviados++;};
const store=v=>({getItem:()=>v});
assert.equal(enviarFeedbackAgregado(r2,{store:store(null),nav:{},fetchImpl}),false);
assert.equal(enviarFeedbackAgregado(r2,{store:store('1'),nav:{doNotTrack:'1'},fetchImpl}),false);
assert.equal(enviarFeedbackAgregado(r2,{store:store('1'),nav:{globalPrivacyControl:true},fetchImpl}),false);
assert.equal(enviarFeedbackAgregado(r2,{store:store('1'),nav:{},fetchImpl,restrito:true}),false);
assert.equal(enviarFeedbackAgregado(r2,{store:store('1'),nav:{},fetchImpl}),true); assert.equal(enviados,1);
const chat=readFileSync('chat.html','utf8'),js=readFileSync('assets/chat.js','utf8'),mod=readFileSync('assets/benchmark-debate.js','utf8');
assert.match(chat,/bench-debate-resumo/); assert.match(chat,/Sem cookie de rastreio/);
assert.match(js,/registroDebate/); assert.ok(!/document\.cookie/.test(mod+js));
for(const f of readdirSync('assets/i18n-chat').filter(x=>x.endsWith('.json'))){
  const d=JSON.parse(readFileSync('assets/i18n-chat/'+f,'utf8'));
  assert.equal(Object.keys(d).length,baseChatKeys,f);
  assert.ok(d['Benchmark do debate (requisições, tokens, tempo, qualidade)'],f);
}
const ru=JSON.parse(readFileSync('assets/i18n-chat/ru.json','utf8'));
assert.match(ru['Sem cookie de rastreio. Feedback só com opt-in agregado, sem nome, chave, conversa, IP ou fingerprint. Do Not Track/Global Privacy Control desligam sempre.'],/cookie|куки/i);
console.log('chat-benchmark-debate-labs102 ok');
