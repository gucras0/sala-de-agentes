// Planner puro da conversa (labs106, laboratório tipo Gym sem Gym):
// decide planejamento sem DOM, storage nem rede. chat.js injeta o
// estado; teste injeta mock. Coordenador aqui NÃO chama API: é regra
// local determinística, zero fichinha. Message pool = histórico
// compartilhado; rodada cega só muda visibilidade, nunca nº chamadas.
import { PADRAO_ECONOMIA, chamadasPlanejadasEconomia, novidadeFala, LIMIAR_NOVIDADE, preflightCapLocal, CAP_DIA_PADRAO, CAP_JANELA_PADRAO } from './fichinhas.js?v=labs136';
import { parseBatch, planejadasBatch, escolherBatch } from './batch-rodada.js?v=labs136';

const clamp=(v,min,max,padrao)=>Math.min(max,Math.max(min,+v||padrao));
// Grupo = bolso: empresa+endpoint custom. Chave nunca entra aqui.
export function grupoMadame(m={}){return String(m.grupo||((m.provider||'?')+'|'+(m.endpoint||'')));}
export function disponivelPlano(m={},agora=Date.now()){
  return !m.bloqueada&&!m.cotaMorta&&!(+m.cooldownAte>agora);
}
export function planejarConversa({logadas=[],rodadas,teto,orcamentoDia=0,orcamentosBolso=null,batch=false,agora=Date.now(),capDia=CAP_DIA_PADRAO,usadasJanela=0,capJanela=CAP_JANELA_PADRAO}={}){
  const r=clamp(rodadas,1,5,PADRAO_ECONOMIA.rodadas);
  const t=clamp(teto,1,20,PADRAO_ECONOMIA.teto);
  const lista=Array.isArray(logadas)?logadas:[];
  let disponiveis=lista.map((m,i)=>disponivelPlano(m,agora)?i:-1).filter(i=>i>=0);
  const fora=lista.map((m,i)=>disponivelPlano(m,agora)?-1:i).filter(i=>i>=0);
  // Preflight hard cap POR BOLSO (labs108): planned daquele bolso
  // maior que o restante conhecido bloqueia só aquele bolso antes
  // de chamar; outro bolso livre segue e planned recalcula sem o
  // bloqueado. Sem contagem conhecida do bolso, não inventa bloqueio
  // (total do aparelho sozinho não diz de quem é a cota).
  const hojeBolso=(grupo)=>{
    if(orcamentosBolso&&Object.prototype.hasOwnProperty.call(orcamentosBolso,grupo))
      return Math.max(0,+orcamentosBolso[grupo]||0);
    const gruposDisp=new Set(disponiveis.map(i=>grupoMadame(lista[i])));
    if(!orcamentosBolso&&gruposDisp.size===1&&(+orcamentoDia||0)>0)return +orcamentoDia;
    return null;
  };
  // Madame local (labs119): geração no aparelho, zero API/fichinha.
  // Conta no teto de gerações da conversa, mas NUNCA no cap de bolso
  // nem no breaker de janela (esses protegem cota de empresa).
  const ehLocal=(idx)=>!!(lista[idx]?.local||lista[idx]?.provider==='local-webllm');
  const distribuir=(disp,usarBatch)=>{
    const porBolso={}; let total=0,totalApi=0,totalLocal=0;
    const contar=(idx)=>{ total++; if(ehLocal(idx))totalLocal++;
      else{ totalApi++; const g=grupoMadame(lista[idx]); porBolso[g]=(porBolso[g]||0)+1; } };
    if(usarBatch){
      for(let rodada=0;rodada<r&&total<t;rodada++){
        const idx=escolherBatch(lista.length,rodada,i=>disp.includes(i));
        if(idx<0)break;
        contar(idx);
      }
    }else{
      outer:for(let rodada=0;rodada<r;rodada++)for(const idx of disp){
        if(total>=t)break outer;
        contar(idx);
      }
    }
    return {porBolso,total,totalApi,totalLocal};
  };
  const bolsosBloqueados=[]; const foraCap=[];
  let usarBatch=!!batch&&disponiveis.length>1;
  let dist=distribuir(disponiveis,usarBatch);
  for(let volta=0;volta<lista.length+1;volta++){
    const bloqueadosAgora=Object.entries(dist.porBolso).filter(([grupo,planejadasBolso])=>{
      const hoje=hojeBolso(grupo);
      return hoje!=null&&planejadasBolso>Math.max(0,capDia-hoje);
    });
    if(!bloqueadosAgora.length)break;
    for(const [grupo,planejadasBolso] of bloqueadosAgora){
      bolsosBloqueados.push({grupo,hoje:hojeBolso(grupo),planejadasBolso,capDia,
        restam:Math.max(0,capDia-hojeBolso(grupo))});
      for(const i of disponiveis)if(grupoMadame(lista[i])===grupo)foraCap.push(i);
    }
    const gruposFora=new Set(bolsosBloqueados.map(b=>b.grupo));
    disponiveis=disponiveis.filter(i=>!gruposFora.has(grupoMadame(lista[i])));
    usarBatch=!!batch&&disponiveis.length>1;
    dist=distribuir(disponiveis,usarBatch);
  }
  const planejadas=dist.total, planejadasApi=dist.totalApi, planejadasLocal=dist.totalLocal;
  const grupos=new Set(disponiveis.map(i=>grupoMadame(lista[i])));
  // Breaker de janela é do aparelho (anti-loop): planned total que
  // não cabe na janela bloqueia a conversa com 0 chamadas.
  const preflightJanela=preflightCapLocal({hoje:0,planejadas:planejadasApi,tetoDia:Number.MAX_SAFE_INTEGER,usadasJanela,capJanela});
  const bloqueioCap=!preflightJanela.ok?'cap-janela'
    :(disponiveis.length===0&&bolsosBloqueados.length?'cap-dia':null);
  const avisosCap80=Object.entries(dist.porBolso).flatMap(([grupo,planejadasBolso])=>{
    const hoje=hojeBolso(grupo);
    return hoje!=null&&hoje+planejadasBolso>=capDia*0.8
      ?[{grupo,hoje,planejadasBolso,capDia,percentual:Math.round((hoje+planejadasBolso)/capDia*100),bloqueia:false}]:[];});
  return {rodadas:r,teto:t,batch:usarBatch,planejadas,planejadasApi,planejadasLocal,disponiveis,avisosCap80,
    fora:[...fora,...foraCap],foraCap,bolsosBloqueados,
    planejadasPorBolso:dist.porBolso,
    grupos:[...grupos],outraEmpresa:grupos.size>1,
    preflight:{ok:!bloqueioCap,motivo:bloqueioCap,restamJanela:preflightJanela.restamJanela},
    bloqueioCap,
    guardaOrcamento:bolsosBloqueados.length||bloqueioCap?'bloquear':null,
    parar:disponiveis.length===0||planejadas===0||!!bloqueioCap};
}
// Outra empresa/custom livre pra assumir sem gastar a lotada.
export function outraEmpresaLivrePlano({logadas=[],atual=-1,rodada=0,rodadas=1,batch=false,agora=Date.now()}={}){
  const lista=logadas||[]; const k=lista[atual]; if(!k)return false;
  return lista.some((o,j)=>j!==atual&&grupoMadame(o)!==grupoMadame(k)
    &&disponivelPlano(o,agora)&&(batch||j>atual||rodada+1<rodadas));
}
// Laboratório mock: responder(madame,poolVisivel,rodada) devolve texto
// ou lança {tipo:'cota'|'erro'}. Sem rede, sem chave, sem DOM.
// Conta requisição tentada, útil, falas úteis e desperdício separado.
export async function simularDebateMock({madames=[],rodadas,teto,batch=false,cega=false,responder}={}){
  const plano=planejarConversa({logadas:madames,rodadas,teto,batch});
  const pool=[]; // message pool compartilhado
  let tentadas=0,uteis=0,falasUteis=0,desperdicioCota=0,desperdicioErro=0,desperdicioFormato=0;
  const nomes=madames.map(m=>m.nick||m.name||m.provider||'madame');
  for(let r=0;r<plano.rodadas&&tentadas<plano.teto;r++){
    const inicioRodada=pool.length;
    let ordem=plano.disponiveis;
    if(plano.batch){const primeira=escolherBatch(madames.length,r,i=>plano.disponiveis.includes(i));
      ordem=primeira<0?[]:[primeira,...plano.disponiveis.filter(i=>i!==primeira)];}
    for(const idx of ordem){
      if(tentadas>=plano.teto)break;
      tentadas++;
      const visivel=cega?pool.slice(0,inicioRodada):pool.slice();
      try{
        const texto=await responder(madames[idx],visivel,r);
        if(!String(texto||'').trim()){desperdicioErro++;if(plano.batch)break;continue;}
        if(plano.batch){
          const vozes=parseBatch(texto,nomes);
          if(!vozes){desperdicioFormato++;pool.push({de:nomes[idx],texto});break;}
          uteis++;falasUteis+=vozes.length;
          for(const v of vozes)pool.push({de:v.nome,texto:v.texto});break;
        }else{uteis++;falasUteis++;pool.push({de:nomes[idx],texto});}
      }catch(e){ if(e?.tipo==='cota')desperdicioCota++; else desperdicioErro++; }
    }
  }
  return {plano,tentadas,uteis,falasUteis,desperdicioCota,desperdicioErro,
    desperdicioFormato,pool,debateUtil:uteis>0,
    tentadasPorDebateUtil:uteis>0?tentadas:null};
}

