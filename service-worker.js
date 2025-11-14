const CACHE_NAME = 'diario-cache-v1';
const  ASSETS  = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    'manifest.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

// install -> pre-cache assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );
});

// activate -> limpar caches antigos
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(keys => 
            Promise.all(keys.map(key => {
                if (key !== CACHE_NAME) return caches.delete(key);
            }))
        ).then(() => self.clients.claim())
    );
});

// fetch -> cache-first, fallback to network, fallback to index.html for navigation
self.addEventListener('fetch', (event) => {
    const req = event.request;

    // Só manipulamos requisições GET
    if (req.method !== 'GET') return;

    // Para navegação (navegar para rota), retornar index.html se offline
    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req).catch(() =>
             caches.match('/index.html')
          )
        );
        return;
    }

    event.respondWith(
        caches.match(req).then(cachedRes => {
            if (cachedRes) return cachedRes;
            return fetch(req).then(networkRes => {
            // opcionalmente cachear dinamicamente
            return caches.open(CACHE_NAME).then(cache => {
                // clonar porque response é um stream
                cache.put(req, networkRes.clone());
                return networkRes;
            });
        }).catch(() => {
            // se for um pedido de imagem e falhar, pode retornar um ícone fallback
            if (req.destination === 'image') {
                return caches.match('/icons/icon-192.png');
            }
         });
        })
      );
   });