// Boot dos botões (labs148): script clássico, sem imports.
// Se o módulo principal falhar (cache misturando versões, erro de
// boot), os botões da tela vazia, copiar log e tela cheia ainda
// funcionam e o contador diz o erro com botão de recarregar —
// recarregar não apaga guardado nem chaves. Quando o chat.js
// carrega, ele sobrescreve estes handlers com os completos.
(function(){
  var $=function(id){return document.getElementById(id);};
  function abrirChaves(){
    var m=$('madames-chaves'); if(m)m.open=true;
    var f=$('campos-api'); if(f)f.open=true;
    var s=$('sec-chaves'); if(s)s.scrollIntoView({block:'start'});
    var k=document.querySelector('.agent-key'); if(k)k.focus({preventScroll:true});
  }
  function ligar(id,fn){ var b=$(id); if(b&&!b.onclick)b.onclick=fn; }
  function ligarTudo(){
    ligar('vazio-chaves',abrirChaves);
    ligar('vazio-tutorial',function(){ abrirChaves(); var t=$('tutorial-chaves'); if(t){t.open=true;t.scrollIntoView({block:'start'});} });
    ligar('vazio-assunto',function(){ var a=$('assunto'); if(a){a.scrollIntoView({block:'center'});a.focus({preventScroll:true});} });
    ligar('vazio-local',function(){ var m=$('mais-opcoes'); if(m)m.open=true; var s=$('sec-local')||$('madame-local'); if(s)s.scrollIntoView({block:'start'}); });
    ligar('vazio-demo',function(){ var m=$('mais-opcoes'); if(m)m.open=true; var s=$('sec-demo'); if(s)s.scrollIntoView({block:'start'}); });
    var telaCheia=function(){ var el=document.documentElement; if(document.fullscreenElement)document.exitFullscreen(); else if(el.requestFullscreen)el.requestFullscreen(); };
    ligar('tela-cheia',telaCheia); ligar('tela-cheia-fixo',telaCheia);
    var copiar=function(){
      var box=$('chatlog'); var texto=box?box.innerText:'';
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texto);
    };
    ligar('copy-log-fixo',copiar); ligar('copy-log-conversa',copiar); ligar('copy-log',copiar);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ligarTudo);
  else ligarTudo();
  // Vigia do boot: módulo não terminou em 8s = erro honesto na
  // tela, com recarregar. Nunca apaga guardado/chaves.
  setTimeout(function(){
    if(window.__salaBootOk)return;
    ligarTudo();
    var c=$('contador-conversa');
    if(c&&/conferindo/.test(c.textContent)){
      c.textContent='⚠️ A Sala não terminou de carregar (pode ser cache de versão antiga). Toque em Recarregar a Sala — não apaga guardado nem chaves.';
      var b=document.createElement('button');
      b.type='button'; b.id='recarregar-sala'; b.textContent='🔄 Recarregar a Sala';
      b.style.cssText='display:block;width:100%;min-height:64px;font-size:1.2em;margin:8px auto';
      b.onclick=function(){ location.reload(); };
      c.after(b);
    }
  },8000);
})();
