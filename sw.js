// Membuat Jurnalku tetap bisa dibuka tanpa internet.
// Halaman selalu dicoba dari internet dulu, jadi versi baru langsung terpakai.
const CACHE = 'jurnalku-v8';
const FILES = ['./', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
// Stiker bawaan disimpan juga supaya bisa dipakai tanpa internet.
const STIKER = ['stiker/bunga.js', 'stiker/buket.js', 'stiker/kupu.js', 'stiker/kucing.js', 'stiker/ultah.js', 'stiker/kopi.js', 'stiker/klip.js', 'stiker/catatan.js', 'stiker/pojok.js', 'stiker/washi.js', 'stiker/vintage.js', 'stiker/fashion.js', 'stiker/pohon.js', 'stiker/jamur.js', 'stiker/dongeng.js', 'stiker/lukisan.js', 'stiker/kartu.js', 'stiker/kuno.js', 'stiker/segel.js'];
// Font pilihan, supaya sama di laptop dan HP.
const FONT = ['font/milky.js', 'font/magic.js', 'font/flos.js', 'font/jandasolid.js', 'font/jandabubble.js', 'font/superdream.js', 'font/superfunky.js', 'font/heycomic.js', 'font/bakso.js', 'font/klasikap.js', 'font/scripto.js', 'font/pagisenja.js', 'font/philan.js', 'font/kaewpet.js', 'font/jmh.js', 'font/sanrello.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => Promise.allSettled([...STIKER, ...FONT].map(f => c.add(f))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('jurnalku-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req, { signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
        if (res.ok) e.waitUntil(cache.put('./', res.clone()));
        return res;
      } catch {
        return (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Font, ikon, dan alat login jarang berubah: pakai simpanan dulu. Isi jurnal online tidak pernah disimpan di sini.
  if (url.origin === location.origin || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'))) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE), hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') e.waitUntil(cache.put(req, res.clone()));
      return res;
    })());
  }
});
