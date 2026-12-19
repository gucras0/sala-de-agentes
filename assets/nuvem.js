// Nuvem labs170 — GitHub + Google (Drive/Gmail) no navegador.
// Clean-room, código próprio AGPL. APIs oficiais:
// GitHub REST (CORS *), Google Identity Services token model,
// Drive API drive.file, Gmail API gmail.send.
// Regras: token/chave só em memória, nunca salvo/log/export;
// sem senha; escopo mínimo; erro nomeado sem retry; Gustavo decide.
// Nome da página: Grupo de jornalistas asiáticos.
// Nome registrado do PR Agent: Grupo de jornalistas paquistaneses.
export const TITULO_PAGINA='Grupo de jornalistas asiáticos';
export const NOME_PR_AGENT='Grupo de jornalistas paquistaneses';
export const ESCOPOS_GOOGLE={
 drive:'https://www.googleapis.com/auth/drive.file',
 gmail:'https://www.googleapis.com/auth/gmail.send'};
const nomeOk=s=>/^[A-Za-z0-9_.-]+$/.test(s)&&!s.includes('..');
export function parseGithub(entrada){
 let s=String(entrada||'').trim();if(!s)throw new Error('repo-vazio: cole a URL do GitHub');
 let branch='main',path='';
 if(/^https?:\/\//i.test(s)){
  const u=new URL(s);
  if(u.hostname==='raw.githubusercontent.com'){
   const p=u.pathname.split('/').filter(Boolean);
   if(p.length<4)throw new Error('url-raw-incompleta');
   const[owner,repo,br,...rest]=p;branch=br;path=rest.join('/');
   if(!nomeOk(owner)||!nomeOk(repo))throw new Error('repo-invalido');
   return{owner,repo:repo.replace(/\.git$/,''),branch,path};}
  if(u.hostname!=='github.com')throw new Error('host-nao-github: só github.com');
  const p=u.pathname.split('/').filter(Boolean);
  if(p.length<2)throw new Error('url-github-incompleta');
  const[owner,repoRaw]=p;const repo=repoRaw.replace(/\.git$/,'');
  if(p[2]==='tree'||p[2]==='blob'){branch=p[3]||'main';path=p.slice(4).join('/');}
  if(!nomeOk(owner)||!nomeOk(repo))throw new Error('repo-invalido');
  return{owner,repo,branch,path};}
 const p=s.split('/').filter(Boolean);
 if(p.length!==2||!nomeOk(p[0])||!nomeOk(p[1]))throw new Error('repo-invalido: use dono/repo ou URL do GitHub');
 return{owner:p[0],repo:p[1].replace(/\.git$/,''),branch,path};}
export function urlsGithub({owner,repo,branch='main'}){
 const enc=encodeURIComponent;const api=`https://api.github.com/repos/${owner}/${repo}`;
 return{repo:api,arvore:`${api}/git/trees/${enc(branch)}?recursive=1`,
  conteudo:p=>`${api}/contents/${String(p).split('/').map(enc).join('/')}?ref=${enc(branch)}`,
  zip:`https://codeload.github.com/${owner}/${repo}/zip/refs/heads/${branch.split('/').map(enc).join('/')}`,
  zipball:`${api}/zipball/${enc(branch)}`,
  comparar:(base,head)=>`https://github.com/${owner}/${repo}/compare/${base}...${head}`,
  web:`https://github.com/${owner}/${repo}`}; }
