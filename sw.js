// App instalable: abre aunque no haya conexión y muestra los avisos.
const CACHE='aa-v13';
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0';
const SHELL=['/','/manifest.webmanifest','/favicon.png','/apple-touch-icon.png','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(SHELL);await c.add(LIB).catch(()=>{})}).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
// Primero la red (así llegan las actualizaciones); sin conexión, la copia guardada.
// Los datos de Supabase no se guardan nunca.
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&r.url!==LIB))return;
  const key=r.mode==='navigate'?'/':r;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}
    return res;
  }).catch(async()=>(await caches.match(key))||Response.error()));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('/')));
});
