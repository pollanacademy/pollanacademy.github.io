import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision, type Collider } from '../src/core/collide.ts';
import { townColliders } from '../src/core/town.ts';
import { floorAt } from '../src/core/ground.ts';
import { CROSSINGS, LANES, Paths, onRoad } from '../src/life/paths.ts';
import { Crowd, SLIM, type Watcher } from '../src/life/crowd.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

const DT = 1 / 30, CARS: VehicleId[] = ['vario160', 'huracan', 'vario160', 'vario160', 'vario160'], col = () => new Collision(townColliders()), away = (): Watcher => ({ x: 1e4, z: 1e4, y: 0, vx: 0, vz: 0 });
const make = (n: number, cars: number, seed = 11, c = col()) => { const w = new Crowd(c, n, CARS, seed); w.populate(n, cars); return w; };
const inside = (c: Collision, x: number, z: number, r: number) => { const p = { x, z }; c.resolve(p, r); return Math.hypot(p.x - x, p.z - z); };
/** Deepest a person stands in the body of any vehicle. */
const struck = (w: Crowd, x: number, z: number, r: number) => { let d = 0, m = -1; for (let i = 0; i < w.moving; i++) for (let k = 0; k < 4; k++) { const c = w.solids[w.people.length + i * 4 + k]; const o = c.r + r - Math.hypot(c.x - x, c.z - z); if (o > d) { d = o; m = i; } } return { d, v: m < 0 ? 0 : w.traffic[m].v }; };

test('paths: clear of everything solid, no steps too high, roads only at crossings, every stop within reach', () => {
  const c = col(), P = new Paths(c), kinds: Record<string, number> = {}; for (const s of P.stops) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1; console.log(P.n, 'way points', kinds);
  let links = 0; for (let i = 0; i < P.total; i++) for (const e of P.links[i]) {
    links++; const n = Math.ceil(e.len / 0.1); let y = NaN; for (let k = 0; k <= n; k++) { const x = P.x[i] + ((P.x[e.to] - P.x[i]) * k) / n, z = P.z[i] + ((P.z[e.to] - P.z[i]) * k) / n, h = floorAt(x, z); assert.equal(inside(c, x, z, 0.3), 0, `${x} ${z}`); assert.ok(!(Math.abs(h - y) > 0.3), `step at ${x} ${z}`); y = h; if (e.cross < 0) assert.ok(onRoad(x, z) < 0, `on the road at ${x} ${z}`); }
    if (e.cross >= 0) { const q = CROSSINGS[e.cross]; assert.ok(Math.abs(q.alongZ ? P.x[i] - q.x : P.z[i] - q.z) < 2); }
  }
  assert.ok(links > 1000); for (let s = 0; s < P.stops.length; s++) for (let i = 0; i < P.total; i++) assert.ok(P.dist(i, s) < 400, `${i} to ${s}`);
  for (const k of ['bench', 'stall', 'keeper', 'window', 'view', 'talk']) assert.ok(kinds[k] > 5, k);
  for (let s = 0; s < P.stops.length; s += 7) for (let i = 0; i < P.n; i += 11) { let v = i, n = 0; while (v !== P.n + s) { v = P.step(v, s); assert.ok(v >= 0 && ++n < 200); } }
});
test('lanes: closed, keep right, wide enough for a car, and found again from any point', () => {
  const c = col(), a = { x: 0, z: 0, yaw: 0 }, b = { x: 0, z: 0, yaw: 0 }, o = { s: 0, left: 0 };
  LANES.forEach((l, k) => { for (let s = 0; s < l.length; s += 0.2) {
    l.at(s, 0, a); l.at(s + 0.01, 0, b); assert.ok(Math.hypot(b.x - a.x + Math.sin(a.yaw) * 0.01, b.z - a.z + Math.cos(a.yaw) * 0.01) < 1e-4); assert.ok(onRoad(a.x, a.z) > (k ? 0.36 : 1), `${a.x} ${a.z}`); assert.equal(inside(c, a.x, a.z, k ? 0.4 : 1.05), 0);
    l.at(s, 1, b); const other = LANES[1 - k]; other.find(b.x, b.z, o); const near = o.left; other.find(a.x, a.z, o); assert.ok(near < o.left, 'the other lane is on the left'); l.find(b.x, b.z, o); assert.ok(Math.abs(o.left - 1) < 1e-6 && Math.min(Math.abs(o.s - s), l.length - Math.abs(o.s - s)) < 1e-6);
    const d = l.bend(s); assert.ok(d >= 0 && d < 130); if (d > 0.1) { l.at(s + d - 0.05, 0, b); assert.ok(Math.abs(Math.sin(b.yaw - a.yaw)) < 1e-9); l.at(s + d + 0.3, 0, b); assert.ok(Math.abs(Math.sin(b.yaw - a.yaw)) > 1e-3); }
  } });
});

