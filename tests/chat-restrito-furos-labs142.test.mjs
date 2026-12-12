// labs142: auditoria do modo restrito/Missão ("nada sai do
// aparelho", chat.html). Defeitos reais na labs141: conversa,
// benchmark das madames, resumo, cota, ZIP e download conferiam o
// restrito, mas três saídas de empresa não conferiam nada —
// (1) "IA organiza a interface" chamava callProvider direto;
// (2) benchmark "testar chaves" chamava callProvider direto pra
// todas as chaves (gasta fichinha no restrito);
// (3) abrir arquivo do GitHub fazia fetch com o token da pessoa.
// E o ponto único chamarMadame não passava restricted pro
// callProvider: ligar o restrito no meio da conversa não barrava
// as chamadas seguintes (filtro só no início). Mock sem rede/chave.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { mensagemBloqueioRestrito } from '../assets/chat.js';
import { callProvider } from '../assets/escola.js';

// Helper puro: restrito + empresa = bloqueio dito; local ou
// desligado = sem bloqueio (madame local já baixada conversa).
assert.equal(typeof mensagemBloqueioRestrito, 'function', 'helper de bloqueio restrito existe');
const msg = mensagemBloqueioRestrito({ restrito: true, local: false, acao: 'nenhuma chamada de empresa saiu' });
assert.ok(msg && msg.includes('nada sai do aparelho') && msg.includes('nenhuma chamada de empresa saiu'), 'bloqueio diz o que não saiu');
assert.equal(mensagemBloqueioRestrito({ restrito: true, local: true, acao: 'x' }), null, 'local no restrito não bloqueia');
assert.equal(mensagemBloqueioRestrito({ restrito: false, local: false, acao: 'x' }), null, 'desligado não bloqueia');

// Escola: restricted barra antes de registrar e antes do fetch —
// teto/pending não são consumidos por chamada que não saiu.
{
  let fetches = 0, registros = 0;
  await assert.rejects(
    callProvider({ provider: 'gemini', apiKey: 'chave-inventada', prompt: 'oi', restricted: true,
      onChamada: async () => { registros++; return { pendenteId: 'x' }; },
      onSolicitada: async () => {},
      fetchImpl: async () => { fetches++; throw new Error('não devia chamar'); } }),
    /restrito|só local/);
  assert.equal(fetches, 0, 'restrito = zero fetch');
  assert.equal(registros, 0, 'restrito = zero registro de teto/pending');
}

// Fiação na tela: cada saída confere o restrito ANTES da rede.
const src = readFileSync('assets/chat.js', 'utf8');
const bloco = (inicio, fim) => {
  const a = src.indexOf(inicio); assert.ok(a >= 0, 'bloco presente: ' + inicio);
  const b = src.indexOf(fim, a); assert.ok(b > a, 'fim do bloco: ' + fim);
  return src.slice(a, b);
};
{
  const b = bloco('async function chamarMadame', 'const statusLocal');
  assert.ok(b.includes('mensagemBloqueioRestrito'), 'chamarMadame confere restrito na hora da chamada');
  assert.ok(b.includes('restricted:'), 'chamarMadame passa restricted pro callProvider (egress)');
  assert.ok(b.indexOf('mensagemBloqueioRestrito') < b.indexOf('callProvider({'), 'bloqueio antes do callProvider');
  assert.ok(b.indexOf('ehMadameLocal(k)') < b.indexOf('mensagemBloqueioRestrito'), 'local passa antes do bloqueio');
}
{
  const b = bloco("$('iface-ask').onclick", 'applyInterface(ifaceAtual);');
  assert.ok(b.includes('mensagemBloqueioRestrito'), 'iface-ask confere restrito');
  assert.ok(b.indexOf('mensagemBloqueioRestrito') < b.indexOf('callProvider({'), 'iface-ask bloqueia antes da chamada');
}
{
  const b = bloco("$('bench-keys').onclick", "if($('bench-madames'))");
  assert.ok(b.includes('mensagemBloqueioRestrito'), 'bench-keys confere restrito');
  assert.ok(b.indexOf('mensagemBloqueioRestrito') < b.indexOf('confirmar('), 'bench-keys bloqueia antes de pedir confirmação');
  assert.ok(b.indexOf('mensagemBloqueioRestrito') < b.indexOf('callProvider({'), 'bench-keys bloqueia antes da chamada');
}
{
  const b = bloco("$('ghload').onclick", '// Editor tipo Vim');
  assert.ok(b.includes('mensagemBloqueioRestrito'), 'ghload confere restrito');
  assert.ok(b.indexOf('mensagemBloqueioRestrito') < b.indexOf('fetch(url'), 'ghload bloqueia antes do fetch com token');
}
console.log('chat-restrito-furos-labs142 OK');
