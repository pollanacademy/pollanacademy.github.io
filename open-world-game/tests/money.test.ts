import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, goalText, vnd, vndShort } from '../src/ui/strings.ts';
import { LADDER } from '../src/vehicles/garage.ts';

const plain = (s: string) => s.replaceAll('\u00a0', ' ');
test('money is written in đồng, both languages', () => {
  assert.equal(plain(vnd('vi', 113400)), '56.700.000 ₫'); assert.equal(vnd('en', 113400), '₫56,700,000'); assert.equal(plain(vnd('vi', 0)), '0 ₫'); assert.equal(plain(vnd('vi', 1)), '500 ₫');
  assert.equal(plain(vndShort('vi', 113400)), '56,7 triệu'); assert.equal(vndShort('en', 113400), '₫56.7M'); assert.equal(plain(vndShort('vi', 2240000)), '1,12 tỷ'); assert.equal(vndShort('en', 2240000), '₫1.12B'); assert.equal(plain(vndShort('vi', 50)), '25.000 ₫');
  assert.equal(plain(goalText('vi', 'tips', 80)), '40.000 ₫'); assert.equal(goalText('vi', 'parcel', 80), '80');
});
test('no screen speaks of coins any more', () => {
  for (const [l, s] of Object.entries(STRINGS)) { const all = JSON.stringify(s, (_, v) => (typeof v === 'function' ? String(v) : v)).replaceAll('"coins":', ''); const hit = all.match(/.{0,30}(?<!\p{L})(xu|coins?)(?!\p{L}).{0,20}/iu); assert.equal(hit?.[0], undefined, l); }
});
test('motorbikes cost what they really cost', () => { for (const q of LADDER) if (q.group === 'bike') assert.equal(q.price * 500, Math.round(q.real * 1e6), q.id); });
