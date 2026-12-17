// Catálogo freellms.org/?free=1&nocard=1 conferido em 11/12/2026:
// TODOS os provedores da lista, sem exceção. Modelos mudam todo dia:
// exemplos são os do catálogo na data; qualquer outro ID do catálogo
// entra digitando no campo Modelo. Rota/CORS/limite NÃO provados no
// navegador — rótulo honesto, sem fingir chamada. Sem chave pública:
// a chave é sempre da pessoa.
export const FREELLMS_URL='https://freellms.org/?free=1&nocard=1';
export const FREELLMS_PROVIDERS=[
 {id:'ollamacloud',name:'Ollama Cloud',endpoint:'https://ollama.com/v1/chat/completions',limit:'sessão/semana (não publicado)',models:['kimi-k3','deepseek-v4-flash','minimax-m3','nemotron-3-ultra','gpt-oss:20b']},
 {id:'nvidia',name:'NVIDIA NIM',endpoint:'https://integrate.api.nvidia.com/v1/chat/completions',limit:'trial, até ~40 RPM relatado',models:['z-ai/glm-5.3-flash','thinkingmachines/inkling-2-mini','moonshotai/kimi-k3.1-pro','minimaxai/minimax-m3.1-flash','nvidia/nemotron-3.5-super-vl-120b-a12b','nvidia/nemotron-3.5-lightning-30b-a3b','nvidia/nemotron-3.5-bolt-e4b','poolside/laguna-xs-2.1','mistralai/mistral-large-4-1t-a52b','z-ai/glm-5.2']},
 {id:'gemini',name:'Google Gemini',endpoint:'',limit:'15 RPM, 1.500 RPD relatado',models:['gemini-3.6-flash','gemini-3.5-flash','gemini-2.5-flash']},
 {id:'openrouter',name:'OpenRouter',endpoint:'https://openrouter.ai/api/v1/chat/completions',limit:':free 20/min; 50/dia sem crédito comprado, 1000/dia após US$10 (docs OpenRouter 17/12/2026); saldo negativo dá 402',models:['openrouter/free','google/gemma-4-31b-it:free','nvidia/nemotron-3-ultra-550b-a55b:free']},
 {id:'kilo',name:'Kilo Code',endpoint:'https://api.kilo.ai/api/gateway/chat/completions',limit:'~200 req/hora relatado',models:['inclusionai/ling-3.0-flash:free','cohere/north-mini-code:free','poolside/laguna-s-2.1:free']},
 {id:'agnes',name:'Agnes AI',endpoint:'',limit:'30 RPM relatado',models:['agnes-2.0-flash','agnes-1.5-flash']},
 {id:'groq',name:'Groq',endpoint:'https://api.groq.com/openai/v1/chat/completions',limit:'30 RPM relatado',models:['llama-3.3-70b-versatile','llama-3.1-8b-instant','groq/compound']},
 {id:'ovh',name:'OVHcloud AI Endpoints',endpoint:'',limit:'2 RPM anônimo relatado',models:['Qwen3.6-27B','Qwen3.5-397B-A17B','Mistral-Small-3.2-24B-Instruct']},
 {id:'modelscope',name:'ModelScope',endpoint:'https://api-inference.modelscope.cn/v1/chat/completions',limit:'varia',models:['deepseek-ai/DeepSeek-V4-Pro','Qwen/Qwen3.5-397B-A17B','GLM-5.1']},
 {id:'cerebras',name:'Cerebras',endpoint:'https://api.cerebras.ai/v1/chat/completions',limit:'15 RPM relatado',models:['gemma-4-31b','gpt-oss-120b','zai-glm-4.7']},
 {id:'sambanova',name:'SambaNova',endpoint:'https://api.sambanova.ai/v1/chat/completions',limit:'Free Tier 20 req/dia por modelo relatado; navegador pode bloquear por CORS, use relay',models:['gpt-oss-120b','gemma-4-31B-it','MiniMax-M3.1-Flash','GLM-5.3']},
 {id:'cloudflare',name:'Cloudflare Workers AI',endpoint:'',limit:'10K neurons/dia relatado; precisa Account ID',models:['@cf/google/gemma-4-26b-a4b-it','@cf/meta/llama-3.3-70b-instruct-fp8-fast','@cf/openai/gpt-oss-120b']},
 {id:'llm7',name:'LLM7.io',endpoint:'https://api.llm7.io/v1/chat/completions',limit:'não publicado',models:['MiniMax-M2.7','gpt-oss-20b']},
 {id:'zai',name:'Z AI (Zhipu AI)',endpoint:'https://api.z.ai/api/paas/v4/chat/completions',limit:'1 simultânea relatado',models:['GLM-4.7-Flash','GLM-4.5-Flash','GLM-4.6V-Flash']},
 {id:'github',name:'GitHub Models',endpoint:'https://models.github.ai/inference/chat/completions',limit:'10-15 RPM relatado',models:['openai/gpt-4.1','openai/o4-mini','meta/Llama-3.3-70B-Instruct']},
 {id:'aion',name:'Aion Labs',endpoint:'https://api.aionlabs.ai/v1/chat/completions',limit:'15 RPM, 20K TPD relatado',models:['aion-3-0','Aion 2.5','Aion-RP 1.0 (8B)']},
 {id:'mistral',name:'Mistral AI',endpoint:'https://api.mistral.ai/v1/chat/completions',limit:'~1 RPS relatado',models:['mistral-small-latest','mistral-large-latest','codestral-latest']},
 {id:'cohere',name:'Cohere',endpoint:'https://api.cohere.ai/compatibility/v1/chat/completions',limit:'20 RPM relatado',models:['command-a-plus','command-r-plus','command-r7b']},
 {id:'glhf',name:'Glhf.chat',endpoint:'https://glhf.chat/api/openai/v1/chat/completions',limit:'grátis relatado',models:['meta/llama-3.1-70b-instruct']},
 {id:'siliconflow',name:'SiliconFlow',endpoint:'https://api.siliconflow.com/v1/chat/completions',limit:'30 RPM relatado',models:['deepseek-ai/DeepSeek-R1-Distill-Qwen-7B']},
 {id:'chutes',name:'Chutes.ai',endpoint:'https://llm.chutes.ai/v1/chat/completions',limit:'comunidade, sem teto duro relatado',models:['deepseek-ai/DeepSeek-R1','meta/llama-3.1-70b-instruct']},
 {id:'huggingface',name:'Hugging Face',endpoint:'https://router.huggingface.co/v1/chat/completions',limit:'crédito medido relatado',models:['Qwen/Qwen2.5-7B-Instruct','meta-llama/Llama-3.1-8B-Instruct']},
 {id:'xai',name:'Grok (xAI)',endpoint:'https://api.x.ai/v1/chat/completions',limit:'créditos grátis relatados, conferir conta',models:['grok-2-mini','grok-2']},
 {id:'opencodezen',name:'OpenCode Zen',endpoint:'',limit:'não publicado',models:['big-pickle','ling-3.0-flash-free','deepseek-v4-flash']},
];
export function freellmsById(id){return FREELLMS_PROVIDERS.find(p=>p.id===id)||null;}
