const V='sala-agentes-v5';
const CORE=['./','index.html','assets/app.css?v=rev1','assets/app.js?v=rev1','assets/escola.js?v=rev1','assets/musica.js?v=rev1'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// Só GET da própria origem. API de IA (outra origem) nunca é
// interceptada nem cacheada: chave e resposta não ficam no aparelho.
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok&&r.status===200){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}
    return r;
  }).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
});
