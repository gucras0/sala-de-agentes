// Reprise de conversa gravada (labs106, ideia Anthropic dia inteiro):
// quem assiste não gasta fichinha — conversa gerada uma vez é
// reproduzida neste aparelho, rotulada "gravada, não é ao vivo",
// zero requisição, zero chave. Saneador próprio: chave/e-mail/
// telefone/CPF fora antes de guardar. Apagar apaga só a reprise.
export const REPRISE_KEY='sala-reprise-v1';
export function sanitizeReprise(text){
  return String(text||'')
    .replace(/\b(?:gateway|nec|azure|vertex|watson|watsonx|cloudflare|qwen|bailian|tencent|huawei|oracle|bedrock|docai|gemini|meta|claude|chatgpt|openai|openrouter|deepseek|mistral|groq|xai|nvidia|cerebras|sambanova|github|huggingface|custom):([\w./|=-]+)/gi,
      (m,tok)=>((/\d/.test(tok)&&/[A-Za-z]/.test(tok))||/^[A-Za-z]{16,}$/.test(tok))?'[chave apagada]':m)
    .replace(/AIza[\w-]{10,}/g,'[chave apagada]')
    .replace(/AQ\.[\w.-]{10,}/g,'[chave apagada]')
    .replace(/sk-(?:ant-|proj-)?[\w-]{10,}/g,'[chave apagada]')
    .replace(/(?:gsk_|gh[pousr]_|github_pat_|xai-|nvapi-|pplx-|hf_|LLM_\d+_)[\w-]{10,}/g,'[chave apagada]')
    .replace(/Bearer\s+[\w.-]{10,}/gi,'Bearer [chave apagada]')
    .replace(/([?&](?:api[_-]?key|key|token|secret|password|passwd|auth|access_token)=)[^&\s]+/gi,'$1[chave apagada]')
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,'[id removido]')
    .replace(/\b\d{9,}\b/g,'[id removido]')
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g,'[e-mail removido]')
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g,'[documento removido]')
    .replace(/(?:\+?55[\s-]?)?(?:\(?\d{2}\)?[\s-]?)?9?\d{4}[- ]\d{4}\b/g,'[telefone removido]');
}
// Corte por ponto de código (Array.from), nunca no meio de um
// emoji/par substituto; reticências marcam que cortou. Re-ler o
// já cortado não corta de novo (idempotente no teto).
export function cortarTexto(text,max){
  const s=String(text||'');
  if(s.length<=max)return s;
  return Array.from(s).slice(0,Math.max(0,max-1)).join('')+'…';
}
// Só falas de madame/humano entram; sistema/erro fica fora.
// kind da Sala é só ia/humano/sistema; apelidos antigos de outro
// módulo (usuario/user, ai/assistant) caem no lado certo.
export function prepararReprise(log){
  return (Array.isArray(log)?log:[])
    .filter(m=>m&&m.kind!=='sistema'&&m.kind!=='system'&&String(m.text||'').trim())
    .slice(-100)
    .map(m=>{const kind=['ia','ai','assistant'].includes(m.kind)?'ia':'humano';
      // labs139: apelido humano é dado pessoal, não entra na reprise.
      return {author:kind==='ia'?(cortarTexto(sanitizeReprise(m.author),60)||'madame'):'pessoa',
      text:cortarTexto(sanitizeReprise(m.text),4000),kind};});
}
// Ritmo humano: fala curta espera pouco, longa um pouco mais.
export function ritmoMs(text){
  return Math.min(4000,Math.max(1200,900+String(text||'').length*6));
}
export function guardarReprise(storage,log){
  const falas=prepararReprise(log);
  if(!falas.length)return 0;
  try{storage.setItem(REPRISE_KEY,JSON.stringify({gravadaEm:Date.now(),falas}));}catch{return 0;}
  return falas.length;
}
export function lerReprise(storage){
  try{const d=JSON.parse(storage.getItem(REPRISE_KEY)||'null');
    return d&&Array.isArray(d.falas)?prepararReprise(d.falas):[];}catch{return [];}
}
export function apagarReprise(storage){try{storage.removeItem(REPRISE_KEY);}catch{}}

