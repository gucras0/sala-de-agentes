// Sala 7 — grafo de investigação só com dados públicos.
// Ideia OpenPlanter (ShinMegamiBoson/OpenPlanter, MIT) reimplementada
// com código próprio AGPL; nenhum código copiado. Ligação não é culpa.
export const EXEMPLO={nos:[
 {id:'fernando',nome:'Fernando de Castro Marques',tipo:'figura-publica',categoria:'doações',resumo:'Presidente da União Química; doação pessoal registrada na investigação.'},
 {id:'uniao',nome:'União Química',tipo:'empresa',categoria:'empresas',resumo:'Empresa farmacêutica fornecedora em atas públicas.'},
 {id:'tarcisio',nome:'Campanha Tarcísio de Freitas',tipo:'campanha',categoria:'doações',resumo:'Campanha citada na prestação de contas.'},
 {id:'ata711',nome:'Ata 711/2025-SMS.G',tipo:'documento',categoria:'contratos',resumo:'Haloperidol decanoato, R$ 3,55/ampola, consumo estimado 414.480.'},
 {id:'sms',nome:'Secretaria Municipal da Saúde SP',tipo:'orgao-publico',categoria:'contratos',resumo:'Órgão gestor da ata.'},
 {id:'haloperidol',nome:'Haloperidol decanoato',tipo:'documento',categoria:'contratos',resumo:'Objeto da ata pública.'}],
ligacoes:[
 {id:'l1',de:'fernando',para:'tarcisio',rotulo:'doou R$ 500 mil (25/08/2026)',categoria:'doações',evidencia:'Prestação de contas/TSE conforme matéria; conferir recorte final.',fonte:'https://divulgacandcontas.tse.jus.br/'},
 {id:'l2',de:'fernando',para:'uniao',rotulo:'presidente',categoria:'empresas',evidencia:'Vínculo empresarial público citado na matéria.',fonte:'https://gucras0.github.io/carrodogolpe.com/noticia-doadores-2026.html'},
 {id:'l3',de:'uniao',para:'ata711',rotulo:'detentora da ata',categoria:'contratos',evidencia:'Ata de Registro de Preço nº 711/2025-SMS.G.',fonte:'https://diariooficial.prefeitura.sp.gov.br/md_epubli_visualizar.php?zSJAQuLgpwsYJPURiOSLUIihrqhTWKMM9SxsDnz0jrDHteacShm7tdgGuRUtbH8uzNArMAZ7Qeuv8H7n30YOBzaW28oZOn_wkQgdhhiyaaK0SfBBIxTPk0-vK9hgH3zi'},
 {id:'l4',de:'sms',para:'ata711',rotulo:'órgão gestor',categoria:'contratos',evidencia:'Secretaria Municipal da Saúde, pregão 90712/2025.',fonte:'https://diariooficial.prefeitura.sp.gov.br/md_epubli_visualizar.php?TjitTQoEFGvHLsx2-doyebO7NF6KI7PmVDXgozcgyYAbxAVRBER9znVUM9ro5aAOT_iR4nVPAYfzYWMaHATcchXRkgmDbXwUwEvPpM6pXNZ0gitf-1JMyZbybMNhSu0z'},
 {id:'l5',de:'ata711',para:'haloperidol',rotulo:'objeto: fornecimento',categoria:'contratos',evidencia:'Objeto expresso na ata.',fonte:'https://diariooficial.prefeitura.sp.gov.br/md_epubli_visualizar.php?zSJAQuLgpwsYJPURiOSLUIihrqhTWKMM9SxsDnz0jrDHteacShm7tdgGuRUtbH8uzNArMAZ7Qeuv8H7n30YOBzaW28oZOn_wkQgdhhiyaaK0SfBBIxTPk0-vK9hgH3zi'}]};
