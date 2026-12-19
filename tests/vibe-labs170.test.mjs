import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {interpretarComando,exigeConfirmacao,ADAPTADORES_VOZ,validarPlugin,aplicarGui,guiPadrao,identidade} from '../assets/vibe.js';
const html=readFileSync(new URL('../vibe.html',import.meta.url),'utf8');
test('comando voz pt-BR',()=>{
 assert.equal(interpretarComando('puxar código do GitHub').acao,'puxar-github');
 assert.equal(interpretarComando('abrir laboratório').destino,'laboratorio.html');
 assert.equal(interpretarComando('parar emergência').acao,'parar-emergencia');
 assert.equal(interpretarComando('salvar no Drive').acao,'drive-salvar');});
test('acao externa exige confirmacao explicita',()=>{
 assert.equal(exigeConfirmacao('enviar-email'),true);assert.equal(exigeConfirmacao('criar-pr'),true);
 assert.equal(exigeConfirmacao('abrir-pagina'),false);});
test('adaptadores voz licencas e sem modelo pesado',()=>{
 const ids=ADAPTADORES_VOZ.map(a=>a.id);
 for(const id of ['web-speech','cohere-transcribe2','cohere-nano','fish-realtime','freefall','pipecat','livekit','hf-speech-to-speech','whisper-cpp','sherpa-onnx','piper','openrouter-realtime'])assert.ok(ids.includes(id),id);
 const fish=ADAPTADORES_VOZ.find(a=>a.id==='fish-realtime');assert.match(fish.licenca,/não OSI|comunidade/i);assert.equal(fish.ativadoPorPadrao,false);
 for(const a of ADAPTADORES_VOZ){assert.ok(a.licenca&&a.credito);assert.equal(a.baixaModeloPesadoNoCelular,false);}});
test('plugin validado sem eval e com permissoes',()=>{
 assert.equal(validarPlugin({nome:'x',versao:'1',permissoes:['ler-codigo']}).ok,true);
 assert.equal(validarPlugin({nome:'x',codigo:'eval(1)'}).ok,false);});
test('gui editavel sanitizada',()=>{const g=aplicarGui(guiPadrao(),{tema:'claro',fonte:22,ordem:['voz','apis','gui']});
 assert.equal(g.tema,'claro');assert.ok(g.fonte<=28);assert.throws(()=>aplicarGui(guiPadrao(),{tema:'x;evil'}));});
test('identidade nunca finge ser pessoa',()=>{assert.match(identidade(),/não sou você/);assert.match(identidade(),/consentimento/);});
test('pagina vibe voz apis plugins gui emergencia',()=>{
 for(const id of ['ouvir','transcricao','adaptador-voz','api','plugin','gui-tema','parar-emergencia','consentimento-voz','confirmar-acao'])assert.ok(html.includes(`id="${id}"`),id);
 assert.match(html,/pt-BR/);assert.match(html,/nunca falar por você/);});
