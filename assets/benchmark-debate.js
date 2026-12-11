// Benchmark do debate (Gustavo 11/12/2026): medir requisições por
// debate antes/depois, tokens estimados, tempo e qualidade, com a
// versão anotada — pra decidir economia de fichinha com número, não
// chute. Justificativa (revisão teórica, fato×hipótese): fato — a
// cota que acabou em campo é de requisições/dia (500/dia), então só
// menos chamadas garante economia nela; Du et al. 2023 propõe debate
// em várias rodadas (resumo lido, sem número ideal conferido).
// Hipótese até medir: cache de prefixo/corte de ZIP economiza token
// (doc de cache não promete reduzir contagem de requisições) e ganho
// por rodada extra cai depressa. Qualidade, critério declarado antes:
// conclusão válida + novidade média das falas + sem eco nem erro.
// Feedback do usuário (ex.: o russo) SEM cookie de rastreio e sem
// ticket: só com opt-in agregado já ligado, só faixas fechadas, sem
// nome/chave/conversa/assunto/IP/fingerprint/user-agent. DNT/GPC
// desligam sempre. Malta/LGPD, leitura mais protetiva: desligado por
// padrão, nada sai sem a pessoa ligar. Histórico fica neste aparelho.
export const BENCH_DEBATE_KEY='sala-benchmark-debate';
export const BENCH_OPTIN_KEY='sala-benchmark-optin';
const API='https://tradutor-livros-rpg-api.guca0.workers.dev';
export function tokensEstimados(chars){return Math.max(0,Math.round((+chars||0)/4));}
export function qualidadeDebate({conclusao='',novidades=[],erros=0,eco=false}={}){
  const nov=(novidades||[]).filter(Number.isFinite);
  const novidadeMedia=nov.length?nov.reduce((a,b)=>a+b,0)/nov.length:0;
  const conclusaoValida=/^(resolvido|nao resolvido|medir no aparelho|decisao do gustavo)$/.test(String(conclusao||'').trim());
  // Nota 0–100 declarada antes: conclusão 40, novidade até 40,
  // sem erro/eco 20. Não é verdade do conteúdo — é o critério.
  const nota=Math.round((conclusaoValida?40:0)+Math.min(40,novidadeMedia*100)+(eco||erros>0?0:20));
  return {nota,conclusaoValida,novidadeMedia:+novidadeMedia.toFixed(3),erros:Math.max(0,+erros||0),eco:!!eco};
}
export function registroDebate({versao='',chamadas=0,planejadas=0,teto=0,rodadas=0,madames=0,promptChars=0,respostaChars=0,tempoMs=0,conclusao='',novidades=[],erros=0,eco=false,parada='',dia=new Date().toISOString().slice(0,10)}={}){
  if(!/^labs\d+$/.test(versao))return null;
  const q=qualidadeDebate({conclusao,novidades,erros,eco});
  return {versao,dia,chamadas:Math.max(0,+chamadas||0),planejadas:Math.max(0,+planejadas||0),
    teto:Math.max(0,+teto||0),rodadas:Math.max(0,+rodadas||0),madames:Math.max(0,+madames||0),
    tokensEstimados:tokensEstimados(promptChars)+tokensEstimados(respostaChars),
    tempoSegundos:Math.max(0,Math.round((+tempoMs||0)/1000)),
    qualidade:q.nota,conclusaoValida:q.conclusaoValida,novidadeMedia:q.novidadeMedia,
    erros:q.erros,eco:q.eco,parada:String(parada||'').slice(0,80)};
}
export function lerHistoricoDebate(store){
  try{const r=JSON.parse(store?.getItem(BENCH_DEBATE_KEY)||'[]');return Array.isArray(r)?r.filter(x=>x&&/^labs\d+$/.test(x.versao)).slice(-100):[];}catch{return[];}
}
export function guardarRegistroDebate(store,reg){
  if(!reg)return lerHistoricoDebate(store);
  const h=[...lerHistoricoDebate(store),reg].slice(-100);
  try{store?.setItem(BENCH_DEBATE_KEY,JSON.stringify(h));}catch{}
  return h;
}
// Antes/depois por versão: média de requisições/debate, tokens
// estimados, tempo e qualidade. Versão sem debate não entra.
export function resumoPorVersao(historico=[]){
  const por={};
  for(const r of historico||[]){(por[r.versao] ||= []).push(r);}
  const media=(xs,f)=>xs.length?+(xs.reduce((a,x)=>a+(+f(x)||0),0)/xs.length).toFixed(2):0;
  return Object.entries(por).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})).map(([versao,xs])=>({
    versao,debates:xs.length,
    requisicoesPorDebate:media(xs,x=>x.chamadas),
    tokensEstimadosPorDebate:media(xs,x=>x.tokensEstimados),
    tempoSegundosPorDebate:media(xs,x=>x.tempoSegundos),
    qualidadeMedia:media(xs,x=>x.qualidade),
  }));
}
export function textoResumoDebate(historico=[]){
  const linhas=resumoPorVersao(historico);
  if(!linhas.length)return '';
  return linhas.map(l=>`${l.versao}: ${l.debates} debate(s) · ${l.requisicoesPorDebate} requisição(ões)/debate · ~${l.tokensEstimadosPorDebate} tokens estimados/debate · ${l.tempoSegundosPorDebate}s/debate · qualidade ${l.qualidadeMedia}/100`).join('\n');
}
// Evento agregado fechado: só faixas, nunca número fino nem texto.
export function faixa(n,cortes){for(const [lim,nome] of cortes)if(n<=lim)return nome;return cortes[cortes.length-1][1]+'+';}
export function eventoAgregadoDebate(reg){
  if(!reg)return null;
  return {event:'benchmark-pagina',site:'sala',acao:'debate-benchmark',dia:reg.dia,versao:reg.versao,
    faixaRequisicoes:faixa(reg.chamadas,[[1,'1'],[3,'2-3'],[6,'4-6'],[10,'7-10'],[20,'11-20']]),
    faixaTokens:faixa(reg.tokensEstimados,[[1000,'ate-1k'],[5000,'1-5k'],[20000,'5-20k'],[50000,'20-50k']]),
    faixaTempo:reg.tempoSegundos<10?'ate-10s':reg.tempoSegundos<60?'10s-1min':reg.tempoSegundos<300?'1-5min':'5min-mais',
    faixaQualidade:faixa(reg.qualidade,[[39,'0-39'],[69,'40-69'],[100,'70-100']]),
    conclusaoValida:!!reg.conclusaoValida,teveErro:reg.erros>0||!!reg.eco};
}
export function privacidadeBloqueiaDebate(nav=globalThis.navigator){
  return nav?.doNotTrack==='1'||nav?.globalPrivacyControl===true;
}
// Sem cookie: opt-in mora no aparelho (localStorage), nunca em
// cookie do navegador; desligado/DNT/GPC/restrito = nada sai.
export function enviarFeedbackAgregado(reg,{store,nav=globalThis.navigator,fetchImpl=globalThis.fetch,restrito=false}={}){
  let ligado=false; try{ligado=store?.getItem(BENCH_OPTIN_KEY)==='1';}catch{}
  const ev=eventoAgregadoDebate(reg);
  if(!ligado||restrito||privacidadeBloqueiaDebate(nav)||!ev||typeof fetchImpl!=='function')return false;
  fetchImpl(API+'/v1/stats/event',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({events:[ev]})}).catch(()=>{});
  return true;
}
