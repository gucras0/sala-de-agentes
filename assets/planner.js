// Planner puro da conversa (labs106, laboratório tipo Gym sem Gym):
// decide planejamento sem DOM, storage nem rede. chat.js injeta o
// estado; teste injeta mock. Coordenador aqui NÃO chama API: é regra
// local determinística, zero fichinha. Message pool = histórico
// compartilhado; rodada cega só muda visibilidade, nunca nº chamadas.
import { PADRAO_ECONOMIA, chamadasPlanejadasEconomia, novidadeFala, LIMIAR_NOVIDADE, preflightCapLocal, CAP_DIA_PADRAO, CAP_JANELA_PADRAO } from './fichinhas.js?v=labs107';
import { parseBatch, planejadasBatch, escolherBatch } from './batch-rodada.js?v=labs107';

const clamp=(v,min,max,padrao)=>Math.min(max,Math.max(min,+v||padrao));
// Grupo = bolso: empresa+endpoint custom. Chave nunca entra aqui.
export function grupoMadame(m={}){return String(m.grupo||((m.provider||'?')+'|'+(m.endpoint||'')));}
export function disponivelPlano(m={},agora=Date.now()){
  return !m.bloqueada&&!m.cotaMorta&&!(+m.cooldownAte>agora);
}
export function planejarConversa({logadas=[],rodadas,teto,orcamentoDia=0,batch=false,agora=Date.now(),capDia=CAP_DIA_PADRAO,usadasJanela=0,capJanela=CAP_JANELA_PADRAO}={}){
  const r=clamp(rodadas,1,5,PADRAO_ECONOMIA.rodadas);
  const t=clamp(teto,1,20,PADRAO_ECONOMIA.teto);
  const lista=Array.isArray(logadas)?logadas:[];
  const disponiveis=lista.map((m,i)=>disponivelPlano(m,agora)?i:-1).filter(i=>i>=0);
  const fora=lista.map((m,i)=>disponivelPlano(m,agora)?-1:i).filter(i=>i>=0);
  const usarBatch=!!batch&&disponiveis.length>1;
  const planejadas=usarBatch?planejadasBatch(r,t)
    :chamadasPlanejadasEconomia({logadas:disponiveis.length,rodadas:r,teto:t});
  const grupos=new Set(disponiveis.map(i=>grupoMadame(lista[i])));
  // Preflight hard cap: planejadas que não cabem no dia/janela
  // bloqueiam a conversa inteira com 0 chamadas (sem parcial).
  const preflight=preflightCapLocal({hoje:orcamentoDia,planejadas,tetoDia:capDia,usadasJanela,capJanela});
  return {rodadas:r,teto:t,batch:usarBatch,planejadas,disponiveis,fora,
    grupos:[...grupos],outraEmpresa:grupos.size>1,preflight,
    bloqueioCap:preflight.ok?null:preflight.motivo,
    guardaOrcamento:preflight.ok?null:'bloquear',
    parar:disponiveis.length===0||planejadas===0||!preflight.ok};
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
    if(novidadeFala(it.texto||'',it.anteriores||[])<limiar)escaladasLocal++;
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
