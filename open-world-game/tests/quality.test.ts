import test from 'node:test';
import assert from 'node:assert/strict';
import { cardLevel, choices, levelFor, lower, QUALITY, nameOf, safeQuality } from '../src/core/quality.ts';

test('a phone never gets the settings of a computer', () => {
  assert.deepEqual(choices(true), ['low', 'medium', 'phone']); assert.deepEqual(choices(false), ['low', 'medium', 'high', 'ultra']);
  for (const q of ['high', 'ultra'] as const) { assert.equal(safeQuality(q, true, false), 'auto'); assert.equal(safeQuality(q, false, false), q); assert.equal(safeQuality(q, false, true), q); }
  for (const q of ['auto', 'low', 'medium', 'phone'] as const) assert.equal(safeQuality(q, true, false), q);
  assert.equal(safeQuality('phone', false, false), 'auto');
});
test('after a crash a phone starts one step lower', () => {
  assert.equal(safeQuality('phone', true, true), 'medium'); assert.equal(safeQuality('medium', true, true), 'low'); assert.equal(safeQuality('low', true, true), 'low');
  assert.equal(lower('phone', 0), 'phone'); assert.equal(lower('phone'), 'medium'); assert.equal(lower('phone', 2), 'low'); assert.equal(lower('low', 2), 'low');
});
test('computers get every level exactly as it is written down', () => { for (const id of choices(false)) assert.equal(levelFor(id, false, false), QUALITY[id]); });
test('phones draw shadows less often and never fewer than one and a half dots a point on a good one', () => { for (const id of choices(true)) { const q = levelFor(id, true, true); assert.equal(nameOf(q), id); assert.ok(q.pixelRatio >= 1.5); if (id !== 'low') assert.ok((q.beat ?? 1) > 1); assert.equal(q.ao, false); } });
test('the best phone level is built like medium, so tables by level need no entry of their own', () => {
  assert.equal(QUALITY.phone.id, 'medium'); assert.equal(nameOf(QUALITY.phone), 'phone'); assert.equal(nameOf(QUALITY.medium), 'medium');
});
test('a small card starts lower than a big one of the same series', () => {
  const at = (n: string) => cardLevel(`ANGLE (NVIDIA, NVIDIA GeForce ${n} Direct3D11 vs_5_0 ps_5_0, D3D11)`);
  assert.deepEqual(['RTX 3050', 'RTX 3050 Laptop GPU', 'RTX 4050 Laptop GPU', 'RTX 2060', 'RTX 3060', 'RTX 3070 Laptop GPU', 'RTX 3070', 'RTX 4090', 'GTX 1650'].map(at), ['medium', 'medium', 'medium', 'high', 'high', 'high', 'ultra', 'ultra', 'medium']);
  assert.equal(cardLevel('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics)'), 'medium'); assert.equal(cardLevel('Apple M2 Max'), 'ultra');
});
