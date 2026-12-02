// Routing addresses are never stored. Only the UI language is retained.
export function language(query, storage) {
  const requested = new URLSearchParams(query).get('lang');
  if (requested === 'en' || requested === 'de') {
    try { storage?.setItem('riski.platform.lang', requested); } catch {}
    return requested;
  }
  try {
    const current = storage?.getItem('riski.platform.lang');
    if (current === 'de' || current === 'en') return current;
  } catch {}
  try {
    if (globalThis.location?.pathname.endsWith('/mobility.html')) {
      const old = globalThis.localStorage?.getItem('r8l');
      if (old === 'en' || old === 'de') return old;
    }
  } catch {}
  return 'de';
}

export function localized(path, base, lang) {
  const url = new URL(path, base);
  if (url.origin !== new URL(base).origin) {
    if (url.protocol !== 'https:') throw Error('Unsafe external link');
    return url.href;
  }
  url.searchParams.set('lang', lang);
  return url.href;
}
