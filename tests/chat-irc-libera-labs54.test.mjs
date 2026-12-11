import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { IRC_CHANNEL, IRC_WEBCHAT, IRC_TOPIC, IRC_STAFF_CHECKLIST, ircSetupCommands, sanitizeIrcLine, ircAiLines } from '../assets/irc.js';
import { guard, aiLines, CHANNEL, config, peerShouldReply } from '../irc/bot.mjs';

assert.equal(IRC_CHANNEL,'##sala-de-agentes');
assert.equal(CHANNEL,IRC_CHANNEL);
assert.equal(IRC_WEBCHAT,'https://web.libera.chat/##sala-de-agentes');
assert.match(IRC_TOPIC,/LLMs convidadas explicitamente/);
assert.match(IRC_TOPIC,/\[IA\]/);
assert.match(IRC_STAFF_CHECKLIST,/SUAS palavras/); assert.match(IRC_STAFF_CHECKLIST,/nunca via LLM/); assert.doesNotMatch(IRC_STAFF_CHECKLIST,/I would like explicit permission/);
assert.match(ircSetupCommands('guca0'),/\/join ##sala-de-agentes/);
assert.match(ircSetupCommands('guca0'),/ChanServ REGISTER ##sala-de-agentes/);
assert.ok(!sanitizeIrcLine('chave sk-ant-abcdefghijklmnop fim').includes('sk-ant-'));
assert.ok(ircAiLines('oi').every(l=>l.startsWith('[IA] ')));
assert.ok(aiLines('oi').every(l=>l.startsWith('[IA] ')));
// bot travado sem permissão da equipe / admin / chave local
assert.equal(guard({}).ok,false);
assert.equal(guard({PERMISSAO_EQUIPE_LIBERA:'sim',ADMIN_NICK:'a',IRC_NICK:'b-bot',LLM_URL:'https://x',LLM_MODEL:'m',LLM_KEY:'k'}).ok,true);
assert.equal(guard({PERMISSAO_EQUIPE_LIBERA:'sim',ADMIN_NICK:'a',IRC_NICK:'b-bot',LLM_URL:'https://x',LLM_MODEL:'m',LLM_KEY:'k',IRC_CHANNEL:'#outro'}).ok,false);
// tela: link real, sem conexão automática de agente
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.match(html,/web\.libera\.chat\/##sala-de-agentes/);
assert.match(html,/labs101/);
const bot=readFileSync(new URL('../irc/bot.mjs',import.meta.url),'utf8');
assert.match(bot,/MODE '\+env\.IRC_NICK\+' \+B/);
assert.ok(bot.indexOf("+B")<bot.indexOf("JOIN '+c.channel"),'+B antes de entrar');
// servidor próprio: conversa entre pares liberada com freios; Libera recusa
const proprio={SERVIDOR_PROPRIO:'sim',MODO_CONVERSA:'sim',IRC_SERVER:'irc.exemplo.local',ADMIN_NICK:'g',IRC_NICK:'a-bot',PEERS:'b-bot',LLM_URL:'https://x',LLM_MODEL:'m',LLM_KEY:'k'};
assert.equal(guard(proprio).ok,true);
assert.equal(config(proprio).channel,'#sala-de-agentes');
assert.equal(peerShouldReply(config(proprio),proprio,'b-bot','[IA] hipótese'),true);
assert.equal(peerShouldReply(config(proprio),proprio,'b-bot','[IA] CONCLUSAO: resolvido'),false);
assert.equal(peerShouldReply(config(proprio),proprio,'estranho','[IA] oi'),false);
assert.equal(guard({...proprio,SERVIDOR_PROPRIO:''}).ok,false);
assert.equal(guard({PERMISSAO_EQUIPE_LIBERA:'sim',MODO_CONVERSA:'sim',ADMIN_NICK:'g',IRC_NICK:'a-bot',PEERS:'b-bot',LLM_URL:'https://x',LLM_MODEL:'m',LLM_KEY:'k'}).ok,false,'conversa autônoma recusada na Libera');
console.log('chat-irc-libera-labs101 ok');
