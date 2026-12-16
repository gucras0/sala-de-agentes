import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const html=readFileSync('chat.html','utf8'),chat=readFileSync('assets/chat.js','utf8'),
vis=readFileSync('assets/visitas.js','utf8'),sw=readFileSync('sw.js','utf8'),
i18n=readFileSync('assets/i18n-chat.js','utf8'),ru=JSON.parse(readFileSync('assets/i18n-chat/ru.json','utf8'));
// primeira tela: tutorial de chave grátis sem caçar em Mais opções, string já traduzida
assert(html.includes('id="vazio-tutorial"')&&chat.includes('vazio-tutorial'));
assert(ru['🔑 Tutorial de chave de cada madame — grátis, trial ou paga, sem mentir']?.includes('бесплатно'));
// demo começa ao tocar; estado vazio compacto
assert(chat.includes("scrollIntoView({block:'start'});demoPlay()"));
assert(html.includes('#chatlog:has(#estado-vazio){height:auto'));
// decisão Gustavo 16/12: música sempre funcionando (sem freio
// save-data); contador de visitas segue respeitando save-data
assert(!chat.includes('cn.saveData')&&vis.includes('cn.saveData'));
// offline: i18n do chat no pré-cache; seletor de língua legível sem dicionário
assert(sw.includes('i18n-chat.js?v=${VERSION}'));
assert(i18n.includes('Язык'));
assert(/labs\d+/.test(html)&&/CHAT_VERSION='labs\d+'/.test(chat));
console.log('russo sem ajuda labs102 ok');
