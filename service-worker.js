const CACHE_NAME = 'ativa-habitus-v122-navigation-accessibility';
const APP_FILES = [
  './',
  './index.html',
  './privacidade.html',
  './excluir-conta.html',
  './supabase-config.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-maskable.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  const sameOrigin = requestUrl.origin === self.location.origin;
  const isAppPage = event.request.mode === 'navigate' ||
    (sameOrigin && requestUrl.pathname.endsWith('/index.html'));

  // Navegações tentam buscar a versão mais recente e guardam cada página
  // em sua própria URL, sem sobrescrever o cache da tela principal.
  if (isAppPage) {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(async () => {
        return (await caches.match(event.request)) || caches.match('./index.html');
      })
    );
    return;
  }

  // Só armazenamos arquivos do próprio aplicativo. Serviços externos,
  // como autenticação e bibliotecas CDN, não recebem a página HTML como fallback.
  if (!sameOrigin) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});


// Recebe avisos enviados pelo servidor mesmo quando o aplicativo não está aberto.
self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { body: event.data?.text() || '' }; }
  const title = payload.title || 'Está na hora de cuidar de você 🌿';
  const options = {
    body: payload.body || 'Um pequeno passo também conta.',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: payload.tag || 'ativa-habitus-lembrete',
    data: { url: payload.url || './' },
    renotify: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './', self.registration.scope).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Reaproveita uma janela do próprio aplicativo, levando-a para o destino do aviso.
    const appClient = clientsList.find(client => {
      try {
        const url = new URL(client.url);
        return url.origin === self.location.origin && url.pathname.startsWith(new URL(self.registration.scope).pathname);
      } catch {
        return false;
      }
    });
    if (appClient) {
      if ('navigate' in appClient && appClient.url !== target) {
        try { await appClient.navigate(target); } catch (error) { console.warn('Não foi possível navegar para o lembrete:', error); }
      }
      if ('focus' in appClient) return appClient.focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
