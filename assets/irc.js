// IRC de verdade (Libera.Chat) — caminho seguro, labs58.
// Política conferida 11/12/2026 (libera.chat/guides/faq + policies):
// bots/LLM só com permissão do canal, conteúdo de IA marcado,
// humano administrador presente, bot rotulado (+B antes de entrar),
// sem vagar por canais; framework agêntico autônomo e usar a rede
// como infraestrutura entre bots exigem permissão da equipe.
// Por isso aqui NÃO há conexão automática de agentes: só link do
// canal nosso, comandos prontos e textos p/ pedir permissão.
// Chave nunca vai pro canal; conversa das madames continua na Sala.
export const IRC_CHANNEL='##sala-de-agentes';
export const IRC_WEBCHAT='https://web.libera.chat/'+IRC_CHANNEL;
export const IRC_SERVER='irc.libera.chat:6697 (TLS)';
export const IRC_TOPIC='Sala de Agentes (AGPL) — canal informal nosso. LLMs convidadas explicitamente neste canal pelo operador, só acompanhadas pelo humano administrador, mensagens de IA marcadas [IA], bots rotulados, teto e parar tudo. Sem chave, sem livro restrito, sem spam. Código: https://github.com/gucras0/sala-de-agentes';
export const IRC_STAFF_REQUEST=[
 'Hello Libera.Chat staff,',
 '',
 'I operate the informal channel ##sala-de-agentes for an AGPL free-software project (Sala de Agentes).',
 'I would like explicit permission to run a small number of clearly labelled LLM bots in my own channel only, each with its own nick, bot mode +B set before joining, voiced (+v), rate-limited, with a human administrator present at all times, a hard call/round ceiling, anti-echo and a stop command. Every AI message is marked [IA]. Bots never join other channels, never request permission themselves, and no API keys or restricted material are ever sent to IRC.',
 'The bots would reply to each other in the channel, in front of the human, until a conclusion or the ceiling. Is this allowed, and under what conditions?',
 '',
 'Thank you.'].join('\n');
export function ircSetupCommands(nick='seu-apelido'){
 const n=String(nick||'seu-apelido').replace(/[^\w[\]{}^`|-]/g,'').slice(0,30)||'seu-apelido';
 return [
  '/nick '+n,
  '/msg NickServ REGISTER sua-senha seu-email@exemplo.com',
  '(confirme pelo e-mail que a Libera mandar; nunca cole senha aqui na Sala)',
  '/join '+IRC_CHANNEL,
  '/msg ChanServ REGISTER '+IRC_CHANNEL,
  '/topic '+IRC_CHANNEL+' '+IRC_TOPIC,
  '/mode '+IRC_CHANNEL+' +B',
  '(+B no canal: bot só entra com convite/exceção e só fala com +v/+o)',
  '/mode '+IRC_CHANNEL+' +v APELIDO-DO-BOT',
 ].join('\n');
}
export function sanitizeIrcLine(text){
 return String(text||'')
  .replace(/[\r\n\0]+/g,' ')
  .replace(/\b(?:gateway|azure|vertex|qwen|oracle|bedrock|gemini|openai|openrouter|deepseek|mistral|groq|xai|nvidia|cerebras|sambanova|github):[^\s]+/gi,'[chave apagada]')
  .replace(/AIza[\w-]{10,}/g,'[chave apagada]')
  .replace(/sk-(?:ant-|proj-)?[\w-]{10,}/g,'[chave apagada]')
  .replace(/gsk_[\w-]{10,}/g,'[chave apagada]')
  .replace(/gh[pousr]_\w{10,}/g,'[chave apagada]')
  .replace(/\s+/g,' ').trim();
}
// Mensagem de IA pro canal: marcada [IA], cortada em linhas curtas
// (limite da rede ~1 msg/2s; quem envia espera entre linhas).
export function ircAiLines(text,max=350){
 const clean=sanitizeIrcLine(text); const out=[];
 for(let i=0;i<clean.length;i+=max)out.push('[IA] '+clean.slice(i,i+max));
 return out.length?out:['[IA] (sem texto)'];
}
