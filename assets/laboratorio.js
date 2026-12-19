// Laboratório aberto de IA — clean-room, código próprio AGPL.
// Ideia genérica tipo laboratório de IA: a pessoa traz a chave e o modelo
// que quiser (BYO). Nenhum código/texto/interface proprietária copiado.
// Chave nunca salva por padrão, nunca no corpo/log/export/ticket.
// Catálogo de provedores inspirado no Omega (future-agi/omega,
// Apache-2.0): rotas OpenAI-compatíveis nomeadas; CORS de cada
// provedor no navegador segue NÃO PROVADO até campo com chave da pessoa.
export const PROVEDORES={
 demo:{nome:'Demo sem chave',url:'',tipo:'demo',precisaChave:false},
 openrouter:{nome:'OpenRouter',url:'https://openrouter.ai/api/v1/chat/completions',tipo:'openai',precisaChave:true},
 'openai-compativel':{nome:'OpenAI ou compatível',url:'https://api.openai.com/v1/chat/completions',tipo:'openai',precisaChave:true},
 anthropic:{nome:'Anthropic',url:'https://api.anthropic.com/v1/messages',tipo:'anthropic',precisaChave:true},
 gemini:{nome:'Google Gemini (chave da pessoa)',url:'https://generativelanguage.googleapis.com/v1beta/models',tipo:'gemini',precisaChave:true},
 'ollama-local':{nome:'Ollama local (seu aparelho/computador)',url:'http://localhost:11434/v1/chat/completions',tipo:'openai',precisaChave:false},
 groq:{nome:'Groq (chave da pessoa)',url:'https://api.groq.com/openai/v1/chat/completions',tipo:'openai',precisaChave:true},
 deepseek:{nome:'DeepSeek (chave da pessoa)',url:'https://api.deepseek.com/chat/completions',tipo:'openai',precisaChave:true},
 mistral:{nome:'Mistral (chave da pessoa)',url:'https://api.mistral.ai/v1/chat/completions',tipo:'openai',precisaChave:true},
 xai:{nome:'xAI Grok (chave da pessoa)',url:'https://api.x.ai/v1/chat/completions',tipo:'openai',precisaChave:true},
 'nvidia-nemotron-super':{nome:'NVIDIA Nemotron Super (chave própria nova)',url:'https://integrate.api.nvidia.com/v1/chat/completions',tipo:'openai',precisaChave:true},
 personalizado:{nome:'Endpoint personalizado',url:'',tipo:'openai',precisaChave:false}};
export const PRESETS=[
 {nome:'Revisar código (CodeRabbit/PR Agent)',prompt:'Revise este diff: resumo, comentários por linha, segurança, testes. Não aprove sozinho.'},
 {nome:'Explicar simples',prompt:'Explique em pt-BR simples e completo, uma coisa de cada vez.'},
 {nome:'Traduzir',prompt:'Traduza mantendo termos e avisando incerteza, sem inventar.'},
 {nome:'Planejar antes de editar',prompt:'Faça plano só-leitura com fronteira, pronto e riscos. Não edite ainda.'}];
