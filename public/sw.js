// Service worker: keeps the game files in the browser so it opens fast and works offline after the first visit.
// The version comes in the address (sw.js?v=0.20.0): a new version of the game uses a new cache and the old one is deleted.
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = `spacelab-${VERSION}`;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('spacelab-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Browsers ask for audio in pieces (Range). We keep the whole file and answer with the piece. */
async function rangeResponse(response, rangeHeader) {
  const buffer = await response.arrayBuffer();
  const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
  const start = match[1] ? Number(match[1]) : 0;
  const end = match[2] ? Math.min(Number(match[2]), buffer.byteLength - 1) : buffer.byteLength - 1;
  return new Response(buffer.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${buffer.byteLength}`,
      'Content-Length': String(end - start + 1),
    },
  });
}

async function handle(request) {
  const cache = await caches.open(CACHE);
  const range = request.headers.get('range');
  const key = new Request(request.url); // without the Range header
  // Pages: network first, so a new version of the game shows up at once. The saved page is used when offline.
  if (request.mode === 'navigate') {
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(key, response.clone());
      return response;
    } catch (e) {
      const page = (await cache.match(key)) || (await cache.match(new URL('./', self.location.href).href));
      if (page) return page;
      throw e;
    }
  }
  // Everything else: the saved copy first (fast), and saved the first time it is needed
  let cached = await cache.match(key);
  if (!cached) {
    try {
      const response = await fetch(key);
      if (response.ok) await cache.put(key, response.clone());
      cached = response;
    } catch (e) {
      throw e; // offline and not saved yet
    }
  }
  return range ? rangeResponse(cached.clone(), range) : cached;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(handle(request));
});