function headersGithub(token){const h={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
 if(token)h.Authorization='Bearer '+token;return h;}
async function chamarGithub(url,{fetchImpl=globalThis.fetch,token,signal,metodo='GET',corpo}={}){
 let r;try{r=await fetchImpl(url,{method:metodo,headers:{...headersGithub(token),...(corpo?{'Content-Type':'application/json'}:{})},body:corpo?JSON.stringify(corpo):undefined,signal});}
 catch(e){if(e?.name==='AbortError')throw new Error('parado-pela-pessoa');throw new Error('rede-ou-cors-github: sem contorno, sem retry');}
 if(r.status===403||r.status===429)throw new Error('limite-github: pausado-cota, sem retry; espere ou use seu token');
 if(r.status===404)throw new Error('repo-nao-encontrado-ou-privado: confira URL ou use seu token');
 if(r.status===401)throw new Error('token-github-recusado: confira o token, sem retry');
 if(!r.ok)throw new Error('github-http-'+r.status+': erro nomeado, sem retry');
 return r;}
export async function buscarArvore(repo,{fetchImpl,token,signal}={}){
 const r=await chamarGithub(urlsGithub(repo).arvore,{fetchImpl,token,signal});
 const j=await r.json();
 return{itens:(j.tree||[]).map(x=>({path:x.path,tipo:x.type,tamanho:x.size??null,sha:x.sha})),
  truncado:!!j.truncated,aviso:j.truncated?'árvore truncada pelo GitHub: abra pastas uma a uma':'nao-truncado'};}
export async function lerArquivo(repo,path,{fetchImpl,token,signal}={}){
 if(!path||path.includes('..'))throw new Error('caminho-invalido');
 const r=await chamarGithub(urlsGithub(repo).conteudo(path),{fetchImpl,token,signal});
 const j=await r.json();
 if(Array.isArray(j))return{pasta:true,itens:j.map(x=>({path:x.path,tipo:x.type,tamanho:x.size??null}))};
 let texto='';
 if(j.encoding==='base64'&&j.content){const bin=atob(j.content.replace(/\n/g,''));
  texto=new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)));}
 return{nome:j.name,path:j.path,tamanho:j.size??null,texto,downloadUrl:j.download_url||null};}
export async function compararDiff(repo,base,head,{fetchImpl,token,signal}={}){
 const api=`https://api.github.com/repos/${repo.owner}/${repo.repo}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`;
 const r=await chamarGithub(api,{fetchImpl,token,signal});const j=await r.json();
 return{arquivos:(j.files||[]).map(f=>({path:f.filename,status:f.status,adicoes:f.additions,remocoes:f.deletions,patch:f.patch||'patch-nao-informado'})),
  commits:(j.commits||[]).length};}
export function propostaPR(repo,branch,base='main'){
 if(!branch||branch==='main'||branch===base)throw new Error('branch-de-proposta-obrigatoria: nunca main direto');
 return{branch,base,mergeAutomatico:false,aprovaProprio:false,
  url:`https://github.com/${repo.owner}/${repo.repo}/compare/${base}...${branch}?quick_pull=1`,
  portoes:['branch de proposta, nunca main direto','testes vermelho→verde','verificador separado',NOME_PR_AGENT+' revisa','Gustavo aprova publicar','nunca merge sozinho']};}
// Escrita GitHub só com token da própria pessoa, em memória.
// Sequência oficial: ref base -> criar branch -> contents -> PR draft.
export async function criarPropostaGithub(repo,{branch,base='main',arquivo,conteudo,mensagem,titulo,token,fetchImpl,signal}={}){
 if(!token)throw new Error('token-proprio-ausente: leitura pública não precisa; escrever precisa do seu token');
 propostaPR(repo,branch,base);
 const api=`https://api.github.com/repos/${repo.owner}/${repo.repo}`;
 const ref=await(await chamarGithub(`${api}/git/ref/heads/${encodeURIComponent(base)}`,{fetchImpl,token,signal})).json();
 const sha=ref?.object?.sha;if(!sha)throw new Error('sha-base-nao-informado');
 await chamarGithub(`${api}/git/refs`,{fetchImpl,token,signal,metodo:'POST',corpo:{ref:'refs/heads/'+branch,sha}});
 const bytes=new TextEncoder().encode(String(conteudo||''));let bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));const b64=btoa(bin);
 await chamarGithub(`${api}/contents/${String(arquivo).split('/').map(encodeURIComponent).join('/')}`,
  {fetchImpl,token,signal,metodo:'PUT',corpo:{message:mensagem||'Proposta do '+NOME_PR_AGENT,content:b64,branch}});
 const pr=await(await chamarGithub(`${api}/pulls`,{fetchImpl,token,signal,metodo:'POST',
  corpo:{title:titulo||'Proposta '+branch,head:branch,base,draft:true,
   body:'Proposta do '+NOME_PR_AGENT+'. Verificador separado + Gustavo aprova. Nunca merge sozinho.'}})).json();
 return{prUrl:pr.html_url||'pr-criado-url-nao-informada',branch,mergeAutomatico:false};}
export function sanitizarProjeto(v){
 if(Array.isArray(v))return v.map(sanitizarProjeto);
 if(v&&typeof v==='object'){const o={};
  for(const[k,val]of Object.entries(v)){
   if(/token|chave|key|senha|password|secret|authorization/i.test(k))continue;
   o[k]=sanitizarProjeto(val);}return o;}
 return v;}
