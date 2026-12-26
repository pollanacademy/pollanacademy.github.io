import test from 'node:test';
import assert from 'node:assert/strict';
import { Pacer } from '../src/core/pace.ts';

/** A phone that needs `work(scale)` seconds for a picture, on a screen that shows one every `beat`. */
function run(p: Pacer, seconds: number, work: (scale: number) => number, beat = 1 / 60) {
  let changes = 0; for (let t = 0; t < seconds;) { const w = p.resting ? 0 : work(p.scale), dt = Math.max(1, Math.ceil(w / beat - 0.05)) * beat; t += dt; if (p.frame(dt)) changes++; } return changes;
}
test('a phone that keeps up is left alone', () => { const p = new Pacer(); assert.equal(run(p, 60, () => 0.012), 0); assert.equal(p.scale, 1); });
test('too many pixels: it steps down until it is smooth, and not up and down all the time', () => {
  const p = new Pacer(), work = (s: number) => 0.004 + 0.0165 * s * s; run(p, 20, work); assert.ok(p.scale < 0.95 && p.scale >= 0.75, String(p.scale)); assert.ok(work(p.scale) <= 1 / 60 + 1e-3);
  assert.ok(run(p, 240, work) <= 8);
});
test('it comes back up when there is room again', () => { const p = new Pacer(); run(p, 20, s => 0.03 * s); assert.ok(p.scale < 1); run(p, 200, () => 0.008); assert.equal(p.scale, 1); });
test('a battery being saved shows 30 a second and costs no sharpness', () => {
  const p = new Pacer(); run(p, 40, () => 0.01, 1 / 30); assert.equal(p.scale, 1); assert.ok(Math.abs(p.beat - 1 / 30) < 1e-9); run(p, 20, () => 0.01); assert.ok(p.beat < 0.02); assert.equal(p.scale, 1);
});
test('a phone that is truly slow is told apart from it', () => { const p = new Pacer(); run(p, 30, s => 0.031 * s); assert.ok(p.beat < 0.02); assert.ok(p.scale < 1); });
test('never below its floor, and it says so', () => { const p = new Pacer(0.75); run(p, 40, () => 0.05); assert.equal(p.scale, 0.75); assert.ok(p.stuck > 10); });
test('a long wait is not a slow phone', () => { const p = new Pacer(); for (let i = 0; i < 400; i++) assert.equal(p.frame(i % 20 ? 1 / 60 : 0.6), false); assert.equal(p.scale, 1); });
test('the next visit starts where the last one ended, on the same level only', () => {
  const p = new Pacer(0.75); run(p, 30, s => 0.02 * s * s); const s = p.scale; assert.ok(s < 1); const n = new Pacer(0.75), note = p.note('phone'); assert.ok(Math.abs(n.from(note, 'phone') - s) < 1e-3);
  for (const bad of [null, '', '0|phone|0.8', '1|medium|0.8', '1|phone|x', '1|phone|0', '1|phone|-2']) assert.equal(new Pacer(0.75).from(bad, 'phone'), 1); assert.equal(new Pacer(0.75).from('1|phone|0.1', 'phone'), 0.75); assert.equal(new Pacer(0.75).from('1|phone|9', 'phone'), 1);
});

test('a fast screen gets an even share of pictures, a slow one all of them', async () => {
  const { Beats } = await import('../src/core/pace.ts');
  for (const [hz, want] of [[30, 30], [59.94, 59.94], [75, 75], [100, 100], [120, 60], [144, 72], [165, 82.5], [240, 60], [360, 60]] as const) {
    const b = new Beats(); let now = 1000, n = 0; const at: number[] = []; for (let i = 0; i < hz * 6; i++) { now += 1000 / hz + (i % 3 - 1) * 0.2; if (b.due(now) && i > hz * 3) { n++; at.push(now); } }
    assert.ok(Math.abs(n / 3 - want) < 1.5, `${hz}: ${n / 3}`); const gaps = at.slice(1).map((t, i) => t - at[i]); assert.ok(Math.max(...gaps) - Math.min(...gaps) < 1, `${hz} evenly`);
  }
});
