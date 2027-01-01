const CACHE_NAME = 'physika-ver.1.0.1.1'; // サイトを更新したら 'physika-ver.1.0.1' のように変更してください

const urlsToCache = [
  './',
  './index.html',
  './ja/index.html',
  './chapter1.html',
  './ja/chapter1.html',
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
    })
  );
});

// キャッシュがあればキャッシュから、なければネットワークから取得
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});

// 画面側の「Now Update」ボタンが押された時に即時適用
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