export const CATALOGO=[
 {nome:'DSPy',categoria:'framework',licenca:'MIT',uso:'agente como código, otimizar com métrica',url:'https://github.com/stanfordnlp/dspy'},
 {nome:'Serena',categoria:'código/MCP',licenca:'conferir no repo (fontes divergem)',uso:'buscar/editar por significado, LSP',url:'https://github.com/oraios/serena'},
 {nome:'Stagehand',categoria:'navegador',licenca:'MIT (SDK)',uso:'agente de navegador act/extract/observe',url:'https://github.com/browserbase/stagehand'},
 {nome:'Steel',categoria:'navegador',licenca:'Apache-2.0',uso:'sandbox de navegador para agente',url:'https://github.com/steel-dev/steel-browser'},
 {nome:'Cognee',categoria:'memória',licenca:'Apache-2.0',uso:'memória longa/grafo para agente',url:'https://github.com/topoteretes/cognee'},
 {nome:'Opik',categoria:'avaliação',licenca:'Apache-2.0',uso:'rastro, avaliação e painel',url:'https://github.com/comet-ml/opik'},
 {nome:'Screenpipe',categoria:'contexto local',licenca:'conferir no repo',uso:'CUIDADO privacidade: grava tela/áudio; não instalar nem gravar sem consentimento claro',url:'https://github.com/screenpipe/screenpipe'},
 {nome:'Google ADK',categoria:'framework',licenca:'Apache-2.0',uso:'construir/testar equipe de agentes',url:'https://github.com/google/adk-python'}];
export const SEGUNDO_CEREBRO=[
 {nome:'claude-mem',licenca:'Apache-2.0',uso:'memória de sessão de agente de código',url:'https://github.com/thedotmack/claude-mem'},
 {nome:'markitdown',licenca:'MIT',uso:'converter documento para Markdown',url:'https://github.com/microsoft/markitdown'},
 {nome:'mem0',licenca:'Apache-2.0',uso:'camada de memória de agente',url:'https://github.com/mem0ai/mem0'},
 {nome:'siyuan',licenca:'AGPL-3.0',uso:'notas com blocos e ligações, local/self-host',url:'https://github.com/siyuan-note/siyuan'},
 {nome:'logseq',licenca:'AGPL-3.0',uso:'notas ligadas Markdown local',url:'https://github.com/logseq/logseq'},
 {nome:'OpenViking',licenca:'AGPL-3.0',uso:'contexto/memória como sistema de arquivos',url:'https://github.com/volcengine/OpenViking'},
 {nome:'khoj',licenca:'AGPL-3.0',uso:'perguntar aos próprios documentos',url:'https://github.com/khoj-ai/khoj'},
 {nome:'gbrain',licenca:'conferir no repo',uso:'segundo cérebro; não copiar sem licença conferida',url:'https://github.com/search?q=gbrain+second+brain&type=repositories'},
 {nome:'supermemory',licenca:'MIT',uso:'memória/contexto via API/MCP',url:'https://github.com/supermemoryai/supermemory'}];
export const FERRAMENTAS=[
 {nome:'TurboVec / TurboQuant',licenca:'MIT',uso:'índice vetorial comprimido (2 ou 4 bits por dimensão) para busca na memória do segundo cérebro; Rust/Python, não roda no navegador do Moto G15',cuidado:'benchmark do projeto NÃO MEDIDO aqui; ideia para computador/servidor da pessoa, sem mandar memória para nuvem sem consentimento',url:'https://github.com/RyanCodrai/turbovec'},
 {nome:'SigDigger (SDR)',licenca:'LGPL-3.0 no GitHub; site do projeto cita GPLv3 nos componentes — conferir no repo',uso:'analisador de sinais SDR em computador com receptor SoapySDR; uso legal/público: satélite de clima, avião público, radioamador',cuidado:'sem interceptação privada: nada de pager, walkie-talkie, telefone ou conversa de pessoa; não roda no Moto G15',url:'https://github.com/BatchDrake/SigDigger'},
 {nome:'F.R.I.D.A.Y',licenca:'MIT',uso:'assistente pessoal self-hosted: memória, ferramentas, tarefas, canais e agenda/agendamento',cuidado:'pode executar código e mexer em arquivo quando permitido: só com permissão clara, segredo em cofre, confirmação antes de ação externa e botão PARAR',url:'https://github.com/saravanaspar/F.R.I.D.A.Y'},
 {nome:'World Monitor',licenca:'AGPL-3.0-only',uso:'painel aberto de inteligência pública: 500+ feeds, 56 camadas, globo 3D e IA local com Ollama no computador',cuidado:'globo 3D é pesado para Moto G15: aqui entra versão leve em lista/feeds sem 3D; resumo de IA não é prova, fonte original clicável manda',url:'https://github.com/koala73/worldmonitor.git'},
 {nome:'Shan Shui Infinite',licenca:'MIT',uso:'paisagem chinesa infinita em SVG procedural no navegador, semente reproduzível e exportação SVG; fundo leve da Sala 7/portal',cuidado:'aqui o fundo é desenho SVG próprio inspirado na ideia, sem copiar código; sem animação pesada no Moto G15',url:'https://github.com/LingDong-/shan-shui-inf'},
 {nome:'Jevbox',licenca:'MIT no código original segundo README atual; terceiros com licenças próprias — conferir no repo',uso:'biblioteca de documentos com busca hierárquica categoria→documento→seção, cita página/seção, permissões e MCP',cuidado:'servidor pesado Node/Docker/PostgreSQL/SpiceDB e modelo de decisão por API: documento restrito não vai para provedor sem consentimento; ideia boa para o Tradutor citar página/seção',url:'https://github.com/extend-hq/jevbox'},
 {nome:'GeoLibre (GIS aberto)',licenca:'MIT',uso:'GIS no navegador com dados locais, legendas automáticas, catálogo GeoLens, geoprocessamento Rust/WebAssembly e hot spot emergente; parente RustGIS Apache-2.0',cuidado:'mapa pesado não entra inteiro no Moto G15: aqui fica ideia leve de camadas/legenda/catálogo com fonte pública; localização de pessoa nunca',url:'https://github.com/opengeos/GeoLibre.git'},
 {nome:'BookOrbit',licenca:'AGPL-3.0-only',uso:'biblioteca self-hosted com progresso e destaques sincronizados entre celular, web, Kobo e KOReader; lê EPUB/MOBI/PDF/CBZ e audiolivro',cuidado:'servidor Docker da pessoa, não roda só no Moto G15; Kindle não é Kobo — MOBI do Tradutor continua, leitura real no Kindle NÃO PROVADA',url:'https://github.com/bookorbit/bookorbit'},
 {nome:'agent-orchestrator',licenca:'Apache-2.0',uso:'Kanban de agentes de código: worker com branch/worktree isolada, preview, PR, CI e revisão; 25+ harnesses',cuidado:'desktop; ideia para o PR Agent — nunca main direto, nunca merge sozinho, Gustavo aprova publicar',url:'https://github.com/Untrivial-ai/agent-orchestrator.git'}];
