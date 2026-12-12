let qualidadeP=null;
function loadQualidade(){if(!qualidadeP)qualidadeP=import('./qualidade.js?v=labs143');return qualidadeP;}
// Simples: barata; difícil: forte; falha/curta sobe de sala.
export const PROVIDERS = {
  gemini:{name:'Google Gemini',api:'gemini',chatUrl:'https://gemini.google.com/app',tiers:{cheap:'gemini-2.5-flash-lite',mid:'gemini-3.5-flash-lite',strong:'gemini-3.8-flash'},cost:{cheap:1,mid:3,strong:12}},
  meta:{name:'Meta / Muse Spark',api:'openai-compatible',endpoint:'https://api.meta.ai/v1/chat/completions',chatUrl:'https://dev.meta.ai/',tiers:{cheap:'muse-spark-1.3',mid:'muse-spark-1.3',strong:'muse-spark-1.3'},cost:{cheap:2,mid:2,strong:2},maxTokens:8192},
  claude:{name:'Claude',api:'anthropic',maxTokens:8192,chatUrl:'https://claude.ai/new',tiers:{cheap:'claude-haiku-5-5',mid:'claude-sonnet-5-5',strong:'claude-opus-5-5'},cost:{cheap:1,mid:12,strong:24}},
  chatgpt:{name:'ChatGPT / OpenAI',api:'openai-compatible',endpoint:'https://api.openai.com/v1/chat/completions',chatUrl:'https://chatgpt.com/',tiers:{cheap:'gpt-6-luna',mid:'gpt-4.1-mini',strong:'gpt-4.1'},cost:{cheap:1,mid:2,strong:8}},
  deepseek:{name:'DeepSeek',api:'openai-compatible',endpoint:'https://api.deepseek.com/chat/completions',chatUrl:'https://chat.deepseek.com/',tiers:{cheap:'deepseek-flash',mid:'deepseek-flash',strong:'deepseek-flash'},cost:{cheap:1,mid:1,strong:2}},
  mistral:{name:'Mistral',api:'openai-compatible',endpoint:'https://api.mistral.ai/v1/chat/completions',chatUrl:'https://chat.mistral.ai/chat',tiers:{cheap:'mistral-small-latest',mid:'mistral-medium-latest',strong:'mistral-large-latest'},cost:{cheap:1,mid:3,strong:8}},
  groq:{name:'Groq',api:'openai-compatible',endpoint:'https://api.groq.com/openai/v1/chat/completions',chatUrl:'https://console.groq.com/playground',tiers:{cheap:'llama-3.1-8b-instant',mid:'llama-3.3-70b-versatile',strong:'llama-3.3-70b-versatile'},cost:{cheap:1,mid:2,strong:2}},
  nvidia:{name:'NVIDIA',api:'openai-compatible',endpoint:'https://integrate.api.nvidia.com/v1/chat/completions',chatUrl:'https://build.nvidia.com/',tiers:{cheap:'meta/llama-3.1-8b-instruct',mid:'meta/llama-3.3-70b-instruct',strong:'meta/llama-3.1-405b-instruct'},cost:{cheap:1,mid:2,strong:6},maxTokens:8192},
  openrouter:{name:'OpenRouter',api:'openai-compatible',endpoint:'https://openrouter.ai/api/v1/chat/completions',chatUrl:'https://openrouter.ai/chat',tiers:{cheap:'openai/gpt-4.1-nano',mid:'openai/gpt-4.1-mini',strong:'anthropic/claude-sonnet-4.5'},cost:{cheap:1,mid:2,strong:12}},
  xai:{name:'xAI / Grok',api:'openai-compatible',endpoint:'https://api.x.ai/v1/chat/completions',chatUrl:'https://grok.com/',tiers:{cheap:'grok-4.3',mid:'grok-4.3',strong:'grok-4.3'},cost:{cheap:2,mid:2,strong:12}},
  watson:{name:'IBM Watson (watsonx.ai)',api:'watsonx',maxTokens:8192,endpoint:'https://us-south.ml.cloud.ibm.com',chatUrl:'https://dataplatform.cloud.ibm.com/',tiers:{cheap:'ibm/granite-3-3-8b-instruct',mid:'ibm/granite-3-3-8b-instruct',strong:'ibm/granite-3-3-8b-instruct'},cost:{cheap:1,mid:1,strong:1},needsProjectId:true,projectLabel:'Project ID do IBM Watson (watsonx.ai)'},
  telekom:{name:'Deutsche Telekom / T-Systems AIFS',api:'openai-compatible',endpoint:'https://llm-server.llmhub.t-systems.net/v2/chat/completions',chatUrl:'https://ai-data.telekom.com/en/solutions/platform/llm-serving-hub',tiers:{cheap:'gpt-oss-120b',mid:'gpt-oss-120b',strong:'gpt-oss-120b'},cost:{cheap:2,mid:2,strong:2},maxTokens:8192},
  cerebras:{name:'Cerebras',api:'openai-compatible',endpoint:'https://api.cerebras.ai/v1/chat/completions',chatUrl:'https://cloud.cerebras.ai/',tiers:{cheap:'gpt-oss-120b',mid:'gpt-oss-120b',strong:'qwen-3.8-27b'},cost:{cheap:1,mid:1,strong:1}},
  sambanova:{name:'SambaNova',api:'openai-compatible',endpoint:'https://api.sambanova.ai/v1/chat/completions',chatUrl:'https://cloud.sambanova.ai/',tiers:{cheap:'Meta-Llama-3.3-70B-Instruct',mid:'Meta-Llama-3.3-70B-Instruct',strong:'Meta-Llama-3.3-70B-Instruct'},cost:{cheap:1,mid:1,strong:1}},
  github:{name:'GitHub Models (aposentado 30/07/2026)',api:'openai-compatible',endpoint:'https://models.github.ai/inference/chat/completions',chatUrl:'https://github.com/marketplace/models',tiers:{cheap:'openai/gpt-4.1-nano',mid:'openai/gpt-4.1-mini',strong:'openai/gpt-4.1'},cost:{cheap:1,mid:1,strong:2}},
  cloudflare:{name:'Cloudflare Workers AI',api:'openai-compatible',endpoint:'https://api.cloudflare.com/client/v4/accounts/{accountId}/ai/v1/chat/completions',chatUrl:'https://dash.cloudflare.com/',tiers:{cheap:'@cf/meta/llama-3.1-8b-instruct',mid:'@cf/meta/llama-3.1-8b-instruct',strong:'@cf/meta/llama-3.3-70b-instruct-fp8-fast'},cost:{cheap:1,mid:1,strong:1},needsProjectId:true,projectLabel:'Account ID da Cloudflare'},
  huggingface:{name:'Hugging Face',api:'openai-compatible',endpoint:'https://router.huggingface.co/v1/chat/completions',chatUrl:'https://huggingface.co/chat/',tiers:{cheap:'meta-llama/Llama-3.1-8B-Instruct',mid:'meta-llama/Llama-3.3-70B-Instruct',strong:'meta-llama/Llama-3.3-70B-Instruct'},cost:{cheap:1,mid:1,strong:1}},
  ollama:{name:'Ollama (local, sem chave)',api:'openai-compatible',endpoint:'http://localhost:11434/v1/chat/completions',chatUrl:'https://ollama.com/',noKey:true,tiers:{cheap:'llama3.1',mid:'llama3.1',strong:'llama3.1'},cost:{cheap:0,mid:0,strong:0}},
  aion:{name:'Aion Labs',api:'openai-compatible',endpoint:'https://api.aionlabs.ai/v1/chat/completions',tiers:{cheap:'aion-labs/aion-rp-llama-3.1-8b',mid:'aion-labs/aion-rp-llama-3.1-8b',strong:'aion-labs/aion-rp-llama-3.1-8b'},cost:{cheap:1,mid:1,strong:1}},
  custom:{name:'API compatível com OpenAI',api:'openai-compatible',endpoint:'',chatUrl:'',tiers:{cheap:'',mid:'',strong:''},cost:{cheap:2,mid:2,strong:2}},
};
for(const[id,endpoint,model]of[['perplexity','https://api.perplexity.ai','sonar'],['qwen','https://dashscope-intl.aliyuncs.com/compatible-mode/v1','qwen-flash'],['kimi','https://api.moonshot.ai/v1','kimi-k3.1-pro'],['minimax','https://api.minimax.io/v1','MiniMax-M2.7'],['fireworks','https://api.fireworks.ai/inference/v1','accounts/fireworks/models/gpt-oss-120b'],['scaleway','https://api.scaleway.ai/v1','gpt-oss-120b']])PROVIDERS[id]={name:id,api:'openai-compatible',endpoint:endpoint+'/chat/completions',tiers:{cheap:model,mid:model,strong:model},cost:{cheap:2,mid:2,strong:2}};
export function stripProviderHint(raw=''){
  const k=String(raw||'').trim().replace(/^Bearer\s+/i,'');
  const m=k.match(/^(meta|telekom|tsystems|aifs|gemini|cerebras|sambanova|github|cloudflare|huggingface|mistral|watson|ollamacloud|kilo|agnes|ovh|modelscope|llm7|zai|aion|cohere|glhf|siliconflow|chutes|opencodezen|perplexity|qwen|kimi|minimax|fireworks|scaleway|openrouter|nvidia|groq|xai|deepseek|chatgpt|claude|custom|aion):(.+)$/i);
  return m?{provider:({tsystems:'telekom',aifs:'telekom'})[m[1].toLowerCase()]||m[1].toLowerCase(),key:m[2].trim()}:{provider:null,key:k};
}

