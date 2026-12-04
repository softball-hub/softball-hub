// Lets the site open with no signal. Caches the page and its scripts.
const C = 'hub-shell-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.109.0/dist/umd/supabase.js'];
self.addEventListener('install', e => {
  // Cache each file on its own so one failure cannot stop the rest.
  e.waitUntil(caches.open(C).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin || u.host === 'cdn.jsdelivr.net' || u.host.endsWith('googleapis.com') || u.host.endsWith('gstatic.com')) {
    e.respondWith(fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  }
});