export const ROADMAP_SALA78=[
 {fase:'agora — labs174',item:'Sala 7 grafo público com fonte clicável, catálogo de agentes, segundo cérebro local/exportável e ferramentas conferidas'},
 {fase:'agora — labs174',item:'Sala 8 mapa de perguntas públicas: pergunta boa, fonte original, ligação não é culpa'},
 {fase:'próxima',item:'feeds públicos leves estilo World Monitor em lista, sem globo 3D pesado no Moto G15, Ollama só no computador da pessoa'},
 {fase:'próxima',item:'câmeras públicas legais: só câmera oficial/pública com fonte e licença claras, link para a fonte, sem reconhecimento facial, sem placa, sem seguir pessoa'},
 {fase:'depois',item:'perguntas para IA com evidência: cada resposta aponta documento/fonte; sem fonte, bloqueia; humano decide'},
 {fase:'prova',item:'campo frio no Moto G15 e palavra do Gustavo antes de fechar ticket ou chamar de pronto'}];
const TIPOS=new Set(['figura-publica','empresa','orgao-publico','campanha','documento','projeto']);
const PRIVADO=/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|endereço residencial|telefone pessoal|localização em tempo real/i;
export function validarGrafo(g){
 const erros=[];if(!g||!Array.isArray(g.nos)||!Array.isArray(g.ligacoes))return{ok:false,erros:['formato']};
 const ids=new Set();
 for(const n of g.nos){if(!n.id||!n.nome||!TIPOS.has(n.tipo))erros.push('nó sem tipo público: '+(n.id||'?'));
  if(PRIVADO.test(JSON.stringify(n)))erros.push('dado privado bloqueado: '+n.id);ids.add(n.id)}
 for(const l of g.ligacoes){if(!ids.has(l.de)||!ids.has(l.para))erros.push('ligação sem nó: '+l.id);
  if(!/^https:\/\//.test(l.fonte||''))erros.push('sem fonte original clicável: '+l.id);
  if(!l.evidencia)erros.push('sem evidência: '+l.id);
  if(PRIVADO.test(JSON.stringify(l)))erros.push('dado privado bloqueado: '+l.id)}
 return{ok:erros.length===0,erros};
}
export function filtrar(g,categoria){if(!categoria||categoria==='tudo')return g;
 const lig=g.ligacoes.filter(l=>l.categoria===categoria);const ids=new Set(lig.flatMap(l=>[l.de,l.para]));
 return{nos:g.nos.filter(n=>ids.has(n.id)),ligacoes:lig}}
if(typeof document!=='undefined'){
 const $=s=>document.querySelector(s);let atual=EXEMPLO;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function desenhar(g){const v=validarGrafo(g);if(!v.ok){$('#detalhe').textContent='Bloqueado: '+v.erros.join('; ');return}
  atual=g;const pos={};g.nos.forEach((n,i)=>{const a=i/g.nos.length*Math.PI*2;pos[n.id]=[50+38*Math.cos(a),50+38*Math.sin(a)]});
  $('#grafo').innerHTML='<svg viewBox="0 0 100 100" role="img" aria-label="Grafo de conhecimento">'+
   g.ligacoes.map(l=>`<line x1="${pos[l.de][0]}" y1="${pos[l.de][1]}" x2="${pos[l.para][0]}" y2="${pos[l.para][1]}" stroke="#888"/>`).join('')+
   g.nos.map(n=>`<g tabindex="0" data-no="${esc(n.id)}" style="cursor:pointer"><circle cx="${pos[n.id][0]}" cy="${pos[n.id][1]}" r="7" fill="#1f6feb"/><text x="${pos[n.id][0]}" y="${pos[n.id][1]+11}" fill="#fff" font-size="3.2" text-anchor="middle">${esc(n.nome.slice(0,22))}</text></g>`).join('')+'</svg>';
  $('#lista').innerHTML=g.ligacoes.map(l=>`<li><b>${esc(l.rotulo)}</b> — ${esc(l.evidencia)} <a href="${esc(l.fonte)}" target="_blank" rel="noopener">fonte original</a></li>`).join('');
  document.querySelectorAll('[data-no]').forEach(el=>el.onclick=()=>mostrar(el.dataset.no));}
 function mostrar(id){const n=atual.nos.find(x=>x.id===id);const ls=atual.ligacoes.filter(l=>l.de===id||l.para===id);
  $('#detalhe').innerHTML=`<h3>${esc(n.nome)}</h3><p>${esc(n.resumo||'')}</p>`+ls.map(l=>`<p>${esc(l.rotulo)} — ${esc(l.evidencia)} <a href="${esc(l.fonte)}" target="_blank" rel="noopener">abrir fonte original</a></p>`).join('')+'<p><b>Ligação não é prova de culpa.</b></p>'}
 document.querySelectorAll('[data-filtro]').forEach(b=>b.onclick=()=>desenhar(filtrar(EXEMPLO,b.dataset.filtro)));
 $('#catalogo').innerHTML=CATALOGO.map(p=>`<li><a href="${p.url}" target="_blank" rel="noopener"><b>${p.nome}</b></a> — ${p.categoria} · licença: ${p.licenca} · ${p.uso}</li>`).join('');
 const fer=$('#ferramentas');if(fer)fer.innerHTML=FERRAMENTAS.map(p=>`<li><a href="${p.url}" target="_blank" rel="noopener"><b>${p.nome}</b></a> — licença: ${p.licenca} · ${p.uso} · <b>Cuidado:</b> ${p.cuidado}</li>`).join('');
 const road=$('#roadmap-sala78');if(road)road.innerHTML=ROADMAP_SALA78.map(r=>`<li><b>${r.fase}:</b> ${r.item}</li>`).join('');
 $('#segundo-cerebro').innerHTML=SEGUNDO_CEREBRO.map(p=>`<li><a href="${p.url}" target="_blank" rel="noopener"><b>${p.nome}</b></a> — licença: ${p.licenca} · ${p.uso}</li>`).join('');
 try{$('#nota').value=localStorage.getItem('sala7-segundo-cerebro')||''}catch{}
 $('#guardar-nota').onclick=()=>{try{localStorage.setItem('sala7-segundo-cerebro',$('#nota').value);$('#detalhe').textContent='Nota guardada só neste aparelho.'}catch(e){$('#detalhe').textContent='Não guardou: '+e.message}};
 $('#exportar-nota').onclick=()=>{$('#saida-nota').value='# Segundo cérebro — Sala 7\n\n'+$('#nota').value+'\n'};
 $('#importar').onclick=()=>{try{desenhar(JSON.parse($('#json').value))}catch(e){$('#detalhe').textContent='JSON inválido: '+e.message}};
 $('#exportar').onclick=()=>{$('#json').value=JSON.stringify(atual,null,2)};
 desenhar(EXEMPLO);
}
