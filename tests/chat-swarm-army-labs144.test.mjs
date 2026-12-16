// Swarm Army labs144: sete posições, teto honesto, duplicadas sem
// ocupar tudo, substituição na mesma posição e cadeira vazia intacta.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  POSICOES_SWARM, formarSwarmArmy, fichaPosicaoSwarm,
  textoConfirmacaoSwarm, escolherSubstitutaSwarm, manifestoLinksSwarm,
  avaliarFalaSwarm, validarPatchSwarm, filaBenchmarkSwarm,
} from '../assets/swarm-army.js';
import { PROVIDERS, callProvider } from '../assets/escola.js';
import { exportLogMarkdown, CHAT_VERSION, collectAgents } from '../assets/chat.js';
import { handleSambaNovaRelay } from '../relay/sambanova-worker.mjs';

assert.match(CHAT_VERSION, /^labs\d+$/);
assert.deepEqual(POSICOES_SWARM.map(p => p.nome), [
  'guardião do enquadre', 'trabalhadora', 'revisora', 'adversária',
  'bibliotecária', 'observador do processo', 'integradora',
]);
for (const p of POSICOES_SWARM) {
  assert.ok(p.naoDeixoPassar && p.cegueira && p.funcao && p.formato, p.id);
}

const agentes = [
  { nick: 'Madame Gemini', name: 'Google Gemini', provider: 'gemini', model: 'gemini-x', grupo: 'gemini|chave-a' },
  { nick: 'Madame Gemini 2', name: 'Google Gemini', provider: 'gemini', model: 'gemini-x', grupo: 'gemini|chave-a' },
  { nick: 'Madame Gemini 3', name: 'Google Gemini', provider: 'gemini', model: 'gemini-x', grupo: 'gemini|chave-a' },
  { nick: 'SambaNova', name: 'SambaNova', provider: 'sambanova', model: 'gpt-oss-120b', grupo: 'sambanova|chave-b' },
  { nick: 'SambaNova 2', name: 'SambaNova', provider: 'sambanova', model: 'gpt-oss-120b', grupo: 'sambanova|chave-b' },
  { nick: 'Madame Groq', name: 'Groq', provider: 'groq', model: 'llama', grupo: 'groq|chave-c' },
  { nick: 'Madame OpenRouter', name: 'OpenRouter', provider: 'openrouter', model: 'free', grupo: 'openrouter|chave-d' },
];

