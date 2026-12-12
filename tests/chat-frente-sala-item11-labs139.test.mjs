// Frente Sala item 11 (labs139): auditoria tickets #1-#7, mock
// vermelho->verde só de defeito real provado no código:
// (1) Parar tudo (abort) virava erro CORS e bloqueava a madame;
// (2) escola repetia CORS no mesmo provedor (auth já saía na 1ª);
// (3) reprise guardava apelido humano e ID/UUID crus;
// (4) confirmarChamadaPendente apagava sem-desfecho permanente.
// Sem rede/chave real. Nenhum ticket fechado por este teste.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { callProvider, runSchool } from '../assets/escola.js';
import { prepararReprise, sanitizeReprise } from '../assets/reprise.js';
import { registrarChamadaComCap, marcarChamadaSolicitada, reconciliarChamadasPendentes,
  confirmarChamadaPendente, lerChamadasPendentes, lerContadorSolicitadas } from '../assets/fichinhas.js';
import { MODELOS_LOCAIS } from '../assets/madame-local.js';
import { TUTORIAL_CHAVES, tutorialChavesHtml } from '../assets/tutorial-chaves.js';

const store=()=>{const d={};return{d,getItem:k=>d[k]??null,setItem:(k,v)=>{d[k]=String(v);},removeItem:k=>{delete d[k];}};};

// (1) Parar tudo: abort externo sobe como AbortError, nunca CORS.
{
  const ctl=new AbortController(); let outcome=null;
  const fetchAbort=(url,opts)=>new Promise((_,rej)=>{
    opts.signal.addEventListener('abort',()=>rej(Object.assign(new Error('The operation was aborted'),{name:'AbortError'})));
    setTimeout(()=>ctl.abort(),5);});
  await assert.rejects(
    callProvider({provider:'groq',apiKey:'x',prompt:'oi',signal:ctl.signal,fetchImpl:fetchAbort,
      onChamada:async()=>({pendenteId:'p1'}),onSolicitada:async()=>{},
      onResultado:async(id,r)=>{outcome=r;}}),
    e=>e.name==='AbortError'&&!/CORS|não respondeu/.test(e.message),
    'Parar tudo não vira erro CORS');
  assert.equal(outcome,'abortada','desfecho abortada registrado');
  const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
  assert.ok(/stopRequested\|\|e\.name==='AbortError'/.test(chat),
    'chat trata abort como parada limpa, sem bloqueio auth/CORS');
}

// (2) Escola: CORS sai na 1ª falha do provedor, igual auth 401.
{
  let n=0; const fetchCors=async()=>{n++;throw new TypeError('Failed to fetch');};
  const r=await runSchool({task:'explique arquitetura distribuida complexa',
    keys:{gemini:'k',groq:'k2'},fetchImpl:fetchCors,
    onChamada:async()=>({pendenteId:String(n)}),onSolicitada:async()=>{},onResultado:async()=>{}});
  const gemini=r.attempts.filter(a=>a.provider==='gemini');
  assert.equal(gemini.length,1,'CORS: gemini tentado 1 vez só, fora na 1ª falha');
}

// (3) Reprise: sem apelido humano, sem ID/UUID; madame mantém nome.
{
  const falas=prepararReprise([
    {author:'Nome Da Pessoa',text:'meu id 123456789012 uuid 123e4567-e89b-12d3-a456-426614174000',kind:'humano'},
    {author:'Madame Gemini',text:'resposta sem dado pessoal, ano 2026 e modelo 360M',kind:'ia'}]);
  assert.equal(falas[0].author,'pessoa','apelido humano não entra na reprise');
  assert.ok(!/123456789012|123e4567/.test(JSON.stringify(falas)),'ID/UUID fora da reprise');
  assert.equal(falas[1].author,'Madame Gemini');
  assert.ok(falas[1].text.includes('2026'),'número curto comum não é mascarado');
  assert.ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(readFileSync(new URL('../assets/reprise.js',import.meta.url),'utf8')),
    'replay zero chamada');
}

// (4) Pending: intenção->solicitada->sem-desfecho nunca some/subtrai.
{
  const s=store();
  const {pendenteId}=registrarChamadaComCap(s,'grupo-a');
  assert.equal(lerChamadasPendentes(s)[0].estado,'intencao');
  marcarChamadaSolicitada(s,pendenteId);
  assert.equal(lerContadorSolicitadas(s),1);
  const rec=reconciliarChamadasPendentes(s);
  assert.equal(rec.pendentes[0].estado,'sem-desfecho');
  assert.equal(confirmarChamadaPendente(s,pendenteId),false,
    'sem-desfecho permanente não some com confirmação tardia');
  assert.equal(lerChamadasPendentes(s).length,1,'pending sem-desfecho continua visível');
  assert.equal(lerContadorSolicitadas(s),1,'contador nunca subtrai');
  // Desfecho conhecido em voo confirma e sai do pending (contadores ficam).
  const s2=store(); const r2=registrarChamadaComCap(s2,'grupo-a');
  marcarChamadaSolicitada(s2,r2.pendenteId);
  assert.equal(confirmarChamadaPendente(s2,r2.pendenteId),true);
  assert.equal(lerChamadasPendentes(s2).length,0);
  assert.equal(lerContadorSolicitadas(s2),1,'solicitada não subtrai no desfecho');
}

// Guardas que já existiam e seguem: catálogo 66, tutorial limites.
assert.equal(MODELOS_LOCAIS.length,66,'catálogo local 66 modelos');
assert.equal(new Set(MODELOS_LOCAIS.map(m=>m.modelId)).size,66,'66 modelId únicos');
assert.ok(TUTORIAL_CHAVES.length>=30&&/teto 1/.test(tutorialChavesHtml()),
  'tutorial de chaves com limite/teste teto 1');
// Guard Google item1: chat.html sem labs divergente (histórico
// fora do chat.html não entra; labs108 residual barra o CI).
{
  const ci=readFileSync(new URL('../ci-local.mjs',import.meta.url),'utf8');
  assert.ok(ci.includes('labsDivergentes')&&ci.includes('chat.html cita labs divergente'),
    'ci-local varre labs divergente no chat.html');
  const chatHtml=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
  const v=chatHtml.match(/Versão estável (labs\d+)\./)[1];
  assert.deepEqual([...chatHtml.matchAll(/\b(labs\d+)\b/g)].map(m=>m[1]).filter(x=>x!==v),[],
    'chat.html publicado sem labs divergente/resíduo');
}
console.log('chat-frente-sala-item11-labs139 ok');