// Cascata mock (Trust or Escalate, ICLR 2025): economia publicada é
// CUSTO de juiz (78,5%/87,4%), não requisição bruta. Aqui conta por
// bolso: porteiro local de novidade = 0 chamada; barato+escalada
// soma chamadas — total nunca finge ser menor que 1 forte/item.
export function simularCascataMock({itens=[],limiar=LIMIAR_NOVIDADE}={}){
  const lista=Array.isArray(itens)?itens:[];
  let escaladasLocal=0,escaladasModelo=0;
  for(const it of lista){
    const _nov=novidadeFala(it.texto||'',it.anteriores||[]);if(_nov!=null&&_nov<limiar)escaladasLocal++;
    if(it.confiancaBaixa)escaladasModelo++;
  }
  const n=lista.length;
  return {itens:n,
    porteiroLocal:{chamadasPorteiro:0,barato:n,forte:escaladasLocal,total:n+escaladasLocal},
    cascataModelo:{barato:n,forte:escaladasModelo,total:n+escaladasModelo},
    forteSempre:{forte:n,total:n},
    economizaRequisicaoBruta:false,
    nota:'cascata economiza bolso forte/custo, não requisição total'};
}


// Baseline afiada (mock, correção labs116): A NÃO é custo de
// coordenação — mesmo teto produz falas desiguais (única 1 × debate
// 3), então +2 é custo de PRODUZIR falas. Coordenação só no B,
// igualando falas. Debate da Sala é SEQUENCIAL, não partição
// paralela: cada madame recebe contexto inicial inteiro repetido
// (assunto/ficha/mula/ZIP no real) + falas anteriores do pool
// crescente. Única idem com as próprias falas. Token é conta
// separada de requisição: promptChars/tokens estimados (chars/4,
// rotulado estimativa; usage real só no recorder do caminho real).
export async function simularCoordenacaoMock({madames=[],contexto=[],rodadas=1,teto=4,batch=false,
  modelo='mock-mesmo-modelo',systemPrompt='',entrada='',responder}={}){
  const lista=Array.isArray(madames)?madames:[];
  const fatos=Array.isArray(contexto)?contexto:[];
  const controles={mesmoResponder:true,modelo,systemPrompt,entrada,
    ordem:'sequencial-pool-crescente',
    contextoInicial:'inteiro-repetido-em-cada-chamada',
    unicaVisibilidade:'contexto-inicial+falas-anteriores',
    debateVisibilidade:'contexto-inicial+falas-anteriores',
    unicaVariavel:'quem-fala-e-quantas-chamadas',token:'estimativa-chars/4-rotulada',
    cachePrefixo:'limitacao: contexto inicial repetido pode virar cache hit no provedor; mock nao mede cache nem token cobrado',
    qualidade:'fora-do-mock-leitura-humana-separada'};
  if(!lista.length||typeof responder!=='function')
    return {controles,cenarios:null,unica:null,debate:null,custoCoordenacao:null,
      saida:'custo-produzir-falas-e-coordenacao-separados-nao-valor-debate',
      leituraHumana:{separada:true,feita:false},
      nota:'sem madame ou sem responder mock: nada medido'};
  const rodar=async(lado,madamesRun,r,t,batchRun)=>{
    const token={chamadasComPrompt:0,promptChars:0,tokensEstimadosPrompt:0,
      respostaChars:0,tokensEstimadosResposta:0,estimativa:'chars/4',
      poolVisivelPorChamada:[],cachePrefixoMedido:false,
      limitacaoCache:'tokensEstimadosPrompt e bruto estimado; cache de prefixo pode reduzir o cobrado e nao foi medido'};
    const resultado=await simularDebateMock({madames:madamesRun,rodadas:r,teto:t,batch:batchRun,
      responder:async(m,pool,rodada)=>{
        const poolVisivel=[...fatos,...(pool||[]).map(x=>x.texto)];
        const prompt=[systemPrompt,entrada,...poolVisivel].filter(Boolean).join('\n');
        token.chamadasComPrompt++;token.promptChars+=prompt.length;
        token.poolVisivelPorChamada.push(poolVisivel.length);
        const texto=await responder({...m,modelo,systemPrompt,entrada,poolVisivel,
          contextoVisivel:poolVisivel,baseline:lado},poolVisivel,rodada);
        token.respostaChars+=String(texto||'').length;
        return texto;}});
    token.tokensEstimadosPrompt=Math.ceil(token.promptChars/4);
    token.tokensEstimadosResposta=Math.ceil(token.respostaChars/4);
    return {...resultado,token};
  };
  const rodarUnica=(r,t)=>rodar('unica-sequencial',[lista[0]],r,t,false);
  const rodarDebate=(r,t)=>rodar('debate-sequencial',lista,r,t,batch);
  const custo=(unica,debate)=>({
    tentadasExtras:debate.tentadas-unica.tentadas,
    uteisExtras:debate.uteis-unica.uteis,
    falasExtras:debate.falasUteis-unica.falasUteis,
    desperdicioExtra:(debate.desperdicioCota+debate.desperdicioErro+debate.desperdicioFormato)
      -(unica.desperdicioCota+unica.desperdicioErro+unica.desperdicioFormato),
    promptCharsExtras:debate.token.promptChars-unica.token.promptChars,
    tokensEstimadosPromptExtras:debate.token.tokensEstimadosPrompt-unica.token.tokensEstimadosPrompt,
    tentadasPorUtilUnica:unica.uteis>0?unica.tentadas/unica.uteis:null,
    tentadasPorUtilDebate:debate.uteis>0?debate.tentadas/debate.uteis:null,
    razaoTentadas:unica.tentadas>0?debate.tentadas/unica.tentadas:null});
  // Cenário A: custo de produzir falas no mesmo teto. Falas
  // desiguais por desenho — NÃO chamar de custo de coordenação.
  const unicaTeto=await rodarUnica(rodadas,teto);
  const debateTeto=await rodarDebate(rodadas,teto);
  // Cenário B: custo de coordenação igualando falas-alvo.
  const alvoFalas=Math.max(1,Math.min(teto,lista.length*Math.max(1,rodadas)));
  const tetoFalas=Math.max(teto,alvoFalas);
  const unicaFalas=await rodarUnica(alvoFalas,tetoFalas);
  const debateFalas=await rodarDebate(rodadas,tetoFalas);
  const cenarios={
    custoProduzirFalasMesmoTeto:{rotulo:'custo de produzir falas no mesmo teto (falas desiguais)',
      orcamento:{rodadas,teto,batch:!!batch},unica:unicaTeto,debate:debateTeto,
      falasIguais:unicaTeto.falasUteis===debateTeto.falasUteis,
      custoProduzirFalas:custo(unicaTeto,debateTeto)},
    custoCoordenacaoMesmoNumeroFalas:{rotulo:'custo de coordenação igualando falas',
      alvoFalas,orcamento:{rodadasUnica:alvoFalas,rodadasDebate:rodadas,teto:tetoFalas,batch:!!batch},
      unica:unicaFalas,debate:debateFalas,
      falasIguais:unicaFalas.falasUteis===debateFalas.falasUteis,
      custoCoordenacao:custo(unicaFalas,debateFalas)}};
  // Aliases antigos só pra leitura de log velho; rótulo novo manda.
  cenarios.mesmoTetoRequisicoes=cenarios.custoProduzirFalasMesmoTeto;
  cenarios.mesmoNumeroFalas=cenarios.custoCoordenacaoMesmoNumeroFalas;
  return {controles,cenarios,
    orcamento:cenarios.custoCoordenacaoMesmoNumeroFalas.orcamento,
    unica:unicaFalas,debate:debateFalas,
    custoCoordenacao:cenarios.custoCoordenacaoMesmoNumeroFalas.custoCoordenacao,
    saida:'custo-produzir-falas-e-coordenacao-separados-nao-valor-debate',
    leituraHumana:{separada:true,feita:false,
      nota:'qualidade/valor só leitura humana separada, fora do mock'},
    nota:'mock sequencial conta requisição e token estimado (chars/4) separados; cache de prefixo não medido pode reduzir token cobrado; qualidade fora do mock; não decide valor do debate'};
}

