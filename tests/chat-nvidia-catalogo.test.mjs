import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { NVIDIA_MODELOS, NVIDIA_ENDPOINT, buscarModelosNVIDIA, modeloNVIDIAConferido } from '../assets/nvidia-catalogo.js';

assert.equal(NVIDIA_ENDPOINT,'https://integrate.api.nvidia.com/v1/chat/completions');
assert.ok(NVIDIA_MODELOS.length>=7);
for(const m of NVIDIA_MODELOS){assert.match(m.id,/^[\w.-]+\/[\w.-]+$/);assert.ok(m.pagina.startsWith('https://build.nvidia.com/'));}
assert.equal(new Set(NVIDIA_MODELOS.map(m=>m.id)).size,NVIDIA_MODELOS.length);
assert.ok(buscarModelosNVIDIA('glm').some(m=>m.id==='z-ai/glm-5.3-flash'));
assert.ok(buscarModelosNVIDIA('kimi').some(m=>m.id==='moonshotai/kimi-k3.1-pro'));
assert.equal(buscarModelosNVIDIA('').length,NVIDIA_MODELOS.length);
assert.ok(modeloNVIDIAConferido('z-ai/glm-5.3-flash'));
assert.ok(!modeloNVIDIAConferido('inventado/modelo'));
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.ok(html.includes('Madame NVIDIA'));assert.ok(html.includes('id="nvidia-modelo-busca"'));
assert.ok(html.includes('list="nvidia-modelos"'));assert.ok(html.includes('CORS do navegador incerto'));
for(const m of NVIDIA_MODELOS)assert.ok(html.includes(`value="${m.id}"`),m.id);
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(chat.includes('buscarModelosNVIDIA'));assert.ok(chat.includes('modeloNVIDIAConferido'));
console.log('chat-nvidia-catalogo ok');
