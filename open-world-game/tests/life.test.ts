import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision, type Collider } from '../src/core/collide.ts';
import { BUILDINGS, townColliders } from '../src/core/town.ts';
import { STOPS } from '../src/core/fares.ts';
import { ISLAND } from '../src/core/config.ts';
import { ashore } from '../src/island/shore.ts';
import { Game } from '../src/core/game.ts';
import { STARS, door } from '../src/core/jobs.ts';
import { BONES, bones, poseOf, type Act } from '../src/life/beast.ts';
import { PARKED, parkedColliders } from '../src/life/parking.ts';
import { HOMES, Pets } from '../src/life/pets.ts';
import { Matrix4 } from 'three';
import { PLACES as PLACES_TO_SIT } from '../src/core/bench.ts';
import { floorAt } from '../src/core/ground.ts';
import { BOARD, EXTRAS, extraColliders, FARE, SCENES, TABLES, TRIPS } from '../src/life/scenes.ts';
import { BEAT, flight, Ring, Stage } from '../src/life/stage.ts';
import { CHAIRS, CROSSINGS, LANES, Paths, onRoad } from '../src/life/paths.ts';
import { Crowd, PLACES, SLIM, placeAt, type Watcher } from '../src/life/crowd.ts';
import { Phones, townLook } from '../src/life/looks.ts';
import type { Look } from '../src/people/types.ts';
import { DEFAULT_LOOK } from '../src/people/human.ts';
import { Drive } from '../src/vehicles/drive.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

