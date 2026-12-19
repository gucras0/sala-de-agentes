import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const page = existsSync('alternativa-livre.html') ? readFileSync('alternativa-livre.html','utf8') : '';
assert.ok(page, 'alternativa-livre.html existe');
for (const s of ['OpenClaw','MIT','OpenCode','goose','Apache-2.0','UI-TARS','Open Ultron','browser-use','Google ADK','Omega','Hatamoto','Paperless','Nextcloud','AGPL-3.0','PR Agent','BYOK','chave da pessoa','Gateway','Parar','cota pausa sem retry','Moto G15','missionário','sem mudar nada','aparelho simples','muitas línguas','offline quando der','privacidade por padrão','muita gente'])
  assert.ok(page.includes(s), 'página cita ' + s);
for (const u of ['https://github.com/openclaw/openclaw','https://github.com/anomalyco/opencode','https://github.com/aaif-goose/goose','https://github.com/bytedance/UI-TARS-desktop','https://github.com/codeWithNitish01/OpenUltron','https://github.com/browser-use/browser-use','https://github.com/google/adk-python','https://github.com/future-agi/omega','https://github.com/Zen-Labs-Corp/hatamoto','https://github.com/paperless-ngx/paperless-ngx','https://github.com/nextcloud/server'])
  assert.ok(page.includes(u), 'link exato ' + u);
assert.ok(page.includes('-&gt;'), 'circuito ASCII presente');
assert.ok(page.length < 60000, 'página leve');
assert.ok(readFileSync('portal.html','utf8').includes('alternativa-livre.html'), 'portal liga');
assert.ok(readFileSync('sala6.html','utf8').includes('alternativa-livre.html'), 'sala6 liga');
console.log('alternativa-livre labs177 ok');
