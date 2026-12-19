import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {criarBarramento} from '../assets/confiabilidade.js';
test('comando despacha, telemetria e evento ficam limitados e sem segredo',async()=>{
 const b=criarBarramento({limiteEventos:3,agora:()=>1000});
 b.registrar('conversa',{comandos:{ENVIAR:async a=>({ok:true,texto:a.texto})},saude:()=>true});
 const r=await b.despachar('conversa','ENVIAR',{texto:'oi sk-or-v1-12345678'});
 assert.equal(r.estado,'concluido');assert.equal(r.seq,1);
 b.telemetria('conversa.estado','pronto');b.telemetria('conversa.fichinhas',3);
 assert.equal(b.canal('conversa.estado').valor,'pronto');
 for(let i=0;i<5;i++)b.evento('info','conversa','e'+i+' sk-12345678');
 assert.equal(b.eventos().length,3);assert.doesNotMatch(JSON.stringify(b.eventos()),/sk-/);
 assert.doesNotMatch(JSON.stringify(r),/sk-or/);
});
test('falha de componente é contida e saúde nomeia quem falhou',async()=>{
 const b=criarBarramento({agora:()=>2000});
 b.registrar('voz',{comandos:{OUVIR:()=>{throw new Error('sem microfone')}},saude:()=>false});
 b.registrar('editor',{comandos:{APLICAR:()=>'ok'},saude:()=>true});
 const r=await b.despachar('voz','OUVIR');assert.equal(r.estado,'falhou');assert.match(r.erro,/microfone/);
 assert.equal((await b.despachar('editor','APLICAR')).estado,'concluido');
 assert.deepEqual(b.saude().map(x=>[x.componente,x.estado]),[['voz','falha'],['editor','ok']]);
 assert.equal((await b.despachar('voz','NAO_EXISTE')).estado,'recusado');
});
test('parâmetro valida faixa e comando lento expira sem travar barramento',async()=>{
 const b=criarBarramento({timeoutMs:5});
 b.parametro('teto',{padrao:10,min:1,max:100});
 assert.equal(b.parametro('teto'),10);assert.throws(()=>b.definirParametro('teto',101),/fora da faixa/);
 b.registrar('rede',{comandos:{BUSCAR:()=>new Promise(()=>{})}});
 assert.equal((await b.despachar('rede','BUSCAR')).estado,'expirou');
});
test('Sala 6 liga confiabilidade e crédito F Prime Apache-2.0',()=>{
 const html=readFileSync('sala6.html','utf8'),js=readFileSync('assets/sala6.js','utf8'),cred=readFileSync('CREDITS.md','utf8');
 assert.match(html,/Confiabilidade/);assert.match(html,/id="saude"/);
 assert.match(js,/confiabilidade\.js/);assert.match(js,/despachar\('sistema','PARAR'\)/);
 assert.match(cred,/nasa\/fprime \(Apache-2\.0\)/);assert.match(cred,/nenhum código copiado/);
});
