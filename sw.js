'use strict';
const cacheName='product-v1';
const base=new URL('./',self.registration.scope);
const assets=['./','index.html','app.js','plan.js','style.css','icon.svg','app.webmanifest','app-192.png','app-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('product-')&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request).catch(()=>caches.open(cacheName).then(c=>c.match('./'))));
    return;
  }
  if(assets.slice(1).some(name=>u.pathname===new URL(name,base).pathname)){
    event.respondWith(caches.open(cacheName).then(async cache=>{
      try{const response=await fetch(event.request);if(response.ok)await cache.put(event.request,response.clone());return response}
      catch{return (await cache.match(event.request))||Response.error()}
    }));
  }
});
