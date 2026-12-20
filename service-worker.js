const CACHE_NAME='accu-static-operations-v27.0';
const STATIC_ASSETS=[
  './','./index.html','./style.css','./app.js?v=27.0','./operations-v27.js?v=27.0','./backend.js?v=27.0','./splash-loader.css','./splash-loader.js?v=27.0',
  './pharmacy-barcode.js','./pharmacy-58mm-receipt.js','./accu-logo.jpeg','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png','./sounds/notification.wav','./sounds/urgent.wav',
  './store.html','./store.css','./store.js'
];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(STATIC_ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('accu-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==self.location.origin)return;
  const allowed=STATIC_ASSETS.some(asset=>new URL(asset,self.registration.scope).href===url.href);
  if(!allowed)return;
  if(url.search==='?v=27.0'){
    event.respondWith(caches.open(CACHE_NAME).then(async cache=>{
      const cached=await cache.match(req);if(cached)return cached;
      const fresh=await fetch(req);if(fresh.ok)await cache.put(req,fresh.clone());return fresh;
    }));return;
  }
  event.respondWith(fetch(req).then(async res=>{if(res&&res.ok){try{const c=await caches.open(CACHE_NAME);await c.put(req,res.clone());}catch{}}return res}).catch(async()=>{const c=await caches.open(CACHE_NAME);return (await c.match(req))||Response.error()}));
});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus' in client)return client.focus()}return clients.openWindow('./index.html')}))});
self.addEventListener('push',event=>{
  if(!event.data)return;
  let data={};try{data=event.data.json()}catch{data={body:event.data.text()}}
  const warning=data.severity==='warning'||data.requires_ack;
  event.waitUntil(self.registration.showNotification(data.title||'ACCU Notification',{body:data.body||data.message||'',icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',vibrate:warning?[180,80,220]:[120,60,120],data:data.data||{}}));
});
