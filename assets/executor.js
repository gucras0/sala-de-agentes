// Executor puro de UMA tentativa (labs107): chama o callProvider
// injetado (real no chat.js, dublê mock no teste) e classifica o
// resultado sem DOM/storage/rede própria. Não decide espera de
// cota, bloqueio de sessão nem próxima madame: isso é orquestração
// do chat.js com planner + espera-cota. Erro do provedor sobe
// intacto (status/mensagem) pra decisão de cota não mudar.
import { parseBatch } from './batch-rodada.js?v=labs162';

// tipo: 'util' | 'vazio' | 'formato' | 'eco'
// vozes: batch parseado ou [{nome,texto}] da madame; null em
// vazio/formato/eco. uso: usage real informado pelo provedor.
export async function executarTentativa({madame={},prompt='',batch=false,
  nomes=[],said=[],callProvider,signal=null,onChamada=null,onProgress=null,podeChamar=null,
  isEcho=()=>false}={}){
  if(typeof callProvider!=='function')throw new Error('executor sem callProvider injetado');
  // Breaker local antes do provedor: cap estourado = 0 chamada,
  // erro marcado CAP_LOCAL pra orquestração parar sem desperdício.
  if(typeof podeChamar==='function'&&!podeChamar()){
    throw Object.assign(new Error('pausa de segurança da Sala — nenhuma chamada saiu'),{code:'CAP_LOCAL'});
  }
  let uso=null;
  const text=await callProvider({provider:madame.provider,
    apiKey:madame.key,model:madame.model,endpoint:madame.endpoint,
    projectId:madame.projectId,prompt,signal,
    maxTokens:4000, // cápsula completa não cabe em monossílabo
    onUsage:u=>{uso=u;},onChamada,onProgress});
  if(isEcho(text,said))return {tipo:'eco',text,vozes:null,uso};
  const vozes=batch?parseBatch(text,nomes):null;
  const vazio=!String(text||'').trim();
  if(vazio)return {tipo:'vazio',text,vozes:null,uso};
  if(batch&&!vozes)return {tipo:'formato',text,vozes:null,uso};
  return {tipo:'util',text,uso,
    vozes:vozes||[{nome:madame.nick||madame.name,texto:text}]};
}
