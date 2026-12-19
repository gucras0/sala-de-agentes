// Vibe code aberto labs170 — voz pt-BR, todas as APIs à escolha,
// plugins/funções novas e GUI editável. Código próprio AGPL.
// Segurança: nunca falar/viver pela pessoa sem consentimento;
// identidade e autorização claras; parar emergência sempre visível.
export const identidade=()=>'Sou o assistente da Sala de Agentes, não sou você. Só ouço, falo ou ajo fora da página com seu consentimento e confirmação.';
export const ADAPTADORES_VOZ=[
 {id:'web-speech',nome:'Web Speech do navegador (fallback)',tipo:'stt-tts-navegador',licenca:'API do navegador da pessoa',credito:'W3C Web Speech API',portugues:true,ativadoPorPadrao:true,baixaModeloPesadoNoCelular:false,nota:'fallback; disponibilidade varia no Android'},
 {id:'cohere-transcribe2',nome:'Cohere Transcribe2',tipo:'stt-api',licenca:'Apache-2.0',credito:'Cohere',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'chave da pessoa; português'},
 {id:'cohere-nano',nome:'Cohere Nano (voz)',tipo:'stt-api',licenca:'Apache-2.0',credito:'Cohere',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'chave da pessoa; português'},
 {id:'fish-realtime',nome:'Fish Realtime',tipo:'realtime-api',licenca:'licença comunidade, não OSI — cuidado',credito:'Fish Audio',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'não ativar sem ler licença; não é open source OSI'},
 {id:'freefall',nome:'Freefall',tipo:'voz',licenca:'MIT',credito:'Freefall',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'adaptador por endpoint da pessoa'},
 {id:'pipecat',nome:'Pipecat',tipo:'framework-realtime',licenca:'BSD-2-Clause',credito:'Pipecat / Daily',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'roda no servidor/computador da pessoa, não no celular'},
 {id:'livekit',nome:'LiveKit Agents',tipo:'framework-realtime',licenca:'Apache-2.0',credito:'LiveKit',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'servidor da pessoa; sala de voz'},
 {id:'hf-speech-to-speech',nome:'HF speech-to-speech',tipo:'framework-realtime',licenca:'Apache-2.0',credito:'Hugging Face',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'endpoint da pessoa; sem baixar modelo pesado'},
 {id:'whisper-cpp',nome:'whisper.cpp',tipo:'stt-local',licenca:'MIT',credito:'ggml / whisper.cpp',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'local no computador da pessoa; celular só via endpoint'},
 {id:'sherpa-onnx',nome:'sherpa-onnx',tipo:'stt-tts-local',licenca:'Apache-2.0',credito:'k2-fsa / sherpa-onnx',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'local/endpoint da pessoa'},
 {id:'piper',nome:'Piper TTS',tipo:'tts-local',licenca:'GPL',credito:'Piper / Rhasspy',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'copyleft GPL: manter licença ao distribuir'},
 {id:'nvidia-nim-voz',nome:'NVIDIA NIM voz (quando oficial)',tipo:'stt-tts-api',licenca:'serviço NVIDIA, termos oficiais',credito:'NVIDIA NIM',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'chave própria nova da pessoa; nunca usar chave exposta antiga'},
 {id:'openrouter-realtime',nome:'OpenRouter Realtime Audio (alpha, 12 modelos)',tipo:'realtime-api',licenca:'serviço OpenRouter, modelos variam',credito:'OpenRouter',portugues:true,ativadoPorPadrao:false,baixaModeloPesadoNoCelular:false,nota:'alpha; chave e teto da pessoa; pausado-cota sem retry'}];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function interpretarComando(texto){
 const t=norm(texto);
 if(/parar|emergencia|para tudo/.test(t))return{acao:'parar-emergencia',externa:false};
 if(/puxar|baixar.*github|github/.test(t))return{acao:'puxar-github',destino:'nuvem.html',externa:false};
 if(/laboratorio/.test(t))return{acao:'abrir-pagina',destino:'laboratorio.html',externa:false};
 if(/portal|banda/.test(t))return{acao:'abrir-pagina',destino:'portal.html',externa:false};
 if(/swarm|pr agent/.test(t))return{acao:'abrir-pagina',destino:'swarm.html',externa:false};
 if(/nuvem|drive/.test(t)&&/salvar/.test(t))return{acao:'drive-salvar',destino:'nuvem.html',externa:true};
 if(/enviar.*(email|gmail)|gmail/.test(t))return{acao:'enviar-email',destino:'nuvem.html',externa:true};
 if(/criar.*pr|proposta/.test(t))return{acao:'criar-pr',destino:'nuvem.html',externa:true};
 if(/revisar/.test(t))return{acao:'revisar',destino:'laboratorio.html',externa:false};
 if(/tradutor/.test(t))return{acao:'abrir-pagina',destino:'https://gucras0.github.io/Tradutor-ccxp-pax-tokyogameshow-vibecods/',externa:false};
 return{acao:'perguntar',externa:false,aviso:'comando não reconhecido; nada foi feito'};}
