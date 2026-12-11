#!/usr/bin/env node
// Showroom NVIDIA: checagem periódica proposta (semanal), fora da
// página. Uso:
//   node scripts/atualizar-catalogo-nvidia.mjs candidato.json
//   node scripts/atualizar-catalogo-nvidia.mjs candidato.json \
//     --aprovar dono/modelo,outro/modelo --aprovar-sumidos dono/velho
// Candidato = {fonte, conferidoEm, modelos:[{id,nome,pagina}]}
// conferido na fonte oficial build.nvidia.com (página do modelo
// com ID exato no payload). Sem aprovação humana, só imprime o
// diff. Com aprovação, imprime o catálogo resultante em JSON pra
// revisão — nunca edita fonte sozinho, nunca apaga modelo sumido.
import { readFileSync } from 'node:fs';
import { NVIDIA_MODELOS, NVIDIA_CATALOGO_META, diffCatalogoNVIDIA, aplicarDiffAprovadoNVIDIA } from '../assets/nvidia-catalogo.js';

const args = process.argv.slice(2);
const arquivo = args.find(a => !a.startsWith('--'));
if (!arquivo) { console.error('uso: atualizar-catalogo-nvidia.mjs candidato.json [--aprovar ids] [--aprovar-sumidos ids]'); process.exit(2); }
const lista = nome => {
  const i = args.indexOf(nome);
  return i >= 0 && args[i + 1] ? args[i + 1].split(',').map(s => s.trim()).filter(Boolean) : [];
};
const candidato = JSON.parse(readFileSync(arquivo, 'utf8'));
if (!String(candidato.fonte || '').startsWith('https://build.nvidia.com/')) {
  console.error('fonte fora do oficial build.nvidia.com — recusado, sem inventar');
  process.exit(1);
}
const modelos = candidato.modelos || [];
const aprovarNovos = lista('--aprovar');
const aprovarSumidos = lista('--aprovar-sumidos');
const diff = diffCatalogoNVIDIA(NVIDIA_MODELOS, modelos);
console.log(`# Diff catálogo NVIDIA — fonte ${candidato.fonte} conferidoEm ${candidato.conferidoEm || '?'}`);
console.log(`atual conferidoEm ${NVIDIA_CATALOGO_META.conferidoEm} · checagem proposta a cada ${NVIDIA_CATALOGO_META.checagemPropostaDias} dias`);
for (const [titulo, itens] of [['Novos', diff.novos], ['Sumiram (marcar, não apagar)', diff.sumiram], ['Voltaram', diff.voltaram]])
  console.log(`\n## ${titulo} (${itens.length})` + (itens.length ? '\n' + itens.map(m => `- ${m.id} — ${m.nome} — ${m.pagina}`).join('\n') : ''));
console.log(`\n## Mudaram nome/página (${diff.mudaram.length})` + (diff.mudaram.length ? '\n' + diff.mudaram.map(m => `- ${m.id}`).join('\n') : ''));
console.log(`\n## Rejeitados sem prova oficial (${diff.rejeitados.length})` + (diff.rejeitados.length ? '\n' + diff.rejeitados.map(m => `- ${m.id}: ${m.erros.join('; ')}`).join('\n') : ''));
if (!aprovarNovos.length && !aprovarSumidos.length) {
  console.log('\nSem aprovação humana: nada muda. Aprove com --aprovar/--aprovar-sumidos.');
  process.exit(0);
}
const { modelos: resultado } = aplicarDiffAprovadoNVIDIA(NVIDIA_MODELOS, modelos, {
  aprovarNovos, aprovarSumidos, hoje: candidato.conferidoEm || '',
});
console.log('\n## Catálogo resultante aprovado (revisar antes de colar na fonte)');
console.log(JSON.stringify(resultado, null, 1));