const sanitizar=t=>String(t).replace(/(sk-or-v1-|sk-|ghp_|github_pat_|AKIA|AIza|ya29\.)[A-Za-z0-9_\-]{8,}/g,'[segredo removido]');
export function criarExperimento({provedor,modelo,prompt,tetoFichinhas,temperatura=0.7,urlPersonalizada=''}={}){
 if(!PROVEDORES[provedor])throw new Error('provedor desconhecido: escolha um da lista ou personalizado');
 if(!String(modelo||'').trim())throw new Error('modelo é obrigatório: qualquer modelo que a pessoa quiser');
 if(!String(prompt||'').trim())throw new Error('prompt vazio');
 if(!(tetoFichinhas>0))throw new Error('teto de fichinhas maior que zero, decidido pela pessoa');
 if(provedor==='personalizado'&&!/^https?:\/\//.test(urlPersonalizada))throw new Error('endpoint personalizado precisa de URL http/https nomeada');
 return{provedor,modelo:String(modelo).trim(),prompt:String(prompt),tetoFichinhas,
  temperatura:Math.min(2,Math.max(0,Number(temperatura)||0)),urlPersonalizada,
  chaveSalva:false,pararVisivel:true,retry:false,criadoEm:new Date().toISOString()};
}
export function montarChamada(exp,chave=''){
 const p=PROVEDORES[exp.provedor];
 if(p.precisaChave&&!chave)throw new Error('chave própria ausente; use demo sem chave ou cole sua chave (não salva)');
 const max=Math.min(4000,Math.max(1,Math.floor(exp.tetoFichinhas)*100));
 if(exp.provedor==='anthropic')return{url:p.url,headers:{'Content-Type':'application/json','x-api-key':chave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
  body:{model:exp.modelo,max_tokens:max,temperature:exp.temperatura,messages:[{role:'user',content:exp.prompt}]}};
 if(exp.provedor==='gemini')return{url:`${p.url}/${encodeURIComponent(exp.modelo)}:generateContent`,headers:{'Content-Type':'application/json','x-goog-api-key':chave},
  body:{contents:[{parts:[{text:exp.prompt}]}],generationConfig:{temperature:exp.temperatura,maxOutputTokens:max}}};
 const url=exp.provedor==='personalizado'?exp.urlPersonalizada:p.url;
 const headers={'Content-Type':'application/json'};if(chave)headers.Authorization='Bearer '+chave;
 return{url,headers,body:{model:exp.modelo,messages:[{role:'user',content:exp.prompt}],temperature:exp.temperatura,max_tokens:max}};
}
function extrairTexto(exp,j){
 if(exp.provedor==='anthropic')return j?.content?.map(x=>x.text||'').join('')||'';
 if(exp.provedor==='gemini')return j?.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('')||'';
 return j?.choices?.[0]?.message?.content||'';
}
export async function executarExperimento(exp,chave='', {fetchImpl=globalThis.fetch,signal,agora=()=>Date.now()}={}){
 const inicio=agora();
 if(exp.provedor==='demo')return{estado:'ok',modelo:exp.modelo,provedor:exp.provedor,latenciaMs:Math.max(0,agora()-inicio),tokens:'nao-informado',
  texto:'Demo sem chave: resposta simulada e rotulada. Cole sua chave e qualquer modelo para experimentar de verdade. Gustavo decide.'};
 let c;try{c=montarChamada(exp,chave)}catch(e){return{estado:'erro-nomeado',retry:false,texto:e.message,latenciaMs:0,tokens:'nao-informado'}}
 try{
  const r=await fetchImpl(c.url,{method:'POST',headers:c.headers,body:JSON.stringify(c.body),signal});
  const latenciaMs=Math.max(0,agora()-inicio);
  if(r.status===402||r.status===429)return{estado:'pausado-cota',retry:false,status:r.status,latenciaMs,tokens:'nao-informado',texto:'Cota acabou: pausado-cota, sem retry. Retoma só por ação nomeada.'};
  if(!r.ok)return{estado:'erro-nomeado',retry:false,status:r.status,latenciaMs,tokens:'nao-informado',texto:'Provedor respondeu erro '+r.status+'. Sem retry escondido.'};
  const j=await r.json();
  return{estado:'ok',modelo:exp.modelo,provedor:exp.provedor,latenciaMs,
   tokens:j?.usage?.total_tokens??j?.usageMetadata?.totalTokenCount??'nao-informado',
   texto:sanitizar(extrairTexto(exp,j))};
 }catch(e){
  if(e?.name==='AbortError')return{estado:'parado',retry:false,latenciaMs:Math.max(0,agora()-inicio),tokens:'nao-informado',texto:'Parado pela pessoa.'};
  return{estado:'erro-cors-ou-rede',retry:false,latenciaMs:Math.max(0,agora()-inicio),tokens:'nao-informado',
   texto:'Não respondeu do navegador (CORS, rede ou endpoint local desligado). Erro nomeado, sem contorno e sem retry.'};
 }
}
export function exportarExperimento(exp,resultado=null){
 return JSON.stringify({tipo:'laboratorio-aberto-experimento',provedor:exp.provedor,modelo:exp.modelo,
  prompt:sanitizar(exp.prompt),tetoFichinhas:exp.tetoFichinhas,temperatura:exp.temperatura,
  chave:'nunca exportada',resultado:resultado?{...resultado,texto:sanitizar(resultado.texto||'')}:null},null,2);
}
export function compararResultados(resultados){
 return[...resultados].sort((a,b)=>(a.estado==='ok'?0:1)-(b.estado==='ok'?0:1)||(a.latenciaMs??1e18)-(b.latenciaMs??1e18));
}
if(typeof document!=='undefined'&&document.querySelector('#executar')){
 const $=s=>document.querySelector(s);let controle=null;const resultados=[];
 const sel=$('#provedor');for(const[id,p]of Object.entries(PROVEDORES)){const o=document.createElement('option');o.value=id;o.textContent=p.nome;sel.append(o)}
 const preset=$('#preset');PRESETS.forEach((p,i)=>{const o=document.createElement('option');o.value=i;o.textContent=p.nome;preset.append(o)});
 preset.onchange=()=>{$('#prompt').value=PRESETS[preset.value].prompt};
 $('#executar').onclick=async()=>{
  try{
   const exp=criarExperimento({provedor:sel.value,modelo:$('#modelo').value,prompt:$('#prompt').value,
    tetoFichinhas:Number($('#teto').value),temperatura:Number($('#temperatura').value),urlPersonalizada:$('#url-personalizada').value.trim()});
   controle=new AbortController();$('#saida').textContent='Executando… Parar está visível.';
   const r=await executarExperimento(exp,$('#chave').value,{signal:controle.signal});
   resultados.push(r);
   $('#saida').textContent=JSON.stringify(r,null,2)+'\n\nComparação:\n'+JSON.stringify(compararResultados(resultados),null,2)+'\n\nExportar (sem chave):\n'+exportarExperimento(exp,r);
  }catch(e){$('#saida').textContent='Parado: '+e.message}
 };
 $('#parar').onclick=()=>{controle?.abort();$('#saida').textContent='Parado. Sem retry.'};
 $('#revisar-codigo').onclick=async()=>{
  const pr=await import('./pr-agent.js');$('#saida').textContent=JSON.stringify(pr.revisarPR($('#prompt').value),null,2);
 };
 $('#apagar-historico').onclick=()=>{if(confirm('Apagar só resultados desta tela? Chave e guardado não são tocados.')){resultados.length=0;$('#saida').textContent=''}};
 import('./musica.js').then(m=>{const el=$('#music');if(el&&m.createMusic){const mu=m.createMusic({bgMount:el,enabled:true,consent:true});mu.setEnabled&&mu.setEnabled(true)}}).catch(()=>{});
}
