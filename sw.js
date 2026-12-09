// Офлайн-кэш: приложение работает в зале без интернета.
const CACHE = 'gym-v2';
const ASSETS = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/app.js', 'js/program.js', 'js/exercises.js', 'js/details.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

// Фото упражнений — для офлайна в зале.
const IDS = 'squat legpress hack goblet bulgarian lunge stepup rdl deadlift dbrdl hipthrust hyper legext legcurl seatcurl calfstand calfseat bench dbbench machpress inclinedb inclinebb dips cablefly pecdeck ohp dbohp machohp lateral cablelateral reverfly facepull pullup latpull latpullnarrow bbrow dbrow cablerow chestrow bbcurl dbcurl hammer preacher pushdown ohext skull cablecrunch hangraise plank'.split(' ');
const IMAGES = IDS.flatMap(id => [`img/ex/${id}-0.jpg`, `img/ex/${id}-1.jpg`]);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS).then(() => c.addAll(IMAGES).catch(() => {})))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Сначала сеть (чтобы получать обновления), при отсутствии сети — кэш.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
