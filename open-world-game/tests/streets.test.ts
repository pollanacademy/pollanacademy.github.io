import test from 'node:test';
import assert from 'node:assert/strict';
// the whole island with its city: this has to be said before anything asks for it
(globalThis as { location?: unknown }).location = { search: '?island=city' };
const { streets } = await import('../src/life/streets.ts'), { Traffic } = await import('../src/life/traffic.ts'), { Ways, asphalt, offAsphalt, height } = await import('../src/life/ways.ts'), { Screens } = await import('../src/life/screens.ts'), { Crowd } = await import('../src/life/crowd.ts'), { FLEET, TRIPS } = await import('../src/life/scenes.ts');
const { Collision } = await import('../src/core/collide.ts'), { floorAt } = await import('../src/core/ground.ts'), { signal } = await import('../src/city/street.ts'), { furnish } = await import('../src/city/furnish.ts'), { lots } = await import('../src/city/district.ts'), { lotColliders } = await import('../src/city/index.ts'), { roadAt, ROADS, along } = await import('../src/island/plan.ts'), { onRoad } = await import('../src/life/paths.ts'), { quarterSolids } = await import('../src/town/oldquarter.ts'), { streetSolids } = await import('../src/town/academy.ts'), { VEHICLES } = await import('../src/vehicles/garage.ts');
type Player = { x: number; z: number; y: number; vx: number; vz: number; yaw: number; wide: number; long: number };
const N = streets(), W = await Ways.build(), S = await Screens.load(), DT = 1 / 30, place = (id: string, s: number, side = 0) => { const p = along(ROADS.find(r => r.id === id)!, s, side); return [p.x, p.z] as const; };
/** What the player can see: a wide picture straight ahead, up to `far` metres, and not through houses. */
const eyes = (p: Player, far: number) => (x: number, z: number) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 8) return 2; const f = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d; if (f < 0.5) return f > 0.2 ? 0.5 : 0; if (d > far) return 1; const nx = (-dz / d) * 0.9, nz = (dx / d) * 0.9; return S.hidden(x + nx, z + nz, p.x, p.z) && S.hidden(x - nx, z - nz, p.x, p.z) && S.hidden(x, z, p.x, p.z) ? 1 : 2; };
interface Seen { people: number; cars: number; inSight: number; crossed: number; red: number; drove: number; asphalt: number; pops: string[]; overlaps: string[]; struck: string[]; most: number; ms: number; stops: number; alone: number; back: number; bus: number }
function live(at: readonly [number, number], secs: number, o: { people?: number; cars?: number; seed?: number; ride?: boolean; path?: (t: number) => readonly [number, number] } = {}): Seen {
  const col = new Collision([...furnish(lots).solid, ...lotColliders(lots), ...quarterSolids(), ...streetSolids()]), T = new Traffic(N, FLEET, o.seed ?? 3), O = new Crowd(col, 22, [], 23, false, { paths: W, crossings: W.crossings, onRoad: asphalt, offRoad: offAsphalt, floor: height }), p: Player = { x: at[0], z: at[1], y: 0, vx: 0, vz: 0, yaw: 0, wide: o.ride ? 0.4 : 0.33, long: o.ride ? 0.95 : 0 };
  T.most = o.cars ?? 9; T.reach = 340; T.view = eyes(p, 260); T.ground = height; T.stops(W.shelters); O.populate(0, 0); O.ignore(T.solids); O.want = o.people ?? 22; O.round = 70; O.view = eyes(p, 120); O.people[4].with = O.people[3]; O.people[9].with = O.people[8]; let t = 0; T.people = () => O.people.slice(0, O.count); O.gate = (k, w) => Ways.go(W.crossings[k], t) && T.clear(W.crossings[k], w, true);
  const r: Seen = { people: 0, cars: 0, inSight: 0, crossed: 0, red: 0, drove: 0, asphalt: 0, pops: [], overlaps: [], struck: [], most: 0, ms: 0, stops: 0, alone: 0, back: 0, bus: 0 }, was = O.people.map(() => ({ on: false, x: 0, z: 0, cross: -1 })), had = T.fleet.map(() => ({ on: false, x: 0, z: 0, lane: null as unknown })), n = Math.round(secs / DT);
  for (let k = 0; k < n; k++) {
    t += DT; if (o.path) { const [x, z] = o.path(t); p.vx = k ? (x - p.x) / DT : 0; p.vz = k ? (z - p.z) / DT : 0; p.x = x; p.z = z; if (Math.hypot(p.vx, p.vz) > 0.1) p.yaw = Math.atan2(-p.vx, -p.vz); } else p.yaw = t * 0.15;
    const a = performance.now(); O.update(DT, p); T.update(DT, t, p); r.ms += performance.now() - a; r.people = Math.max(r.people, O.count); r.cars = Math.max(r.cars, T.out);
    for (const q of O.people) {
      const w = was[q.i], on = q.i < O.count; if (k > 1 && (on !== w.on || (on && Math.hypot(q.x - w.x, q.z - w.z) > 1)) && ((on && O.view(q.x, q.z) === 2) || (w.on && O.view(w.x, w.z) === 2))) r.pops.push(`person ${q.i} ${t.toFixed(1)}`);
      if (on) { if (O.view(q.x, q.z) === 2) r.inSight++; if (q.cross >= 0 && w.cross !== q.cross) { r.crossed++; const c = W.crossings[q.cross]; if (signal(t, c.axis, c.shift).lamp !== 'red') r.red++; } if (q.cross < 0 && asphalt(q.x, q.z) > 0.05) r.asphalt++; if (q.mode === 'stay' || q.mode === 'sit') r.stops++; if (q.with && Math.hypot(q.x - q.with.x, q.z - q.with.z) > 2.5) r.alone++; for (const m of T.fleet) if (m.on && m.v > 0.4) m.body.forEach((b, i) => { if (Math.hypot(m.cx[i] - q.x, m.cz[i] - q.z) < b[1] + 0.2) r.struck.push(`${m.kind.id} and person ${q.i} at ${t.toFixed(1)}`); }); }
      w.on = on; w.x = q.x; w.z = q.z; w.cross = q.cross;
    }
    for (const m of T.fleet) {
      const w = had[m.i]; if (k > 1 && m.on !== w.on && T.view(m.on ? m.x : w.x, m.on ? m.z : w.z) === 2) r.pops.push(`${m.kind.id} ${t.toFixed(1)}`); if (m.bus && m.halt > 6.98) r.bus++;
      if (m.on) { const c = m.way[0]; if (w.on && c.turn && c !== w.lane && c.node.lit && signal(t, c.axis, c.node.shift).lamp === 'red') r.drove++; for (const q of T.fleet) if (q.i > m.i && q.on) for (let a = 0; a < m.body.length; a++) for (let b = 0; b < q.body.length; b++) if (Math.hypot(m.cx[a] - q.cx[b], m.cz[a] - q.cz[b]) < m.body[a][1] + q.body[b][1] - 0.05) r.overlaps.push(`${m.kind.id} ${q.kind.id} ${t.toFixed(1)}`);
        // its own doing only when it runs into the player, not the other way round
        for (let a = 0; a < m.body.length; a++) { const dx = p.x - m.cx[a], dz = p.z - m.cz[a], d = Math.hypot(dx, dz); if (d < m.body[a][1] + p.wide && m.v > 0.4) { const mine = (dx * m.fx + dz * m.fz) / (d || 1); if (mine > 0.3 && m.v > (p.vx * dx + p.vz * dz) / (d || 1) + 0.2) r.struck.push(`${m.kind.id} into the player ${t.toFixed(1)}`); else r.back++; } } }
      w.on = m.on; w.x = m.x; w.z = m.z; w.lane = m.way[0];
    }
  }
  r.ms /= n; r.inSight /= n; r.stops /= n; r.alone /= n; return r;
}
const fine = (name: string, r: Seen, people = 22, cars = 9) => { console.log(name, JSON.stringify({ ...r, ms: +r.ms.toFixed(2), inSight: +r.inSight.toFixed(1), stops: +r.stops.toFixed(1), alone: +r.alone.toFixed(2) })); assert.deepEqual(r.struck, []); assert.deepEqual(r.overlaps, []); assert.deepEqual(r.pops, []); assert.equal(r.red, 0, 'walked on red'); assert.equal(r.drove, 0, 'drove on red'); assert.equal(r.asphalt, 0); assert.ok(r.people <= people && r.cars <= cars, 'more than in the old town'); assert.ok(r.ms < 3, `${r.ms} ms a step`); };