const DT = 1 / 30, CARS: VehicleId[] = ['vario160', 'huracan', 'vario160', 'vario160', 'vario160'], col = () => new Collision([...townColliders(), ...parkedColliders()]), away = (): Watcher => ({ x: 1e4, z: 1e4, y: 0, vx: 0, vz: 0 });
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
test('a scooter or a car driven straight at people, up to 14 m/s: most jump clear, and it never gets into anybody', () => {
  // the real driving, with the people as solid things, as in the game; `chase` steers after them as well
  for (const id of ['vario160', 'huracan'] as const) for (const chase of [false, true]) {
    const spec = VEHICLES[id].drive, r = id === 'huracan' ? 1 : 0.4; let tries = 0, bumps = 0, deep = 0;
    for (const [a, v] of [6, 10, 14, 14, 12, 8, 14, 11, 7, 13].entries()) {
      const c = col(), town = col(), w = make(26, 0, 9 + a, c), q = { x: 0, z: 0 }; c.loose.push(...w.solids);
      for (const p of w.people) {
        const yaw = p.i * 2.4 + a, sn = -Math.sin(yaw), cs = -Math.cos(yaw); let free = 18; for (let l = 0; l < 18; l += 0.4) { q.x = p.x - sn * l; q.z = p.z - cs * l; if (inside(town, q.x, q.z, r) > 0.01) { free = l; break; } } if (free < 10) continue; tries++;
        const d = new Drive(spec, c, floorAt), pl = away(); let hit = 0; d.place(p.x - sn * (free - 1), p.z - cs * (free - 1), yaw); d.v = v;
        for (let t = 0; t < 2.6; t += DT) {
          const e = Math.atan2(-(p.x - d.x), -(p.z - d.z)) - d.yaw, off = Math.atan2(Math.sin(e), Math.cos(e)); d.step(DT, { gas: d.v < v ? 1 : 0, steer: chase && Math.abs(off) < 1.2 ? Math.max(-1, Math.min(1, -off * 4)) : 0, hand: false });
          const at = (o: number) => { q.x = d.x + Math.sin(d.yaw) * o; q.z = d.z + Math.cos(d.yaw) * o; }; for (const [o, b] of spec.body) { at(o); for (const h of w.people) if (Math.hypot(h.x - q.x, h.z - q.z) < b + h.r + 0.06) hit = Math.max(hit, d.hit); }
          pl.x = d.x; pl.z = d.z; w.update(DT, pl, { x: d.x, z: d.z, yaw: d.yaw, v: d.v, r }); for (const [o, b] of spec.body) { at(o); for (const h of w.people) deep = Math.max(deep, b + SLIM - Math.hypot(h.x - q.x, h.z - q.z)); }
        }
        if (hit > 1.5) bumps++;
      }
    }
    console.log(id, chase ? 'chasing' : 'straight', { tries, bumps, deep: +deep.toFixed(3) }); assert.ok(tries > 20); assert.ok(deep < 0.02, `${deep}`); assert.ok(bumps < tries * (chase ? 0.4 : 0.2), `${bumps} of ${tries}`);
  }
});
test('people stay around the player, always some at the plaza, the market and the seafront, and nobody comes or goes in sight', () => {
  for (const [n, least] of [[6, 2], [14, 6], [26, 12]]) {
    const w = make(n, 3, 21), pl: Watcher = { x: 0, z: -72, y: 0, vx: 0, vz: 0 }; let yaw = 0, sum = 0, ticks = 0, moved = 0, lost = 0; const alone = [0, 0, 0]; const seenFrom = (x: number, z: number) => { const dx = x - pl.x, dz = z - pl.z, d = Math.hypot(dx, dz), ahead = -Math.sin(yaw) * dx - Math.cos(yaw) * dz; return d > 80 ? 1 : ahead > d * 0.6 ? (d > 45 ? 1 : 2) : ahead > 0.25 * d ? 0.5 : 0; }; w.view = seenFrom;
    const route = [[0, -72], [0, -104], [-20, -104], [-20, -126], [20, -126], [20, -112], [24, -84], [58, -84], [58, -68], [0, -68]]; w.update(DT, pl);
    for (let i = 1; i < route.length; i++) { const [ax, az] = route[i - 1], [bx, bz] = route[i], l = Math.hypot(bx - ax, bz - az); yaw = Math.atan2(ax - bx, az - bz); pl.vx = ((bx - ax) / l) * 2.4; pl.vz = ((bz - az) / l) * 2.4;
      for (let s = 0; s < l; s += 2.4 * DT) { pl.x = ax + ((bx - ax) * s) / l; pl.z = az + ((bz - az) * s) / l; const was = w.people.map(p => [p.x, p.z]); w.update(DT, pl); w.people.forEach((p, k) => { if (Math.hypot(p.x - was[k][0], p.z - was[k][1]) > 0.6) { moved++; if (seenFrom(p.x, p.z) === 2 || seenFrom(was[k][0], was[k][1]) === 2) lost++; } }); sum += w.people.filter(p => Math.hypot(p.x - pl.x, p.z - pl.z) < 52).length; ticks++; PLACES.forEach((q, k) => { if (!w.people.some(p => p.x > q[0] - 8 && p.x < q[1] + 8 && p.z > q[2] - 8 && p.z < q[3] + 8)) alone[k]++; }); } }
    const at = PLACES.map((_, k) => w.people.filter(p => placeAt(p.x, p.z) === k).length), none = alone.map(a => +(a / ticks).toFixed(3)); console.log(n, 'people:', { near: +(sum / ticks).toFixed(1), moved, lost, places: at.join(' '), none: none.join(' ') }); assert.equal(lost, 0); assert.ok(sum / ticks > least, `${sum / ticks}`); assert.ok(moved > 0); for (const k of none) assert.ok(k < 0.02, `a place was empty: ${none}`);
    // set down somewhere else: people are there at once
    for (const [x, z] of [[62, -90], [-37, -90], [-10, -150]]) { pl.x = x; pl.z = z; pl.vx = pl.vz = 0; w.update(DT, pl); const k = w.people.filter(p => Math.hypot(p.x - x, p.z - z) < 52).length; assert.ok(k > n * 0.4, `${k} at ${x} ${z}`); for (const p of w.people) for (const q of w.people) assert.ok(p === q || Math.hypot(p.x - q.x, p.z - q.z) > SLIM * 1.8); }
  }
});
test('the player sits: nobody takes that place, whoever was on the way turns away, and taken places are known', () => {
  let turned = 0, off = 0; for (let seed = 1; seed < 16; seed++) {
    const w = make(26, 0, seed), pl = away(), S = w.paths.stops; for (let t = 0; t < 20; t += DT) w.update(DT, pl); for (const q of PLACES_TO_SIT) assert.equal(w.seatTaken(q.x, q.z), w.people.some(p => p.stop >= 0 && S[p.stop].seat && Math.hypot(S[p.stop].seat!.x - q.x, S[p.stop].seat!.z - q.z) < 0.01 && (p.mode === 'sit' || Math.hypot(p.x - q.x, p.z - q.z) < 4)));
    const goes = w.people.filter(p => p.stop >= 0 && S[p.stop].seat), p = goes.find(p => p.mode === 'walk'), q = goes.find(p => p.mode === 'sit' && p.seat === 1);
    for (const who of [p, q]) { if (!who) continue; const s = who.stop, seat = S[s].seat; if (!seat) continue; const at = { x: S[s].x, z: S[s].z, y: floorAt(S[s].x, S[s].z), vx: 0, vz: 0 }; w.update(DT, at); if (who.stop !== s) continue; const was = { x: who.x, z: who.z }; if (who === p) turned++; else off++; for (let t = 0; t < 90; t += DT) { w.update(DT, at, null, { x: seat.x, z: seat.z }); if (t < 0.1 && who === p) { assert.notEqual(who.stop, s); assert.ok(Math.hypot(who.x - was.x, who.z - was.z) < 0.3); } if (t > 4) for (const o of w.people) { assert.notEqual(o.stop, s); assert.ok(Math.hypot(o.x - (at.x + seat.x) / 2, o.z - (at.z + seat.z) / 2) > 0.5); } } w.update(DT, at); }
  }
  console.log({ turned, off }); assert.ok(turned > 2 && off > 2);
});
test('a gesture of the player: those who see it look over, one or two answer, and life goes on', () => {
  for (const [emote, back] of [['wave', 'wave'], ['bow', 'bow'], ['dance', 'cheer'], ['cheer', null], ['phone', null]] as const) {
    let tries = 0, answered = 0, looked = 0, saw = 0; for (let seed = 1; seed < 13; seed++) {
      const w = make(26, 0, seed), pl = away(); for (let t = 0; t < 15; t += DT) w.update(DT, pl); const a = w.people.find(p => p.mode === 'stay' && p.t > 3)!; pl.x = a.x - Math.sin(a.yaw) * 3; pl.z = a.z - Math.cos(a.yaw) * 3; pl.y = a.y; w.update(DT, pl); w.update(DT, pl);
      const to = (p: { x: number; z: number; yaw: number; look: number }) => { const e = Math.atan2(p.x - pl.x, p.z - pl.z) - p.yaw - p.look; return Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); }, near = w.people.filter(p => Math.hypot(p.x - pl.x, p.z - pl.z) < 8 && p.cross < 0 && to(p) < 1.2); tries++; w.greet(emote); const did = new Set<number>(), eyes = new Set<number>(), max = new Map<number, number>();
      for (let t = 0; t < 12; t += DT) { w.update(DT, pl); for (const p of w.people) { if (p.emote) { did.add(p.i); assert.equal(p.emote, back); max.set(p.i, (max.get(p.i) ?? 0) + DT); assert.ok(p.seat === 1 || Math.hypot(p.mx, p.mz) < 0.14, `gestures while walking ${Math.hypot(p.mx, p.mz)}`); assert.ok(to(p) < 1.3); } if (t > 1 && t < 2.2 && to(p) < 0.35) eyes.add(p.i); } }
      assert.ok(did.size <= 2); for (const v of max.values()) assert.ok(v > 2.2 && v < 3, `${v}`); assert.ok(w.people.every(p => !p.emote && !p.reply)); if (did.size) answered++; if (back) { looked += near.filter(p => eyes.has(p.i)).length; saw += near.length; }
    }
    console.log(emote, { tries, answered, looked: `${looked} of ${saw}` }); if (back) { assert.ok(answered >= tries - 2); assert.ok(looked >= saw * 0.8); } else assert.equal(answered, 0);
  }
});
test('nobody is dressed as the player starts out', () => {
  const same = (l: Look) => l.build === DEFAULT_LOOK.build && l.top === DEFAULT_LOOK.top && l.topColor === DEFAULT_LOOK.topColor; // others may wear a T-shirt, only not this one
  for (let i = 0; i < 400; i++) { assert.ok(!same(townLook(i))); assert.ok(!same(townLook(i, true))); }
});
test('phones: two or three at a time, everybody in turn, and away at once when there is something else to do', () => {
  const p = new Phones(22), had = new Set<number>(); let sum = 0, n = 0; for (let t = 0; t < 400; t += 0.1) { p.update(0.1, 20, i => i % 2 === 0); let on = 0; for (let i = 0; i < 22; i++) if (p.has(i)) { on++; had.add(i); assert.ok(i % 2 === 0 && i < 20); } assert.ok(on <= 3); if (t > 2) { sum += on; n++; } } assert.ok(sum / n > 2, String(sum / n)); assert.equal(had.size, 10);
  p.update(0.1, 20, () => false); for (let i = 0; i < 22; i++) assert.ok(!p.has(i));
});
test('same seed, same day; a different seed, another; numbers out can change at any time', () => {
  const run = (seed: number) => { const w = make(20, 3, seed), pl = away(); for (let t = 0; t < 60; t += DT) w.update(DT, pl); return w.people.map(p => p.x.toFixed(6) + p.z.toFixed(6)).join() + w.traffic.map(m => m.s.toFixed(6)); };
  assert.equal(run(4), run(4)); assert.notEqual(run(4), run(5));
  const w = make(40, 5); for (const [n, k] of [[6, 1], [26, 3], [0, 0], [40, 5]]) { w.populate(n, k); for (let t = 0; t < 10; t += DT) w.update(DT, away()); assert.equal(w.solids.filter(s => s.x < 1e4).length, n + w.traffic.slice(0, k).reduce((a, m) => a + (m.id === 'huracan' ? 4 : 3), 0)); }
});
test('cost of one step with 40 people', () => {
  const w = make(40, 5), pl: Watcher = { x: 0, z: -84, y: 0.14, vx: 1, vz: 0 }; for (let i = 0; i < 4000; i++) w.update(DT, pl); const t = performance.now(); for (let i = 0; i < 6000; i++) w.update(DT, pl); const ms = (performance.now() - t) / 6000; console.log(ms.toFixed(3), 'ms'); assert.ok(ms < 0.4, `${ms}`);
});

