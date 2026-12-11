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
// Palavras relevantes Unicode (labs124): antes [^a-z0-9] apagava
// russo/chinês/hebraico inteiros — novidade 0 sempre nessas
// línguas (parada por "nada muda" em 2 falas, eco invisível).
// Normaliza caixa e marcas vocálicas (acento latino/cirílico,
// niqqud hebraico, harakat árabe), guarda letras/números de
// qualquer escrita. Chinês/japonês/tailandês não separam por
// espaço: a régua usa bigramas de caracteres do trecho CJK.
// Palavra alfabética relevante: 3+ letras (hebraico/russo têm
// palavra curta que importa). Régua descritiva, não prova.
export function normalizarTexto(s){
  return String(s||'').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f\u05b0-\u05c7\u064b-\u065f\u0670]/g,'')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
}
const CJK=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;
export function palavrasRelevantes(t){
  const out=new Set();
  for(const tok of normalizarTexto(t).split(' ')){
    if(!tok)continue;
    let run='',runCJK=null;
    const fecha=()=>{
      if(!run)return;
      const chars=[...run];
      if(runCJK){
        if(chars.length===1)out.add(run);
        else for(let i=0;i+1<chars.length;i++)out.add(chars[i]+chars[i+1]);
      }else if(chars.length>=3)out.add(run);
      run='';runCJK=null;
    };
    for(const ch of tok){
      const c=CJK.test(ch);
      if(runCJK===null||c===runCJK){run+=ch;runCJK=c;}
      else{fecha();run=ch;runCJK=c;}
    }
    fecha();
  }
  return out;
}
// labs127 D3: negação/afirmação curta inverte sentido e não some
// pela régua de 3 letras (не/לא executado: novidade 0 com sentido
// invertido). Lista curta e explícita, formas já normalizadas.
const CURTAS_QUE_IMPORTAM=new Set(['не','да','לא','כן','את','no','si','ja','nao']);
const _palavrasBase=palavrasRelevantes;
export function palavrasComCurtas(t){const out=_palavrasBase(t);
  for(const tok of normalizarTexto(t).split(' '))if(CURTAS_QUE_IMPORTAM.has(tok))out.add(tok);
  return out;}
