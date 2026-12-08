const V='sala-agentes-v8';
const CORE=['./','index.html','assets/app.css?v=rev3','assets/app.js?v=rev3','assets/escola.js?v=rev3','assets/musica.js?v=rev3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// Só GET da própria origem. API de IA (outra origem) nunca é
// interceptada nem cacheada: chave e resposta não ficam no aparelho.
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{
    // waitUntil: sem ele o navegador pode suspender o SW logo após a
    // resposta e o put no cache nunca acontecer.
    if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{}));}
    return r;
  // Offline: só navegação cai no index.html (SPA); outro GET sem cache
  // (asset, i18n…) devolve erro de rede, nunca HTML no lugar do arquivo.
  }).catch(()=>caches.match(e.request).then(m=>m||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
