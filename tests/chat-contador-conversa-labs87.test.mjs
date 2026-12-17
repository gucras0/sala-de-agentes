// Contador de chamadas/rodadas ao lado da conversa (Gustavo
// 11/12/2026 05:47): número visível derivado do estado real.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAT_VERSION, textoContadorConversa } from '../assets/chat.js';

assert.match(CHAT_VERSION,/^labs\d+$/);

// Planejado: logadas × rodadas, cortado pelo teto.
assert.equal(textoContadorConversa({logadas:3,rodadas:2,teto:6}),
  '📞 Vai fazer até 6 chamada(s) · 3 madame(s) × 2 rodada(s) · teto 6');
assert.equal(textoContadorConversa({logadas:9,rodadas:2,teto:6}),
  '📞 Vai fazer até 6 chamada(s) · 9 madame(s) × 2 rodada(s) · teto 6');
assert.equal(textoContadorConversa({logadas:1,rodadas:1,teto:6}),
  '📞 Vai fazer até 1 chamada(s) · 1 madame(s) × 1 rodada(s) · teto 6');
// Sem logada: honesto, sem inventar chamada.
assert.match(textoContadorConversa({logadas:0,rodadas:2,teto:6}), /nenhuma madame logada/);
// Rodando e feito: sessão real.
assert.equal(textoContadorConversa({modo:'rodando',chamadas:3,planejadas:6,rodadaAtual:1,rodadas:2,teto:6,agentes:3}),
  '📞 Chamadas 3 de 6 · rodada 1 de 2 · teto 6 · 3 madame(s)');
assert.equal(textoContadorConversa({modo:'feito',chamadas:6,planejadas:6,rodadaAtual:2,rodadas:2,teto:6,agentes:3}),
  '📞 Chamadas feitas 6 de 6 · rodada 2 de 2 · teto 6 · 3 madame(s)');
// Parado no meio: número real, rodada real.
assert.match(textoContadorConversa({modo:'feito',chamadas:2,planejadas:6,rodadaAtual:1,rodadas:2,teto:6,agentes:3}),
  /Chamadas feitas 2 de 6 · rodada 1 de 2/);

// Na tela: logo acima da caixa da conversa, grande, aria-live.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const iCont = html.indexOf('id="contador-conversa"');
const iLog = html.indexOf('id="chatlog"');
assert.ok(iCont > 0 && iLog > iCont, 'contador acima do chatlog');
assert.match(html, /id="contador-conversa" aria-live="polite"/);
assert.match(html, /#contador-conversa|contador-conversa"[^>]*font-size:1\.3em/);

// Atualiza ao vivo: abrir, cada chamada, rodada, parar, limpar,
// mudar rodadas/teto e logadas (renderPool).
const js = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
for (const s of ['atualizarContador()', "contadorModo='rodando'", "contadorModo=calls>0?'feito':'planejado'",
  'sessao.rodada=r+1', "for(const id of ['rounds','maxcalls'])",
  "log=[]; sessao={}; sessaoDestaPagina=false; inicioLogAbertura=0; ultimaChamadaSala={provedor:'desconhecido',modelo:'desconhecido'}; humanoPendente=null; logEditado=false; contadorModo='planejado'"])
  assert.ok(js.includes(s), s);
assert.ok((js.match(/atualizarContador\(\)/g) || []).length >= 8, 'atualiza em vários pontos');

console.log('chat-contador-conversa-labs102 OK');
