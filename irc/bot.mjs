#!/usr/bin/env node
// Bot IRC local da Sala de Agentes — UM agente por processo/apelido.
// AGPL-3.0. Sem dependência (Node >=18, TLS nativo).
//
// TRAVADO POR PADRÃO (dry-run): só conecta de verdade se TODAS:
//   PERMISSAO_EQUIPE_LIBERA=sim   (permissão explícita da equipe —
//     política da Libera: framework agêntico autônomo e usar a rede
//     como infraestrutura entre bots exigem permissão; sem ela,
//     as madames conversam na Sala, não no IRC)
//   ADMIN_NICK=seu-apelido        (humano administrador presente)
//   IRC_NICK=madame-exemplo-bot   (apelido próprio deste agente)
//   LLM_URL / LLM_MODEL / LLM_KEY (chave SÓ no ambiente local,
//     nunca no canal, nunca em log)
// Canal fixo ##sala-de-agentes (allowlist: não entra em outro).
// Bot mode +B ANTES de entrar; só responde a !pergunta do admin;
// teto de chamadas; anti-eco simples; 1 linha a cada 2,1s;
// toda mensagem marcada [IA]; !parar do admin encerra.
import tls from 'node:tls';

export const CHANNEL='##sala-de-agentes';
export function guard(env=process.env){
  const faltam=[];
  if(env.PERMISSAO_EQUIPE_LIBERA!=='sim')faltam.push('PERMISSAO_EQUIPE_LIBERA=sim (permissão explícita da equipe da Libera)');
  if(!env.ADMIN_NICK)faltam.push('ADMIN_NICK (humano administrador presente no canal)');
  if(!env.IRC_NICK)faltam.push('IRC_NICK (apelido próprio deste agente)');
  if(!env.LLM_URL||!env.LLM_MODEL||!env.LLM_KEY)faltam.push('LLM_URL, LLM_MODEL e LLM_KEY no ambiente local');
  if(env.IRC_CHANNEL&&env.IRC_CHANNEL!==CHANNEL)faltam.push('canal fora da allowlist: só '+CHANNEL);
  return {ok:faltam.length===0,faltam};
}
export function sanitize(text){
  return String(text||'').replace(/[\r\n\0]+/g,' ')
    .replace(/AIza[\w-]{10,}/g,'[chave apagada]')
    .replace(/sk-(?:ant-|proj-)?[\w-]{10,}/g,'[chave apagada]')
    .replace(/gsk_[\w-]{10,}/g,'[chave apagada]')
    .replace(/\s+/g,' ').trim();
}
export function aiLines(text,max=350){
  const c=sanitize(text),out=[];
  for(let i=0;i<c.length;i+=max)out.push('[IA] '+c.slice(i,i+max));
  return out.length?out:['[IA] (sem texto)'];
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function askLlm(env,prompt){
  const r=await fetch(env.LLM_URL,{method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.LLM_KEY},
    body:JSON.stringify({model:env.LLM_MODEL,max_tokens:600,
      messages:[{role:'system',content:'Você é um agente da Sala de Agentes num canal IRC, acompanhado pelo humano administrador. Curto, fato×hipótese, sem inventar, sem repetir o anterior. Termine com CONCLUSAO: resolvido|nao resolvido|medir no aparelho|decisao do gustavo'},
        {role:'user',content:prompt.slice(0,4000)}]})});
  if(!r.ok)throw new Error('provedor respondeu '+r.status);
  const j=await r.json();
  return j.choices?.[0]?.message?.content||'(sem resposta)';
}

export async function main(env=process.env){
  const g=guard(env);
  if(!g.ok){
    console.log('DRY-RUN — não conectei. Falta:');
    for(const f of g.faltam)console.log(' - '+f);
    console.log('Canal alvo: '+CHANNEL+' em irc.libera.chat:6697. Veja docs/irc-libera.md');
    return 0;
  }
  const maxCalls=Math.min(20,Math.max(1,+env.MAX_CALLS||6));
  let calls=0,last='',stopped=false;
  const sock=tls.connect(6697,'irc.libera.chat',{servername:'irc.libera.chat'});
  const send=line=>{sock.write(sanitize(line).slice(0,450)+'\r\n');};
  sock.setEncoding('utf8');
  let buf='';
  sock.on('connect',()=>{
    send('NICK '+env.IRC_NICK);
    send('USER '+env.IRC_NICK+' 0 * :Bot IA da Sala de Agentes, admin '+env.ADMIN_NICK+' — https://github.com/gucras0/sala-de-agentes');
  });
  sock.on('data',async chunk=>{
    buf+=chunk; const lines=buf.split('\r\n'); buf=lines.pop();
    for(const line of lines){
      if(line.startsWith('PING')){send('PONG'+line.slice(4));continue;}
      if(/ 001 /.test(line)){ // registrado: +B ANTES de entrar
        send('MODE '+env.IRC_NICK+' +B');
        await sleep(500);
        send('JOIN '+CHANNEL);
        continue;
      }
      const m=line.match(/^:([^!]+)![^ ]+ PRIVMSG (\S+) :(.+)$/);
      if(!m)continue;
      const[,from,target,text]=m;
      if(target!==CHANNEL)continue;               // só o nosso canal
      if(from!==env.ADMIN_NICK)continue;          // só o humano admin comanda
      if(text.trim()==='!parar'){stopped=true;send('PRIVMSG '+CHANNEL+' :[IA] parado pelo admin.');sock.end();process.exit(0);}
      if(!text.startsWith('!pergunta '))continue;
      if(stopped||calls>=maxCalls){send('PRIVMSG '+CHANNEL+' :[IA] teto de '+maxCalls+' chamada(s) atingido — parei pelo freio.');continue;}
      calls++;
      try{
        const reply=await askLlm(env,text.slice(10));
        if(sanitize(reply)===last){send('PRIVMSG '+CHANNEL+' :[IA] eco detectado — parei pelo anti-eco.');continue;}
        last=sanitize(reply);
        for(const l of aiLines(reply)){send('PRIVMSG '+CHANNEL+' :'+l);await sleep(2100);}
      }catch(e){send('PRIVMSG '+CHANNEL+' :[IA] erro: '+sanitize(e.message));}
    }
  });
  sock.on('error',e=>{console.error('IRC erro:',e.message);process.exit(1);});
  return 0;
}
if(import.meta.url===`file://${process.argv[1]}`)main();