// Teto 4: só quatro posições falam; três ficam fora declaradas.
// Duplicadas exatas não entram sozinhas nem consomem as vagas.
const teto4 = formarSwarmArmy(agentes, { teto: 4, rodadas: 1 });
assert.equal(teto4.planejadas, 4);
assert.deepEqual(teto4.ordem.map(x => x.posicao.nome), POSICOES_SWARM.slice(0, 4).map(p => p.nome));
assert.deepEqual(teto4.foraTeto.map(x => x.posicao.nome), POSICOES_SWARM.slice(4).map(p => p.nome));
assert.ok(!teto4.formacao.some(x => ['Madame Gemini 2', 'Madame Gemini 3', 'SambaNova 2'].includes(x.agente?.nick)));
assert.equal(teto4.completo, false);
const conf4 = textoConfirmacaoSwarm(teto4, { teto: 4, rodadas: 1 });
assert.match(conf4, /Swarm incompleto/);
assert.match(conf4, /bibliotecária/);
assert.match(conf4, /fora pelo teto/);
assert.match(conf4, /DECISAO-GUSTAVO: \(cadeira vazia/);
assert.ok(!conf4.includes('chave-a') && !conf4.includes('chave-b'));

// Formação completa com sete agentes únicos; ordem intercala empresas.
const sete = [
  ...agentes.filter(a => !/ 2$| 3$/.test(a.nick)),
  { nick: 'Madame Cerebras', name: 'Cerebras', provider: 'cerebras', model: 'gpt-oss-120b', grupo: 'cerebras|e' },
  { nick: 'Madame NVIDIA', name: 'NVIDIA', provider: 'nvidia', model: 'glm', grupo: 'nvidia|f' },
  { nick: 'Madame Mistral', name: 'Mistral', provider: 'mistral', model: 'small', grupo: 'mistral|g' },
];
const completo = formarSwarmArmy(sete, { teto: 7, rodadas: 1 });
assert.equal(completo.completo, true);
assert.equal(completo.formacao.filter(x => x.agente).length, 7);
assert.equal(new Set(completo.formacao.map(x => x.agente.provider)).size, 7);

// Escolha explícita pode pôr duplicada numa posição; sem escolha, não.
const escolhida = formarSwarmArmy(agentes, {
  teto: 4,
  escolhas: { revisora: 'Madame Gemini 2' },
});
assert.equal(escolhida.formacao.find(x => x.posicao.id === 'revisora').agente.nick, 'Madame Gemini 2');

// Substituição: erro permanente na posição chama reserva de outra
// empresa; posição já respondida não repete; duplicada exata só se
// estiver entre reservas escolhidas.
const reserva = escolherSubstitutaSwarm({
  formacao: teto4.formacao,
  reservas: agentes,
  posicaoId: 'trabalhadora',
  respondidas: ['guardiao'],
  bloqueadas: new Set(['sambanova|chave-b']),
  reservasEscolhidas: ['Madame Groq', 'Madame OpenRouter'],
});
assert.equal(reserva.nick, 'Madame Groq');
assert.equal(escolherSubstitutaSwarm({
  formacao: teto4.formacao, reservas: agentes, posicaoId: 'guardiao',
  respondidas: ['guardiao'], reservasEscolhidas: ['Madame Groq'],
}), null);

// Ficha da posição: função, interdição, achados anteriores e saída.
const ficha = fichaPosicaoSwarm(POSICOES_SWARM[2], {
  achados: [{ id: 'A1', posicao: 'trabalhadora', texto: 'patch proposto' }],
  links: ['https://github.com/gucras0/sala-de-agentes'],
});
assert.match(ficha, /Posição 3\/7: revisora/);
assert.match(ficha, /Não deixo passar:/);
assert.match(ficha, /A1 \[trabalhadora\] patch proposto/);
assert.match(ficha, /fato × relato × hipótese × invenção/);
assert.match(ficha, /LIDO\/TRUNCADO\/NÃO LIDO/);
assert.match(ficha, /DECISAO-GUSTAVO fica em branco/);

// Manifesto de links: autorização explícita, sem chave, leitura honesta.
const manifesto = manifestoLinksSwarm([
  'https://github.com/gucras0/sala-de-agentes',
  'https://raw.githubusercontent.com/gucras0/sala-de-agentes/main/assets/chat.js',
]);
assert.match(manifesto, /autorização.*Gustavo.*arquivos públicos/i);
assert.match(manifesto, /declare LIDO, TRUNCADO ou NÃO LIDO/i);
assert.ok(!/chave|api[_-]?key/i.test(manifesto.replace(/sem chave/gi, '')));

// SambaNova atual: modelo aposentado fora; endpoint oficial e Bearer.
assert.equal(PROVIDERS.sambanova.endpoint, 'https://api.sambanova.ai/v1/chat/completions');
assert.equal(PROVIDERS.sambanova.tiers.mid, 'gpt-oss-120b');
assert.ok(!Object.values(PROVIDERS.sambanova.tiers).includes('Meta-Llama-3.3-70B-Instruct'));
let pedido = null;
const ok = await callProvider({
  provider: 'sambanova', apiKey: 'chave-mock', prompt: 'oi', maxTokens: 2000,
  onChamada: async () => ({}),
  fetchImpl: async (url, opts) => {
    pedido = { url, opts, body: JSON.parse(opts.body) };
    return { ok: true, status: 200, headers: { get: () => null },
      json: async () => ({ choices: [{ message: { content: 'resposta mock' }, finish_reason: 'stop' }],
        usage: { prompt_tokens: 3, completion_tokens: 2, total_tokens: 5 } }) };
  },
});
assert.equal(ok, 'resposta mock');
assert.equal(pedido.url, 'https://api.sambanova.ai/v1/chat/completions');
assert.equal(pedido.opts.headers.Authorization, 'Bearer chave-mock');
assert.equal(pedido.body.model, 'gpt-oss-120b');
assert.ok(pedido.body.max_tokens >= 8192, 'raciocínio não pode comer a resposta');

// 401/429/CORS mock: status preservado; CORS vira diagnóstico de
// navegador, não ordem de trocar chave.
for (const status of [401, 429]) {
  await assert.rejects(callProvider({
    provider: 'sambanova', apiKey: 'chave-mock', prompt: 'oi',
    onChamada: async () => ({}),
    fetchImpl: async () => ({ ok: false, status, headers: { get: () => null },
      json: async () => ({ error: { message: 'mock ' + status } }) }),
  }), e => e.status === status);
}
await assert.rejects(callProvider({
  provider: 'sambanova', apiKey: 'chave-mock', prompt: 'oi',
  onChamada: async () => ({}),
  fetchImpl: async () => { throw new TypeError('Failed to fetch'); },
}), /não respondeu do navegador \(conexão ou bloqueio CORS\)/);

// Log por posição e sessão separada: turno antigo/OpenAI fora da
// sessão não entra; conclusão declarada não vira consenso no teto.
const log = exportLogMarkdown([
  { author: 'Madame OpenAI', text: 'turno antigo', kind: 'ia', ts: Date.UTC(2026, 11, 15, 14, 56) },
  { author: 'gustavo', text: 'ticket novo', kind: 'humano', ts: Date.UTC(2026, 11, 15, 13, 57) },
  { author: 'Madame Gemini', text: 'achei\nCONCLUSAO: decisao do gustavo', kind: 'ia', ts: Date.UTC(2026, 11, 15, 13, 58) },
], 'ficha', {
  versao: 'labs144', quando: '2026-12-15T13:57:59.000Z', assunto: 'ticket novo',
  inicioLog: 1, turnosAnteriores: 1, rodadas: 1, planejadas: 4, teto: 4, chamadas: 4,
  parada: 'teto de chamadas atingido (sem consenso)',
  conclusaoDeclarada: 'decisao do gustavo', conclusaoPor: 'Madame Gemini',
  agentes: [{ nick: 'Madame Gemini', name: 'Google Gemini', provider: 'gemini', model: 'gemini-x' }],
  posicoes: [
    { nome: 'guardião do enquadre', agente: 'Madame Gemini', provedor: 'Google Gemini', modelo: 'gemini-x', estado: 'respondeu', recebido: 'pacote da mula', mudou: 'achei', passa: 'A1 para trabalhadora' },
    { nome: 'bibliotecária', agente: 'SambaNova', provedor: 'SambaNova', modelo: 'gpt-oss-120b', estado: 'fora pelo teto', recebido: 'nada', mudou: 'não falou', passa: 'posição faltante' },
  ],
  decisaoGustavo: '',
});
assert.ok(!log.includes('turno antigo'));
assert.match(log, /turnos anteriores fora desta sessão: 1/);
assert.match(log, /## Swarm Army por posição/);
assert.match(log, /guardião do enquadre.*respondeu/);
assert.match(log, /bibliotecária.*fora pelo teto/);
assert.match(log, /Conclusão declarada por Madame Gemini: decisao do gustavo \(não é consenso\)/);
assert.match(log, /Fechamento: aberto/);
assert.match(log, /DECISAO-GUSTAVO:\s*\n/);
assert.ok(!log.includes('chave-mock'));

// Tela: formação visível, cadeira vazia e campo SambaNova/relay.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const s of ['id="swarm-army"', 'id="swarm-formacao"', 'id="decisao-gustavo"',
  'data-provider="sambanova"', 'id="sambanova-relay"', 'gpt-oss-120b'])
  assert.ok(html.includes(s), s);
