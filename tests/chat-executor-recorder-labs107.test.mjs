import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executarTentativa } from '../assets/executor.js';
import { criarRecorderDebate } from '../assets/recorder.js';
import { criarTransporteDom, criarTransporteMemoria, criarTransporteIrcDesligado, validarTransporte } from '../assets/transporte.js';
import { planejarConversa } from '../assets/planner.js';
import { decisaoEsperaCota } from '../assets/espera-cota.js';
import { classificarDesperdicio } from '../assets/benchmark-debate.js';
import { preflightCapLocal, lerJanelaChamadas, registrarChamadaJanela } from '../assets/fichinhas.js';

const tres=[{nick:'A',provider:'gemini',key:'x'},{nick:'B',provider:'openrouter',key:'y'},{nick:'C',provider:'custom',endpoint:'https://exemplo.invalid/v1',key:'z'}];
const nomes=tres.map(m=>m.nick);

// Útil normal + uso real: 1 requisição útil, 1 fala, token da API.
let rec=criarRecorderDebate({inicio:1000});
let t=await executarTentativa({madame:tres[0],prompt:'oi',nomes,said:rec.said,
  callProvider:async({onUsage,onChamada})=>{onChamada?.();onUsage({totalTokens:50,cachedTokens:10,promptTokens:40,respostaTokens:10});return 'fala nova com palavras suficientes aqui mesmo';}});
assert.equal(t.tipo,'util'); rec.registrarUso({uso:t.uso,prompt:'oi',texto:t.text}); rec.registrarUtil(t.vozes);
let snap=rec.snapshot(3000);
assert.deepEqual([snap.uteis,snap.falasUteis,snap.tokensReais,snap.tokensCache,snap.chamadasComUso,snap.tempoMs],[1,1,50,10,1,2000]);

// Batch: 1 chamada útil, 3 falas; sem uso, chars p/ estimativa.
rec=criarRecorderDebate();
t=await executarTentativa({madame:tres[0],prompt:'p',batch:true,nomes,said:rec.said,
  callProvider:async()=>'=== A ===\nvoz um representada\n=== B ===\nvoz dois representada\n=== C ===\nvoz tres representada'});
assert.equal(t.tipo,'util'); rec.registrarUso({uso:t.uso,prompt:'p',texto:t.text}); rec.registrarUtil(t.vozes);
snap=rec.snapshot();
assert.deepEqual([snap.uteis,snap.falasUteis,snap.promptChars],[1,3,1]);

// Vazio 200 e formato quebrado: desperdício, nunca útil.
for(const [resposta,tipo] of [['   ','vazio'],['sem formato nenhum','formato']]){
  rec=criarRecorderDebate();
  t=await executarTentativa({madame:tres[0],prompt:'p',batch:true,nomes,said:rec.said,callProvider:async()=>resposta});
  assert.equal(t.tipo,tipo); rec.registrarDesperdicioFormato({texto:tipo==='vazio'?'':t.text});
  snap=rec.snapshot(); assert.deepEqual([snap.uteis,snap.falasUteis,snap.desperdicioErro],[0,0,1]);
}
// Eco: desperdício eco separado.
rec=criarRecorderDebate();
t=await executarTentativa({madame:tres[0],prompt:'p',nomes,said:['x'],isEcho:()=>true,callProvider:async()=>'repetido'});
assert.equal(t.tipo,'eco'); rec.registrarEco();
assert.deepEqual([rec.snapshot().desperdicioEco,rec.snapshot().eco],[1,true]);

// 429 na primeira + outra livre assume mesma rodada dentro do teto:
// executor lança intacto, decisão outra-assume, recorder cota=1,
// segunda gera batch útil. Total tentadas 2 <= teto 4.
rec=criarRecorderDebate(); let tentadas=0;
const mock429=async({provider})=>{tentadas++;
  if(provider==='gemini')throw Object.assign(new Error('429 quota retry in 20s'),{status:429});
  return '=== A ===\nvoz um\n=== B ===\nvoz dois\n=== C ===\nvoz tres';};
try{ await executarTentativa({madame:tres[0],prompt:'p',batch:true,nomes,said:rec.said,callProvider:mock429}); assert.fail('devia lançar'); }
catch(e){ rec.registrarErro(classificarDesperdicio({status:e.status,mensagem:e.message}));
  const d=decisaoEsperaCota({mensagem:e.message,chamadas:1,teto:4,outraEmpresaLivre:true});
  assert.equal(d.acao,'outra-assume'); }
t=await executarTentativa({madame:tres[1],prompt:'p',batch:true,nomes,said:rec.said,callProvider:mock429});
rec.registrarUtil(t.vozes); snap=rec.snapshot();
assert.deepEqual([tentadas,snap.uteis,snap.falasUteis,snap.desperdicioCota,snap.erros],[2,1,3,1,1]);
// Erro comum e retomada contam separados.
rec.registrarErro('erro'); rec.registrarRetomada();
assert.deepEqual([rec.snapshot().desperdicioErro,rec.snapshot().retomadas],[1,1]);

