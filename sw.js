// Jam Machine offline helper (service worker).
// Saves the app's files on the phone so it opens with no connection.
// When version.js changes, the phone downloads the new files in the
// background and the page shows "Update ready, tap to reload".

importScripts('./version.js');

const CACHE = 'jam-machine-' + self.JM_VERSION;

// Every file the app needs. Add new files here as screens are built.
const FILES = [
  './',
  './index.html',
  './version.js',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/music.js',
  './js/storage.js',
  './js/sound.js',
  './js/tips.js',
  './js/tips-view.js',
  './js/fretboard-view.js',
  './js/screens/fretboard.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the browser's short-term cache, so we always
  // store the files that are really live on the site right now.
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))
    )
  );
  // Don't take over straight away: wait until the user taps "Update ready".
});

self.addEventListener('activate', (event) => {
  // Remove files saved by older versions.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('jam-machine-') && k !== CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  // Offline first: answer from the saved copy, fall back to the network.
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        return fetch(req).catch(() =>
          // Offline and not saved: for page loads, show the home screen.
          req.mode === 'navigate'
            ? cache.match('./index.html')
            : Response.error()
        );
      })
    )
  );
});
