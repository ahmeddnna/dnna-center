const CACHE_PREFIX='dnna-center-';
const CACHE_NAME='dnna-center-v3.1';
const FILES=['index.html','dnna-center-manifest.webmanifest','dnna-center-register-sw.js','dnna-center-touch-icon.png','dnna-center-icon-192.png','dnna-center-icon-512.png'];
const urlFor=(name)=>new URL(name,self.registration.scope).href;
const allowed=new Set(FILES.map(urlFor));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 await cache.addAll(FILES.map(name=>new Request(urlFor(name),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url), root=new URL(self.registration.scope);
 if(url.origin!==root.origin)return;
 const canonical=url.origin+url.pathname;
 if((canonical===root.origin+root.pathname||canonical===urlFor('index.html'))&&req.mode==='navigate'){
  event.respondWith((async()=>await(await caches.open(CACHE_NAME)).match(urlFor('index.html'))||fetch(req))());return;
 }
 if(allowed.has(canonical))event.respondWith((async()=>await(await caches.open(CACHE_NAME)).match(canonical)||fetch(req))());
});
