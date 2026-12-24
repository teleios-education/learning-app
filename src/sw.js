const prefix = 'number-explorers-';
const cacheName = prefix + 'learning-__BUILD_HASH__';
const narration = /*__NARRATION_ASSETS__*/ [];
const assets = [
  .../*__TRACING_AUDIO__*/ [],
  './nunito-600.ttf', './nunito-800.ttf', './nunito-900.ttf', './Nunito-OFL.txt',
  './', './index.html', './style.css', './app.js',
  './app.webmanifest', './icon-192.png', './icon-512.png', ...narration.filter(path => path.startsWith('./g1-m01-') || path.startsWith('./g1-m02-early-') || path.startsWith('./g1-m03-journey-'))];
const appAssets = new Set(assets.map(path => new URL(path, self.registration.scope).href));
const recordings = new Set(narration.map(path => new URL(path, self.registration.scope).href));
const shell = new URL('./', self.registration.scope).href;
const shellFile = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys
      .filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)))),
    self.clients.claim(),
  ]));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (recordings.has(request.url)) {
    event.respondWith(serveRecording(request));
  } else if (appAssets.has(request.url)) {
    event.respondWith(serveAsset(request));
  } else if (request.mode === 'navigate') {
    const url = new URL(request.url);
    const base = `${url.origin}${url.pathname}`;
    if ((base === shell || base === shellFile) && url.searchParams.has('course')
      && [...url.searchParams.keys()].every(key => key === 'course')) {
      event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(base)) ?? fetch(request)));
    }
  }
});

async function serveAsset(request) {
  const cache = await caches.open(cacheName);
  return (await cache.match(request.url)) ?? fetch(request);
}

async function serveRecording(request) {
  const cache = await caches.open(cacheName);
  let audio = await cache.match(request.url);
  if (!audio) {
    audio = await fetch(request.url);
    if (!audio.ok) return audio;
    await cache.put(request.url, audio.clone()).catch(() => { /* Playback is available without offline storage. */ });
  }
  const range = request.headers.get('Range');
  if (!range) return audio;

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return fetch(request);
  const clip = await audio.arrayBuffer();
  const start = match[1] ? Number(match[1]) : Math.max(0, clip.byteLength - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), clip.byteLength - 1) : clip.byteLength - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${clip.byteLength}` } });
  }
  return new Response(clip.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': 'audio/mp4',
    'Content-Range': `bytes ${start}-${end}/${clip.byteLength}`,
    'Content-Length': String(end - start + 1),
    'Accept-Ranges': 'bytes',
  } });
}
