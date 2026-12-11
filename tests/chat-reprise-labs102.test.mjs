import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { sanitizeReprise, prepararReprise, ritmoMs, guardarReprise, lerReprise, apagarReprise, REPRISE_KEY, REPRISE_CURADA } from '../assets/reprise.js';
const fake='AIza'+'A'.repeat(20);
const s=sanitizeReprise(`chave ${fake} e-mail a@b.com cpf 123.456.789-09 tel (11) 98765-4321 Bearer abcdefghijklm`);
assert.ok(!s.includes(fake)&&!s.includes('a@b.com')&&!s.includes('123.456')&&!s.includes('98765'),'saneador tira chave/dado pessoal');
const falas=prepararReprise([
 {author:'gustavo',text:'oi '+fake,kind:'humano'},
 {author:'sistema',text:'erro cota',kind:'sistema'},
 {author:'Madame Gemini',text:'olá',kind:'ia'}]);
assert.equal(falas.length,2,'sistema fora da reprise');
assert.ok(!JSON.stringify(falas).includes(fake));
assert.ok(ritmoMs('oi')>=1200&&ritmoMs('x'.repeat(5000))<=4000,'ritmo humano com teto');
const store={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}};
assert.equal(guardarReprise(store,[{author:'a',text:'oi',kind:'ia'}]),1);
assert.equal(lerReprise(store).length,1);
apagarReprise(store);assert.equal(lerReprise(store).length,0,'apagar apaga');
assert.ok(!(REPRISE_KEY in store.d));
const mod=readFileSync(new URL('../assets/reprise.js',import.meta.url),'utf8');
assert.ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(mod),'zero requisição no módulo');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const t of ['id="reprise"','Conversa gravada — não é ao vivo','▶ Ver uma conversa gravada','🗑 Apagar a conversa gravada','assets/reprise.js?v=labs'])
  assert.ok(html.includes(t),t);
const strings=['📼 Reprise — conversa gravada','Conversa gravada — não é ao vivo. Sem chave, sem chamada, sem gastar fichinha.','▶ Ver uma conversa gravada','⏸ Parar a reprise','🗑 Apagar a conversa gravada','💾 Guardar a conversa atual pra reprise','Nenhuma conversa gravada ainda — converse uma vez e guarde pra reprise.','Reproduzindo conversa gravada — não é ao vivo.','Reprise terminou — nenhuma chamada foi feita.','Conversa guardada pra reprise, saneada sem chave nem e-mail, só neste aparelho.'];
const langs=readdirSync(new URL('../assets/i18n-chat/',import.meta.url)).filter(f=>f.endsWith('.json'));
assert.equal(langs.length,37,'37 línguas');
for(const f of langs){const d=JSON.parse(readFileSync(new URL('../assets/i18n-chat/'+f,import.meta.url),'utf8'));
  for(const t of strings)assert.ok(d[t]&&(f==='pt.json'||d[t]!==t),`${f} sem tradução: ${t}`);}
assert.ok(REPRISE_CURADA.length>=10&&REPRISE_CURADA.every(m=>sanitizeReprise(m.text)===m.text&&!/gustavo/i.test(m.text+m.author)),'curada sem chave/nome/terceiros');
assert.ok(!html.includes('AO VIVO · DEMO')&&html.includes('>DEMO<'),'selo só DEMO, sem AO VIVO');
for(const f of langs){const d=JSON.parse(readFileSync(new URL('../assets/i18n-chat/'+f,import.meta.url),'utf8'));
  assert.ok(d['DEMO']&&!('AO VIVO · DEMO' in d),f+' selo DEMO');}
console.log('chat-reprise-labs102 ok');
