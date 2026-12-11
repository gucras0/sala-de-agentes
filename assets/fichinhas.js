// Economia de fichinhas (revisão teórica 11/12/2026): a cota que
// acabou é de REQUISIÇÕES por dia (500/dia no Gemini de campo), não
// de tokens. Fato: só menos chamadas garante economia nessa cota.
// Cache/corte de ZIP/mula mexem em tokens — hipótese até medir no
// aparelho (doc de cache não promete reduzir contagem de pedidos).
// Aqui: padrão menor, parada quando nada muda e orçamento do dia
// contado neste aparelho. Nada disto inventa cota de provedor.
export const PADRAO_ECONOMIA={rodadas:1,teto:4};
// Rodada 1: cada madame logada fala uma vez, disparada pela
// anterior — debate de verdade com metade das chamadas do padrão
// antigo (2 rodadas × 3 madames = 6; agora 3, teto 4 de folga pra
// retomada de cota). Quem quer mais sobe rodadas/teto na tela.
export function chamadasPlanejadasEconomia({logadas=0,rodadas=PADRAO_ECONOMIA.rodadas,teto=PADRAO_ECONOMIA.teto}={}){
  const n=Math.max(0,+logadas||0);
  const r=Math.min(5,Math.max(1,+rodadas||1));
  const t=Math.min(20,Math.max(1,+teto||PADRAO_ECONOMIA.teto));
  return Math.min(t,r*n);
}
const palavras=t=>new Set(String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').split(' ').filter(w=>w.length>3));
// Novidade de uma fala: fração das palavras dela que ainda não
// apareceram nas falas anteriores. Fala curta/sem palavra = 0.
export function novidadeFala(texto='',anteriores=[]){
  const w=palavras(texto);
  if(w.size<6)return 0;
  const vistas=new Set();
  for(const a of anteriores||[])for(const x of palavras(a))vistas.add(x);
  let novas=0; for(const x of w)if(!vistas.has(x))novas++;
  return novas/w.size;
}
export function dizNadaNovo(texto=''){
  return /\b(nada novo|sem novidade|nada a acrescentar|nada mais a dizer|sem contribui)/i.test(String(texto||''));
}
// Parada quando nada muda (critério da revisão teórica, declarado
// antes): duas falas seguidas sem novidade que importe — novidade
// abaixo de 15% ou a própria madame dizendo "nada novo" — param a
// conversa e economizam o resto do teto. Uma só não para: pode ser
// uma madame fraca, a próxima ainda pode trazer algo.
export const LIMIAR_NOVIDADE=0.15;
export function decisaoNadaMuda({historicoNovidade=[],texto=''}={}){
  const semNovidade=dizNadaNovo(texto)||(historicoNovidade.length&&historicoNovidade[historicoNovidade.length-1]<LIMIAR_NOVIDADE);
  if(!semNovidade)return {parar:false,seguidas:0};
  let seguidas=1;
  for(let i=historicoNovidade.length-2;i>=0;i--){
    if(historicoNovidade[i]<LIMIAR_NOVIDADE)seguidas++;else break;
  }
  return {parar:seguidas>=2,seguidas};
}
// Orçamento do dia neste aparelho: conta chamadas feitas hoje
// (data local), sem chave nem conteúdo. Não é a cota do provedor —
// é o contador da pessoa pra ela mesma decidir quantos debates
// cabem no dia. Vira o dia, zera.
export const ORCAMENTO_DIA_KEY='sala-orcamento-dia';
export function diaLocal(agora=new Date()){
  const p2=n=>String(n).padStart(2,'0');
  return agora.getFullYear()+'-'+p2(agora.getMonth()+1)+'-'+p2(agora.getDate());
}
export function lerOrcamentoDia(store,agora=new Date()){
  try{
    const r=JSON.parse(store?.getItem(ORCAMENTO_DIA_KEY)||'null');
    if(r&&r.dia===diaLocal(agora)&&Number.isFinite(+r.chamadas))return Math.max(0,+r.chamadas);
  }catch{}
  return 0;
}
export function registrarChamadaDia(store,agora=new Date()){
  const n=lerOrcamentoDia(store,agora)+1;
  try{store?.setItem(ORCAMENTO_DIA_KEY,JSON.stringify({dia:diaLocal(agora),chamadas:n}));}catch{}
  return n;
}
export function textoOrcamentoDia({hoje=0,planejadas=0}={}){
  const h=Math.max(0,+hoje||0),p=Math.max(0,+planejadas||0);
  return '🪙 Orçamento do dia neste aparelho: '+h+' chamada(s) hoje'+(p?' · esta conversa vai fazer até '+p+' (total até '+(h+p)+')':'');
}
