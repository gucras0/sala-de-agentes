// Versão única: vem do registro (sw.js?v=<versão> em assets/app.js),
// a mesma do index/imports. Trocar num lugar só renova tudo.
const VERSION=new URL(location.href).searchParams.get('v')||'dev';
const V=`sala-agentes-${VERSION}`;
const LANGUAGES=['af', 'ar', 'az', 'da', 'de', 'en', 'eo', 'es', 'fa', 'fr', 'ga', 'gn', 'he', 'hi', 'id', 'it', 'ja', 'jv', 'ko', 'ms', 'nl', 'pl', 'pt', 'rm', 'ru', 'sl', 'sux', 'sv', 'th', 'tr', 'tup', 'uk', 'vi', 'xh', 'zh', 'zh-TW', 'zu'];
const CORE=['./','index.html','manifest.webmanifest',`assets/app.css?v=${VERSION}`,`assets/app.js?v=${VERSION}`,`assets/fundo.js?v=${VERSION}`,`assets/voxel.js?v=${VERSION}`,`assets/escola.js?v=${VERSION}`,`assets/musica.js?v=${VERSION}`,`assets/qualidade.js?v=${VERSION}`,`assets/avaliacao.js?v=${VERSION}`,`assets/livros.js?v=${VERSION}`,
  // Dicionários das 37 línguas na instalação: offline na língua da
  // pessoa sem precisar ter aberto nela antes com rede.
  ...LANGUAGES.map(code=>`assets/i18n/${code}.json?v=${VERSION}`)];
// allSettled + cache.add por arquivo: um 404 não derruba a instalação
// inteira (addAll é tudo ou nada).
self.addEventListener('install',e=>{e.waitUntil?.(caches.open(V).then(c=>Promise.allSettled(CORE.map(url=>c.add(url)))).then(()=>self.skipWaiting()));});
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
    const cached=(await caches.match(e.request))||(await caches.match(e.request,{ignoreSearch:true}));
    const network=fetch(e.request).then(r=>{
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
    e.waitUntil?.(network.catch(()=>{}));
    return Promise.race([network.catch(()=>cached),
      new Promise(resolve=>setTimeout(()=>resolve(cached),3500))]);
  })());
});
