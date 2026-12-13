var CACHE="gestion-boutique-v8";
var FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES.map(function(u){return new Request(u,{cache:"reload"})}))}));
  self.skipWaiting();
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }));
  self.clients.claim();
});
function reseauDabord(req){
  return new Promise(function(resolve){
    var fini=false;
    var t=setTimeout(function(){caches.match(req).then(function(h){if(h&&!fini){fini=true;resolve(h)}})},3000);
    fetch(req,{cache:"no-cache"}).then(function(res){
      clearTimeout(t);
      var copie=res.clone();caches.open(CACHE).then(function(c){c.put(req,copie)});
      if(!fini){fini=true;resolve(res)}
    }).catch(function(){
      clearTimeout(t);
      caches.match(req).then(function(h){if(!fini){fini=true;resolve(h||caches.match("./index.html"))}});
    });
  });
}
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  e.respondWith(reseauDabord(e.request));
});
