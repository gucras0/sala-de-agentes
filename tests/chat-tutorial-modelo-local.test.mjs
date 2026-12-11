import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
const tutorial = readFileSync(new URL('../docs/tutorial-modelo-local.md', import.meta.url), 'utf8');

assert.ok(html.includes('docs/tutorial-modelo-local.md'));
for (const trecho of [
  'De graça, sem fichinha',
  'Escolha o modelo',
  'tamanho do download',
  'Confirme o download',
  'offline',
  'resumo local',
  'Apagar cache',
  'Aparelho fraco',
  'Privacidade, sem mentir',
  'Ollama',
  'não é promessa de funcionar',
]) assert.ok(tutorial.includes(trecho), trecho);

console.log('chat-tutorial-modelo-local OK');
