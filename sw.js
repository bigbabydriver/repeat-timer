// 오프라인용 서비스워커: 앱 파일을 캐시하고, 온라인이면 최신본으로 갱신
const CACHE = 'repeat-timer-v16';
const FILES = ['./', './index.html', './manifest.webmanifest', './banbok-180.png', './banbok-192.png', './banbok-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 네트워크 우선, 실패하면 캐시 (오프라인)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // 같은 사이트 파일은 기기 캐시를 거치지 않고 서버에 새 버전이 있는지 확인
    fetch(e.request, new URL(e.request.url).origin === location.origin ? { cache: 'no-cache' } : {})
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
