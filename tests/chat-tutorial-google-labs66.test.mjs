import assert from 'node:assert';import{readFileSync}from'node:fs';
const h=readFileSync('chat.html','utf8'),d=readFileSync('docs/tutorial-google-sala-madames.md','utf8'),r=readFileSync('README.md','utf8'),e=readFileSync('README.en.md','utf8');
for(const s of ['tutorial-google','Tutorial do Google','aistudio.google.com/apikey','Get API key','Create API key','AIza','API Madame Gemini','Benchmark das madames','Copiar log','Não funcionou? Clique aqui','Modo restrito/Missão','últimos 3 CDs','labs101','docs/tutorial-google-sala-madames.md'])assert.ok(h.includes(s),'chat '+s);
for(const s of ['Passo 1','Passo 2','Passo 3','Passo 4','Passo 5','Passo 6','sem cartão','SALA-LOG-FIM','Os dados saem do aparelho','Nunca cole chave em ticket'])assert.ok(d.includes(s),'doc '+s);
assert.ok(r.includes('Tutorial do Google — Sala das madames'),'readme pt');
assert.ok(e.includes('Google tutorial'),'readme en');
assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(h+d),'sem chave real');
console.log('ok tutorial google labs101');
