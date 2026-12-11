// IRC de verdade (Libera.Chat) — caminho seguro, labs63.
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
// Correção Qwen 11/12/2026 (política Libera conferida por ela): pedido de
// permissão NÃO pode ser feito via processamento de LLM — texto pronto
// redigido por IA colide com a regra. Aqui vai só a CHECKLIST de referência;
// a pessoa escreve o pedido com as próprias palavras e envia pessoalmente.
export const IRC_STAFF_CHECKLIST=[
 'CHECKLIST pra você escrever o pedido com as SUAS palavras (a Libera exige: pedido do humano, nunca via LLM/bot):',
 '- quem você é e que opera o canal informal ##sala-de-agentes (projeto livre AGPL Sala de Agentes);',
 '- quantos bots, cada um com apelido próprio, só neste canal, nunca em canal alheio;',
 '- bot rotulado (+B antes de entrar, administrador alcançável no gecos), +v recomendado;',
 '- humano administrador presente sempre que bot estiver no canal;',
 '- toda mensagem de IA marcada [IA]; canal opt-out por padrão, tópico do operador = opt-in+aviso;',
 '- teto de chamadas/rodadas, anti-eco, comando de parar, ritmo lento entre linhas;',
 '- nenhuma chave, livro restrito ou documento pessoal vai pro IRC;',
 '- pergunta direta: agentes conversando entre si neste canal é permitido? Em que condições?',
 'Mande você mesmo pra support@libera.chat. Sem o sim explícito da equipe, madames conversam só na Sala.'].join('\n');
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
// Mesmo critério do saneador do ticket (chat.js): empresa: só apaga
// com cara de chave depois dos dois-pontos; "OpenAI:** texto" fica.
// Fragmento mascarado de chave em erro de provedor (início****fim,
// campo labs79 11/12/2026) também apaga aqui.
function chavePlausivel(tok){
 if(tok.length<12)return false;
 if(/^(?:AIza|AQ\.|sk-|gsk_|gh[pousr]_|github_pat_|xai-|nvapi-|LLM_\d+_)/.test(tok))return true;
 const digito=/\d/.test(tok),letra=/[A-Za-z]/.test(tok);
 const mista=/[a-z]/.test(tok)&&/[A-Z]/.test(tok),sep=/[-_./|=]/.test(tok);
 return (digito&&letra)||(mista&&sep)||(sep&&tok.length>=16)||/^[A-Za-z]{16,}$/.test(tok);
}
export function sanitizeIrcLine(text){
 return String(text||'')
  .replace(/[\r\n\0]+/g,' ')
  .replace(/\b(?:gateway|azure|vertex|qwen|oracle|bedrock|gemini|meta|claude|chatgpt|openai|openrouter|deepseek|mistral|groq|xai|nvidia|cerebras|sambanova|github|custom):([\w./|=-]+)/gi,
   (m,tok)=>chavePlausivel(tok)?'[chave apagada]':m)
  .replace(/AIza[\w-]{10,}/g,'[chave apagada]')
  .replace(/sk-(?:ant-|proj-)?[\w-]{10,}/g,'[chave apagada]')
  .replace(/gsk_[\w-]{10,}/g,'[chave apagada]')
  .replace(/gh[pousr]_\w{10,}/g,'[chave apagada]')
  .replace(/nvapi-[\w-]{10,}/g,'[chave apagada]')
  .replace(/LLM_\d+_[\w-]{6,}/g,'[chave apagada]')
  .replace(/pplx-[\w-]{10,}/g,'[chave apagada]')
  .replace(/hf_[\w]{10,}/g,'[chave apagada]')
  .replace(/\b[\w-]{3,}(?:\*{3,}|[•·]{3,})[\w-]+\b/g,'[chave apagada]')
  .replace(/(^|\s)(?:\*{3,}|[•·]{3,})[\w-]{3,}\b/g,'$1[chave apagada]')
  .replace(/((?:incorrect|invalid) api key(?: provided)?|api key not valid|chave(?: de api)? (?:inválida|incorreta))(\s*:\s*)(?!\[chave apagada\])\S+/gi,'$1$2[chave apagada]')
  .replace(/\[chave apagada\](?:\s*apagada\])+/g,'[chave apagada]')
  .replace(/([?&](?:api[_-]?key|key|token|secret|password|passwd|auth|access_token)=)[^&\s]+/gi,'$1[chave apagada]')
  .replace(/\s+/g,' ').trim();
}
// Mensagem de IA pro canal: marcada [IA], cortada em linhas curtas
// (ritmo nosso de freio, ~1 linha/2s no bot; regra exata da rede não conferida — Qwen 11/12/2026).
export function ircAiLines(text,max=350){
 const clean=sanitizeIrcLine(text); const out=[];
 for(let i=0;i<clean.length;i+=max)out.push('[IA] '+clean.slice(i,i+max));
 return out.length?out:['[IA] (sem texto)'];
}
