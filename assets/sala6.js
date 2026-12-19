// Sala 6 — terminal único — tudo numa página só, leve para Moto G15 (4 GB).
// Reusa laboratório (provedores BYO), PR Agent, sessão longa Omega e
// música do portal. Clean-room AGPL; chave só em memória, nunca salva.
import {PROVEDORES,criarExperimento,executarExperimento} from './laboratorio.js?v=labs176';
import {buscarArvore} from './nuvem.js?v=labs176';
import {revisarPR} from './pr-agent.js?v=labs176';
import {criarSessao,checkpoint,armazenamentoAparelho,exportarSessao} from './sessao-longa.js?v=labs176';
import {criarBarramento} from './confiabilidade.js?v=labs176';
export const OPCOES=['conversar','editar','traduzir','revisar','musica','experimento','github','drive','voz','camera'];
export function montarCapsula({memoria='',objetivo='',historico=[]}={}){
 const limpo=t=>String(t).replace(/(sk-or-v1-|sk-|ghp_|github_pat_|AIza|ya29\.)[A-Za-z0-9_\-]{8,}/g,'[segredo removido]');
 return JSON.stringify({tipo:'capsula-sala6',versao:'labs176',objetivo:limpo(objetivo),
  memoria:limpo(memoria),historico:historico.map(h=>({quem:h.quem,texto:limpo(h.texto)})),
  chave:'nunca exportada'},null,2);
}
if(typeof document!=='undefined'){
 const $=s=>document.querySelector(s);let controle=null,stream=null;
 // Confiabilidade estilo F Prime (ideia, código próprio): componentes
 // nomeados, comando com sequência, telemetria/eventos limitados,
 // falha contida sem derrubar a página, saúde visível.
 const barramento=criarBarramento({limiteEventos:50,timeoutMs:120000});
 barramento.parametro('teto-fichinhas',{padrao:10,min:1,max:100000});
 const mostrarSaude=()=>{const el=$('#saude');if(el)el.textContent=
  barramento.saude().map(x=>x.componente+': '+x.estado+(x.falhas?' (falhas '+x.falhas+')':'')).join('\n')+
  '\nEventos recentes: '+barramento.eventos().slice(-5).map(e=>e.severidade+' '+e.componente).join(' · ')};
 barramento.registrar('sistema',{comandos:{PARAR:()=>{controle?.abort();pararCamera();return'parado'}},saude:()=>true});
 barramento.registrar('conversa',{comandos:{},saude:()=>true});
 barramento.registrar('camera',{comandos:{},saude:()=>true});
 barramento.telemetria('sala6.estado','pronto');
 const log=$('#log');const dizer=(quem,texto)=>{const p=document.createElement('p');
  p.textContent=quem+': '+texto;log.append(p);log.scrollTop=log.scrollHeight;return p};
 const sel=$('#provedor');for(const[id,p]of Object.entries(PROVEDORES)){
  const o=document.createElement('option');o.value=id;o.textContent=p.nome;sel.append(o)}
 // Opções grandes: cada uma leva à seção e prepara o comando.
 const preparar={conversar:'Converse comigo em pt-BR simples e completo.',
  traduzir:'Traduza mantendo termos, avisando incerteza, sem inventar: ',
  experimento:'Experimento: explique em pt-BR simples o que é o Swarm.'};
 document.querySelectorAll('[data-opcao]').forEach(b=>b.onclick=()=>{
  const op=b.dataset.opcao;$('#secao-'+op)?.scrollIntoView({behavior:'smooth'});
  if(preparar[op])$('#mensagem').value=preparar[op];
  dizer('Sala 6','Você escolheu: '+b.textContent.trim()+'. Pode tocar e falar ou escrever.')});
 $('#enviar').onclick=async()=>{
  const texto=$('#mensagem').value.trim();if(!texto)return dizer('Sala 6','Escreva ou fale primeiro.');
  dizer('Você',texto);controle=new AbortController();
  try{const exp=criarExperimento({provedor:sel.value,modelo:$('#modelo').value,
    prompt:texto,tetoFichinhas:Number($('#teto').value)||10});
   const r=await executarExperimento(exp,$('#chave').value,{signal:controle.signal});
   barramento.telemetria('conversa.estado',r.estado);mostrarSaude();dizer('IA ('+r.estado+')',r.texto);
   if(r.estado==='pausado-cota')dizer('Sala 6','pausado-cota, sem retry. Retoma só quando você tocar de novo.');
  }catch(e){barramento.evento('falha','conversa',e.message);mostrarSaude();dizer('Sala 6','Erro nomeado: '+e.message)}};
 $('#parar').onclick=async()=>{await barramento.despachar('sistema','PARAR');barramento.telemetria('sala6.estado','parado');mostrarSaude();dizer('Sala 6','PARAR: tudo parado por você.')};
 // Editor leve: símbolos grandes, aplicar com desfazer guardado.
 let anterior='';document.querySelectorAll('[data-simbolo]').forEach(b=>b.onclick=()=>{
  const ed=$('#editor');ed.setRangeText(b.dataset.simbolo,ed.selectionStart,ed.selectionEnd,'end');ed.focus()});
 $('#aplicar-editor').onclick=()=>{anterior=$('#editor').value;
  $('#editor').value=$('#mensagem').value;dizer('Sala 6','Aplicado no editor. Desfazer guarda o anterior.')};
 $('#desfazer-editor').onclick=()=>{$('#editor').value=anterior};
 $('#revisar').onclick=()=>{const r=revisarPR($('#editor').value);
  $('#saida-pr').textContent=typeof r==='string'?r:JSON.stringify(r,null,2)};
 // GitHub público sem token: árvore rápida; completo em nuvem.html.
 $('#puxar-github').onclick=async()=>{const repo=$('#repo').value.trim()
   .replace('https://github.com/','').replace(/\/$/,'');
  try{const j=await buscarArvore(repo);$('#saida-github').textContent=
    (j.tree||[]).slice(0,200).map(x=>x.path).join('\n')||'sem arquivos';
  }catch(e){$('#saida-github').textContent='Erro nomeado: '+e.message+' Sem retry.'}};
 // Voz pt-BR só com consentimento marcado.
 $('#ouvir').onclick=()=>{if(!$('#consentimento').checked)
   return dizer('Sala 6','Marque o consentimento para ouvir/falar nesta sessão.');
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR)return dizer('Sala 6','Voz não oferecida neste navegador. Texto continua sem travar.');
  const rec=new SR();rec.lang='pt-BR';rec.onresult=e=>{
   $('#mensagem').value=e.results[0][0].transcript};rec.onerror=()=>
   dizer('Sala 6','Voz falhou, erro nomeado. Escreva que funciona igual.');rec.start()};
 $('#falar').onclick=()=>{if(!$('#consentimento').checked)
   return dizer('Sala 6','Marque o consentimento para ouvir/falar nesta sessão.');
  speechSynthesis?.speak(new SpeechSynthesisUtterance($('#mensagem').value||'Terminal pronto.'))};
 // Câmera só com toque + consentimento, prévia local, nada enviado.
 function pararCamera(){stream?.getTracks().forEach(t=>t.stop());stream=null;
  const v=$('#camera');if(v)v.srcObject=null}
 $('#ligar-camera').onclick=async()=>{if(!$('#consentimento').checked)
   return dizer('Sala 6','Marque o consentimento para câmera nesta sessão.');
  try{stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
   $('#camera').srcObject=stream;dizer('Sala 6','Câmera ligada só aqui, nada enviado.');
  }catch(e){dizer('Sala 6','Câmera negada/indisponível: '+e.name)}};
 $('#desligar-camera').onclick=pararCamera;
 // Sessão longa Omega + cápsula continuidade sem Muse.
 $('#sessao').onclick=()=>{try{const s=criarSessao({objetivo:$('#mensagem').value||'terminal',
   tetoFichinhas:Number($('#teto').value)||10,passos:[{id:'p1',titulo:'conversar'}]});
   checkpoint(s,armazenamentoAparelho());$('#saida-capsula').value=exportarSessao(s);
   dizer('Sala 6','Sessão longa guardada no aparelho, checkpoint feito.');
  }catch(e){dizer('Sala 6','Sessão: erro nomeado '+e.message)}};
 $('#exportar-capsula').onclick=()=>{$('#saida-capsula').value=montarCapsula({
   memoria:$('#memoria').value,objetivo:$('#mensagem').value})};
 // Música sempre: player do portal, só pausa no botão da pessoa.
 import('./musica-portal.js?v=labs176').then(m=>m.createMusic({bgMount:$('#musica')})).catch(()=>{});
 mostrarSaude();dizer('Sala 6','O que você quer fazer? Toque numa opção grande acima.');
}
