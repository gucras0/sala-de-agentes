import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {parseGithub,urlsGithub,buscarArvore,lerArquivo,propostaPR,ESCOPOS_GOOGLE,montarUploadDrive,montarEmailGmail,sanitizarProjeto,demoProjeto} from '../assets/nuvem.js';
const html=readFileSync(new URL('../nuvem.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../assets/nuvem.js',import.meta.url),'utf8');
test('parse github url/blob/tree/shorthand e rejeita host estranho',()=>{
 assert.deepEqual(parseGithub('https://github.com/gucras0/sala-de-agentes'),{owner:'gucras0',repo:'sala-de-agentes',branch:'main',path:''});
 assert.equal(parseGithub('https://github.com/a/b/blob/dev/src/x.js').path,'src/x.js');
 assert.equal(parseGithub('a/b').repo,'b');assert.throws(()=>parseGithub('https://evil.example/a/b'));assert.throws(()=>parseGithub('a/b/../../etc'));});
test('urls api zip diff oficiais',()=>{const u=urlsGithub(parseGithub('a/b'));assert.match(u.arvore,/api\.github\.com\/repos\/a\/b\/git\/trees\/main\?recursive=1/);assert.match(u.zip,/codeload\.github\.com\/a\/b\/zip\/refs\/heads\/main/);assert.match(u.comparar('main','feat'),/compare\/main\.\.\.feat/);});
test('arvore e arquivo com fetch mock, token só header',async()=>{
 const calls=[];const f=async(url,o)=>{calls.push([url,o]);return{ok:true,status:200,json:async()=>url.includes('/trees/')?{tree:[{path:'a.js',type:'blob',size:3}],truncated:false}:{content:btoa('ola'),encoding:'base64',name:'a.js'}}};
 const t=await buscarArvore(parseGithub('a/b'),{fetchImpl:f,token:'SEGREDO'});assert.equal(t.itens[0].path,'a.js');
 const a=await lerArquivo(parseGithub('a/b'),'a.js',{fetchImpl:f,token:'SEGREDO'});assert.equal(a.texto,'ola');
 assert.equal(calls[0][1].headers.Authorization,'Bearer SEGREDO');assert.ok(!JSON.stringify(t).includes('SEGREDO'));});
test('erro github nomeado sem retry',async()=>{const f=async()=>({ok:false,status:403,json:async()=>({})});
 await assert.rejects(()=>buscarArvore(parseGithub('a/b'),{fetchImpl:f}),/limite-github.*sem retry/);});
test('proposta PR nunca merge/main',()=>{const p=propostaPR(parseGithub('a/b'),'grupo-jornalistas/x');assert.equal(p.mergeAutomatico,false);assert.match(p.url,/quick_pull=1/);});
test('google escopo minimo drive.file e gmail.send separado',()=>{
 assert.equal(ESCOPOS_GOOGLE.drive,'https://www.googleapis.com/auth/drive.file');
 assert.equal(ESCOPOS_GOOGLE.gmail,'https://www.googleapis.com/auth/gmail.send');
 assert.ok(!Object.values(ESCOPOS_GOOGLE).join(' ').includes('auth/drive '));});
test('upload drive e email gmail montados sem token no corpo',()=>{
 const u=montarUploadDrive({nome:'projeto.json',conteudo:'{}'});assert.match(u.url,/upload\/drive\/v3\/files/);assert.ok(!u.corpo.includes('Bearer'));
 const e=montarEmailGmail({para:'eu@example.com',assunto:'projeto',texto:'{}'});assert.ok(e.raw.length>10);assert.ok(!e.raw.includes('Bearer'));});
test('sanitizar projeto tira chave token senha',()=>{
 const s=sanitizarProjeto({nome:'x',token:'abc',chave:'def',aninhado:{password:'ghi',ok:1}});
 assert.deepEqual(s,{nome:'x',aninhado:{ok:1}});});
test('pagina nuvem botoes grandes demo local oauth sem senha',()=>{
 for(const id of ['repo','puxar','arvore','codigo','baixar-zip','google-entrar','drive-salvar','drive-abrir','gmail-enviar','demo','parar'])assert.ok(html.includes(`id="${id}"`),id);
 assert.match(html,/Drive é o armazenamento/);assert.match(html,/sem senha/);assert.match(html,/demo\/local/);
 assert.ok(!/localStorage\.setItem\([^)]*(token|chave)/i.test(js));assert.ok(!/console\.log/.test(js));});
test('demo offline',()=>{assert.ok(demoProjeto().itens.length>=2);});
