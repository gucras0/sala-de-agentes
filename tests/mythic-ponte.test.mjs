import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { consultarOraculo, criarPonte, salvarEstado, restaurarEstado, CHAVE_ESTADO } from '../assets/mythic-ponte.js';

// 1) Determinístico: mesma semente+pergunta+caos, mesmo dado (10/10).
const a = consultarOraculo('abrir porta', { pergunta:'A porta abre?', caos:1 });
for (let i=0;i<10;i++) assert.deepEqual(consultarOraculo('  Abrir   Porta ', { pergunta:'A porta abre?', caos:1 }), a);
assert.ok(['sim','nao'].includes(a.resposta));
assert.throws(()=>consultarOraculo('abrir',{pergunta:'x?'}), /2 palavras/);
assert.throws(()=>consultarOraculo('abrir porta',{pergunta:'x?',caos:9}), /caos/);

// 2) Ponte desligável e sem global: ligar/desligar, desligada recusa.
const p = criarPonte();
assert.equal(p.ligada(), false);
assert.equal(p.consultar('abrir porta',{pergunta:'A porta abre?'}).ok, false);
p.ligar(); assert.equal(p.ligada(), true);
const r = p.consultar('abrir porta',{pergunta:'A porta abre?'});
assert.equal(r.ok, true); assert.equal(r.resultado.rotulo, a.rotulo);
p.desligar(); assert.equal(p.consultar('abrir porta',{pergunta:'x?'}).ok, false);
assert.equal(globalThis.consultarOraculo, undefined, 'sem poluir global do chat');

// 3) Blackboard teto 3 + caos só com causa narrativa registrada.
p.ligar();
assert.equal(p.abrirFio('porta').ok,true); assert.equal(p.abrirFio('rio').ok,true); assert.equal(p.abrirFio('festa').ok,true);
assert.equal(p.abrirFio('segredo').ok,false);
assert.equal(p.ajustarCaos({causa:'timeout'}).ok,false, 'timeout tecnico nao muda caos');
assert.equal(p.estado().caos,1);
assert.equal(p.fecharFio('rio',{resumo:'Rio fechou.'}).ok,true);
assert.equal(p.estado().caos,0);

// 4) Validador: ignora dado / estoura / 2 fios / promove cânone = rejeita.
const base={resumo:'Resumo curto.',semente:'abrir porta',resultado:a,fiosNovos:[],fiosFechados:[],caos:1};
assert.equal(p.validar({...base,texto:`O oraculo respondeu "${a.rotulo}" e a cena obedece.`}).ok,true);
assert.equal(p.validar({...base,texto:'A cena ignora o dado.'}).ok,false);
assert.equal(p.validar({...base,texto:`"${a.rotulo}" `+'x'.repeat(900)}).ok,false);
assert.equal(p.validar({...base,texto:`"${a.rotulo}"`,fiosNovos:['a','b']}).ok,false);
assert.equal(p.validar({...base,texto:`"${a.rotulo}"`,promoveCanone:true}).ok,false);

// 5) Salvamento/retomada: storage injetável (fecha navegador = novo objeto, mesmo storage).
const mem=new Map(); const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
salvarEstado(storage,p.estado());
assert.ok(mem.has(CHAVE_ESTADO));
const p2=criarPonte(); const rest=restaurarEstado(storage,p2);
assert.equal(rest.ok,true); assert.deepEqual(p2.estado(),p.estado());
assert.equal(restaurarEstado({getItem:()=>'{quebrado',setItem(){}},criarPonte()).ok,false,'storage quebrado nao derruba');
assert.equal(restaurarEstado({getItem:()=>null,setItem(){}},criarPonte()).ok,false);

// 6) Sala 1 intocada: chat.html não importa a ponte (desligada por ausência).
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.doesNotMatch(html,/mythic-ponte/,'ponte nao ligada na Sala 1');
console.log('mythic-ponte ok', a.rotulo);
