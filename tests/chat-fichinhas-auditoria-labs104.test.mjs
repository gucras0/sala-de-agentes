import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {registroDebate,resumoPorVersao,comparacaoAntesDepois} from '../assets/benchmark-debate.js';
import {callProvider} from '../assets/escola.js';
const base={versao:'labs104',planejadas:1,teto:4,rodadas:1,madames:3,entrada:'abcd1234',conclusao:'medir no aparelho',novidades:[1,.5,.4]};
test('auditoria: batch 1 chamada/3 vozes uteis=1 requisicao, falas=3',()=>{
 const r=registroDebate({...base,chamadas:1,uteis:3,falasUteis:3,batch:true});
 assert.equal(r.uteis,1);assert.equal(r.falasUteis,3);assert.equal(r.porteiro,'passa');});
test('auditoria: vazio/formato desperdicio nao vira util',()=>{
 const r=registroDebate({...base,chamadas:1,uteis:1,falasUteis:0,desperdicioErro:1,batch:true});
 assert.equal(r.uteis,0);assert.equal(r.limpo,false);});
test('auditoria: resumo mesmo denominador, decide por limpos',()=>{
 const limpo=registroDebate({...base,chamadas:1,uteis:1,falasUteis:3,batch:true});
 const sujo=registroDebate({...base,chamadas:2,uteis:1,falasUteis:3,desperdicioCota:1,batch:true});
 const [l]=resumoPorVersao([limpo,sujo]);
 assert.equal(l.requisicoesPorDebate,1.5);assert.equal(l.uteisPorDebate,1);
 assert.equal(l.desperdicadasPorDebate,0.5);
 assert.equal(l.uteisPorDebate+l.desperdicadasPorDebate,l.requisicoesPorDebate);
 assert.equal(l.repeticoes,1);assert.equal(l.decide,false);
 assert.equal(l.requisicoesLimposPorDebate,1);});
test('auditoria: comparacao nao mistura batch com normal',()=>{
 const mk=(versao,batch)=>registroDebate({...base,versao,chamadas:batch?1:3,uteis:batch?1:3,falasUteis:3,batch});
 const hist=[mk('labs103',false),mk('labs103',false),mk('labs103',false),mk('labs104',true),mk('labs104',true),mk('labs104',true)];
 assert.equal(comparacaoAntesDepois(hist),'');});
test('auditoria: onChamada so depois da validacao local',async()=>{
 let n=0;const fetchImpl=async()=>({ok:true,status:200,json:async()=>({choices:[{message:{content:'ok'}}]})});
 await assert.rejects(()=>callProvider({provider:'meta',apiKey:'',prompt:'oi',fetchImpl,onChamada:()=>n++}));
 assert.equal(n,0);
 await callProvider({provider:'meta',apiKey:'LLM_123456_teste',prompt:'oi',fetchImpl,onChamada:()=>n++});
 assert.equal(n,1);});
test('auditoria: fiacao batch assume/cooldown e orcamento em tudo',()=>{
 const js=fs.readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
 assert.match(js,/disponivelAgora\(p\[i\]\)/);
 assert.match(js,/outra empresa assume a rodada agora/);
 // registro único com cap que lança nos 6 caminhos (inclui testar teto 1)
 assert.equal((js.match(/onChamada:\(\)=>registrarComCap\(k\)/g)||[]).length,6);
 assert.match(js,/function registrarComCap\(k\)\{ if\(ehMadameLocal\(k\)\)return;/);
 assert.match(js,/registrarChamadaComCapSerializado\(localStorage,chaveBloqueioMadame\(k\)\)/);
 assert.ok(!/calls\+\+; registrarChamadaDia/.test(js));});
