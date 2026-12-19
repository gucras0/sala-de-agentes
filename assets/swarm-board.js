// Swarm Board — clean-room: só ideias da documentação pública do
// /swarm (Antigravity) e do OpenHands (MIT, creditado), código próprio
// AGPL. Nenhum código proprietário copiado. Gustavo decide; IA não fecha.
export const VOZES=['guardião do enquadre','trabalhadora','revisora','adversária','bibliotecária','observador do processo','integradora'];
export const ESTADOS=['trabalhando','esperando','pausado-cota','saiu'];
export const verificadoresNecessarios=n=>Math.max(1,Math.ceil(n/4));
export const mencoes=t=>[...String(t).matchAll(/@([\p{L}\p{N}-]+)/gu)].map(m=>m[1]);
export function criarSwarm(objetivo,{trabalhadoras=['frente-1','frente-2'],modelo='demo-simulada (sem chave)'}={}){
 const membros=[{nome:'coordenador',papel:'coordenador',voz:VOZES[0],estado:'trabalhando',modelo,retry:false,ultima:''}];
 trabalhadoras.forEach((n,i)=>membros.push({nome:n,papel:'trabalhadora',voz:VOZES[1+(i%6)],estado:'esperando',modelo,retry:false,ultima:''}));
 for(let i=0;i<verificadoresNecessarios(trabalhadoras.length);i++)membros.push({nome:i?'verifier-'+(i+1):'verifier',papel:'verificador',voz:'revisora',estado:'esperando',modelo,retry:false,ultima:''});
 membros.push({nome:'monitor',papel:'monitor',voz:'observador do processo',estado:'esperando',modelo,retry:false,ultima:''});
 const s={objetivo,membros,quadro:[],criadoEm:Date.now()};
 postar(s,'coordenador',`Objetivo: ${objetivo}. Brief público: cada trabalhadora tem sua frente, fronteira = não tocar na frente da outra nem em guardado/chaves; pronto = teste verde + prova classificada. Gustavo decide.`);
 trabalhadoras.forEach(n=>postar(s,'coordenador',`@${n} sua frente é ${n}. Fronteira: só ela. Pronto: teste vermelho→verde e relatório.`));
 return s;
}
export function postar(s,de,texto){const p={de,texto,em:Date.now(),mencoes:mencoes(texto)};s.quadro.push(p);const m=s.membros.find(x=>x.nome===de);if(m){m.ultima=texto;if(m.estado==='esperando')m.estado='trabalhando'}for(const nome of p.mencoes){const alvo=s.membros.find(x=>x.nome===nome);if(alvo&&alvo.estado==='esperando')alvo.estado='trabalhando'}return p}
export function grafo(s){const arestas=[];for(const p of s.quadro)for(const para of p.mencoes)arestas.push({de:p.de,para});return{nos:s.membros.map(m=>m.nome),arestas}}
export function monitor(s,agora=Date.now(),limiteMs=120000){const ativos=s.membros.filter(m=>m.estado==='trabalhando');const ultima=Math.max(0,...s.quadro.map(p=>p.em));if(!ativos.length||agora-ultima>limiteMs)return postar(s,'monitor','Silêncio no quadro: todo mundo quieto antes de terminar. Quem destrava? Pergunta certa, sem repetir estado.');return null}
export function pausarCota(s,nome){const m=s.membros.find(x=>x.nome===nome);if(m){m.estado='pausado-cota';m.retry=false;postar(s,'monitor',`@${nome} pausado-cota: erro uma vez, sem retry, retoma só por ação nomeada.`)}return m}
export function adaptadorOpenRouter(){return{nome:'OpenRouter',rota:'modelos com chave própria da pessoa',chaveNoCodigo:false,chaveNoLog:false,regras:['allowlist de modelos autorizada por Gustavo','teto por agente decidido por Gustavo','pausado-cota sem retry','Parar sempre visível','executor nunca aprova o próprio trabalho','nunca main, nunca merge sozinho','chave só no aparelho, nunca no código/log/ticket']}}
export const adaptadorOpenHands=()=>({nome:'OpenHands',referenciaOpcional:true,licenca:'MIT',instala:false})
if(typeof document!=='undefined'){
 const $=s=>document.querySelector(s);let s=criarSwarm('terminar o Tradutor sem transferir depuração');
 const demo=[['frente-1','@verifier frente pronta, teste verde'],['verifier','@frente-1 conferido: diff lido, suíte rodada'],['frente-2','@coordenador dúvida de fronteira, não toquei na outra frente'],['coordenador','@all Gustavo decide o fechamento; campo frio ainda NÃO PROVADO']];
 let i=0;
 function render(){ $('#board').innerHTML=s.quadro.map(p=>`<p><b>@${p.de}</b>: ${p.texto.replace(/</g,'&lt;')}</p>`).join('');
  $('#members').innerHTML=s.membros.map(m=>`<li><b>@${m.nome}</b> — ${m.papel} · voz: ${m.voz} · <b>${m.estado}</b> · modelo: ${m.modelo}</li>`).join('');
  const g=grafo(s);$('#graph').textContent=g.arestas.map(a=>`@${a.de} → @${a.para}`).join('\n')||'sem menções ainda';}
 $('#rodar-demo').onclick=()=>{if(i<demo.length){postar(s,...demo[i++]);render()}else{$('#status').textContent='Demo simulada terminou. Sem chave, sem rede, sem gastar fichinha.'}};
 $('#enviar-quadro').onclick=()=>{const t=$('#texto-quadro').value.trim();if(t){postar(s,'coordenador',t);$('#texto-quadro').value='';render()}};
 $('#monitor-agora').onclick=()=>{monitor(s,Date.now()+999999);render()};
 $('#pausar-cota').onclick=()=>{pausarCota(s,'frente-1');render()};
 $('#apagar-quadro').onclick=()=>{if(confirm('Apagar só este quadro demo? Guardado e chaves não são tocados.')){s=criarSwarm(s.objetivo);i=0;render()}};
 render();
 import('./musica.js').then(m=>{const el=$('#music');if(el&&m.createMusic){const mu=m.createMusic({bgMount:el,enabled:true,consent:true});mu.setEnabled&&mu.setEnabled(true)}}).catch(()=>{});
}
// PR Agent / auto-desenvolvimento (labs168): liga a UI se os botões existirem.
if(typeof document!=='undefined'&&document.querySelector('#revisar-pr')){
 import('./pr-agent.js').then(pr=>{
  const $=s=>document.querySelector(s);
  const diffDemo='diff --git a/assets/exemplo.js b/assets/exemplo.js\n--- a/assets/exemplo.js\n+++ b/assets/exemplo.js\n@@ -1,1 +1,3 @@\n const a=1;\n+el.innerHTML=entrada;\n+// TODO depois\n';
  if(!$('#diff-pr').value)$('#diff-pr').value=diffDemo;
  const mostrar=o=>{$('#saida-pr').textContent=typeof o==='string'?o:JSON.stringify(o,null,2)};
  $('#revisar-pr').onclick=()=>mostrar(pr.revisarPR($('#diff-pr').value));
  $('#descrever-pr').onclick=()=>mostrar(pr.descreverPR($('#diff-pr').value));
  $('#testes-pr').onclick=()=>mostrar(pr.sugerirTestes($('#diff-pr').value).join('\n'));
  let fila=null;
  $('#enfileirar-autodev').onclick=()=>{
   try{
    const teto=Number($('#teto-fichinhas').value)||0;const modelo=$('#modelo-openrouter').value.trim();
    fila=pr.criarFilaAutoDev({tetoFichinhas:teto,modelosPermitidos:[modelo],executor:'frente-1',verificador:'verifier'});
    const titulo=$('#tarefa-autodev').value.trim()||'melhorar a Sala';
    pr.enfileirar(fila,{titulo,custoEstimado:Math.min(1,teto),modelo,modo:'planejar'});
    const proposta=pr.propostaPatch({titulo,executor:'frente-1',verificador:'verifier'});
    $('#saida-autodev').textContent='Fila: '+JSON.stringify(fila,null,2)+'\nProposta: '+JSON.stringify(proposta,null,2)+'\nChave OpenRouter: '+( $('#chave-openrouter').value?'presente só neste campo, não salva nem logada':'ausente — demo sem chave, sem rede');
   }catch(e){$('#saida-autodev').textContent='Parado: '+e.message}
  };
  $('#parar-autodev').onclick=()=>{if(fila)pr.pararFila(fila);$('#saida-autodev').textContent='Parado. Nada continua sozinho, sem retry. Gustavo decide retomar.'};
 }).catch(e=>{const el=document.querySelector('#saida-pr');if(el)el.textContent='PR Agent não carregou: '+e.message});
}
