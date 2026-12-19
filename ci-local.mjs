// CI local = mesmo roteiro do workflow do GitHub, rodável na mão:
//   node ci-local.mjs
// 1) sintaxe de todo assets/*.js  2) 23 testes do qualidade.js
// 3) suíte inteira  4) versão única (index x assets)  5) CSP mínima.
// Sai com código != 0 se qualquer etapa falhar. Sem dependência.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const run = (label, args) => {
  console.log('\n== ' + label + ' ==');
  execFileSync(process.execPath, args, { stdio: 'inherit' });
};
let failed = 0;
const step = (label, fn) => { try { fn(); console.log('ok: ' + label); } catch (e) { failed++; console.error('FALHOU: ' + label + ' — ' + (e.message || e)); } };

step('sintaxe assets/*.js', () => {
  for (const f of readdirSync('assets').filter(f => f.endsWith('.js')))
    execFileSync(process.execPath, ['--check', 'assets/' + f], { stdio: 'pipe' });
});
step('qualidade.js: 23 testes', () => run('node --test tests/qualidade.test.mjs', ['--test', 'tests/qualidade.test.mjs']));
step('suíte inteira', () => {
  // Grok-02: coleta TODAS as falhas (não aborta na primeira) e
  // maxBuffer grande — o padrão de 1 MB do Node matava teste falho
  // com saída grande (ENOBUFS) escondendo a causa real.
  const falhas = [];
  for (const f of readdirSync('tests').filter(f => f.endsWith('.test.mjs')).sort()) {
    try {
      execFileSync(process.execPath, ['tests/' + f],
        { stdio: 'pipe', maxBuffer: 64 * 1024 * 1024 });
    } catch (e) {
      const msg = [e?.stderr, e?.stdout].map(b => b ? String(b).trim() : '')
        .filter(Boolean).join(' | ') || String(e?.message || e);
      falhas.push(`${f}: ${msg.split('\n').slice(-4).join(' | ')}`);
    }
  }
  if (falhas.length)
    throw new Error(`${falhas.length} arquivo(s) falharam:\n  ` + falhas.join('\n  '));
});
step('versão única index x assets', () => {
  const index = readFileSync('index.html', 'utf8');
  const m = index.match(/\?v=(labs\d+)/);
  if (!m) throw new Error('index sem ?v=labsN');
  const v = m[1];
  for (const dir of ['assets', '.']) {
    for (const f of readdirSync(dir)) {
      if (!/\.(js|html)$/.test(f)) continue;
      const text = readFileSync(dir + '/' + f, 'utf8');
      const other = [...text.matchAll(/\?v=(labs\d+)/g)].map(x => x[1]).filter(x => x !== v);
      if (other.length) throw new Error(`${dir}/${f} cita ${other[0]}, index é ${v}`);
    }
  }
});
step('fonte única: rodapé/README sem versão velha como atual', () => {
  const sw = readFileSync('sw.js', 'utf8');
  const v = sw.match(/const VERSION='(labs\d+)'/)?.[1];
  if (!v) throw new Error('sw.js sem VERSION labsN');
  const chat = readFileSync('chat.html', 'utf8');
  const rodape = [...chat.matchAll(/Sala de Agentes (labs\d+)/g)].map(x => x[1]);
  if (rodape.length !== 1 || rodape[0] !== v)
    throw new Error(`rodapé chat.html ${rodape.join(',')||'ausente'} != sw ${v}`);
  if (!chat.includes('Versão estável ' + v + '.'))
    throw new Error('chat.html sem "Versão estável ' + v + '."');
  // Guard Google item1: qualquer labsN divergente no chat.html
  // (ex. labs108 residual) barra; histórico fora dele não entra.
  const labsDivergentes=[...chat.matchAll(/\b(labs\d+)\b/g)].map(m=>m[1]).filter(x=>x!==v);
  if (labsDivergentes.length)
    throw new Error(`chat.html cita labs divergente ${labsDivergentes[0]}, atual é ${v}`);
  for (const f of ['README.md', 'README.en.md']) {
    const text = readFileSync(f, 'utf8');
    if (!text.includes(v)) throw new Error(f + ' sem a versão atual ' + v);
    for (const m of text.matchAll(/\?v=(labs\d+)/g))
      if (m[1] !== v) throw new Error(`${f} cita ?v=${m[1]} como atual, atual é ${v}`);
  }
  const readme = readFileSync('README.md', 'utf8');
  if (/Tradutor[^\n]*1\.1\.192|versão 1\.1\.192/.test(readme))
    throw new Error('README cita Tradutor 1.1.192 como atual');
});
step('CSP mínima do navegador', () => {
  const index = readFileSync('index.html', 'utf8');
  for (const need of ["object-src 'none'", "base-uri 'self'", "form-action 'self'", "'wasm-unsafe-eval'", 'worker-src'])
    if (!index.includes(need)) throw new Error('CSP sem ' + need);
});

