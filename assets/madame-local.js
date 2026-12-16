// Madame Local (labs119, pedido do Gustavo): IA gratuita rodada no
// próprio computador/celular, via WebLLM + WebGPU, num Web Worker
// isolado. Desligada por padrão: nada baixa sem a pessoa apertar o
// botão "De graça, sem fichinha", escolher o modelo e confirmar o
// download com tamanho estimado na tela. Geração é local: zero
// chamada de API de empresa, zero fichinha. Erro é honesto e nunca
// cai em silêncio pra API externa.
//
// Catálogo (pedido do Gustavo 11/12/2026: todas do mercado, por
// ordem de peso): todas as famílias de chat do catálogo pré-pronto
// do WebLLM 0.2.89, um build q4f16_1 por modelo (SmolLM2 135M só
// tem q0f16; Llama 70B só q3f16), ordenadas pela memória estimada
// ao rodar (vram_required_MB do catálogo oficial, arredondada).
// Fora: embedding, visão (VLM) e modelo base sem chat. Licença é
// a do modelo, não a do site: onde não é Apache/MIT, vai escrito
// "ver cartão" e a pessoa confirma sabendo. Download dos 3
// originais é o estimado de antes; o resto é estimativa grosseira
// (~55% da memória, build q4), nunca medição. Padrão continua o
// SmolLM2 360M (menor prático já testado no campo). Um por vez.
export const WEBLLM_VERSAO = '0.2.89';
// Supply chain (auditoria Google 11/12/2026): import() dinâmico não
// tem SRI. O bundle /+esm do jsDelivr é gerado na hora e o próprio
// jsDelivr avisa "Do NOT use SRI with dynamically generated files" —
// hash dele pode mudar sem o pacote mudar. Por isso o motor vem do
// arquivo estático do pacote (lib/index.js, imutável por versão,
// ~6,8 MB, Apache-2.0, ESM sem imports externos) e o worker confere
// o SHA-256 fixado abaixo ANTES de importar: baixou, conferiu,
// importou via blob. Divergiu: erro honesto, nada executa. Self-host
// dos 6,8 MB no repo foi descartado por ora: incha clone/Pages e a
// publicação labs119 já estourou 413 em lotes; hash fixado dá a
// integridade sem vendorizar. Pesos do modelo continuam vindo do
// Hugging Face pelo próprio WebLLM. Limite honesto: o WebLLM
// 0.2.89 aceita integridade opcional pra config/WASM/tokenizer,
// mas os registros pré-prontos do catálogo não trazem esses hashes
// e a Sala ainda não os fixa; os fragmentos de pesos ficam fora
// desse mecanismo. Hash do motor JS NÃO fecha a supply chain
// inteira — ver docs/tutorial-modelo-local.md.
export const WEBLLM_RUNTIME_URL =
  'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@' + WEBLLM_VERSAO + '/lib/index.js';
export const WEBLLM_RUNTIME_SHA256 =
  '2655840c7eb90cd8b310a3e3394a91fae30d20012fd8274e9291d688e88325b5';