test('roads: every lane lies on asphalt, right of the middle, and leads on', () => {
  let off = 0, all = 0; for (const l of N.lanes) { assert.ok(l.length > 0.5 && l.v > 1); if (!l.dead) assert.ok(l.next.length > 0); for (const n of l.next) assert.ok(Math.hypot(l.x[l.x.length - 1] - n.x[0], l.z[l.z.length - 1] - n.z[0]) < 0.6, l.road); if (l.turn) continue; for (let i = 0; i < l.x.length; i++) { all++; if (asphalt(l.x[i], l.z[i]) < 0.2 && onRoad(l.x[i], l.z[i]) < 0.2 && !(Math.abs(l.x[i]) < 2.8 && l.z[i] > -73 && l.z[i] < -50)) off++; const q = roadAt(l.x[i], l.z[i], 0); if (q && q.road.id === l.road && l.x.length > 3 && i && i < l.x.length - 1) assert.ok(q.side * ((l.x[i + 1] - l.x[i]) * q.dx + (l.z[i + 1] - l.z[i]) * q.dz) > 0, `${l.road} keeps left`); } }
  assert.ok(off / all < 0.002, `${off} of ${all} off the asphalt`); assert.equal(N.nodes.filter(n => n.lit).length, 23); assert.equal(TRIPS.length, 9); const heavy = FLEET.filter(k => k.id === 'bus' || (k.id !== 'cyclo' && VEHICLES[k.id].kind === 'car')); assert.ok(heavy.length * 3 < FLEET.length, 'mostly scooters'); assert.ok(!FLEET.some(k => k.id === 'huracan'));
});
test('pavements: no way over asphalt but at the lights, every stop has a way to it, and the ground is as high as everywhere else', () => {
  const kinds: Record<string, number> = {}; W.stops.forEach((s, i) => { const k = `${W.zoneOf(i)} ${s.kind}`; kinds[k] = (kinds[k] ?? 0) + 1; assert.ok(W.links[W.n + i].length > 0); }); console.log(W.n, 'way points', kinds, W.crossings.length, 'zebras'); assert.ok(W.crossings.length > 40 && W.tables.length > 60 && W.shelters.length >= 4);
  for (let i = 0; i < W.n; i++) for (const e of W.links[i]) if (e.cross < 0) for (let u = 0; u <= 1; u += 0.2) assert.ok(asphalt(W.x[i] + (W.x[e.to] - W.x[i]) * u, W.z[i] + (W.z[e.to] - W.z[i]) * u) < 0.7); // a sharp bend may be cut by a step; whoever walks there is kept beside the road
  for (let i = 0; i < W.n; i += 7) assert.ok(Math.abs(height(W.x[i], W.z[i]) - floorAt(W.x[i], W.z[i])) < 1e-6);
});
test('in the city, standing, on foot and on a scooter', () => {
  const a = live([1028, 136], 240); fine('standing', a); assert.ok(a.crossed > 10 && a.inSight > 4 && a.stops > 3 && a.alone < 0.1, 'too little going on');
  const b = live([1043, -60], 180, { path: t => [1043, -60 + t * 1.5] }); fine('on foot', b); assert.ok(b.inSight > 2);
  const c = live([906, -140], 58, { ride: true, path: t => [907.1, -140 + t * 8] }); fine('riding', c);
});
test('school street, old quarter, and few people by the coast road', () => { fine('school', live(place('school', 66, 6), 120)); const q = live(place('oldQuarter', 330, 6), 120); fine('quarter', q); assert.ok(q.stops > 4); fine('coast', live(place('seaEast', 500, 6), 120, { people: 8, cars: 7 }), 8, 7); });
test('phone and weakest: fewer of both', () => { fine('phone', live([1100, 100], 90, { people: 12, cars: 5 }), 12, 5); fine('low', live([978, 58], 90, { people: 6, cars: 3 }), 6, 3); });
test('corner of the old town: they give way to a player who comes in from the island road, stops there and goes on', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) for (const ride of [true, false]) { const [x0, z0] = place('palm', 770), v = ride ? 6 : 1.8, D = Math.hypot(65 - x0, -74 - z0), go = D / v, r = live([x0, z0], go * 2 + 22, { people: 0, seed, ride, path: t => { const u = Math.min(1, ((t % (go + 11)) / go)); return [x0 + (65 - x0) * u, z0 + (-74 - z0) * u]; } }); assert.deepEqual(r.struck, [], `seed ${seed} ${ride ? 'riding' : 'on foot'}`); assert.deepEqual(r.overlaps, []); assert.equal(r.drove, 0); }
});
