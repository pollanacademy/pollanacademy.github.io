import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pick, recall, tune, type Shelf, type Try } from '../src/env/tune.ts';

const shelf = (): Shelf & { m: Map<string, string> } => { const m = new Map<string, string>(); return { m, get: k => m.get(k) ?? null, set: (k, v) => void m.set(k, v) }; };
/** A phone on which a picture takes `cost[way]` ms. */
const phone = (cost: number[], o: { breaks?: number; jitter?: number } = {}) => {
  let t = 0, way = 0, k = 0; const used: number[] = [];
  const p: Try = { ways: cost.length, now: () => t, pause: async () => { t += 1; }, use: i => { way = i; used.push(i); }, draw: n => { if (o.breaks === way) throw new Error('lost'); const ms = n * cost[way] * (1 + (o.jitter ?? 0) * (k++ % 2 ? 1 : -1)); t += ms; return ms; } };
  return { p, used, way: () => way, time: () => t };
};

test('the quickest way wins only when it is clearly and always quicker', () => {
  assert.equal(pick([[10, 10, 10], [8, 8.2, 8.1]]), 1);
  assert.equal(pick([[10, 10, 10], [9.7, 9.8, 9.6]]), 0, 'too close to call');
  assert.equal(pick([[10, 10, 10], [7, 11, 7]]), 0, 'not every time');
  assert.equal(pick([[10, 10], [9, 9], [7, 7]]), 2);
  assert.equal(pick([[10], [5]]), 0, 'once is not enough'); assert.equal(pick([[10, 10], [5]]), 0); assert.equal(pick([]), 0);
  assert.equal(pick([[10, 10], [0, 0]]), 0, 'a clock that stands still proves nothing');
});
test('it is found once, kept, and used at the next start without trying again', async () => {
  const s = shelf(), a = phone([12, 8]); assert.equal(await tune(a.p, s, 'x'), 1); assert.equal(a.way(), 1); assert.ok(a.time() < 1500, `${a.time()} ms`);
  const b = phone([12, 8]); assert.equal(await tune(b.p, s, 'x'), 1); assert.equal(b.time(), 0); assert.equal(b.way(), 1);
  assert.equal(recall(s, 'another phone', 2), null); assert.equal(recall(s, 'x', 1), null, 'a way that is no longer there');
  s.set('pollan-way', '{broken'); assert.equal(recall(s, 'x', 2), null);
});
test('a slow phone is not held up, and one that is no different keeps the first way', async () => {
  const slow = phone([130, 60]); assert.equal(await tune(slow.p, shelf(), 'x'), 0); assert.ok(slow.time() < 1900, `${slow.time()} ms`); assert.equal(slow.way(), 0);
  const crawl = phone([700, 300]); assert.equal(await tune(crawl.p, shelf(), 'x'), 0); assert.ok(crawl.time() <= 2100); assert.deepEqual(crawl.used, []);
  for (const j of [0, 0.03]) { const same = phone([9, 9], { jitter: j }); assert.equal(await tune(same.p, shelf(), 'x'), 0); assert.equal(same.way(), 0); }
});
test('a start without time to finish tries again next time, but not for ever', async () => {
  const s = shelf(); for (let i = 0; i < 3; i++) { assert.equal(recall(s, 'x', 2), null); const p = phone([130, 60]); await tune(p.p, s, 'x', 800); assert.ok(p.time() > 0); }
  assert.equal(recall(s, 'x', 2), 0); const p = phone([130, 60]); await tune(p.p, s, 'x', 800); assert.equal(p.time(), 0);
});
test('nothing that goes wrong here stops a start', async () => {
  const s = shelf(), bad = phone([9, 5], { breaks: 1 }); assert.equal(await tune(bad.p, s, 'x'), 0); assert.equal(bad.way(), 0); assert.equal(recall(s, 'x', 2), 0);
  const full = { get: () => null, set: () => { throw new Error('no room'); } }; const p = phone([9, 5]); assert.equal(await tune(p.p, full, 'x'), 0);
});
