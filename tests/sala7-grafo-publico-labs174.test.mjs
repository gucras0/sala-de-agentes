import {readFileSync,existsSync} from 'node:fs';import assert from 'node:assert';
const html=existsSync('sala7.html')?readFileSync('sala7.html','utf8'):'';
const js=existsSync('assets/grafo-publico.js')?readFileSync('assets/grafo-publico.js','utf8'):'';
assert(html.includes('<title>Sala 7'),'sala7 titulo');assert(js,'grafo js');
for(const s of ['dados públicos','fonte original','não é prova de culpa','sem vigilância','OpenPlanter','MIT','doações','contratos','lobby'])assert((html+js).toLowerCase().includes(s.toLowerCase()),s);
assert(/min-height:\s*(64|72|80)px/.test(html),'botoes grandes');
assert(html.length+js.length<70000,'leve Moto G15');
const m=await import('../assets/grafo-publico.js');
assert(m.EXEMPLO.nos.length>=5&&m.EXEMPLO.ligacoes.length>=4,'exemplo doadores');
for(const l of m.EXEMPLO.ligacoes){assert(/^https:\/\//.test(l.fonte),'fonte clicavel '+l.id);assert(l.evidencia,'evidencia')}
assert.equal(m.validarGrafo(m.EXEMPLO).ok,true);
assert.equal(m.validarGrafo({nos:[{id:'a',nome:'Pessoa comum',tipo:'pessoa'}],ligacoes:[]}).ok,false,'pessoa comum bloqueada');
assert.equal(m.validarGrafo({nos:[{id:'a',nome:'Empresa',tipo:'empresa'}],ligacoes:[{id:'x',de:'a',para:'a',rotulo:'x'}]}).ok,false,'sem fonte bloqueia');
assert(!JSON.stringify(m.EXEMPLO).match(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/),'sem CPF');
const sw=readFileSync('sw.js','utf8');assert(sw.includes('sala7.html')&&sw.includes('grafo-publico.js'),'precache sala7');
console.log('sala7-grafo-publico ok');
for(const s of ['claude-mem','markitdown','mem0','siyuan','logseq','OpenViking','khoj','gbrain','supermemory','segundo cérebro','memória local'])assert((html+js).toLowerCase().includes(s.toLowerCase()),s);
assert(m.SEGUNDO_CEREBRO.length>=9);for(const p of m.SEGUNDO_CEREBRO)assert(p.licenca&&p.url);

for(const t of ['TurboVec','TurboQuant','NÃO MEDIDO','SigDigger','sem interceptação privada','F.R.I.D.A.Y','World Monitor','500+ feeds','56 camadas','Ollama','sem 3D','agent-orchestrator','Kanban','branch','25+ harnesses','Roadmap Sala 7'])assert((html+js).includes(t),t);
assert(m.FERRAMENTAS.length>=5);for(const f of m.FERRAMENTAS)assert(f.licenca&&/^https:\/\//.test(f.url)&&f.cuidado,f.nome);
assert(m.ROADMAP_SALA78.length>=5);
const sala8=readFileSync('sala8.html','utf8');
for(const t of ['Sala 8','mapa de perguntas','Câmeras públicas legais','sem reconhecimento facial','não é prova de culpa','Roadmap agendado'])assert(sala8.includes(t),t);
assert(sw.includes('sala8.html'),'precache sala8');
console.log('sala7-ferramentas-sala8 ok');

for(const t of ['Shan Shui Infinite','paisagem','Jevbox','cita página/seção','permissões','MCP','GeoLibre','legendas','hot spot','BookOrbit','Kobo','KOReader','Kindle'])assert((html+js+sala8).includes(t),t);
assert(m.FERRAMENTAS.length>=9);
const portal=readFileSync('portal.html','utf8');assert(portal.includes('sala7.html')&&portal.includes('sala8.html'),'portal sala7/8');
console.log('sala7-mais-ferramentas ok');

for(const t of ['RAG-Anything','LightRAG','equação','Girru','memória local','kepano','JSON Canvas','Minimal','Flexoki','40 perguntas','Obsidian é proprietário e não entra','Paperless-ngx','OCR','buscável'])assert((html+js).includes(t),t);
assert(m.FERRAMENTAS.length>=13);
console.log('sala7-labs175 ok');

for(const t of ['NativeScreen','zoom automático','consentimento','Traverse','um cursor','flectar/mail','email aberto'])assert((html+js).includes(t),t);
assert(m.FERRAMENTAS.length>=16);
console.log('sala7-tela-cursor-mail ok');

for(const t of ['cidade 3D','mapas históricos','Ghost CMS','sem venda','Onyx','conectores','Neko','WebRTC','OpenSandbox','cofre de credencial','TaxHacker','recibo'])assert((html+js+sala8).includes(t),t);
assert(m.FERRAMENTAS.length>=21);
console.log('sala7-ghost-onyx-neko-sandbox-tax ok');

for(const t of ['Securo','finanças pessoais','DigUp','NetForge','offline','Project NOMAD','Kiwix','4 GB'])assert((html+js).includes(t),t);
assert(m.FERRAMENTAS.length>=25);
console.log('sala7-securo-digup-netforge-nomad ok');

for(const t of ['DriveCraft','rclone','backup','OpenDroid','planeja','confere','adapta','PARAR'])assert((html+js).includes(t),t);
assert(m.FERRAMENTAS.length>=27);
console.log('sala7-drivecraft-opendroid ok');
