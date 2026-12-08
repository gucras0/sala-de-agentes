import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('CSP sem websocket (app não usa) e Spotify só link, sem player',()=>{
 const idx=read('index.html');
 assert.ok(!/connect-src[^"]*\bws:/.test(idx),'connect-src sem ws:');
 assert.ok(!idx.includes('open.spotify.com/embed'),'sem embed do Spotify');
});

test('Marista: exemplo traduzido, sem vínculo, tema na língua da interface',()=>{
 const idx=read('index.html'),app=read('assets/app.js');
 assert.ok(idx.includes('data-i18n="exampleSchool"'));
 assert.ok(idx.includes('sem vínculo com instituição marista'));
 assert.ok(app.includes("lang==='pt'?sub.topic:t(sub.key)"));
});
test('privacidade: doc LGPD ligada e reparar cache traduzido nas 37',()=>{
 const idx=read('index.html');
 assert.ok(idx.includes('docs/privacidade-lgpd.md')&&idx.includes('data-i18n="privacyDoc"'));
 assert.ok(idx.includes('data-i18n="repairCache"'));
 assert.ok(read('docs/privacidade-lgpd.md').includes('só na memória desta aba'));
 for(const f of readdirSync(new URL('../assets/i18n',import.meta.url)).filter(f=>f.endsWith('.json'))){
  const d=JSON.parse(read('assets/i18n/'+f));
  assert.ok(d.repairCache&&d.privacyDoc,f);
 }
});
