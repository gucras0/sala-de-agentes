import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {textoChaveForaConversa,textoAvisoChave80,textoSemChaveLivreHoje,textoPausaUltimaHora,textoPausaMeioConversa} from '../assets/fichinhas.js';
import {planejarConversa} from '../assets/planner.js';
// capDia real do planner, não 500 hardcoded na mensagem.
let plano=planejarConversa({logadas:[{provider:'gemini',grupo:'gemini||a'}],rodadas:2,teto:4,capDia:10,orcamentosBolso:{'gemini||a':9}});
assert.equal(plano.bolsosBloqueados[0].capDia,10);
let b=plano.bolsosBloqueados[0];
let msg=textoChaveForaConversa({empresa:'Google Gemini',hoje:b.hoje,planejadas:b.planejadasBolso,capDia:b.capDia,nomes:'Madame Gemini'});
assert.match(msg,/Sua chave já usou 9 de 10 chamadas hoje \(dia local\) neste aparelho \(Google Gemini\)/);
assert.match(msg,/limite de segurança da Sala.*não uma cota informada pelo provedor/);
assert.doesNotMatch(msg,/bolso|cap local|planned/);
// Duas chaves mesmo provider: plural, contagem daquela chave.
msg=textoChaveForaConversa({rotulo:'Uma das suas chaves do Gemini neste aparelho',empresa:'Google Gemini',hoje:498,planejadas:3,capDia:500,nomes:'Madame Gemini 2'});
assert.match(msg,/Uma das suas chaves do Gemini neste aparelho já usou 498 de 500 chamadas hoje \(dia local\) neste aparelho/);
assert.doesNotMatch(msg,/\(Google Gemini\)/);
assert.match(textoAvisoChave80({empresa:'Google Gemini',hoje:399,planejadas:3,capDia:500}),/399 de 500.*iria a 402 de 500 \(80%\).*só um aviso e não bloqueia/);
assert.match(textoSemChaveLivreHoje([msg]),/Nenhuma chamada saiu\. Volte amanhã/);
assert.match(textoPausaUltimaHora({usadas:20,planejadas:3,capJanela:20}),/já foram 20 de 20 chamadas na última hora neste aparelho/);
assert.match(textoPausaMeioConversa({empresa:'Google Gemini',hoje:500,capDia:500}),/Pausa de segurança da Sala no meio da conversa.*500 de 500 chamadas hoje \(dia local\)/);
// Chat usa capDia do planner/constante real, sem fallback 500.
const chat=readFileSync(new URL('../assets/chat.js',import.meta.url),'utf8');
assert.doesNotMatch(chat,/cap local do bolso|aviso 80% do cap|breaker local|capDia\|\|500/);
assert.match(chat,/capDia:b\.capDia/);
assert.match(chat,/Uma das suas chaves/);
// Fragmentos nas 37 línguas, mesmo conjunto de chaves.
const files=readdirSync(new URL('../assets/i18n-chat/',import.meta.url)).filter(f=>f.endsWith('.json'));
assert.equal(files.length,37);
const pt=JSON.parse(readFileSync(new URL('../assets/i18n-chat/pt.json',import.meta.url),'utf8'));
for(const f of files){
  const d=JSON.parse(readFileSync(new URL('../assets/i18n-chat/'+f,import.meta.url),'utf8'));
  assert.deepEqual(Object.keys(d).sort(),Object.keys(pt).sort(),f);
  for(const k of ['Sua chave','já usou','chamadas hoje (dia local) neste aparelho','Pausa de segurança da Sala'])assert.ok(d[k],f+' '+k);
}
console.log('chat-cap-linguagem-pessoa-labs115 ok');
