import assert from 'node:assert';import fs from 'node:fs';
const html=fs.readFileSync(new URL('../chat.html',import.meta.url),'utf8');
const js=fs.readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.match(html,/Fronteira de dados/);assert.match(html,/não<\/b> quer dizer que nada sai/);
assert.match(html,/outro envio a terceiro/);assert.match(html,/id="modo-restrito"/);
assert.match(html,/Alma = memória local, não consciência/);
assert.match(js,/modo restrito\/Missão ligado: nada sai do aparelho/);
assert.match(fs.readFileSync(new URL('../assets/swarm-army.js',import.meta.url),'utf8'),/SAEM do aparelho pros provedores/);assert.match(js,/benchmark de empresa bloqueado/);
assert.match(html,/labs\d+/);console.log('ok fronteira dados labs102');
