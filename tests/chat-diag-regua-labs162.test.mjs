import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { salaDiagLine } from '../assets/chat.js';
import { classificarErro, coletarDiagnostico, diagHumano } from '../assets/diagnostico.js';
import { sinaisDoLog, coletarSensores, sensoresLinha } from '../assets/sensores-ticket.js';

// labs162 (triagem 16/12, correções 1-3): UMA régua só de erro.
// Código do ticket (chat.js), classe do diagnóstico (diagnostico.js)
// e sinal desconhecido (sensores-ticket.js) têm que concordar em
// toda mensagem real do sistema: aviso informativo não acusa,
// falha real acusa nos três lados. Sem rede, sem chave, sem fichinha.
const sis = text => [{ author: 'sistema', kind: 'sistema', text }];
const code = log => salaDiagLine({ log, userAgent: 'Linux Chrome' }).match(/code=(\w+)/)[1];

// [mensagem do sistema, classe esperada] — sem-erro = NO_PROOF,
// qualquer outra classe = ERR_CHAT_LOG. Tabela das mensagens reais.
const tabela = [
  // Aviso informativo: não é falha, não acusa em nenhum lado.
  ['Sala aberta. Se der erro, aperte o ticket.', 'sem-erro'],
  ['grupo operativo aberto: se der erro, clique no ticket', 'sem-erro'],
  ['disparador d1: a resposta útil de X na posição P vira pergunta disparadora pra Y — erro não vira disparador', 'sem-erro'],
  ['a rede local do vilarejo está aberta', 'sem-erro'],
  ['⚠️ OpenAI paga: exige saldo', 'sem-erro'],
  ['Nenhuma chave falhou nesta sessão — nada foi apagado.', 'sem-erro'],
  ['parado por você — nenhuma chamada nova saiu', 'sem-erro'],
  ['benchmark Swarm Army reconhecido: uma chamada por IA, rotação progressiva, teto de segurança 13', 'sem-erro'],
  ['chamada 1/2: Madame Gemini na posição P está conectando e respondendo…', 'sem-erro'],
  ['reteste manual: empresas lembradas fora (gemini) liberadas pra tentar de novo na próxima rodada — nenhuma chamada saiu agora e nada foi apagado', 'sem-erro'],
  // Falha real que a régua velha perdia (triagem, grupo C).
  ['posição guardião não cumprida por Madame X: resposta vazia — ciência/eco/vazio/sem cápsula não contam como fala', 'desconhecido'],
  ['Madame X respondeu vazio no batch — requisição desperdiçada', 'desconhecido'],
  ['interface recusada (JSON fechado): campo fora da lista', 'desconhecido'],
  ['patch de Madame X recusado e marcado no log: segredo no patch', 'desconhecido'],
  ['proposta recusada: campo fora da lista', 'desconhecido'],
  ['fora desta rodada, sem gastar chamada: Madame X (chave recusada — confira ou troque a chave) — erro que não se cura sozinho nesta sessão', 'auth'],
  ['fora desta rodada, sem gastar chamada: Madame X (cota esgotada até 14:00 neste modelo) — erro que não se cura sozinho nesta sessão', 'rate-429'],
  // Falha real que já acusava: continua acusando, mesma classe.
  ['Madame X falhou: coisa estranha', 'desconhecido'],
  ['erro teste Gemini: saldo', 'desconhecido'],
  ['Gemini demorou 98s e falhou (alta demanda)', 'alta-demanda'],
  ['Failed to fetch (CORS)', 'rede-cors'],
  ['HTTP 429 rate-limit', 'rate-429'],
  ['erro Madame Gemini: API key not valid. Please pass a valid API key.', 'auth'],
  ['Madame OpenAI falhou: saldo esgotado (billing)', 'billing'],
  ['posição guardião faltante: sem madame viva; sem substituta dentro do teto, sem fingir fala', 'desconhecido'],
  ['Madame X repetiu o anterior no batch (eco) — vozes representadas não cumprem posição', 'eco'],
  ['teto de 6 chamada(s) atingido — conversa parada pelo freio', 'teto'],
  ['madame local não ligou: sem espaço no aparelho', 'desconhecido'],
  ['copiar automático falhou neste navegador — selecione o texto na tela', 'desconhecido'],
  ['não deu pra abrir o ticket agora — toque de novo, nada foi enviado', 'desconhecido'],
  ['Madame X pulada sem gastar chamada — chave recusada nesta sessão; confira ou troque a chave', 'auth'],
  ['⏳ Madame X: cota lotada, relógio contando 30s pra retomar sozinho', 'rate-429'],
  ['interface: não achei JSON válido na proposta', 'desconhecido'],
  ['a IA não devolveu JSON de interface', 'desconhecido'],
];
for (const [text, classe] of tabela) {
  assert.equal(classificarErro(sis(text)), classe, 'classe: ' + text);
  assert.equal(code(sis(text)), classe === 'sem-erro' ? 'NO_PROOF' : 'ERR_CHAT_LOG', 'código concorda: ' + text);
  const diag = coletarDiagnostico({ versao: 'labs162', etapa: 'conversa', log: sis(text) });
  assert.equal(diag.erro, classe, 'diag concorda: ' + text);
  if (classe === 'sem-erro') {
    assert.deepEqual(diag.errosPorClasse, {}, 'sem onde-bugou falso: ' + text);
    assert.ok(diagHumano(diag).includes('sem erro no log'), 'humano sem acusação: ' + text);
  } else {
    assert.equal(diag.errosPorClasse[classe], 1, 'onde bugou conta: ' + text);
  }
}

