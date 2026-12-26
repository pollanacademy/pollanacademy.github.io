import test from 'node:test';
import assert from 'node:assert/strict';
import { Guide, clear, route } from '../src/core/route.ts';
import { FOUNTAIN as F } from '../src/core/town.ts';
import { hence } from '../src/ui/hudmap.ts';

const near = (a: { x: number; z: number }, b: { x: number; z: number }) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l ? Math.min(1, Math.max(0, ((F.x - a.x) * dx + (F.z - a.z) * dz) / l)) : 0; return Math.hypot(a.x + dx * t - F.x, a.z + dz * t - F.z); };
test('the drawn line begins at the player and goes round the fountain', () => {
  let n = 0, low = 99;
  for (let a = 0; a < 24; a++) for (const r of [3.9, 5, 6.5, 9]) for (const to of [{ x: -40, z: -133 }, { x: 40, z: -84 }, { x: 0, z: -72 }, { x: 0, z: -126 }]) {
    const at = { x: F.x + Math.sin(a * Math.PI / 12) * r, z: F.z + Math.cos(a * Math.PI / 12) * r }, l = hence(route(at, to, 'foot'), at.x, at.z); n++;
    assert.ok(Math.hypot(l[0].x - at.x, l[0].z - at.z) < 0.2, `starts ${Math.hypot(l[0].x - at.x, l[0].z - at.z).toFixed(1)} m away`);
    for (let i = 0; i + 1 < l.length; i++) { const d = near(l[i], l[i + 1]); low = Math.min(low, d); assert.ok(d > F.r, `${d.toFixed(2)} m from the middle of the fountain, from ${at.x.toFixed(1)},${at.z.toFixed(1)}`); }
  }
  console.log(`# ${n} ways, nearest ${low.toFixed(2)} m, basin ${F.r}`);
});
test('whoever goes round the other side of the fountain gets a new way', () => {
  const g = new Guide(); g.set({ x: 0, z: -126, by: 'map' }); const p = (a: number) => ({ x: F.x + Math.sin(a) * 4.4, z: F.z + Math.cos(a) * 4.4 });
  for (const turn of [1, -1]) { g.set({ x: 0, z: -126, by: 'map' }); for (let k = 0; k < 40; k++) { const at = p(turn * k * Math.PI / 40); g.tick(0.7, at, 'foot'); const l = hence(g.line!, at.x, at.z); assert.ok(clear(l[0].x, l[0].z, l[1].x, l[1].z), `cuts across at step ${k}`); } }
});
