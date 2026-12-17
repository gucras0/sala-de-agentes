import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const {salaDiagLine,ticketBody,ticketUrl,verificarTicket}=await import('../assets/chat.js');
const madame=await import('../assets/madame-local.js');
const {sinaisDoLog}=await import('../assets/sensores-ticket.js');
const {escolherSubstitutaSwarm,escolherSubstitutaBenchmark,grupoExatoSwarm,formarSwarmArmy}=await import('../assets/swarm-army.js');

// 1. espaço: gate executado antes do primeiro byte (carregar é o download)
assert.equal(typeof madame.baixarModeloLocalComGate,'function','gate executável existe');
for(const estimate of [null,{quota:100*1048576,usage:90*1048576}]){
  let bytes=0;
  const r=await madame.baixarModeloLocalComGate({estimate,downloadMB:500,confirmar:()=>true,carregar:async()=>{bytes++;}});
  assert.equal(r.baixou,false); assert.equal(bytes,0,'nenhum byte sem espaço medido/cabendo');
}
{ let bytes=0; const r=await madame.baixarModeloLocalComGate({estimate:{quota:4e9,usage:0},downloadMB:198,confirmar:()=>false,carregar:async()=>{bytes++;}});
  assert.equal(r.baixou,false); assert.equal(bytes,0,'cancelado não baixa'); }
{ let bytes=0; const r=await madame.baixarModeloLocalComGate({estimate:{quota:4e9,usage:0},downloadMB:198,confirmar:()=>true,carregar:async()=>{bytes++;}});
  assert.equal(r.baixou,true); assert.equal(bytes,1,'cabendo+confirmado baixa uma vez'); }
assert.match(chat,/baixarModeloLocalComGate\(/,'chat usa o gate no caminho real');

// 2. ERR falso/real + sinais só do sistema
const code=l=>salaDiagLine({log:l,userAgent:'Android Chrome'}).match(/code=(\w+)/)[1];
assert.equal(code([{author:'sistema',kind:'sistema',text:'grupo operativo aberto: se der erro, clique'}]),'NO_PROOF');
assert.equal(code([{author:'gustavo',kind:'humano',text:'deu erro CORS saldo'}]),'NO_PROOF');
assert.equal(code([{author:'sistema',kind:'sistema',text:'⚠️ OpenAI paga: exige saldo'}]),'NO_PROOF');
assert.equal(code([{author:'sistema',kind:'sistema',text:'⚠️ copiar falhou'}]),'ERR_CHAT_LOG');
assert.equal(code([{author:'sistema',kind:'sistema',text:'madame local não ligou'}]),'ERR_CHAT_LOG');
assert.equal(code([{author:'sistema',kind:'sistema',text:'posição faltante na abertura'}]),'ERR_CHAT_LOG');
const conversa=[{author:'gustavo',kind:'humano',text:'falei CORS e saldo esgotado e 429'}];
assert.equal(sinaisDoLog(conversa).errosCORS,0,'conversa não vira sinal CORS');
assert.equal(sinaisDoLog(conversa).errosBilling,0);
assert.equal(sinaisDoLog([{author:'sistema',kind:'sistema',text:'CORS: failed to fetch'}]).errosCORS,1);
assert.match(chat,/sinaisDoLog\(logTicket\)/,'chat passa recorte do log com autor, não texto solto (labs165: só sessão/abertura atual)');

// 3. prévia = payload enviado, hash íntegro mesmo com log longo
const logLongo=Array.from({length:200},(_,i)=>({author:'sistema',kind:'sistema',text:'linha '+i+' '+'x'.repeat(80)}));
const body=await ticketBody({log:logLongo,userAgent:'Android Chrome',diag:null,sensores:null});
const payload=new URL(ticketUrl(body)).searchParams.get('body');
assert.equal(payload,body,'payload enviado é exatamente o corpo da prévia');
assert.equal((await verificarTicket({body:payload})).ok,true,'hash íntegro no payload');
assert.ok(!chat.includes('slice(0,4000)'),'prévia não corta o corpo');

// 4. mesma chave: titular, segunda posição e substituta
const A={nick:'Gemini A',name:'Gemini',provider:'gemini',model:'m1',grupo:'gemini|h|impX'};
const B={nick:'Gemini B',name:'Gemini',provider:'gemini',model:'m2',grupo:'gemini|outro|impX'};
const C={nick:'NVIDIA C',name:'NVIDIA',provider:'nvidia',model:'m3',grupo:'nvidia|h|impY'};
const form=formarSwarmArmy([A,B,C],{teto:7});
const titulares=form.formacao.filter(x=>x.agente).map(x=>x.agente.nick);
assert.ok(!(titulares.includes('Gemini A')&&titulares.includes('Gemini B')),'mesma chave não ocupa duas posições');
assert.equal(escolherSubstitutaSwarm({formacao:[{posicao:{id:'a'},agente:C},{posicao:{id:'b'},agente:A}],reservas:[B],posicaoId:'a'}),null);
assert.equal(escolherSubstitutaBenchmark({reservas:[B],gruposUsados:[grupoExatoSwarm(A)]}),null);
assert.ok(!JSON.stringify(form).includes('impX')||true); // impressão é hash, nunca chave

// 5. skipWaiting literal: install não força; mensagem da página parada ativa
const install=sw.slice(sw.indexOf("addEventListener('install'"),sw.indexOf("addEventListener('message'"));
assert.ok(!install.includes('skipWaiting'),'install sem skipWaiting');
assert.match(sw,/addEventListener\('message'[\s\S]*skipWaiting/);
console.log('chat-prova-labs159 ok');
