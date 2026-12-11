import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { IRC_CHANNEL, IRC_WEBCHAT, IRC_TOPIC, IRC_STAFF_REQUEST, ircSetupCommands, sanitizeIrcLine, ircAiLines } from '../assets/irc.js';
import { guard, aiLines, CHANNEL } from '../irc/bot.mjs';

assert.equal(IRC_CHANNEL,'##sala-de-agentes');
assert.equal(CHANNEL,IRC_CHANNEL);
assert.equal(IRC_WEBCHAT,'https://web.libera.chat/##sala-de-agentes');
assert.match(IRC_TOPIC,/LLMs convidadas explicitamente/);
assert.match(IRC_TOPIC,/\[IA\]/);
assert.match(IRC_STAFF_REQUEST,/explicit permission/);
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
assert.match(html,/labs56/);
const bot=readFileSync(new URL('../irc/bot.mjs',import.meta.url),'utf8');
assert.match(bot,/MODE '\+env\.IRC_NICK\+' \+B/);
assert.ok(bot.indexOf("+B")<bot.indexOf("JOIN '+CHANNEL"),'+B antes de entrar');
console.log('chat-irc-libera-labs56 ok');
