// Run with: node --test tests/billing.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

function load(file, env = {}) {
  const js = ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/${file}`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
  const mod = { exports: {} };
  const need = (name) => (name === 'stripe' ? class {} : name === '@/lib/site' ? load('site.ts', { NEXT_PUBLIC_STUDIO: '1' }) : { callRpc() {} });
  new Function('module', 'exports', 'require', 'process', js)(mod, mod.exports, need, { env });
  return mod.exports;
}
const B = load('billing.ts');
const DAY = 86400;
const sub = (o = {}) => ({ id: 's1', status: 'active', created: 1, cancel_at: null, cancel_at_period_end: false, items: { data: [{ current_period_start: 1000, current_period_end: 1000 + 30 * DAY }] }, ...o });

test('access follows the subscription', () => {
  assert.equal(B.planState([]).until, null);
  assert.equal(B.planState([sub()]).until, 1000 + 31 * DAY, 'one spare day at renewal');
  assert.equal(B.planState([sub({ status: 'past_due' })]).until, 1000 + 7 * DAY, 'a week of grace');
  for (const status of ['canceled', 'unpaid', 'incomplete', 'incomplete_expired', 'paused']) assert.equal(B.planState([sub({ status })]).until, null, status);
  assert.equal(B.planState([sub({ id: 'old', status: 'canceled', created: 9 }), sub({ id: 'live' })]).id, 'live', 'a live plan beats a newer cancelled one');
});

test('checkout needs the price shown on the site', () => {
  const { studioPlan } = load('site.ts');
  const p = { active: true, currency: 'usd', unit_amount: studioPlan.price * 100, recurring: { interval: 'month', interval_count: 1 } };
  assert.ok(B.priceMatches(p));
  for (const bad of [{ active: false }, { currency: 'eur' }, { unit_amount: 100 }, { recurring: null }, { recurring: { interval: 'year', interval_count: 1 } }]) assert.ok(!B.priceMatches({ ...p, ...bad }));
});

test('every page that was in the menu is still in the menu, with Studio on or off', () => {
  for (const flag of ['1', '']) {
    const links = load('site.ts', { NEXT_PUBLIC_STUDIO: flag }).nav.flatMap((n) => n.items || [n]).map((i) => i.href);
    for (const href of ['/paths', '/dashboard', '/courses', '/news', '/videos', '/library', '/resources', '/workshops', '/blog', '/enterprise', '/pricing', '/events']) assert.ok(links.includes(href), href);
    assert.equal(links.includes('/studio'), flag === '1');
  }
});
