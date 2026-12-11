// Benchmark do debate (Gustavo 11/12/2026; auditoria Anthropic
// labs94→labs95): medir requisições por debate antes/depois com a
// versão anotada — pra decidir economia de fichinha com número, não
// chute. Correções da auditoria, fato×hipótese: fato — a cota que
// acabou em campo é de requisições/dia (500/dia), só menos chamadas
// garante economia nela. Debate com 429/erro não se compara com
// debate limpo: requisição útil (fala aproveitada) separada da
// desperdiçada (cota 429, outro erro, eco; retomada contada à
// parte). O modelo responde diferente a cada rodada, então 1 debate
// antes e 1 depois não decide: repetição da MESMA entrada (tema,
// ficha, ZIP, língua, madames e modelos — só a impressão digital
// fica guardada, nunca o texto) pelo menos 3× por versão, com a
// variação mostrada. Tokens reais da API quando ela informa o uso;
// sem isso, estimativa por caracteres, rotulada estimativa. Qualidade
// é porteiro passa/reprova (conclusão no formato, sem eco, fala útil
// presente), nunca nota: formato certo não prova acerto e novidade
// alta pode premiar ruído — novidade fica descritiva. Desempate é a
// pessoa ler os debates. Feedback do usuário (ex.: o russo) SEM
// cookie de rastreio e sem ticket: só com opt-in agregado já ligado,
// só faixas fechadas, sem nome/chave/conversa/assunto/IP/fingerprint/
// user-agent. DNT/GPC desligam sempre. Malta/LGPD, leitura mais
// protetiva: desligado por padrão, nada sai sem a pessoa ligar.
// Histórico fica neste aparelho.
export const BENCH_DEBATE_KEY='sala-benchmark-debate';
export const BENCH_OPTIN_KEY='sala-benchmark-optin';
export const REPETICOES_MINIMAS=3;
const API='https://tradutor-livros-rpg-api.guca0.workers.dev';
// Campo PROTOCOLO (labs130): limiares pré-registrados ANTES da
// rodada, congelados — fechar só preenche contadores
// (gerados=falas úteis, enviados=requisições de API, falhos=
// desperdiçadas), nunca reescreve o limiar depois de ver o
// resultado. Sem protocolo entregue, registro marca
// preRegistro:false em vez de fingir pré-registro.
export function criarProtocoloBenchmark({repeticoesMinimas=REPETICOES_MINIMAS,falhosMaximo=0,preRegistro=true}={}){
  return Object.freeze({campo:'PROTOCOLO',versao:1,preRegistro:!!preRegistro,
    limiares:Object.freeze({repeticoesMinimas:Math.max(1,Math.round(+repeticoesMinimas||REPETICOES_MINIMAS)),
      falhosMaximo:Math.max(0,Math.round(+falhosMaximo||0))}),
    contadores:Object.freeze({gerados:0,enviados:0,falhos:0})});
}
export function fecharProtocoloBenchmark(protocolo,{gerados=0,enviados=0,falhos=0}={}){
  const base=protocolo?.campo==='PROTOCOLO'?protocolo:criarProtocoloBenchmark({preRegistro:false});
  const contadores={gerados:Math.max(0,Math.round(+gerados||0)),
    enviados:Math.max(0,Math.round(+enviados||0)),falhos:Math.max(0,Math.round(+falhos||0))};
  return {campo:'PROTOCOLO',versao:1,preRegistro:!!base.preRegistro,
    limiares:{...base.limiares},contadores,
    veredito:contadores.falhos<=base.limiares.falhosMaximo?'dentro-do-limiar':'fora-do-limiar'};
}
export function tokensEstimados(chars){return Math.max(0,Math.round((+chars||0)/4));}
// 429/cota é desperdício de um tipo; o resto é erro comum.
export function classificarDesperdicio({status=0,mensagem=''}={}){
  return (+status===429||/\b429\b|quota|cota|rate.?limit|too many requests/i.test(String(mensagem||'')))?'cota':'erro';
}
// Impressão digital da entrada: mesma entrada = mesmo código, sem
// guardar assunto/ficha/nome de ZIP (hash local, não sai do aparelho
// nem no evento agregado).
export function impressaoEntrada({assunto='',ficha='',zipNome='',zipChars=0,zipArquivos=0,lingua='',madames=[]}={}){
  const base=[String(assunto||'').trim(),String(ficha||'').trim(),String(zipNome||''),+zipChars||0,+zipArquivos||0,String(lingua||''),
    (madames||[]).map(m=>String(m?.provider||m?.empresa||'')+':'+String(m?.model||m?.modelo||'')+'@'+String(m?.endpoint||'')).join('|')].join('\n');
  let h=0x811c9dc5;
  for(let i=0;i<base.length;i++){h^=base.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
  return h.toString(16).padStart(8,'0');
}
// Porteira, não nota: passa/reprova com motivo. Erro/429 não reprova
// sozinho (isso é desperdício, contado à parte); eco reprova.
export function qualidadeDebate({conclusao='',novidades=[],erros=0,eco=false,falasUteis=null}={}){
  // Primeira fala tem novidade 1 por construção (sem anterior):
  // fora da média, senão qualidade satura sem dizer nada.
  const nov=(novidades||[]).filter(Number.isFinite).slice(1);
  const novidadeMedia=nov.length?+(nov.reduce((a,b)=>a+b,0)/nov.length).toFixed(3):null;
  const conclusaoValida=/^(resolvido|nao resolvido|medir no aparelho|decisao do gustavo)$/.test(String(conclusao||'').trim());
  const uteis=falasUteis==null?nov.length:Math.max(0,+falasUteis||0);
  const motivos=[];
  if(!conclusaoValida)motivos.push('conclusao-fora-do-formato');
  if(eco)motivos.push('eco');
  if(!uteis)motivos.push('sem-fala-util');
  return {passa:!motivos.length,motivos,conclusaoValida,novidadeMedia,
    erros:Math.max(0,+erros||0),eco:!!eco,falasUteis:uteis};
}
export function registroDebate({versao='',chamadas=0,chamadasApi=null,chamadasLocal=0,planejadas=0,planejadasApi=null,planejadasLocal=0,teto=0,rodadas=0,madames=0,
  uteis=null,falasUteis=null,desperdicioCota=0,desperdicioErro=0,desperdicioEco=0,retomadas=0,
  promptChars=0,respostaChars=0,tokensReais=0,tokensCache=0,tokensPromptReais=0,tokensRespostaReais=0,chamadasComUso=0,chamadasLocais=0,tokensLocaisReais=0,promptCharsLocais=0,respostaCharsLocais=0,tempoMs=0,
  conclusao='',novidades=[],erros=0,eco=false,parada='',entrada='',batch=false,lingua='',protocolo=null,
  dia=new Date().toISOString().slice(0,10)}={}){
  if(!/^labs\d+$/.test(versao))return null;
  const total=Math.max(0,+chamadas||0);
  if(!total)return null; // debate de 0 chamadas não entra em média nenhuma
  // API × local separados (labs119): fichinha só conta API; geração
  // local entra no registro sem contaminar requisição de empresa.
  const localN=Math.min(total,Math.max(0,+chamadasLocal||+chamadasLocais||0));
  const apiN=chamadasApi==null?total-localN:Math.min(total,Math.max(0,+chamadasApi||0));
  const cota=Math.max(0,+desperdicioCota||0), erro=Math.max(0,+desperdicioErro||0), ecoN=Math.max(0,+desperdicioEco||0);
  const desperdicadas=cota+erro+ecoN;
  const uteisN=Math.min(Math.max(0,total-desperdicadas),uteis==null?total-desperdicadas:Math.max(0,+uteis||0));
  const falasN=falasUteis==null?uteisN:Math.max(0,+falasUteis||0);
  const q=qualidadeDebate({conclusao,novidades,erros,eco,falasUteis:falasN});
  const reais=Math.max(0,Math.round(+tokensReais||0)), comUso=Math.max(0,+chamadasComUso||0);
  const estimados=tokensEstimados(promptChars)+tokensEstimados(respostaChars);
  // promptChars/respostaChars contam só chamadas SEM uso informado:
  // token real da API + estimativa do resto, fonte dita sem fingir.
  const tokensFonte=reais>0?(estimados>0?'mista':'api'):'estimativa';
  return {versao,dia,entrada:/^[0-9a-f]{8}$/.test(entrada)?entrada:'',lingua:String(lingua||'').slice(0,12),
    chamadas:total,chamadasApi:apiN,chamadasLocal:localN,uteis:uteisN,falasUteis:falasN,desperdicadas,desperdicio:{cota,erro,eco:ecoN},
    retomadas:Math.max(0,+retomadas||0),limpo:desperdicadas===0,
    planejadas:Math.max(0,+planejadas||0),planejadasApi:planejadasApi==null?Math.max(0,(+planejadas||0)-(+planejadasLocal||0)):Math.max(0,+planejadasApi||0),planejadasLocal:Math.max(0,+planejadasLocal||0),teto:Math.max(0,+teto||0),
    rodadas:Math.max(0,+rodadas||0),madames:Math.max(0,+madames||0),batch:!!batch,
    tokens:reais+estimados,tokensReais:reais,tokensPromptReais:Math.max(0,Math.round(+tokensPromptReais||0)),tokensRespostaReais:Math.max(0,Math.round(+tokensRespostaReais||0)),tokensCache:Math.max(0,Math.round(+tokensCache||0)),tokensEstimados:estimados,tokensFonte,chamadasComUso:comUso,cacheAcertou:comUso>0?Math.max(0,Math.round(+tokensCache||0))>0:null,
    tokensLocais:Math.max(0,Math.round(+tokensLocaisReais||0))+tokensEstimados(promptCharsLocais)+tokensEstimados(respostaCharsLocais),
    tempoSegundos:Math.max(0,Math.round((+tempoMs||0)/1000)),
    porteiro:q.passa?'passa':'reprova',porteiroMotivos:q.motivos,
    conclusaoValida:q.conclusaoValida,novidadeMedia:q.novidadeMedia,
    erros:q.erros,eco:q.eco,parada:String(parada||'').slice(0,80),
    protocolo:fecharProtocoloBenchmark(protocolo,{gerados:falasN,enviados:apiN,falhos:desperdicadas})};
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
// Antes/depois por versão E mesma entrada: média só dos debates
// limpos quando há limpo (com 429 não se compara), variação entre
// repetições e repetição n/3 — abaixo de 3, ainda não decide.
export function resumoPorVersao(historico=[]){
  const por={};
  // Rodadas/teto/madames/planejadas diferentes não se misturam:
  // config diferente é outro experimento, outra linha.
  for(const r of historico||[]){if(!(+r.chamadas>0))continue;
    const k=[r.versao,r.entrada||'',r.rodadas||0,r.teto||0,r.madames||0,r.planejadas||0,r.batch?1:0,r.protocolo?.limiares?.repeticoesMinimas??'',r.protocolo?.limiares?.falhosMaximo??''].join('|');(por[k] ||= []).push(r);}
  const media=(xs,f)=>xs.length?+(xs.reduce((a,x)=>a+(+f(x)||0),0)/xs.length).toFixed(2):0;
  return Object.entries(por).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})).map(([k,xs])=>{
    const [versao,entrada,rodadas,teto,madames,planejadas,batch]=k.split('|');
    const limpos=xs.filter(x=>x.limpo!==false&&!(+x.desperdicadas>0));
    const base=xs;
    const reqs=base.map(x=>+x.chamadas||0);
    return {versao,entrada:entrada||'',rodadas:+rodadas,teto:+teto,madames:+madames,planejadas:+planejadas,batch:batch==='1',debates:xs.length,limpos:limpos.length,
      repeticoes:limpos.length,decide:limpos.length>=REPETICOES_MINIMAS,
      requisicoesLimposPorDebate:media(limpos,x=>x.chamadas),tokensLimposPorDebate:media(limpos,x=>x.tokens??x.tokensEstimados),tempoLimposPorDebate:media(limpos,x=>x.tempoSegundos),
      requisicoesPorDebate:media(base,x=>x.chamadas),
      requisicoesApiPorDebate:media(base,x=>x.chamadasApi??x.chamadas),
      geracoesLocaisPorDebate:media(base,x=>x.chamadasLocal||0),
      uteisPorDebate:media(base,x=>x.uteis??x.chamadas),
      desperdicadasPorDebate:media(xs,x=>x.desperdicadas),
      desperdicioCotaPorDebate:media(xs,x=>x.desperdicio?.cota),
      desperdicioErroPorDebate:media(xs,x=>x.desperdicio?.erro),
      desperdicioEcoPorDebate:media(xs,x=>x.desperdicio?.eco),
      variacaoRequisicoes:reqs.length?[Math.min(...reqs),Math.max(...reqs)]:[0,0],
      variacaoTokens:base.length?[Math.min(...base.map(x=>x.tokens??x.tokensEstimados??0)),Math.max(...base.map(x=>x.tokens??x.tokensEstimados??0))]:[0,0],
      variacaoTempo:base.length?[Math.min(...base.map(x=>x.tempoSegundos||0)),Math.max(...base.map(x=>x.tempoSegundos||0))]:[0,0],
      tokensCachePorDebate:media(base,x=>x.tokensCache),cacheAcertou:base.some(x=>x.cacheAcertou===true)?true:base.some(x=>x.cacheAcertou===false)?false:null,
      tokensPorDebate:media(base,x=>x.tokens??x.tokensEstimados),
      tokensFonte:base.some(x=>x.tokensFonte==='api')&&base.every(x=>x.tokensFonte==='api')?'api'
        :base.some(x=>x.tokensFonte==='api'||x.tokensFonte==='mista')?'mista':'estimativa',
      tempoSegundosPorDebate:media(base,x=>x.tempoSegundos),
      porteiroPassa:xs.filter(x=>x.porteiro==='passa').length,
      porteiroTotal:xs.filter(x=>x.porteiro==='passa'||x.porteiro==='reprova').length,
      protocolo:xs[xs.length-1].protocolo||null};
  });
}
export function textoResumoDebate(historico=[]){
  const linhas=resumoPorVersao(historico);
  if(!linhas.length)return '';
  const corpo=linhas.map(l=>`${l.versao}${l.entrada?' entrada '+l.entrada:''} (${l.madames} madame(s) × ${l.rodadas} rodada(s), teto ${l.teto}): ${l.debates} debate(s) (${l.limpos} limpo(s)) · ${l.requisicoesApiPorDebate} requisição(ões) de API/debate${l.geracoesLocaisPorDebate?' + '+l.geracoesLocaisPorDebate+' geração(ões) local(is) sem fichinha':''} (${l.uteisPorDebate} úteis + ${l.desperdicadasPorDebate} desperdiçada(s)/debate, mesmo denominador: cota ${l.desperdicioCotaPorDebate}, erro ${l.desperdicioErroPorDebate}, eco ${l.desperdicioEcoPorDebate}) · variação requisições ${l.variacaoRequisicoes[0]}–${l.variacaoRequisicoes[1]}, tokens ${l.variacaoTokens[0]}–${l.variacaoTokens[1]}, tempo ${l.variacaoTempo[0]}–${l.variacaoTempo[1]}s · ${l.tokensFonte==='api'?'':'~'}${l.tokensPorDebate} tokens (${l.tokensFonte}${l.cacheAcertou===true?', cache '+l.tokensCachePorDebate+' (>0: prefixo acertou)':l.cacheAcertou===false?', cache 0 (prefixo não acertou)':', cache sem prova (provedor não informou uso)'})/debate · ${l.tempoSegundosPorDebate}s/debate · porteiro passa ${l.porteiroPassa}/${l.porteiroTotal} · repetição ${l.repeticoes}/${REPETICOES_MINIMAS}${l.decide?' — decide':' — ainda não decide (ruído entre rodadas)'}${l.protocolo?` · PROTOCOLO ${l.protocolo.preRegistro?'pré-registro':'sem pré-registro'} (limiares repetição ≥${l.protocolo.limiares.repeticoesMinimas}, falhos ≤${l.protocolo.limiares.falhosMaximo}): gerados ${l.protocolo.contadores.gerados} · enviados ${l.protocolo.contadores.enviados} · falhos ${l.protocolo.contadores.falhos} · ${l.protocolo.veredito}`:''}`).join('\n');
  const comp=comparacaoAntesDepois(historico);
  return comp?corpo+'\n'+comp:corpo;
}
// Antes/depois de verdade: mesma entrada e mesma config, versão
// mais antiga × mais nova, só decide com 3+ limpos dos dois lados.
// Sem antes comparável, diz isso — não inventa economia.
export function comparacaoAntesDepois(historico=[]){
  const linhas=resumoPorVersao(historico).filter(l=>l.entrada);
  const grupos={};
  for(const l of linhas){const k=[l.entrada,l.rodadas,l.teto,l.madames,l.planejadas,l.batch?1:0].join('|');(grupos[k] ||= []).push(l);}
  const saidas=[];
  for(const g of Object.values(grupos)){
    if(g.length<2)continue;
    const antes=g[0],depois=g[g.length-1];
    if(antes.limpos<REPETICOES_MINIMAS||depois.limpos<REPETICOES_MINIMAS){
      saidas.push(`antes/depois entrada ${antes.entrada}: sem antes comparável ainda (${antes.versao} ${antes.limpos} limpo(s), ${depois.versao} ${depois.limpos} limpo(s); precisa ${REPETICOES_MINIMAS}+ de cada lado)`);
      continue;
    }
    const delta=(a,b)=>+(b-a).toFixed(2);
    saidas.push(`antes/depois entrada ${antes.entrada}: ${antes.versao} → ${depois.versao} · requisições/debate limpo ${antes.requisicoesLimposPorDebate} → ${depois.requisicoesLimposPorDebate} (${delta(antes.requisicoesLimposPorDebate,depois.requisicoesLimposPorDebate)}) · tokens/debate limpo ${antes.tokensLimposPorDebate} → ${depois.tokensLimposPorDebate} (${delta(antes.tokensLimposPorDebate,depois.tokensLimposPorDebate)}) · tempo/debate limpo ${antes.tempoLimposPorDebate}s → ${depois.tempoLimposPorDebate}s (${delta(antes.tempoLimposPorDebate,depois.tempoLimposPorDebate)}s)`);
  }
  return saidas.join('\n');
}
// Evento agregado fechado: só faixas, nunca número fino nem texto.
export function faixa(n,cortes){for(const [lim,nome] of cortes)if(n<=lim)return nome;return cortes[cortes.length-1][1]+'+';}
export function eventoAgregadoDebate(reg){
  if(!reg)return null;
  return {event:'benchmark-pagina',site:'sala',acao:'debate-benchmark',dia:reg.dia,versao:reg.versao,
    faixaRequisicoes:faixa(reg.chamadasApi??reg.chamadas,[[0,'0'],[1,'1'],[3,'2-3'],[6,'4-6'],[10,'7-10'],[20,'11-20'],[Infinity,'21+']]),
    faixaUteis:faixa(reg.uteis??reg.chamadas,[[0,'0'],[1,'1'],[3,'2-3'],[6,'4-6'],[10,'7-10'],[20,'11-20'],[Infinity,'21+']]),
    faixaDesperdicadas:faixa(reg.desperdicadas||0,[[0,'0'],[1,'1'],[3,'2-3'],[6,'4-6'],[Infinity,'7+']]),
    limpo:!!reg.limpo,porteiro:reg.porteiro||'sem-porteiro',tokensFonte:reg.tokensFonte||'estimativa',
    faixaTokens:faixa(reg.tokens??reg.tokensEstimados,[[1000,'ate-1k'],[5000,'1-5k'],[20000,'5-20k'],[50000,'20-50k'],[Infinity,'50k+']]),
    faixaTempo:reg.tempoSegundos<10?'ate-10s':reg.tempoSegundos<60?'10s-1min':reg.tempoSegundos<300?'1-5min':'5min-mais',
    conclusaoValida:!!reg.conclusaoValida,teveErro:reg.erros>0||!!reg.eco,
    protocoloVeredito:reg.protocolo?.veredito||'sem-protocolo'};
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
