import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const atu=readFileSync(new URL('../assets/atualizacao.js',import.meta.url),'utf8');
const {salaDiagLine,ticketBody}=await import('../assets/chat.js');
const {espacoParaDownload}=await import('../assets/madame-local.js');
const {escolherSubstitutaSwarm,escolherSubstitutaBenchmark,grupoExatoSwarm}=await import('../assets/swarm-army.js');

// 1. prévia = envio: um só construtor de corpo no boot, usado nos dois.
const boot=chat.slice(chat.indexOf('const corpoTicketAtual'));
assert.equal((boot.match(/return ticketBody\(/g)||[]).length,1,'um só ticketBody no boot (prévia e envio)');
assert.ok((boot.match(/corpoTicketAtual\(\)/g)||[]).length>=2,'prévia e envio chamam corpoTicketAtual');
const log=[{author:'sistema',kind:'sistema',text:'grupo operativo aberto'}];
const a=await ticketBody({log,userAgent:'Mozilla Android Chrome',diag:null,sensores:null});
const b=await ticketBody({log,userAgent:'Mozilla Android Chrome',diag:null,sensores:null});
assert.equal(a,b,'ticketBody determinístico com mesmos insumos');

// 2. ERR abertura: abertura limpa não acusa; falha real acusa; aviso ⚠️ não acusa.
const code=l=>salaDiagLine({log:l,userAgent:'Android Chrome'}).match(/code=(\w+)/)[1];
assert.equal(code([{author:'sistema',kind:'sistema',text:'grupo operativo aberto: se der erro, clique em Não funcionou'}]),'NO_PROOF');
assert.equal(code([{author:'gustavo',kind:'humano',text:'erro erro erro'}]),'NO_PROOF');
assert.equal(code([{author:'sistema',kind:'sistema',text:'⚠️ OpenAI paga: exige saldo pago'}]),'NO_PROOF','aviso não é erro');
assert.equal(code([{author:'sistema',kind:'sistema',text:'posição guardião faltante: sem substituta dentro do teto'}]),'ERR_CHAT_LOG');
assert.equal(code([{author:'sistema',kind:'sistema',text:'madame local não ligou: sem espaço'}]),'ERR_CHAT_LOG');
assert.equal(code([{author:'sistema',kind:'sistema',text:'não deu pra abrir o ticket agora'}]),'ERR_CHAT_LOG');

// 3. espaço: gate antes do byte — sem estimate medido, não baixa.
assert.equal(espacoParaDownload(null,500).cabe,null);
assert.equal(espacoParaDownload({quota:100*1048576,usage:90*1048576},500).cabe,false);
const gate=chat.slice(chat.indexOf('espacoParaDownload(await'),chat.indexOf('clienteLocal.carregar'));
assert.match(gate,/esp\.cabe!==true/,'gate barra cabe false E null antes de baixar');
assert.ok(gate.indexOf('esp.cabe!==true')<gate.indexOf('confirmar('),'gate antes da confirmação/download');

// 4. mesma chave substituta: outra titular barra; benchmark grupo usado barra.
const titular={nick:'Gemini 2',name:'Gemini',provider:'gemini',grupo:'gemini|host|imp1'};
const falhou={nick:'OpenAI',name:'OpenAI',provider:'chatgpt',grupo:'chatgpt|host|imp2'};
const reservaMesma={nick:'Gemini 3',name:'Gemini',provider:'gemini',grupo:'gemini|outro|imp1'};
const formacao=[{posicao:{id:'a'},agente:falhou},{posicao:{id:'b'},agente:titular}];
assert.equal(escolherSubstitutaSwarm({formacao,reservas:[reservaMesma],posicaoId:'a'}),null,'mesma chave de outra titular fora');
assert.equal(escolherSubstitutaBenchmark({reservas:[reservaMesma],gruposUsados:[grupoExatoSwarm(titular)]}),null,'benchmark mesma chave fora');

// 5. skipWaiting Sala: install não força; só por mensagem da página parada.
const install=sw.slice(sw.indexOf("addEventListener('install'"),sw.indexOf("addEventListener('message'"));
assert.ok(!install.includes('self.skipWaiting()'),'install sem skipWaiting cego');
assert.match(sw,/addEventListener\('message'[\s\S]*skipWaiting/,'skipWaiting só por mensagem');
assert.match(atu,/postMessage/,'página pede ativação quando parado');
console.log('chat-auditoria-labs158 ok');
