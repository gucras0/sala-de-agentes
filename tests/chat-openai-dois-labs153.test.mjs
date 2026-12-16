// labs158: Gustavo mandou pôr os dois modelos OpenAI visíveis e
// nomeados — Astra atual padrão e Luna opção barata. Docs oficiais
// OpenAI conferidas em 15/12/2026: gpt-6.3-astra US$ 8/US$ 40 por
// 1M tokens; gpt-6-luna US$ 0,10/US$ 0,50; os dois sem nível grátis
// (Free não suportado), exigem saldo pago, fora da rotação grátis.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROVIDERS } from '../assets/escola.js';
import { MODELOS_OPENAI, avisoOpenAIConfirmacao } from '../assets/chat.js';

assert.equal(PROVIDERS.chatgpt.tiers.mid, 'gpt-6.3-astra', 'Astra atual é o padrão');
assert.equal(PROVIDERS.chatgpt.tiers.strong, 'gpt-6.3-astra');
assert.equal(PROVIDERS.chatgpt.tiers.cheap, 'gpt-6-luna', 'Luna é a opção barata');
assert.equal(PROVIDERS.chatgpt.cartao, true, 'os dois exigem saldo pago: fora da rotação grátis');

assert.equal(MODELOS_OPENAI.length, 2, 'os dois modelos nomeados');
const astra = MODELOS_OPENAI.find(m => m.id === 'gpt-6.3-astra');
const luna = MODELOS_OPENAI.find(m => m.id === 'gpt-6-luna');
assert.ok(astra && /Astra/.test(astra.nome) && astra.padrao === true, 'Astra nomeado e padrão');
assert.ok(luna && /Luna/.test(luna.nome) && /barat/i.test(luna.nome + luna.nota), 'Luna nomeada barata');
assert.match(astra.preco, /8/); assert.match(astra.preco, /40/);
assert.match(luna.preco, /0,10/); assert.match(luna.preco, /0,50/);

// Aviso curto antes da confirmação: modelo, preço e saldo, dentro
// do teto; sem OpenAI na rodada, nenhum aviso inventado.
const avisoAstra = avisoOpenAIConfirmacao([{ provider: 'chatgpt', nick: 'Madame OpenAI', model: 'gpt-6.3-astra' }], 13);
assert.match(avisoAstra, /Astra/); assert.match(avisoAstra, /gpt-6\.3-astra/);
assert.match(avisoAstra, /US\$ 8/); assert.match(avisoAstra, /US\$ 40/);
assert.match(avisoAstra, /saldo pago|sem nível grátis/i);
assert.match(avisoAstra, /teto de 13/);
const avisoLuna = avisoOpenAIConfirmacao([{ provider: 'chatgpt', nick: 'Madame OpenAI', model: 'gpt-6-luna' }], 13);
assert.match(avisoLuna, /Luna/); assert.match(avisoLuna, /0,10/); assert.match(avisoLuna, /0,50/);
assert.match(avisoLuna, /saldo pago|sem nível grátis/i);
assert.equal(avisoOpenAIConfirmacao([{ provider: 'gemini', model: 'gemini-4-hydrogen' }], 13), '');

// Tela: seletor visível com os dois, Astra selecionado, Luna nomeada
// barata, preço e saldo escritos no campo Madame OpenAI.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.match(html, /<select class="agent-model" data-provider="chatgpt"/, 'seletor de modelo OpenAI visível');
assert.match(html, /<option value="gpt-6\.3-astra" selected>[^<]*Astra/, 'Astra padrão selecionado');
assert.match(html, /<option value="gpt-6-luna">[^<]*Luna[^<]*barat/i, 'Luna opção barata nomeada');
assert.match(html, /US\$ 8 entrada \/ US\$ 40 saída/);
assert.match(html, /US\$ 0,10 entrada \/ US\$ 0,50 saída/);
assert.match(html, /sem nível grátis/i);
assert.ok(!/gpt-6\.2-astra/.test(html), 'Astra velho não fica como atual na tela');

// Confirmação da conversa inclui o aviso antes de gastar.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /avisoOpenAIConfirmacao\(/, 'aviso entra na confirmação');
console.log('chat-openai-dois-labs160 ok');