test('parked motorbikes stand clear of doors, fare stops, benches, starfish, roads and one another, and take nothing from the people', () => {
  const town = new Collision(townColliders()), all = parkedColliders(), before = new Paths(town), after = new Paths(col()); assert.ok(all.length > 40); assert.ok(new Set(PARKED.map(p => p.id)).size >= 5);
  all.forEach((c, i) => {
    assert.ok(c.t === 'b' && c.top! > 1.1 && c.top! < 1.3); const rim: [number, number][] = [], s = Math.sin(c.rot), k = Math.cos(c.rot); for (let q = -1; q <= 1; q += 0.1) for (const e of [-1, 1]) for (const [x, z] of [[e * c.hx, q * c.hz], [q * c.hx, e * c.hz]]) rim.push([c.x + x * k + z * s, c.z - x * s + z * k]);
    const near = (l: readonly { x: number; z: number }[]) => Math.min(...l.flatMap(p => rim.map(([x, z]) => Math.hypot(x - p.x, z - p.z)))), say = `${PARKED[i].id} ${c.x} ${c.z}`;
    assert.ok(near(STOPS) >= 2.48, 'fare stop ' + say); assert.ok(near(BUILDINGS.map((_, b) => door(b))) > 0.95, 'door ' + say); assert.ok(near(STARS.map(p => ({ x: p[0], z: p[1] }))) > 1.2, 'starfish ' + say); assert.ok(near(PLACES_TO_SIT) > 1.4, 'bench ' + say); assert.ok(near(before.stops) > 0.5, 'stop ' + say);
    const one = new Collision([]); one.loose.push(...all.filter((_, j) => j !== i), ...CHAIRS); const y = rim.map(([x, z]) => floorAt(x, z)); assert.ok(Math.max(...y) - Math.min(...y) < (Math.hypot(c.x, c.z + 100) > 200 ? 0.3 : 0.06) /* out in the country they lean with the slope */, 'uneven ' + say); for (const [x, z] of rim) { assert.ok(onRoad(x, z) < -0.1, 'road ' + say); assert.ok(inside(town, x, z, 0.001) < 0.03 && inside(one, x, z, 0.001) < (c.hx < 0.32 ? 0.09 : 0.03), 'in something ' + say); /* in a rack the bars of bicycles overlap a little */ }
  });
  const kinds = (P: Paths) => P.stops.reduce((o, s) => ({ ...o, [s.kind]: (o[s.kind] ?? 0) + 1 }), {} as Record<string, number>), a = kinds(before), b = kinds(after); for (const k in a) assert.ok(b[k] >= a[k] * 0.95, k);
});

