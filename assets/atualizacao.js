// Atualização automática (labs71, pedido do Gustavo: clicou, é a
// versão mais nova). O service worker é registrado SEM ?v= na URL:
// assim o navegador compara os bytes de sw.js a cada abertura e
// descobre versão nova sozinho. Antes o registro era sw.js?v=<velha>
// e a página velha só procurava o worker velho — nunca atualizava.
export function deveRecarregarSozinho({temControlador=false,conversando=false,jaRecarregou=false}={}){
  return temControlador&&!conversando&&!jaRecarregou;
}
export function guardarRascunho(doc=document,store=localStorage){
  const campos={};
  for(const id of['assunto','ficha','msg','log-edit','nick']){
    const el=doc.getElementById?.(id); if(el&&'value'in el)campos[id]=el.value;
  }
  try{store.setItem('sala-rascunho-atualizacao',JSON.stringify(campos));}catch{}
  return campos;
}
export function restaurarRascunho(doc=document,store=localStorage){
  let campos=null;
  try{campos=JSON.parse(store.getItem('sala-rascunho-atualizacao')||'null');}catch{}
  if(!campos)return false;
  for(const[id,valor]of Object.entries(campos)){
    const el=doc.getElementById?.(id);
    if(el&&'value'in el&&!el.value)el.value=valor;
  }
  try{store.removeItem('sala-rascunho-atualizacao');}catch{}
  return true;
}
export function vigiarAtualizacao(){
  if(typeof navigator==='undefined'||!('serviceWorker'in navigator))return;
  let recarregou=false;
  const recarregar=()=>{ if(recarregou)return; recarregou=true;
    try{guardarRascunho();}catch{} location.reload(); };
  // labs158: SW novo espera; página parada pede ativação e recarrega
  // quando ele assume. Conversando, só o botão do aviso faz isso.
  let workerNovo=null;
  const ativarERecarregar=()=>{ if(!workerNovo){recarregar();return;}
    navigator.serviceWorker.addEventListener('controllerchange',recarregar,{once:true});
    workerNovo.postMessage({tipo:'ativar-versao-nova'});
    setTimeout(recarregar,3000); };
  const avisar=()=>{
    if(document.getElementById('nova-versao'))return;
    const barra=document.createElement('div'); barra.id='nova-versao';
    barra.setAttribute('role','alert');
    barra.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:999;background:#14532d;color:#fff;border:3px solid #fff;border-radius:12px;padding:14px;font-size:1.1em;font-weight:800;text-align:center';
    barra.textContent='✨ Tem versão nova da Sala. Suas chaves e o log ficam guardados neste aparelho. ';
    const b=document.createElement('button'); b.type='button';
    b.textContent='🔄 Atualizar agora';
    b.style.cssText='min-height:56px;font-size:1em;padding:12px 20px;border-radius:12px;border:0;background:#fff;color:#14532d;font-weight:900';
    b.onclick=ativarERecarregar; barra.append(b); document.body.append(barra);
  };
  const aoInstalar=reg=>{
    const novo=reg.installing; if(!novo)return;
    novo.addEventListener('statechange',()=>{
      if(novo.state!=='installed'||!navigator.serviceWorker.controller)return;
      // Conversa rodando não é interrompida: aviso com botão.
      // Parado, atualiza sozinho uma vez.
      workerNovo=novo;
      if(deveRecarregarSozinho({temControlador:true,conversando:!!window.__salaConversando,jaRecarregou:recarregou}))ativarERecarregar();
      else avisar();
    });
  };
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    if(reg.waiting&&navigator.serviceWorker.controller){workerNovo=reg.waiting;
      if(deveRecarregarSozinho({temControlador:true,conversando:!!window.__salaConversando,jaRecarregou:recarregou}))ativarERecarregar();
      else avisar();}
    reg.addEventListener('updatefound',()=>aoInstalar(reg));
    const checar=()=>reg.update().catch(()=>{});
    checar();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)checar();});
    window.addEventListener('focus',checar);
  }).catch(()=>{});
}
