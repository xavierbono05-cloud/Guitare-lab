// Service worker : l'app fonctionne hors connexion après la première visite.
const CACHE = 'glab-v2-11';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  'js/app.js', 'js/theory.js', 'js/voicings.js', 'js/harmony.js', 'js/rhythm.js', 'js/audio.js', 'js/svg.js', 'js/exercises.js', 'js/tuner.js', 'js/custom.js', 'js/journal.js', 'js/scales.js', 'js/phrases.js', 'js/groove.js', 'js/artists.js', 'js/backup.js'];
// Instruments enregistrés : gardés d'une version à l'autre, et jamais bloquants pour l'installation
const SOUNDS = 'glab-sons-2';
const soundFiles = ['silence.mp3', 'index.json', 'folk.mp3', 'basse.mp3', 'etouffe.mp3', 'strat.mp3', 'nylon.mp3', 'humbucker.mp3', 'basse-mediator.mp3'].map(f => 'samples/' + f);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== SOUNDS).map(k => caches.delete(k)))));
  self.clients.claim();
  // le reste des sons arrive en arrière-plan, pour jouer hors connexion avec les quatre guitares
  caches.open(SOUNDS).then(async c => { for (const f of soundFiles) if (!await c.match(f)) await c.add(f).catch(() => {}); });
});
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/\/samples\/(?!silence)/.test(e.request.url)) { // les sons ne changent pas : cache d'abord
    e.respondWith(caches.open(SOUNDS).then(async c => {
      const hit = await c.match(e.request); if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.status !== 200) return r;
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
