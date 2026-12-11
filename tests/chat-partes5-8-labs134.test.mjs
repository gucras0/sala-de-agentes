// Partes 5-8 (Hayaku): novidade línguas, denominador, NOTICE.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dizNadaNovo, decisaoNadaMuda, novidadeFala, palavrasComCurtas } from '../assets/fichinhas.js';
import { ledgerEvento, registrarLedger, lerLedger } from '../assets/ledger-local.js';

// 5: "nada novo" não é só português
for (const t of ['ничего нового','нечего добавить','нічого нового','אין חדש','אין מה להוסיף','لا جديد','没有新内容','nothing new','nada nuevo','nada novo'])
  assert.equal(dizNadaNovo(t), true, 'dizNadaNovo: '+t);
assert.equal(dizNadaNovo('preço subiu hoje'), false);
assert.equal(decisaoNadaMuda({historicoNovidade:[0.05,0.9],texto:'ничего нового'}).parar, true, 'russo nada-novo + anterior fraca para');
// negação curta árabe/ucraniana conta (não some na régua de 3 letras)
assert.ok(palavrasComCurtas('لا أوافق').has('لا'), 'لا conta');
assert.ok(palavrasComCurtas('ні згоден').has('ні'), 'ні conta');
assert.ok(novidadeFala('не согласен это уже сказано', ['согласен это уже сказано']) > 0, 'negação russa inverte');
// fala curta nova não para; repetida para
assert.equal(decisaoNadaMuda({historicoNovidade:[0,1],texto:'preço subiu'}).parar,false);
assert.equal(decisaoNadaMuda({historicoNovidade:[0,0],texto:'concordo concordo'}).parar,true);

// 7: denominador explícito no ledger (iniciou/completou/abandonou/recusou)
for (const r of ['iniciou','completou','abandonou','recusou'])
  assert.ok(ledgerEvento({tipo:'tarefa',resultado:r}), 'tarefa:'+r);
assert.equal(ledgerEvento({tipo:'tarefa',resultado:'nome-da-pessoa'}), null, 'enum fechado');
const store={d:{'sala-benchmark-optin':'1'},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};
registrarLedger(store,{tipo:'tarefa',resultado:'iniciou'},{nav:{}});
registrarLedger(store,{tipo:'tarefa',resultado:'abandonou'},{nav:{}});
const c=lerLedger(store).contadores;
assert.equal(c['tarefa:iniciou'],1); assert.equal(c['tarefa:abandonou'],1);
// DNT: zero escrita mesmo com opt-in
const store2={d:{'sala-benchmark-optin':'1'},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v}};
assert.equal(registrarLedger(store2,{tipo:'tarefa',resultado:'iniciou'},{nav:{doNotTrack:'1'}}),false);
assert.equal(store2.d['sala-ledger-local'],undefined);
// fiação na tela: início/fim/parada registram denominador
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(chat.includes(`tipo:'tarefa',resultado:'iniciou'`), 'chat registra tarefa:iniciou');
assert.ok(/tipo:'tarefa',resultado:stopRequested\?'abandonou':'completou'/.test(chat), 'chat registra abandonou/completou');

// 8: NOTICE com licença+hash verificável
assert.ok(existsSync(new URL('../NOTICE.md',import.meta.url)), 'NOTICE.md existe');
const notice=readFileSync(new URL('../NOTICE.md',import.meta.url),'utf8');
assert.ok(/AGPL-3\.0/.test(notice)&&/Apache-2\.0/.test(notice)&&/SmolLM2/.test(notice)&&/Qwen2\.5/.test(notice));
assert.ok(/[0-9a-f]{64}/.test(notice), 'hash sha256 do motor no NOTICE');
assert.ok(/sem hash fixado|não fixado/.test(notice), 'limite honesto: pesos sem hash fixado dito');
console.log('ok partes5-8 labs134');
