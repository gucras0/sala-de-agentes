// D7-D10: arquitetura fetch, cap único escola, sanitizer idempotente.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sanitizeTicket } from '../assets/chat.js';
import { callProvider } from '../assets/escola.js';
// arquitetura: benchmark/sumarizadora/espera/batch sem fetch direto
for (const arq of ['benchmark-madames.js','benchmark-debate.js','sumarizadora.js','espera-cota.js','batch-rodada.js','executor.js']) {
  const src = await readFile(new URL('../assets/'+arq, import.meta.url), 'utf8');
  assert.ok(!/\bfetch\s*\(|\bbrowserCall\s*\(/.test(src), arq+' fetch direto fora de escola.js');
}
// escola/app: mesmo registro com cap (dia+bolso+janela), não só dia
const app = await readFile(new URL('../assets/app.js', import.meta.url), 'utf8');
assert.ok(app.includes('registrarChamadaComCap'), 'app/escola registra com cap');
assert.ok(!app.includes('registrarChamadaDia(localStorage)'), 'app não registra só dia');
// meta do registro carrega provider/endpoint pro bolso da escola
let meta=null, fetches=0;
await callProvider({provider:'gemini',apiKey:'k',model:'m',prompt:'p',
  onChamada:m=>{meta=m;},
  fetchImpl:async()=>{fetches++;return{ok:true,status:200,json:async()=>({candidates:[{content:{parts:[{text:'ok'}]}}]})};}});
assert.equal(fetches,1); assert.equal(meta.tipo,'chat'); assert.equal(meta.provider,'gemini');
// sanitizer idempotente, tabela/verso preservados
for (const c of ['a\r\nb  \n\n','  x  ','','tabela\t| col\n','verso\nlinha\nlinha\n','incorrect api key provided: [chave apagada]'])
  assert.equal(sanitizeTicket(sanitizeTicket(c)), sanitizeTicket(c), JSON.stringify(c));
assert.ok(sanitizeTicket('tabela\t| col').includes('|'));
assert.ok(sanitizeTicket('verso\nlinha').includes('\n'));
console.log('arquitetura d7-d10 labs122 ok');
