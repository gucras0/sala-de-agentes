import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {registroDebate,resumoPorVersao,textoResumoDebate,comparacaoAntesDepois,eventoAgregadoDebate,qualidadeDebate,classificarDesperdicio,impressaoEntrada} from '../assets/benchmark-debate.js';
import {usoTokensDaResposta,callProvider} from '../assets/escola.js';
const baseChatKeys=Object.keys(JSON.parse(readFileSync('assets/i18n-chat/pt.json','utf8'))).length;

// Útil × desperdiçada: 429/cota, erro e eco separados; retomada à parte.
assert.equal(classificarDesperdicio({status:429,mensagem:'x'}),'cota');
assert.equal(classificarDesperdicio({mensagem:'Quota exceeded, retry in 20h'}),'cota');
assert.equal(classificarDesperdicio({status:500,mensagem:'boom'}),'erro');
const entrada=impressaoEntrada({assunto:'economizar fichinha',ficha:'',zipNome:'p.zip',zipChars:100,zipArquivos:1,lingua:'pt-BR',madames:[{provider:'gemini',model:'m1'}]});
assert.match(entrada,/^[0-9a-f]{8}$/);
assert.equal(entrada,impressaoEntrada({assunto:'economizar fichinha',zipNome:'p.zip',zipChars:100,zipArquivos:1,lingua:'pt-BR',madames:[{provider:'gemini',model:'m1'}]}));
assert.notEqual(entrada,impressaoEntrada({assunto:'outro tema',lingua:'pt-BR',madames:[{provider:'gemini',model:'m1'}]}));
assert.notEqual(entrada,impressaoEntrada({assunto:'economizar fichinha',zipNome:'p.zip',zipChars:100,zipArquivos:1,lingua:'ru',madames:[{provider:'gemini',model:'m1'}]}));

// Porteira passa/reprova, nunca nota; novidade alta não salva eco.
const q=qualidadeDebate({conclusao:'medir no aparelho',novidades:[.9,.9],eco:true,falasUteis:2});
assert.equal(q.passa,false); assert.deepEqual(q.motivos,['eco']); assert.equal(q.nota,undefined);
assert.equal(qualidadeDebate({conclusao:'medir no aparelho',novidades:[.1],falasUteis:1}).passa,true);
assert.equal(qualidadeDebate({conclusao:'x',falasUteis:0}).passa,false);

// Tokens reais da API (Gemini/OpenAI/Anthropic) e ausência honesta.
assert.deepEqual(usoTokensDaResposta({usageMetadata:{promptTokenCount:10,candidatesTokenCount:5,totalTokenCount:15,cachedContentTokenCount:4}}),{promptTokens:10,respostaTokens:5,totalTokens:15,cachedTokens:4});
assert.equal(usoTokensDaResposta({usage:{prompt_tokens:3,completion_tokens:2}}).totalTokens,5);
assert.equal(usoTokensDaResposta({usage:{input_tokens:3,output_tokens:2}}).totalTokens,5);
assert.equal(usoTokensDaResposta({candidates:[]}),null);
// callProvider entrega o uso sem mudar o retorno de texto.
let uso=null;
const fetchImpl=async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:'oi'}]}}],usageMetadata:{promptTokenCount:7,candidatesTokenCount:1,totalTokenCount:8}})});
assert.equal(await callProvider({onChamada:()=>{},provider:'gemini',apiKey:'chave-falsa-de-teste',model:'m',prompt:'p',fetchImpl,onUsage:u=>{uso=u;}}),'oi');
assert.equal(uso.totalTokens,8);

// Registro: limpo × com desperdício, fonte dos tokens dita.
const limpo=registroDebate({versao:'labs102',chamadas:3,uteis:3,entrada,lingua:'pt-BR',tokensReais:900,chamadasComUso:3,conclusao:'medir no aparelho',novidades:[.5,.4,.3]});
assert.equal(limpo.limpo,true); assert.equal(limpo.tokens,900); assert.equal(limpo.tokensFonte,'api'); assert.equal(limpo.porteiro,'passa');
const sujo=registroDebate({versao:'labs102',chamadas:5,uteis:3,desperdicioCota:1,desperdicioErro:1,retomadas:1,entrada,promptChars:4000,respostaChars:0,conclusao:'medir no aparelho',novidades:[.5,.4,.3],erros:2});
assert.equal(sujo.limpo,false); assert.equal(sujo.desperdicadas,2); assert.equal(sujo.tokensFonte,'estimativa'); assert.equal(sujo.tokens,1000);

