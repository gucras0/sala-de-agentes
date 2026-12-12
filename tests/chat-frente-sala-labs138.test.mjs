import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { CHAT_VERSION, classeErroBloqueante, registrarBloqueio, madameBloqueada } from '../assets/chat.js';
import { planejarConversa } from '../assets/planner.js';

// Frente Sala labs138 (12/12/2026): fonte única de versão + auditoria
// tickets #1-#7 (auth/CORS repetindo, teto, ticket duplicado).
// Nenhum ticket fechado por este teste.

// 1) Fonte única: sw VERSION = CHAT_VERSION = rodapé único do
// chat.html = todo ?v= de js/html. Sem labs108 residual.
const sw = readFileSync('sw.js', 'utf8');
const version = sw.match(/const VERSION='(labs\d+)'/)?.[1];
assert.equal(version, 'labs141');
assert.equal(CHAT_VERSION, version);
const chatHtml = readFileSync('chat.html', 'utf8');
assert.ok(!chatHtml.includes('labs108'), 'chat.html ainda cita labs108');
const rodape = [...chatHtml.matchAll(/Sala de Agentes (labs\d+)/g)].map(m => m[1]);
assert.deepEqual(rodape, [version], 'rodapé único divergente: ' + rodape);
assert.ok(chatHtml.includes('Versão estável ' + version + '.'));
for (const dir of ['assets', '.']) {
  for (const f of readdirSync(dir)) {
    if (!/\.(js|html)$/.test(f)) continue;
    const text = readFileSync(dir + '/' + f, 'utf8');
    for (const m of text.matchAll(/\?v=(labs\d+)/g))
      assert.equal(m[1], version, `${dir}/${f} cita ?v=${m[1]}`);
  }
}

// 2) README atual de verdade: sem Tradutor velho nem ?v= velho como
// atual; linha atual do Tradutor sem fingir campo.
const readme = readFileSync('README.md', 'utf8');
assert.ok(!readme.includes('1.1.192'), 'README ainda cita Tradutor 1.1.192');
assert.ok(!readme.includes('?v=labs114'), 'README ainda cita ?v=labs114 como atual');
assert.ok(readme.includes('1.1.204'), 'README sem a linha atual do Tradutor');
assert.ok(/1\.1\.204[^.]*campo[^.]*pendente/i.test(readme), 'README finge campo do Tradutor');
assert.ok(readme.includes('labs141'));
const readmeEn = readFileSync('README.en.md', 'utf8');
assert.ok(!/labs137/.test(readmeEn), 'README.en ainda cita labs137');
assert.ok(readmeEn.includes('labs141'));

// 3) Tickets #4-#7: 403 genérico do provedor é auth e sai da fila na
// 1ª falha (antes: regex só tinha 401/forbidden e o status era
// descartado no catch — repetia a cada rodada/entrada comendo teto).
assert.equal(classeErroBloqueante('NVIDIA respondeu 403. Confira a chave e os créditos.', 403), 'auth');
assert.equal(classeErroBloqueante('Permission denied', 403), 'auth');
assert.equal(classeErroBloqueante('authentication_error: invalid x-api-key'), 'auth');
assert.equal(classeErroBloqueante('rate limit', 429), null, '429 não bloqueia');
assert.equal(classeErroBloqueante('server error', 503), null, '5xx não bloqueia');
const bloqueios = new Map();
const nv = { provider: 'nvidia', nick: 'NVIDIA', key: 'chave-inventada-nv' };
assert.equal(registrarBloqueio(bloqueios, nv, 'NVIDIA respondeu 403. Confira a chave e os créditos.', 403), 'auth');
assert.equal(madameBloqueada(bloqueios, nv), 'auth');
const chatSrc = readFileSync('assets/chat.js', 'utf8');
assert.ok(chatSrc.includes('registrarBloqueio(bloqueiosSessao,k,e.message,e.status)'),
  'catch precisa passar o status pro bloqueio');

// 4) Teto maxcalls exato: planejadas nunca passam do teto, nem com
// muitas madames/rodadas; teto 6 com 8 madames = 6 planejadas.
const oito = Array.from({ length: 8 }, (_, i) => ({ provider: 'p' + i, grupo: 'g' + i }));
assert.equal(planejarConversa({ logadas: oito, rodadas: 2, teto: 6 }).planejadas, 6);
assert.equal(planejarConversa({ logadas: oito, rodadas: 5, teto: 1 }).planejadas, 1);
assert.ok(planejarConversa({ logadas: oito, rodadas: 5, teto: 20 }).planejadas <= 20);

// 5) Ticket duplicado (#1/#2 idênticos): toque repetido enquanto o
// GitHub abre não dispara outro; botão diz o que está acontecendo.
assert.ok(chatSrc.includes('criarTravaTicket'), 'sem trava de ticket em voo');
assert.ok(chatSrc.includes('Abrindo o GitHub'), 'sem aviso simples ao abrir o ticket');

console.log('chat-frente-sala-labs138: ok');
