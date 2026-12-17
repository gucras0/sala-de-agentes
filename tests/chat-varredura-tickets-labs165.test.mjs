import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  salaDiagLine, recorteLogTicket, classeErroBloqueante, registrarBloqueio,
  madameBloqueada, rotuloErroBloqueio, textoFalhaComTempo,
} from '../assets/chat.js';
import { classificarErro, coletarDiagnostico, diagLinha, diagHumano } from '../assets/diagnostico.js';
import { sinaisDoLog, coletarSensores, sensoresLinha } from '../assets/sensores-ticket.js';

// Varredura de tickets 17/12/2026 (auditoria-sala.md), defeitos
// 1, 5, 6 e 8. Sem rede, sem chave real, sem fichinha.
const sis = text => ({ author: 'sistema', kind: 'sistema', text });

// --- 1. Ticket conta só a sessão atual / abertura atual ---
// Log guardado com erro CORS velho + abertura limpa: erro antigo
// não acusa como se fosse agora.
const logGuardado = [
  sis('Madame X falhou: Failed to fetch (CORS)'),
  { author: 'gustavo', kind: 'humano', text: 'assunto velho' },
  sis('Sala aberta. Se der erro, aperte o ticket.'),
];
const recorteAbertura = recorteLogTicket({
  log: logGuardado, sessao: { planejadas: 7, teto: 13, chamadas: 2, rodadas: 1, parada: 'teto de chamadas atingido' },
  sessaoAtual: false, inicioAbertura: 2,
});
assert.equal(recorteAbertura.length, 1, 'abertura limpa: só mensagem desta abertura');
assert.equal(classificarErro(recorteAbertura), 'sem-erro', 'CORS velho não acusa na abertura');
assert.match(salaDiagLine({ log: recorteAbertura, userAgent: 'Linux Chrome' }), /code=NO_PROOF/);
assert.equal(sinaisDoLog(recorteAbertura).errosCORS, 0, 'sensores sem CORS velho');

// Números da sessão velha não entram como atuais; no máximo
// nomeados como sessão anterior.
const diagAbertura = coletarDiagnostico({
  versao: 'labs165', etapa: 'abertura', log: recorteAbertura, sessaoAtual: false,
  sessao: { planejadas: 7, teto: 13, chamadas: 2, rodadas: 1, parada: 'teto', conclusao: 'resolvido', quando: '2026-12-15T00:00:00Z' },
  agoraMs: Date.parse('2026-12-17T00:00:00Z'),
});
assert.equal(diagAbertura.erro, 'sem-erro');
assert.equal(diagAbertura.parada, 'sem-sessao');
assert.equal(diagAbertura.planejadas, 0, 'planejadas velhas não são atuais');
assert.equal(diagAbertura.teto, 0, 'teto velho não é atual');
assert.equal(diagAbertura.chamadas, 0, 'chamadas velhas não são atuais');
assert.equal(diagAbertura.rodadas, 0);
assert.equal(diagAbertura.conclusao, 'sem-conclusao', 'conclusão velha não é atual');
assert.equal(diagAbertura.sessaoAnterior?.planejadas, 7, 'anterior nomeada como anterior');
assert.equal(diagAbertura.sessaoAnterior?.teto, 13);
assert.equal(diagAbertura.sessaoAnterior?.chamadas, 2);
assert.match(diagLinha(diagAbertura), /sessaoAnterior=2\/7,teto=13/);
assert.match(diagHumano(diagAbertura), /sessão anterior/i);

// Sessão atual: corte pelo inicioLog real da sessão.
const logSessao = [sis('erro velho: Failed to fetch (CORS)'), sis('chamada 1/2: conectando…'), sis('Madame Y falhou: coisa estranha')];
const recorteSessao = recorteLogTicket({ log: logSessao, sessao: { inicioLog: 1 }, sessaoAtual: true, inicioAbertura: 0 });
assert.equal(recorteSessao.length, 2, 'sessão atual corta no inicioLog real');
assert.equal(classificarErro(recorteSessao), 'desconhecido', 'erro da sessão atual acusa');
const diagSessao = coletarDiagnostico({
  versao: 'labs165', etapa: 'conversa', log: recorteSessao, sessaoAtual: true,
  sessao: { inicioLog: 1, planejadas: 2, teto: 13, chamadas: 1, rodadas: 1, parada: 'conversando…' },
});
assert.equal(diagSessao.planejadas, 2);
assert.equal(diagSessao.chamadas, 1);
assert.equal(diagSessao.sessaoAnterior, null, 'sessão atual não inventa anterior');

