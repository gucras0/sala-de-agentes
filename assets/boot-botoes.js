// Boot dos botões (labs150): script clássico, sem imports.
// Gustavo 15/12 13:36: Sala não abre no celular, todos os links
// e botões mortos. Se o módulo principal morrer (cache misturando
// versões, erro de boot, aparelho lento), este boot já ligou os
// botões essenciais, mostra erro honesto no topo com Recarregar
// e os links do rodapé são âncoras simples que não dependem de
// JS nenhum. Recarregar nunca apaga guardado nem chaves. Quando
// o chat.js carrega, ele sobrescreve estes handlers com os
// completos.
(function(){
  var $=function(id){return document.getElementById(id);};
  function abrirChaves(){
    var m=$('madames-chaves'); if(m)m.open=true;
    var f=$('campos-api'); if(f)f.open=true;
    var s=$('sec-chaves'); if(s)s.scrollIntoView({block:'start'});
    var k=document.querySelector('.agent-key'); if(k)k.focus({preventScroll:true});
  }
  function abrirTutorial(){
    abrirChaves();
    var t=$('tutorial-chaves'); if(t){t.open=true;t.scrollIntoView({block:'start'});}
  }
  function copiarLog(){
    var box=$('chatlog'); var texto=box?box.innerText:'';
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texto);
    var c=$('contador-conversa');
    if(c)c.textContent='📋 Log copiado. Se a Sala não terminou de carregar, toque em Recarregar a Sala — não apaga guardado nem chaves.';
  }
  function aindaCarregando(){
    mostrarErroBoot();
    var c=$('contador-conversa');
    if(c)c.textContent='⚠️ A Sala ainda não terminou de carregar, então esse botão não pode chamar as madames agora. Toque em Recarregar a Sala no topo — não apaga guardado nem chaves.';
    if(window.scrollTo)window.scrollTo(0,0);
  }
  function ligar(id,fn){ var b=$(id); if(b&&!b.onclick)b.onclick=fn; }
  function ligarTudo(){
    ligar('vazio-chaves',abrirChaves);
    ligar('abrir-chaves',abrirChaves);
    ligar('vazio-tutorial',abrirTutorial);
    ligar('abrir-tutorial',abrirTutorial);
    ligar('vazio-assunto',function(){ var a=$('assunto'); if(a){a.scrollIntoView({block:'center'});a.focus({preventScroll:true});} });
    ligar('vazio-local',function(){ var m=$('mais-opcoes'); if(m)m.open=true; var s=$('sec-local')||$('madame-local'); if(s)s.scrollIntoView({block:'start'}); });
    ligar('vazio-demo',function(){ var m=$('mais-opcoes'); if(m)m.open=true; var s=$('sec-demo'); if(s)s.scrollIntoView({block:'start'}); });
    var telaCheia=function(){ var el=document.documentElement; if(document.fullscreenElement)document.exitFullscreen(); else if(el.requestFullscreen)el.requestFullscreen(); };
    ligar('tela-cheia',telaCheia); ligar('tela-cheia-fixo',telaCheia);
    ligar('copy-log-fixo',copiarLog); ligar('copy-log-conversa',copiarLog); ligar('copy-log',copiarLog);
    ligar('copy-pacote',copiarLog); ligar('copy-pacote-fixo',copiarLog);
    ligar('ask',aindaCarregando);
    ligar('send',aindaCarregando);
    ligar('stop',aindaCarregando);
    ligar('parar-fixo',aindaCarregando);
    ligar('parar-assunto',aindaCarregando);
    ligar('humano-enviar',aindaCarregando);
    ligar('sum-resumir',aindaCarregando);
    ligar('colocar-zip',function(){ var z=$('zip-arquivo'); if(z&&z.click)z.click(); else aindaCarregando(); });
    var ticket=function(){ if(window.open)window.open('https://github.com/gucras0/sala-de-agentes/issues/new?title='+encodeURIComponent('[problema] Sala de Agentes #sala')+'&body='+encodeURIComponent('A Sala não abriu ou os botões não funcionaram. Escrever é opcional. Nunca cole chave.'),'_blank','noopener'); };
    // labs160: sugerir é sugestão, não problema; enviar ticket e
    // sugerir do topo também funcionam sem o módulo principal.
    var sugerir=function(){ if(window.open)window.open('https://github.com/gucras0/sala-de-agentes/issues/new?title='+encodeURIComponent('[sugestão] Sala de Agentes #sala')+'&body='+encodeURIComponent('## Minha ideia\n(escreva aqui, do seu jeito — pode apagar isto)\n\nSugestão nova passa pelo Gustavo antes de virar mudança. Nunca cole chave.'),'_blank','noopener'); };
    ligar('ticket',ticket); ligar('ticket-topo',ticket); ligar('ticket-enviar',ticket);
    ligar('sugerir',sugerir); ligar('sugerir-rodape',sugerir);
  }
  var bannerMostrado=false;
  function mostrarErroBoot(){
    if(window.__salaBootOk||bannerMostrado)return;
    bannerMostrado=true;
    ligarTudo();
    var barra=document.createElement('div');
    barra.id='erro-boot-sala';
    barra.setAttribute('role','alert');
    barra.style.cssText='position:sticky;top:0;z-index:999;background:#7f1d1d;color:#fff;border:3px solid #fff;border-radius:12px;padding:14px;font-size:1.1em;font-weight:800;text-align:center;margin:8px 0';
    barra.textContent='⚠️ A Sala não terminou de carregar (pode ser cache de versão antiga). Os links do rodapé funcionam. Toque em Recarregar a Sala — não apaga guardado nem chaves. ';
    var b=document.createElement('button');
    b.type='button'; b.id='recarregar-sala'; b.textContent='🔄 Recarregar a Sala';
    b.style.cssText='display:block;width:100%;min-height:64px;font-size:1.2em;margin:8px auto;background:#fff;color:#7f1d1d;border:0;border-radius:12px;font-weight:900';
    b.onclick=function(){
      var recarregar=function(){ location.reload(); };
      try{
        if(window.caches&&caches.keys){
          caches.keys().then(function(ks){
            return Promise.all(ks.filter(function(k){return k.indexOf('sala-agentes-')===0;}).map(function(k){return caches.delete(k);}));
          }).then(recarregar,recarregar);
          setTimeout(recarregar,1500);
          return;
        }
      }catch(e){}
      recarregar();
    };
    barra.append(b);
    if(document.body&&document.body.prepend)document.body.prepend(barra);
    else if(document.body)document.body.append(barra);
    var c=$('contador-conversa');
    if(c&&/conferindo/.test(c.textContent))
      c.textContent='⚠️ A Sala não terminou de carregar. Toque em Recarregar a Sala no topo — não apaga guardado nem chaves.';
  }
  window.__salaMostrarErroBoot=mostrarErroBoot;
  window.addEventListener('error',function(){ if(!window.__salaBootOk)setTimeout(mostrarErroBoot,300); });
  window.addEventListener('unhandledrejection',function(){ if(!window.__salaBootOk)setTimeout(mostrarErroBoot,300); });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ligarTudo);
  else ligarTudo();
  setTimeout(mostrarErroBoot,5000);
})();
