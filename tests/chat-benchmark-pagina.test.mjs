import assert from 'node:assert';import{readFileSync}from'node:fs';
import{benchEvent,faixaTempo,privacidadeBloqueia,BENCH_ACOES}from'../assets/benchmark-pagina.js';
assert.equal(faixaTempo(500),'ate-10s');assert.equal(faixaTempo(30000),'10s-1min');
assert.equal(faixaTempo(120000),'1-5min');assert.equal(faixaTempo(900000),'5min-mais');
assert.deepEqual(benchEvent('clicou-ticket',{versao:'labs102',dia:'2026-12-11'}),
 {event:'benchmark-pagina',site:'sala',protocol_id:'campo-v1',schema_version:1,consent_version:1,acao:'clicou-ticket',dia:'2026-12-11',versao:'labs102'});
assert.equal(benchEvent('texto livre do usuario'),null,'ação fora da lista fechada não entra');
assert.equal(benchEvent('abriu-pagina',{versao:'nome da pessoa'}).versao,undefined);
assert.ok(privacidadeBloqueia({doNotTrack:'1'}));assert.ok(privacidadeBloqueia({globalPrivacyControl:true}));
assert.ok(!privacidadeBloqueia({doNotTrack:'0'}));
const js=readFileSync('assets/benchmark-pagina.js','utf8');
assert.match(js,/sala-benchmark-optin/);assert.match(js,/300000/,'lote 5 min');
assert.doesNotMatch(js,/userAgent|document\.cookie|assunto.*value|ficha.*value/,'sem fingerprint/conversa');
const html=readFileSync('chat.html','utf8');
assert.match(html,/bench-pagina-optin/,'opt-in visível');
assert.match(html,/benchmark-pagina\.js/);
assert.match(html,/Sem nome, chave, conversa, IP ou fingerprint/);
console.log('chat-benchmark-pagina ok',BENCH_ACOES.length);
