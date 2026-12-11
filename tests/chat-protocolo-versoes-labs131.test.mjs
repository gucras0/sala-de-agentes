import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registrarLedger, lerLedger, exportarLedger, ledgerEvento, LEDGER_KEY, LEDGER_PROTOCOL_ID, LEDGER_SCHEMA_VERSION, LEDGER_CONSENT_VERSION } from '../assets/ledger-local.js';
import { benchEvent, enviarEventosBenchmark, criarContadoresBenchmark, privacidadeBloqueia, BENCH_PROTOCOL_ID, BENCH_SCHEMA_VERSION, BENCH_CONSENT_VERSION } from '../assets/benchmark-pagina.js';
const store=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};
// envelope do ledger carrega as três versões
let s=store(); s.setItem('sala-benchmark-optin','1');
assert.equal(registrarLedger(s,{tipo:'intent'},{nav:{}}),true);
const led=lerLedger(s);
assert.equal(led.protocol_id,LEDGER_PROTOCOL_ID);
assert.equal(led.schema_version,LEDGER_SCHEMA_VERSION);
assert.equal(led.consent_version,LEDGER_CONSENT_VERSION);
assert.deepEqual(exportarLedger(s),led);
// evento com versão errada é recusado, não saneado em silêncio
assert.equal(ledgerEvento({tipo:'intent',protocol_id:'outro'}),null);
assert.equal(ledgerEvento({tipo:'intent',schema_version:99}),null);
assert.equal(ledgerEvento({tipo:'intent',consent_version:99}),null);
assert.equal(registrarLedger(s,{tipo:'intent',protocol_id:'outro'},{nav:{}}),false);
// registro antigo sem as versões: exportar recusa; registrar migra preservando contadores
s=store(); s.setItem('sala-benchmark-optin','1');
s.setItem(LEDGER_KEY,JSON.stringify({v:1,site:'sala',contadores:{intent:7}}));
assert.equal(exportarLedger(s),null,'legado sem versões não exporta');
assert.equal(registrarLedger(s,{tipo:'intent'},{nav:{}}),true);
assert.equal(lerLedger(s).contadores.intent,8,'migração preserva contador antigo');
assert.equal(exportarLedger(s).protocol_id,LEDGER_PROTOCOL_ID);
// registro de protocolo desconhecido: não sobrescreve nem exporta
s=store(); s.setItem('sala-benchmark-optin','1');
const futuro=JSON.stringify({v:1,site:'sala',protocol_id:'campo-v99',schema_version:99,consent_version:99,contadores:{intent:3}});
s.setItem(LEDGER_KEY,futuro);
assert.equal(exportarLedger(s),null);
assert.equal(registrarLedger(s,{tipo:'intent'},{nav:{}}),false);
assert.equal(s.m.get(LEDGER_KEY),futuro,'não apaga registro de outra versão');
// benchmark: evento carrega as três versões; versão errada recusa
const ev=benchEvent('clicou-ticket',{versao:'labs131',dia:'2026-12-11'});
assert.equal(ev.protocol_id,BENCH_PROTOCOL_ID);
assert.equal(ev.schema_version,BENCH_SCHEMA_VERSION);
assert.equal(ev.consent_version,BENCH_CONSENT_VERSION);
assert.equal(benchEvent('clicou-ticket',{protocol_id:'outro'}),null);
assert.equal(benchEvent('clicou-ticket',{schema_version:99}),null);
assert.equal(benchEvent('clicou-ticket',{consent_version:99}),null);
assert.ok(privacidadeBloqueia({doNotTrack:'yes'}),'DNT yes também bloqueia');
// contador falhos: fetch que rejeita e HTTP não-ok contam falhos, nunca somem
const contadores=criarContadoresBenchmark(); contadores.gerados=3;
await enviarEventosBenchmark([ev],{fetchImpl:async()=>({ok:true}),contadores});
await enviarEventosBenchmark([ev],{fetchImpl:async()=>({ok:false}),contadores});
await enviarEventosBenchmark([ev],{fetchImpl:async()=>{throw new Error('rede caiu');},contadores});
assert.deepEqual(contadores,{gerados:3,enviados:1,falhos:2});
// contador visível na tela do benchmark (status), sem catch silencioso no envio
const js=readFileSync('assets/benchmark-pagina.js','utf8');
assert.match(js,/Gerados \$\{contadores\.gerados\} · enviados \$\{contadores\.enviados\} · falhos \$\{contadores\.falhos\}/,'contador visível no status');
assert.doesNotMatch(js,/\.catch\(\(\)=>\{\}\)/,'envio sem catch silencioso');
console.log('chat-protocolo-versoes-labs131 ok');
