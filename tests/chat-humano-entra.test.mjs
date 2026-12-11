import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { decisaoEntradaHumano } from '../assets/chat.js';
// Gustavo: humano coloca input depois e continua interagindo.
assert.equal(decisaoEntradaHumano({rodando:true,texto:'espera'}),'enfileirar');
assert.equal(decisaoEntradaHumano({rodando:false,texto:'continua'}),'continuar');
assert.equal(decisaoEntradaHumano({rodando:true,texto:'  '}),'nada');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.ok(html.includes('id="humano-input"')&&html.includes('id="humano-enviar"'));
assert.ok(html.includes('Você entra na conversa'));
const src=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.ok(src.includes('humanoPendente'));
assert.ok(src.includes('você entrou na conversa'));
assert.ok(src.includes("sessao.parada='parado pelo Gustavo (Parar tudo, sem consenso)'"));
assert.ok(src.includes("sessao.parada='teto de chamadas atingido (sem consenso)'"));
// Gustavo 04:46: caixa do humano imediatamente abaixo da conversa, antes da sumarizadora/assunto.
assert.ok(html.indexOf('id="chatlog"')<html.indexOf('id="humano-input"'));
assert.ok(html.indexOf('id="humano-input"')<html.indexOf('id="sumarizadora"'));
assert.ok(html.indexOf('id="humano-input"')<html.indexOf('id="assunto"'));
console.log('chat-humano-entra OK');
