const CACHE_NAME = 'physika-ver.1.0.2.2'; // サイトを更新したら 'physika-ver.1.0.1' のように変更してください

const urlsToCache = [
  './',
  './index.html',
  './ja/index.html',
  './chapter1.html',
  './ja/chapter1.html',
  './triangle-tree.html',
  './ja/triangle-tree.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
  // ※ CSSファイルや画像、他のchapterファイルがあればここに追加してください
];

// インストール時にファイルをキャッシュ
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// 古いキャッシュの自動削除
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// HTMLはネットワーク優先（古いキャッシュによる英語版誤表示を防止）、その他はキャッシュ優先
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const isHtml = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHtml && req.method === 'GET') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }
  event.respondWith(
    caches.match(req)
      .then((response) => response || fetch(req))
  );
});

// 画面側の「Now Update」ボタンが押された時に即時適用
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
