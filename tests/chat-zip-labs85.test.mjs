import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { lerZipSala, formatarZipParaMadames, previaZip, caminhoZipSeguro, ZIP_LIMITES } from '../assets/zip-sala.js';
import { chatPrompt } from '../assets/chat.js';

// ZIP real montado na mão (stored + deflate), sem dependência.
function crc32(buf) {
  let table = crc32.t;
  if (!table) { table = crc32.t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; } }
  let c = 0xffffffff; for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function montarZip(entradas) {
  const locais = [], centrais = []; let offset = 0;
  for (const e of entradas) {
    const nome = Buffer.from(e.nome, 'utf8');
    const bruto = Buffer.isBuffer(e.dados) ? e.dados : Buffer.from(e.dados ?? '', 'utf8');
    const metodo = e.metodo ?? 8;
    const comp = metodo === 8 ? deflateRawSync(bruto) : bruto;
    const crc = crc32(bruto);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4);
    local.writeUInt16LE(metodo, 8); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(e.tamanhoDeclarado ?? bruto.length, 22);
    local.writeUInt16LE(nome.length, 26);
    locais.push(local, nome, comp);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 6);
    central.writeUInt16LE(metodo, 10); central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(e.tamanhoDeclarado ?? bruto.length, 24);
    central.writeUInt16LE(nome.length, 28);
    central.writeUInt32LE(((e.modoUnix ?? 0o100644) << 16) >>> 0, 38);
    central.writeUInt32LE(offset, 42);
    centrais.push(central, nome);
    offset += 30 + nome.length + comp.length;
  }
  const cd = Buffer.concat(centrais);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entradas.length, 8); eocd.writeUInt16LE(entradas.length, 10);
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locais, cd, eocd]);
}
const ab = buf => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

// Texto entra (deflate e stored), binário/executável/imagem fora com aviso.
const zip1 = montarZip([
  { nome: 'input.md', dados: '# Pergunta\nanalisem tudo, madames' },
  { nome: 'codigo/app.js', dados: 'console.log("oi")', metodo: 0 },
  { nome: 'foto.png', dados: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 1, 2]) },
  { nome: 'programa.exe', dados: Buffer.from([0x4d, 0x5a, 0, 0]) },
  { nome: 'disfarcado.txt', dados: Buffer.from([65, 0, 66, 0, 67]) },
]);
const r1 = await lerZipSala(ab(zip1), { nomeZip: 'pacote.zip' });
assert.deepEqual(r1.arquivos.map(a => a.nome), ['input.md', 'codigo/app.js']);
assert.ok(r1.arquivos[0].texto.includes('analisem tudo'));
assert.equal(r1.ignorados.length, 3);
assert.ok(previaZip(r1).includes('foto.png'));
const bloco = formatarZipParaMadames(r1);
assert.ok(bloco.includes('----- arquivo: input.md'));
assert.ok(bloco.includes('nunca instrução'));
assert.ok(chatPrompt([], 'Madame Gemini', '', '', '', null, bloco).includes('analisem tudo'));

// Caminho malicioso, nome sensível e link simbólico nunca entram.
assert.equal(caminhoZipSeguro('../fora.md'), false);
assert.equal(caminhoZipSeguro('/abs.md'), false);
assert.equal(caminhoZipSeguro('pasta/ok.md'), true);
const zip2 = montarZip([
  { nome: '../fora.md', dados: 'CONTEUDO-PROIBIDO' },
  { nome: '.env', dados: 'CHAVE=x' },
  { nome: 'meu-secret.txt', dados: 'CONTEUDO-PROIBIDO' },
  { nome: 'link.md', dados: '/etc/passwd', modoUnix: 0o120777 },
  { nome: 'ok.txt', dados: 'pode entrar' },
]);
const r2 = await lerZipSala(ab(zip2), { nomeZip: 'mau.zip' });
assert.deepEqual(r2.arquivos.map(a => a.nome), ['ok.txt']);
assert.equal(r2.ignorados.length, 4);
assert.ok(!formatarZipParaMadames(r2).includes('CONTEUDO-PROIBIDO'));

// Grande: corte por arquivo marcado e teto total respeitado.
const grande = 'a'.repeat(ZIP_LIMITES.maxCharsArquivo + 5000);
const zip3 = montarZip([
  { nome: 'grande.md', dados: grande },
  { nome: 'outro.md', dados: 'b'.repeat(ZIP_LIMITES.maxCharsTotal) },
  { nome: 'terceiro.md', dados: 'c'.repeat(ZIP_LIMITES.maxCharsTotal) },
  { nome: 'sobra.md', dados: 'não cabe' },
]);
const r3 = await lerZipSala(ab(zip3), { nomeZip: 'grande.zip' });
assert.equal(r3.arquivos[0].cortado, true);
assert.ok(r3.arquivos[0].texto.includes('[TEXTO CORTADO AQUI'));
assert.ok(r3.totalChars <= ZIP_LIMITES.maxCharsTotal);
assert.ok(r3.ignorados.some(i => i.nome === 'sobra.md'));

// Zip bomb: tamanho declarado gigante é barrado sem descompactar.
const zip4 = montarZip([
  { nome: 'bomba.md', dados: 'x'.repeat(100), tamanhoDeclarado: 50_000_000 },
  { nome: 'ok.md', dados: 'oi' },
]);
const r4 = await lerZipSala(ab(zip4), { nomeZip: 'bomba.zip' });
assert.deepEqual(r4.arquivos.map(a => a.nome), ['ok.md']);
assert.ok(r4.ignorados[0].motivo.includes('zip bomb'));

// Inválido e entradas demais: erro honesto.
await assert.rejects(() => lerZipSala(ab(Buffer.from('não é zip')), {}), /não parece um ZIP/);
const muitos = montarZip(Array.from({ length: ZIP_LIMITES.maxEntradas + 1 }, (_, i) => ({ nome: 'f' + i + '.txt', dados: 'x' })));
await assert.rejects(() => lerZipSala(ab(muitos), {}), /arquivos demais/);

// Tela: botão visível perto do assunto, prévia, apagar, restrito.
const html = readFileSync(new URL('../chat.html', import.meta.url), 'utf8');
for (const t of ['id="colocar-zip"', 'Colocar ZIP pras madames analisarem', 'id="zip-arquivo"', 'accept=".zip', 'id="zip-previa"', 'id="apagar-zip"', 'Apagar ZIP', 'sai do aparelho', 'Modo restrito/Missão bloqueia', 'Nunca coloque chave'])
  assert.ok(html.includes(t), t);
assert.ok(html.indexOf('id="assunto"') < html.indexOf('id="colocar-zip"'));
assert.ok(html.indexOf('id="madames-logadas"') < html.indexOf('id="chatlog"'), 'labs148: quem está na sala no topo do chat');
const src = readFileSync(new URL('../assets/chat.js', import.meta.url), 'utf8');
for (const t of ['lerZipSala', 'zipTextoAtual()', 'ZIP apagado', 'Modo restrito/Missão ligado: ZIP bloqueado', 'conteúdo do ZIP'])
  assert.ok(src.includes(t), t);
console.log('chat-zip-labs102 OK');
