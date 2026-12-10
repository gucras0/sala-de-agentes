// Confere a integridade de um ticket da Sala antes de aceitar
// como prova (Gustavo, 10/12/2026: só ticket inalterado vale).
// Uso: node scripts/verificar-ticket.mjs <corpo-da-issue.md> [título]
//   ou: cat corpo.md | node scripts/verificar-ticket.mjs - [título]
// Sai 0 = inalterado; 1 = alterado/sem hash (inválido, não prova).
// Sem segredo: hash prova integridade do texto, não autoria.
import { readFileSync } from 'node:fs';
import { TICKET_TITLE, verificarTicket } from '../assets/chat.js';

const [arquivo, titulo] = process.argv.slice(2);
if (!arquivo) {
  console.error('uso: node scripts/verificar-ticket.mjs <corpo.md|-> [título]');
  process.exit(2);
}
const body = arquivo === '-' ? readFileSync(0, 'utf8') : readFileSync(arquivo, 'utf8');
const r = await verificarTicket({ title: titulo || TICKET_TITLE, body });
console.log(r.ok
  ? `VÁLIDO (inalterado) sha256:${r.encontrado}`
  : `INVÁLIDO (${r.motivo}) encontrado=${r.encontrado} esperado=${r.esperado}`);
process.exit(r.ok ? 0 : 1);
