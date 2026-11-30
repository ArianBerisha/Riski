import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url));
function pinned(path, id) {
  const bytes = read(path);
  const actual = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  assert.equal(actual, id, `Unexpected Git blob: ${path} (use an LF checkout)`);
  return bytes.toString('utf8');
}
const source = pinned('../../app.js', '0b9f44eb1f9299af1ea2c0ddd711577092c41f58');
const registry = pinned('../../data/registry.json', 'a01bb3904a486fb5598c1415782817e6f45f517f');
const nodes = new Map();
const ctx = vm.createContext({
  localStorage: {}, registry,
  document: { querySelector(selector) {
    if (!nodes.has(selector)) nodes.set(selector, {});
    return nodes.get(selector);
  } },
  // Hold UI bootstrap at fetch; use only the verified registry below.
  fetch(path) {
    assert.equal(path, 'data/registry.json');
    return new Promise(() => {});
  }
});
new vm.Script(source, { filename: 'app.js' }).runInContext(ctx);
const run = code => vm.runInContext(code, ctx);
run('D = JSON.parse(registry)');
const car = (overrides = {}) => ({ mode: 'car', n: 20, road: 'urban', belt: 'unknown', seat: 'front', age: 'mid', esc: false, ...overrides });
const inputs = {
  urban: car(), rural: car({ road: 'rural' }), motorway: car({ road: 'motorway' }),
  belted: car({ belt: 'belted' }), unbelted: car({ belt: 'unbelted' }), rear: car({ seat: 'rear' }),
  newer: car({ age: 'new' }), older: car({ age: 'old' }), esc: car({ esc: true }),
  half: car({ n: 10 }), zero: car({ n: 0 }), tiny: car({ n: 1e-12 }), large: car({ n: 1e15 }),
  bus: { mode: 'bus', n: 20 }, bicycle: { mode: 'bicycle', n: 20 }
};
const days = {
  empty: [], ...Object.fromEntries(Object.keys(inputs).map(k => [k, [k]])),
  mixed: ['urban', 'bicycle'], split: ['half', 'half'],
  forward: ['urban', 'bus', 'rural'], reverse: ['rural', 'bus', 'urban']
};
const endpoints = ['crash', 'minor', 'serious', 'death'];
function row(result) {
  assert.deepEqual(Object.keys(result), endpoints);
  return endpoints.map(k => { assert.ok(Number.isFinite(result[k]), k); return result[k]; });
}
const observations = { pr: {}, calc: {}, total: {} };
for (const h of [-1, 0, 1e-18, 1, 1000]) {
  ctx.h = h;
  observations.pr[h] = run('pr(h)');
}
for (const [k, activity] of Object.entries(inputs)) {
  ctx.activity = activity;
  observations.calc[k] = row(run('calc(activity)'));
}
for (const [k, ids] of Object.entries(days)) {
  ctx.day = ids.map(id => inputs[id]);
  observations.total[k] = row(run('A = day; total()'));
}
if (process.argv[2] === '--observe') {
  console.log(JSON.stringify(observations, null, 2));
} else {
  assert.equal(process.argv.length, 2, 'usage: node reference.mjs [--observe]');
  assert.deepEqual(observations, JSON.parse(read('./observed.json')));
  console.log(`PASS v8.2: 5 pr, ${Object.keys(inputs).length} calc, ${Object.keys(days).length} total; Node ${process.version}, V8 ${process.versions.v8}, ${process.platform}/${process.arch}`);
}
