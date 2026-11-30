export const version = 'mobility-day/2-preview.1';
export const keys = ['crash', 'minor', 'serious', 'death'];
export const digest = '548c537857ee52aceb1870bf910215a6cc6e6c335492de651860fb94a3281edc';
export async function catalog(bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== digest) throw Error('catalog');
  return JSON.parse(new TextDecoder().decode(bytes));
}
const pr = h => -Math.expm1(-Math.max(0, h));
const failure = reason => ({reason});
function evaluate(a, d) {
  const mode = d.modes.find(m => m.id === a.mode);
  if (!mode || !Number.isFinite(a.n) || a.n < 0) throw RangeError('input');
  if (mode.id === 'car') {
    const c = d.car;
    for (const k of ['road','belt','seat','age']) if (!Object.hasOwn(c[k], a[k])) throw RangeError(k);
    if (typeof a.esc !== 'boolean') throw RangeError('esc');
    const [rate, severity] = c.road[a.road];
    const h = a.n * rate / 1e6 * (a.esc ? c.esc : 1);
    const belt = a.belt === 'belted' ? .5 : 1;
    return [h, h*c.minor*belt, h*c.serious*belt,
      h*severity/1000*c.belt[a.belt]*c.seat[a.seat]*c.age[a.age]].map(x => ({value:pr(x)}));
  }
  const missing = () => failure('noEndpoint');
  const death = mode.id === 'motorcycle' ? failure('unitConflict')
    : mode.rate === null || mode.evidence_status !== 'research' ? failure('noRate')
    : {value:pr(a.n*mode.rate)};
  return [missing(),missing(),missing(),death];
}
export function assess(activities, d) {
  const base = {model:version, catalog:d.release, catalogSha256:digest, evidence:'research'};
  if (!activities.length) return {...base,state:'empty'};
  const seen = new Set();
  const rows = [];
  for (const a of activities) {
    if (!a || typeof a.id !== 'string' || !a.id || seen.has(a.id)) return {...base,state:'invalid'};
    seen.add(a.id);
    try { rows.push(evaluate(a,d)); }
    catch (e) { if (e instanceof RangeError) return {...base,state:'invalid'}; throw e; }
  }
  return {...base,state:'assessed', endpoints:Object.fromEntries(keys.map((k,i) => {
    const covered = [], excluded = [];
    for (const [j,row] of rows.entries()) {
      const item = {id:activities[j].id, ...row[i]};
      (Object.hasOwn(item,'value') ? covered : excluded).push(item);
    }
    // Keep v8.2 parity except when cancellation turns a positive contribution into zero.
    let value = 1-covered.reduce((p,x) => p*(1-x.value),1);
    if (value === 0 && covered.some(x => x.value > 0))
      value = -Math.expm1(covered.reduce((sum,x) => sum + Math.log1p(-x.value),0));
    return [k, {covered, excluded, ...(excluded.length === 0 ? {status:'estimated',totalValue:value}
      : covered.length ? {status:'partial',coveredValue:value} : {status:'notEstimable'})}];
  }))};
}
