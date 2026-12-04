/* Five08 offline cache.
   Hashed assets are served cache-first; HTML is fetched fresh when the network
   allows so a deploy lands, and falls back to the last copy when it does not. */
const VERSION = 'five08-panel-v1';
/* The worker lives at /panel/sw.js and controls /panel/ only: the front page
   and the other Five08 tools on this domain are none of its business. */
const BASE = new URL('./', self.location.href).pathname;
const SHELL = ['', 'app/', 'five08-logo.svg', 'five08-mark.svg', 'site.webmanifest'].map(path => BASE + path);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      // Only this tool's own caches: other Five08 tools share the origin.
      .then(keys => Promise.all(keys.filter(key => key.startsWith('five08-panel-') && key !== VERSION).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

const isDocument = request => request.mode === 'navigate' || request.destination === 'document';

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (isDocument(request)) {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(VERSION).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then(hit => hit || caches.match(BASE + 'app/'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(hit => hit || fetch(request).then(response => {
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(VERSION).then(cache => cache.put(request, copy));
      }
      return response;
    })),
  );
});
