// Economia de fichinhas (revisão teórica 11/12/2026): cota de
// requisições/dia só cai com menos chamadas. Padrão menor, parada
// quando nada muda, prefixo estável ZIP/mula, orçamento do dia.
import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { PADRAO_ECONOMIA, chamadasPlanejadasEconomia, novidadeFala, decisaoNadaMuda, lerOrcamentoDia, registrarChamadaDia, textoOrcamentoDia } from '../assets/fichinhas.js';
import { chatPrompt, textoContadorConversa } from '../assets/chat.js';

// padrão menor que o antigo 2 rodadas/teto 6, debate inteiro:
// 3 madames × 1 rodada = 3 chamadas, cada uma disparada.
assert.deepEqual(PADRAO_ECONOMIA,{rodadas:1,teto:4});
assert.equal(chamadasPlanejadasEconomia({logadas:3}),3);
assert.equal(chamadasPlanejadasEconomia({logadas:10}),4,'teto segura');
assert.equal(chamadasPlanejadasEconomia({logadas:3,rodadas:3,teto:9}),9,'quem sobe na tela manda');
const html=readFileSync(new URL('../chat.html',import.meta.url),'utf8');
assert.ok(html.includes('id="rounds" type="number" value="1"'),'rodadas padrão 1 na tela');
assert.ok(html.includes('id="maxcalls" type="number" value="13"')&&html.includes('id="benchmark-swarm" checked'),'Swarm Army padrão na tela, teto benchmark 13');

// novidade e parada: duas seguidas sem novidade param, uma não.
const a='scanner trava na pagina escaneada porque o worker nao responde nunca';
assert.ok(novidadeFala(a,[])>0.9);
assert.ok(novidadeFala(a,[a])<0.15,'repetir não é novidade');
assert.equal(decisaoNadaMuda({historicoNovidade:[0.9,0.05],texto:'x'}).parar,false,'uma fraca não para');
assert.equal(decisaoNadaMuda({historicoNovidade:[0.9,0.05,0.02],texto:'x'}).parar,true,'duas seguidas param');
assert.equal(decisaoNadaMuda({historicoNovidade:[0.9],texto:'nada novo a acrescentar'}).parar,false);
assert.equal(decisaoNadaMuda({historicoNovidade:[0.05,0.9],texto:'nada novo'}).parar,true,'nada novo dito + anterior fraca para');
assert.equal(decisaoNadaMuda({historicoNovidade:[0.9,0.8],texto:'contribuicao nova de verdade'}).parar,false);

// prefixo estável: mula/ZIP/ficha idênticos no começo entre
// chamadas; persona/disparador/log só no fim.
const mula='=== PACOTE DA MULA ===\nAssunto: fichinhas\n=== FIM ===';
const zip='ZIP colocado: arquivo.md conteudo igual';
const p1=chatPrompt([{author:'gustavo',text:'oi'}],'Madame Gemini','','','ficha x',{de:'gustavo',para:'Madame Gemini'},zip,mula);
const p2=chatPrompt([{author:'gustavo',text:'oi'},{author:'Madame Gemini',text:'resposta'}],'Madame Gemini 2','','','ficha x',{de:'Madame Gemini',para:'Madame Gemini 2'},zip,mula);
const corte=p1.indexOf('Você é Madame');
assert.ok(corte>0&&p1.slice(0,corte)===p2.slice(0,p2.indexOf('Você é Madame')),'prefixo idêntico até a persona');
assert.ok(p1.indexOf(mula)<corte&&p1.indexOf(zip)<corte,'mula e ZIP no prefixo estável');
assert.ok(p1.indexOf('Pergunta disparadora')>corte,'disparador variável no fim');

// orçamento do dia neste aparelho: conta, vira o dia, sem chave.
const store={m:{},getItem(k){return this.m[k]??null},setItem(k,v){this.m[k]=v}};
assert.equal(lerOrcamentoDia(store,new Date(2026,11,11)),0);
assert.equal(registrarChamadaDia(store,new Date(2026,11,11)),1);
assert.equal(registrarChamadaDia(store,new Date(2026,11,11)),2);
assert.equal(lerOrcamentoDia(store,new Date(2026,11,12)),0,'virou o dia, zerou');
assert.ok(!JSON.stringify(store.m).match(/key|chave|AIza/i),'sem chave no contador');
assert.ok(textoOrcamentoDia({hoje:2,planejadas:3}).includes('2 chamada(s) hoje'));
assert.ok(textoContadorConversa({logadas:3,hoje:2}).includes('Orçamento do dia neste aparelho: 2'));
assert.ok(textoContadorConversa({logadas:3}).includes('Vai fazer até 3'),'padrão econômico no contador');

// fragmentos do orçamento traduzidos nas 37 línguas (36 dicts + pt)
const frags=['Orçamento do dia neste aparelho','chamada(s) hoje','esta conversa vai fazer até','total até'];
const langs=readdirSync(new URL('../assets/i18n-chat/',import.meta.url)).filter(f=>f.endsWith('.json'));
assert.equal(langs.length,37);
for(const f of langs){
  const d=JSON.parse(readFileSync(new URL('../assets/i18n-chat/'+f,import.meta.url),'utf8'));
  for(const frag of frags)assert.ok(d[frag]&&(f==='pt.json'||d[frag]!==frag),`${f} sem tradução de "${frag}"`);
}
console.log('chat-fichinhas-labs102 ok');
