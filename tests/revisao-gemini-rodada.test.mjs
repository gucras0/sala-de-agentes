import assert from 'node:assert';import fs from 'node:fs';
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
// 1 campo de senha restaurado da memória da aba, nunca de storage
assert.ok(app.includes("let lastKeyRaw='';"));
assert.ok(app.includes('k.value=lastKeyRaw;'));
assert.ok(app.includes('lastKeyRaw=k.value;'));
assert.ok(!/localStorage\.setItem\([^)]*lastKeyRaw/.test(app),'chave bruta nunca em storage');
assert.ok(!app.includes("saveLocal('sala-keys'"),'sem guardar chave');
// 2 status da sala reflete provedor ativo
assert.ok(app.includes("st.textContent=(keys[id]||endpoints[id])?'✓ '+p.name:t('waiting');"));
// 3 tetos explícitos, falha de guardar não derruba a tarefa
assert.ok(app.includes('BOOK_CODE_CHARS=30000,BOOK_SAVE_PER_BOOK=20000,BOOK_SAVE_TOTAL=120000'));
assert.ok(app.includes("const savedOk=saveLocal('sala-livros'"));
assert.ok(app.indexOf("$('#code').value=")<app.indexOf("const savedOk=saveLocal"),'#code preenchido antes/independente de guardar');
assert.ok(app.includes('only an excerpt is kept'),'aviso honesto de trecho');
console.log('revisao-gemini-rodada.test OK');
