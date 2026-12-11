import assert from 'node:assert/strict';
import { retryAfterSegundos, callProvider } from '../assets/escola.js';
import { subOrcamentoMadamesMock, paradaUtilidadeLocalMock, custoCachePrefixoMock } from '../assets/planner.js';
assert.equal(retryAfterSegundos('23'),23);
assert.equal(retryAfterSegundos(new Date(Date.now()+45000).toUTCString())>=44,true);
// Header Retry-After manda mesmo se mensagem só diz retry; data HTTP conta.
let erro;
try{await callProvider({onChamada:()=>{},provider:'openrouter',apiKey:'sk-or-fake',model:'openrouter/free',prompt:'oi',
  fetchImpl:async()=>({ok:false,status:429,headers:{get:h=>h==='retry-after'?new Date(Date.now()+45000).toUTCString():h==='x-ratelimit-remaining'?'0':null},
    json:async()=>({error:{message:'429 rate limit, retry later'}})})});}catch(e){erro=e;}
assert.match(erro.message,/Retry-After: 4[45]/); assert.equal(erro.rateLimitRestante,'0');
// Sub-orçamento por madame soma teto, bloqueia quem gastou.
let sub=subOrcamentoMadamesMock({madames:[{nick:'A'},{nick:'B'},{nick:'C'}],teto:4,gastoPorMadame:{A:2}});
assert.deepEqual(sub.map(x=>[x.subOrcamento,x.restam,x.bloqueada]),[[2,0,true],[1,1,false],[1,1,false]]);
// Parada utilidade local 0 chamada.
assert.deepEqual(paradaUtilidadeLocalMock({falas:['alpha beta gamma delta epsilon zeta','alpha beta gamma delta epsilon zeta']}).parar,true);
// Cache sem usage real não promete; com usage+preço conta token, não requisição.
assert.equal(custoCachePrefixoMock({}).custo,null);
assert.equal(custoCachePrefixoMock({usage:{cachedTokens:1000000},precoEntradaPorMilhao:2,precoCachePorMilhao:.2}).custo,1.8);
console.log('chat-docs-apis-labs112 ok');
