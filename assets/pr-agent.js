// PR Agent do Grupo de jornalistas paquistaneses — clean-room.
// Ideias genéricas de documentação pública (PR Agent original, CodeRabbit,
// OpenHands/OpenCode/Cursor/Antigravity/Windsurf/Replit/Lovable/v0).
// Nenhum código proprietário copiado. Código próprio AGPL.
// Regra-mãe: propõe em clone/branch, testa, verificador separado confere,
// Gustavo aprova publicar. Nunca main direto, nunca merge sozinho,
// executor nunca aprova o próprio trabalho.
export const COMANDOS=['/revisar','/descrever','/melhorar','/testes','/seguranca','/perguntar'];
export const MODOS_VIBE=['perguntar','planejar','editar','agente','revisar'];
export const MODELOS_OPENROUTER_DEMO=['demo-simulada (sem chave)'];
const segredoRe=/(sk-or-v1-|sk-|ghp_|github_pat_|AKIA|AIza|ya29\.|xox[baprs]-)[A-Za-z0-9_\-]{8,}/;
export const sanitizar=t=>String(t).replace(new RegExp(segredoRe.source,'g'),'[segredo removido]');

export function analisarDiff(diff){
 const arquivos=[];let atual=null,numeroNovo=0,adicoes=0,remocoes=0;
 for(const linha of String(diff||'').split('\n')){
  const m=linha.match(/^diff --git a\/(.+?) b\/(.+)$/);
  if(m){atual={caminho:m[2],linhas:[],adicoes:0,remocoes:0};arquivos.push(atual);continue}
  const h=linha.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
  if(h){numeroNovo=+h[1];continue}
  if(!atual)continue;
  if(linha.startsWith('+++')||linha.startsWith('---'))continue;
  if(linha.startsWith('+')){atual.linhas.push({tipo:'+',numero:numeroNovo++,texto:linha.slice(1)});atual.adicoes++;adicoes++}
  else if(linha.startsWith('-')){atual.linhas.push({tipo:'-',numero:null,texto:linha.slice(1)});atual.remocoes++;remocoes++}
  else if(linha.startsWith(' ')){atual.linhas.push({tipo:' ',numero:numeroNovo++,texto:linha.slice(1)})}
 }
 return{arquivos,adicoes,remocoes};
}
function comentariosDe(d){
 const cs=[];
 for(const a of d.arquivos)for(const l of a.linhas){
  if(l.tipo!=='+')continue;const t=l.texto;
  const add=(severidade,texto,sugestao)=>cs.push({arquivo:a.caminho,linha:l.numero,severidade,texto,sugestao:sugestao||''});
  if(segredoRe.test(t))add('alta','Possível segredo/chave no diff. Valor removido desta revisão.','Revogar a chave, tirar do código e usar chave própria fora do repositório.');
  if(/\.innerHTML\s*=/.test(t)&&!/textContent/.test(t))add('alta','innerHTML com entrada pode virar XSS.','Usar textContent ou escapar antes de inserir.');
  if(/\beval\s*\(|new Function\s*\(/.test(t))add('alta','eval/Function executa texto como código.','Remover e usar função nomeada com entrada validada.');
  if(/console\.log/.test(t))add('baixa','console.log esquecido pode vazar dado no log.','Tirar ou usar log sanitizado sem chave/conversa.');
  if(/TODO|FIXME/.test(t))add('media','TODO/FIXME novo sem dono nem prazo.','Virar ticket nomeado ou resolver antes de publicar.');
  if(/fetch\s*\(/.test(t)&&!/AbortController|signal/.test(t))add('media','fetch sem Parar/timeout pode travar e gastar fichinha.','Adicionar AbortController, teto e pausado-cota sem retry.');
  if(/localStorage\.setItem\([^)]*(chave|key|token)/i.test(t))add('alta','Chave em localStorage de origem compartilhada é risco.','Guardar só no aparelho, nunca logar/exportar, avisar a pessoa.');
 }
 const codigo=d.arquivos.filter(a=>/\.(js|mjs|html|css)$/.test(a.caminho)&&!/test/.test(a.caminho));
 const testes=d.arquivos.filter(a=>/test/.test(a.caminho));
 if(codigo.length&&!testes.length)cs.push({arquivo:codigo[0].caminho,linha:1,severidade:'media',texto:'Código mudou sem teste no mesmo PR.',sugestao:'Adicionar teste vermelho→verde antes de aprovar.'});
 if(d.adicoes>400)cs.push({arquivo:d.arquivos[0]?.caminho||'PR',linha:1,severidade:'media',texto:'PR grande demais para revisar bem.',sugestao:'Dividir em frentes que não colidem, uma por trabalhadora.'});
 return cs;
}
export function revisarPR(diff){
 const d=analisarDiff(diff);const comentarios=comentariosDe(d);
 const walkthrough=d.arquivos.map(a=>({arquivo:a.caminho,resumo:`+${a.adicoes} -${a.remocoes} linhas`}));
 const altas=comentarios.filter(c=>c.severidade==='alta').length;
 return{titulo:descreverPR(diff).titulo,
  resumo:`${d.arquivos.length} arquivo(s), +${d.adicoes} -${d.remocoes} linhas, ${comentarios.length} comentário(s), ${altas} de severidade alta. Revisão automática não aprova: Gustavo decide.`,
  walkthrough,comentarios,
  seguranca:comentarios.filter(c=>c.severidade==='alta'),
  licenca:'Conferir licença de cada peça copiada; ideia sem licença se reimplementa (clean-room).',
  testesSugeridos:sugerirTestes(diff),aprovaSozinho:false,mergeAutomatico:false};
}
export function descreverPR(diff){
 const d=analisarDiff(diff);const nomes=d.arquivos.map(a=>a.caminho);
 return{titulo:nomes.length?`Alterar ${nomes.slice(0,3).join(', ')}${nomes.length>3?' e mais':''}`:'PR sem arquivos lidos',
  descricao:`Arquivos: ${nomes.join(', ')||'nenhum'}. Linhas: +${d.adicoes} -${d.remocoes}.`};
}
export function sugerirTestes(diff){
 const d=analisarDiff(diff);const out=[];
 for(const a of d.arquivos){
  if(/test/.test(a.caminho))continue;
  out.push(`Teste para ${a.caminho}: comportamento novo vermelho→verde, sem chave real.`);
  if(/\.html$/.test(a.caminho))out.push(`Teste de página ${a.caminho}: botão visível, delete longe, música sempre, campo frio NÃO PROVADO até Gustavo testar.`);
 }
 if(!out.length)out.push('Teste de regressão da suíte inteira antes de publicar.');
 return out;
}
export function comandoPR(texto){
 const c=String(texto||'').trim().split(/\s+/)[0];
 const mapa={'/revisar':'revisar','/descrever':'descrever','/melhorar':'melhorar','/testes':'testes','/seguranca':'seguranca','/perguntar':'perguntar'};
 return mapa[c]?{comando:c,acao:mapa[c]}:{comando:c,erro:'comando-desconhecido',comandos:COMANDOS};
}
export function validarModeloOpenRouter(modelo,permitidos){
 return Array.isArray(permitidos)&&permitidos.includes(modelo);
}
export function montarChamadaOpenRouter({chave,modelo,modelosPermitidos,tetoFichinhas,mensagens}={}){
 if(!validarModeloOpenRouter(modelo,modelosPermitidos))throw new Error('modelo fora da allowlist autorizada');
 if(!(tetoFichinhas>0))throw new Error('teto de fichinhas precisa ser maior que zero e decidido por Gustavo');
 if(!chave)throw new Error('chave própria da pessoa ausente; demo sem chave não chama rede');
 return{url:'https://openrouter.ai/api/v1/chat/completions',metodo:'POST',
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+chave},
  body:{model:modelo,messages:mensagens||[],max_tokens:Math.min(2000,Math.max(1,Math.floor(tetoFichinhas)*100))},
  regras:['chave só no header em tempo de execução','chave nunca no código/log/ticket','pausado-cota sem retry','Parar aborta a chamada']};
}
export async function chamarOpenRouter(cfg,{fetchImpl=globalThis.fetch,signal}={}){
 const c=montarChamadaOpenRouter(cfg);
 const r=await fetchImpl(c.url,{method:c.metodo,headers:c.headers,body:JSON.stringify(c.body),signal});
 if(r.status===402||r.status===429)return{estado:'pausado-cota',retry:false,status:r.status};
 if(!r.ok)return{estado:'erro-nomeado',retry:false,status:r.status};
 const j=await r.json();return{estado:'ok',texto:sanitizar(j?.choices?.[0]?.message?.content||'')};
}
export function criarFilaAutoDev({tetoFichinhas=0,modelosPermitidos=[],executor='frente-1',verificador='verifier'}={}){
 if(executor===verificador)throw new Error('executor nunca pode ser o próprio verificador');
 return{nome:'Grupo de jornalistas paquistaneses',estado:'parado-aguardando-aprovacao',tetoFichinhas,gastoEstimado:0,
  modelosPermitidos,executor,verificador,tarefas:[],pararVisivel:true,mergeAutomatico:false,mainDireto:false};
}
export function enfileirar(fila,tarefa){
 if(fila.estado==='parado')throw new Error('fila parada pelo botão Parar');
 if(!validarModeloOpenRouter(tarefa.modelo,fila.modelosPermitidos))throw new Error('modelo fora da allowlist autorizada');
 const custo=Number(tarefa.custoEstimado);
 if(!(custo>=0))throw new Error('custo estimado nomeado é obrigatório; sem inventar número');
 if(fila.gastoEstimado+custo>fila.tetoFichinhas)throw new Error('teto de fichinhas estouraria; pausa e pergunta, sem retry');
 fila.gastoEstimado+=custo;
 const t={titulo:tarefa.titulo,modelo:tarefa.modelo,custoEstimado:custo,estado:'na-fila',
  modo:MODOS_VIBE.includes(tarefa.modo)?tarefa.modo:'planejar',
  fronteira:tarefa.fronteira||'clone isolado, não tocar guardado/chaves',
  pronto:'teste vermelho→verde + verificador separado + Gustavo aprova publicar'};
 fila.tarefas.push(t);return t;
}
export function proximaTarefa(fila){
 if(fila.estado==='parado')return null;
 return fila.tarefas.find(t=>t.estado==='na-fila')||null;
}
export function pararFila(fila){fila.estado='parado';for(const t of fila.tarefas)if(t.estado==='na-fila')t.estado='pausada-parar';return fila}
export function propostaPatch({titulo='melhoria',executor='frente-1',verificador='verifier'}={}){
 const slug=String(titulo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'tarefa';
 return{titulo,branch:'grupo-jornalistas/'+slug,base:'main',cloneIsolado:true,executor,verificador,
  aprovaProprio:false,mergeAutomatico:false,publicaSozinho:false,
  portoes:['plano só-leitura antes de editar','checkpoint antes de mudança grande','patch só no clone/branch, nunca main direto',
   'testes vermelho→verde e suíte inteira','verificador separado lê diff e roda testes','revisão PR: resumo, walkthrough, comentários por linha, segurança, licença',
   'teto de fichinhas e pausado-cota sem retry','Gustavo aprova publicar','campo frio e palavra de Gustavo fecham ticket']};
}
export const FUNCOES_VIBE=[
 {nome:'perguntar',origem:'Cursor/Ask, OpenCode',regra:'só lê e responde, não edita'},
 {nome:'planejar',origem:'OpenCode Plan, Cursor Plan, Replit/Lovable Plan',regra:'plano editável, Gustavo aprova antes de editar'},
 {nome:'editar',origem:'OpenCode Build',regra:'edita só no clone, permissões permitir/perguntar/negar por arquivo'},
 {nome:'agente',origem:'Antigravity /swarm, OpenHands',regra:'coordenador, trabalhadoras nomeadas, verificador, monitor, quadro visível'},
 {nome:'revisar',origem:'PR Agent, CodeRabbit',regra:'resumo, walkthrough, comentário por linha, sugestão, testes, segurança, licença'},
 {nome:'checkpoint',origem:'Cursor/Replit/Lovable',regra:'ponto de volta antes de mudança grande, desfazer em um toque'},
 {nome:'preview',origem:'v0/Replit/Lovable',regra:'prévia isolada antes de publicar, campo frio continua NÃO PROVADO'},
 {nome:'custo',origem:'Lovable/v0',regra:'teto visível, pausa e pergunta, sem retry escondido'}];
