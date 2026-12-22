// Everything is stored at install, then served from the store first. Raise V with every change.
const V='check-3', FILES=['./','index.html','edges.html','sound.html','top.html','log.js','style.css','manifest.json','icon-180.png','icon-512.png','three/three.module.js','three/three.core.js','sail/','sail/game.js','sail/world.js','sail/art.js','sail/style.css','speed/'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('check-')&&k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