// Repetição 3× mesma entrada decide; 1× ainda não. Média só do limpo.
const r3=[limpo,registroDebate({versao:'labs102',chamadas:4,uteis:4,entrada,tokensReais:1000,chamadasComUso:4,conclusao:'medir no aparelho',novidades:[.5]}),
  registroDebate({versao:'labs102',chamadas:3,uteis:3,entrada,tokensReais:800,chamadasComUso:3,conclusao:'medir no aparelho',novidades:[.5]})];
let resumo=resumoPorVersao([...r3,sujo]);
assert.equal(resumo.length,1); assert.equal(resumo[0].debates,4); assert.equal(resumo[0].limpos,3);
assert.equal(resumo[0].decide,true); assert.deepEqual(resumo[0].variacaoRequisicoes,[3,5]);
assert.equal(resumo[0].requisicoesPorDebate,3.75); // mesmo denominador: todos
assert.equal(resumo[0].requisicoesLimposPorDebate,3.33); // limpos a parte, pra comparar
assert.match(textoResumoDebate([...r3,sujo]),/porteiro passa 4\/4 · repetição 3\/3 — decide/);
resumo=resumoPorVersao([limpo]);
assert.equal(resumo[0].decide,false);
assert.match(textoResumoDebate([limpo]),/ainda não decide/);
// Entrada diferente não mistura na mesma repetição.
assert.equal(resumoPorVersao([limpo,{...limpo,entrada:'00000000'}]).length,2);

// Evento agregado: faixas fechadas, sem entrada/texto/chave.
const ev=eventoAgregadoDebate(sujo);
assert.equal(ev.faixaDesperdicadas,'2-3'); assert.equal(ev.limpo,false); assert.equal(ev.porteiro,'passa');
assert.ok(!JSON.stringify(ev).match(/entrada|nome|chave|conversa|assunto|fingerprint|userAgent/i));

// Fiação no chat e frase nova nas 37 línguas, sem vazar pt.
const chat=readFileSync('chat.html','utf8'),js=readFileSync('assets/chat.js','utf8');
assert.match(js,/classificarDesperdicio/); assert.match(js,/impressaoEntrada/); assert.match(readFileSync('assets/executor.js','utf8'),/onUsage/); // labs107: uso real mora no executor
assert.match(chat,/Qualidade é porteiro passa\/reprova, não nota/);
for(const f of readdirSync('assets/i18n-chat').filter(x=>x.endsWith('.json'))){
  const d=JSON.parse(readFileSync('assets/i18n-chat/'+f,'utf8'));
  assert.equal(Object.keys(d).length,baseChatKeys,f);
  const k=Object.keys(d).find(x=>x.startsWith('Qualidade é porteiro'));
  assert.ok(k&&d[k],f);
  if(f!=='pt.json')assert.notEqual(d[k],k,f);
}
console.log('chat-benchmark-anthropic-labs102 ok');

// Auditoria 2: 0 chamadas fora, config não mistura, novidade da 1ª
// fala fora da média, antes/depois só com 3+ limpos dos dois lados.
assert.equal(registroDebate({versao:'labs102',chamadas:0,entrada}),null);
assert.equal(resumoPorVersao([{versao:'labs102',chamadas:0,entrada}]).length,0);
assert.equal(qualidadeDebate({conclusao:'medir no aparelho',novidades:[1],falasUteis:1}).novidadeMedia,null);
assert.equal(qualidadeDebate({conclusao:'medir no aparelho',novidades:[1,.2],falasUteis:2}).novidadeMedia,.2);
const cfg={entrada,rodadas:1,teto:4,madames:3,planejadas:3,conclusao:'medir no aparelho',novidades:[.5]};
const antes=[0,1,2].map(()=>registroDebate({versao:'labs94',chamadas:6,uteis:6,tokensReais:2000,chamadasComUso:6,tempoMs:60000,...cfg}));
const depois=[0,1,2].map(()=>registroDebate({versao:'labs102',chamadas:3,uteis:3,tokensReais:900,tokensCache:300,chamadasComUso:3,tempoMs:30000,...cfg}));
assert.match(comparacaoAntesDepois([...antes,...depois]),/labs94 → labs102 · requisições\/debate limpo 6 → 3 \(-3\)/);
assert.match(comparacaoAntesDepois([antes[0],...depois]),/sem antes comparável/);
assert.equal(resumoPorVersao([...depois,registroDebate({versao:'labs102',chamadas:6,uteis:6,...cfg,rodadas:2,planejadas:6})]).length,2);
assert.equal(resumoPorVersao(depois)[0].tokensCachePorDebate,300);
console.log('auditoria2 ok');
