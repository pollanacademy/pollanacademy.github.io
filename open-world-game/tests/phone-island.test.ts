import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { newState } from '../src/core/economy.ts';
import { spotsOf } from '../src/core/link.ts';
import { Guide, lengthOf, route } from '../src/core/route.ts';
import { TRAVEL } from '../src/core/town.ts';
import { floorAt } from '../src/core/ground.ts';
import { SEA_Y } from '../src/core/town.ts';
import { PLACES, READY, ROADS, along } from '../src/island/plan.ts';

const from = TRAVEL.town, spots = () => spotsOf(newState());
test('with the island on, what stands is on the map and nothing else, with the names everybody asks for', () => {
  ISLAND.on = false; const few = spots().length; ISLAND.on = true; const l = spots(), isle = l.filter(p => p.id.startsWith('isle:'));
  assert.deepEqual(isle.map(p => p.id.slice(5)).sort(), PLACES.filter(p => READY.has(p.id) || ['city', 'beach', 'market'].includes(p.id)).map(p => p.id).sort()); for (const p of isle) assert.equal(!!p.soon, !READY.has(p.id.slice(5)) && p.id !== 'isle:market', 'what is not built is a name at most'); for (const p of isle) if (p.soon) assert.ok(p.bare, 'and no way leads there'); assert.equal(l.length, few + isle.length + 2); assert.equal(new Set(l.map(p => p.id)).size, l.length);
  for (const id of ['city', 'beach']) READY.add(id); const names = spots().map(p => p.name?.[0]); for (const n of ['Núi Cánh Cụt', 'Thành phố Pollan', 'Đồng bằng Sông Nắng', 'Bãi Cánh Cụt', 'Thị trấn Pollan', 'Trường Pollan', 'Công an phường Pollan', 'Bãi giữ xe']) assert.ok(names.includes(n), n);
  assert.ok(spots().filter(p => p.main).length >= 6);
});
test('the way to every place ends on dry ground, and never leads over deep water on foot', () => {
  for (const id of ['city', 'beach', 'oldQuarter', 'fishing']) READY.add(id); /* these say so themselves once they stand */ const sea: string[] = [];
  for (const p of spots()) {
    if (p.bare) { sea.push(p.id); continue; } if (!p.id.startsWith('isle:') && p.id !== 'police' && p.id !== 'yard') continue;
    const w = route(from, p, 'drive'), e = w[w.length - 1], f = w.findIndex(q => q.foot), last = f < 0 ? [] : w.slice(Math.max(0, f - 1)); assert.ok(w.length > 1 && Math.hypot(e.x - p.x, e.z - p.z) < 1, p.id); assert.ok(floorAt(p.x, p.z) > SEA_Y, `${p.id} lies at ${floorAt(p.x, p.z).toFixed(1)}`);
    for (let i = 0; i + 1 < last.length; i++) for (let k = 0; k <= 10; k++) { const y = floorAt(last[i].x + ((last[i + 1].x - last[i].x) * k) / 10, last[i].z + ((last[i + 1].z - last[i].z) * k) / 10); assert.ok(y > SEA_Y - 0.6, `${p.id}: ${y.toFixed(1)} on the last walk`); }
  }
  assert.deepEqual(sea, ['isle:egg']);
});
test('to Penguin Mountain the line climbs to the summit', () => { const p = spots().find(q => q.id === 'isle:mountain')!, w = route(from, p, 'drive'); assert.ok(floorAt(p.x, p.z) > 140, `${floorAt(p.x, p.z)}`); assert.ok(lengthOf(w) > 2000 && w.filter(q => q.foot).length < 4); });
test('whoever takes another road at speed has a new line within a second', () => {
  const g = new Guide(), slow: string[] = []; let n = 0;
  for (const r of ROADS) for (const j of r.joins) { // along the other road at 16 m/s and off onto this one, while the line goes on straight
    const o = ROADS[j.to]; for (const way of [1, -1]) {
      const s0 = j.s - way * 60, s1 = j.s + way * 200; if (Math.min(s0, s1) < 5 || Math.max(s0, s1) > o.length - 5 || r.length < 120) continue; const a = along(o, s0), b = along(o, s1); g.set({ x: b.x, z: b.z, by: 'map' }); g.tick(0.05, a, 'drive'); const line = g.line; n++; let off = 0, left = 0, back = false;
      for (let d = 0; d < 160 && !back; d += 0.8) { const at = d < 60 ? along(o, s0 + way * d) : along(r, j.end ? r.length - (d - 60) : d - 60); g.tick(0.05, at, 'drive'); let near = 1e9; for (let i = 0; i + 1 < line!.length; i++) { const p = line![i], q = line![i + 1], dx = q.x - p.x, dz = q.z - p.z, u = Math.min(1, Math.max(0, ((at.x - p.x) * dx + (at.z - p.z) * dz) / (dx * dx + dz * dz || 1))); near = Math.min(near, Math.hypot(p.x + dx * u - at.x, p.z + dz * u - at.z)); } if (g.line !== line) back = true; else if (near > 7.5) { off += 0.05; left = Math.max(left, off); } }
      if (left > 1 || !back) slow.push(`${o.id} > ${r.id}: ${back ? left.toFixed(2) + ' s' : 'never'}`);
    }
  }
  assert.ok(n > 10, `${n} turns`); assert.deepEqual(slow, []);
});
