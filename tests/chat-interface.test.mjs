import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { validateInterface, extractInterface, interfacePrompt, INTERFACE_PADRAO } from '../assets/chat.js';

const ok = validateInterface({tema:'verde',ordem:['canal','codigo','chaves'],densidade:'compacta',fonte:'sans',tamanhoFonte:15,mostrar:{chaves:false,canal:true,codigo:true},alturaChat:50});
assert.equal(ok.ok,true); assert.equal(ok.config.tema,'verde'); assert.deepEqual(ok.config.ordem,['canal','codigo','chaves']);
assert.equal(validateInterface({}).ok,true);
assert.equal(validateInterface(INTERFACE_PADRAO).ok,true);
// JSON fechado: campo extra, código/CSS, fora de faixa/lista recusados
for(const bad of [
  {css:'body{display:none}'},{script:'alert(1)'},{onclick:'x'},
  {tema:'neon'},{ordem:['canal','canal','chaves']},{ordem:['canal']},
  {tamanhoFonte:99},{tamanhoFonte:15.5},{alturaChat:5},
  {mostrar:{canal:false}},{mostrar:{canal:'sim'}},{mostrar:{admin:true}},
  'texto',null,[1,2],
]) assert.equal(validateInterface(bad).ok,false, JSON.stringify(bad));
const ext = extractInterface('oi\n```interface\n{"tema":"ambar"}\n```');
assert.deepEqual(ext,{tema:'ambar'});
assert.equal(extractInterface('sem json'),null);
assert.match(interfacePrompt(INTERFACE_PADRAO),/JSON fechado/);
assert.match(interfacePrompt(INTERFACE_PADRAO),/sem código, sem CSS/);
const html = readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const id of ['sec-chaves','sec-canal','sec-codigo','iface-ask','iface-preview','iface-apply','iface-undo','iface-proposal'])
  assert.ok(html.includes('id="'+id+'"'), id);
assert.match(html,/Nunca código executável/);
console.log('chat-interface ok');
