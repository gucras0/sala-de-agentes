import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert';
const html=existsSync('sala6.html')?readFileSync('sala6.html','utf8'):'';
const js=existsSync('assets/sala6.js')?readFileSync('assets/sala6.js','utf8'):'';
assert(html,'sala6.html existe');
assert(js,'assets/sala6.js existe');
// Pergunta inicial + opções grandes tocáveis
assert(html.includes('<title>Sala 6</title>'),'titulo Sala 6');
assert(/O que você quer fazer\?/.test(html),'pergunta o que a pessoa quer');
for(const op of ['Conversar','Editar código','Traduzir','Revisar PR','Música','Experimento','GitHub','Drive','Voz','Câmera'])
  assert(html.includes(op),'opção grande: '+op);
assert(/min-height:\s*(64|72|80)px/.test(html),'botões grandes tocáveis >=64px');
// Tudo numa página só
for(const s of ['portal.html','nuvem.html','laboratorio.html','swarm.html','chat.html','vibe.html','humanrights.bio.link','Tradutor-ccxp','carrodogolpe'])
  assert(html.includes(s),'link/seção: '+s);
for(const s of ['Grupo de jornalistas asiáticos','PR Agent','OpenRouter','Gemini','NVIDIA','Ollama','sessão longa','cápsula','PARAR'])
  assert((html+js).includes(s),'conteúdo: '+s);
// Voz/câmera só com consentimento/toque, editor leve, chave não salva
assert(/SpeechRecognition|webkitSpeechRecognition/.test(js),'voz pt-BR');
assert(/getUserMedia/.test(js)&&/consent/i.test(html+js),'câmera só com consentimento');
assert(/id="editor"/.test(html)&&/autocorrect="off"/.test(html),'editor leve sem autocorrect');
assert(!/localStorage\.setItem\([^)]*chave/i.test(js),'chave nunca salva');
assert(/pausado-cota|sem retry/i.test(html+js),'cota sem retry');
// Leve Moto G15: página+js próprios pequenos, sem modelo pesado
assert(html.length+js.length<60000,'sala6 leve <60KB: '+(html.length+js.length));
// Versão única labs176 no sw e precache
const sw=readFileSync('sw.js','utf8');
assert(sw.includes("VERSION='labs176'"),'sw labs176');
assert(sw.includes('sala6.html'),'precache terminal');
for(const s of ['Governança da IA','Quem autoriza','Quem monitora','Quem interrompe','Registro de ações','Marco Legal','sem inventar lei'])
  assert(html.includes(s),'governanca: '+s);
console.log('sala6-labs176 ok');