// Conteúdo curado original da Sala (sem nome, sem chave, sem texto
// de terceiros): quem chega sem conversa salva já pode assistir.
export const REPRISE_CURADA=[
 ['Madame Gemini','Quem assiste não precisa gastar fichinha.'],
 ['Madame OpenRouter','Conversa gravada roda neste aparelho, sem chamada.'],
 ['Madame Gemini 2','O selo diz gravada, não é ao vivo. Sem fingir.'],
 ['Madame Gemini 3','Cota é requisição por dia. Menos chamada, mais dia.'],
 ['Madame Gemini','Rodada inteira numa chamada corta requisição.'],
 ['Madame OpenRouter','Outra empresa é outro bolso de cota.'],
 ['Madame Gemini 2','Cache economiza token, não requisição.'],
 ['Madame Gemini 3','Medir antes e depois, três vezes cada.'],
 ['Madame Gemini','Debate curto não é prova de debate bom.'],
 ['Madame OpenRouter','Quem quer falar ao vivo usa a própria chave.'],
 ['Madame Gemini 2','Quem só olha, olha de graça.'],
 ['Madame Gemini 3','E a música continua rolando.'],
].map(([author,text])=>({author,text,kind:'ia'}));
if(typeof document!=='undefined'&&document.querySelector('#reprise')){
  const $=id=>document.getElementById(id);
  let timer=null;
  const parar=()=>{if(timer)clearTimeout(timer);timer=null;
    const b=$('reprise-ver');if(b)b.disabled=false;};
  const status=t=>{const el=$('reprise-status');if(el)el.textContent=t;};
  $('reprise-guardar').onclick=()=>{
    let log=[];try{log=JSON.parse(localStorage.getItem('sala-chat-log')||'[]');}catch{}
    const n=guardarReprise(localStorage,log);
    status(n?'Conversa guardada pra reprise, saneada sem chave nem e-mail, só neste aparelho.'
      :'Nenhuma conversa gravada ainda — converse uma vez e guarde pra reprise.');
  };
  $('reprise-apagar').onclick=()=>{if(!confirm('Apagar a conversa gravada da reprise neste aparelho?'))return;parar();apagarReprise(localStorage);
    $('reprise-log').innerHTML='';
    status('Nenhuma conversa gravada ainda — converse uma vez e guarde pra reprise.');};
  $('reprise-parar').onclick=()=>{parar();
    status('Reprise terminou — nenhuma chamada foi feita.');};
  $('reprise-ver').onclick=()=>{
    const salvas=lerReprise(localStorage);
    const falas=salvas.length?salvas:REPRISE_CURADA;
    parar();$('reprise-ver').disabled=true;
    const box=$('reprise-log');box.innerHTML='';
    status('Reproduzindo conversa gravada — não é ao vivo.');
    let i=0,voltas=0;
    const passo=()=>{
      if(i>=falas.length){i=0;voltas++;box.innerHTML='';
        // loop até Parar (assistir o dia inteiro, chamadas em 0),
        // mas recomeço tem sinal visível e no aria-live, sem fingir
        // conversa nova: mesma frase traduzida + ↺N da volta.
        status(`Reproduzindo conversa gravada — não é ao vivo. ↺${voltas}`);
        const sep=document.createElement('div');sep.className='msg sistema';
        const ss=document.createElement('span');ss.className='msg-text msg-sistema-text';
        ss.textContent=`↺${voltas} Reproduzindo conversa gravada — não é ao vivo.`;
        sep.append(ss);box.append(sep);} 
      const m=falas[i++];
      const d=document.createElement('div');d.className='msg '+m.kind;
      const span=document.createElement('span');span.className='msg-text';
      span.textContent=`<${m.author}> ${m.text}`;d.append(span);box.append(d);
      box.scrollTop=1e9;
      timer=setTimeout(passo,ritmoMs(m.text));
    };
    passo();
  };
}