// Nenhuma quieta: ciência/eco/vazio não cumprem; fala com postura e
// informação nova cumpre. Patch só com antes literal e sem segredo.
assert.equal(avaliarFalaSwarm('Concordo.').cumpre, false);
assert.equal(avaliarFalaSwarm('Ciência, aguardo a próxima.').cumpre, false);
assert.equal(avaliarFalaSwarm('').cumpre, false);
const falaBoa = [
  'BLOCO-CÁPSULA',
  'ID: SWARM-REVISORA-01',
  'Posição: revisora',
  'Recebido: pacote da mula e ficha da posição.',
  'Mudou: a formação precisa mostrar quem fica fora pelo teto.',
  'Passa: A1 atacar o teto e a rotação na próxima posição.',
  'Postura: parcial, porque a formação precisa mostrar quem fica fora.',
  'Informação nova: o teto antigo cortava antes da bibliotecária e gastava chamada sem posição.',
  'Fato: fato no log da rodada.',
  'Relato: relato de campo sem prova nova.',
  'Hipótese: hipótese na causa do corte.',
  'Invenção: inventar ganho seria invenção.',
  'Natureza: fato × relato × hipótese × invenção separados acima.',
  'Sete níveis: fato; mecanismo; causa; consequência; alternativa; risco/limite; decisão/próxima prova.',
  'Patch/teste: sem patch nesta posição; teste é a rotação dentro do teto.',
  'NÃO LIDO: campo Android não lido.',
  'Risco: auth na quarta chamada fecha a rodada sem substituta.',
  'Risco ou contraexemplo: auth na quarta chamada fecha a rodada sem substituta.',
  'Passa para a próxima posição: atacar o teto e a rotação.',
  'Próxima prova: campo frio com teto 13.',
  'CONCLUSAO: medir no aparelho',
  'DECISAO-GUSTAVO:',
  'pagina',
].join('\n');
assert.equal(avaliarFalaSwarm(falaBoa, ['outra fala sobre zip']).cumpre, true);
assert.equal(avaliarFalaSwarm(falaBoa, [falaBoa]).cumpre, false);
assert.equal(avaliarFalaSwarm('[sistema] chamada 4/4: high demand. CONCLUSAO: decisao do gustavo').cumpre, false);
const patchBom = ['PATCH-SWARM','Caminho: assets/chat.js','Antes literal:','```js','const a=1;','```','Depois completo:','```js','const a=2;','```','Teste vermelho→verde: node tests/x.test.mjs','Risco: baixo','Não lido: campo Android'].join('\n');
assert.equal(validarPatchSwarm(patchBom, { arquivoAtual: 'const a=1;\n' }).ok, true);
assert.equal(validarPatchSwarm(patchBom.replace('const a=1;','const inventado=9;'), { arquivoAtual: 'const a=1;\n' }).ok, false);
assert.equal(validarPatchSwarm(patchBom.replace('const a=2;','const k="sk-12345678901234567890";'), { arquivoAtual: 'const a=1;\n' }).ok, false);

