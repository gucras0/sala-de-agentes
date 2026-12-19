// Versão DENTRO do arquivo e registro sem ?v= (labs71): o navegador
// compara os bytes de sw.js a cada abertura; mudou a versão aqui,
// ele instala o worker novo sozinho. Registro com ?v=<velha> fazia a
// página velha procurar só o worker velho, pra sempre.
const VERSION='labs176';
const V=`sala-agentes-${VERSION}`;
// Pré-cache só do caminho crítico da tela única. Antes eram
// os 37 dicionários (~400 KB) + todos os módulos na instalação,
// competindo com a primeira abertura no celular. Módulo/dicionário
// fora daqui entra no cache ao ser usado (handler de fetch abaixo
// guarda GET da própria origem): offline depois de aberto uma vez
// naquela língua. chat.html/chat.js entram ao abrir o #sala.
const CORE=['./','index.html','chat.html','sala3.html','sala5.html','swarm.html','laboratorio.html','portal.html','nuvem.html','vibe.html','sala6.html','sala7.html','sala8.html','alternativa-livre.html',`assets/grafo-publico.js?v=${VERSION}`,`assets/sala6.js?v=${VERSION}`,`assets/confiabilidade.js?v=${VERSION}`,`assets/portal.css?v=${VERSION}`,`assets/portal.js?v=${VERSION}`,`assets/musica-portal.js?v=${VERSION}`,`assets/laboratorio.js?v=${VERSION}`,`assets/nuvem.js?v=${VERSION}`,`assets/vibe.js?v=${VERSION}`,`assets/sessao-longa.js?v=${VERSION}`,`assets/swarm-board.js?v=${VERSION}`,`assets/pr-agent.js?v=${VERSION}`,'manifest.webmanifest',`assets/boot-botoes.js?v=${VERSION}`,`assets/boot-visitas.js?v=${VERSION}`,`assets/visitas.js?v=${VERSION}`,`assets/chat.js?v=${VERSION}`,`assets/fichinhas.js?v=${VERSION}`,`assets/i18n-chat.js?v=${VERSION}`,`assets/atualizacao.js?v=${VERSION}`,`assets/app.css?v=${VERSION}`,`assets/app.js?v=${VERSION}`,`assets/escola.js?v=${VERSION}`,`assets/swarm-army.js?v=${VERSION}`,'assets/sala3.js','assets/sala5.js','assets/aleatorio-random-org.js',`assets/madame-local.js?v=${VERSION}`,`assets/madame-local-worker.js?v=${VERSION}`,`assets/i18n/pt.json?v=${VERSION}`,`assets/i18n/en.json?v=${VERSION}`];
// allSettled + cache.add por arquivo: um 404 não derruba a instalação
// inteira (addAll é tudo ou nada).
// labs158: install NÃO força skipWaiting — versão nova não ativa no
// meio de conversa rodando nem apaga cache da versão em uso. A página
// pede ativação por mensagem quando parada (atualizacao.js).
self.addEventListener('install',e=>{e.waitUntil?.(caches.open(V).then(c=>Promise.allSettled(CORE.map(url=>c.add(url)))));});
self.addEventListener('message',e=>{if(e.data&&e.data.tipo==='ativar-versao-nova')self.skipWaiting();});
// Activate só apaga cache com o prefixo deste app: Sala e Tradutor
// moram na mesma origem (gucras0.github.io) e dividem o CacheStorage
// — sem o filtro, um derrubava o offline do outro a cada versão.
self.addEventListener('activate',e=>{e.waitUntil?.(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sala-agentes-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// Só GET da própria origem. API de IA (outra origem) nunca é
// interceptada nem cacheada: chave e resposta não ficam no aparelho.
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  // Rede primeiro com teto de 3,5s: rede ruim não segura a tela se
  // já há cópia no cache; atualiza por trás (waitUntil).
  e.respondWith((async()=>{
    // URL exata primeiro (?v= atual); ignoreSearch só como reserva
    // offline — com duas versões no cache, a busca sem query pode
    // devolver a velha.
    // labs148: asset com ?v= só casa exato. ignoreSearch servia
    // módulo de outra versão (chat.js velho + fichinhas novo sem
    // export antigo = módulo morto, nenhum botão ligava).
    const temVersao=url.searchParams.has('v');
    const cached=(await caches.match(e.request))||(temVersao?undefined:await caches.match(e.request,{ignoreSearch:true}));
    const network=fetch(e.request,e.request.mode==='navigate'?{cache:'no-store'}:undefined).then(r=>{
      if(r.ok&&r.status===200){const c=r.clone();e.waitUntil?.(caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{}));return r;}
      // 404/502/503 rápido não rejeita o fetch e ganhava do cache no
      // Promise.race: com cópia na mão, erro HTTP vira falha e o
      // cache responde; sem cópia, o erro segue pra tela.
      if(cached)throw new Error('http-'+r.status);
      return r;
    });
    if(!cached){
      try{return await network;}
      catch{return e.request.mode==='navigate'?(await caches.match('index.html'))||Response.error():Response.error();}
    }
    // Página (navegação/HTML/manifest): rede primeiro SEM corrida —
    // clicou, é a versão mais nova; cache só se a rede falhar.
    // Asset com ?v= é imutável: corrida de 3,5s protege rede ruim.
    const ehPagina=e.request.mode==='navigate'||/\.(html|webmanifest)$/.test(url.pathname)||url.pathname.endsWith('/');
    if(ehPagina){try{return await network;}catch{return cached;}}
    e.waitUntil?.(network.catch(()=>{}));
    return Promise.race([network.catch(()=>cached),
      new Promise(resolve=>setTimeout(()=>resolve(cached),3500))]);
  })());
});
