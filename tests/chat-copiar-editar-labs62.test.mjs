import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION } from '../assets/chat.js';
assert.match(CHAT_VERSION,/^labs\d+$/);
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const s of ['id="log-edit"','Editar log antes de copiar','Copiar rascunho editado','Atualizar rascunho com a conversa','Copiar esta mensagem','user-select:text','-webkit-user-select:text','max-width:1100px;margin:10px auto','font-size:1.25em','labs102'])assert.ok(html.includes(s),s);
const js=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
for(const s of ["b.className='copy-msg'","span.className='msg-text'","copiarTexto(`<${m.author}> ${m.text}`",'logEditado','atualizarRascunho','textoDoLog',"$('copy-log-edit')","$('edit-log')","$('refresh-log-edit')"])assert.ok(js.includes(s),s);
console.log('chat-copiar-editar-labs102 OK');
