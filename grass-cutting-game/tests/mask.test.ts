import test from 'node:test';
import assert from 'node:assert/strict';
import { CutMask } from '../src/core/cutmask.ts';
import { AREAS } from '../src/core/layout.ts';

test('mowing removes grass, fills the result, and respects the bag limit', () => {
  const m = new CutMask();
  assert.equal(m.progress('garden'), 0);
  const r = m.cut(4, 6, 4, 2, 0, 0.5, 0.5, 100, 1, 1e9);
  assert.ok(r.total > 20 && r.total < 45, `4 m x 1 m gave ${r.total}`);
  assert.ok(m.heightFrac(4, 4) < 0.12);
  assert.ok(m.heightFrac(6, 4) > 0.25);
  assert.equal(m.cut(4, 6, 4, 2, 0, 0.5, 0.5, 100, 1, 1e9).total, 0);
  assert.ok(m.cut(7, 6, 7, 2, 0, 0.5, 0.5, 100, 1, 5).total <= 5);
});
test('slow blades need time', () => {
  const m = new CutMask();
  const a = m.cut(4, 4, 4, 4, 0, 0.5, 0.5, 1, 0.1, 1e9).total;
  const b = m.cut(4, 4, 4, 4, 0, 0.5, 0.5, 1, 0.1, 1e9).total;
  assert.ok(a > 0 && Math.abs(a - b) < a * 0.4);
});
test('save and load round trip, and regrowth', () => {
  const m = new CutMask();
  for (let x = -11; x < 11; x += 1) m.cut(x, 9, x, -9, 0, 0.6, 0.5, 100, 1, 1e9);
  const p = m.progress('garden'), s = m.serialize();
  assert.ok(p > 0.85, String(p));
  const n = new CutMask();
  assert.ok(n.deserialize(s));
  assert.ok(Math.abs(n.progress('garden') - p) < 0.02);
  assert.ok(s.length < 200000, String(s.length));
  n.regrow('garden', 1);
  for (let i = 0; i < 60; i++) n.tick(0.06);
  assert.ok(n.progress('garden') < 0.001 && !n.isRegrowing('garden'));
  assert.equal(n.deserialize('nonsense!'), false);
  for (const a of AREAS) console.log(a.id, Math.round(m.totalUnits(a.id)), 'units');
});