test('ten minutes in town: nobody stuck, nobody in anybody, nobody in a wall, nobody run over', () => {
  for (const [n, cars, seed] of [[40, 5, 11], [26, 5, 3]] as const) {
    const c = col(), w = make(n, cars, seed, c), seen = w.people.map(() => new Set<number>()), busy = w.people.map(() => 0), far = w.people.map(p => ({ x: p.x, z: p.z, t: 0, max: 0 })), driven = w.traffic.map(() => 0), idle = w.traffic.map(() => 0); let close = 9, wall = 0, hit = 0, cross = 0, wait = 0, gap = 9; const modes: Record<string, number> = {}, kinds: Record<string, number> = {}, pl = away();
    for (let t = 0; t < 600; t += DT) {
      w.update(DT, pl);
      w.people.forEach((p, i) => {
        modes[p.mode] = (modes[p.mode] ?? 0) + 1; if (p.mode === 'stay' || p.mode === 'sit') { busy[i]++; if (!seen[i].has(p.stop)) { seen[i].add(p.stop); const k = w.paths.stops[p.stop].kind; kinds[k] = (kinds[k] ?? 0) + 1; } }
        if (!(p.mode === 'sit' && p.seat > 0)) wall = Math.max(wall, inside(c, p.x, p.z, p.r)); assert.ok(p.cross >= 0 || onRoad(p.x, p.z) < 0, `walks on the road at ${p.x} ${p.z}`); if (p.cross >= 0) cross++; assert.ok(Number.isFinite(p.x + p.z + p.y + p.yaw + p.look)); assert.ok(Math.abs(p.y - floorAt(p.x, p.z)) < 0.35);
        const s = struck(w, p.x, p.z, p.r); hit = Math.max(hit, s.d);
        const f = far[i]; if (p.mode !== 'walk' || Math.hypot(p.x - f.x, p.z - f.z) > 1) { f.x = p.x; f.z = p.z; f.t = 0; } else f.t += DT; if (f.t > f.max) f.max = f.t; if (p.mode === 'wait') wait = Math.max(wait, p.t);
        for (let j = 0; j < i; j++) { const q = w.people[j]; close = Math.min(close, Math.hypot(p.x - q.x, p.z - q.z)); }
      });
      for (let i = 0; i < w.moving; i++) { driven[i] += w.traffic[i].rolled; idle[i] = w.traffic[i].v < 0.1 ? idle[i] + DT : 0; assert.ok(idle[i] < 30, `traffic ${i} stands still`); const a = w.people.length + i * 4; for (let k = 0; k < 4; k++) for (let j = a + 4; j < w.solids.length; j++) { const p = w.solids[a + k], q = w.solids[j]; if (p.x < 1e4 && q.x < 1e4) gap = Math.min(gap, Math.hypot(p.x - q.x, p.z - q.z) - p.r - q.r); } }
    }
    console.log(n, 'people:', { closest: +close.toFixed(2), wall: +wall.toFixed(3), slowest: +Math.max(...far.map(f => f.max)).toFixed(1), kerb: +wait.toFixed(1), vehicles: +gap.toFixed(2), km: +(driven.reduce((a, b) => a + b, 0) / 1000).toFixed(1), stops: seen.map(s => s.size).join(' ') }, modes, kinds);
    assert.ok(close > SLIM * 1.8, `${close}`); assert.ok(wall < 0.03, `${wall}`); assert.equal(hit, 0); assert.ok(cross > 100); assert.ok(gap > 0.25); assert.ok(wait < 30);
    for (const f of far) assert.ok(f.max < 14, `no headway for ${f.max.toFixed(1)} s`); for (const s of seen) assert.ok(s.size >= 4); for (let i = 0; i < w.moving; i++) assert.ok(driven[i] > 2000);
  }
});

