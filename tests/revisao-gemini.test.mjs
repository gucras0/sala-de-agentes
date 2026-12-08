// Revisão Gemini: (1) SW só cai no index.html em navegação offline;
// (2) aria-label fixos do index.html traduzidos via data-i18n-aria.
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';

// --- (1) sw.js: comportamento, não só texto ---
const swSrc = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const ORIGIN = 'https://exemplo.github.io';
function loadSw(cacheEntries) {
  const store = new Map(Object.entries(cacheEntries));
  const handlers = {};
  const sandbox = {
    console, URL, Response, setTimeout, clearTimeout,
    location: {origin: ORIGIN, href: ORIGIN + '/sala-agentes/sw.js?v=labs14'},
    fetch: async () => { throw new TypeError('offline'); },
    caches: {
      open: async () => ({add: async () => {}, put: async () => {}}),
      keys: async () => [], delete: async () => true,
      match: async arg => store.get(typeof arg === 'string' ? arg : arg.url),
    },
    self: {
      addEventListener: (type, fn) => { handlers[type] = fn; },
      skipWaiting: async () => {}, clients: {claim: async () => {}},
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(swSrc, sandbox);
  return async request => {
    let promised;
    handlers.fetch({request, respondWith: p => { promised = p; }, waitUntil: () => {}});
    return promised;
  };
}
const req = (path, mode) => ({method: 'GET', url: ORIGIN + path, mode});

// navegação offline sem cache da rota -> index.html do cache
{
  const dispatch = loadSw({'index.html': new Response('<html>sala</html>')});
  const r = await dispatch(req('/sala-agentes/rota', 'navigate'));
  assert.equal(await r.text(), '<html>sala</html>', 'navigate offline cai no index.html');
}
// GET que não é navegação (asset/i18n) offline sem cache -> erro de rede,
// nunca o HTML do index no lugar do arquivo pedido
for (const mode of ['cors', 'no-cors', 'same-origin']) {
  const dispatch = loadSw({'index.html': new Response('<html>sala</html>')});
  const r = await dispatch(req('/sala-agentes/assets/i18n/gn.json', mode));
  assert.equal(r.type, 'error', `${mode} offline sem cache é Response.error()`);
  assert.equal(r.status, 0, `${mode} offline sem cache não é 200 HTML`);
}
// GET que não é navegação, mas está no cache -> serve o cache
{
  const url = ORIGIN + '/sala-agentes/assets/app.css';
  const dispatch = loadSw({[url]: new Response('css'), 'index.html': new Response('<html>sala</html>')});
  const r = await dispatch(req('/sala-agentes/assets/app.css', 'no-cors'));
  assert.equal(await r.text(), 'css', 'asset em cache continua servido offline');
}
console.log('sw-fallback-navigate OK');

// --- (2) aria-label traduzido ---
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
// nenhum aria-label fixo em inglês/português solto dos três controles
for (const fixed of ['aria-label="language"', 'aria-label="difficulty"', 'aria-label="progresso"'])
  assert.ok(!html.includes(fixed), `sem aria-label fixo ${fixed}`);
// os três controles declaram a chave; language/difficulty reaproveitam
// chaves existentes, progress é a chave nova
const ariaKeys = [...html.matchAll(/data-i18n-aria="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(ariaKeys.sort(), ['difficulty', 'language', 'music', 'progress', 'searchFree', 'streamingTitle']);
for (const [id, key] of [['lang', 'language'], ['guideBar', 'progress'], ['difficulty', 'difficulty']]) {
  const tag = html.match(new RegExp(`<[^>]*id="${id}"[^>]*>`))[0];
  assert.ok(tag.includes(`data-i18n-aria="${key}"`), `#${id} usa data-i18n-aria="${key}"`);
}
// app.js aplica a tradução no mesmo applyDict dos outros data-i18n-*
assert.ok(app.includes("document.querySelectorAll('[data-i18n-aria]')"), 'applyDict varre data-i18n-aria');
assert.ok(app.includes("setAttribute('aria-label',t(e.dataset.i18nAria))"), 'aria-label vem do dicionário');
// 37 línguas (guarani 2ª): paridade de chaves e as três chaves aria
// preenchidas em todas; fallback inicial do HTML bate com o pt
const langs = ['pt', 'gn', 'en', 'es', 'fr', 'ar', 'da', 'de', 'zh', 'ja', 'ru', 'sl', 'uk', 'az', 'it', 'rm', 'fa', 'af', 'zu', 'xh', 'id', 'eo', 'sv', 'ga', 'jv', 'zh-TW', 'hi', 'ko', 'tr', 'vi', 'th', 'pl', 'nl', 'he', 'tup', 'sux', 'ms'];
assert.equal(langs.length, 37); assert.equal(langs[1], 'gn');
const dicts = Object.fromEntries(langs.map(l =>
  [l, JSON.parse(fs.readFileSync(new URL(`../assets/i18n/${l}.json`, import.meta.url), 'utf8'))]));
for (const l of langs) {
  assert.deepEqual(Object.keys(dicts[l]).sort(), Object.keys(dicts.pt).sort(), `${l} paridade de chaves`);
  for (const k of ariaKeys) assert.ok(String(dicts[l][k]).trim(), `${l}.${k} preenchido`);
}
assert.notEqual(dicts.gn.progress, dicts.pt.progress, 'progress traduzido no guarani');
assert.notEqual(dicts.en.progress, dicts.pt.progress, 'progress traduzido no inglês');
for (const [id, key] of [['lang', 'language'], ['guideBar', 'progress'], ['difficulty', 'difficulty']]) {
  const tag = html.match(new RegExp(`<[^>]*id="${id}"[^>]*>`))[0];
  assert.ok(tag.includes(`aria-label="${dicts.pt[key]}"`), `#${id} fallback inicial = pt.${key}`);
}
console.log('aria-i18n OK 37 línguas x', Object.keys(dicts.pt).length, 'chaves');

// --- (3) SW: put no cache dentro de waitUntil ---
// Sem waitUntil o navegador pode suspender o SW logo após responder
// e a gravação no cache nunca acontece.
{
  const handlers = {};
  let waited = null, putDone = false;
  const sandbox = {
    console, URL, Response, setTimeout, clearTimeout,
    location: {origin: ORIGIN, href: ORIGIN + '/sala-agentes/sw.js?v=labs14'},
    fetch: async () => new Response('novo', {status: 200}),
    caches: {
      open: async () => ({add: async () => {}, put: async () => { putDone = true; }}),
      keys: async () => [], delete: async () => true,
      match: async () => undefined,
    },
    self: {
      addEventListener: (type, fn) => { handlers[type] = fn; },
      skipWaiting: async () => {}, clients: {claim: async () => {}},
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(swSrc, sandbox);
  let promised;
  handlers.fetch({request: req('/sala-agentes/assets/app.js', 'cors'),
    respondWith: p => { promised = p; },
    waitUntil: p => { waited = p; }});
  const r = await promised;
  assert.equal(await r.text(), 'novo');
  assert.ok(waited, 'cache put registrado em waitUntil');
  await waited;
  assert.equal(putDone, true, 'put concluiu dentro do waitUntil');
}
console.log('sw-waituntil-cache OK');

// --- (4) versão única index/SW, PT padrão nas tags, aria da música ---
{
  const appSrc = fs.readFileSync(new URL('../assets/app.js', import.meta.url), 'utf8');
  const versions = new Set([...(html + appSrc).matchAll(/\?v=([a-z0-9-]+)/g)].map(m => m[1]));
  assert.deepEqual([...versions], ['labs14'], 'uma versão só em index e imports');
  assert.match(appSrc, /register\('sw\.js\?v=labs14'/, 'SW registrado com a mesma versão');
  assert.match(swSrc, /searchParams\.get\('v'\)/, 'SW lê a versão do registro');
  assert.ok(!/sala-agentes-v\d/.test(swSrc), 'sem número de versão separado no SW');
  // toda tag data-i18n já nasce com o texto português (sem JS/sem rede
  // a página não fica em branco); placeholder idem
  const pt = JSON.parse(fs.readFileSync(new URL('../assets/i18n/pt.json', import.meta.url), 'utf8'));
  const esc = t => t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  for (const m of html.matchAll(/<(\w+)[^>]*data-i18n="([^"]+)"[^>]*>([^<]*)<\/\1>/g))
    assert.equal(m[3], esc(pt[m[2]]), `texto padrão pt em data-i18n=${m[2]}`);
  for (const m of html.matchAll(/data-i18n-ph="([^"]+)"[^>]*placeholder="([^"]*)"/g))
    assert.equal(m[2], esc(pt[m[1]]).replace(/"/g,'&quot;'), `placeholder padrão pt ${m[1]}`);
  // música: região nomeada, iframe fora da tabulação/árvore com título
  assert.match(html, /id="music" role="region" data-i18n-aria="music" aria-label="Música: Rubik's Cube Human Rights"/);
  const musica = fs.readFileSync(new URL('../assets/musica.js', import.meta.url), 'utf8');
  assert.match(musica, /aria-label.*Música de fundo: Rubik's Cube Human Rights/);
  assert.match(musica, /fr\.tabIndex=-1/);
  assert.match(musica, /fr\.title=/);
}
console.log('versao-unica-pt-padrao-musica-aria OK');
