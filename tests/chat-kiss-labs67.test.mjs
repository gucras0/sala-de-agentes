import assert from 'node:assert';import {readFileSync} from 'node:fs';
import {CHAT_VERSION} from '../assets/chat.js';
assert.match(CHAT_VERSION,/^labs\d+$/);
const h=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
// Frente KISS: assunto -> madames logadas -> abrir sala -> copiar log
for(const s of ['Sala das madames','id="assunto"','id="madames-logadas"','Na sala:','id="abrir-chaves"','id="abrir-tutorial"','id="ask"','id="copy-log"','⚙️ Mais opções','id="mais-opcoes"','id="mais-opcoes-canal"','id="madames-chaves"','id="apagar-chaves"','Apagar chaves guardadas','chaves ficam guardadas neste aparelho','id="tutorial-google"','labs'])assert.ok(h.includes(s),s);
assert.ok(h.indexOf('id="madames-logadas"')<h.indexOf('id="chatlog"'),'labs148 presença no topo do chat');
assert.ok(h.indexOf('id="madames-logadas"')<h.indexOf('id="ask"'));
assert.ok(h.indexOf('id="ask"')<h.indexOf('id="copy-log"'));
assert.ok(h.indexOf('id="copy-log"')<h.indexOf('id="mais-opcoes-canal"'),'resto recolhido depois do principal');
assert.ok(h.indexOf('id="sec-canal"')<h.indexOf('id="sec-tickets"'),'ticket fora da frente');
assert.ok(!h.includes('<details id="campos-api" open>')&&!h.includes('<details id="provedor-proprio" open>')&&!h.includes('<details id="freellms" open>')&&!h.includes('<details id="tutorial-google" open>'),'tudo recolhido ao abrir');
// Chaves guardadas no aparelho, com apagar; nunca no log
for(const s of ['sala-chat-keys-v1','salvarChaves','restaurarChaves','apagar-chaves','apagarChavesGuardadas(localStorage,valores)','abrir-tutorial','madames-logadas'])assert.ok(js.includes(s),s);
console.log('chat-kiss-labs102 OK');
