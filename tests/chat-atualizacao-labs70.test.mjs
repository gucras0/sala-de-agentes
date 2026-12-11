import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import {deveRecarregarSozinho,guardarRascunho,restaurarRascunho} from '../assets/atualizacao.js';
import {CHAT_VERSION} from '../assets/chat.js';
assert.match(CHAT_VERSION,/^labs\d+$/);
// parado atualiza sozinho; conversando só avisa; sem controlador não recarrega
assert.equal(deveRecarregarSozinho({temControlador:true}),true);
assert.equal(deveRecarregarSozinho({temControlador:true,conversando:true}),false);
assert.equal(deveRecarregarSozinho({}),false);
assert.equal(deveRecarregarSozinho({temControlador:true,jaRecarregou:true}),false);
// rascunho sobrevive ao recarregar (assunto/ficha), sem chave
const store={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};
const doc1={getElementById:id=>({assunto:{value:'OCR'},ficha:{value:'DÚVIDA'}}[id]||null)};
guardarRascunho(doc1,store);
assert.ok(!JSON.stringify(store.d).includes('sk-'));
const campos={assunto:{value:''},ficha:{value:''}};
assert.equal(restaurarRascunho({getElementById:id=>campos[id]||null},store),true);
assert.equal(campos.assunto.value,'OCR'); assert.equal(campos.ficha.value,'DÚVIDA');
// registro sem ?v= (senão página velha nunca descobre worker novo)
const atual=readFileSync('assets/atualizacao.js','utf8');
assert.match(atual,/register\('sw\.js',\{updateViaCache:'none'\}\)/);
assert.ok(!atual.includes("register('sw.js?v="));
assert.match(atual,/reg\.update\(\)/);
assert.match(atual,/Tem versão nova da Sala/);
assert.match(atual,/chaves e o log ficam guardados/);
// sw: versão dentro do arquivo, página rede-primeiro sem corrida
const sw=readFileSync('sw.js','utf8');
assert.match(sw,new RegExp("const VERSION='"+CHAT_VERSION+"'"));
assert.ok(!sw.includes("searchParams.get('v')"));
assert.match(sw,/ehPagina/);
assert.match(sw,/cache:'no-store'/);
assert.match(sw,/chat\.html/);
// chat e index vigiam atualização; conversa marca flag
assert.match(readFileSync('assets/chat.js','utf8'),/vigiarAtualizacao/);
assert.match(readFileSync('assets/app.js','utf8'),/vigiarAtualizacao/);
assert.match(readFileSync('assets/chat.js','utf8'),/__salaConversando/);
// chaves/log continuam no aparelho (localStorage não é cache do SW)
assert.match(readFileSync('assets/chat.js','utf8'),/sala-chat-keys-v1/);
assert.match(readFileSync('assets/chat.js','utf8'),/sala-chat-log/);
console.log('ok chat-atualizacao-labs102');
