import assert from 'node:assert';import{readFileSync}from'node:fs';
import{TUTORIAL_CHAVES,filtrarTutorialChaves,tutorialChavesHtml}from'../assets/tutorial-chaves.js';
import{FREELLMS_PROVIDERS}from'../assets/freellms-catalogo.js';
const h=readFileSync('chat.html','utf8'),j=readFileSync('assets/chat.js','utf8'),d=readFileSync('docs/tutorial-chaves-madames.md','utf8');
const ids=new Set(TUTORIAL_CHAVES.map(x=>x.id));
assert.equal(ids.size,TUTORIAL_CHAVES.length,'id repetido');
for(const m of h.matchAll(/class="agent-key" data-provider="([^"]+)"/g))assert.ok(ids.has(m[1]),'campo sem tutorial '+m[1]);
for(const p of FREELLMS_PROVIDERS)assert.ok(ids.has(p.id),'catálogo sem tutorial '+p.id);
for(const id of ['sambanova','openrouter','watson','ollama','custom'])assert.ok(ids.has(id),'extra sem tutorial '+id);
for(const x of TUTORIAL_CHAVES){
  assert.ok(x.nome&&x.custo&&x.cartao&&x.passos&&x.campo&&x.fonte,'incompleto '+x.id);
  assert.ok(!x.url||x.url.startsWith('https://'),'url '+x.id);
  assert.ok(d.includes('## '+x.nome),'doc sem '+x.id);
}
for(const s of ['tutorial-chaves','tutorial-chaves-busca','tutorial-chaves-lista','Tutorial de chave de cada madame','nunca em chat, ticket ou print','docs/tutorial-chaves-madames.md'])assert.ok(h.includes(s),'chat '+s);
assert.ok(j.includes("import('./tutorial-chaves.js?v=labs101')"),'lazy tutorial');
assert.ok(filtrarTutorialChaves('gemini').some(x=>x.id==='gemini'));
assert.ok(tutorialChavesHtml('claude').includes('paga'));
assert.ok(!/(AIza|nvapi-|sk-ant-|sk-proj-|gsk_|xai-|pplx-|hf_)[0-9A-Za-z_-]{12,}/.test(h+d+JSON.stringify(TUTORIAL_CHAVES)),'sem chave real');
console.log('ok tutorial chaves',TUTORIAL_CHAVES.length);
