import assert from 'node:assert/strict';
import { salaDiagLine } from '../assets/chat.js';

// Abertura/conversa normal: falar a palavra erro não é erro do sistema.
assert.match(salaDiagLine({log:[{author:'Muse',text:'Sala aberta. Se der erro, aperte o ticket.',kind:'sistema'},{author:'você',text:'o erro do livro era a porta azul',kind:'humano'}],userAgent:'Linux Chrome'}),/code=NO_PROOF/);
// Erro real do sistema continua ERR_CHAT_LOG.
assert.match(salaDiagLine({log:[{author:'sistema',text:'erro teste Gemini: saldo',kind:'sistema'}],userAgent:'Linux Chrome'}),/code=ERR_CHAT_LOG/);
assert.match(salaDiagLine({log:[{author:'sistema',text:'Gemini demorou 98s e falhou (alta demanda)',kind:'sistema'}],userAgent:'Linux Chrome'}),/code=ERR_CHAT_LOG/);
console.log('chat-diag-erro-labs155 ok');
