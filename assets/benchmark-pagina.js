// Benchmark agregado da página (Gustavo 02:27: manter informações
// agregadas pra melhorar o site e ter mais views, sem vigiar ninguém).
// OPT-IN claro, desligado por padrão: nada sai sem a pessoa ligar.
// Só contadores fechados: ação conhecida, faixa de tempo, versão.
// NUNCA nome, chave, conversa, assunto, IP, fingerprint, user-agent,
// mensagem de erro ou texto digitado. DNT/GPC mandam: nem opt-in liga.
// Ticket continua só no clique da pessoa — benchmark não abre ticket.
// Plugin de diagnóstico (03:30): o recorte fechado dele (etapa, erro,
// faixas de tela/memória) pode acompanhar o
// evento agregado — só com opt-in ligado, só enums/faixas validados
// pela whitelist. Honesto: o Worker atual ainda descarta campo novo
// na saneação dele; contador dessas faixas só existe depois que o
// esquema do Worker aceitar, em rodada própria pós-teste chave falsa.
import { coletarDiagnostico, diagParaBenchmark, validarDiagBenchmark, obterHeatmap } from './diagnostico.js?v=labs141';
export const BENCH_OPTIN_KEY = 'sala-benchmark-optin';
export const BENCH_ACOES = ['abriu-pagina','clicou-abrir-sala','clicou-copiar-log','clicou-ticket','clicou-demo','clicou-benchmark','clicou-tutorial','travou-erro','travou-longo','tempo-sessao'];
export const BENCH_TEMPOS = ['ate-10s','10s-1min','1-5min','5min-mais'];
// Envelope versionado do agregado: sem as três versões certas o
// evento é recusado aqui e no Worker (nada de misturar rodadas).
export const BENCH_PROTOCOL_ID='campo-v1';
export const BENCH_SCHEMA_VERSION=1;
export const BENCH_CONSENT_VERSION=1;
const API = 'https://tradutor-livros-rpg-api.guca0.workers.dev';
const CLICK_IDS = {
  'abrir-sala':'clicou-abrir-sala','copy-log':'clicou-copiar-log','copy-log-fixo':'clicou-copiar-log',
  'ticket':'clicou-ticket','ticket-topo':'clicou-ticket','demo-play':'clicou-demo','pausar-demo':'clicou-demo',
  'bench-run':'clicou-benchmark','tutorial-rapido':'clicou-tutorial'
};
export function faixaTempo(ms){
  if(!Number.isFinite(ms)||ms<0)return null;
  if(ms<10000)return 'ate-10s'; if(ms<60000)return '10s-1min';
  if(ms<300000)return '1-5min'; return '5min-mais';
}
export function benchEvent(acao,{versao='',tempoMs=null,dia=new Date().toISOString().slice(0,10),diag=null,protocol_id=BENCH_PROTOCOL_ID,schema_version=BENCH_SCHEMA_VERSION,consent_version=BENCH_CONSENT_VERSION}={}){
  if(!BENCH_ACOES.includes(acao))return null;
  if(protocol_id!==BENCH_PROTOCOL_ID||schema_version!==BENCH_SCHEMA_VERSION||consent_version!==BENCH_CONSENT_VERSION)return null;
  const ev={event:'benchmark-pagina',site:'sala',protocol_id,schema_version,consent_version,acao,dia};
  if(/^labs\d+$/.test(versao))ev.versao=versao;
  const faixa=faixaTempo(tempoMs); if(faixa)ev.faixaTempo=faixa;
  const recorte=diag?validarDiagBenchmark(diagParaBenchmark(diag)):null;
  if(recorte)ev.diag=recorte;
  return ev;
}
export function privacidadeBloqueia(nav=globalThis.navigator){
  return nav?.doNotTrack==='1'||nav?.doNotTrack==='yes'||nav?.globalPrivacyControl===true;
}
// Contador local gerados/enviados/falhos: falha de envio NUNCA some
// em catch silencioso — conta falhos e a tela mostra (status).
export function criarContadoresBenchmark(){return {gerados:0,enviados:0,falhos:0};}
export async function enviarEventosBenchmark(events,{fetchImpl=globalThis.fetch,contadores=criarContadoresBenchmark(),url=API+'/v1/stats/event'}={}){
  if(!events?.length)return contadores;
  try{
    const r=await fetchImpl(url,{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({events})});
    if(r?.ok)contadores.enviados+=events.length; else contadores.falhos+=events.length;
  }catch{contadores.falhos+=events.length;}
  return contadores;
}
export function initBenchmarkPagina({versao='',fetchImpl=globalThis.fetch}={}){
  const box=document.querySelector('#bench-pagina-optin');
  const status=document.querySelector('#bench-pagina-status');
  const dash=document.querySelector('#bench-pagina-dashboard');
  if(!box)return null;
  const bloqueado=privacidadeBloqueia();
  let ligado=false;
  try{ligado=!bloqueado&&localStorage.getItem(BENCH_OPTIN_KEY)==='1';}catch{}
  box.checked=ligado; box.disabled=bloqueado;
  const fila=[]; const inicio=performance.now(); let tempoEnviado=false;
  const contadores=criarContadoresBenchmark();
  const dizer=()=>{ if(status)status.textContent=(bloqueado
    ? 'Desligado pelo seu navegador (Do Not Track / Global Privacy Control). Nada é enviado.'
    : ligado ? 'Ligado: só contadores agregados (ação, faixa de tempo, versão). Sem nome, chave, conversa, IP ou fingerprint.'
             : 'Desligado. Nada é enviado. Ligue só se quiser ajudar a melhorar a Sala.')
    +` Gerados ${contadores.gerados} · enviados ${contadores.enviados} · falhos ${contadores.falhos}.`
    +(contadores.falhos?' Falha de envio registrada no contador (nada some em silêncio).':''); };
  dizer();
  const enviar=async()=>{
    if(!ligado||!fila.length)return contadores;
    const events=fila.splice(0,50);
    await enviarEventosBenchmark(events,{fetchImpl,contadores});
    dizer(); return contadores;
  };
  const registrar=(acao,tempoMs=null)=>{
    if(!ligado)return;
    // Recorte básico do plugin: sem sessão/conversa, só faixas e
    // famílias. Só é coletado com o opt-in já ligado (acima).
    const diag=coletarDiagnostico({versao,etapa:'abertura',
      larguraTela:window.innerWidth,
      deviceMemory:navigator.deviceMemory,benchOptin:true,
      heatmap:obterHeatmap()});
    const ev=benchEvent(acao,{versao,tempoMs,diag}); if(!ev)return;
    contadores.gerados++; fila.push(ev); dizer(); if(fila.length>=20)enviar();
  };
  box.addEventListener('change',()=>{
    ligado=!bloqueado&&box.checked;
    try{localStorage.setItem(BENCH_OPTIN_KEY,ligado?'1':'0');}catch{}
    dizer(); if(ligado)registrar('abriu-pagina');
  });
  document.addEventListener('click',e=>{
    const id=e.target?.closest?.('[id]')?.id; const acao=CLICK_IDS[id];
    if(acao)registrar(acao);
  },true);
  window.addEventListener('error',()=>registrar('travou-erro'));
  window.addEventListener('unhandledrejection',()=>registrar('travou-erro'));
  try{
    let ultimoLongo=0;
    new PerformanceObserver(list=>{
      for(const e of list.getEntries()){
        // Travou = tarefa longa (>200ms) no máximo 1x/min: contador, sem detalhe.
        if(e.duration>200&&performance.now()-ultimoLongo>60000){ultimoLongo=performance.now();registrar('travou-longo',e.duration);}
      }
    }).observe({entryTypes:['longtask']});
  }catch{}
  const fechar=()=>{
    if(ligado&&!tempoEnviado){tempoEnviado=true;registrar('tempo-sessao',performance.now()-inicio);}
    enviar();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)fechar();});
  window.addEventListener('pagehide',fechar);
  setInterval(enviar,300000); // lote a cada 5 min: visita não custa operação
  if(ligado)registrar('abriu-pagina');
  // Dashboard público agregado: leitura do Worker, sem dado individual.
  if(dash&&typeof fetchImpl==='function'){
    fetchImpl(API+'/v1/stats',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
      const b=j?.stats?.porSite?.sala?.benchmark;
      if(!b){dash.textContent='Ainda sem dados agregados publicados.';return;}
      const linha=(titulo,obj)=>{
        const rows=Object.entries(obj||{}).sort((a,c)=>c[1]-a[1]);
        return rows.length?titulo+': '+rows.map(([k,v])=>k+' '+v).join(' · '):'';
      };
      dash.textContent=[linha('Ações',b.acoes),linha('Tempo na página',b.tempos),linha('Versões',b.versoes)].filter(Boolean).join('\n')||'Ainda sem dados agregados publicados.';
    }).catch(()=>{dash.textContent='Dashboard agregado indisponível agora.';});
  }
  return {registrar,enviar,contadores,get ligado(){return ligado;}};
}
if(typeof document!=='undefined'&&document.querySelector('#bench-pagina-optin')){
  const versao=(document.body.textContent.match(/Sala de Agentes (labs\d+)/)||[])[1]||'';
  initBenchmarkPagina({versao});
}
