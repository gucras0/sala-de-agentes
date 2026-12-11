import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { sanitizeTicket } from '../assets/chat.js';
import { promptLocal, PROMPT_LOCAL_MAX_CHARS, MAX_TOKENS_LOCAL,
  criarClienteMadameLocal } from '../assets/madame-local.js';
import { executarTentativa } from '../assets/executor.js';

// Campo labs117: sanitizer reaplicado (say -> render -> export)
// repetia "[chave apagada] apagada] apagada]". Idempotente agora.
let erro = 'Incorrect API key provided: sk-abc123****xyz9. You can find your API key';
for (let i = 0; i < 5; i++) erro = sanitizeTicket(erro);
assert.equal(erro, 'Incorrect API key provided: [chave apagada]. You can find your API key');
assert.equal(sanitizeTicket('[chave apagada] apagada] apagada].'), '[chave apagada].');
assert.doesNotMatch(sanitizeTicket('Bearer abcdefghij123456'), /abcdefghij/);

// Prompt gigante (revisão colada): teto local menor, corte com marca,
// começo e fim guardados, instrução de português presente.
assert.equal(PROMPT_LOCAL_MAX_CHARS, 4500);
assert.equal(MAX_TOKENS_LOCAL, 400);
const gigante = 'COMECO ' + 'x'.repeat(30000) + ' FIM-DO-TEXTO';
const cortado = promptLocal(gigante);
assert.ok(cortado.length < 5200, 'prompt local cabe no contexto 4k com folga');
assert.match(cortado, /corte honesto/);
assert.match(cortado, /COMECO/);
assert.match(cortado, /FIM-DO-TEXTO/);

// Cliente: gerar repassa onProgress (primeiro pedaço/tempo) e capa
// maxTokens em 400 mesmo se a conversa pedir 2000.
class WorkerFalso {
  postMessage(m) {
    if (!m.id) return;
    if (m.tipo === 'gerar') {
      assert.equal(m.maxTokens, 400);
      queueMicrotask(() => {
        this.onmessage({ data: { id: m.id, tipo: 'progresso', fase: 'gerando',
          chars: 5, pedacos: 1, decorridoMs: 1200, primeiroTokenMs: 1200 } });
        this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'pronto', uso: null } });
      });
    } else {
      queueMicrotask(() => this.onmessage({ data: { id: m.id, tipo: 'ok', texto: 'ok' } }));
    }
  }
  terminate() {}
}
const cliente = criarClienteMadameLocal({ WorkerImpl: WorkerFalso, workerUrl: 'dummy' });
await cliente.carregar({ id: 'smollm2-360m' });
const progressos = [];
const texto = await cliente.gerar({ prompt: 'oi', maxTokens: 2000,
  onProgress: (p) => progressos.push(p) });
assert.equal(texto, 'pronto');
assert.equal(progressos.length, 1);
assert.equal(progressos[0].primeiroTokenMs, 1200);
assert.equal(progressos[0].chars, 5);

// Executor repassa onProgress pro callProvider injetado.
let viuProgresso = null;
const tentativa = await executarTentativa({
  madame: { provider: 'local-webllm', nick: 'Madame Local' }, prompt: 'oi',
  onProgress: (p) => { viuProgresso = p; },
  callProvider: async (args) => { args.onProgress({ chars: 3 }); return 'fala útil nova'; },
});
assert.equal(tentativa.tipo, 'util');
assert.equal(viuProgresso.chars, 3);

// Tela: pronta anunciada uma vez por modelo; status de geração local
// visível; worker em streaming com primeiro pedaço.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /prontaAnunciada!==m\.id/);
assert.match(chat, /geracao-local-status/);
assert.match(chat, /primeiro pedaço em/);
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
assert.match(html, /id="geracao-local-status"/);
const worker = readFileSync(new URL('../assets/madame-local-worker.js', import.meta.url), 'utf8');
assert.match(worker, /stream: true/);
assert.match(worker, /primeiroTokenMs/);
assert.match(worker, /Math\.min\(400/);

console.log('campo local labs118 ok');