export const exigeConfirmacao=acao=>['enviar-email','criar-pr','drive-salvar','publicar','apagar'].includes(acao);
export function validarPlugin(p){
 if(!p||typeof p!=='object')return{ok:false,erro:'plugin-invalido'};
 if(!p.nome||!p.versao)return{ok:false,erro:'plugin-sem-nome-ou-versao'};
 const texto=JSON.stringify(p);
 if(/\beval\s*\(|new Function|innerHTML\s*=/.test(texto))return{ok:false,erro:'plugin-com-codigo-perigoso: sem eval/Function/innerHTML'};
 const permitidas=['ler-codigo','revisar','traduzir','voz','gui','exportar'];
 const perms=Array.isArray(p.permissoes)?p.permissoes:[];
 if(perms.some(x=>!permitidas.includes(x)))return{ok:false,erro:'permissao-desconhecida: '+perms.find(x=>!permitidas.includes(x))};
 return{ok:true,nome:p.nome,versao:p.versao,permissoes:perms,rodaEm:'sandbox-declarativa-sem-eval'};}
export const guiPadrao=()=>({tema:'escuro',fonte:20,ordem:['voz','apis','plugins','gui'],botoesGrandes:true});
export function aplicarGui(atual,mudanca={}){
 const g={...guiPadrao(),...atual};
 if(mudanca.tema!==undefined){if(!['escuro','claro','contraste'].includes(mudanca.tema))throw new Error('tema-invalido');g.tema=mudanca.tema;}
 if(mudanca.fonte!==undefined)g.fonte=Math.min(28,Math.max(16,Number(mudanca.fonte)||20));
 if(mudanca.ordem!==undefined){const ok=['voz','apis','plugins','gui'];
  if(!Array.isArray(mudanca.ordem)||mudanca.ordem.some(x=>!ok.includes(x)))throw new Error('ordem-invalida');
  g.ordem=[...new Set(mudanca.ordem)];}
 if(mudanca.botoesGrandes!==undefined)g.botoesGrandes=!!mudanca.botoesGrandes;
 return g;}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);let rec=null,parado=false;
 const saida=t=>{const e=$('saida');if(e)e.textContent=t;};
 const sel=$('adaptador-voz');
 if(sel)for(const a of ADAPTADORES_VOZ){const o=document.createElement('option');o.value=a.id;
  o.textContent=`${a.nome} — ${a.licenca}`;sel.append(o);}
 const mostrarAdaptador=()=>{const a=ADAPTADORES_VOZ.find(x=>x.id===sel?.value)||ADAPTADORES_VOZ[0];
  const e=$('adaptador-info');if(e)e.textContent=`${a.nome} · licença: ${a.licenca} · crédito: ${a.credito} · ${a.nota}. Sem baixar modelo pesado no celular.`;};
 sel?.addEventListener('change',mostrarAdaptador);mostrarAdaptador();
 const falar=t=>{if(!$('consentimento-voz')?.checked)return saida('Sem consentimento de voz: não falo por você. '+t);
  try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';speechSynthesis.speak(u);}catch{saida(t);}};
 $('ouvir')?.addEventListener('click',()=>{
  if(!$('consentimento-voz')?.checked)return saida('Marque o consentimento primeiro. Nada é ouvido sem você mandar.');
  const SR=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  if(sel?.value!=='web-speech')return saida('Adaptador escolhido precisa do endpoint/chave da pessoa no laboratório; fallback Web Speech fica disponível. Nada baixado no celular.');
  if(!SR)return saida('web-speech-indisponivel neste navegador: digite o comando. Sem contorno.');
  parado=false;rec=new SR();rec.lang='pt-BR';rec.interimResults=false;
  rec.onresult=e=>{const texto=e.results?.[0]?.[0]?.transcript||'';$('transcricao').value=texto;
   const c=interpretarComando(texto);
   if(c.acao==='parar-emergencia')return $('parar-emergencia')?.click();
   if(exigeConfirmacao(c.acao))return saida(`Comando externo "${c.acao}": confira e toque Confirmar ação. Nada foi enviado.`);
   saida('Comando entendido: '+c.acao+(c.destino?' → '+c.destino:''));falar('Comando entendido: '+c.acao);};
  rec.onerror=e=>saida('voz-erro-nomeado: '+(e.error||'desconhecido')+'; sem retry.');
  rec.start();saida('Ouvindo em pt-BR… toque Parar emergência para parar.');});
 $('executar-comando')?.addEventListener('click',()=>{const c=interpretarComando($('transcricao').value);
  if(c.acao==='parar-emergencia')return $('parar-emergencia')?.click();
  if(exigeConfirmacao(c.acao)&&!$('confirmar-acao')?.checked)
   return saida(`Ação externa "${c.acao}" exige confirmação explícita. Nada foi feito.`);
  if(c.destino&&!c.externa)location.href=c.destino;
  else saida('Pronto para executar com confirmação: '+c.acao+' → '+(c.destino||'esta página'));});
 $('parar-emergencia')?.addEventListener('click',()=>{parado=true;try{rec?.stop();}catch{}
  try{speechSynthesis?.cancel();}catch{}saida('PARADO. Voz, fala e ação interrompidos. Nada continua sozinho.');});
 $('aplicar-gui')?.addEventListener('click',()=>{try{const g=aplicarGui(guiPadrao(),
   {tema:$('gui-tema').value,fonte:Number($('gui-fonte').value),
    ordem:$('gui-ordem').value.split(',').map(s=>s.trim()).filter(Boolean)});
  document.body.style.fontSize=g.fonte+'px';
  document.body.style.background=g.tema==='claro'?'#fff':g.tema==='contraste'?'#000':'#111';
  document.body.style.color=g.tema==='claro'?'#000':'#fff';
  localStorage.setItem('sala-gui',JSON.stringify(g));saida('GUI aplicada e guardada só neste aparelho: '+JSON.stringify(g));}
  catch(e){saida(e.message);}});
 $('aplicar-plugin')?.addEventListener('click',()=>{try{const p=JSON.parse($('plugin').value);
   const v=validarPlugin(p);saida(v.ok?`Plugin aceito em sandbox declarativa: ${v.nome} ${v.versao} (${v.permissoes.join(', ')||'sem permissões'})`:'Plugin recusado: '+v.erro);}
  catch{saida('plugin-json-invalido');}});
}