// Soberania: nenhum fetch novo fora do ponto único de saída. Linha
// nova com rede precisa entrar aqui com justificativa — e, se leva
// texto da pessoa, passar por assertEgressUrl antes.
const EGRESS_ALLOW=[
  ['app.js',/fetch\(`assets\/i18n\//,'dicionário local do próprio site'],
  ['i18n-chat.js',/fetch\(`assets\/i18n-chat\//,'dicionário local do #sala, próprio site'],
  ['escola.js',/fetchImpl=fetch/,'ponto único de saída, com assertEgressUrl em callProvider'],
  ['chat.js',/fetch\(url,\{headers:tok/,'GitHub raw do repo da pessoa, host validado em githubRawUrl'],
  ['visitas.js',/\/v1\/(visitas|stats)/,'contador de visitas agregado do Worker do Tradutor, sem conteúdo/chave'],
  ['nuvem.js',/fetchImpl=globalThis\.fetch/,'GitHub/Google da pessoa, hosts oficiais validados em nuvem.js, token só memória'],
  ['nuvem.js',/await fetch\(url/,'Drive da pessoa, host googleapis fixo, token só memória'],
  ['nuvem.js',/await fetch\(e\.url/,'Gmail enviar da pessoa, host gmail.googleapis fixo'],
  ['benchmark-pagina.js',/\/v1\/(stats)/,'benchmark agregado opt-in da página, esquema fechado sem conteúdo/chave'],
];
step('soberania: fetch só no ponto único', () => {
  const bad = [];
  for (const f of readdirSync('assets').filter(f => f.endsWith('.js'))) {
    readFileSync('assets/' + f, 'utf8').split('\n').forEach((line, i) => {
      if (!/\bfetch\s*\(|sendBeacon|XMLHttpRequest|new WebSocket|EventSource/.test(line)) return;
      if (line.trim().startsWith('//')) return;
      if (!EGRESS_ALLOW.some(([file, re]) => file === f && re.test(line)))
        bad.push(`assets/${f}:${i + 1} ${line.trim().slice(0, 100)}`);
    });
  }
  if (bad.length) throw new Error('fetch fora do ponto único:\n' + bad.join('\n'));
});
// qualidade.js é o MESMO arquivo nos dois repos: o hash esperado é
// igual nos dois ci-local.mjs — mexeu num repo sem copiar pro outro
// (e sem atualizar os dois hashes), o CI barra.
step('qualidade.js idêntico nos dois repos (sha256)', () => {
  const sha = createHash('sha256').update(readFileSync('assets/qualidade.js')).digest('hex');
  if (sha !== 'd3f8dbb05407d2048195377f2346427ddc0276e1d4b9f862e2b09afe188e8fd5') throw new Error('qualidade.js divergiu: ' + sha);
});

step('workflow presente e executando ci-local (Grok-02)', () => {
  if (!existsSync('.github/workflows/ci.yml')) throw new Error('.github/workflows/ci.yml ausente: erro estrutural é falha, não aviso');
  const wf = readFileSync('.github/workflows/ci.yml', 'utf8');
  for (const need of ["node-version: '22'", 'node ci-local.mjs', 'contents: read'])
    if (!wf.includes(need)) throw new Error('workflow sem ' + need);
  for (const action of ['actions/checkout', 'actions/setup-node'])
    if (!new RegExp(action.replace('/', '\\/') + '@[0-9a-f]{40}').test(wf))
      throw new Error('workflow sem pin SHA completo de ' + action);
});
console.log(failed ? `\nCI local: ${failed} etapa(s) falharam.` : '\nCI local: tudo verde.');
process.exit(failed ? 1 : 0);
