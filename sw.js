const CACHE_PREFIX = 'physika-';
const CACHE_NAME = 'physika-ver.1.0.2'; // 更新したら必ず番号を変更

const urlsToCache = [
  './',
  './index.html',
  './ja/index.html',
  './chapter1.html',
  './ja/chapter1.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// インストール時にファイルをキャッシュ（HTTPキャッシュをバイパスして最新を取得）
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(urlsToCache.map((url) => new Request(url, { cache: 'reload' })))
    )
  );
});

// 自分の接頭辞を持つ古いキャッシュのみ削除（他リポジトリのキャッシュは消さない）
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
});

// 自分のキャッシュだけを参照し、なければネットワークから取得
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.open(CACHE_NAME)
      .then((cache) => cache.match(event.request))
      .then((response) => response || fetch(event.request))
  );
});

// 画面側の更新ボタンが押された時に即時適用
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