export async function sha256Hex(dados, subtle = globalThis.crypto?.subtle) {
  if (!subtle?.digest) throw new Error('este navegador não tem crypto.subtle — não dá pra conferir a integridade do motor local; nada foi executado');
  const buf = await subtle.digest('SHA-256', dados);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// Baixa o motor, confere o hash fixado e só então importa. Injetável
// pra teste sem rede. Nunca importa código não conferido.
export async function carregarMotorVerificado({
  url = WEBLLM_RUNTIME_URL, sha256 = WEBLLM_RUNTIME_SHA256,
  fetchImpl = globalThis.fetch, importImpl = (u) => import(u),
  subtle = globalThis.crypto?.subtle,
  criarBlobUrl = (bytes) => URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' })),
  revogarBlobUrl = (u) => URL.revokeObjectURL(u),
} = {}) {
  const resp = await fetchImpl(url);
  if (!resp?.ok) throw new Error('download do motor WebLLM falhou (HTTP ' + (resp?.status ?? '?') + ') — nada foi executado');
  const bytes = await resp.arrayBuffer();
  const hash = await sha256Hex(bytes, subtle);
  if (hash !== sha256)
    throw new Error('integridade do motor WebLLM não confere (SHA-256 divergiu do fixado na Sala) — código não conferido não executa; nenhuma API externa foi chamada');
  const blobUrl = criarBlobUrl(bytes);
  try {
    return await importImpl(blobUrl);
  } finally {
    // Sem revoke, cada reinício do worker retém o blob do motor
    // (~6,8 MB) na tabela de URLs do processo. Import assentou
    // (sucesso ou erro), a URL não é mais necessária: o módulo
    // carregado é arquivo único, sem import relativo tardio.
    try { revogarBlobUrl(blobUrl); } catch {}
  }
}
export const MODELOS_LOCAIS = [
  { id: 'smollm2-135m-instruct', porte: 'pequeno', nome: 'SmolLM2 135M', modelId: 'SmolLM2-135M-Instruct-q0f16-MLC', downloadMB: 198, memoriaMB: 360, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'smollm2-360m', porte: 'pequeno', nome: 'SmolLM2 360M', modelId: 'SmolLM2-360M-Instruct-q4f16_1-MLC', downloadMB: 210, memoriaMB: 376, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'lfm2.5-350m', porte: 'pequeno', nome: 'LFM2.5 350M', modelId: 'LFM2.5-350M-q4f16_1-MLC', downloadMB: 293, memoriaMB: 532, licenca: 'LFM Open License — ver cartão', contexto: 4096 },
  { id: 'tinyllama-1.1b-chat-v0.4', porte: 'pequeno', nome: 'TinyLlama 1.1B Chat v0.4', modelId: 'TinyLlama-1.1B-Chat-v0.4-q4f16_1-MLC', downloadMB: 383, memoriaMB: 697, licenca: 'Apache-2.0', contexto: 2048 },
  { id: 'tinyllama-1.1b-chat-v1.0', porte: 'pequeno', nome: 'TinyLlama 1.1B Chat v1.0', modelId: 'TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC', downloadMB: 383, memoriaMB: 697, licenca: 'Apache-2.0', contexto: 2048 },
  { id: 'gemma3-1b-it', porte: 'pequeno', nome: 'Gemma 3 1B', modelId: 'gemma3-1b-it-q4f16_1-MLC', downloadMB: 391, memoriaMB: 711, licenca: 'Termos Gemma — ver cartão', contexto: 4096 },
  { id: 'llama-3.2-1b-instruct', porte: 'pequeno', nome: 'Llama 3.2 1B', modelId: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', downloadMB: 483, memoriaMB: 879, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'qwen2-0.5b-instruct', porte: 'pequeno', nome: 'Qwen2 0.5B', modelId: 'Qwen2-0.5B-Instruct-q4f16_1-MLC', downloadMB: 520, memoriaMB: 945, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-0.5b', porte: 'pequeno', nome: 'Qwen2.5 0.5B', modelId: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC', downloadMB: 270, memoriaMB: 945, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-coder-0.5b-instruct', porte: 'pequeno', nome: 'Qwen2.5-Coder 0.5B', modelId: 'Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC', downloadMB: 520, memoriaMB: 945, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'lfm2.5-1.2b-instruct', porte: 'médio', nome: 'LFM2.5 1.2B', modelId: 'LFM2.5-1.2B-Instruct-q4f16_1-MLC', downloadMB: 551, memoriaMB: 1001, licenca: 'LFM Open License — ver cartão', contexto: 4096 },
  { id: 'qwen3-0.6b', porte: 'médio', nome: 'Qwen3 0.6B', modelId: 'Qwen3-0.6B-q4f16_1-MLC', downloadMB: 772, memoriaMB: 1403, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'gemma-2b-it', porte: 'médio', nome: 'Gemma 2B (antigo)', modelId: 'gemma-2b-it-q4f16_1-MLC', downloadMB: 812, memoriaMB: 1477, licenca: 'Termos Gemma — ver cartão', contexto: 4096 },
  { id: 'minicpm5-2b', porte: 'médio', nome: 'MiniCPM5 2B', modelId: 'MiniCPM5-2B-q4f16_1-MLC', downloadMB: 872, memoriaMB: 1586, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'qwen3.5-0.8b', porte: 'médio', nome: 'Qwen3.5 0.8B', modelId: 'Qwen3.5-0.8B-q4f16_1-MLC', downloadMB: 896, memoriaMB: 1629, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'qwen2-1.5b-instruct', porte: 'médio', nome: 'Qwen2 1.5B', modelId: 'Qwen2-1.5B-Instruct-q4f16_1-MLC', downloadMB: 897, memoriaMB: 1630, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2-math-1.5b-instruct', porte: 'médio', nome: 'Qwen2-Math 1.5B', modelId: 'Qwen2-Math-1.5B-Instruct-q4f16_1-MLC', downloadMB: 897, memoriaMB: 1630, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-1.5b', porte: 'médio', nome: 'Qwen2.5 1.5B', modelId: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', downloadMB: 880, memoriaMB: 1630, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-coder-1.5b-instruct', porte: 'médio', nome: 'Qwen2.5-Coder 1.5B', modelId: 'Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC', downloadMB: 897, memoriaMB: 1630, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-math-1.5b-instruct', porte: 'médio', nome: 'Qwen2.5-Math 1.5B', modelId: 'Qwen2.5-Math-1.5B-Instruct-q4f16_1-MLC', downloadMB: 897, memoriaMB: 1630, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'smollm2-1.7b-instruct', porte: 'médio', nome: 'SmolLM2 1.7B', modelId: 'SmolLM2-1.7B-Instruct-q4f16_1-MLC', downloadMB: 976, memoriaMB: 1774, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'olmo-2-0425-1b-instruct', porte: 'médio', nome: 'OLMo 2 1B', modelId: 'OLMo-2-0425-1B-Instruct-q4f16_1-MLC', downloadMB: 977, memoriaMB: 1777, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'gemma-2-2b-it', porte: 'médio', nome: 'Gemma 2 2B', modelId: 'gemma-2-2b-it-q4f16_1-MLC', downloadMB: 1042, memoriaMB: 1895, licenca: 'Termos Gemma — ver cartão', contexto: 4096 },
  { id: 'gemma-2-2b-jpn-it', porte: 'médio', nome: 'Gemma 2 2B japonês', modelId: 'gemma-2-2b-jpn-it-q4f16_1-MLC', downloadMB: 1042, memoriaMB: 1895, licenca: 'Termos Gemma — ver cartão', contexto: 4096 },
  { id: 'qwen3-1.7b', porte: 'médio', nome: 'Qwen3 1.7B', modelId: 'Qwen3-1.7B-q4f16_1-MLC', downloadMB: 1120, memoriaMB: 2037, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'smollm3-3b', porte: 'médio', nome: 'SmolLM3 3B', modelId: 'SmolLM3-3B-q4f16_1-MLC', downloadMB: 1129, memoriaMB: 2053, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'stablelm-2-zephyr-1-6b', porte: 'médio', nome: 'StableLM 2 Zephyr 1.6B', modelId: 'stablelm-2-zephyr-1_6b-q4f16_1-MLC', downloadMB: 1148, memoriaMB: 2088, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'qwen3.5-2b', porte: 'médio', nome: 'Qwen3.5 2B', modelId: 'Qwen3.5-2B-q4f16_1-MLC', downloadMB: 1235, memoriaMB: 2245, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'hermes-3-llama-3.2-3b', porte: 'médio', nome: 'Hermes 3 Llama 3.2 3B', modelId: 'Hermes-3-Llama-3.2-3B-q4f16_1-MLC', downloadMB: 1245, memoriaMB: 2264, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'llama-3.2-3b-instruct', porte: 'médio', nome: 'Llama 3.2 3B', modelId: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', downloadMB: 1245, memoriaMB: 2264, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'qwen2.5-3b-instruct', porte: 'grande', nome: 'Qwen2.5 3B', modelId: 'Qwen2.5-3B-Instruct-q4f16_1-MLC', downloadMB: 1378, memoriaMB: 2505, licenca: 'Qwen Research (não comercial) — ver cartão', contexto: 4096 },
  { id: 'qwen2.5-coder-3b-instruct', porte: 'grande', nome: 'Qwen2.5-Coder 3B', modelId: 'Qwen2.5-Coder-3B-Instruct-q4f16_1-MLC', downloadMB: 1378, memoriaMB: 2505, licenca: 'Qwen Research (não comercial) — ver cartão', contexto: 4096 },
  { id: 'ministral-3-3b-instruct-2512-bf16', porte: 'grande', nome: 'Ministral 3 3B Instruct', modelId: 'Ministral-3-3B-Instruct-2512-BF16-q4f16_1-MLC', downloadMB: 1575, memoriaMB: 2864, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'ministral-3-3b-reasoning-2512', porte: 'grande', nome: 'Ministral 3 3B Reasoning', modelId: 'Ministral-3-3B-Reasoning-2512-q4f16_1-MLC', downloadMB: 1575, memoriaMB: 2864, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'redpajama-incite-chat-3b-v1', porte: 'grande', nome: 'RedPajama INCITE Chat 3B', modelId: 'RedPajama-INCITE-Chat-3B-v1-q4f16_1-MLC', downloadMB: 1635, memoriaMB: 2972, licenca: 'Apache-2.0', contexto: 2048 },
  { id: 'gemma-4-e2b-it', porte: 'grande', nome: 'Gemma 4 E2B', modelId: 'gemma-4-E2B-it-q4f16_1-MLC', downloadMB: 1863, memoriaMB: 3387, licenca: 'Termos Gemma — ver cartão', contexto: 4096 },
  { id: 'qwen3-4b', porte: 'grande', nome: 'Qwen3 4B', modelId: 'Qwen3-4B-q4f16_1-MLC', downloadMB: 1888, memoriaMB: 3432, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'phi-4-mini-instruct', porte: 'grande', nome: 'Phi-4 mini', modelId: 'Phi-4-mini-instruct-q4f16_1-MLC', downloadMB: 1891, memoriaMB: 3438, licenca: 'MIT', contexto: 4096 },
  { id: 'phi-3-mini-4k-instruct', porte: 'grande', nome: 'Phi-3 mini 4k (antigo)', modelId: 'Phi-3-mini-4k-instruct-q4f16_1-MLC', downloadMB: 2020, memoriaMB: 3672, licenca: 'MIT', contexto: 4096 },
  { id: 'phi-3.5-mini-instruct', porte: 'grande', nome: 'Phi-3.5 mini', modelId: 'Phi-3.5-mini-instruct-q4f16_1-MLC', downloadMB: 2020, memoriaMB: 3672, licenca: 'MIT', contexto: 4096 },
  { id: 'qwen3.5-4b', porte: 'grande', nome: 'Qwen3.5 4B', modelId: 'Qwen3.5-4B-q4f16_1-MLC', downloadMB: 2127, memoriaMB: 3868, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'hermes-2-pro-mistral-7b', porte: 'grande', nome: 'Hermes 2 Pro Mistral 7B', modelId: 'Hermes-2-Pro-Mistral-7B-q4f16_1-MLC', downloadMB: 2218, memoriaMB: 4033, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'mistral-7b-instruct-v0.2', porte: 'grande', nome: 'Mistral 7B v0.2', modelId: 'Mistral-7B-Instruct-v0.2-q4f16_1-MLC', downloadMB: 2515, memoriaMB: 4573, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'mistral-7b-instruct-v0.3', porte: 'grande', nome: 'Mistral 7B v0.3', modelId: 'Mistral-7B-Instruct-v0.3-q4f16_1-MLC', downloadMB: 2515, memoriaMB: 4573, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'neuralhermes-2.5-mistral-7b', porte: 'grande', nome: 'NeuralHermes 2.5 Mistral 7B', modelId: 'NeuralHermes-2.5-Mistral-7B-q4f16_1-MLC', downloadMB: 2515, memoriaMB: 4573, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'openhermes-2.5-mistral-7b', porte: 'grande', nome: 'OpenHermes 2.5 Mistral 7B', modelId: 'OpenHermes-2.5-Mistral-7B-q4f16_1-MLC', downloadMB: 2515, memoriaMB: 4573, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'wizardmath-7b-v1.1', porte: 'grande', nome: 'WizardMath 7B', modelId: 'WizardMath-7B-V1.1-q4f16_1-MLC', downloadMB: 2515, memoriaMB: 4573, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'hermes-3-llama-3.1-8b', porte: 'grande', nome: 'Hermes 3 Llama 3.1 8B', modelId: 'Hermes-3-Llama-3.1-8B-q4f16_1-MLC', downloadMB: 2682, memoriaMB: 4876, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'hermes-2-pro-llama-3-8b', porte: 'grande', nome: 'Hermes 2 Pro Llama 3 8B', modelId: 'Hermes-2-Pro-Llama-3-8B-q4f16_1-MLC', downloadMB: 2737, memoriaMB: 4976, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'hermes-2-theta-llama-3-8b', porte: 'grande', nome: 'Hermes 2 Theta Llama 3 8B', modelId: 'Hermes-2-Theta-Llama-3-8B-q4f16_1-MLC', downloadMB: 2737, memoriaMB: 4976, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'deepseek-r1-distill-llama-8b', porte: 'gigante', nome: 'DeepSeek R1 Distill Llama 8B', modelId: 'DeepSeek-R1-Distill-Llama-8B-q4f16_1-MLC', downloadMB: 2751, memoriaMB: 5001, licenca: 'MIT', contexto: 4096, raciocina: true },
  { id: 'llama-3-8b-instruct', porte: 'gigante', nome: 'Llama 3 8B', modelId: 'Llama-3-8B-Instruct-q4f16_1-MLC', downloadMB: 2751, memoriaMB: 5001, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'llama-3.1-8b-instruct', porte: 'gigante', nome: 'Llama 3.1 8B', modelId: 'Llama-3.1-8B-Instruct-q4f16_1-MLC', downloadMB: 2751, memoriaMB: 5001, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'deepseek-r1-distill-qwen-7b', porte: 'gigante', nome: 'DeepSeek R1 Distill Qwen 7B', modelId: 'DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC', downloadMB: 2809, memoriaMB: 5107, licenca: 'MIT', contexto: 4096, raciocina: true },
  { id: 'qwen2-7b-instruct', porte: 'gigante', nome: 'Qwen2 7B', modelId: 'Qwen2-7B-Instruct-q4f16_1-MLC', downloadMB: 2809, memoriaMB: 5107, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'qwen2-math-7b-instruct', porte: 'gigante', nome: 'Qwen2-Math 7B', modelId: 'Qwen2-Math-7B-Instruct-q4f16_1-MLC', downloadMB: 2809, memoriaMB: 5107, licenca: 'ver licença no cartão do modelo', contexto: 4096 },
  { id: 'qwen2.5-7b-instruct', porte: 'gigante', nome: 'Qwen2.5 7B', modelId: 'Qwen2.5-7B-Instruct-q4f16_1-MLC', downloadMB: 2809, memoriaMB: 5107, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen2.5-coder-7b-instruct', porte: 'gigante', nome: 'Qwen2.5-Coder 7B', modelId: 'Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC', downloadMB: 2809, memoriaMB: 5107, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'qwen3-8b', porte: 'gigante', nome: 'Qwen3 8B', modelId: 'Qwen3-8B-q4f16_1-MLC', downloadMB: 3133, memoriaMB: 5696, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'gemma-2-9b-it', porte: 'gigante', nome: 'Gemma 2 9B', modelId: 'gemma-2-9b-it-q4f16_1-MLC', downloadMB: 3532, memoriaMB: 6422, licenca: 'Termos Gemma — ver cartão', contexto: 4096 },
  { id: 'qwen3.5-9b', porte: 'gigante', nome: 'Qwen3.5 9B', modelId: 'Qwen3.5-9B-q4f16_1-MLC', downloadMB: 3538, memoriaMB: 6433, licenca: 'Apache-2.0', contexto: 4096, raciocina: true },
  { id: 'olmo-2-1124-7b-instruct', porte: 'gigante', nome: 'OLMo 2 7B', modelId: 'OLMo-2-1124-7B-Instruct-q4f16_1-MLC', downloadMB: 3563, memoriaMB: 6479, licenca: 'Apache-2.0', contexto: 4096 },
  { id: 'llama-2-7b-chat-hf', porte: 'gigante', nome: 'Llama 2 7B Chat', modelId: 'Llama-2-7b-chat-hf-q4f16_1-MLC', downloadMB: 3712, memoriaMB: 6749, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'llama-2-13b-chat-hf', porte: 'gigante', nome: 'Llama 2 13B Chat', modelId: 'Llama-2-13b-chat-hf-q4f16_1-MLC', downloadMB: 6498, memoriaMB: 11814, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'llama-3-70b-instruct', porte: 'gigante', nome: 'Llama 3 70B', modelId: 'Llama-3-70B-Instruct-q3f16_1-MLC', downloadMB: 17134, memoriaMB: 31153, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
  { id: 'llama-3.1-70b-instruct', porte: 'gigante', nome: 'Llama 3.1 70B', modelId: 'Llama-3.1-70B-Instruct-q3f16_1-MLC', downloadMB: 17134, memoriaMB: 31153, licenca: 'licença Llama (Meta) — ver cartão', contexto: 4096 },
];
export const MODELO_LOCAL_PADRAO = MODELOS_LOCAIS.find(m => m.id === 'smollm2-360m');
export function modeloLocalPorId(id) {
  return MODELOS_LOCAIS.find(m => m.id === id || m.modelId === id) || MODELO_LOCAL_PADRAO;
}
export function ehMadameLocal(k = {}) {
  return k?.provider === 'local-webllm' || k?.local === true;
}
export function agenteMadameLocal(modelo = MODELO_LOCAL_PADRAO) {
  const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
  return { provider: 'local-webllm', local: true, key: '', endpoint: '',
    name: 'Madame Local · ' + m.nome + ' (no aparelho, sem fichinha)',
    nick: 'Madame Local', model: m.modelId, modeloLocalId: m.id };
}
// Detecção sem baixar nada: só pergunta ao navegador se há WebGPU,
// adaptador e shader-f16 (os builds q4f16 exigem). Não cria worker,
// não importa runtime, não toca rede.
export async function detectarWebGPU(nav = globalThis.navigator) {
  if (!nav?.gpu?.requestAdapter)
    return { ok: false, webgpu: false, shaderF16: false,
      motivo: 'este navegador não mostra WebGPU — a madame local não roda aqui; nada foi baixado' };
  let adapter = null;
  try { adapter = await nav.gpu.requestAdapter(); } catch { adapter = null; }
  if (!adapter)
    return { ok: false, webgpu: true, shaderF16: false,
      motivo: 'WebGPU existe, mas nenhum adaptador de GPU respondeu — a madame local não roda aqui; nada foi baixado' };
  const shaderF16 = !!adapter.features?.has?.('shader-f16');
  if (!shaderF16)
    return { ok: false, webgpu: true, shaderF16: false,
      motivo: 'a GPU deste aparelho não tem shader-f16, que os modelos locais da Sala exigem — nada foi baixado e nenhuma API externa foi chamada' };
  // Pré-teste explícito (auditoria revisão): limites do adaptador
  // separam 'WebGPU ausente' de 'memória/buffer insuficiente' no spike.
  const limites = {};
  for (const k of ['maxBufferSize','maxStorageBufferBindingSize','maxComputeWorkgroupStorageSize'])
    if (Number.isFinite(adapter.limits?.[k])) limites[k] = adapter.limits[k];
  return { ok: true, webgpu: true, shaderF16: true, limites,
    motivo: 'WebGPU com shader-f16 detectado, sem baixar nada' };
}
// Contexto do modelo pequeno é 4k tokens e o prefill no celular
// fraco é lento (campo labs119: revisão gigante, 2 min sem fala e
// a pessoa parou). Prompt local teto 4500 caracteres (~1,1k
// tokens estimados) + resposta teto 400 tokens: prompt gigante
// (mula/ZIP/log/revisão) é cortado com marca honesta, começo e fim. A
// instrução de português vai sempre, porque modelo pequeno erra a
// língua fácil. Qualidade fraca é dita, nunca disfarçada.
export const PROMPT_LOCAL_MAX_CHARS = 4500;
export const MAX_TOKENS_LOCAL = 400;
export function promptLocal(prompt = '') {
  let texto = String(prompt || '');
  if (texto.length > PROMPT_LOCAL_MAX_CHARS) {
    const cabeca = texto.slice(0, 1600);
    const cauda = texto.slice(-(PROMPT_LOCAL_MAX_CHARS - 1600 - 120));
    texto = cabeca + '\n\n[…corte honesto da madame local: o meio não coube no modelo pequeno…]\n\n' + cauda;
  }
  return 'Responda em português simples e curto. Você é um modelo pequeno rodando no aparelho da pessoa: se não souber, diga que não sabe; não invente fato, número nem fonte.\n\n' + texto;
}
// labs157 (auditoria Google): Sala e Tradutor dividem a mesma
// origem (gucras0.github.io) e o mesmo orçamento de armazenamento.
// Sem espaço medido, baixar modelo grande pode despejar o guardado
// do Tradutor. estimate desconhecida = cabe null (não medido).
export function espacoParaDownload(estimate, downloadMB) {
  const quota = Number(estimate?.quota) || 0, usage = Number(estimate?.usage) || 0;
  const precisa = Math.max(0, Number(downloadMB) || 0) * 1048576;
  if (!quota) return { cabe: null, livreMB: null, precisaMB: Math.round(precisa / 1048576) };
  const livre = Math.max(0, quota - usage);
  return { cabe: usage + precisa <= quota * 0.95, livreMB: Math.round(livre / 1048576), precisaMB: Math.round(precisa / 1048576) };
}
// labs159: gate executável — carregar (primeiro byte) só roda com
// espaço medido cabendo E confirmação. Sem medida (cabe null) ou
// sem caber, nenhum byte baixa. Testável com espião de carregar.
export async function baixarModeloLocalComGate({estimate=null,downloadMB=0,confirmar=()=>false,carregar,aoBloquear=null,aoCancelar=null}={}) {
  const esp=espacoParaDownload(estimate,downloadMB);
  if(esp.cabe!==true){aoBloquear?.(esp);return{baixou:false,motivo:esp.cabe===null?'sem-medida':'sem-espaco',esp};}
  if(!confirmar(esp)){aoCancelar?.(esp);return{baixou:false,motivo:'cancelado',esp};}
  await carregar(esp);
  return{baixou:true,motivo:'baixou',esp};
}
export function textoConfirmacaoDownload(modelo = MODELO_LOCAL_PADRAO) {
  const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
  return 'Baixar a madame local ' + m.nome + ' (' + m.porte + ', licença ' + m.licenca + ')?\n\n' +
    'Download estimado: cerca de ' + m.downloadMB + ' MB, uma vez só, do Hugging Face (pesos, WASM e tokenizer, ainda sem hash fixado pela Sala) e do jsDelivr (motor WebLLM ' + WEBLLM_VERSAO + ', esse sim conferido por SHA-256 fixado na Sala antes de rodar). O cache do navegador não tem assinatura da Sala. ' +
    'Memória estimada ao rodar: cerca de ' + m.memoriaMB + ' MB. Um modelo por vez; aparelho fraco pode ficar lento, esquentar ou fechar a aba.\n\n' +
    'Depois do download ela conversa e resume neste aparelho, sem chave, sem chamada de API e sem gastar fichinha. ' +
    'O download mostra ao hospedeiro seu endereço de internet e qual modelo baixou; o texto da conversa não sai do aparelho. ' +
    'Modelo pequeno erra mais e pode escrever português fraco. Dá pra apagar o cache depois. ' +
    'A Sala e o Tradutor dividem o mesmo espaço de armazenamento desta origem: modelo grande pode fazer o navegador despejar guardado do Tradutor se o aparelho estiver cheio.\n\nBaixar agora?';
}
// Cliente RPC do worker isolado. O worker não tem acesso ao DOM nem
// ao localStorage (chaves guardadas ficam fora do alcance dele);
// recebe só o prompt e devolve texto. Um worker, um modelo por vez.
export const WATCHDOG_ABORT_MS = 15000;
// Aula JS 11/12/2026 (D2): ociosidade no gerar — heartbeat de
// prefill chega a cada 2s; 30s sem NENHUM sinal = worker travado
// antes do primeiro pedaço (watchdog antigo só armava no Parar).
export const OCIOSO_GERAR_MS = 30000;
export function criarClienteMadameLocal({ WorkerImpl = globalThis.Worker, workerUrl = null,
  watchdogAbortMs = WATCHDOG_ABORT_MS, ociosoMs = OCIOSO_GERAR_MS,
  agendar = (fn, ms) => setTimeout(fn, ms),
  cancelarTimer = (t) => clearTimeout(t) } = {}) {
  let worker = null, seq = 0, modeloCarregado = null, geracao = 0;
  // Fila serial de operações (auditoria 11/12/2026): o motor tem
  // UMA geração por vez. Antes, Parar rejeitava a promessa do
  // cliente na hora e um gerar seguinte era postado enquanto a
  // geração anterior ainda assentava no worker — o WebLLM podia
  // responder "Cannot generate while another generation is in
  // progress" ou misturar resetChat. Agora toda operação com id
  // (carregar/gerar/cache/descarregar) entra numa fila: a próxima
  // só é postada quando a anterior respondeu, errou ou o worker
  // morreu. Abort rejeita quem chamou na hora, mas NÃO libera a
  // fila: a vaga só abre quando o worker assenta a operação
  // interrompida. Se o worker nunca assentar (driver WebGPU
  // congelado, provado com worker falso que nunca responde: a
  // próxima geração ficava pendente pra sempre), o watchdog do
  // abort mata o worker após watchdogAbortMs e libera a fila —
  // sem watchdog, fila serial vira deadlock. terminar() também
  // esvazia a fila externa na hora, sem esperar a cadeia.
  let fila = Promise.resolve();
  let cancelarAte = 0; // terminar() cancela o que estava na fila
  const pendentes = new Map();
  const naFila = new Map(); // id -> estado ainda não postado
  let operacaoAtual = null; // estado em voo, pro watchdog/interromper
  // Barreira de geração (auditoria Google 11/12/2026): handler de
  // worker velho não pode matar o novo. Antes, onerror fechava sobre
  // a variável `worker` — erro tardio do worker morto chamava
  // terminate() no worker recém-criado e rejeitava as promessas da
  // geração nova. Agora cada handler captura a instância e a
  // geração; evento de geração antiga é ignorado, e pendente guarda
  // a geração pra rejeição atômica só da geração que quebrou.
  const encerrarGeracao = (w, erro) => {
    if (worker !== w) return;
    geracao++;
    for (const [id, p] of [...pendentes])
      if (p.geracao !== geracao) { pendentes.delete(id); p.reject(erro); }
    try { w.terminate(); } catch {}
    worker = null; modeloCarregado = null;
  };
  const garantirWorker = () => {
    if (worker) return worker;
    if (typeof WorkerImpl !== 'function')
      throw new Error('este navegador não tem Web Worker — a madame local não roda aqui; nenhuma API externa foi chamada');
    const w = new WorkerImpl(workerUrl || new URL('./madame-local-worker.js?v=labs161', import.meta.url),
      { type: 'module' });
    worker = w;
    w.onmessage = (e) => {
      if (worker !== w) return; // mensagem tardia de worker morto
      const { id, tipo, texto, progresso, erro, uso, fase, chars, pedacos, decorridoMs, primeiroTokenMs } = e.data || {};
      const p = pendentes.get(id);
      if (!p) return;
      if (tipo === 'progresso') { p.sinalDeVida?.(); p.onProgress?.({ texto, progresso, fase, chars, pedacos, decorridoMs, primeiroTokenMs }); return; }
      pendentes.delete(id);
      if (tipo === 'erro') p.reject(new Error(erro || 'madame local falhou sem dizer o motivo'));
      else p.resolve({ texto, uso: uso || null });
    };
    w.onerror = (e) => {
      const erro = Object.assign(new Error('worker da madame local quebrou: ' + (e?.message || 'erro sem mensagem') +
        ' — nenhuma API externa foi chamada'), { name: 'WorkerTerminatedError' });
      encerrarGeracao(w, erro);
    };
    return w;
  };
  const erroAbort = () => Object.assign(
    new Error('parado pela pessoa (Parar tudo) — geração local cancelada, nenhuma API externa foi chamada'),
    { name: 'AbortError' });
  const chamar = (tipo, dados = {}, { onProgress = null, signal = null } = {}) => {
    // Já abortado antes de entrar: rejeita sem postar nada — nem
    // 'interromper', que mataria uma geração anterior alheia.
    if (signal?.aborted) return Promise.reject(erroAbort());
    const id = ++seq;
    return new Promise((resolve, reject) => {
      const estado = { iniciou: false, encerrada: false, assentada: false,
        wAtual: null, timerWatchdog: null, timerOcioso: null, reject };
      const armarWatchdog = () => {
        if (estado.assentada || estado.timerWatchdog != null || !(watchdogAbortMs > 0)) return;
        estado.timerWatchdog = agendar(() => {
          estado.timerWatchdog = null;
          if (estado.assentada || !estado.wAtual) return;
          // Worker não assentou depois do Parar: mata e libera a
          // fila. Modelo cai junto — próxima geração diz honesto
          // que não está carregada, sem fingir continuidade.
          encerrarGeracao(estado.wAtual, Object.assign(
            new Error('worker da madame local não assentou após o Parar em ' +
              Math.round(watchdogAbortMs / 1000) + 's — watchdog desligou o worker pra fila não travar; ' +
              'carregue o modelo de novo se quiser continuar. Nenhuma API externa foi chamada'),
            { name: 'WorkerTerminatedError' }));
        }, watchdogAbortMs);
      };
      estado.armarWatchdog = armarWatchdog;
      const aoAbortar = () => {
        if (estado.encerrada) return;
        estado.encerrada = true;
        naFila.delete(id);
        // Só interrompe se ESTA operação já está no worker. Na fila,
        // abortar só tira da fila: nada é postado quando a vaga abrir.
        if (estado.iniciou) {
          try { estado.wAtual?.postMessage({ tipo: 'interromper' }); } catch {}
          armarWatchdog();
        }
        reject(erroAbort());
        // A vaga da fila continua ocupada até o worker assentar
        // ou o watchdog matar o worker.
      };
      signal?.addEventListener?.('abort', aoAbortar, { once: true });
      naFila.set(id, estado);
      const executar = () => new Promise((liberarFila) => {
        naFila.delete(id);
        estado.iniciou = true;
        operacaoAtual = estado;
        const assentar = (fn, valor) => {
          if (estado.assentada) return;
          estado.assentada = true;
          if (operacaoAtual === estado) operacaoAtual = null;
          if (estado.timerWatchdog != null) {
            try { cancelarTimer(estado.timerWatchdog); } catch {}
            estado.timerWatchdog = null;
          }
          if (estado.timerOcioso != null) {
            try { cancelarTimer(estado.timerOcioso); } catch {}
            estado.timerOcioso = null;
          }
          signal?.removeEventListener?.('abort', aoAbortar);
          if (!estado.encerrada) { estado.encerrada = true; fn(valor); }
          liberarFila();
        };
        estado.assentar = assentar;
        if (estado.encerrada) { assentar(reject, erroAbort()); return; } // abortada/terminada na fila
        if (id <= cancelarAte) {
          assentar(reject, Object.assign(
            new Error('madame local desligada antes desta operação sair da fila — nenhuma API externa foi chamada'),
            { name: 'WorkerTerminatedError' }));
          return;
        }
        let w;
        try { w = garantirWorker(); } catch (e) { assentar(reject, e); return; }
        estado.wAtual = w;
        const armarOcioso = () => {
          // Q4: gerar 30s sem sinal; carregar (download/compilação
          // de shader) teto longo 10x — mudo total não pendura a
          // fila pra sempre, mas download lento legítimo não morre
          // no teto do gerar. Progresso rearma nos dois.
          const msEfetivo = tipo === 'gerar' ? ociosoMs
            : tipo === 'carregar' ? ociosoMs * 10 : 0;
          if (!(msEfetivo > 0) || estado.assentada) return;
          if (estado.timerOcioso != null) { try { cancelarTimer(estado.timerOcioso); } catch {} }
          estado.timerOcioso = agendar(() => {
            estado.timerOcioso = null;
            if (estado.assentada || !estado.wAtual) return;
            encerrarGeracao(estado.wAtual, Object.assign(
              new Error('sem sinal do modelo local por ' + Math.round(msEfetivo / 1000) +
                's (' + tipo + ') — worker travado; desliguei o worker pra fila não travar. Nenhuma API externa foi chamada'),
              { name: 'IdleTimeoutError' }));
          }, msEfetivo);
        };
        pendentes.set(id, {
          sinalDeVida: armarOcioso,
          onProgress: estado.encerrada ? null : onProgress, geracao,
          resolve: (v) => assentar(resolve, v),
          reject: (e) => assentar(reject, e),
        });
        armarOcioso();
        try { w.postMessage({ id, tipo, ...dados }); }
        catch (e) {
          pendentes.delete(id);
          assentar(reject, new Error('não deu pra falar com o worker da madame local: ' +
            (e?.message || e) + ' — nenhuma API externa foi chamada'));
        }
      });
      fila = fila.then(executar, executar);
    });
  };
  return {
    get modeloCarregado() { return modeloCarregado; },
    get pronta() { return !!modeloCarregado; },
    async carregar(modelo, { onProgress = null, signal = null } = {}) {
      const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
      await chamar('carregar', { modelId: m.modelId }, { onProgress, signal });
      modeloCarregado = m;
      return m;
    },
    async gerar({ prompt = '', maxTokens = 350, signal = null, onUsage = null, onProgress = null } = {}) {
      if (!modeloCarregado)
        throw new Error('madame local não está carregada — aperte “De graça, sem fichinha”, escolha o modelo e confirme o download; nenhuma API externa foi chamada no lugar dela');
      const r = await chamar('gerar',
        { prompt: promptLocal(prompt) + (modeloCarregado.raciocina ? '\n/no_think' : ''), maxTokens: Math.max(16, Math.min(MAX_TOKENS_LOCAL, +maxTokens || 350)) },
        { signal, onProgress });
      try { onUsage?.(r.uso); } catch {}
      return String(r.texto || '');
    },
    interromper() {
      try { worker?.postMessage({ tipo: 'interromper' }); } catch {}
      // Mesmo sem abort do chamador, Parar arma o watchdog: se o
      // worker não assentar, ele morre e a fila anda.
      operacaoAtual?.armarWatchdog?.();
    },
    async temCache(modelo) {
      const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
      const r = await chamar('tem-cache', { modelId: m.modelId });
      return r.texto === 'sim';
    },
    async apagarCache(modelo) {
      const m = modeloLocalPorId(modelo?.id || modelo?.modelId || modelo);
      await chamar('apagar-cache', { modelId: m.modelId });
      if (modeloCarregado?.modelId === m.modelId) modeloCarregado = null;
      return m;
    },
    descarregar() {
      modeloCarregado = null;
      if (!worker) return;
      // Pela fila: descarregar não atropela geração em voo.
      chamar('descarregar').catch(() => {});
    },
    terminar() {
      cancelarAte = seq; // o que espera na fila não sai
      // Esvazia a fila externa NA HORA: quem esperava rejeita já,
      // sem depender da operação em voo assentar. Quando a vaga
      // abrir, executar vê encerrada e só libera a cadeia.
      for (const [idFila, estado] of [...naFila]) {
        naFila.delete(idFila);
        if (!estado.encerrada) {
          estado.encerrada = true;
          estado.reject(Object.assign(
            new Error('madame local desligada antes desta operação sair da fila — nenhuma API externa foi chamada'),
            { name: 'WorkerTerminatedError' }));
        }
      }
      if (worker) encerrarGeracao(worker, Object.assign(
        new Error('madame local desligada — nenhuma API externa foi chamada'),
        { name: 'WorkerTerminatedError' }));
      modeloCarregado = null;
    },
  };
}

// Despejo de cache (auditoria revisão): navegador móvel pode apagar
// Cache/IndexedDB sob pressão; persist() mitiga, NÃO garante.
// Best-effort antes do download confirmado; resultado dito na tela.
export async function pedirPersistenciaCache(nav = globalThis.navigator) {
  try {
    if (!nav?.storage?.persist) return { pedido: false, persistente: false,
      motivo: 'navegador não oferece armazenamento persistente — o cache do modelo pode ser despejado e baixar de novo' };
    if (nav.storage.persisted && await nav.storage.persisted())
      return { pedido: false, persistente: true, motivo: 'cache já persistente neste aparelho' };
    const ok = await nav.storage.persist();
    return { pedido: true, persistente: !!ok,
      motivo: ok ? 'navegador aceitou manter o cache do modelo (mitiga despejo, não garante)'
                 : 'navegador não garantiu manter o cache — pode despejar e baixar de novo' };
  } catch { return { pedido: true, persistente: false,
    motivo: 'pedido de persistência falhou — cache pode ser despejado e baixar de novo' }; }
}
