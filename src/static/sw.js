/* 四科错题本：网络优先、离线回退到最近一次成功页面。 */
'use strict';
const CACHE_VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = 'sike-cuotiben-' + CACHE_VERSION;
const CORE = self.__NOTEBOOK_SITE__
  ? ['./notebook-offline.html', './favicon.svg', './manifest.webmanifest', './notebook-account.css']
  : ['./', './index.html', './favicon.svg', './manifest.webmanifest'];
const SKILL_PACK_PATH = new URL('./data/skills-pack.json.gz', self.location.href).pathname;

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(CORE).catch(function () {
      return self.__NOTEBOOK_SITE__ ? cache.add(CORE[0]) : cache.add('./index.html');
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  var url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/api/') === 0) return;
  if (url.pathname.slice(-6) === '/sw.js') return;
  event.respondWith(fetch(req).then(function (res) {
    if (res && res.status === 200 && !req.headers.get('range') && req.mode !== 'no-cors') {
      const type = String(res.headers.get('content-type') || '');
      const isSkillPack = url.pathname === SKILL_PACK_PATH;
      const cacheable = !/\b(?:private|no-store)\b/i.test(res.headers.get('cache-control') || '') &&
        !(self.__NOTEBOOK_SITE__ && req.mode === 'navigate') &&
        (/^(text\/html|text\/css|text\/javascript|application\/javascript|application\/json|image\/|font\/)/i.test(type) ||
        (isSkillPack && /^(application\/(gzip|x-gzip|octet-stream))\b/i.test(type)));
      if (cacheable) {
        const copy = res.clone();
        const key = isSkillPack ? req : new Request(url.origin + url.pathname);
        event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.put(key, copy); }).catch(function () {}));
      }
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match(self.__NOTEBOOK_SITE__ ? './notebook-offline.html' : './index.html');
      return Response.error();
    });
  }));
});