export function localEndpoint(raw=''){
  const k=String(raw||'').trim();
  if(!/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(k))return '';
  const base=k.replace(/\/+$/,'');
  if(/\/chat\/completions$/i.test(base))return base;
  if(/\/v1$/i.test(base))return base+'/chat/completions';
  return base+'/v1/chat/completions';
}

export function detectProvider(raw=''){
  const {provider:hint,key:k}=stripProviderHint(raw);
  if(hint)return hint;
  if(/^ollama$/i.test(k)||localEndpoint(k))return 'ollama';
  if(k.length<8)return null;
  if(/^AIza[\w-]{20,}$/.test(k)||/^AQ\.[\w-]{20,}$/.test(k))return 'gemini'; // AIza antiga; AQ. nova do AI Studio, x-goog-api-key
  if(/^LLM_\d+_/.test(k))return 'meta'; // Meta: LLM_+ID+segredo
  if(/^sk-ant-/.test(k))return 'claude';
  if(/^sk-or-/.test(k))return 'openrouter';
  if(/^nvapi-/.test(k))return 'nvidia';
  if(/^gsk_/.test(k))return 'groq';
  if(/^xai-/.test(k))return 'xai';
  if(/^pplx-/.test(k))return 'perplexity';
  if(/^fw_/.test(k))return 'fireworks';
  if(/^cskb?-/.test(k))return 'cerebras';
  if(/^hf_/.test(k))return 'huggingface';
  if(/^(ghp|gho|ghu|ghs|ghr)_/.test(k)||/^github_pat_/.test(k))return 'github';
  if(/^sk-[0-9a-f]{32}$/i.test(k))return 'deepseek';
  if(/^sk-(proj|svcacct)-/.test(k)||/^sk-[\w-]{40,}$/.test(k))return 'chatgpt';
  // Formatos sem prefixo próprio: UUID é o formato da SambaNova;
  // token de 40 é o da Cloudflare; 32 alfanumérico, Mistral; 44 com
  // -/_ , Watson. Ambíguo de verdade? A pessoa força com prefixo
  // "sambanova:" / "cloudflare:" / "mistral:" / "watson:" na frente
  // da chave (stripProviderHint tira antes de enviar). Sem chute
  // pra empresa com prefixo conhecido.
  if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k))return 'sambanova';
  if(/^[A-Za-z0-9_-]{40}$/.test(k))return 'cloudflare';
  if(/^[A-Za-z0-9]{32}$/.test(k))return 'mistral';
  if(/^[\w-]{44}$/.test(k)&&/[_-]/.test(k))return 'watson';
  return null;
}
// Fronteira à esquerda ("imigração"≠"migração"); radical vale.
const HARD=/(?<![\p{L}])(?:arquitet|refator|seguran|concorr|race condition|deadlock|otimiz|performance|escalab|migra|debug|vulnerab|criptograf|distribu|consenso|algoritmo|complex|architecture|refactor|security|optimi[sz]|scalab|migrat)/iu;
const SIMPLE=/explique|resuma|traduza|o que (é|faz)|liste|nomeie|explain|summari[sz]e|translate|what (is|does)|list\b/i;
export function classify(task='',code=''){
  const text=task+'\n'+code, lines=code?code.split('\n').length:0;
  let score=0;
  if(text.length>4000)score+=3; else if(text.length>1500)score+=2; else if(text.length>600)score+=1;
  if(lines>120)score+=2; else if(lines>40)score+=1;
  const hard=HARD.test(text);
  if(hard)score+=2;
  // Pedido simples não desconta tema difícil: "Explique a arquitetura
  // distribuída" continua difícil mesmo curto.
  if(!hard&&SIMPLE.test(task)&&text.length<800)score-=2;
  return score<=0?'simple':score<=2?'medium':'hard';
}
export const TIER_FOR={simple:'cheap',medium:'mid',hard:'strong'};
const ORDER=['cheap','mid','strong'];
export function route({difficulty='simple',keys={},models={},endpoints={}}={}){
  const start=ORDER.indexOf(TIER_FOR[difficulty]||'cheap');
  const out=[];
  for(let t=start;t<ORDER.length;t++){
    const tier=ORDER[t];
    const cands=Object.entries(PROVIDERS)
      .filter(([id,p])=>(keys[id]||(p.noKey&&(id in keys||endpoints[id])))&&(models[id]||p.tiers[tier])&&(id!=='custom'||endpoints[id]))
      .map(([id,p])=>({provider:id,name:p.name,tier,model:models[id]||p.tiers[tier],cost:p.cost[tier]}))
      .sort((a,b)=>a.cost-b.cost);
    for(const c of cands) if(!out.some(o=>o.provider===c.provider&&o.model===c.model)) out.push(c);
  }
  return out;
}
export function buildPrompt(task,code=''){
  return ['Você é um agente de código. Responda direto, sem enrolação, só o necessário.','', '## Tarefa',task, ...(code?['','## Código / contexto','```',code,'```']:[])].join('\n');
}
export const estTokens=s=>Math.max(1,Math.ceil(String(s||'').length/4));
// Estimativa em faixa; cost é peso, não dinheiro (prices injetado ou null).
export const PRICE_TABLE_AS_OF='2026-12-07';
export const MODEL_PRICES={};
export function estimateTokenRange(text=''){
  const chars=String(text||'').length;
  return{chars,min:Math.ceil(chars/5),approx:Math.ceil(chars/4),max:Math.ceil(chars/3)};
}
export function estimateCost({prompt='',expectedOutputChars=null,provider='',model='',prices=MODEL_PRICES}={}){
  const input=estimateTokenRange(prompt);
  const output=expectedOutputChars!=null?estimateTokenRange('x'.repeat(expectedOutputChars))
    :{chars:null,min:Math.round(input.min*0.5),approx:input.approx,max:Math.round(input.max*2)};
  const price=prices?.[model]||prices?.[provider]||null;
  const known=!!(price&&Number.isFinite(price.inputPer1M)&&Number.isFinite(price.outputPer1M));
  return{tokens:{input,output,total:{min:input.min+output.min,approx:input.approx+output.approx,max:input.max+output.max}},
    price:known?{known:true,inputPer1M:price.inputPer1M,outputPer1M:price.outputPer1M,asOf:price.asOf||PRICE_TABLE_AS_OF,currency:price.currency||'USD'}
      :{known:false,asOf:PRICE_TABLE_AS_OF},
    costRange:known?{min:(input.min*price.inputPer1M+output.min*price.outputPer1M)/1e6,
      max:(input.max*price.inputPer1M+output.max*price.outputPer1M)/1e6,currency:price.currency||'USD'}:null,
    note:known?'faixa estimada; preço datado pode ter mudado':'preço desconhecido nesta tabela: só a faixa de tokens é estimada'};
}
// Motivo da classificação, visível pra pessoa.
export function classifyWithReason(task='',code=''){
  const text=task+'\n'+code,lines=code?code.split('\n').length:0;const factors=[];
  if(text.length>4000)factors.push('texto longo');else if(text.length>1500)factors.push('texto médio');else if(text.length>600)factors.push('texto curto-médio');
  if(lines>120)factors.push('muito código');else if(lines>40)factors.push('código considerável');
  if(HARD.test(text))factors.push('tema difícil');
  else if(SIMPLE.test(task)&&text.length<800)factors.push('pedido simples e curto');
  return{difficulty:classify(task,code),factors};
}
// Roteamento registrado; override da pessoa vai pra frente, com motivo.
export function routeDecision({difficulty='simple',keys={},models={},endpoints={},override=null}={}){
  const candidates=route({difficulty,keys,models,endpoints});
  const auto=candidates[0]||null;
  let record=null;
  if(override&&(override.provider||override.tier||override.model)){
    const idx=candidates.findIndex(c=>(!override.provider||c.provider===override.provider)
      &&(!override.tier||c.tier===override.tier)&&(!override.model||c.model===override.model));
    if(idx>0){const[chosen]=candidates.splice(idx,1);candidates.unshift(chosen);}
    else if(idx<0&&override.model&&override.provider){
      // Modelo digitado pela pessoa que não está na tabela: aplica no
      // candidato daquela empresa em vez de ignorar em silêncio.
      const j=candidates.findIndex(c=>c.provider===override.provider);
      if(j>=0){const[base]=candidates.splice(j,1);
        candidates.unshift({...base,model:override.model,tier:override.tier||base.tier});}
    }
    record={at:new Date().toISOString(),by:'pessoa',
      reason:override.reason||'sobrescrita manual da pessoa',
      from:auto?{provider:auto.provider,tier:auto.tier,model:auto.model}:null,
      to:candidates[0]?{provider:candidates[0].provider,tier:candidates[0].tier,model:candidates[0].model}:null,
      applied:idx>=0||(!!override.model&&!!override.provider&&candidates[0]?.provider===override.provider&&candidates[0]?.model===override.model)};
  }
  return{candidates,difficulty,tier:TIER_FOR[difficulty]||'cheap',
    reason:`dificuldade ${difficulty} começa na sala ${TIER_FOR[difficulty]||'cheap'}; falha ou resposta curta sobe de sala`,
    override:record};
}
let watsonToken={key:'',token:'',exp:0};
async function watsonIam(apiKey,fetchImpl=fetch,onFetch=null){
  if(watsonToken.key===apiKey&&watsonToken.token&&Date.now()<watsonToken.exp-300000)return watsonToken.token;
  await onFetch?.(); // IAM conta igual
  const r=await fetchImpl('https://iam.cloud.ibm.com/identity/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json'},body:new URLSearchParams({grant_type:'urn:ibm:params:oauth:grant-type:apikey',apikey:apiKey}).toString()});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.access_token)throw new Error(d.errorMessage||`IBM Watson recusou a chave (${r.status}).`);
  watsonToken={key:apiKey,token:d.access_token,exp:d.expiration?d.expiration*1000:Date.now()+(d.expires_in||3600)*1000};
  return watsonToken.token;
}
export const TIMEOUT_MS=60000;
function withTimeout(fetchImpl,url,opts,signalExterno){
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  if(signalExterno&&ctl){if(signalExterno.aborted)ctl.abort();else signalExterno.addEventListener?.('abort',()=>ctl.abort(),{once:true});}
  const timer=ctl?setTimeout(()=>ctl.abort(),TIMEOUT_MS):null;
  const done=()=>{if(timer)clearTimeout(timer);};
  return fetchImpl(url,ctl?{...opts,signal:ctl.signal}:opts).then(r=>{done();return r;},e=>{done();
    if(e&&(e.name==='AbortError')){if(signalExterno?.aborted)throw e;throw new Error('A IA demorou demais e a sala desistiu dela (timeout).');}
    throw e;});
}
export function retryAfterSegundos(v,agora=Date.now()){const t=String(v||'').trim();if(!t)return null;if(/^\d+(\.\d+)?$/.test(t))return Math.ceil(parseFloat(t));const q=Date.parse(t);return Number.isFinite(q)?Math.max(0,Math.ceil((q-agora)/1000)):null;}
function httpError(msg,status,r){const seg=retryAfterSegundos(r?.headers?.get?.('retry-after'));const e=new Error(msg+(seg!=null&&!/retry-after\s*[:=]\s*\d/i.test(msg)?` Retry-After: ${seg}`:''));e.status=status;e.retryAfterSegundos=seg;e.rateLimitRestante=r?.headers?.get?.('x-ratelimit-remaining')??null;e.rateLimitReset=r?.headers?.get?.('x-ratelimit-reset')??null;return e;}
function vazioComMotivo(texto,motivo){if(!String(texto||'').trim()&&motivo&&!/^(STOP|stop|end_turn)$/.test(motivo))throw new Error('Vazio (motivo: '+motivo+') — desperdiçada.');return texto;}
// Adaptador: content string ou lista de partes — sempre texto.
export function textFromContent(content){
  if(typeof content==='string')return content;
  if(Array.isArray(content))return content.map(part=>typeof part==='string'?part:part?.text||'').join('');
  return content?.text||'';
}
async function browserCall(name,F,url,opts){
  const espaco=/^https?:\/\/(localhost|127\.)/i.test(url)?'loopback':(/^http:\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url)?'local':null);//Chrome LNA
  try{return await F(url,espaco?{...opts,targetAddressSpace:espaco}:opts);}
  catch(e){
    if(e?.name==='AbortError')throw e; // Parar≠CORS
    if(/timeout|demorou/i.test(e?.message||''))throw e;
    const lan=espaco==='local';
    throw new Error(`${name} não respondeu do navegador (conexão ou bloqueio CORS).${lan?' Confira mesmo Wi-Fi, servidor na rede local, CORS pra Sala e permissão do navegador; senão localhost ou https local.':''}`);
  }
}
// Uso real tokens/cache; sem uso=null.
export function usoTokensDaResposta(d){
  const u=d?.usageMetadata||d?.usage; if(!u)return null;
  const n=(...vs)=>{for(const v of vs)if(Number.isFinite(+v)&&+v>=0)return Math.round(+v);return null;};
  const prompt=n(u.promptTokenCount,u.prompt_tokens,u.input_tokens,u.inputTokenCount),resposta=n(u.candidatesTokenCount,u.completion_tokens,u.output_tokens,u.outputTokenCount);
  let total=n(u.totalTokenCount,u.total_tokens);
  if(total==null&&prompt!=null&&resposta!=null)total=prompt+resposta;
  if(total==null&&prompt==null&&resposta==null)return null;
  return {promptTokens:prompt,respostaTokens:resposta,totalTokens:total,cachedTokens:n(u.cachedContentTokenCount,u.total_cached_tokens,u.cache_read_input_tokens,u.prompt_tokens_details?.cached_tokens,u.input_tokens_details?.cached_tokens)};
}
// Perplexity #3: outcome no finally, fora do lock (lock só registro).
export async function callProvider(args){const pendentes=[];let resultado='ok';
 try{return await callProviderInner({...args,onChamada:async meta=>{
  if(typeof args.onChamada!=='function')throw new Error('callProvider exige onChamada: sem registro, a chamada não sai.');
  const r=await args.onChamada(meta);if(r?.pendenteId)pendentes.push(r.pendenteId);return r;}});}
 catch(e){resultado=args.signal?.aborted?'abortada':(e?.status===429?'429':(/timeout|demorou demais/i.test(e?.message||'')?'timeout':(e?.name==='AbortError'?'abortada':'erro')));throw e;}
 finally{for(const id of pendentes)try{await args.onResultado?.(id,resultado);}catch{}}}