// --- 5. Formação curta nomeada, não sem-erro/NO_PROOF ---
const formacaoCurta = [sis('Formação curta: 2 IA(s) ligada(s) para 7 posições, 5 vazia(s). Cole mais chaves de outras empresas.')];
assert.equal(classificarErro(formacaoCurta), 'formacao-incompleta', 'formação curta tem nome próprio');
assert.match(salaDiagLine({ log: formacaoCurta, userAgent: 'Linux Chrome' }), /code=ERR_CHAT_LOG/, 'não sai NO_PROOF');
const diagFormacao = coletarDiagnostico({ versao: 'labs165', etapa: 'conversa', log: formacaoCurta, sessaoAtual: true, sessao: { planejadas: 2, teto: 13, chamadas: 2 } });
assert.equal(diagFormacao.erro, 'formacao-incompleta');
assert.equal(diagFormacao.errosPorClasse['formacao-incompleta'], 1);
assert.equal(sinaisDoLog(formacaoCurta).errosFormacaoIncompleta, 1, 'sinal contado nos sensores');
assert.equal(sinaisDoLog(formacaoCurta).errosDesconhecidos, 0);

// --- 6. Sensores com contexto real da Sala ---
const sensores = await coletarSensores({
  versao: 'labs165', site: 'sala', sinais: sinaisDoLog(formacaoCurta),
  contexto: { etapa: 'conversa', provedor: 'nvidia', modelo: 'meta/llama-3.3-70b-instruct' },
  nav: {}, win: {}, doc: { documentElement: { lang: 'pt-BR' } },
});
assert.equal(sensores.contexto.etapa, 'conversa', 'etapa real, não desconhecida');
assert.equal(sensores.contexto.provedor, 'nvidia', 'último provedor, sem chave');
assert.equal(sensores.contexto.modelo, 'meta/llama-3.3-70b-instruct', 'último modelo');
assert.match(sensoresLinha(sensores), /etapa=conversa\|provedor=nvidia/);
assert.equal(sensores.sinais.errosFormacaoIncompleta, 1, 'whitelist deixa o sinal passar');
// Fiação no chat.js: ticket passa contexto com última chamada.
const chatSrc = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
assert.match(chatSrc, /contexto:\{etapa:etapaTicket,provedor:ultimaChamadaSala\.provedor,modelo:ultimaChamadaSala\.modelo\}/, 'chat passa contexto real aos sensores');
assert.match(chatSrc, /ultimaChamadaSala=\{provedor:/, 'última chamada registrada na conversa');
assert.match(chatSrc, /inicioLog:log\.length/, 'sessão nasce com inicioLog real');
assert.match(chatSrc, /recorteLogTicket\(\{log,sessao,sessaoAtual:sessaoDestaPagina,inicioAbertura:inicioLogAbertura\}\)/, 'ticket usa o recorte');

// --- 8. 400/404 de modelo: classe própria + bloqueio na sessão ---
assert.equal(classeErroBloqueante('404 model not found', 404), 'modelo-invalido');
assert.equal(classeErroBloqueante('400 modelo fora da lista do relay', 400), 'modelo-invalido');
assert.equal(classeErroBloqueante('models/gemini-x is not found for API version', 404), 'modelo-invalido');
assert.equal(classeErroBloqueante('400 invalid request: prompt too long', 400), null, '400 genérico sem modelo não bloqueia');
assert.equal(classificarErro([sis('Madame X falhou: 404 model not found')]), 'modelo-invalido', 'diagnóstico nomeia a classe');
assert.equal(sinaisDoLog([sis('Madame X falhou: 404 model not found')]).errosModeloInvalido, 1);
assert.match(rotuloErroBloqueio('modelo-invalido'), /modelo/);
assert.match(textoFalhaComTempo('Madame X', 3000, 'modelo-invalido'), /modelo/);
assert.doesNotMatch(textoFalhaComTempo('Madame X', 3000, 'modelo-invalido'), /trocar a chave/);

// Bloqueio é daquela madame/modelo: substituta de outro modelo da
// mesma empresa continua viva; mesma madame+modelo não repete.
const bloqueios = new Map();
const madameRuim = { provider: 'sambanova', endpoint: 'https://relay.example/v1', key: 'chave-falsa-teste', model: 'modelo-velho' };
assert.equal(registrarBloqueio(bloqueios, madameRuim, '400 modelo fora da lista', 400), 'modelo-invalido');
assert.equal(madameBloqueada(bloqueios, madameRuim), 'modelo-invalido', 'não repete até o teto');
assert.equal(madameBloqueada(bloqueios, { ...madameRuim, model: 'gpt-oss-120b' }), null, 'outro modelo da mesma empresa segue vivo (substituta)');
assert.equal(madameBloqueada(bloqueios, { provider: 'nvidia', endpoint: '', key: 'outra-falsa', model: 'x' }), null, 'outra empresa não é bloqueada');
assert.ok(![...bloqueios.keys()].some(k => k.startsWith('empresa:')), 'modelo inválido não bloqueia a empresa inteira');
assert.ok(![...bloqueios.keys()].join(' ').includes('chave-falsa-teste'), 'chave nunca no bloqueio');

console.log('chat-varredura-tickets-labs165: ok');