// Benchmark: sete começam, fila entra progressivamente, uma chamada
// por IA, teto de segurança 13 e ninguém repete para tapar buraco.
const bench = filaBenchmarkSwarm([...sete, ...agentes.filter(a => / 2$| 3$/.test(a.nick))], { teto: 13 });
assert.equal(bench.teto, 13);
assert.equal(bench.inicio.length, 7);
assert.ok(bench.fila.length >= 1);
assert.equal(new Set([...bench.inicio, ...bench.fila].map(x => x.agente.nick)).size, bench.inicio.length + bench.fila.length);
assert.match(textoConfirmacaoSwarm(bench.formacao, { teto: 13, rodadas: 1, benchmark: true, fila: bench.fila }), /Benchmark Swarm Army.*13/s);

const js = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
for (const s of ['formarSwarmArmy', 'fichaPosicaoSwarm', 'textoConfirmacaoSwarm',
  'inicioLog', 'conclusaoDeclarada', 'foraAnunciados', 'benchmark-swarm', 'avaliarFalaSwarm', 'validarPatchSwarm'])
  assert.ok(js.includes(s), s);

// Relay SambaNova mock: origem certa passa, origem errada não,
// modelo fora da lista não sai, chave só repassa no cabeçalho.
let relayPedido = null;
const relayOk = await handleSambaNovaRelay(new Request('https://relay.exemplo/v1/chat/completions', {
  method: 'POST',
  headers: { Origin: 'https://gucras0.github.io', Authorization: 'Bearer chave-mock', 'Content-Type': 'application/json' },
  body: JSON.stringify({ model: 'gpt-oss-120b', messages: [{ role: 'user', content: 'oi' }], max_tokens: 99999 }),
}), async (url, opts) => {
  relayPedido = { url, opts, body: JSON.parse(opts.body) };
  return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
});
assert.equal(relayOk.status, 200);
assert.equal(relayPedido.url, 'https://api.sambanova.ai/v1/chat/completions');
assert.equal(relayPedido.opts.headers.Authorization, 'Bearer chave-mock');
assert.equal(relayPedido.body.max_tokens, 8192);
const relayOrigem = await handleSambaNovaRelay(new Request('https://relay.exemplo/v1/chat/completions', {
  method: 'POST', headers: { Origin: 'https://evil.exemplo', Authorization: 'Bearer chave-mock' },
  body: JSON.stringify({ model: 'gpt-oss-120b', messages: [{ role: 'user', content: 'oi' }] }),
}), async () => { throw new Error('não podia chamar'); });
assert.equal(relayOrigem.status, 403);

