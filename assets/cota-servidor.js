// Cota no servidor (Gustavo 11/12/2026): antes da conversa,
// perguntar ao provedor quanto resta — só onde a documentação
// oficial tem consulta sem gerar texto. OpenRouter: GET /api/v1/key
// (limit/limit_remaining/limit_reset e free_model_daily_requests).
// DeepSeek: GET /user/balance (is_available + balance_infos).
// Gemini/Claude/Meta/Groq/SambaNova e os demais da Sala não têm
// consulta de saldo/cota restante documentada pra chave comum:
// Groq/SambaNova/Claude/OpenAI informam restante em cabeçalho da
// resposta de geração, Gemini/Meta mandam pro painel. Sem inventar:
// quem não informa, a Sala diz que não informa. A consulta é GET,
// chave só no cabeçalho Authorization do próprio provedor, sem
// prompt, sem geração; só sai com o toque da pessoa (consentimento)
// e nunca no modo restrito. CORS não provado em campo: se o
// navegador bloquear, o erro aparece sem fingir número.
export const COTA_SERVIDOR={
  openrouter:{url:'https://openrouter.ai/api/v1/key',fonte:'OpenRouter GET /api/v1/key'},
  deepseek:{url:'https://api.deepseek.com/user/balance',fonte:'DeepSeek GET /user/balance'},
};
export function provedorInformaCota(provider){return Boolean(COTA_SERVIDOR[provider]);}
const num=v=>(typeof v==='number'&&Number.isFinite(v))?v:null;
export function lerCotaOpenRouter(dados){
  const d=dados?.data||dados||{};
  const livre=d.free_model_daily_requests||d.freeModelDailyRequests||null;
  const partes=[];
  if(livre&&num(livre.remaining)!=null)partes.push(`modelos grátis hoje: restam ${livre.remaining} de ${livre.limit} requisição(ões) (reset meia-noite UTC)`);
  if(num(d.limit_remaining)!=null)partes.push(`limite da chave: restam US$ ${d.limit_remaining.toFixed(2)}${num(d.limit)!=null?` de US$ ${d.limit.toFixed(2)}`:''}${d.limit_reset?` (reset ${d.limit_reset})`:''}`);
  else if(d.limit===null)partes.push('chave sem limite de gasto definido no OpenRouter');
  if(num(d.usage_daily)!=null)partes.push(`uso de hoje US$ ${d.usage_daily.toFixed(2)}`);
  return partes.length?partes.join(' · '):null;
}
export function lerCotaDeepSeek(dados){
  const infos=Array.isArray(dados?.balance_infos)?dados.balance_infos:[];
  if(!infos.length)return dados?.is_available===false?'saldo insuficiente pra chamar (DeepSeek)':null;
  const partes=infos.map(i=>`saldo ${i.currency||''} ${i.total_balance}`.trim());
  return partes.join(' · ')+(dados?.is_available===false?' · saldo insuficiente pra chamar':'');
}
export async function consultarCotaServidor({provider,key,fetchImpl=fetch,signal}={}){
  const cfg=COTA_SERVIDOR[provider];
  if(!cfg)return{ok:false,suportado:false,texto:'provedor não informa cota antes da conversa'};
  const chave=String(key||'').trim();
  if(!chave)return{ok:false,suportado:true,texto:'sem chave neste campo'};
  let resp;
  try{
    resp=await fetchImpl(cfg.url,{method:'GET',headers:{Authorization:'Bearer '+chave},signal});
  }catch(e){
    if(e?.name==='AbortError')throw e;
    return{ok:false,suportado:true,texto:'não respondeu do navegador (conexão ou bloqueio CORS) — cota não confirmada'};
  }
  if(!resp.ok)return{ok:false,suportado:true,texto:`servidor respondeu ${resp.status} — cota não confirmada`};
  let dados=null;try{dados=await resp.json();}catch{}
  const texto=provider==='openrouter'?lerCotaOpenRouter(dados):lerCotaDeepSeek(dados);
  return texto?{ok:true,suportado:true,texto}:{ok:false,suportado:true,texto:'servidor respondeu sem número de cota — não invento'};
}
