// Service worker : l'app fonctionne hors connexion après la première visite.
const CACHE = 'glab-v2-8';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  'js/app.js', 'js/theory.js', 'js/voicings.js', 'js/harmony.js', 'js/rhythm.js', 'js/audio.js', 'js/svg.js', 'js/exercises.js', 'js/tuner.js', 'js/custom.js', 'js/journal.js', 'js/scales.js', 'js/phrases.js', 'js/groove.js', 'js/backup.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
