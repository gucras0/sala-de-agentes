// Conferência MANUAL do hash do motor WebLLM na rede real.
// Fora do CI de propósito: CI não toca rede e o teste unitário usa
// mock — mock não prova que o hash fixado bate com o arquivo que o
// jsDelivr serve hoje. Rode na mão ao trocar WEBLLM_VERSAO:
//   node scripts/conferir-hash-webllm.mjs
// Sai != 0 se status, tamanho ou SHA-256 divergirem do fixado.
import { createHash } from 'node:crypto';
import { WEBLLM_RUNTIME_URL, WEBLLM_RUNTIME_SHA256 } from '../assets/madame-local.js';

const resp = await fetch(WEBLLM_RUNTIME_URL);
const bytes = Buffer.from(await resp.arrayBuffer());
const sha = createHash('sha256').update(bytes).digest('hex');
console.log('url:', WEBLLM_RUNTIME_URL);
console.log('status:', resp.status, 'bytes:', bytes.length);
console.log('sha256 rede:  ', sha);
console.log('sha256 fixado:', WEBLLM_RUNTIME_SHA256);
if (!resp.ok || sha !== WEBLLM_RUNTIME_SHA256) {
  console.error('DIVERGIU: não publique — confira versão/arquivo antes.');
  process.exit(1);
}
console.log('hash real confere.');
