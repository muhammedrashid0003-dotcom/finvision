// This is a basic service worker file.
// It's required to make the app installable (a PWA).

const CACHE_NAME = 'finvision-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  // We can add more assets to cache here later for offline functionality
];

self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});