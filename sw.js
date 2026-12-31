// يحفظ ما فُتح من الموقع ليعمل مع الاتصال الضعيف. غيّر الرقم عند تحديث البيانات.
const V='isnad-3';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('isnad-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const save=r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r};
  if(/\.(json|woff2|png|jpg)$/.test(u.pathname))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(save)));
  else e.respondWith(fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||Response.error())))});
