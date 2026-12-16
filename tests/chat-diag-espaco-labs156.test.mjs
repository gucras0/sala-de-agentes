import assert from 'node:assert/strict';
import { salaDiagLine } from '../assets/chat.js';
import { espacoParaDownload, textoConfirmacaoDownload } from '../assets/madame-local.js';

// Falso negativo (auditoria Google): falha real do sistema fora do
// padrão antigo tem que acusar ERR_CHAT_LOG.
for (const text of [
  'madame local não ligou: sem WebGPU',
  'copiar automático falhou neste navegador — selecione o texto',
  'todas as madames logadas estão fora por erro de chave/CORS ou cota esgotada nesta sessão — nenhuma chamada saiu',
  '⚠️ Gemini: registro local não salvou — conversa pausada sem gastar chamada',
  'Gemini falhou: saldo esgotado (billing)',
]) assert.match(salaDiagLine({log:[{author:'sistema',text,kind:'sistema'}],userAgent:'Linux Chrome'}),/code=ERR_CHAT_LOG/,text);
// Abertura/conversa normal falando erro continua limpa.
assert.match(salaDiagLine({log:[{author:'Muse',text:'Sala aberta. Se der erro, aperte o ticket.',kind:'sistema'},{author:'você',text:'o erro do livro',kind:'humano'},{author:'Gemini',text:'o erro era a porta',kind:'ia'}],userAgent:'Linux Chrome'}),/code=NO_PROOF/);
// Cota compartilhada da origem: sem espaço, não baixa por cima do Tradutor.
assert.equal(espacoParaDownload({usage:900_000_000,quota:1_000_000_000},880).cabe,false);
assert.equal(espacoParaDownload({usage:100_000_000,quota:2_000_000_000},210).cabe,true);
assert.equal(espacoParaDownload(null,210).cabe,null); // não medido, não inventa
assert.match(textoConfirmacaoDownload('smollm2-360m'),/mesmo espaço|origem/i);
console.log('chat-diag-espaco-labs158 ok');