// Nemotron/NVIDIA e SambaNova são empresas diferentes.
assert.equal(PROVIDERS.nvidia.endpoint, 'https://integrate.api.nvidia.com/v1/chat/completions');
let pedidoNvidia = null;
const okNvidia = await callProvider({
  provider: 'nvidia', apiKey: 'nvapi-mock', model: 'nvidia/nemotron-3.5-super-vl-120b-a12b', prompt: 'oi',
  onChamada: async () => ({}),
  fetchImpl: async (url, opts) => { pedidoNvidia = { url, body: JSON.parse(opts.body) };
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ choices: [{ message: { content: 'ok nemotron' }, finish_reason: 'stop' }] }) }; },
});
assert.equal(okNvidia, 'ok nemotron');
assert.equal(pedidoNvidia.url, 'https://integrate.api.nvidia.com/v1/chat/completions');
assert.equal(pedidoNvidia.body.model, 'nvidia/nemotron-3.5-super-vl-120b-a12b');
let pedidoRelay = null;
await callProvider({
  provider: 'sambanova', apiKey: 'chave-mock', prompt: 'oi',
  endpoint: 'https://sala-sambanova-relay.guca0.workers.dev/v1/chat/completions',
  onChamada: async () => ({}),
  fetchImpl: async (url, opts) => { pedidoRelay = { url, body: JSON.parse(opts.body) };
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ choices: [{ message: { content: 'ok relay' }, finish_reason: 'stop' }] }) }; },
});
assert.equal(pedidoRelay.url, 'https://sala-sambanova-relay.guca0.workers.dev/v1/chat/completions');
for (const t of ['id="usar-nemotron"', 'id="testar-nemotron"', 'id="testar-sambanova"', 'nvidia/nemotron-3.5-super-vl-120b-a12b', 'Nunca ponha chave NVIDIA aqui', 'Nunca ponha chave SambaNova aqui'])
  assert.ok(html.includes(t), t);

// Deletar longe: área destrutiva no fundo, depois das ações e
// antes do rodapé; nenhum destrutivo perto de enviar/copiar/colar.
const iDestrutiva = html.indexOf('id="area-destrutiva"');
const iFooter = html.indexOf('<footer>');
assert.ok(iDestrutiva > html.indexOf('id="copy-log"') && iDestrutiva < iFooter);
for (const id of ['limpar-dialogo','apagar-assunto','apagar-zip','reprise-apagar','madame-local-apagar','tirar-chaves-ruins','apagar-chaves','bench-debate-apagar']) {
  const i = html.indexOf('id="' + id + '"');
  assert.ok(i > iDestrutiva && i < iFooter, id + ' fora da área destrutiva');
}
assert.match(html, /#area-destrutiva\{margin:120px/);
assert.match(html, /deletar sempre longe, no fundo, perto do rodapé/);

// Caixa única: chaves misturadas montam formação/fila sem escolha
// manual; ambígua fica fora pedindo prefixo; padrão é Swarm Army.
const misturadas = collectAgents([], [
  'AIza123456789012345678901234567890',
  'nvapi-mock-nvidia',
  'sambanova:123e4567-e89b-12d3-a456-426614174000',
  'gsk_mockgroq',
  'sk-or-mockopenrouter',
  'csk-mockcerebras',
  'mistral:mockmistral',
  'deepseek:mockdeepseek',
  'A'.repeat(40),
].join('\n'));
assert.equal(misturadas.find(a => a.provider === 'nvidia').model, 'nvidia/nemotron-3.5-super-vl-120b-a12b');
assert.match(misturadas.find(a => a.provider === 'sambanova').endpoint, /sala-sambanova-relay/);
assert.ok(misturadas.some(a => a.provider === null), 'ambígua não é chutada');
const autoBench = filaBenchmarkSwarm(misturadas.filter(a => a.provider), { teto: 13 });
assert.equal(autoBench.inicio.length, 7);
assert.ok(autoBench.fila.length >= 1);
assert.ok(html.includes('Cole suas chaves, uma por linha'));
assert.ok(html.includes('id="benchmark-swarm" checked'));
assert.ok(html.indexOf('id="keys"') < html.indexOf('id="ask"'), 'caixa única antes de abrir a sala');

assert.equal(avaliarFalaSwarm('Concordo. Informação nova: a rotação precisa entrar na mesma posição.').cumpre, false);
assert.equal(avaliarFalaSwarm('Concordo. Informação nova: a rotação precisa entrar na mesma posição.').motivo, 'curta-ou-incompleta');
// 21 agentes do log: sete titulares, resto na fila visual/motor.
const vinteUm = Array.from({length:21},(_,i)=>({nick:'IA '+(i+1),provider:['gemini','chatgpt','sambanova','nvidia'][i%4],name:'Empresa '+(i%4),model:'m'+i,grupo:'g'+i}));
const fila21 = filaBenchmarkSwarm(vinteUm,{teto:13});
assert.equal(fila21.inicio.length,7);
assert.equal(fila21.fila.length,14);
assert.equal(fila21.inicio.length+fila21.fila.length,21);
const comCartao = formarSwarmArmy([
 {nick:'Paga',provider:'claude',name:'Claude',model:'m',grupo:'paga',cartao:true},
 {nick:'Livre',provider:'gemini',name:'Gemini',model:'m',grupo:'livre'},
],{teto:1});
assert.equal(comCartao.ordem[0].agente.nick,'Livre');
console.log('chat-swarm-army-labs144 ok');
