import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apagarChavesGuardadas, KEYS_STORE } from '../assets/chat.js';
import { criarRecorderDebate } from '../assets/recorder.js';
import { registroDebate } from '../assets/benchmark-debate.js';

const segredo='gemini:AIzaSegredo1234567890abcd';
const puro='AIzaSegredo1234567890abcd';
const dados=new Map([
 [KEYS_STORE,JSON.stringify({rows:[{key:segredo}],extra:segredo})],
 ['sala-chat-log',JSON.stringify([{author:'humano',text:'coleI '+segredo+' e '+puro}])],
 ['sala-chat-meta',JSON.stringify({assunto:segredo})],
 ['sala-reprise-v1',JSON.stringify({falas:[{text:'chave '+puro}]})],
 ['sala-benchmark-debate',JSON.stringify([{entrada:'abcd1234',nota:segredo}])],
 ['sala-rascunho-atualizacao',JSON.stringify({'log-edit':segredo,assunto:'ok'})],
 ['sala-chat-code','const k="'+puro+'";'],
 ['outro-site','não mexer '+puro],
]);
const store={get length(){return dados.size;},key:i=>[...dados.keys()][i]||null,
 getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,String(v)),removeItem:k=>dados.delete(k)};
const r=apagarChavesGuardadas(store,[segredo]);
assert.equal(dados.has(KEYS_STORE),false);
for(const k of dados.keys())if(k.startsWith('sala-'))assert.ok(!dados.get(k).includes(puro),k);
assert.ok(dados.get('sala-chat-log').includes('[chave apagada]'));
assert.ok(dados.get('outro-site').includes(puro)); // fora da Sala não mexe
assert.ok(r.saneadas>=6);
// Benchmark: útil é requisição, não fala (batch 1 chamada/3 vozes).
const rec=criarRecorderDebate(); rec.registrarUtil([{texto:'voz um aqui'},{texto:'voz dois aqui'},{texto:'voz tres aqui'}]);
const snap=rec.snapshot();
assert.deepEqual([snap.uteis,snap.falasUteis],[1,3]);
const reg=registroDebate({versao:'labs109',chamadas:1,uteis:snap.uteis,falasUteis:snap.falasUteis,conclusao:'resolvido',batch:true});
assert.deepEqual([reg.chamadas,reg.uteis,reg.falasUteis,reg.limpo],[1,1,3,true]);
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const s of ['As chaves ficam guardadas neste aparelho','Extensão, script ou cópia falsa do site pode ler a chave guardada','revogue no provedor','id="apagar-chaves"'])assert.ok(html.includes(s),s);
console.log('ok apagar chaves labs109 + benchmark requisição útil');
// labs110: impressão sem comprimento, bolso apagado, log saneado na entrada.
import { impressaoChave, chaveBloqueioMadame } from '../assets/chat.js';
assert.match(impressaoChave(puro),/^[0-9a-f]{16}$/);
assert.ok(!chaveBloqueioMadame({provider:'gemini',key:puro}).includes(puro));
const dados2=new Map([[KEYS_STORE,'{}'],
 ['sala-orcamento-bolsos',JSON.stringify({dia:'2026-12-11',bolsos:{['gemini||'+impressaoChave(puro)]:3,'openrouter||outra':2}})],
 ['sala-janela-chamadas','[1,2]']]);
const store2={get length(){return dados2.size;},key:i=>[...dados2.keys()][i]||null,getItem:k=>dados2.get(k)??null,setItem:(k,v)=>dados2.set(k,String(v)),removeItem:k=>dados2.delete(k)};
apagarChavesGuardadas(store2,[segredo]);
assert.ok(!dados2.get('sala-orcamento-bolsos').includes(impressaoChave(puro)));
assert.ok(dados2.get('sala-orcamento-bolsos').includes('outra'));
assert.equal(dados2.get('sala-janela-chamadas'),'[1,2]');
const js109=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(js109.includes('text:sanitizeTicket(text)'));
console.log('ok labs110 hash/bolso/log');