test('cats and dogs: ten minutes on their own ground, off the road, out of the walls, doing a bit of everything', () => {
  const c = col(), P = new Pets(c), did = P.all.map(() => new Set<Act>()); assert.ok(HOMES.filter(h => h.kind === 'cat').length >= 3 && HOMES.filter(h => h.kind === 'dog').length >= 2);
  for (let i = 0; i < 30 * 600; i++) { P.step(DT, away(), null, []); if (i % 5) continue; for (const p of P.all) { did[p.i].add(p.act); assert.ok(onRoad(p.x, p.z) < -0.3 && inside(c, p.x, p.z, 0.12) < 0.02, `${p.i} ${p.x} ${p.z}`); assert.ok(Math.hypot(p.x - p.home.x, p.z - p.home.z) < p.home.r + 0.5); } }
  for (const p of P.all) if (p.home.sleeper) assert.deepEqual([...did[p.i]], ['sleep']); else { assert.ok(did[p.i].size >= 5, [...did[p.i]].join()); assert.ok(did[p.i].has('walk') && did[p.i].has('stretch')); }
});
test('cats and dogs get out of the way of whoever rides at them, and the sleeper goes back to its place', () => {
  const c = col(); let hit = 0, n = 0; for (const h of HOMES.keys()) for (let a = 0; a < 16; a++) for (const v of [4, 8, 13]) {
    const P = new Pets(c), p = P.all[h], yaw = (a / 16) * 6.2832, s = Math.sin(yaw), k = Math.cos(yaw); for (let i = 0; i < a * 19; i++) P.step(DT, away(), null, []); const on = { x: p.x + s * v * 2.2, z: p.z + k * v * 2.2, yaw, v, r: 0.4 }; let near = 9;
    for (let i = 0; i < 100; i++) { on.x -= s * v * DT; on.z -= k * v * DT; P.step(DT, { x: on.x, z: on.z, y: 0, vx: 0, vz: 0 }, on, []); const dx = p.x - on.x, dz = p.z - on.z; near = Math.min(near, Math.hypot(Math.max(0, Math.abs(s * dx + k * dz) - 0.9), Math.max(0, Math.abs(k * dx - s * dz) - 0.33))); } n++; if (near < 0.05) hit++;
    if (p.home.sleeper && v === 8) { for (let i = 0; i < 30 * 90; i++) P.step(DT, away(), null, []); assert.equal(p.act, 'sleep'); assert.ok(Math.hypot(p.x - p.home.x, p.z - p.home.z) < 0.3); }
  }
  console.log('ridden at', n, 'touched', hit); assert.ok(hit <= n * 0.01, `${hit} of ${n}`);
});
test('whatever they do, their feet are on the ground and nothing sticks into it', () => {
  const out = Array.from({ length: BONES }, () => new Matrix4()), at = new Matrix4(); for (const kind of ['cat', 'dog'] as const) for (const act of ['stand', 'sit', 'lie', 'stretch', 'groom', 'walk', 'run'] as Act[]) for (let f = 0; f < 1; f += 0.05) {
    const speed = act === 'walk' ? 0.8 : act === 'run' ? 5 : 0, low = bones(kind, poseOf(kind, act), { phase: f, speed, time: f * 9, look: 0, bend: 0, wag: 0, blink: 0 }, at, out, 0); assert.ok(low > -0.01 && low < (act === 'run' ? 0.12 : 0.02), `${kind} ${act} ${low}`); for (const m of out) for (const e of m.elements) assert.ok(Number.isFinite(e));
  }
});
test('eight on the road: unhurried, never into one another, everybody gets on, and they wait for the player', () => {
  const ids: VehicleId[] = ['wavealpha110', 'vision110', 'vario160', 'sirius', 'exciter155', 'wavealpha110', 'vision110', 'huracan'];
  for (const seed of [11, 4, 23]) {
    const w = new Crowd(col(), 26, ids, seed), km = ids.map(() => 0); w.populate(26, 8); let gap = 9, top = 0; const T = w.traffic, still = ids.map(() => 0);
    const apart = () => { let d = 9; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = w.solids[26 + a * 4 + i], q = w.solids[26 + b * 4 + j]; if (p.x < 9e4 && q.x < 9e4) d = Math.min(d, Math.hypot(p.x - q.x, p.z - q.z) - p.r - q.r); } return d; };
    for (let t = 0; t < 400; t += DT) { w.update(DT, away()); gap = Math.min(gap, apart()); T.forEach((m, i) => { km[i] += m.rolled; top = Math.max(top, m.v); still[i] = m.v < 0.1 ? still[i] + DT : 0; assert.ok(still[i] < 30, `${i} stands`); }); }
    assert.ok(gap > 0.05, `gap ${gap}`); assert.ok(top < 8.2, `top ${top}`); assert.ok(Math.min(...km) > 900, km.join());
    // somebody steps into the lane well ahead of one and stays: it stops short of them, and those behind it stop too
    const m = T[0], at = { x: 0, z: 0, yaw: 0 }; LANES[m.lane].at((m.s + 22) % LANES[m.lane].length, 0, at); const pl = { x: at.x, z: at.z, y: 0, vx: 0, vz: 0 }; let hit = 0; for (let t = 0; t < 40; t += DT) { w.update(DT, pl); hit = Math.max(hit, struck(w, pl.x, pl.z, 0.3).d); gap = Math.min(gap, apart()); } assert.ok(hit === 0, `player ${hit}`); assert.ok(gap > 0.05, `gap ${gap}`);
  }
});
test('petting: only within reach, it stays and enjoys it, and still jumps clear of a scooter', () => {
  const c = col(); for (const h of HOMES.keys()) {
    const P = new Pets(c), p = P.all[h]; for (let i = 0; i < 60; i++) P.step(DT, away(), null, []); assert.equal(P.near(p.x + 3, p.z), null); const lies = p.act === 'lie' || p.act === 'sleep', a = p.yaw + 0.6, d = lies ? 0.75 : 1, pl = { x: p.x - Math.sin(a) * d, z: p.z - Math.cos(a) * d, y: p.y, vx: 0, vz: 0 }; P.step(DT, pl, null, []); assert.equal(P.near(pl.x, pl.z), p, `${h} ${p.act}`); P.pet(p, pl.x, pl.z); assert.equal(P.near(pl.x, pl.z), null);
    let joy = 0; for (let i = 0; i < 90; i++) { P.step(DT, pl, null, []); joy = Math.max(joy, p.joy); const far = Math.hypot(p.x - pl.x, p.z - pl.z); assert.ok(far > 0.4 && far < 1.05, `${h} ${far}`); } assert.ok(joy > 0.9, `${h} ${joy}`); for (let i = 0; i < 120; i++) P.step(DT, pl, null, []); assert.ok(p.joy < 0.1);
    if (p.home.sleeper) { for (let i = 0; i < 30 * 40; i++) P.step(DT, away(), null, []); assert.equal(p.act, 'sleep'); }
    if (P.near(p.x, p.z) !== p) continue; P.pet(p, p.x, p.z); const on = { x: p.x + 14, z: p.z, yaw: Math.PI / 2, v: 8, r: 0.4 }; let near = 9; for (let i = 0; i < 90; i++) { on.x -= 8 * DT; P.step(DT, { x: on.x, z: on.z, y: p.y, vx: -8, vz: 0 }, on, []); near = Math.min(near, Math.hypot(Math.max(0, Math.abs(p.x - on.x) - 0.9), Math.max(0, Math.abs(p.z - on.z) - 0.33))); } assert.ok(near > 0.02, `${h} run over while petted`);
  }
});
test('the offer to pet comes after everything else, and not with a passenger, on a vehicle or with a screen open', () => {
  const cat = { kind: 'cat' as const, x: 0, z: 0 }, make = (o: object = {}) => ({ player: { pos: { x: 0.5, y: 0, z: -90 }, yaw: 0, body: 0, air: null }, state: { gear: { own: ['rod'], bait: 1 } }, ride: { busy: false, near: () => false }, bench: { at: null, near: () => null }, home: null, handsFree: true, fares: { phase: 'none' }, life: { petNear: () => cat, pet: () => cat }, motion: { emote: null }, ui: { screen: 'play' }, parts: {}, jobs: { phase: 'off', carry: null, cast: () => false, nearPost: () => false, box: () => true }, prompt: { kind: 'pet', who: 'cat' }, ...o });
  const G = Game.prototype as unknown as { findPrompt(): { kind: string } | null; interact(): void }, ask = (o?: object) => G.findPrompt.call(make(o))?.kind ?? null, jobs = make().jobs;
  assert.equal(ask(), 'pet'); assert.equal(ask({ jobs: { ...jobs, nearPost: () => true } }), 'parcel'); assert.equal(ask({ bench: { at: null, near: () => ({}) } }), 'sit'); assert.equal(ask({ jobs: { ...jobs, cast: () => true } }), 'fish'); assert.equal(ask({ ride: { busy: true } }), null); for (const phase of ['boards', 'rides', 'leaves']) assert.equal(ask({ fares: { phase } }), null);
  const use = (o?: object) => { const g = make(o); G.interact.call(g); return g.motion.emote; }; assert.equal(use(), 'pet'); assert.equal(use({ ui: { screen: 'book' } }), null); assert.equal(use({ life: { pet: () => null } }), null); assert.equal(use({ ride: { busy: true, exit() {} } }), null);
});
test('street scenes: everybody has room, nobody walks into them, and the vendor keeps going round', () => {
  const c = new Collision([...townColliders(), ...parkedColliders()]), all = extraColliders(EXTRAS.length); assert.equal(PARKED.filter(p => Math.hypot(p.x - FARE.x, p.z - FARE.z) < 0.3).length, 1);
  EXTRAS.forEach((e, i) => { if (ISLAND.on && ashore({ x: e.x, z: e.z })) return; /* in a boat */ if (e.does !== 'rest' && e.does !== 'eat' && e.does !== 'sip') assert.equal(inside(c, all[i].x, all[i].z, all[i].r), 0, `${e.does} ${e.x}`); if (!e.on) assert.equal(inside(c, e.x, e.z, e.does === 'rest' ? 0 : 0.2) < (e.does === 'rest' ? 1 : 0.01), true, `${e.does} ${e.x}`); for (const s of STOPS) assert.ok(Math.hypot(s.x - e.x, s.z - e.z) > 1); if (!e.mate && e.does !== 'watch') EXTRAS.forEach((o, k) => { if (k > i && o.scene !== e.scene) assert.ok(Math.hypot(o.x - e.x, o.z - e.z) > 0.7, `${e.does} and ${o.does} ${e.x}`); }); });
  assert.ok(Math.hypot(BOARD.x - TABLES[0].x, BOARD.z - TABLES[0].z) > 5);
  c.loose.push(...all); const w = new Crowd(c, 22, TRIPS.map(t => t.id), 11, true); for (const e of EXTRAS) w.keep(e.x, e.z, true); w.populate(22, TRIPS.length); c.loose.push(...w.solids); const v = w.people[0]; let far = 0, been = new Set<number>(), still = 0, most = 0, deep = 0, x = v.x, z = v.z;
  for (let t = 0; t < 600; t += DT) { w.update(DT, away()); far += Math.hypot(v.x - x, v.z - z); x = v.x; z = v.z; if (v.mode === 'stay') been.add(v.stop); assert.ok(v.mode !== 'sit' && !v.emote); still = v.mx * v.mx + v.mz * v.mz < 0.01 ? still + DT : 0; most = Math.max(most, still); if (t > 30) for (const p of w.people) for (const e of all) deep = Math.max(deep, e.r + p.r - Math.hypot(p.x - e.x, p.z - e.z)); }
  console.log('vendor', far.toFixed(0), 'm', been.size, 'stops, longest stand', most.toFixed(0), 's, into a scene', deep.toFixed(2)); assert.ok(far > 200 && been.size > 6 && most < 60, `${far} ${been.size} ${most}`); assert.ok(deep < 0.05, `${deep}`);
});
test('scenes come and go only out of sight, whole, never with more people than there are, and most are where the player looks', () => {
  const S = new Stage(), p = { x: 0.6, z: -79.6, yaw: -0.12 }, sees = (x: number, z: number) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < 6 || (d < 80 && (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d > 0.6) ? 2 : 0; }; S.view = sees; let loud = true, changes = 0; S.onPart = (f, i) => { const e = i >= 0 ? EXTRAS[i] : null; changes++; assert.ok(f >= 0 && f < S.most); if (loud && e) assert.ok(sees(e.x, e.z) < 2, `${e.does} appears`); };
  const count = () => S.plays.filter(i => i >= 0).length, whole = () => { for (const s of SCENES) { const n = s.who.filter(e => S.part[EXTRAS.indexOf(e)] >= 0).length; assert.ok(n === 0 || n === s.who.length); } };
  for (const most of [10, 16, 5]) {
    loud = false; S.clear(most); p.x = 0.6; p.z = -79.6; p.yaw = -0.12; S.update(DT, p.x, p.z, 0.12, -1); loud = true; whole(); const first = S.plays.filter(i => i >= 0 && sees(EXTRAS[i].x, EXTRAS[i].z) === 2).length; assert.ok(count() >= most - 1 && first > most * 0.55, `${most}: ${count()} on, ${first} in sight at the start`); const before = [...S.plays];
    for (let t = 0; t < 60; t += DT) S.update(DT, p.x, p.z, 0.12, -1); assert.deepEqual(S.plays.filter((i, f) => i >= 0 && sees(EXTRAS[i].x, EXTRAS[i].z) === 2 && before[f] !== i), []); changes = 0; let sum = 0, n = 0;
    for (let t = 0; t < 240; t += DT) { const a = t * 0.05; p.yaw = Math.sin(t * 0.21) * 2.6; p.x = 20 + 48 * Math.sin(a); p.z = -112 - 27 * Math.cos(a); loud = t > 0; S.update(DT, p.x, p.z, -Math.sin(p.yaw), -Math.cos(p.yaw)); if (t % 1 < DT) whole(); assert.ok(count() <= most); sum += count(); n++; } console.log(most, 'figures:', (sum / n).toFixed(1), 'on,', changes, 'changes in 4 minutes'); assert.ok(sum / n > most * 0.6 && changes > 6);
  }
});
test('children: they run round the ring without touching anybody or each other, and the shuttlecock goes from foot to foot', () => {
  const R = new Ring(2), man = { x: 9, z: 0 }; let ran = 0, near = 9, gap = 9; for (let t = 0; t < 300; t += DT) { man.x = t < 100 ? 9 : 2 * Math.sin(1.2); man.z = 2 * Math.cos(1.2); if (t === 0 || Math.abs(t - 100) < DT) { while (Math.abs(Math.atan2(Math.sin(R.at(0) - 1.2), Math.cos(R.at(0) - 1.2))) < 1 || Math.abs(Math.atan2(Math.sin(R.at(1) - 1.2), Math.cos(R.at(1) - 1.2))) < 1) R.a += 0.1; } const was = R.a; R.step(DT, a => Math.abs(man.x - 2 * Math.sin(a)) < 0.75 && Math.abs(man.z - 2 * Math.cos(a)) < 0.75); if (Math.abs(R.a - was) < 0.2) ran += Math.abs(R.a - was) * 2; const at = [0, 1].map(k => [2 * Math.sin(R.at(k as 0 | 1)), 2 * Math.cos(R.at(k as 0 | 1))]); if (t > 101) for (const [x, z] of at) near = Math.min(near, Math.hypot(x - man.x, z - man.z)); gap = Math.min(gap, Math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1])); }
  console.log('ran', ran.toFixed(0), 'm, nearest', near.toFixed(2), 'apart', gap.toFixed(2)); assert.ok(ran > 120 && near > 0.6 && gap > 1.2);
  let u = flight(0).u, y = flight(0).y; for (let t = 0; t < 10; t += 0.01) { const f = flight(t); assert.ok(f.u >= 0 && f.u <= 1 && f.y > 0.4 && f.y < 2.3 && Math.abs(f.u - u) < 0.02 && Math.abs(f.y - y) < 0.1); u = f.u; y = f.y; } assert.ok(flight(BEAT + 0.01).u > 0.98 && flight(BEAT * 2 + 0.01).u < 0.02);
});
test('the cyclo is slow, keeps to the edge, holds nobody up for long, and touches nobody', () => {
  assert.ok(TRIPS.every(t => (t.child ? !!t.behind : true) && !(t.behind && t.load)));
  for (const seed of [11, 4, 23]) {
    const w = new Crowd(col(), 22, TRIPS.map(t => t.id), seed), n = TRIPS.length, km = TRIPS.map(() => 0); w.populate(22, n); const T = w.traffic, k = T.findIndex(m => m.cyclo); let gap = 9, past = 0, was = T.map(() => 0), out = 9;
    for (let t = 0; t < 600; t += DT) {
      w.update(DT, away()); T.forEach((m, i) => { km[i] += m.rolled; if (m.lane === T[k].lane && i !== k) { const L = LANES[m.lane].length, d = ((m.s - T[k].s) % L + L) % L; if (was[i] > L - 20 && d < 20) past++; was[i] = d; } });
      const c = T[k]; out = Math.min(out, onRoad(c.x, c.z)); for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = w.solids[22 + a * 4 + i], q = w.solids[22 + b * 4 + j]; if (p.x < 9e4 && q.x < 9e4) gap = Math.min(gap, Math.hypot(p.x - q.x, p.z - q.z) - p.r - q.r); }
    }
    console.log('cyclo', km.map(v => v.toFixed(0)).join(), 'past', past, 'gap', gap.toFixed(2), 'edge', out.toFixed(2)); assert.ok(gap > 0.05, `gap ${gap}`); assert.ok(past > 3 && km[k] > 700 && km[k] < 1600 && out > 0.5); km.forEach((v, i) => assert.ok(i === k || v > 1500, km.join()));
  }
});

