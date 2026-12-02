// Only static files are stored. Never cache API responses or local operating data.
const base = self.registration.scope;
const prefix = 'riski-platform:' + base + ':';
const version = prefix + 'runtime-inventory-1';
self.addEventListener('install', event => event.waitUntil((async () => {
  const load = async path => {
    const response = await fetch(new URL(path, base), {cache:'reload'});
    if (!response.ok) throw Error(path);
    return response.json();
  };
  const [inventory, media] = await Promise.all(['src/platform/public-files.json', 'content/media.json'].map(load));
  const urls = new Set([base]);
  for (const [dir, names] of Object.entries(inventory)) {
    for (const name of names) urls.add(new URL(`${dir}/${name}`, base).href);
  }
  const assets = new URL('assets/', base).href;
  for (const item of Object.values(media)) if (item.path) {
    const url = new URL(item.path, base).href;
    if (!url.startsWith(assets)) throw Error('Nonlocal media');
    urls.add(url);
  }
  if ([...urls].some(url=>!url.startsWith(base))) throw Error('Invalid public path');
  await (await caches.open(version)).addAll([...urls].map(url => new Request(url, {cache:'reload'})));
})()));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k))))));
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const url = new URL(request.url);
  if (url.pathname.includes('/api/')) return;
  event.respondWith(fetch(request).catch(async error => {
    url.search = ''; url.hash = '';
    const cached = await caches.match(url.href, {cacheName:version});
    if (cached) return cached;
    throw error;
  }));
});
