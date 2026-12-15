// Catálogo NVIDIA NIM conferido em build.nvidia.com em 11/12/2026.
// Print do Gustavo: 95 models, Free Endpoint. Lista completa NÃO
// conferível pela página pública (paginação/filtros): aqui entram só
// modelos de chat cuja página oficial mostra o ID exato no payload
// pra integrate.api.nvidia.com/v1/chat/completions. Qualquer outro
// ID do catálogo entra digitando — sem declarar que funciona.
// Trial/CORS/conta: incerto. Chave nvapi- é sempre da pessoa.
export const NVIDIA_ENDPOINT='https://integrate.api.nvidia.com/v1/chat/completions';
export const NVIDIA_CATALOGO_URL='https://build.nvidia.com/models';
export const NVIDIA_MODELOS=[
 {id:'z-ai/glm-5.3-flash',nome:'GLM 5.3 Flash (Z.ai)',pagina:'https://build.nvidia.com/z-ai/glm-5-3-flash'},
 {id:'thinkingmachines/inkling-2-mini',nome:'Inkling 2 Mini (Thinkingmachines)',pagina:'https://build.nvidia.com/thinkingmachines/inkling-2-mini'},
 {id:'moonshotai/kimi-k3.1-pro',nome:'Kimi K3.1 Pro (Moonshotai)',pagina:'https://build.nvidia.com/moonshotai/kimi-k3_1-pro'},
 {id:'minimaxai/minimax-m3.1-flash',nome:'MiniMax M3.1 Flash (Minimaxai)',pagina:'https://build.nvidia.com/minimaxai/minimax-m3.1-flash'},
 {id:'nvidia/nemotron-3.5-super-vl-120b-a12b',nome:'Nemotron 3.5 Super VL 120B A12B (NVIDIA)',pagina:'https://build.nvidia.com/nvidia/nemotron-3.5-super-vl-120b-a12b'},
 {id:'nvidia/nemotron-3.5-lightning-30b-a3b',nome:'Nemotron 3.5 Lightning 30B A3B (NVIDIA)',pagina:'https://build.nvidia.com/nvidia/nemotron-3.5-lightning-30b-a3b'},
 {id:'nvidia/nemotron-3.5-bolt-e4b',nome:'Nemotron 3.5 Bolt E4B (NVIDIA)',pagina:'https://build.nvidia.com/nvidia/nemotron-3.5-bolt-e4b'},
 {id:'poolside/laguna-xs-2.1',nome:'Laguna XS 2.1 (Poolside)',pagina:'https://build.nvidia.com/poolside/laguna-xs-2.1'},
 {id:'mistralai/mistral-large-4-1t-a52b',nome:'Mistral Large 4 (Mistral AI)',pagina:'https://build.nvidia.com/mistralai/mistral-large-4-1t-a52b'},
 {id:'z-ai/glm-5.2',nome:'GLM 5.2 (Z.ai, campo anterior)',pagina:'https://build.nvidia.com/z-ai/glm-5.2'},
];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// Showroom vivo (decisão do Gustavo, 11/12/2026): pôr todas e
// atualizar constantemente — sem inventar. Fonte oficial única:
// build.nvidia.com/models + página do modelo com ID exato no
// payload. Checagem periódica PROPOSTA: semanal, manual/cron fora
// da página; gera diff, humano aprova, só então entra. Modelo que
// some do catálogo é MARCADO sumiu, nunca apagado em silêncio.
// Nada busca rede na abertura da Sala (celular leve, sem gasto).
export const NVIDIA_CATALOGO_META={
  fonte:NVIDIA_CATALOGO_URL,
  conferidoEm:'2026-12-15',
  checagemPropostaDias:7,
  cacheChave:'sala-nvidia-catalogo-v1',
  cacheMaxBytes:32768,
};
const ID_RE=/^[\w.-]+\/[\w.-]+$/;
const DATA_RE=/^\d{4}-\d{2}-\d{2}$/;
export function validarModeloNVIDIA(m){
  const erros=[];
  if(!m||typeof m!=='object')return{ok:false,erros:['não é objeto']};
  if(!ID_RE.test(String(m.id||'')))erros.push('id fora do formato dono/modelo');
  if(!String(m.nome||'').trim())erros.push('sem nome');
  if(!String(m.pagina||'').startsWith('https://build.nvidia.com/'))erros.push('página fora da fonte oficial');
  if(m.status&&!['ativo','sumiu'].includes(m.status))erros.push('status inválido');
  if(m.conferidoEm&&!DATA_RE.test(m.conferidoEm))erros.push('conferidoEm inválido');
  return{ok:!erros.length,erros};
}
const porId=lista=>new Map((lista||[]).map(m=>[m.id,m]));
export function diffCatalogoNVIDIA(atual,candidato){
  const a=porId(atual),c=porId(candidato);
  const novos=[],sumiram=[],voltaram=[],mudaram=[],rejeitados=[];
  for(const m of candidato||[]){
    const v=validarModeloNVIDIA(m);
    if(!v.ok){rejeitados.push({id:String(m?.id||'?'),erros:v.erros});continue;}
    const velho=a.get(m.id);
    if(!velho)novos.push(m);
    else if(velho.status==='sumiu')voltaram.push(m);
    else if(velho.nome!==m.nome||velho.pagina!==m.pagina)mudaram.push({id:m.id,de:{nome:velho.nome,pagina:velho.pagina},para:{nome:m.nome,pagina:m.pagina}});
  }
  for(const m of atual||[])if(m.status!=='sumiu'&&!c.has(m.id))sumiram.push(m);
  return{novos,sumiram,voltaram,mudaram,rejeitados};
}
// Humano aprova o diff: só entra novo aprovado, só marca sumido
// aprovado. Sem aprovação, catálogo fica como está. Nunca apaga.
export function aplicarDiffAprovadoNVIDIA(atual,candidato,{aprovarNovos=[],aprovarSumidos=[],hoje=''}={}){
  const diff=diffCatalogoNVIDIA(atual,candidato);
  const okNovos=new Set(aprovarNovos),okSumidos=new Set(aprovarSumidos);
  const saida=(atual||[]).map(m=>okSumidos.has(m.id)&&diff.sumiram.some(s=>s.id===m.id)
    ?{...m,status:'sumiu',sumiuEm:hoje||m.sumiuEm||''}:{...m});
  for(const m of diff.novos)if(okNovos.has(m.id))saida.push({...m,status:'ativo'});
  for(const m of diff.voltaram)if(okNovos.has(m.id)){
    const i=saida.findIndex(x=>x.id===m.id);
    if(i>=0)saida[i]={...saida[i],...m,status:'ativo'};
  }
  return{modelos:saida,diff};
}
// Cache leve pro celular: só id/nome/página/status, teto de bytes.
export function serializarCatalogoNVIDIA(modelos=NVIDIA_MODELOS){
  const compacto=(modelos||[]).map(m=>[m.id,m.nome,m.pagina,m.status==='sumiu'?0:1]);
  const texto=JSON.stringify(compacto);
  const bytes=new TextEncoder().encode(texto).length;
  if(bytes>NVIDIA_CATALOGO_META.cacheMaxBytes)throw new Error('catálogo grande demais pro cache leve: '+bytes+' bytes');
  return texto;
}
export function desserializarCatalogoNVIDIA(texto){
  const bruto=JSON.parse(String(texto||'[]'));
  if(!Array.isArray(bruto))throw new Error('cache de catálogo inválido');
  const modelos=bruto.map(([id,nome,pagina,ativo])=>({id,nome,pagina,status:ativo?'ativo':'sumiu'}));
  for(const m of modelos){const v=validarModeloNVIDIA(m);if(!v.ok)throw new Error('cache com modelo inválido: '+m.id);}
  return modelos;
}
export function buscarModelosNVIDIA(q='',modelos=NVIDIA_MODELOS,{incluirSumidos=false}={}){
  const base=(modelos||[]).filter(m=>incluirSumidos||m.status!=='sumiu');
  const t=norm(q).trim(); if(!t)return[...base];
  return base.filter(m=>norm(m.id+' '+m.nome).includes(t));
}
export function modeloNVIDIAConferido(id,modelos=NVIDIA_MODELOS){
  return (modelos||[]).some(m=>m.id===String(id||'').trim()&&m.status!=='sumiu');
}
