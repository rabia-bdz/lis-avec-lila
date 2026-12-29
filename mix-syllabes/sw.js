/* Ancienne adresse du jeu : efface l'ancienne copie et s'arrête. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mix-syllabes-')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
