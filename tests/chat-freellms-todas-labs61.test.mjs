import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { FREELLMS_PROVIDERS } from '../assets/freellms-catalogo.js';
import { PROVIDERS } from '../assets/escola.js';
import { collectAgents } from '../assets/chat.js';
const names=['Ollama Cloud','NVIDIA NIM','Google Gemini','OpenRouter','Kilo Code','Agnes AI','Groq','OVHcloud AI Endpoints','ModelScope','Cerebras','SambaNova','Cloudflare Workers AI','LLM7.io','Z AI (Zhipu AI)','GitHub Models','Aion Labs','Mistral AI','Cohere','Glhf.chat','SiliconFlow','Chutes.ai','Hugging Face','Grok (xAI)','OpenCode Zen'];
assert.deepEqual(FREELLMS_PROVIDERS.map(p=>p.name),names,'todos sem exceção');
for(const p of FREELLMS_PROVIDERS){assert.ok(p.models.length,p.name);assert.ok(p.limit,p.name);}
assert.ok(PROVIDERS.custom,'genérico OpenAI-compatível cobre todos');
const a=collectAgents([{provider:'custom',name:'Kilo Code',nick:'Madame Kilo',key:'chave-da-pessoa',model:'cohere/north-mini-code:free',endpoint:'https://api.kilo.ai/api/gateway/chat/completions'}]);
assert.equal(a[0].name,'Kilo Code');assert.equal(a[0].endpoint,'https://api.kilo.ai/api/gateway/chat/completions');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.match(html,/Todas as IAs grátis sem cartão/);assert.match(html,/sem chave pública/);assert.match(html,/CORS <b>não provados<\/b>/);
console.log('freellms todas labs102 ok',FREELLMS_PROVIDERS.length);
