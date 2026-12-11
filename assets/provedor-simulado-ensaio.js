// Provedor simulado de ensaio (madame campo-que-decide 11/12/2026,
// labs137): sem rede, sem chave, zero requisição real. Injeta
// 2xx, 429 de minuto, 429 de cota diária, timeout, erro de rede e
// aba morta entre solicitada e desfecho, rodando a máquina de
// estados REAL (fichinhas intenção→solicitada→desfecho +
// espera-cota) antes de gastar qualquer fichinha no campo.
// Limite honesto: ensaio prova ordem/bloqueio local; NÃO prova
// cota do provedor, painel, Retry-After real, Android, pessoa de
// fora nem qualidade. Confiança do ensaio ≠ campo.
import {registrarChamadaComCap,marcarChamadaSolicitada,
  confirmarChamadaPendente,diaLocal} from './fichinhas.js';
import {decisaoEsperaCota,ateQuandoCotaMorta} from './espera-cota.js';

export const CENARIOS_ENSAIO=Object.freeze(
  ['ok','429-minuto','429-dia','timeout','erro-rede','aba-morta']);
// Cota morta do ensaio fica só no store do ensaio (grupo), com dia:
// nova intenção no mesmo dia é recusada ANTES de registrar —
// retentar cota diária gastaria requisição pra descobrir o óbvio.
export const ENSAIO_COTA_MORTA_KEY='sala-ensaio-cota-morta';

const RESPOSTAS={
  'ok':{status:200,corpo:{choices:[{message:{content:'resposta de ensaio'}}]}},
  '429-minuto':{status:429,corpo:{error:{message:
    '429 quota rate limit. Please retry in 22s'}}},
  '429-dia':{status:429,corpo:{error:{message:
    '429 quota GenerateRequestsPerDayPerProjectPerModel. Please retry in 20h11m3s'}}},
};

// Fetch falso determinístico: consome o roteiro em ordem, conta
// chamadas simuladas, nunca toca rede. 'aba-morta' devolve promessa
// que nunca resolve (o ensaio abandona sem gravar desfecho, igual
// aba morta); 'timeout'/'erro-rede' rejeitam como fetch real.
export function criarProvedorSimulado({roteiro=[]}={}){
  const fila=[...roteiro];
  for(const c of fila)if(!CENARIOS_ENSAIO.includes(c))
    throw new Error('cenário de ensaio desconhecido: '+c);
  let chamadas=0;
  const fetchSimulado=async()=>{
    const cenario=fila.length?fila.shift():'ok';
    chamadas++;
    if(cenario==='aba-morta')return new Promise(()=>{});
    if(cenario==='timeout')throw Object.assign(
      new Error('timeout de ensaio'),{name:'AbortError'});
    if(cenario==='erro-rede')throw new TypeError('erro de rede de ensaio');
    const {status,corpo}=RESPOSTAS[cenario];
    return {ok:status>=200&&status<300,status,
      headers:{get:()=>null},
      json:async()=>corpo,text:async()=>JSON.stringify(corpo)};
  };
  return {fetchSimulado,chamadasSimuladas:()=>chamadas,
    restantes:()=>fila.length};
}

export function classificarDesfechoEnsaio({status=null,erro=null,
    abortadaPelaPessoa=false}={}){
  if(status===429)return '429';
  if(status!=null)return status>=200&&status<300?'ok':'erro';
  if(erro?.name==='AbortError')return abortadaPelaPessoa?'abortada':'timeout';
  return 'erro';
}

function cotaMortaHoje(store,grupo,agora){
  try{const r=JSON.parse(store?.getItem(ENSAIO_COTA_MORTA_KEY)||'null');
    return !!(r&&r.grupo===String(grupo||'')&&r.dia===diaLocal(agora)
      &&+r.ate>agora.getTime());}catch{return false;}
}

// Um passo de ensaio pela máquina real: cota morta recusa antes
// da intenção; senão registra intenção (cap), marca solicitada
// ANTES do fetch simulado, classifica desfecho e fecha pending.
// Aba morta: abandona após solicitada, pending fica pra reconciliar
// na "reabertura" — desfecho 'sem-desfecho', nunca ok fingido.
export async function executarEnsaio({store,grupo='ensaio',roteiro=['ok'],
    agora=new Date(),teto=4,chamadas=1,capDia,capJanela}={}){
  if(cotaMortaHoje(store,grupo,agora))
    return {desfecho:'recusada-cota-morta',decisao:{acao:'cota-morta'},
      chamadasSimuladas:0};
  const prov=criarProvedorSimulado({roteiro});
  const {pendenteId}=registrarChamadaComCap(store,grupo,
    {agora,...(capDia!=null?{capDia}:{}),...(capJanela!=null?{capJanela}:{})});
  marcarChamadaSolicitada(store,pendenteId,{agora}); // grava antes; falhou, fetch não sai
  if(roteiro[0]==='aba-morta'){
    prov.fetchSimulado(); // sai e nunca volta: aba morreu no meio
    return {desfecho:'sem-desfecho',decisao:null,
      chamadasSimuladas:prov.chamadasSimuladas(),pendenteId};
  }
  let status=null,erro=null,mensagem='';
  try{
    const resp=await prov.fetchSimulado();
    status=resp.status;
    const corpo=await resp.json().catch(()=>null);
    mensagem=corpo?.error?.message||'';
  }catch(e){erro=e;mensagem=e?.message||'';}
  const desfecho=classificarDesfechoEnsaio({status,erro});
  const decisao=desfecho==='429'
    ?decisaoEsperaCota({mensagem,chamadas,teto}):null;
  if(decisao?.acao==='cota-morta'){
    try{store.setItem(ENSAIO_COTA_MORTA_KEY,JSON.stringify(
      {grupo:String(grupo||''),dia:diaLocal(agora),
       ate:ateQuandoCotaMorta(decisao.segundos,agora.getTime())}));}catch{}
  }
  confirmarChamadaPendente(store,pendenteId);
  return {desfecho,decisao,chamadasSimuladas:prov.chamadasSimuladas(),pendenteId};
}