export function montarUploadDrive({nome='projeto-sala.json',conteudo='{}'}={}){
 const boundary='sala-nuvem-boundary';
 const corpo=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:nome,mimeType:'application/json'})}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${conteudo}\r\n--${boundary}--`;
 return{url:'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
  metodo:'POST',contentType:`multipart/related; boundary=${boundary}`,corpo};}
export function montarEmailGmail({para,assunto='Projeto da Sala',texto=''}={}){
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(para||'')))throw new Error('email-destino-invalido');
 const msg=`To: ${para}\r\nSubject: ${assunto}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${texto}`;
 const mb=new TextEncoder().encode(msg);let mbin='';for(let i=0;i<mb.length;i+=8192)mbin+=String.fromCharCode(...mb.subarray(i,i+8192));const raw=btoa(mbin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return{url:'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',metodo:'POST',raw};}
export function demoProjeto(){return{repo:'demo/local',branch:'main',truncado:false,
 itens:[{path:'README.md',tipo:'blob',tamanho:42},{path:'src/app.js',tipo:'blob',tamanho:128},{path:'tests/app.test.mjs',tipo:'blob',tamanho:64}],
 aviso:'demo/local sem rede, sem chave, sem gastar fichinha'};}
// ---- navegador (só roda na página) ----
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);let repoAtual=null,arvoreAtual=null,googleToken=null,ctrl=null;
 const saida=t=>{const e=$('saida');if(e)e.textContent=typeof t==='string'?t:JSON.stringify(sanitizarProjeto(t),null,2);};
 const projetoAtual=()=>sanitizarProjeto({titulo:TITULO_PAGINA,prAgent:NOME_PR_AGENT,repo:repoAtual,arvore:arvoreAtual,codigo:$('codigo')?.value||''});
 const baixar=(nome,texto,tipo='application/json')=>{const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);};
 $('demo')?.addEventListener('click',()=>{arvoreAtual=demoProjeto();repoAtual={owner:'demo',repo:'local',branch:'main'};
  $('arvore').textContent=arvoreAtual.itens.map(i=>i.path).join('\n');saida(arvoreAtual.aviso);});
 $('parar')?.addEventListener('click',()=>{ctrl?.abort();saida('Parado pela pessoa. Sem retry.');});
 $('puxar')?.addEventListener('click',async()=>{try{ctrl=new AbortController();
   repoAtual=parseGithub($('repo').value);repoAtual.branch=$('branch').value.trim()||repoAtual.branch;
   arvoreAtual=await buscarArvore(repoAtual,{token:$('token-github').value.trim()||undefined,signal:ctrl.signal});
   $('arvore').textContent=arvoreAtual.itens.map(i=>(i.tipo==='tree'?'📁 ':'📄 ')+i.path).join('\n')||'repo vazio';
   $('baixar-zip').href=urlsGithub(repoAtual).zip;
   saida(`${arvoreAtual.itens.length} itens. ${arvoreAtual.aviso}`);}catch(e){saida(e.message);}});
 $('abrir-arquivo')?.addEventListener('click',async()=>{try{if(!repoAtual)repoAtual=parseGithub($('repo').value);
   const a=await lerArquivo(repoAtual,$('caminho').value.trim(),{token:$('token-github').value.trim()||undefined});
   $('codigo').value=a.texto||JSON.stringify(a,null,2);saida('Arquivo aberto: '+(a.path||$('caminho').value));}catch(e){saida(e.message);}});
 $('diff')?.addEventListener('click',async()=>{try{if(!repoAtual)repoAtual=parseGithub($('repo').value);
   const d=await compararDiff(repoAtual,$('branch').value.trim()||'main',$('branch-proposta').value.trim(),
    {token:$('token-github').value.trim()||undefined});
   $('codigo').value=d.arquivos.map(f=>`--- ${f.path} +${f.adicoes} -${f.remocoes}\n${f.patch}`).join('\n\n');
   saida(`${d.arquivos.length} arquivo(s) no diff.`);}catch(e){saida(e.message);}});
 $('proposta')?.addEventListener('click',async()=>{try{if(!repoAtual)repoAtual=parseGithub($('repo').value);
   const branch=$('branch-proposta').value.trim();const p=propostaPR(repoAtual,branch,$('branch').value.trim()||'main');
   if($('token-github').value.trim()){
    const r=await criarPropostaGithub(repoAtual,{branch,base:p.base,arquivo:$('caminho').value.trim()||'proposta.txt',
     conteudo:$('codigo').value,titulo:'Proposta '+branch,token:$('token-github').value.trim()});
    saida('PR draft criado: '+r.prUrl+' — nunca merge sozinho.');}
   else saida('Sem token: abra a proposta no GitHub e confira: '+p.url);}catch(e){saida(e.message);}});
 $('exportar-local')?.addEventListener('click',()=>baixar('projeto-sala.json',JSON.stringify(projetoAtual(),null,2)));
 $('importar-local')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;
  try{const j=sanitizarProjeto(JSON.parse(await f.text()));repoAtual=j.repo;arvoreAtual=j.arvore;
   $('codigo').value=j.codigo||'';$('arvore').textContent=(j.arvore?.itens||[]).map(i=>i.path).join('\n');
   saida('Projeto local aberto, sem chave/token.');}catch{saida('arquivo-local-invalido');}});
 // Google Identity Services: carrega só no clique, token só em memória.
 const entrarGoogle=escopo=>new Promise((resolve,reject)=>{
  const clientId=$('google-client-id').value.trim();
  if(!clientId)return reject(new Error('google-client-id-ausente: crie o cliente Web no Google Cloud e cole o client_id público aqui; sem ele, demo/local funciona'));
  const iniciar=()=>{try{const tc=google.accounts.oauth2.initTokenClient({client_id:clientId,scope:escopo,
    callback:r=>{if(r.error)reject(new Error('google-oauth-'+r.error));else{googleToken=r.access_token;resolve(r);}}});
   tc.requestAccessToken({prompt:''});}catch(e){reject(e);}};
  if(globalThis.google?.accounts?.oauth2)return iniciar();
  const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
  s.onload=iniciar;s.onerror=()=>reject(new Error('google-gsi-nao-carregou: rede/CORS, sem contorno'));
  document.head.append(s);});
 $('google-entrar')?.addEventListener('click',async()=>{try{await entrarGoogle(ESCOPOS_GOOGLE.drive);
   saida('Google conectado nesta sessão (Drive, escopo mínimo drive.file). Token só em memória, sem senha.');}catch(e){saida(e.message);}});
 const driveFetch=async(url,o={})=>{if(!googleToken)await entrarGoogle(ESCOPOS_GOOGLE.drive);
  const r=await fetch(url,{...o,headers:{...(o.headers||{}),Authorization:'Bearer '+googleToken}});
  if(r.status===401){googleToken=null;throw new Error('google-token-expirou: toque entrar de novo, sem retry escondido');}
  if(!r.ok)throw new Error('drive-http-'+r.status+': erro nomeado, sem retry');return r;};
 $('drive-salvar')?.addEventListener('click',async()=>{try{
   const u=montarUploadDrive({nome:'projeto-sala.json',conteudo:JSON.stringify(projetoAtual(),null,2)});
   const r=await driveFetch(u.url,{method:u.metodo,headers:{'Content-Type':u.contentType},body:u.corpo});
   const j=await r.json();saida('Salvo no seu Drive. Arquivo: '+(j.name||'projeto-sala.json')+' id '+(j.id||'nao-informado'));}catch(e){saida(e.message);}});
 $('drive-abrir')?.addEventListener('click',async()=>{try{
   const q=encodeURIComponent("name='projeto-sala.json' and trashed=false");
   const r=await driveFetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc`);
   const j=await r.json();const f=j.files?.[0];
   if(!f)return saida('Nenhum projeto-sala.json criado por este app no seu Drive (drive.file só vê o que o app criou/abriu).');
   const d=await driveFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(f.id)}?alt=media`);
   const proj=sanitizarProjeto(await d.json());repoAtual=proj.repo;arvoreAtual=proj.arvore;$('codigo').value=proj.codigo||'';
   $('arvore').textContent=(proj.arvore?.itens||[]).map(i=>i.path).join('\n');saida('Projeto aberto do seu Drive: '+f.name);}catch(e){saida(e.message);}});
 $('gmail-enviar')?.addEventListener('click',async()=>{try{
   await entrarGoogle(ESCOPOS_GOOGLE.gmail);
   const e=montarEmailGmail({para:$('gmail-para').value.trim(),assunto:TITULO_PAGINA+' — projeto da Sala',
    texto:JSON.stringify(projetoAtual(),null,2)});
   const r=await fetch(e.url,{method:'POST',headers:{Authorization:'Bearer '+googleToken,'Content-Type':'application/json'},
    body:JSON.stringify({raw:e.raw})});
   if(!r.ok)throw new Error('gmail-http-'+r.status+': erro nomeado, sem retry');
   saida('Cópia enviada pelo seu Gmail (escopo só enviar). Drive é o armazenamento; Gmail é a cópia.');}catch(err){saida(err.message);}});
}
