const SHELL="wird-shell-v2", IMAGES="wird-mushaf-v1";
const APP=["./","./index.html","./manifest.webmanifest","./assets/icon.svg","./wird-v2.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(APP)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("wird-shell-")&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin)return;
 const asset=/\/assets\/(?:mushaf\/\d{3}\.svg|recitation\.json)$/.test(url.pathname);
 e.respondWith((async()=>{
  const cache=await caches.open(asset?IMAGES:SHELL);
  if(asset){const hit=await cache.match(req);if(hit)return hit}
  try{const response=await fetch(req);
   if(response.ok&&(!asset||response.headers.get("content-type")?.includes(url.pathname.endsWith(".svg")?"image/svg+xml":"json")))await cache.put(req,response.clone());
   return response;
  }catch{const saved=await cache.match(req);if(saved)return saved;if(req.mode==="navigate"){const fallback=await cache.match("./");if(fallback)return fallback}return Response.error()}
 })());
});