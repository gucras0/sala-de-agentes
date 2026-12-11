// Transporte como interface (labs107): orquestração (planner/
// executor/recorder) não sabe se a fala vai pro DOM, pra memória
// do teste ou, um dia, pra IRC. Hoje só DOM é transporte ligado.
// IRC aqui é DESENHO desligado: sem socket, sem servidor/cloud
// novo, sem madame autônoma no Libera — isso exige permissão da
// equipe pedida pela pessoa nas próprias palavras (ver irc.js).
// Nada de código copiado de Parley/Pantalk/Zchat/AgentChat/
// Muaddib/Smalltalk: só a ideia transporte≠orquestração,
// reimplementada aqui.
import { ircAiLines } from './irc.js?v=labs137';

// Interface: {tipo, ligado, enviar(autor,texto,kind), mensagens()}
// DOM: chat.js injeta o say real (log+render+storage ficam lá).
export function criarTransporteDom(enviar){
  if(typeof enviar!=='function')throw new Error('transporte DOM sem enviar injetado');
  return {tipo:'dom',ligado:true,
    enviar:(autor,texto,kind='humano')=>enviar(autor,texto,kind),
    mensagens:()=>null}; // histórico mora no chat.js, como antes
}
// Memória: laboratório/teste, zero rede, zero DOM.
export function criarTransporteMemoria(){
  const lista=[];
  return {tipo:'memoria',ligado:true,
    enviar:(autor,texto,kind='humano')=>{lista.push({author:autor,text:texto,kind});},
    mensagens:()=>lista.slice()};
}
// IRC desligado: prepara linhas saneadas [IA] pra conferência,
// mas enviar() recusa — nenhuma conexão sai daqui. Ligar exige
// permissão explícita da equipe da rede + humano administrador
// presente + teto/Parar tudo, fora deste módulo.
export function criarTransporteIrcDesligado(){
  return {tipo:'irc',ligado:false,
    preparar:(texto)=>ircAiLines(texto),
    enviar:()=>{throw new Error('IRC desligado: sem permissão da equipe da rede, nenhuma madame entra no canal');},
    mensagens:()=>[]};
}
export function validarTransporte(t){
  return !!t&&typeof t.enviar==='function'&&typeof t.mensagens==='function'
    &&typeof t.tipo==='string'&&typeof t.ligado==='boolean';
}