const palavras=palavrasComCurtas;
// Novidade de uma fala: fração das palavras dela que ainda não
// apareceram nas falas anteriores. Fala curta nova (russo/chinês
// com 3 tokens) conta: limiar antigo de 6 zerava e parava debate.
export function novidadeFala(texto='',anteriores=[]){
  const w=palavras(texto);
  // labs127 D3: sem palavra relevante = não-mensurável (null),
  // nunca 0 — 0 fingia "nada novo" e parava fala curta que avança.
  if(w.size===0)return null;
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
  // null = não-mensurável: não conta como sem-novidade nem reseta.
  const med=(historicoNovidade||[]).filter(v=>Number.isFinite(v));
  const semNovidade=dizNadaNovo(texto)||(med.length&&med[med.length-1]<LIMIAR_NOVIDADE);
  if(!semNovidade)return {parar:false,seguidas:0};
  let seguidas=1;
  for(let i=med.length-2;i>=0;i--){
    if(med[i]<LIMIAR_NOVIDADE)seguidas++;else break;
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
// Mensagens de limite em linguagem de pessoa (labs116, DeepSeek):
// ninguém pensa em "bolso/cap/planned". O número é contagem local
// deste aparelho e limite de segurança da Sala — nunca cota que o
// provedor informou. Fragmentos estáveis traduzem nas 37 línguas.
const n0=v=>Math.max(0,Math.round(+v||0));
export function textoSuaChaveHoje({rotulo='Sua chave',empresa='',hoje=0,capDia=CAP_DIA_PADRAO}={}){
  return rotulo+' já usou '+n0(hoje)+' de '+n0(capDia)+' chamadas hoje (dia local) neste aparelho'+(empresa&&rotulo==='Sua chave'?' ('+empresa+')':'')+'.';
}
export function textoChaveForaConversa({rotulo,empresa='',hoje=0,planejadas=0,capDia=CAP_DIA_PADRAO,nomes='',outraLivre=true}={}){
  return '⛔ '+textoSuaChaveHoje({rotulo,empresa,hoje,capDia})+' Esta conversa faria mais '+n0(planejadas)+' com ela, então '+(nomes||empresa||'ela')+' ficou fora sem gastar chamada.'+(outraLivre?' Outra chave livre continua.':'')+' É o limite de segurança da Sala neste aparelho, não uma cota informada pelo provedor.';
}
export function textoAvisoChave80({rotulo,empresa='',hoje=0,planejadas=0,capDia=CAP_DIA_PADRAO,percentual=null}={}){
  const total=n0(hoje)+n0(planejadas),pct=percentual==null?(capDia?Math.round(total/capDia*100):0):n0(percentual);
  return '⚠️ '+textoSuaChaveHoje({rotulo,empresa,hoje,capDia})+' Com esta conversa iria a '+total+' de '+n0(capDia)+' ('+pct+'%). É só um aviso e não bloqueia.';
}
export function textoSemChaveLivreHoje(detalhes=[]){
  return detalhes.join(' ')+' Nenhuma chamada saiu. Volte amanhã, reduza rodadas/madames ou use outra chave.';
}
export function textoPausaUltimaHora({usadas=0,planejadas=0,capJanela=CAP_JANELA_PADRAO}={}){
  return '⛔ Pausa de segurança da Sala: já foram '+n0(usadas)+' de '+n0(capJanela)+' chamadas na última hora neste aparelho, e esta conversa faria até '+n0(planejadas)+'. Nenhuma chamada saiu. Espere um pouco ou reduza rodadas/madames.';
}
export function textoPausaMeioConversa({rotulo,empresa='',hoje=0,capDia=CAP_DIA_PADRAO}={}){
  return '⛔ Pausa de segurança da Sala no meio da conversa: nenhuma chamada nova saiu. '+textoSuaChaveHoje({rotulo,empresa,hoje,capDia});
}
// Breaker local clean-room (ideia de janela do Parley, código nosso,
// labs107): cap duro ANTES de chamar — conversa que não cabe no cap
// do dia ou da janela não sai com chamada parcial nem extra.
// Cap do dia é total deste aparelho (todas as empresas somadas):
// endurecido de propósito, sem confirmar-e-seguir. Janela padrão
// 20 chamadas/hora neste aparelho; mock pode apertar (ex. 6/h).
export const CAP_DIA_PADRAO=500;
export const CAP_JANELA_PADRAO=20;
export const JANELA_CAP_MS=60*60*1000;
export const JANELA_KEY='sala-janela-chamadas';
export function preflightCapLocal({hoje=0,planejadas=0,tetoDia=CAP_DIA_PADRAO,usadasJanela=0,capJanela=CAP_JANELA_PADRAO}={}){
  const h=Math.max(0,+hoje||0),p=Math.max(0,+planejadas||0);
  const td=Math.max(0,+tetoDia||0),uj=Math.max(0,+usadasJanela||0);
  // labs127: capJanela null NÃO desliga o teto em silêncio — cai
  // no padrão. "Sem teto de janela" não é opção escondida: quem
  // quer janela maior passa número maior, explícito.
  const cj=capJanela==null?CAP_JANELA_PADRAO:Math.max(0,+capJanela||0);
  const restamDia=Math.max(0,td-h),restamJanela=Math.max(0,cj-uj);
  if(p>restamDia)return {ok:false,motivo:'cap-dia',restamDia,restamJanela};
  if(p>restamJanela)return {ok:false,motivo:'cap-janela',restamDia,restamJanela};
  return {ok:true,motivo:null,restamDia,restamJanela};
}
// Janela: só timestamps da última hora neste aparelho, sem chave,
// conteúdo ou empresa. Velho sai na leitura e no registro.
export function lerJanelaChamadas(store,agora=Date.now()){
  try{
    const r=JSON.parse(store?.getItem(JANELA_KEY)||'[]');
    if(Array.isArray(r))return r.filter(t=>Number.isFinite(+t)&&agora-+t<JANELA_CAP_MS).length;
  }catch{}
  return 0;
}
export function registrarChamadaJanela(store,agora=Date.now(),limite=200){
  let lista=[];
  try{const r=JSON.parse(store?.getItem(JANELA_KEY)||'[]');if(Array.isArray(r))lista=r.filter(t=>Number.isFinite(+t)&&agora-+t<JANELA_CAP_MS);}catch{}
  lista.push(agora);
  // labs127 D4: limite derivado do cap explícito — slice(-200) fixo
  // tornava capJanela>200 inócuo (nunca bloqueava).
  try{store?.setItem(JANELA_KEY,JSON.stringify(lista.slice(-Math.max(200,+limite||0))));}catch{}
  return lista.length;
}
// Orçamento por bolso (labs108, correção DeepSeek): cota é por
// projeto/empresa/chave — outro bolso (outra empresa/custom) não
// bloqueia junto. Guarda só o grupo (empresa+endpoint+impressão
// da chave, nunca a chave) e a contagem do dia neste aparelho.
export const ORCAMENTO_BOLSOS_KEY='sala-orcamento-bolsos';
export function lerOrcamentosBolsos(store,agora=new Date()){
  try{
    const r=JSON.parse(store?.getItem(ORCAMENTO_BOLSOS_KEY)||'null');
    if(r&&r.dia===diaLocal(agora)&&r.bolsos&&typeof r.bolsos==='object')return {...r.bolsos};
  }catch{}
  return {};
}
export function lerOrcamentoBolso(store,grupo,agora=new Date()){
  const n=+lerOrcamentosBolsos(store,agora)[String(grupo||'')];
  return Number.isFinite(n)?Math.max(0,n):0;
}
export function registrarChamadaBolso(store,grupo,agora=new Date()){
  const bolsos=lerOrcamentosBolsos(store,agora);
  const g=String(grupo||''); bolsos[g]=(+bolsos[g]||0)+1;
  try{store?.setItem(ORCAMENTO_BOLSOS_KEY,JSON.stringify({dia:diaLocal(agora),bolsos}));}catch{}
  return bolsos[g];
}
// Perplexity #3 (labs130): pending SEPARADO do teto. Intent conta
// no teto já no registro (conservador, sem reembolso); pending é a
// lista do que saiu e ainda não teve outcome — aba morta no meio
// deixa pending visível, não some nem vira "confirmado" fingido.
export const PENDENTES_KEY='sala-chamadas-pendentes';
export function lerChamadasPendentes(store){
  try{const r=JSON.parse(store?.getItem(PENDENTES_KEY)||'[]');
    if(Array.isArray(r))return r.filter(x=>x&&x.id);}catch{}
  return [];
}
// Parte4 (labs133): estado explícito enviada→sem-desfecho; pending
// nunca subtrai contador nem some com o tempo (sem prazo/reembolso),
// lista sem corte silencioso. Hayaku (labs132): órfão de aba
// morta — reconcilia UMA vez (marca reconciliadoEm), continua
// visível como gasto presumido/desfecho desconhecido, sem reembolso
// e sem contar de novo a cada reabertura. Não apaga: teto já contou.
export function reconciliarChamadasPendentes(store,{agora=Date.now()}={}){
  const lista=lerChamadasPendentes(store);
  let orfaosNovos=0;
  const nova=lista.map(x=>x.reconciliadoEm?{...x,estado:'sem-desfecho'}:(orfaosNovos++,{...x,estado:'sem-desfecho',reconciliadoEm:agora}));
  if(orfaosNovos){try{store?.setItem(PENDENTES_KEY,JSON.stringify(nova));}catch{return{pendentes:lista,orfaosNovos:0,orfaos:lista.filter(x=>x.reconciliadoEm).length,salvou:false};}}
  const pendentes=lerChamadasPendentes(store);
  return {pendentes,orfaosNovos,orfaos:pendentes.filter(x=>x.reconciliadoEm).length,salvou:true};
}
export function confirmarChamadaPendente(store,id){
  const lista=lerChamadasPendentes(store);
  const nova=lista.filter(x=>x.id!==id);
  if(nova.length===lista.length)return false;
  try{store?.setItem(PENDENTES_KEY,JSON.stringify(nova));}catch{return false;}
  return lerChamadasPendentes(store).length===nova.length;
}
// Aula JS 11/12/2026 (D4/D10): registro ÚNICO com cap que LANÇA.
// Antes, conversa registrava dia+bolso+janela sem checar no disparo
// (preflight era separado) e benchmark/sumarizadora/teste/interface
// registravam só o dia — furavam cap por empresa e janela. Agora
// todo caminho passa por aqui: estourou bolso do dia ou janela da
// hora, lança ANTES de registrar e o fetch não sai (callProvider
// chama onChamada antes do fetch). Não estourou: registra os três.
export function registrarChamadaComCap(store,grupo,{capDia=CAP_DIA_PADRAO,capJanela=CAP_JANELA_PADRAO,agora=new Date()}={}){
  const pre=preflightCapLocal({hoje:lerOrcamentoBolso(store,grupo,agora),planejadas:1,
    tetoDia:capDia,usadasJanela:lerJanelaChamadas(store,agora.getTime()),capJanela});
  if(!pre.ok)throw Object.assign(new Error(pre.motivo==='cap-janela'
    ?'pausa de segurança: teto de chamadas na última hora neste aparelho — nenhuma chamada saiu'
    :'pausa de segurança: teto do dia desta chave/empresa neste aparelho — nenhuma chamada saiu'),
    {name:'CapLocalError',code:'CAP_LOCAL',motivo:pre.motivo});
  const antesDia=lerOrcamentoDia(store,agora);
  const antesBolso=lerOrcamentoBolso(store,grupo,agora);
  const antesJanela=lerJanelaChamadas(store,agora.getTime());
  const naoSalvou=()=>Object.assign(new Error('storage não salvou o contador (cheio/modo privado) — cap não garantido; nenhuma chamada saiu'),
    {name:'StorageNaoSalvouError',code:'STORAGE_NAO_SALVOU'});
  // labs124: os TRÊS contadores conferidos (antes só o bolso —
  // dia/janela falhando furava cap silencioso). Sonda de escrita
  // nas três chaves antes de incrementar qualquer uma: storage
  // cheio lança sem deixar contador pela metade.
  try{
    for(const [chave,padrao] of [[ORCAMENTO_DIA_KEY,JSON.stringify({dia:diaLocal(agora),chamadas:antesDia})],
        [ORCAMENTO_BOLSOS_KEY,JSON.stringify({dia:diaLocal(agora),bolsos:lerOrcamentosBolsos(store,agora)})],
        [JANELA_KEY,'[]'],
        [PENDENTES_KEY,'[]']])
      store.setItem(chave,store.getItem(chave)??padrao);
  }catch{throw naoSalvou();}
  const pendenteId=(globalThis.crypto?.randomUUID?.()||(agora.getTime()+'-'+Math.random().toString(36).slice(2)));
  registrarChamadaDia(store,agora);
  const bolso=registrarChamadaBolso(store,grupo,agora);
  const cjEf=capJanela==null?CAP_JANELA_PADRAO:Math.max(0,+capJanela||0);
  const janela=registrarChamadaJanela(store,agora.getTime(),cjEf);
  // Q1/Q2: setItem engolido (storage cheio/modo privado) fazia o
  // contador mentir "salvou" e o cap furava silencioso no próximo
  // call. Verifica a escrita dos três: não salvou, lança e a
  // chamada não sai. Janela truncada em 200 (slice) não cresce
  // no número — aí vale o timestamp gravado ser o de agora.
  try{store.setItem(PENDENTES_KEY,JSON.stringify(
    [...lerChamadasPendentes(store),{id:pendenteId,grupo:String(grupo||''),em:agora.getTime(),estado:'enviada'}]));}catch{}
  let janelaGravada=false;
  try{const r=JSON.parse(store?.getItem(JANELA_KEY)||'[]');
    janelaGravada=Array.isArray(r)&&r.includes(agora.getTime());}catch{}
  if(lerOrcamentoDia(store,agora)<=antesDia
      ||lerOrcamentoBolso(store,grupo,agora)<=antesBolso
      ||!(lerJanelaChamadas(store,agora.getTime())>antesJanela||(antesJanela>=Math.max(200,cjEf)&&janelaGravada))
      ||!lerChamadasPendentes(store).some(x=>x.id===pendenteId)){
    confirmarChamadaPendente(store,pendenteId); // não saiu: sem pending órfão
    throw naoSalvou();}
  // labs127 D1 pós-checagem (melhor esforço SEM locks; garantia
  // exata é o wrapper serializado): corrida entre abas pode passar
  // duas no cap-1; quem vê contador ACIMA do teto lança e não
  // busca. Conservador: tentativa fica contada, nunca libera
  // acima do teto neste caminho. Dia total não entra: é soma de
  // bolsos legítimos, teto é por bolso+janela.
  if(lerOrcamentoBolso(store,grupo,agora)>Math.max(0,+capDia||0)
      ||lerJanelaChamadas(store,agora.getTime())>cjEf){
    confirmarChamadaPendente(store,pendenteId); // não saiu: sem pending órfão
    throw Object.assign(new Error('pausa de segurança: corrida entre abas detectada após registro — nenhuma chamada saiu'),
      {name:'CapLocalError',code:'CAP_LOCAL',motivo:'cap-corrida'});}
  return {bolso,janela,pendenteId};
}

// DeepSeek: duas abas lendo/escrevendo o contador ao mesmo tempo
// furavam o cap (read-modify-write sem trava). Web Lock serializa
// preflight+escrita+conferência entre abas da mesma origem; sem
// navigator.locks, degrada pro registro direto (melhor esforço dito).
export async function registrarChamadaComCapSerializado(store,grupo,{locks=null,...opts}={}){
  const L=locks??globalThis.navigator?.locks;
  if(!L?.request)return registrarChamadaComCap(store,grupo,opts);
  let entrou=false;
  try{return await L.request('sala-cap-registro',async()=>{entrou=true;return registrarChamadaComCap(store,grupo,opts);});}
  catch(e){if(entrou)throw e;return registrarChamadaComCap(store,grupo,opts);}
}