async function callProviderInner({provider,apiKey,model,endpoint,projectId,prompt,temperature,maxTokens,params,restricted,localOnly,egressMeta,onUsage,onChamada,onSolicitada,signal,fetchImpl=fetch}){
  const {assertEgressUrl}=await loadQualidade();
  const egress=egressMeta||{restricted,localOnly};
  const F=(url,opts)=>withTimeout(fetchImpl,url,opts,signal),uso=d=>{try{onUsage?.(usoTokensDaResposta(d));}catch{}};
  const p=PROVIDERS[provider]; if(!p)throw new Error('IA desconhecida: '+provider);
  // Parâmetros do professor vencem o padrão.
  // Modelo de outra empresa (params.provider) não vaza pra esta:
  // sem modelo, cai no nível médio/barato da própria empresa.
  const paramsModel=(!params?.provider||params.provider===provider)?params?.model:undefined;
  model=model||paramsModel||p.tiers?.mid||p.tiers?.cheap;
  if(!model)throw new Error('Falta o modelo de '+p.name+'.');
  const tRaw=temperature??params?.temperature, mRaw=maxTokens??params?.maxTokens;
  const effTemp=tRaw!=null&&Number.isFinite(Number(tRaw))?Math.min(2,Math.max(0,Number(tRaw))):0.2;
  // Teto por empresa: maxTokens gigante vira 400, não resposta.
  // Gemini até 65536; sem teto próprio, 32768.
  const maxCap=p.api==='gemini'?65536:(p.maxTokens||32768);
  const effMax=mRaw!=null&&Number(mRaw)>0?Math.min(maxCap,Math.floor(Number(mRaw))):p.maxTokens;
  if(!apiKey&&!p.noKey)throw new Error('Falta a chave de '+p.name);
  // sem registro, não sai
  const registrar=async tipo=>{if(typeof onChamada!=='function')throw new Error('callProvider exige onChamada: sem registro, a chamada não sai.');return await onChamada({tipo,provider,endpoint:endpoint||p.endpoint||''});};
  // labs137: solicitada gravada antes do fetch; falhou, não sai.
  const solicitar=async r=>{if(!r?.pendenteId)return;
    if(typeof onSolicitada!=='function')throw new Error('sem onSolicitada com pending, a chamada não sai.');
    await onSolicitada(r.pendenteId);};
  let r;
  if(p.api==='gemini'){
    assertEgressUrl(egress,'https://generativelanguage.googleapis.com');
    await solicitar(await registrar('chat'));r=await browserCall(p.name,F,`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:effTemp,...(effMax?{maxOutputTokens:effMax}:{})}})});
    const d=await r.json().catch(()=>({})); if(!r.ok)throw httpError(d.error?.message||`Gemini respondeu ${r.status}.`,r.status,r); uso(d);
    return vazioComMotivo(d.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('')||'',d.candidates?.[0]?.finishReason||d.promptFeedback?.blockReason);
  }
  if(p.api==='anthropic'){
    assertEgressUrl(egress,'https://api.anthropic.com/v1/messages');
    await solicitar(await registrar('chat'));r=await browserCall(p.name,F,'https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:effMax||8192,messages:[{role:'user',content:prompt}]})});
    const d=await r.json().catch(()=>({})); if(!r.ok)throw httpError(d.error?.message||`Claude respondeu ${r.status}.`,r.status,r); uso(d);
    return vazioComMotivo(d.content?.filter(b=>b.type==='text').map(b=>b.text).join('')||'',d.stop_reason);
  }
  if(p.api==='watsonx'){
    assertEgressUrl(egress,'https://iam.cloud.ibm.com/identity/token');
    if(!projectId)throw new Error('Falta o Project ID do IBM Watson.');
    const token=await watsonIam(apiKey,F,async()=>solicitar(await registrar('iam')));
    // Endpoint/região da pessoa vence o padrão (us-south).
    const base=(endpoint||p.endpoint).replace(/\/+$/,'');
    assertEgressUrl(egress,base);
    await solicitar(await registrar('chat'));
    r=await browserCall(p.name,F,`${base}/ml/v1/text/chat?version=2024-03-14`,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({model_id:model,project_id:projectId,messages:[{role:'user',content:prompt}],max_tokens:effMax||8192,temperature:effTemp})});
    const d=await r.json().catch(()=>({})); if(!r.ok)throw httpError(d.errors?.[0]?.message||d.message||`IBM Watson respondeu ${r.status}.`,r.status,r); uso(d);
    return vazioComMotivo(textFromContent(d.choices?.[0]?.message?.content),d.choices?.[0]?.finish_reason);
  }
  let url=endpoint||p.endpoint; if(!url)throw new Error('Falta o endereço da API.');
  if(url.includes('{accountId}')){if(!projectId)throw new Error('Falta o '+(p.projectLabel||'Account ID')+': cole no campo que abriu abaixo da chave.');url=url.replace('{accountId}',encodeURIComponent(projectId));}
  assertEgressUrl(egress,url);
  if(!/^https:\/\//i.test(url)&&!/^http:\/\/(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url))throw new Error('O endereço da API precisa ser https, pra chave não viajar aberta.');
  await solicitar(await registrar('chat'));
  const reasoning=/^(o\d|gpt-5)/i.test(model||'');
  const noTemp=reasoning||/reasoner/i.test(model||'');
  r=await browserCall(p.name,F,url,{method:'POST',headers:{'Content-Type':'application/json',...(apiKey?{Authorization:`Bearer ${apiKey}`}:{})},body:JSON.stringify({model,messages:[{role:'user',content:prompt}],...(noTemp?{}:{temperature:effTemp}),...(effMax?{[reasoning?'max_completion_tokens':'max_tokens']:effMax}:{})})});
  const d=await r.json().catch(()=>({})); if(!r.ok)throw httpError(d.error?.message||d.detail||`${p.name} respondeu ${r.status}. Confira a chave e os créditos.`,r.status,r); uso(d);
  return vazioComMotivo(textFromContent(d.choices?.[0]?.message?.content),d.choices?.[0]?.finish_reason);
}
// Código nosso, sem dependência:
export const WORKFLOW_GRAPH={nodes:['classify','route','attempt','guardrail','handoff','done','prompt'],
 edges:[['classify','route'],['route','attempt'],['attempt','guardrail'],
 ['guardrail','done'],['guardrail','handoff'],['handoff','attempt'],['route','prompt']]};
const SHORT_OK=/^(quanto|qual|quem|quando|onde|sim ou n[ãa]o|responda (s[óo]|apenas|curto)|em uma (palavra|frase|linha)|how (much|many)|what is the|yes or no|answer (only|briefly)|in one (word|sentence|line))/i;
export function guardrailAnswer(answer='',task=''){
  const text=String(answer||'').trim();
  if(!text)return{ok:false,reason:'empty'};
  if(text.length<40&&!SHORT_OK.test(String(task||'').trim()))return{ok:false,reason:'short'};
  return{ok:true,reason:'ok'};
}
// Quadro: tentativa = cartão, coluna pelo estado.
export function boardState(attempts=[],chosen=null){
  const board={todo:[],doing:[],done:[]};
  for(const a of attempts){
    const card={provider:a.provider,name:a.name,tier:a.tier,model:a.model};
    if(chosen&&a.provider===chosen.provider&&a.model===chosen.model&&a.ok)board.done.push(card);
    else board.doing.push(card);
  }
  return board;
}
// Cache só na memória da aba (10 min, teto 20): sem gastar fichinha.
const answerCache=new Map();const inFlight=new Map();
export function clearSchoolCache(){answerCache.clear();inFlight.clear();}
export function schoolCacheSize(){return answerCache.size;}
const CACHE_TTL_MS=10*60*1000,CACHE_MAX=20;
function cacheKey(prompt,candidates,params){
  return [prompt,candidates.map(c=>c.provider+':'+c.model).join('|'),
    params?.model||'',params?.temperature??'',params?.maxTokens??''].join('\u0000');}
// Clique duplicado reaproveita a chamada em andamento.
export async function runSchool(args){
  const {task,code='',difficulty,keys={},models={},endpoints={},override=null,params=null}=args;
  const diff0=difficulty&&difficulty!=='auto'?difficulty:classify(task,code);
  const cands0=routeDecision({difficulty:diff0,keys,models,endpoints,override}).candidates;
  const key=cands0.length?cacheKey(buildPrompt(task,code),cands0,params):null;
  if(key){
    const hit=answerCache.get(key);
    if(hit&&Date.now()-hit.at<CACHE_TTL_MS)
      return {...hit.result,cached:true,attempts:[],elapsedMs:0};
    if(hit)answerCache.delete(key);
    if(inFlight.has(key))return inFlight.get(key);
  }
  const run=runSchoolInner(args);
  if(key){inFlight.set(key,run);
    run.then(r=>{inFlight.delete(key);
      if(r.answer&&!r.short){answerCache.set(key,{at:Date.now(),result:r});
        while(answerCache.size>CACHE_MAX)answerCache.delete(answerCache.keys().next().value);}
    },()=>inFlight.delete(key));}
  return run;
}
async function runSchoolInner({task,code='',difficulty,keys={},models={},endpoints={},projectId='',fetchImpl=fetch,onEvent=()=>{},onChamada=null,onSolicitada=null,onResultado=null,override=null,prices=MODEL_PRICES,params=null,restricted,localOnly,egressMeta}){
  const classified=classifyWithReason(task,code);
  const diff=difficulty&&difficulty!=='auto'?difficulty:classified.difficulty;
  const decision=routeDecision({difficulty:diff,keys,models,endpoints,override});
  const candidates=decision.candidates;
  const prompt=buildPrompt(task,code);
  const routing={...decision,candidates:undefined,factors:classified.factors,
    difficultySource:difficulty&&difficulty!=='auto'?'pessoa':'classificação automática'};
  const estimate=estimateCost({prompt,provider:candidates[0]?.provider||'',model:candidates[0]?.model||'',prices});
  const attempts=[];const trace=['classify','route'];const dead=new Set();let bestShort=null;const t0=Date.now();const shortModels=new Set();
  // Restrito só tenta destino no aparelho;
  const {assertEgressUrl,egressAllowed,egressDestination}=await loadQualidade();
  const egress=egressMeta||{restricted,localOnly};
  const allowed=candidates.filter(c=>egressAllowed(egress,
    egressDestination(endpoints[c.provider]||PROVIDERS[c.provider]?.endpoint||'https://api.invalid')).allowed);
  if(candidates.length&&!allowed.length)assertEgressUrl(egress,'https://api.invalid');
  candidates.splice(0,candidates.length,...allowed);
  for(let i=0;i<candidates.length;i++){const c=candidates[i];if(dead.has(c.provider))continue;
    // Mesmo modelo curto: repetir só gasta fichinha.
    if(shortModels.has(c.model))continue;
    trace.push('attempt');
    onEvent({type:'start',...c,difficulty:diff});
    const attemptT0=Date.now();
    try{
      const answer=await callProvider({provider:c.provider,apiKey:keys[c.provider],model:(params?.model&&(!params.provider||params.provider===c.provider))?params.model:c.model,endpoint:endpoints[c.provider],projectId,prompt,temperature:params?.temperature,maxTokens:params?.maxTokens,params,restricted,localOnly,egressMeta,fetchImpl,onChamada,onSolicitada,onResultado});
      trace.push('guardrail');const ok=guardrailAnswer(answer,task).ok;
      attempts.push({...c,ok,chars:answer.length,ms:Date.now()-attemptT0});if(!ok&&answer.trim()&&(!bestShort||answer.length>bestShort.answer.length))bestShort={answer,c};
      onEvent({type:ok?'done':'short',...c,chars:answer.length});
      if(ok){
        const tokens=estTokens(prompt)+estTokens(answer);
        const strongCost=Math.max(...Object.values(PROVIDERS).map(p=>p.cost.strong));
        const saved=Math.max(0,Math.round(tokens*(strongCost-c.cost)/1000));
        trace.push('done');
        return {answer,difficulty:diff,chosen:c,attempts,tokens,saved,escalated:attempts.length>1,trace,board:boardState(attempts,c),routing,estimate,elapsedMs:Date.now()-t0,cached:false};
      }
      // Curta na mais forte: aceita
      // a melhor curta em vez de varrer o resto da fila gastando.
      if(answer.trim()){shortModels.add(c.model);
        if(c.tier==='strong')break;}
    }catch(e){attempts.push({...c,ok:false,error:String(e.message||e),status:e.status||null,ms:Date.now()-attemptT0});
      // auth/CORS: 1ª falha sai
      if([401,403,429].includes(e.status)||/não respondeu do navegador|CORS|failed to fetch/i.test(e.message||''))dead.add(c.provider);
      onEvent({type:'error',...c,error:String(e.message||e)});}
    if(i+1<candidates.length){trace.push('handoff');onEvent({type:'handoff',from:c,to:candidates[i+1],difficulty:diff});}
  }
  if(bestShort){trace.push('done');const tokens=estTokens(prompt)+estTokens(bestShort.answer);
    return {answer:bestShort.answer,difficulty:diff,chosen:bestShort.c,attempts,tokens,saved:0,escalated:attempts.length>1,short:true,trace,board:boardState(attempts,bestShort.c),routing,estimate,elapsedMs:Date.now()-t0,cached:false};}
  trace.push('prompt');
  return {answer:'',difficulty:diff,chosen:null,attempts,prompt,tokens:estTokens(prompt),saved:0,escalated:attempts.length>1,trace,board:boardState(attempts,null),routing,estimate,elapsedMs:Date.now()-t0,cached:false};
}

// Treinamento: forte corrige barata; memória+glossário no aparelho.
const escRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function memoryPrompt(memory={examples:[],glossary:[]},task=''){
  // Termo curto ("ia", "api") só entra como palavra inteira, não como
  // pedaço de outra palavra da tarefa.
  const terms=(memory.glossary||[]).filter(g=>g?.term&&
    new RegExp(`(?<![\\p{L}\\p{N}_])${escRe(g.term)}(?![\\p{L}\\p{N}_])`,'iu').test(task)).slice(0,20);
  const ex=(memory.examples||[]).slice(-3);
  if(!terms.length&&!ex.length)return'';
  return ['','## Memória da escola (aprendido em treinamento)',
    ...terms.map(g=>`- ${g.term} = ${g.meaning}`),
    ...ex.map(e=>`- Exemplo corrigido (${e.topic}): ${e.correction.slice(0,300)}`)].join('\n');
}
export function parseLearned(text=''){
  const glossary=[];
  for(const line of String(text).split('\n')){
    const m=line.match(/^\s*([-**])?\s*([^=:\n]{2,60})\s*=\s*(.{2,160})$/);
    if(!m)continue;
    const term=m[2].trim(),meaning=m[3].trim();
    // Linha explicativa não é glossário: "Nota final = 8/10", fórmula
    // com dígito ou frase longa fora de lista ficam fora.
    if(/^https?:/i.test(term))continue;
    if(/^(nota( final)?|score|resultado( final)?|total|média|media)$/i.test(term))continue;
    if(/\d/.test(term)||/^[\d.,/\s]+$/.test(meaning))continue;
    if(!m[1]&&term.split(/\s+/).length>4)continue;
    glossary.push({term,meaning});
  }
  return glossary.slice(0,30);
}
export async function trainSchool({topic,keys={},models={},endpoints={},projectId='',fetchImpl=fetch,onEvent=()=>{},onChamada=null,onSolicitada=null,onResultado=null,teacherParams=null,restricted,localOnly,egressMeta}){
  const studentTask=`Explique e dê um exemplo prático sobre: ${topic}. Seja curta e direta.`;
  const student=await runSchool({task:studentTask,difficulty:'simple',keys,models,endpoints,projectId,fetchImpl,onEvent,onChamada,onSolicitada,onResultado,restricted,localOnly,egressMeta});
  if(!student.answer)return{student,teacher:null,learned:[],prompt:student.prompt};
  const teacherTask=`Você é a professora. Corrija a resposta da aluna sobre "${topic}": comece com reforço positivo específico pelo que ela acertou na tarefa e no processo (não elogio vazio à pessoa), diga onde ela está e qual é o próximo passo, aponte erros com calma, reescreva corrigida e curta, e termine com uma lista de termos no formato "termo = significado", um por linha.\n\nResposta da aluna:\n${student.answer}`;
  const teacher=await runSchool({task:teacherTask,difficulty:'hard',keys,models,endpoints,projectId,fetchImpl,onEvent,onChamada,onSolicitada,onResultado,params:teacherParams,restricted,localOnly,egressMeta});
  const learned=teacher.answer?parseLearned(teacher.answer):[];
  return{student,teacher,learned,
    example:teacher.answer?{topic,correction:teacher.answer,at:Date.now()}:null};
}

// Boletim, prova, caderno e formatura.
export function reportCard(attempts=[]){
  const by={};
  for(const a of attempts){const k=a.provider;by[k]=by[k]||{provider:k,name:a.name,tries:0,ok:0,scores:[]};
    by[k].tries++;if(a.ok)by[k].ok++;if(typeof a.score==='number')by[k].scores.push(a.score);}
  return Object.values(by).map(r=>({...r,rate:r.tries?Math.round(100*r.ok/r.tries):0,
    avg:r.scores.length?Math.round(10*r.scores.reduce((x,y)=>x+y,0)/r.scores.length)/10:null}));
}
export function parseScore(text=''){const m=String(text).match(/nota\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i)||String(text).match(/\b(\d+(?:[.,]\d+)?)\s*\/\s*10\b/);
  if(!m)return null;const v=parseFloat(m[1].replace(',','.'));return v>=0&&v<=10?v:null;}
export async function examSchool({topic,keys={},models={},endpoints={},projectId='',fetchImpl=fetch,onEvent=()=>{},onChamada=null,onSolicitada=null,onResultado=null,teacherParams=null,restricted,localOnly,egressMeta}){
  const q=await runSchool({params:teacherParams,task:`Você é a professora. Faça uma prova curta (3 perguntas) sobre "${topic}". Só as perguntas, numeradas.`,difficulty:'hard',keys,models,endpoints,projectId,fetchImpl,onEvent,onChamada,onSolicitada,onResultado,restricted,localOnly,egressMeta});
  if(!q.answer)return{questions:q,answers:null,grading:null,score:null,prompt:q.prompt};
  const a=await runSchool({task:`Responda a prova sobre "${topic}", direto e curto:\n\n${q.answer}`,difficulty:'simple',keys,models,endpoints,projectId,fetchImpl,onEvent,onChamada,onSolicitada,onResultado,restricted,localOnly,egressMeta});
  if(!a.answer)return{questions:q,answers:a,grading:null,score:null};
  const g=await runSchool({params:teacherParams,task:`Você é a professora. Corrija a prova sobre "${topic}", dê reforço positivo específico pelo que acertou na tarefa, diga o que errou e termine com "Nota: X/10".\n\nPerguntas:\n${q.answer}\n\nRespostas da aluna:\n${a.answer}`,difficulty:'hard',keys,models,endpoints,projectId,fetchImpl,onEvent,onChamada,onSolicitada,onResultado,restricted,localOnly,egressMeta});
  return{questions:q,answers:a,grading:g,score:g.answer?parseScore(g.answer):null};
}
export function notebookMarkdown({memory={examples:[],glossary:[]},exams=[],report=[]}={}){
  const L=['# Caderno — Sala de Agentes',''];
  if(memory.glossary?.length){L.push('## Glossário aprendido','',...memory.glossary.map(g=>`- ${g.term} = ${g.meaning}`),'');}
  for(const e of memory.examples||[])L.push(`## Aula: ${e.topic}`,'',e.correction,'');
  for(const x of exams)L.push(`## Prova: ${x.topic} — Nota: ${x.score??'?'}/10`,'',x.grading||'','');
  if(report.length){L.push('## Boletim','',...report.map(r=>`- ${r.name}: ${r.ok}/${r.tries} (${r.rate}%)${r.avg!=null?` · nota média ${r.avg}`:''}`),'');}
  L.push('Um projeto da Rubik\'s Cube Human Rights.');
  return L.join('\n');
}
export function graduated({memory={examples:[],glossary:[]},exams=[]}={}){
  return exams.some(x=>x.score>=7)&&(memory.examples?.length||0)>=1;
}

// Exemplo: matérias viram salas por nível.
export const EXAMPLE_SCHOOL={name:'Colégio Marista Arquidiocesano',subjects:[
 {key:'subjMath',tier:'mid',topic:'Matemática: frações e equações'},
 {key:'subjLang',tier:'cheap',topic:'Português: interpretação de texto'},
 {key:'subjHistory',tier:'cheap',topic:'História do Brasil'},
 {key:'subjScience',tier:'mid',topic:'Ciências: sistema solar'},
 {key:'subjArts',tier:'cheap',topic:'Artes: cores e composição'},
 {key:'subjCode',tier:'strong',topic:'Informática: lógica de programação'},
 {key:'subjGeo',tier:'cheap',topic:'Geografia: mapas e relevo'},
 {key:'subjExam',tier:'strong',topic:'Prova geral de revisão'},
]};
