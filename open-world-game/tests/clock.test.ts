import assert from 'node:assert/strict';
import { test } from 'node:test';
import { air, setAir, setPlain, SUN_DIR, uAir, uNight } from '../src/env/air.ts';
import { Clock, clockText, DARK, DAWN, DAY, DUSK, heldHour, hourAt, LIGHT, MORNING, readHour, secondsAt, sharedSeconds } from '../src/core/clock.ts';
import { newState, parseSave } from '../src/core/economy.ts';

test('a day takes 48 minutes, 34 of them light', () => {
  assert.equal(DAY, 48 * 60); assert.equal(LIGHT, 34 * 60); assert.equal(DARK, 14 * 60);
  let light = 0; for (let t = 0; t < DAY; t++) { const h = hourAt(t); assert.ok(h >= 0 && h < 24); if (h >= DAWN && h < DUSK) light++; } assert.equal(light, LIGHT);
  const c = new Clock(12); for (let i = 0; i < DAY; i++) c.step(1); assert.ok(Math.abs(c.hour - 12) < 1e-6);
});
test('hours and seconds go both ways, and the clock never jumps', () => {
  for (let h = 0; h < 24; h += 0.25) assert.ok(Math.abs(hourAt(secondsAt(h)) - h) < 1e-9, String(h));
  for (let t = 0; t < DAY; t += 0.5) { const d = (hourAt(t + 0.5) - hourAt(t) + 24) % 24; assert.ok(d > 0 && d < 0.01, `${t}: ${d}`); }
});
test('friends see the same time, whatever theirs was', () => {
  const now = 1.7e12, a = new Clock(3), b = new Clock(17); let last = a.hour; for (let i = 0; i < 60 * 13; i++) { a.step(1 / 60, now + i * 16.7); b.step(1 / 60, now + i * 16.7); const d = Math.abs(a.hour - last); assert.ok(Math.min(d, 24 - d) < 0.1); last = a.hour; }
  assert.ok(Math.abs(a.hour - b.hour) < 1e-6); assert.ok(Math.abs(a.hour - hourAt(sharedSeconds(now + (60 * 13 - 1) * 16.7))) < 1e-6);
});
test('text, address and held time', () => {
  assert.equal(clockText(18.7), '18:40'); assert.equal(clockText(0), '0:00'); assert.equal(clockText(23.999), '23:50'); assert.equal(clockText(24), '0:00');
  assert.equal(heldHour('?a&hour=19'), 19); assert.equal(heldHour('?hour='), null); assert.equal(heldHour('?hour=x'), null); assert.equal(heldHour(''), null); assert.equal(heldHour('?hour=0'), 0);
  const c = new Clock(8, 19); c.step(500); assert.equal(c.hour, 19); assert.ok(c.dark); assert.ok(!new Clock().dark);
});
test('saves: an old one still loads, the hour is kept, nonsense is not', () => {
  const old = { v: 1, s: newState(), mask: '', pos: [0, -62, 0] }, load = (more: object) => parseSave(JSON.stringify({ ...old, ...more }));
  const d = load({}); assert.ok(d); assert.equal(d.hour, undefined); assert.equal(d.hour ?? MORNING, MORNING); assert.equal(load({ hour: 21.5 })!.hour, 21.5);
  for (const hour of [-1, 99, 'x', null, {}]) { const q = load({ hour }); assert.ok(q); assert.equal(q.hour, undefined); } assert.equal(readHour(NaN), null);
});
test('light: smooth all day, never black, lamps only after dark, the shadow never jumps while it can be seen', () => {
  const was = new Float32Array(36), dir = SUN_DIR.clone(); setAir(23.999); was.set(uAir.value); dir.copy(air.dir); let open = air.open, power = air.power;
  for (let i = 0; i < 24 * 200; i++) {
    const h = i / 200; setAir(h); const a = uAir.value;
    for (let j = 3; j < 30; j++) assert.ok(Number.isFinite(a[j]) && Math.abs(a[j] - was[j]) < 0.02, `${h}: ${j}`);
    assert.ok(Math.abs(air.open - open) < 0.01); assert.ok(Math.abs(air.power - power) < 0.12, `${h}: ${power} ${air.power}`); assert.ok(a[21] > 0.1 && a[23] > 0.25); assert.ok(air.dir.y > 0.14 && Math.abs(air.dir.length() - 1) < 1e-6);
    if (air.dir.angleTo(dir) > 0.01) assert.ok(air.power < 0.05, `the light turned at ${h}`);
    if (h > 7 && h < 17) assert.equal(uNight.value, 0); if (h > 19 || h < 5) assert.equal(uNight.value, 1);
    was.set(a); open = air.open; power = air.power; dir.copy(air.dir);
  }
  setAir(15.6); const day = Float32Array.from(uAir.value); setPlain(); for (let j = 3; j < 30; j++) assert.ok(Math.abs(day[j] - uAir.value[j]) < 1e-5); assert.ok(air.dir.angleTo(SUN_DIR) < 0.12);
});
