const CACHE_NAME = "vexa-cache-v1";
const urlsToCache = ["/","/index.html","/css/style.css","/js/main.js","/icon.jpg"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(urlsToCache)));
});

self.addEventListener("fetch", e=>{
  e.respondWith(caches.match(e.request).then(r=>r || fetch(e.request)));
});
