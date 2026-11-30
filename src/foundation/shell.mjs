const routes = new Map([['mobility', () => import('../mobility/day.mjs')]]);
const root = document.querySelector('main');
let dispose, revision = 0;
async function route() {
  const token = ++revision;
  dispose?.();
  root.replaceChildren();
  const lang = document.documentElement.lang;
  const t = (de,en) => lang === 'de' ? de : en;
  const id = location.hash.slice(1) || 'mobility';
  document.querySelector('#legacy').textContent = t('Klassische App · Profile und Kalender','Classic app · profiles and calendar');
  document.querySelector('#lang').textContent = t('English','Deutsch');
  try {
    if (!routes.has(id)) { location.replace('#mobility'); return; }
    const mod = await routes.get(id)();
    if (revision !== token) return;
    const abort = new AbortController();
    dispose = () => abort.abort();
    await mod.mount(root,{t,lang,signal:abort.signal});
  } catch {
    if (revision === token) root.textContent = t('Laden fehlgeschlagen. Keine Bewertung. Gespeicherte Daten wurden nicht ersetzt.','Load failed. No assessment. Stored data was not replaced.');
  }
}
document.querySelector('#lang').onclick = () => {
  document.documentElement.lang = document.documentElement.lang === 'de' ? 'en' : 'de';
  route();
};
window.addEventListener('hashchange', route);
route();
