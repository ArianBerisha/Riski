// public_site.py embeds the exact public paths and content revision for Pages.
const policy = null; // @staged-policy
const base = self.registration.scope;
const prefix = 'riski-platform:' + base + ':';
const version = prefix + (policy?.revision ?? 'source-inventory-2');
const href = path => new URL(path, base).href;
let allowed = policy ? new Set(policy.paths.map(href)) : new Set();
const index = href('index.html');

// An unstaged development checkout has no embedded policy. Fail closed while
// restoring its installed keys. The staged worker needs no asynchronous startup.
if (!policy) caches.has(version).then(async present => {
  if (!present) return;
  const keys = await (await caches.open(version)).keys();
  if (!allowed.size) allowed = new Set(keys.map(key => key.url));
}).catch(() => {});

async function sourcePaths() {
  const load = async path => {
    const r = await fetch(href(path), {cache:'reload'});
    if (!r.ok) throw Error(path);
    return r.json();
  };
  const [inventory, media] = await Promise.all(['src/platform/public-files.json','content/media.json'].map(load));
  const paths = Object.entries(inventory).flatMap(([dir,names]) => names.map(name => `${dir}/${name}`));
  for (const item of Object.values(media)) if (item.path) {
    if (!href(item.path).startsWith(href('assets/'))) throw Error('Nonlocal media');
    paths.push(item.path);
  }
  return paths;
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const urls = new Set((policy?.paths ?? await sourcePaths()).map(href));
  if (!urls.has(index) || [...urls].some(url => !url.startsWith(base))) throw Error('Invalid public paths');
  await (await caches.open(version)).addAll([...urls].map(url => new Request(url, {cache:'reload'})));
  allowed = urls;
})()));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k))))));
self.addEventListener('fetch', event => {
  const r = event.request;
  if (r.method !== 'GET' || r.headers?.has('range') || r.headers?.has('authorization')) return;
  const url = new URL(r.url);
  url.hash = '';
  const page = r.mode === 'navigate';
  if (url.search && (!page || [...url.searchParams.keys()].some(k =>
    !['lang','classic','project','ref'].includes(k)))) return;
  url.search = '';
  const key = page && url.href === base ? index : url.href;
  if (!allowed.has(key) || (page && !key.endsWith('.html'))) return;
  event.respondWith(fetch(r).catch(async error => {
    const cached = await caches.match(key, {cacheName:version});
    if (!cached) throw error;
    return cached;
  }));
});
