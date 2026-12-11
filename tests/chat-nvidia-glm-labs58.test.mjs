import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import {collectAgents,CHAT_VERSION} from '../assets/chat.js';
import {PROVIDERS,detectProvider} from '../assets/escola.js';
assert.equal(CHAT_VERSION,'labs101');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
for(const s of ['Madame NVIDIA','data-provider="nvidia"','data-model="z-ai/glm-5.3-flash"','z-ai/glm-5.2','nvapi-','trial','nunca é o padrão','livro restrito','build.nvidia.com/models','nvidia-modelo-busca','labs101'])assert.ok(html.includes(s),s);
assert.equal(detectProvider('nvapi-exemplo'), 'nvidia');
assert.equal(PROVIDERS.nvidia.endpoint,'https://integrate.api.nvidia.com/v1/chat/completions');
const a=collectAgents([{provider:'nvidia',nick:'Madame GLM',key:'nvapi-exemplo',model:'z-ai/glm-5.2'}]);
assert.equal(a[0].model,'z-ai/glm-5.2'); assert.equal(a[0].nick,'Madame GLM');
// sem campo preenchido, GLM nunca entra sozinho (não é padrão)
assert.equal(collectAgents([{provider:'nvidia',nick:'Madame GLM',key:'',model:'z-ai/glm-5.2'}]).length,0);
console.log('chat-nvidia-glm-labs101 OK');
