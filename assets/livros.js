// Livros da Sala: texto, legenda, PDF e ZIP/CBZ com texto dentro.
// Tudo no aparelho. PDF/ZIP só baixam o motor (pdf.js/JSZip do CDN,
// mesma versão do Tradutor) quando a pessoa escolhe esse formato —
// o arquivo em si nunca sai daqui. CBZ de mangá é imagem: sem texto
// dentro, avisa em vez de fingir que leu (OCR é no Tradutor).
export const BOOK_ACCEPT = '.txt,.md,.markdown,.json,.csv,.srt,.vtt,.ass,.pdf,.cbz,.zip,text/plain,text/markdown,application/json,text/csv,application/pdf,application/zip,application/x-cbz';
export const BOOK_TEXT_LIMIT = 60000;
const TEXT_EXT = new Set(['txt', 'md', 'markdown', 'json', 'csv']);
const SUB_EXT = new Set(['srt', 'vtt', 'ass']);
export const bookExt = name => String(name || '').toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || '';
export function bookKind(name) {
  const ext = bookExt(name);
  if (TEXT_EXT.has(ext)) return 'texto';
  if (SUB_EXT.has(ext)) return 'legenda';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'cbz' || ext === 'zip') return 'zip';
  return null;
}
// Teto por formato: texto/legenda pequenos; PDF/ZIP de livro são
// maiores, mas só o texto extraído fica (limitado abaixo), página a
// página / entrada a entrada, sem guardar o binário.
export const bookSizeLimit = kind => (kind === 'pdf' || kind === 'zip' ? 30 : 2) * 1024 * 1024;
export const cleanBookText = raw => String(raw || '').replace(/\u0000/g, '').slice(0, BOOK_TEXT_LIMIT);
// Legenda vira só a fala: sem número de cue, sem tempo, sem estilo.
export function subtitleText(raw, ext) {
  const lines = String(raw || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  for (const line of lines) {
    const s = line.trim();
    if (!s || s === 'WEBVTT' || /^\d+$/.test(s)) continue;
    if (/-->\s*\d/.test(s) || /^\d{1,2}:\d{2}(:\d{2})?[.,]\d+\s*-->/.test(s)) continue;
    if (/^(NOTE|STYLE|REGION)\b/.test(s)) continue;
    if (ext === 'ass') {
      if (!/^Dialogue:/i.test(s)) continue;
      // Dialogue: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
      const text = s.split(',').slice(9).join(',')
        .replace(/\{[^}]*\}/g, '').replace(/\\N/gi, ' ').replace(/\\h/g, ' ').trim();
      if (text) out.push(text);
      continue;
    }
    const text = s.replace(/<[^>]+>/g, '').trim();
    if (text) out.push(text);
  }
  return cleanBookText(out.join('\n'));
}
async function pdfText(file, loadPdf) {
  const pdfjs = loadPdf ? await loadPdf() : await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.min.mjs');
  if (!loadPdf) pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.worker.min.mjs';
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer(), disableFontFace: true }).promise;
  try {
    let texto = '';
    for (let p = 1; p <= pdf.numPages && texto.length < BOOK_TEXT_LIMIT; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      texto += tc.items.map(it => it.str + (it.hasEOL ? '\n' : ' ')).join('') + '\n';
      page.cleanup?.();
    }
    return cleanBookText(texto);
  } finally { await pdf.destroy?.().catch(() => {}); }
}
async function zipText(file, loadZip) {
  const JSZip = loadZip ? await loadZip()
    : (await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm')).default;
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const entries = Object.values(zip.files)
    .filter(e => !e.dir && (TEXT_EXT.has(bookExt(e.name)) || SUB_EXT.has(bookExt(e.name))))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  let texto = '';
  for (const e of entries) {
    if (texto.length >= BOOK_TEXT_LIMIT) break;
    const raw = await e.async('string');
    texto += (SUB_EXT.has(bookExt(e.name)) ? subtitleText(raw, bookExt(e.name)) : cleanBookText(raw)) + '\n';
  }
  return cleanBookText(texto);
}
// deps injetáveis pra teste sem rede: {loadPdf, loadZip}.
export async function extractBookText(file, deps = {}) {
  const kind = bookKind(file?.name);
  if (!kind) throw new Error('formato');
  if (file.size > bookSizeLimit(kind)) throw new Error('tamanho');
  let texto;
  if (kind === 'texto') texto = cleanBookText(await file.text());
  else if (kind === 'legenda') texto = subtitleText(await file.text(), bookExt(file.name));
  else if (kind === 'pdf') texto = await pdfText(file, deps.loadPdf);
  else texto = await zipText(file, deps.loadZip);
  if (!texto.trim()) throw new Error('sem-texto');
  return texto;
}
