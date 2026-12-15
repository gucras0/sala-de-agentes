// Mula de código (Gustavo 11/12/2026 07:13): pacote determinístico,
// visível/editável, igual pra todas, sem token/chave/servidor.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { montarPacoteMula, linhaLogMula, MULA_LIMITES } from '../assets/mula-contexto.js';
import { CHAT_VERSION, chatPrompt, exportLogMarkdown } from '../assets/chat.js';

assert.match(CHAT_VERSION,/^labs\d+$/);
const pacote = montarPacoteMula({
  assunto: 'travou por high demand, o que faz?',
  ficha: 'FATO: 503 na parte 19/20',
  zip: { nomeZip: 'pacote.zip', arquivos: [{ nome: 'input.md', chars: 956 }], totalChars: 956, ignorados: [{}] },
  agentes: [{ nick: 'Madame Gemini' }, { nick: 'OpenRouter' }],
  rodadas: 3, teto: 9, planejadas: 9,
});
for (const s of ['PACOTE DA MULA', 'travou por high demand', 'pacote.zip', 'input.md (956 caracteres)',
  'Madame Gemini · OpenRouter', 'teto de 9 chamada(s)', 'fato × relato × hipótese × invenção', 'nenhuma posição quieta',
  'CONCLUSAO: resolvido | nao resolvido | medir no aparelho | decisao do gustavo', 'FIM DO PACOTE DA MULA'])
  assert.ok(pacote.includes(s), s);
assert.ok(pacote.length <= MULA_LIMITES.total + 80);
// Sem ZIP: honesto, não inventa arquivo.
assert.match(montarPacoteMula({ assunto: 'oi' }), /ZIP: nenhum colocado/);
// Corte marcado, nunca silencioso.
assert.match(montarPacoteMula({ assunto: 'x'.repeat(9000) }), /mula cortou aqui/);
// Igual pra todas: mesmo pacote entra no prompt de cada madame.
const p1 = chatPrompt([], 'Madame Gemini', '', '', '', null, '', pacote);
const p2 = chatPrompt([], 'OpenRouter', '', '', '', null, '', pacote);
assert.ok(p1.includes(pacote) && p2.includes(pacote));
// Log registra que entrou, sem despejar pacote/chave.
assert.match(linhaLogMula(pacote), /mula de código entrou: pacote de contexto de \d+ caracteres, igual pra todas/);
assert.match(linhaLogMula(''), /desligada/);
const log = exportLogMarkdown([], '', { versao: 'labs102', mulaChars: pacote.length });
assert.match(log, /Mula de contexto: \d+ caracteres, igual pra todas \(sem chave\)/);
// Na tela: caixa visível/editável + ligar/desligar + montar de novo.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const s of ['id="mula-contexto"', 'id="mula-usar" checked', 'id="mula-montar"', 'Mula de código'])
  assert.ok(html.includes(s), s);
const js = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
for (const s of ['atualizarMula()', 'linhaLogMula(mulaTexto)', 'mulaEditada=true', 'zipTextoAtual(),mulaTexto'])
  assert.ok(js.includes(s), s);
console.log('mula contexto labs102 ok');
