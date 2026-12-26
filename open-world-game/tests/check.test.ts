import test from 'node:test';
import assert from 'node:assert/strict';
import { Check, type Line } from '../src/police/check.ts';
import { Traffic, type Kind } from '../src/life/traffic.ts';
import { streets } from '../src/life/streets.ts';
import type { Guard } from '../src/police/officer.ts';

const FLEET: Kind[] = [{ id: 'wavealpha110' }, { id: 'vision110' }, { id: 'vario160' }, { id: 'vios' }, { id: 'airblade160' }, { id: 'wavealpha110' }, { id: 'vios' }, { id: 'vision110' }, { id: 'bicycle' }, { id: 'bus' }];
/** An officer without a picture. */
const officer = (x: number, z: number) => { const g = { x, z, y: 0, yaw: 0, pose: null as string | null, goal: null as { x: number; z: number } | null, motion: { speed: 0 }, face() {}, walk(dt: number) { if (!g.goal) return true; const d = Math.hypot(g.goal.x - g.x, g.goal.z - g.z); if (d < 0.25) { g.goal = null; return true; } const s = Math.min(d, 1.7 * dt); g.x += (g.goal.x - g.x) / d * s; g.z += (g.goal.z - g.z) / d * s; return false; } }; return g; };
const posts = [['crossing', 69.86, -64.6], ['town road', -7.6, -137.5]] as const;
for (const [name, x, z] of posts) test(`a stop from the whistle to the good-bye: ${name}`, () => {
  const T = new Traffic(streets(), FLEET, 7), pl = { x: x - 6, z: z + 5, vx: 0, vz: 0, yaw: 0, wide: 0.33, long: 0 }; T.most = 9; const g = officer(x, z), c = new Check(() => 0.4), said: Line[] = [], kinds = new Set<string>(); let full = 0, last = 0, hit = 0, far = 0;
  for (let t = 0; t < 600; t += 1 / 30) {
    T.update(1 / 30, t, pl); const was = c.step; const busy = c.run(1 / 30, g as unknown as Guard, T, (_w, l) => { said.push(l); }, () => {}, () => {});
    if (c.who) { const m = c.who; assert.ok(!(m as { bus?: boolean }).bus, 'no bus'); kinds.add(m.car ? 'car' : 'bike'); if (c.step && c.step !== 'flag' && c.step !== 'off') { assert.ok(m.v < 0.1, 'stands while spoken to'); if (c.step !== 'walk') far = Math.max(far, Math.hypot(m.x - g.x, m.z - g.z)); } for (const q of T.fleet) if (q.on && q !== m && Math.hypot(q.x - m.x, q.z - m.z) < q.half + m.half) hit++; }
    if (was === 'off' && !c.step) { full++; assert.deepEqual(said.slice(last).map(l => (['fine', 'papers', 'mirror', 'lamp'].includes(l) ? 'found' : l)).filter(l => !['bye', 'thanks', 'sorry', 'found'].includes(l)), ['halt', 'ask', 'here', 'read']); assert.equal(T.fleet.filter(q => q.pull).length, 0, 'let go'); } if (was && !c.step && was !== 'off') console.log(name, 'broke off at', was, 't', t.toFixed(0), 'on', T.fleet.filter(q => q.on).length); if (was && !c.step) last = said.length; if (!busy && !c.step) { g.goal = { x, z }; g.walk(1 / 30); }
  }
  console.log(name, 'stops', c.stops, 'whole', full, [...kinds].join(), 'reach', far.toFixed(2)); assert.ok(full >= (name === 'crossing' ? 2 : 5), `whole stops: ${full}`); assert.ok(full >= c.stops * 0.6, 'most of them end well'); assert.equal(hit, 0, 'nobody drives through them'); assert.ok(far < 2.2);
});
test('gone or called away: nobody is left standing', () => { let let_go = 0; const m = { i: 0, on: true, x: 0, z: 0, fx: 0, fz: -1, v: 0, half: 0.4, car: false, tail: 1, pull: {}, heed: 0 }, S = { flag: () => m, release: () => { let_go++; }, parked: () => true }, c = new Check(() => 0.5), g = officer(2, 0) as unknown as Guard; c.wait = 0; assert.ok(c.run(0.1, g, S, () => {}, () => {}, () => {})); c.end(S); assert.equal(let_go, 1); assert.equal(c.step, null); c.wait = 0; c.run(0.1, g, S, () => {}, () => {}, () => {}); m.on = false; assert.equal(c.run(0.1, g, S, () => {}, () => {}, () => {}), false); assert.equal(let_go, 2); });