test('somebody who runs through town frightens nobody: only vehicles make people jump', () => {
  const top = (v: number, on: boolean) => {
    const w = make(26, 0, 5), P = w.paths, pl: Watcher = { x: P.x[0], z: P.z[0], y: 0, vx: 0, vz: 0 }; let node = 0, stop = 3, fast = 0;
    for (let i = 0; i < 30 * 240; i++) {
      let dx = P.x[node] - pl.x, dz = P.z[node] - pl.z, d = Math.hypot(dx, dz); if (d < 0.4) { const n = P.step(node, stop); if (n >= P.n) stop = (stop + 7) % P.stops.length; else node = n; dx = P.x[node] - pl.x; dz = P.z[node] - pl.z; d = Math.hypot(dx, dz) || 1; }
      pl.vx = (dx / d) * v; pl.vz = (dz / d) * v; pl.x += pl.vx * DT; pl.z += pl.vz * DT; pl.y = floorAt(pl.x, pl.z); w.update(DT, pl, on ? { x: pl.x, z: pl.z, yaw: Math.atan2(-pl.vx, -pl.vz), v } as never : null);
      if (i > 60) for (let k = 0; k < w.count; k++) { const p = w.people[k]; if (p.seat === 0 && Math.hypot(p.x - pl.x, p.z - pl.z) < 9) fast = Math.max(fast, Math.hypot(p.vx, p.vz)); }
    }
    return fast;
  };
  const run = top(5.2, false), ride = top(5.2, true); assert.ok(run < 2.3, `a runner: somebody went ${run.toFixed(1)} m/s`); assert.ok(ride > 3, `a scooter: ${ride.toFixed(1)} m/s`);
});
