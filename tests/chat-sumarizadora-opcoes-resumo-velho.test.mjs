import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { collectAgents } from '../assets/chat.js';
import { opcoesSumarizadora, identidadeMadame, marcarResumoAnterior }
  from '../assets/sumarizadora.js';

// Campo 11/12/2026: Gemini+GLM logadas, dropdown "Quem resume"
// só tinha uma opção (Gemini). Coleta já trazia as duas; a lista
// tem que listar TODAS as logadas com provedor.
const pool = collectAgents([
  { provider: 'gemini', key: 'AIza' + 'x'.repeat(30), nick: 'Madame Gemini', name: '', model: '' },
  { provider: 'nvidia', key: 'nvapi-' + 'y'.repeat(30), nick: 'Madame GLM', name: '', model: 'z-ai/glm-5.2' },
  { provider: '', key: 'chave-sem-formato-conhecido', nick: 'Madame X', name: '', model: '' },
], '');
const ops = opcoesSumarizadora(pool);
assert.equal(ops.length, 2, 'Gemini e GLM na lista, desconhecida fora');
assert.match(ops[0].rotulo, /Madame Gemini/);
assert.match(ops[1].rotulo, /Madame GLM \(NVIDIA\)/);
assert.notEqual(ops[0].valor, ops[1].valor);
// identidade nunca carrega chave
for (const op of ops) assert.ok(!/xxxx|yyyy/.test(op.valor + op.rotulo));
// provedor próprio/custom também resume
const custom = opcoesSumarizadora([{ provider: 'custom', nick: 'Madame Casa',
  name: 'Casa', model: 'm1', endpoint: 'https://exemplo.invalid/v1/chat/completions', key: 'segredo' }]);
assert.equal(custom.length, 1);
assert.ok(!custom[0].valor.includes('segredo'));
assert.equal(identidadeMadame(pool[1]), ops[1].valor);

// Resumo velho não parece novo: marca em andamento, depois erro,
// sem empilhar marca sobre marca.
const velho = '# resumo antigo\nSALA-RESUMO-FIM labs102';
let marcado = marcarResumoAnterior(velho, { estado: 'andamento', hora: '03:53:10', tentativa: 2 });
assert.match(marcado, /RESUMO ANTERIOR — tentativa 2 em andamento desde 03:53:10/);
assert.ok(marcado.includes(velho));
marcado = marcarResumoAnterior(marcado, { estado: 'erro', hora: '03:53:22', tentativa: 2,
  erro: 'This model is currently experiencing high demand. Please try again later.' });
assert.match(marcado, /RESUMO NÃO ATUALIZOU — tentativa 2 falhou às 03:53:22: This model/);
assert.ok(!marcado.includes('em andamento'), 'marca antiga removida, não empilha');
assert.equal((marcado.match(/^> .*RESUMO/gm) || []).length, 1, 'uma marca só');
assert.ok(marcado.includes(velho), 'resumo anterior continua legível, rotulado antigo');
// sem resumo anterior, erro ainda aparece na caixa
assert.match(marcarResumoAnterior('', { estado: 'erro', hora: '03:54:00', tentativa: 1, erro: 'x' }),
  /NÃO ATUALIZOU[\s\S]*sem resumo anterior/);

// Tela: refresh da lista ao focar e ao clicar, escolha por
// identidade, tentativa/hora no status, marca antes da chamada.
const chat = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
for (const s of ['opcoesSumarizadora(p)', "addEventListener('focus',()=>renderPool())",
  'identidadeMadame(x)===', 'sumTentativa++', 'marcarResumoAnterior',
  "estado:'andamento'", "estado:'erro'", 'resumo anterior (antigo)'])
  assert.ok(chat.includes(s), s);
console.log('chat-sumarizadora-opcoes-resumo-velho OK');
