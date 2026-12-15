// labs135 (Hayaku diff parte4/5): intenção ≠ solicitada ≠ desfecho.
// Registro antes do fetch é intenção; solicitada só na marcação
// imediatamente antes de fetch(), gravada antes — falha impede fetch.
// palavrasComCurtas ligado na novidade; dizNadaNovo com fronteira
// (sem falso positivo "nada novos") e CJK sem espaço (sem falso
// negativo no meio da frase). Gabarito de língua segue pendente:
// aqui só mecânica da régua, não qualidade linguística.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PENDENTES_KEY, lerChamadasPendentes, reconciliarChamadasPendentes,
  registrarChamadaComCap, confirmarChamadaPendente, marcarChamadaSolicitada,
  lerContadorSolicitadas, novidadeFala, dizNadaNovo, decisaoNadaMuda } from '../assets/fichinhas.js';
import { callProvider } from '../assets/escola.js';

const store=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};

// 1) Registro antes do fetch nasce 'intencao', nunca 'enviada'.
let s=store();
const r=registrarChamadaComCap(s,'gemini');
assert.equal(lerChamadasPendentes(s)[0].estado,'intencao','intent não finge enviada');
assert.equal(lerContadorSolicitadas(s),0,'intenção não conta solicitada');

// 2) Marcação explícita vira 'solicitada', uma vez por id (idempotente).
assert.equal(marcarChamadaSolicitada(s,r.pendenteId),true);
assert.equal(marcarChamadaSolicitada(s,r.pendenteId),true,'remarcar não duplica');
assert.equal(lerChamadasPendentes(s)[0].estado,'solicitada');
assert.equal(lerContadorSolicitadas(s),1,'solicitada conta uma vez só');

// 3) Intenção órfã (aba morta antes do fetch) NÃO vira gasto
// presumido: reconcilia como 'intencao' (não solicitada), sem
// orfaosNovos de sem-desfecho. Solicitada órfã vira sem-desfecho.
s=store();
registrarChamadaComCap(s,'gemini');
let rec=reconciliarChamadasPendentes(s,{agora:Date.now()+10**12});
assert.equal(rec.pendentes[0].estado,'intencao','intenção órfã não é gasto presumido');
assert.equal(rec.orfaosNovos,0,'intenção órfã não conta sem-desfecho');
assert.equal(lerContadorSolicitadas(s),0);
s=store();
const r3=registrarChamadaComCap(s,'gemini');
marcarChamadaSolicitada(s,r3.pendenteId);
rec=reconciliarChamadasPendentes(s,{agora:Date.now()+10**12});
assert.equal(rec.pendentes[0].estado,'sem-desfecho','solicitada órfã vira sem-desfecho');
assert.equal(rec.orfaosNovos,1);
rec=reconciliarChamadasPendentes(s,{agora:Date.now()+10**13});
assert.equal(rec.orfaosNovos,0,'não conta órfão duas vezes');
assert.equal(rec.pendentes[0].estado,'sem-desfecho','estado normalizado na leitura');

// Legado 'enviada' (labs133/134) normaliza pra sem-desfecho na leitura.
s=store();
s.setItem(PENDENTES_KEY,JSON.stringify([{id:'velho',grupo:'g',em:1,estado:'enviada'}]));
rec=reconciliarChamadasPendentes(s);
assert.equal(rec.pendentes[0].estado,'sem-desfecho','legado enviada reconcilia');
assert.equal(rec.orfaosNovos,1);

// 4) Fiação callProvider: onSolicitada roda ANTES do fetch; se a
// marcação lança, fetch NÃO sai (zero chamadas) e outcome fecha.
{
  const ordem=[]; let fetches=0;
  const fetchImpl=async()=>{fetches++;ordem.push('fetch');return{ok:true,status:200,headers:{get:()=>null},json:async()=>({candidates:[{content:{parts:[{text:'oi'}]},finishReason:'STOP'}]})};}
  const out=await callProvider({provider:'gemini',apiKey:'chave-falsa',model:'m',prompt:'oi',fetchImpl,
    onChamada:async()=>{ordem.push('intencao');return{pendenteId:'p1'};},
    onSolicitada:async id=>{ordem.push('solicitada:'+id);},
    onResultado:async()=>{ordem.push('desfecho');}});
  assert.equal(out,'oi');
  assert.deepEqual(ordem,['intencao','solicitada:p1','fetch','desfecho'],'solicitada gravada antes do fetch');
  fetches=0; const vistos=[];
  await assert.rejects(()=>callProvider({provider:'gemini',apiKey:'chave-falsa',model:'m',prompt:'oi',fetchImpl,
    onChamada:async()=>({pendenteId:'p2'}),
    onSolicitada:async()=>{throw new Error('storage não salvou');},
    onResultado:async(id,res)=>vistos.push([id,res])}),/storage não salvou/);
  assert.equal(fetches,0,'marcação falhou: fetch não sai');
  assert.deepEqual(vistos,[['p2','erro']],'outcome fecha pending mesmo sem fetch');
}

// 5) palavrasComCurtas ligado: negação curta mensurável entra.
assert.equal(novidadeFala('не да',[]),1,'не/да contam na novidade');
assert.equal(novidadeFala('concordo concordo',['concordo']),0,'eco repetido zera');
assert.ok(novidadeFala('не согласен это уже сказано',['согласен это уже сказано'])>0,'не inverte');

// 6) dizNadaNovo fronteira: "nada novos"/"sem novidades" NÃO casam;
// frase exata com pontuação casa; CJK no meio da frase casa.
assert.equal(dizNadaNovo('nada novos argumentos aqui'),false,'nada novos ≠ nada novo');
assert.equal(dizNadaNovo('sem novidades por aqui'),false,'sem novidades ≠ sem novidade');
assert.equal(dizNadaNovo('nada novo.'),true);
assert.equal(dizNadaNovo('sem novidade'),true);
assert.equal(dizNadaNovo('我觉得没有新内容了'),true,'CJK sem espaço no meio casa');
assert.equal(dizNadaNovo('没有新内容'),true);
assert.equal(dizNadaNovo('ничего нового'),true);
assert.equal(dizNadaNovo('ничего новогое'),false,'cirílico sem fronteira não casa');
assert.equal(decisaoNadaMuda({historicoNovidade:[0.05,0.9],texto:'我觉得没有新内容了'}).parar,true,'CJK nada-novo para com anterior fraca');

// 7) Fiação na tela/escola: chat e app passam onSolicitada real.
const chat=readFileSync('assets/chat.js','utf8');
const app=readFileSync('assets/app.js','utf8');
const escola=readFileSync('assets/escola.js','utf8');
assert.match(chat,/marcarChamadaSolicitada\(localStorage,id\)/,'chat marca solicitada');
assert.match(chat,/onSolicitada/,'chat passa onSolicitada');
assert.match(app,/marcarChamadaSolicitada/,'app/escola marca solicitada');
assert.match(escola,/onSolicitada/,'escola chama onSolicitada antes do fetch');
console.log('chat-intencao-solicitada-labs135 ok');