test('the player: people give way, traffic stops, and the player is never moved', () => {
  const c = col(), w = make(26, 5, 5, c), P = w.paths, pl: Watcher = { x: P.x[0], z: P.z[0], y: 0, vx: 0, vz: 0 }; let node = 0, stop = 3, deep = 0, worst = 0, looks = 0, k = 1;
  // walks from stop to stop all over town and steps onto crossings without looking
  for (let t = 0; t < 600; t += DT) {
    let to = P.step(node, stop); if (to < 0 || to === P.n + stop) { stop = (k = (k * 48271) % 2147483647) % P.stops.length; to = P.step(node, stop); if (to >= P.n) continue; }
    const dx = P.x[to] - pl.x, dz = P.z[to] - pl.z, d = Math.hypot(dx, dz); if (d < 0.2) { node = to; continue; } let v = 3.6; const s = struck(w, pl.x + (dx / d) * 0.5, pl.z + (dz / d) * 0.5, 0.32); if (s.d > 0) v = 0; pl.vx = (dx / d) * v; pl.vz = (dz / d) * v; pl.x += pl.vx * DT; pl.z += pl.vz * DT; pl.y = floorAt(pl.x, pl.z); const was = { ...pl }; w.update(DT, pl); assert.deepEqual({ ...pl }, was);
    const h = struck(w, pl.x, pl.z, 0.3); if (h.d > 0) worst = Math.max(worst, h.v); for (const p of w.people) { if (!(p.mode === 'sit' && p.seat > 0)) deep = Math.max(deep, p.r + 0.33 - Math.hypot(p.x - pl.x, p.z - pl.z)); assert.equal(struck(w, p.x, p.z, p.r).d, 0); const a = Math.atan2(p.x - pl.x, p.z - pl.z), g = Math.hypot(p.x - pl.x, p.z - pl.z); if (g < 2.4 && Math.abs(Math.sin((a - p.yaw - p.look) / 2)) < 0.15) looks++; }
  }
  console.log({ deep: +deep.toFixed(2), touchSpeed: +worst.toFixed(1), looks }); assert.ok(deep < 0.4, `${deep}`); assert.ok(worst < 1.2, `${worst}`); assert.ok(looks > 100);
});
test('somebody standing in the road, and a car left there, are waited for and driven round', () => {
  for (const thing of ['player', 'car'] as const) {
    const c = col(), w = make(0, 3, 7, c), pl = away(), at = { x: 0, z: 0, yaw: 0 }; let horns = 0; w.onHorn = () => horns++; LANES[0].at(20, 0, at); if (thing === 'player') { pl.x = at.x; pl.z = at.z; } else c.loose.push({ t: 'b', x: at.x, z: at.z, hx: 0.95, hz: 2.2, rot: at.yaw });
    c.loose.push(...(w.solids as Collider[])); const parked = new Collision([]); parked.loose.push(...c.loose.filter(x => x.t === 'b')); const km = [0, 0, 0]; let touch = 0;
    for (let t = 0; t < 300; t += DT) { w.update(DT, pl); for (let i = 0; i < 3; i++) km[i] += w.traffic[i].rolled; if (thing === 'player') touch = Math.max(touch, struck(w, pl.x, pl.z, 0.3).d); else for (let i = 0; i < 12; i++) { const s = w.solids[i]; touch = Math.max(touch, inside(parked, s.x, s.z, s.r)); } }
    console.log(thing, km.map(Math.round), { horns, touch }); assert.equal(touch, 0); for (const k of km) assert.ok(k > 700, `${km}`); if (thing === 'player') assert.ok(horns > 0);
  }
});
test('traffic follows a player who drives slowly in the lane, never into the back, and stops for one coming the wrong way', () => {
  for (const [r, v] of [[0.4, 3], [1, 3], [1, -2]]) {
    const w = make(0, 3, 7), at = { x: 0, z: 0, yaw: 0 }, pl = away(); let s = 200, near = 9, hard = 0; for (let t = 0; t < 240; t += DT) { s += v * DT; LANES[0].at(s, 0, at); const on = { x: at.x, z: at.z, yaw: at.yaw + (v < 0 ? Math.PI : 0), v: Math.abs(v), r }; if (v < 0 && Math.min(...w.traffic.map(m => Math.hypot(m.x - at.x, m.z - at.z))) < 6) s -= v * DT; pl.x = on.x; pl.z = on.z; w.update(DT, pl, on); for (const u of [-1.3, 0, 1.3]) { const c = struck(w, on.x - Math.sin(on.yaw) * u * r, on.z - Math.cos(on.yaw) * u * r, r); if (c.d > 0) hard = Math.max(hard, c.v); } for (const m of w.traffic) near = Math.min(near, Math.hypot(m.x - on.x, m.z - on.z)); }
    console.log({ r, v, near: +near.toFixed(2), hard }); assert.equal(hard, 0);
  }
});
test('a car left across the pier or the pavement strands nobody for long', () => {
  const c = col(), w = make(40, 5, 25, c), pl = away(), f = w.people.map(p => ({ x: p.x, z: p.z, t: 0 })); for (const [x, z, rot] of [[-20, -128.3, 1.57], [1.2, -130.5, 0], [-30, -92, 0.8], [34, -160, 0.3], [66, -100, 0]]) c.loose.push({ t: 'b', x, z, hx: 0.95, hz: 2.2, rot }); c.loose.push(...w.solids);
  let long = 0, wall = 0, close = 9; for (let t = 0; t < 600; t += DT) { w.update(DT, pl); w.people.forEach((p, i) => { const g = f[i]; if ((p.mode !== 'walk' && p.mode !== 'idle') || Math.hypot(p.x - g.x, p.z - g.z) > 1) { g.x = p.x; g.z = p.z; g.t = 0; } else g.t += DT; long = Math.max(long, g.t); if (t > 1 && !(p.mode === 'sit' && p.seat > 0)) for (const o of c.loose.slice(0, 5)) { const k = o as Extract<Collider, { t: 'b' }>, dx = p.x - k.x, dz = p.z - k.z, co = Math.cos(k.rot), si = Math.sin(k.rot); if (Math.abs(dx * co - dz * si) < k.hx && Math.abs(dx * si + dz * co) < k.hz) wall++; } for (let j = 0; j < i; j++) close = Math.min(close, Math.hypot(p.x - w.people[j].x, p.z - w.people[j].z)); }); }
  console.log({ long: +long.toFixed(1), close: +close.toFixed(2), shut: w.paths.shut }); assert.ok(long < 20, `${long}`); assert.equal(wall, 0); assert.ok(close > SLIM * 1.8);
  const t0 = performance.now(); w.paths.close(c.loose.slice(0, 5)); console.log('looking again took', (performance.now() - t0).toFixed(1), 'ms');
});
test('people jump out of the way of a player at the wheel', () => {
  const w = make(26, 0, 9); let hurt = 0, tries = 0; for (let i = 0; i < 26; i++) { const p = w.people[i]; if (p.mode === 'sit') continue; tries++; const pl = { x: p.x + 14, z: p.z, y: 0, vx: 0, vz: 0 }, on = { x: pl.x, z: pl.z, yaw: Math.PI / 2, v: 9, r: 0.4 }; for (let t = 0; t < 2; t += DT) { on.x = pl.x -= 9 * DT; w.update(DT, pl, on); if (Math.hypot(p.x - pl.x, p.z - pl.z) < 1) { hurt++; break; } } }
  console.log(`${tries - hurt} of ${tries} clear`); assert.ok(hurt <= tries * 0.25);
});
test('same seed, same day; a different seed, another; numbers out can change at any time', () => {
  const run = (seed: number) => { const w = make(20, 3, seed), pl = away(); for (let t = 0; t < 60; t += DT) w.update(DT, pl); return w.people.map(p => p.x.toFixed(6) + p.z.toFixed(6)).join() + w.traffic.map(m => m.s.toFixed(6)); };
  assert.equal(run(4), run(4)); assert.notEqual(run(4), run(5));
  const w = make(40, 5); for (const [n, k] of [[6, 1], [26, 3], [0, 0], [40, 5]]) { w.populate(n, k); for (let t = 0; t < 10; t += DT) w.update(DT, away()); assert.equal(w.solids.filter(s => s.x < 1e4).length, n + w.traffic.slice(0, k).reduce((a, m) => a + (m.id === 'huracan' ? 4 : 3), 0)); }
});
test('cost of one step with 40 people', () => {
  const w = make(40, 5), pl: Watcher = { x: 0, z: -84, y: 0.14, vx: 1, vz: 0 }; for (let i = 0; i < 4000; i++) w.update(DT, pl); const t = performance.now(); for (let i = 0; i < 6000; i++) w.update(DT, pl); const ms = (performance.now() - t) / 6000; console.log(ms.toFixed(3), 'ms'); assert.ok(ms < 0.4, `${ms}`);
});
