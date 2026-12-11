'use strict';
// Cache only public app assets. No cloud requests, auth responses, user data or URL parameters.
const version=new URL(self.location.href).searchParams.get('v')||'dev';
const prefix='notebook-isolated-offline-shell-';
const cacheName=prefix+version;
const paths=['/','/favicon.svg','/manifest.webmanifest','/data/bank-index.json','/data/bank-gaodai.json',
 '/data/bank-shufen.json','/data/bank-jieji.json','/data/bank-xijing.json','/data/skills-pack.json.gz'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName)
 .then(cache=>cache.addAll(paths.map(p=>new Request(p,{cache:'reload',credentials:'omit'}))))
 .then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys()
 .then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('authorization')||
    request.headers.has('range')||url.search||(!paths.includes(url.pathname)&&url.pathname!=='/index.html'))return;
 const key=url.pathname==='/index.html'?'/':url.pathname;
 event.respondWith(fetch(request).catch(()=>caches.open(cacheName).then(cache=>cache.match(key)).then(response=>response||Response.error())));
});
