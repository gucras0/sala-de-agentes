import {test} from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync,readdirSync} from 'node:fs';
const dec=readFileSync(new URL('../campo/DECISOES.md',import.meta.url),'utf8');
test('cegueiras do kernel registradas ordenadas',()=>{for(const t of ['compactação','confabulo','reconstrução','Consenso não é verificação','três listas'])assert.ok(dec.includes(t),t);});
test('termos abandonados com vigente',()=>{for(const t of ['intencao','solicitada','sem-desfecho','missing','nunca sucesso'])assert.ok(dec.includes(t),t);});
test('nenhum pending nasce estado enviada no código',()=>{for(const f of readdirSync(new URL('../assets/',import.meta.url))){if(!f.endsWith('.js'))continue;const s=readFileSync(new URL('../assets/'+f,import.meta.url),'utf8');assert.ok(!/estado\s*:\s*'enviada'/.test(s),f);}});