// NegotiationGym/IBM governança — SÓ MOCK, não ligado ao real.
// Lições: teto é parada primária; auto-ajuste de prompt local por
// novidade (0 chamada); parse isolado tolerante; canal público só
// resumo local, privado não vaza; contrato orçamento com
// prioridade/confiança; planner classifica uma-resolve×debate por
// regra local; sobra realoca no mesmo bolso sem furar cap;
// confiança de novidade bloqueia terceira chamada. Sem leitura
// humana/medição, nada disto entra na conversa real.
export function autoAjustePromptLocal({promptBase='',falas=[],limiar=LIMIAR_NOVIDADE}={}){
  const lista=(falas||[]).map(String).filter(Boolean);
  const ultima=lista.at(-1)||'';
  const novidade=lista.length>1?novidadeFala(ultima,lista.slice(0,-1)):1;
  const ajustar=lista.length>1&&novidade!=null&&novidade<limiar;
  return {chamadasExtras:0,novidade,ajustou:ajustar,
    prompt:ajustar?String(promptBase)+'\n[auto-ajuste local: traga fato novo, discorde com prova ou diga nada novo; não repita]'
      :String(promptBase),
    paradaPrimaria:'teto'};
}
export function parseVozesToleranteMock(texto,nomes=[]){
  const lista=(nomes||[]).filter(Boolean); const bruto=String(texto||'');
  const re=/^(?:===\s*(.+?)\s*===|\*\*(.+?)\*\*|#{1,3}\s*(.+?)|(.+?):)\s*$/gm;
  const partes=[];let m,ultimo=null;
  while((m=re.exec(bruto))){
    const nome=(m[1]||m[2]||m[3]||m[4]||'').trim();
    const canon=lista.find(n=>n.toLowerCase()===nome.toLowerCase());
    if(!canon)continue;
    if(ultimo)partes.push({nome:ultimo.nome,texto:bruto.slice(ultimo.fim,m.index).trim()});
    ultimo={nome:canon,fim:re.lastIndex};
  }
  if(ultimo)partes.push({nome:ultimo.nome,texto:bruto.slice(ultimo.fim).trim()});
  const validas=partes.filter(p=>p.texto);
  return validas.length>=2?validas:null;
}
export function resumoCanaisLocalMock({publico=[],privado=[]}={}){
  const pub=(publico||[]).map(String).filter(Boolean);
  return {chamadasExtras:0,publicoResumo:pub.join(' '),
    privadoForaDoResumo:true,privadoItens:(privado||[]).length};
}
export function classificarGovernancaMock({entrada='',contexto=[],prioridade='normal',confiancaNovidade=1}={}){
  const texto=String(entrada||'');
  const complexo=texto.length>280||(contexto||[]).length>3||/\b(código|audite|compare|risco|decida)\b/i.test(texto);
  const modo=complexo?'debate':'uma-resolve';
  return {modo,prioridade,confiancaNovidade,
    motivo:complexo?'complexidade local':'regra local: uma madame resolve',
    chamadasExtras:0};
}
export function realocarOrcamentoMock({bolsos={},gasto={},capDia=CAP_DIA_PADRAO}={}){
  const saida={};
  for(const [bolso,planejado] of Object.entries(bolsos||{})){
    const usado=Math.max(0,+gasto?.[bolso]||0);
    const sobra=Math.max(0,Math.min(+planejado||0,capDia-usado));
    saida[bolso]={planejado:+planejado||0,usado,realocavelMesmoBolso:sobra,
      tetoBolso:capDia,furaCap:usado+sobra>capDia};
  }
  return {bolsos:saida,chamadasExtras:0,realocaEntreBolsos:false};
}
export async function simularGovernancaMock({madames=[],contexto=[],entrada='',teto=4,
  prioridade='normal',responder}={}){
  const lista=Array.isArray(madames)?madames:[];
  const classe=classificarGovernancaMock({entrada,contexto,prioridade});
  const alvo=classe.modo==='uma-resolve'?lista.slice(0,1):lista;
  const pool=[];let tentadas=0,uteis=0,bloqueadasConfianca=0;
  const falas=[];
  for(const m of alvo){
    if(tentadas>=teto)break; // teto: parada primária
    if(tentadas>=2&&falas.length>=2){
      const nov=novidadeFala(falas.at(-1),falas.slice(0,-1));
      if(nov!=null&&nov<LIMIAR_NOVIDADE){bloqueadasConfianca++;break;}
    }
    const ajuste=autoAjustePromptLocal({promptBase:entrada,falas});
    tentadas++;
    const texto=await responder({...m,prompt:ajuste.prompt,prioridade,
      contrato:{teto,prioridade,paradaPrimaria:'teto'}},pool,tentadas-1);
    if(String(texto||'').trim()){uteis++;falas.push(String(texto));pool.push({de:m.nick||m.name,texto});}
  }
  return {classe,tentadas,uteis,bloqueadasConfianca,pool,
    contrato:{teto,prioridade,paradaPrimaria:'teto',chamadasExtras:0},
    ligadoReal:false,nota:'mock governança; real só com leitura humana e medição'};
}


// Docs APIs — sub-orçamento/custo por madame, parada por utilidade
// local e cache de prefixo: SÓ MOCK/conta local. Custo só com
// usage real + preço fornecido; sem usage, custo=null e nenhuma
// promessa de cache/economia.
export function subOrcamentoMadamesMock({madames=[],teto=4,gastoPorMadame={}}={}){
  const lista=Array.isArray(madames)?madames:[];
  const base=lista.length?Math.floor(teto/lista.length):0;
  let resto=lista.length?teto-base*lista.length:0;
  return lista.map(m=>{
    const nome=m.nick||m.name||m.provider||'madame';
    const sub=base+(resto-->0?1:0);
    const gasto=Math.max(0,+gastoPorMadame[nome]||0);
    return {nome,subOrcamento:sub,gasto,restam:Math.max(0,sub-gasto),
      bloqueada:gasto>=sub};
  });
}
export function paradaUtilidadeLocalMock({falas=[],limiar=LIMIAR_NOVIDADE}={}){
  const lista=(falas||[]).map(String).filter(Boolean);
  if(lista.length<2)return {parar:false,motivo:'sem-historico',chamadasExtras:0};
  const novidade=novidadeFala(lista.at(-1),lista.slice(0,-1));
  return {parar:novidade!=null&&novidade<limiar,motivo:novidade==null?'nao-mensuravel':novidade<limiar?'utilidade-local-baixa':'novidade-suficiente',
    novidade,chamadasExtras:0};
}
export function custoCachePrefixoMock({usage=null,precoEntradaPorMilhao=null,precoCachePorMilhao=null}={}){
  const cached=usage?.cachedTokens;
  if(!usage||!Number.isFinite(+cached)||precoEntradaPorMilhao==null||precoCachePorMilhao==null)
    return {custo:null,cachedTokens:Number.isFinite(+cached)?+cached:null,
      promessa:null,nota:'sem usage real e preço fornecido: não promete cache/custo'};
  const economia=(+cached/1e6)*(+precoEntradaPorMilhao-+precoCachePorMilhao);
  return {custo:economia,cachedTokens:+cached,promessa:'so-com-usage-real',
    nota:'cache economiza token/preço, não requisição'};
}


// Camadas labs113 — critérios antes, só mock/aviso seguro:
// aviso 80% cap bolso/dia na UI NÃO bloqueia; sub-orçamento
// esgotado pula madame e bolso segue, só normal (não batch);
// utilidade/repetição é heurística local; topologia muda entrada,
// leitura separada e NÃO finge economia de requisição (token é
// outra saída); Retry-After só vale porque callProvider expõe
// header (labs112), senão seria contrato sem prova.
export const CRITERIOS_CAMADAS_LABS113={
  aviso80:{bloqueia:false,saida:'aviso-ui'},
  subOrcamento:{esgotou:'pula-madame',bolsoSegue:true,soNormal:true,batch:false},
  utilidadeRepeticao:{heuristicaLocal:true,chamadasExtras:0},
  topologia:{mudaEntrada:true,leituraSeparada:true,economiaRequisicao:false,saidaTokenSeparada:true},
  retryAfter:{contrato:'callProvider expoe header labs112'},
  benchmarkSaida:{requisicoes:'tentadas/uteis/desperdicio',tokens:'usage real ou estimativa rotulada, separado'}};
export function topologiaEsparsaMock({madames=[],contexto=[],grupoTamanho=2}={}){
  const lista=Array.isArray(madames)?madames:[],fatos=Array.isArray(contexto)?contexto:[];
  const grupos=[];
  for(let i=0;i<lista.length;i+=Math.max(1,grupoTamanho))grupos.push(lista.slice(i,i+Math.max(1,grupoTamanho)));
  const porMadame=lista.map((m,idx)=>{
    const visivel=fatos.filter((_,i)=>i%lista.length===idx);
    return {nome:m.nick||m.name||m.provider,grupo:Math.floor(idx/Math.max(1,grupoTamanho)),
      contextoVisivel:visivel,tokensEntradaEstimados:Math.ceil(visivel.join(' ').length/4)};});
  return {grupos:grupos.map(g=>g.map(m=>m.nick||m.name||m.provider)),porMadame,
    requisicoesPlanejadas:lista.length,economiaRequisicao:false,
    tokensEntradaEstimados:porMadame.reduce((a,x)=>a+x.tokensEntradaEstimados,0),
    leituraSeparada:true};
}
export function repeticaoIntencaoLocalMock({falas=[]}={}){
  const lista=(falas||[]).map(String).filter(Boolean);
  if(lista.length<2)return {parar:false,motivo:'sem-historico',chamadasExtras:0};
  const intencao=t=>new Set(t.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu)||[]);
  const a=intencao(lista.at(-2)),b=intencao(lista.at(-1));
  const comuns=[...b].filter(x=>a.has(x)).length;
  const jaccard=b.size?comuns/new Set([...a,...b]).size:0;
  const util=paradaUtilidadeLocalMock({falas:lista});
  return {parar:util.parar||jaccard>=0.8,jaccard,utilidade:util,
    motivo:jaccard>=0.8?'repeticao-intencao-local':util.motivo,chamadasExtras:0};
}
export async function simularCamadasMock({madames=[],contexto=[],teto=4,batch=false,
  tetoLatenciaMs=30000,gastoPorMadame={},responder}={}){
  const lista=Array.isArray(madames)?madames:[];
  const sub=subOrcamentoMadamesMock({madames:lista,teto,gastoPorMadame});
  const topo=topologiaEsparsaMock({madames:lista,contexto});
  let tentadas=0,uteis=0,puladasSub=0,desperdicioLatencia=0;const falas=[];
  for(let i=0;i<lista.length;i++){
    if(tentadas>=teto)break;
    if(!batch&&sub[i]?.bloqueada){puladasSub++;continue;}
    if(repeticaoIntencaoLocalMock({falas}).parar)break;
    tentadas++;
    const r=await responder({...lista[i],contextoVisivel:topo.porMadame[i].contextoVisivel},falas,i);
    const texto=typeof r==='string'?r:r?.texto||'';
    const latencia=typeof r==='object'?+r.latenciaMs||0:0;
    if(latencia>tetoLatenciaMs){desperdicioLatencia++;continue;}
    if(String(texto).trim()){uteis++;falas.push(String(texto));}
    if(batch)break;
  }
  return {criterios:CRITERIOS_CAMADAS_LABS113,subOrcamento:sub,topologia:topo,
    benchmark:{requisicoes:{tentadas,uteis,puladasSub,desperdicioLatencia},
      tokens:{entradaEstimados:topo.tokensEntradaEstimados,fonte:'estimativa-local-separada'}},
    ligadoReal:false};
}