// Orçamento/default: hard cap, 1/4=3, 2/6=6.
// Total do aparelho sozinho não atribui bolso: sem contagem por
// bolso conhecida, outro bolso não bloqueia junto (labs108).
assert.equal(planejarConversa({logadas:tres,orcamentoDia:500}).bloqueioCap,null);
// Preflight por bolso: mesmo bolso hoje 498 + planned 3 não cabe
// em 500 -> bolso inteiro fora, 0 chamadas daquele bolso.
const mesmoBolso=[{nick:'A',provider:'gemini',grupo:'gemini|chave1'},{nick:'B',provider:'gemini',grupo:'gemini|chave1'},{nick:'C',provider:'gemini',grupo:'gemini|chave1'}];
let planoCap=planejarConversa({logadas:mesmoBolso,capDia:500,orcamentosBolso:{'gemini|chave1':498}});
assert.deepEqual([planoCap.planejadas,planoCap.bloqueioCap,planoCap.parar,planoCap.disponiveis],[0,'cap-dia',true,[]]);
// Orçamento 500 planned 3 mesmo bolso: 0 calls.
planoCap=planejarConversa({logadas:mesmoBolso,capDia:500,orcamentosBolso:{'gemini|chave1':500}});
assert.deepEqual([planoCap.planejadas,planoCap.bolsosBloqueados[0].planejadasBolso],[0,3]);
// Outro bolso livre segue: A no cap, B/C livres planejam 2.
planoCap=planejarConversa({logadas:tres,capDia:500,orcamentosBolso:{'gemini|':500,'openrouter|':0,'custom|https://exemplo.invalid/v1':0}});
assert.deepEqual([planoCap.planejadas,planoCap.disponiveis,planoCap.foraCap,planoCap.bloqueioCap],[2,[1,2],[0],null]);
assert.equal(preflightCapLocal({hoje:498,planejadas:3,tetoDia:500}).ok,false);
assert.equal(preflightCapLocal({hoje:497,planejadas:3,tetoDia:500}).ok,true);
// labs147: padrão sem limite local por hora/dia (Gustavo tirou a pausa)
assert.equal(preflightCapLocal({hoje:9999,planejadas:7,usadasJanela:20}).ok,true);
assert.equal(planejarConversa({logadas:tres,usadasJanela:20,orcamentosBolso:{'gemini|':9999}}).bloqueioCap,null);
// Breaker janela mock: 3 conversas x 3 chamadas em 1h, cap 6/h ->
// 1a e 2a passam (6 usadas), 3a bloqueia com 0 chamadas.
let usadasJanela=0; const resultadosJanela=[];
for(let conversa=0;conversa<3;conversa++){
  const plano=planejarConversa({logadas:tres,usadasJanela,capJanela:6});
  if(plano.bloqueioCap){resultadosJanela.push(0);continue;}
  let feitas=0;
  for(const m of tres){ await executarTentativa({madame:m,prompt:'p',nomes,said:[],
    podeChamar:()=>preflightCapLocal({hoje:0,planejadas:1,usadasJanela,capJanela:6}).ok,
    callProvider:async()=>{feitas++;usadasJanela++;return 'fala valida com palavras suficientes aqui';}}); }
  resultadosJanela.push(feitas);
}
assert.deepEqual(resultadosJanela,[3,3,0],'cap 6/h bloqueia a 3a conversa');
assert.equal(usadasJanela,6);
// Executor com cap estourado nem chama o provedor.
let chamouProvedor=false;
await assert.rejects(executarTentativa({madame:tres[0],prompt:'p',nomes,said:[],
  podeChamar:()=>false,callProvider:async()=>{chamouProvedor=true;return 'x';}}),
  e=>e.code==='CAP_LOCAL');
assert.equal(chamouProvedor,false,'cap local = 0 chamada ao provedor');
// Janela guardada: só timestamps da última hora.
const storeJanela={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=v;}};
registrarChamadaJanela(storeJanela,1000000); registrarChamadaJanela(storeJanela,1001000);
assert.equal(lerJanelaChamadas(storeJanela,1002000),2);
assert.equal(lerJanelaChamadas(storeJanela,1002000+61*60*1000),0,'janela expira');
assert.equal(planejarConversa({logadas:tres}).planejadas,3);
assert.equal(planejarConversa({logadas:tres,rodadas:2,teto:6}).planejadas,6);

// Transporte: DOM injeta, memória guarda, IRC desligado recusa e
// só prepara linha saneada [IA] sem chave.
const domMsgs=[]; const dom=criarTransporteDom((a,tx,k)=>domMsgs.push([a,tx,k]));
dom.enviar('A','oi','ia'); assert.deepEqual(domMsgs,[['A','oi','ia']]); assert.ok(validarTransporte(dom));
const mem=criarTransporteMemoria(); mem.enviar('B','ola','ia');
assert.deepEqual(mem.mensagens(),[{author:'B',text:'ola',kind:'ia'}]);
const irc=criarTransporteIrcDesligado();
assert.equal(irc.ligado,false);
assert.throws(()=>irc.enviar('A','oi','ia'),/IRC desligado/);
const linhas=irc.preparar('chave gemini:abcdefghijklmnop aqui');
assert.ok(linhas[0].startsWith('[IA] ')&&!linhas.join(' ').includes('abcdefghijklmnop'),'linha IRC saneada sem chave');

// Pureza + fiação: módulos sem rede/DOM/storage; chat usa os três.
for(const f of ['executor.js','recorder.js','transporte.js']){
  const src=readFileSync(new URL('../assets/'+f,import.meta.url),'utf8');
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|document\.|localStorage/.test(src),f+' puro');
}
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(chat.includes("from './executor.js?v=")&&chat.includes('executarTentativa({madame:k'),'executor no caminho principal');
assert.ok(chat.includes("from './recorder.js?v=")&&chat.includes('criarRecorderDebate()'),'recorder no caminho principal');
assert.ok(chat.includes("from './transporte.js?v=")&&chat.includes('criarTransporteDom('),'transporte DOM no caminho principal');
assert.ok(!chat.includes('benchReqUteis'),'contadores soltos saíram');
console.log('chat-executor-recorder-labs107 ok');
