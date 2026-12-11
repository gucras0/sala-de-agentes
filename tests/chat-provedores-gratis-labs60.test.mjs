import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { PROVIDERS, detectProvider, stripProviderHint } from '../assets/escola.js';
import { collectAgents } from '../assets/chat.js';
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
// campos verificados com aviso
for(const id of ['cerebras','cloudflare','github','aion','mistral','huggingface'])
  assert(html.includes(`data-provider="${id}"`), 'campo '+id);
assert(html.includes('agent-project')&&html.includes('Account ID da Cloudflare'));
assert(html.includes('sem API grátis hoje')&&html.includes('sem crédito grátis hoje'));
assert(html.includes('OpenCode Zen')&&html.includes('403')&&html.includes('Chutes')&&html.includes('Glhf'));
// modelos conferidos, sem inventar
assert.equal(PROVIDERS.cerebras.tiers.mid,'gpt-oss-120b');
assert.equal(PROVIDERS.aion.endpoint,'https://api.aionlabs.ai/v1/chat/completions');
assert.equal(detectProvider('aion:chave-teste-123'),'aion');
assert.equal(stripProviderHint('aion:chave-teste-123').key,'chave-teste-123');
const agents=collectAgents([{provider:'cloudflare',key:'token-teste',nick:'Madame Cloudflare',model:'@cf/meta/llama-3.3-70b-instruct-fp8-fast',projectId:'conta123'}]);
assert.equal(agents[0].projectId,'conta123');
console.log('ok provedores gratis labs101');
