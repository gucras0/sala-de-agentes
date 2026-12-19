// Confiabilidade leve, código próprio AGPL. Ideias gerais inspiradas
// na arquitetura pública do NASA F Prime (Apache-2.0): componentes,
// comandos nomeados, telemetria por canal, eventos com severidade,
// parâmetros validados e saúde. Nenhum código do F Prime copiado;
// nada pesado roda no aparelho: filas e registros têm limite fixo.
const limpar=v=>{
 if(typeof v==='string')return v.replace(/(sk-or-v1-|sk-|ghp_|github_pat_|AIza|ya29\.)[A-Za-z0-9_\-]{8,}/g,'[segredo removido]').slice(0,500);
 if(Array.isArray(v))return v.slice(0,20).map(limpar);
 if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).slice(0,30).map(([k,x])=>[k,limpar(x)]));
 return v;
};
export function criarBarramento({limiteEventos=50,timeoutMs=30000,agora=()=>Date.now()}={}){
 const componentes=new Map(),canais=new Map(),parametros=new Map(),eventos=[];let seq=0;
 const evento=(severidade,componente,mensagem)=>{
  const e={quando:agora(),severidade,componente,mensagem:limpar(String(mensagem))};
  eventos.push(e);while(eventos.length>limiteEventos)eventos.shift();return e;
 };
 return{
  registrar(nome,{comandos={},saude=null}={}){
   if(!nome||componentes.has(nome))throw new Error('componente inválido ou duplicado: '+nome);
   componentes.set(nome,{comandos,saude,estado:'pronto',falhas:0});evento('info',nome,'registrado');},
  async despachar(componente,comando,args={}){
   const n=++seq,c=componentes.get(componente),fn=c?.comandos?.[comando];
   if(!fn){evento('aviso',componente,'comando recusado: '+comando);
    return{seq:n,componente,comando,estado:'recusado',erro:'comando não registrado'};}
   c.estado='trabalhando';evento('info',componente,'comando '+comando+' #'+n);
   try{
    const resultado=await Promise.race([Promise.resolve().then(()=>fn(limpar(args))),
     new Promise((_,rej)=>setTimeout(()=>rej(Object.assign(new Error('tempo esgotado'),{codigo:'expirou'})),timeoutMs))]);
    c.estado='pronto';evento('info',componente,'concluído '+comando+' #'+n);
    return{seq:n,componente,comando,estado:'concluido',resultado:limpar(resultado)};
   }catch(e){
    const expirou=e?.codigo==='expirou';c.estado=expirou?'expirou':'falha';c.falhas++;
    evento(expirou?'aviso':'falha',componente,comando+' #'+n+': '+(e?.message||e));
    return{seq:n,componente,comando,estado:expirou?'expirou':'falhou',erro:limpar(String(e?.message||e))};
   }},
  telemetria(canal,valor){const t={canal,valor:limpar(valor),quando:agora()};canais.set(canal,t);return t;},
  canal:nome=>canais.get(nome)||null,
  canais:()=>[...canais.values()],
  evento,eventos:()=>[...eventos],
  parametro(nome,definicao){
   if(definicao){parametros.set(nome,{...definicao,valor:definicao.padrao});return definicao.padrao;}
   return parametros.get(nome)?.valor;},
  definirParametro(nome,valor){
   const p=parametros.get(nome);if(!p)throw new Error('parâmetro não registrado: '+nome);
   if((p.min!=null&&valor<p.min)||(p.max!=null&&valor>p.max))
    throw new Error('parâmetro '+nome+' fora da faixa '+p.min+'..'+p.max);
   p.valor=valor;evento('info','parametros',nome+'='+valor);return valor;},
  saude(){return[...componentes.entries()].map(([nome,c])=>{
   let ok=c.estado!=='falha';try{if(c.saude)ok=!!c.saude();}catch{ok=false;}
   return{componente:nome,estado:ok?'ok':'falha',falhas:c.falhas};});},
 };
}