// Conversa nunca conta, mesmo falando erro/CORS/429.
for (const kind of ['humano', 'ia']) {
  const log = [{ author: 'alguém', kind, text: 'deu erro CORS 429 saldo esgotado, falhou tudo' }];
  assert.equal(code(log), 'NO_PROOF', kind + ' falando erro não acusa');
  assert.equal(classificarErro(log), 'sem-erro');
  assert.equal(sinaisDoLog(log).errosDesconhecidos, 0);
}
// Autor sistema sem kind também é sistema nos dois lados.
assert.equal(code([{ author: 'sistema', text: 'Madame X falhou: coisa estranha' }]), 'ERR_CHAT_LOG');
assert.equal(classificarErro([{ author: 'sistema', text: 'Madame X falhou: coisa estranha' }]), 'desconhecido');

// Correção 2 (grupo D, ticket #9): erro fora dos padrões vira sinal
// fechado contado, sem texto; conhecido não infla desconhecido.
const tres = [1, 2, 3].map(i => ({ author: 'sistema', kind: 'sistema', text: 'Madame ' + i + ' falhou: coisa estranha' }));
const sinais3 = sinaisDoLog(tres);
assert.equal(sinais3.errosDesconhecidos, 3, '3 falhou genérico = desconhecidos 3');
assert.equal(sinais3.ultimoSinal, 'desconhecido');
assert.equal(sinaisDoLog(sis('Sala aberta. Se der erro, aperte o ticket.')).errosDesconhecidos, 0, 'aviso não vira sinal');
assert.equal(sinaisDoLog(sis('HTTP 429 rate-limit')).errosDesconhecidos, 0, 'conhecido não é desconhecido');
assert.equal(sinaisDoLog(sis('HTTP 429 rate-limit')).erros429, 1);
// O sinal atravessa a whitelist fechada dos sensores até a linha.
const sensores = await coletarSensores({ versao: 'labs162', site: 'sala', sinais: sinais3, nav: {}, win: {}, doc: {} });
assert.equal(sensores.sinais.errosDesconhecidos, 3, 'whitelist deixa o sinal passar');
assert.ok(sensoresLinha(sensores).includes('errosDesconhecidos=3'), 'linha SENSORES leva a contagem');

// Correção 3 (grupo C, ticket #8): parada só da sessão atual.
// Abertura com sessão guardada antiga (parada teto, 0 chamadas)
// não pode dizer parada teto como se fosse agora.
const antiga = { rodadas: 1, planejadas: 7, teto: 13, chamadas: 0, parada: 'teto de chamadas atingido (sem consenso)' };
assert.equal(coletarDiagnostico({ versao: 'labs162', etapa: 'abertura', log: sis('Sala aberta. Se der erro, aperte o ticket.'), sessao: antiga }).parada,
  'sem-sessao', 'abertura não herda parada velha');
assert.equal(coletarDiagnostico({ versao: 'labs162', etapa: 'conversa', log: [], sessao: { ...antiga, chamadas: 6 }, sessaoAtual: false }).parada,
  'sem-sessao', 'sessão guardada de outra abertura não é a atual');
assert.equal(coletarDiagnostico({ versao: 'labs162', etapa: 'conversa', log: [], sessao: { ...antiga, chamadas: 6 }, sessaoAtual: true }).parada,
  'teto', 'sessão desta página mantém a parada dela');
// Fiação no caminho real: chat passa sessaoAtual e marca a sessão
// nova desta página (a guardada ao abrir não nasce atual).
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chat, /sessaoAtual:sessaoDestaPagina/, 'ticket passa a marca de sessão atual');
assert.match(chat, /let sessaoDestaPagina=false/, 'sessão guardada não nasce atual');
assert.match(chat, /sessaoDestaPagina=true/, 'sessão nova desta página é marcada');

console.log('chat-diag-regua-labs162 ok');
