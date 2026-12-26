/** What stands beside the roads of the open country: places to stop, kilometre posts, crash barriers round the outside of bends, reflector posts, LED lamps, blue direction signs. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { DISTRICTS, PLACES, READY, ROADS, SITES, SQUARE, along, eachRoad, onBridge, placeNear, settledAt, type Place, type Road } from './plan.ts';
import { Signs, type Look } from '../town/signs.ts';
import { heightAt } from '../core/ground.ts';
import { lampsAt } from '../env/lights.ts';
import { claimed, register, toMouth } from './squares.ts';
import { KINDS, STOPS_AT, stopModel, stopSigns, type Kind } from './stops.ts';

export const THINGS = ['rail', 'railFrom', 'railTo', 'post', 'lamp', 'legs', 'legsBig', 'km', 'h', 'mirror'] as const;
export type Thing = (typeof THINGS)[number] | Kind;
export interface Put { kind: Thing; x: number; y: number; z: number; /** its front looks along (sin, cos) of this */ ry: number }
export interface Line { arrow: 'ahead' | 'left' | 'right'; vi: string; en: string; /** hundreds of metres, as signs do */ far: string }
export interface Board { x: number; y: number; z: number; ry: number; w: number; h: number; lines: Line[] }

/** Radius below which a bend gets a barrier. */
const BEND = 190, RAIL = 4;
const REACH = [130, 230, 380];
/** Stops are seen so many times further than the rest. */
const BEYOND = 1.9, STOP = new Set<string>(KINDS);
let made: { puts: Put[]; boards: Board[]; solid: Collider[]; stones: Stone[] } | undefined;
/** A kilometre post: what stands on it. */
interface Stone { x: number; y: number; z: number; ry: number; a: string; b: string }

/** Is this spot free of every road, of streets that open here and of ground somebody has taken? */
function free(r: Road, x: number, z: number, gap: number): boolean {
  let ok = !settledAt(x, z, 4) && !claimed(x, z, 1) && Math.hypot(x, z + 100) > 82 && toMouth(x, z, 12) > 4;
  if (ok) eachRoad(x, z, (o, i, t, d) => { if (d < o.half[i] + (o.half[i + 1] - o.half[i]) * t + (o === r ? 0.45 : gap)) ok = false; });
  return ok;
}
const bend = (r: Road, s: number): number => { const a = along(r, Math.max(0, s - 12)), b = along(r, Math.min(r.length, s + 12)); return Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz) / 24; };
/** A mountain road has a barrier wherever the land drops away beside it. */
const falls = (r: Road, s: number, side: number): boolean => { const h = along(r, s).half, y = along(r, s).y; return [7, 12].some(d => { const p = along(r, s, side * (h + d)); return heightAt(p.x, p.z) < y - d * 0.24; }); };
/** Roads named after a place that is still to be built are not named on signs either. */
const LEADS: Record<string, string> = { airport: 'airport', stadium: 'stadium', port: 'docks', fishing: 'fishing', beach: 'beach', mangrove: 'mangrove', oldQuarter: 'oldQuarter', avenue: 'city', snow: 'snowflake' };
const UNBUILT = { has: (id: string) => id in LEADS && !READY.has(LEADS[id]) };
const isSpot = (p: Place) => p.kind === 'spot' && READY.has(p.id);

/** The first place one comes to along `r` from `s` in direction `way`, and how far it is. */
function ahead(r: Road, s: number, way: 1 | -1, not: Place | undefined): { place: { vi: string; en: string }; far: number } | undefined {
  let area: { place: Place; far: number } | undefined;
  for (let q = s + way * 30; q > 0 && q < r.length; q += way * 20) {
    const p = along(r, q), far = Math.abs(q - s); let near = placeNear(p.x, p.z); if (near?.kind === 'area') { if (near !== not) area ??= { place: near, far }; near = undefined; }
    near ??= PLACES.find(o => isSpot(o) && Math.hypot(o.x - p.x, o.z - p.z) < 70); if (near && near !== not) return { place: near, far };
  }
  const end = way > 0 ? 1 : 0, on = r.joins.find(j => j.end === end); return area ?? (on && !UNBUILT.has(ROADS[on.to].id) ? { place: ROADS[on.to], far: way > 0 ? r.length - s : s } : undefined);
}
const metres = (m: number) => { const h = Math.max(1, Math.round(m / 100)); return h < 10 ? `${h * 100} m` : `${String(h / 10).replace('.', ',')} km`; };

export function wayside() {
  if (made) return made; const puts: Put[] = [], boards: Board[] = [], solid: Collider[] = [], stones: Stone[] = []; made = { puts, boards, solid, stones };
  for (const s of STOPS_AT) puts.push({ kind: s.kind, x: s.x, y: s.y, z: s.z, ry: s.rot });
  const facing = (dx: number, dz: number) => Math.atan2(dx, dz), towns = [...DISTRICTS, ...SITES].filter(t => READY.has(t.id));
  for (const r of ROADS) {
    const main = r.kind === 'main', rails: Record<string, Set<number>> = { '-1': new Set(), 1: new Set() };
    for (const side of [-1, 1] as const) {
      const on: number[] = []; const n = Math.floor(r.length / RAIL);
      for (let i = 4; i < n - 4; i++) { const s = (i + 0.5) * RAIL, k = bend(r, s); if (r.id === 'summit' ? !falls(r, s, side) : Math.abs(k) < 1 / BEND || Math.sign(k) === side || onBridge(r, s, 5)) continue; on.push(i); }
      // runs shorter than 24 m are left out, small gaps closed
      let run: number[] = []; const put = () => {
        if (run.length >= 6) for (let q = 0; q < run.length; q++) {
          const i = run[q], s = (i + 0.5) * RAIL, h = along(r, s).half + 1.05, a = along(r, s - RAIL / 2, side * h), b = along(r, s + RAIL / 2, side * h), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, l = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l;
          rails[side].add(i); const ry = facing(side * dz, -side * dx), last = q === 0 || q === run.length - 1; puts.push({ kind: !last ? 'rail' : (q === 0) === (side > 0) ? 'railTo' : 'railFrom', x, y: (a.y + b.y) / 2, z, ry });
          if (!last) solid.push({ t: 'b', x, z, hx: l / 2 + 0.05, hz: 0.1, rot: Math.atan2(-dz, dx), top: 0.8 });
        }
        run = [];
      };
      for (const i of on) {
        const s = (i + 0.5) * RAIL, h = along(r, s).half + 1.05, a = along(r, s - RAIL / 2, side * h), b = along(r, s + RAIL / 2, side * h), m = 0.25, ok = [0, m, 2 * m, 3 * m, 1].every(t => free(r, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 3));
        if (run.length && (i - run[run.length - 1] > 1 || !ok)) put(); if (ok) run.push(i);
      }
      put();
    }
    for (const end of [0, 1] as const) { // a road that simply stops in open country has a barrier across its end
      if (r.joins.some(j => j.end === end)) continue; const p = along(r, end ? r.length : 0), way = end ? 1 : -1, dx = p.dx * way, dz = p.dz * way, x = p.x + dx * 1.4, z = p.z + dz * 1.4; if (settledAt(x, z, 20) || claimed(x, z, 12) || toMouth(x, z, 12) < 12 || Math.hypot(x, z + 100) < 110) continue;
      const n = Math.ceil((p.half * 2) / RAIL), ry = facing(-dx, -dz); for (let i = -1; i <= n; i++) { const u = (i - (n - 1) / 2) * RAIL, X = x - dz * u, Z = z + dx * u; puts.push({ kind: i < 0 ? 'railFrom' : i === n ? 'railTo' : 'rail', x: X, y: heightAt(X, Z), z: Z, ry }); if (i >= 0 && i < n) solid.push({ t: 'b', x: X, z: Z, hx: RAIL / 2 + 0.05, hz: 0.1, rot: ry, top: 0.8 }); }
    }
    for (let m = 500; m < r.length - 60; m += 500) for (const e of [0, 6, -6, 14, -14, 24]) { // a post every half kilometre, counted from the start of the road
      const s = m + e, side = main ? 1 : -1, p = along(r, s), q = along(r, s, side * (p.half + 1.0)); if (onBridge(r, s, 5) || rails[side].has(Math.floor(s / RAIL)) || !free(r, q.x, q.z, 2)) continue;
      const ry = facing(p.dx, p.dz); puts.push({ kind: 'km', x: q.x, y: q.y, z: q.z, ry }); stones.push({ x: q.x, y: q.y, z: q.z, ry, a: `Km ${Math.floor(m / 1000)}${m % 1000 ? `+${m % 1000}` : ''}`, b: r.vi.replace(/^(Đường|Đại lộ|Quốc lộ|Phố) /, '') }); solid.push({ t: 'c', x: q.x, z: q.z, r: 0.24, top: 1 }); break;
    }
    for (let m = 100; m < r.length - 40; m += 100) if (m % 500) for (const e of [0, 4, -4, 9]) { // cọc H: a small one every hundred metres between them
      const s = m + e, side = main ? 1 : -1, p = along(r, s), q = along(r, s, side * (p.half + 0.95)); if (onBridge(r, s, 5) || rails[side].has(Math.floor(s / RAIL)) || !free(r, q.x, q.z, 1.6)) continue;
      const ry = facing(p.dx, p.dz); puts.push({ kind: 'h', x: q.x, y: q.y, z: q.z, ry }); stones.push({ x: q.x, y: q.y, z: q.z, ry, a: `H${(m / 100) % 10}`, b: '' }); break;
    }
    for (let s = 15, from = -1, way = 0; s < r.length - 15; s += 3) { // gương cầu: a round mirror on the outside of every blind bend
      const k = bend(r, s), sharp = Math.abs(k) > 1 / 32; if (sharp && from < 0) { from = s; way = Math.sign(k); } if (sharp || from < 0) continue; const m = (from + s) / 2, p = along(r, m), q = along(r, m, -way * (p.half + 1.5)); from = -1;
      if (!free(r, q.x, q.z, 2) || puts.some(o => o.kind === 'mirror' && Math.hypot(o.x - q.x, o.z - q.z) < 40)) continue; puts.push({ kind: 'mirror', x: q.x, y: q.y, z: q.z, ry: facing(p.dz * -way, -p.dx * -way) }); solid.push({ t: 'c', x: q.x, z: q.z, r: 0.08, top: 3 });
    }
    const step = main ? 40 : 50; for (let s = 20, i = 0; s < r.length - 12; s += step, i++) for (const side of [-1, 1] as const) {
      if (onBridge(r, s, 4) || rails[side].has(Math.floor(s / RAIL))) continue; const p = along(r, s), q = along(r, s, side * (p.half + 0.85)); if (!free(r, q.x, q.z, 1.5)) continue; puts.push({ kind: 'post', x: q.x, y: q.y, z: q.z, ry: facing(p.dx, p.dz) });
    }
    for (let s = 30, i = 0; s < r.length - 20; s += 34, i++) {
      const side = i & 1 ? 1 : -1, p = along(r, s), q = along(r, s, side * (p.half + 1.35)); if (onBridge(r, s, 4) || !free(r, q.x, q.z, 1.8)) continue;
      if (Math.hypot(q.x, q.z + 100) > 460 && !towns.some(t => Math.hypot(q.x - t.x, q.z - t.z) < Math.hypot(t.hx, t.hz) + 90)) continue;
      puts.push({ kind: 'lamp', x: q.x, y: q.y, z: q.z, ry: facing(side * p.dz, -side * p.dx) }); solid.push({ t: 'c', x: q.x, z: q.z, r: 0.13, top: 9 });
    }
    // signs: where one leaves a place, and before every road that turns off
    const sign = (s: number, way: 1 | -1, lines: Line[]) => {
      const p = along(r, s), sizes = main ? [5, 4] : [4, 3.3]; // big enough to read from a moving bike; a smaller one only where there is no room
      for (const w of sizes) for (const e of [0, 12, -12, 24, -24]) { const h = lines.length > 1 ? w / SHAPE : w * 0.3, leg = (w > 4.5 ? 5 : 4) * 0.32, t = s + e * way, o = along(r, t, way * (p.half + 0.75 + w / 2)); if (t < 4 || t > r.length - 4 || onBridge(r, t, 6) || rails[way].has(Math.floor(t / RAIL)) || !free(r, o.x, o.z, 2.5 + w / 2) || puts.some(q => Math.abs(q.x - o.x) + Math.abs(q.z - o.z) < 2 + w / 2 && q.kind !== 'post') || boards.some(b => Math.hypot(b.x - o.x, b.z - o.z) < 16)) continue;
        const ry = facing(-way * p.dx, -way * p.dz), y = o.y; boards.push({ x: o.x, y: y + 2.1 + h / 2, z: o.z, ry, w, h, lines }); puts.push({ kind: w > 4.5 ? 'legsBig' : 'legs', x: o.x, y, z: o.z, ry }); for (const k of [-1, 1]) solid.push({ t: 'c', x: o.x + Math.cos(ry) * k * leg, z: o.z - Math.sin(ry) * k * leg, r: 0.08, top: 3 }); return; }
    };
    const line = (arrow: Line['arrow'], to: ReturnType<typeof ahead>, more = 0): Line | undefined => to && { arrow, vi: to.place.vi, en: to.place.en, far: metres(to.far + more) };
    const me = ROADS.indexOf(r), turns = ROADS.flatMap(o => o.joins.filter(j => j.to === me).map(j => ({ o, j })));
    for (const way of [1, -1] as const) {
      for (const { o, j } of turns) {
        const s = j.s - way * (main ? 62 : 44); if (s < 8 || s > r.length - 8) continue; const here = along(r, j.s), out = along(o, j.end ? o.length - 25 : 25), right = ((out.x - here.x) * -here.dz + (out.z - here.z) * here.dx) * way > 0, at = placeNear(here.x, here.z);
        const on = ahead(r, s, way, at); let off = ahead(o, j.end ? o.length : 0, j.end ? -1 : 1, at); if (!off || off.place.vi === on?.place.vi) off = UNBUILT.has(o.id) ? undefined : { place: o, far: 0 };
        const lines = [line('ahead', on), line(right ? 'right' : 'left', off, Math.abs(j.s - s))].filter(l => !!l); if (lines.length) sign(s, way, lines);
      }
      const s = way > 0 ? 34 : r.length - 34, p = along(r, way > 0 ? 0 : r.length), l = line('ahead', ahead(r, s, way, placeNear(p.x, p.z))); if (l && r.length > 160) sign(s, way, [l]);
    }
  }
  return made;
}
/** What is solid in a square. */
register({ id: 'wayside', radius: 40, make: sq => { const c = wayside().solid.filter(o => sq.holds(o.x, o.z)); return c.length ? { colliders: c } : null; } });

const STEEL = 0xbdbbb4;
/** For whoever sets up more signs: the free spot on the right-hand verge `s` metres along a road, for those who drive with it (way 1) or against it (way -1); `ry` is where its front looks, towards the drivers. Null on bridges, in towns, on taken ground, where another road meets, and within 6 m of what already stands there. */
export function verge(r: Road, s: number, way: 1 | -1 = 1, off = 1.1): { x: number; y: number; z: number; ry: number } | null {
  if (s < 2 || s > r.length - 2 || onBridge(r, s, 4)) return null; const p = along(r, s), q = along(r, s, way * (p.half + off)); if (!free(r, q.x, q.z, 1.5)) return null;
  for (const o of wayside().puts) if (o.kind !== 'post' && Math.abs(o.x - q.x) < 6 && Math.abs(o.z - q.z) < 6 && Math.hypot(o.x - q.x, o.z - q.z) < 6) return null;
  return { x: q.x, y: heightAt(q.x, q.z), z: q.z, ry: Math.atan2(-way * p.dx, -way * p.dz) };
}
/** The models, all standing on y = 0 with their front towards +Z. */
export function model(kind: (typeof THINGS)[number], tier: number): THREE.BufferGeometry {
  const k = new Kit(() => 0, tier ? 1 : 0.5, 5); k.lean = true; const zinc = () => k.mat(L.plain, STEEL, { metal: 0.15, rough: 0.8, weather: 2, vary: 0.03 });
  if (kind === 'rail' || kind === 'railFrom' || kind === 'railTo') { // the ends run down into the ground and away from the road
    const W: [number, number][] = [[0.455, 0.0], [0.485, 0.075], [0.55, 0.08], [0.6, 0.005], [0.65, 0.08], [0.715, 0.075], [0.745, 0.0]], end = kind !== 'rail', way = kind === 'railTo' ? 1 : -1, seg = end ? 5 : 1;
    zinc().sheet(W.length - 1, seg, (u, v): V3 => { const w = W[Math.round(u * (W.length - 1))], r = way > 0 ? v : 1 - v, e = end ? r * r : 0; return [(v - 0.5) * (RAIL + 0.06), w[0] - e * 0.62, w[1] + 0.06 - e * 0.45]; }, { two: true });
    for (const x of end ? [-1.98 * way] : [-1.98, 0]) { zinc().box(0.07, 0.95, 0.11, x, 0.24, -0.04, { b: 0 }); k.box(0.1, 0.18, 0.09, x, 0.6, 0.03, { b: 0 }); }
    if (!end) for (const f of [1, -1]) { k.mat(L.plain, f > 0 ? 0xffb52a : 0xd8382a, { glow: 0.16, weather: 0, vary: 0 }).box(0.018, 0.075, 0.085, f * 0.012, 0.8, 0.08, { b: 0 }); }
  } else if (kind === 'post') {
    k.mat(L.plain, 0xf2f1ea, { weather: 3, vary: 0.02 }).box(0.115, 1.12, 0.05, 0, 0.44, 0, { b: 0.012 }); k.mat(L.plain, 0x1c1e20, { weather: 0 }).box(0.118, 0.2, 0.053, 0, 0.84, 0, { b: 0 });
    for (const f of [1, -1]) k.mat(L.plain, f > 0 ? 0xffb52a : 0xf4f6f2, { glow: 0.2, weather: 0, vary: 0 }).box(0.05, 0.14, 0.006, 0, 0.84, f * 0.029, { b: 0 });
  } else if (kind === 'km') { // concrete with a round red head, as on every highway
    k.mat(L.plaster, 0xf1efe6, { weather: 3, vary: 0.02 }).box(0.48, 0.9, 0.2, 0, 0.27, 0, { b: 0.012 }); const n = tier ? 9 : 6; k.mat(L.paint, 0xc8281e, { weather: 2, vary: 0.02 }).poly(Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = (i / n) * Math.PI; return [Math.cos(a) * 0.24, 0.72 + Math.sin(a) * 0.24]; }), 0.2, { b: 0.008, back: true });
  } else if (kind === 'h') { k.mat(L.plaster, 0xf1efe6, { weather: 3, vary: 0.02 }).box(0.2, 0.5, 0.14, 0, 0.1, 0, { b: tier ? 0.008 : 0 }); k.mat(L.paint, 0xc8281e, { weather: 2, vary: 0.02 }).box(0.202, 0.12, 0.142, 0, 0.4, 0, { b: tier ? 0.008 : 0 });
  } else if (kind === 'mirror') { // bulging glass in an orange ring, tilted a little down to the road
    const n = tier ? 14 : 8, orange = () => k.mat(L.metal, 0xe0601c, { metal: 0.2, weather: 1, vary: 0 }); orange().cyl([0, -0.3, -0.1], [0, 2.75, -0.1], 0.04, 0.04, 6, false); k.push(0, 2.4, 0, 0, 0.12); orange().cyl([0, 0, -0.09], [0, 0, 0.0], 0.47, 0.47, n); k.mat(L.metal, 0xb9cfdd, { metal: 0.9, rough: 0.12, weather: 0, vary: 0 }).sheet(n, 3, (u, v): V3 => { const a = u * 6.2832, q = v * 0.42; return [Math.cos(a) * q, Math.sin(a) * q, 0.09 - 0.45 * q * q]; }, { two: true }); k.mat(L.metal, 0xe0601c, { metal: 0.2, weather: 1, vary: 0 }).box(0.8, 0.03, 0.3, 0, 0.5, 0.08, { b: 0 }); k.pop();
  } else if (kind === 'lamp') {
    const n = tier ? 10 : 6; k.mat(L.plaster, 0xb9b5aa, { weather: 5 }).box(0.5, 0.5, 0.5, 0, -0.17, 0, { b: 0.02 }); zinc().cyl([0, 0.08, 0], [0, 0.11, 0], 0.2, 0.2, n); k.cyl([0, 0.1, 0], [0, 8.2, 0], 0.095, 0.052, n, false);
    k.tube([[0, 8.1, 0], [0, 8.55, 0.12], [0, 8.78, 0.55], [0, 8.86, 1.5]], 0.034, n - 2); k.mat(L.plain, 0x3a4044, { rough: 0.5, weather: 1 }).box(0.3, 0.06, 0.72, 0, 8.87, 1.72, { b: 0.02 }); k.box(0.2, 0.05, 0.3, 0, 8.92, 1.62, { b: 0 });
    k.mat(L.plain, 0xf6fbff, { glow: 0.22, weather: 0, vary: 0 }).box(0.24, 0.012, 0.52, 0, 8.835, 1.76, { b: 0 }); k.mat(L.plain, 0x5a6266, { weather: 1 }).box(0.09, 0.3, 0.02, 0, 0.95, 0.088, { b: 0 });
  } else {
    const big = kind === 'legsBig', w = big ? 5 : 4; for (const s of [-1, 1]) zinc().cyl([s * w * 0.32, -0.2, -0.09], [s * w * 0.32, 2.75, -0.09], big ? 0.075 : 0.06, big ? 0.075 : 0.06, 8);
  }
  return k.build();
}

const BLUE = '#1b74b8', WHITE = '#f7faff';
/** Names as the boards in Vietnam write them: capitals, a town (thị trấn) short. */
const official = (t: string) => t.replace(/^Thị trấn /, 'TT. ').toUpperCase();
/** Letters on road boards are narrow. */
const NARROW = 0.84;
/** A long name is broken where its two halves are most alike. */
export function halves(t: string): string[] { if (t.length < 15) return [t]; let best = [t], d = 99; for (let i = t.indexOf(' '); i > 0; i = t.indexOf(' ', i + 1)) { const e = Math.abs(t.length - 1 - 2 * i); if (e < d) { d = e; best = [t.slice(0, i), t.slice(i + 1)]; } } return best; }
type Spot = [u0: number, v0: number, u1: number, v1: number];
/** Sizes on a board, in heights of a board with two directions (100 of 160 by 100 cm): a name over the whole width, a name at the side, a distance, the drawn road. */
const TOP = [1.5, 0.19], SIDE = [0.84, 0.3], FAR = [0.42, 0.105], DRAWN = [1.06, 0.66], SHAPE = 1.6;
/** All boards share one picture: every name, distance and drawn road is painted once and put together on the boards, as on sign I.414 of the Vietnamese rules. */
async function paint(boards: Board[], size: number, aniso: number): Promise<{ map: THREE.CanvasTexture; at(k: string): Spot }> {
  await document.fonts.load('700 40px "Be Vietnam Pro"', 'Đèn Lồng Phở').catch(() => {});
  const H = Math.floor((size - 8) / 3 / TOP[0]), jobs: { k: string; w: number; h: number; draw(w: number, h: number): void }[] = [], c = document.createElement('canvas'), g = c.getContext('2d')!, spots = new Map<string, Spot>(), add = (k: string, s: number[], draw: (w: number, h: number) => void) => { if (!jobs.some(j => j.k === k)) jobs.push({ k, w: Math.floor(s[0] * H), h: Math.floor(s[1] * H), draw }); };
  const fit = (t: string, x: number, y: number, s: number, w: number) => { do { g.font = `700 ${s}px "Be Vietnam Pro", sans-serif`; s *= 0.97; } while (g.measureText(t).width * NARROW > w); g.save(); g.translate(x, y); g.scale(NARROW, 1); g.fillText(t, 0, 0); g.restore(); };
  const all = boards.flatMap(b => b.lines.map((l, i) => ({ l, side: i > 0 || b.lines.length < 2 })));
  for (const { l, side } of all) if (!side) add(`top ${l.vi}`, TOP, (w, h) => fit(official(l.vi), w / 2, h * 0.56, h * 0.82, w * 0.98));
  for (const { l, side } of all) if (side) add(`side ${l.vi}`, SIDE, (w, h) => { const two = halves(official(l.vi)); if (two.length < 2) fit(two[0], w / 2, h * 0.7, h * 0.52, w * 0.98); else two.forEach((t, i) => fit(t, w / 2, h * (0.27 + i * 0.48), h * 0.46, w * 0.98)); });
  for (const { l } of all) add(l.far, FAR, (w, h) => fit(l.far.replace(' km', ' Km'), w / 2, h * 0.53, h * 0.95, w * 0.98));
  const tip = (x: number, y: number, a: number, q: number) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(q * 0.62, q); g.lineTo(-q * 0.62, q); g.fill(); g.restore(); };
  add('drawn', DRAWN, (w, h) => { const q = H * 0.17, x = w - q * 0.72, t = H * 0.085; g.fillRect(x - t / 2, q * 0.9, t, h); g.fillRect(q * 0.9, h * 0.74 - t * 0.42, x - q * 0.9, t * 0.84); tip(x, 0, 0, q); tip(0, h * 0.74, -Math.PI / 2, q * 0.9); });
  for (const [k, a] of [['ahead', 0], ['right', Math.PI / 2], ['left', -Math.PI / 2]] as const) add(k, [0.36, 0.36], (w, h) => { g.translate(w / 2, h / 2); g.rotate(a); tip(0, -h * 0.46, 0, h * 0.46); g.fillRect(-h * 0.1, -h * 0.05, h * 0.2, h * 0.5); });
  add('blank', [0.05, 0.05], () => undefined);
  let x = 0, y = 0, tall = 0; const at = jobs.map(j => { if (x + j.w > size) { x = 0; y += tall + 2; tall = 0; } const o = [x, y]; x += j.w + 2; tall = Math.max(tall, j.h); return o; }); c.width = size; c.height = Math.ceil((y + tall) / 4) * 4; g.fillStyle = BLUE; g.fillRect(0, 0, c.width, c.height);
  jobs.forEach((j, i) => { const [a, b] = at[i], e = 1; g.save(); g.beginPath(); g.rect(a, b, j.w, j.h); g.clip(); g.translate(a, b); g.fillStyle = WHITE; g.textAlign = 'center'; g.textBaseline = 'middle'; j.draw(j.w, j.h); g.restore(); spots.set(j.k, [(a + e) / c.width, 1 - (b + j.h - e) / c.height, (a + j.w - e) / c.width, 1 - (b + e) / c.height]); });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso; return { map, at: k => spots.get(k)! };
}

export class Wayside {
  readonly group = new THREE.Group(); private batch: THREE.BatchedMesh; private ids: number[] = []; private geo: Record<string, number> = {}; private near: number; private at = new THREE.Vector3(1e9, 0, 0); private reach: number; private cells = new Map<number, Put[]>(); private own: { dispose(): void }[] = []; private gone = false;
  constructor(mat: THREE.Material, tier: number) {
    this.group.name = 'wayside'; this.reach = REACH[tier]; this.near = [34, 55, 85][tier]; const all = [...THINGS, ...KINDS, ...KINDS.map(t => `${t} far`)], g = [...THINGS.map(t => model(t, tier)), ...KINDS.map(t => stopModel(t, tier, false)), ...KINDS.map(t => stopModel(t, tier, true))], sum = (f: (g: THREE.BufferGeometry) => number) => g.reduce((a, q) => a + f(q), 0); const room = [220, 420, 900][tier];
    const b = this.batch = new THREE.BatchedMesh(room, sum(q => q.attributes.position.count), sum(q => q.index!.count), mat); b.name = 'wayside'; b.sortObjects = false; b.castShadow = tier > 0; b.receiveShadow = true; b.frustumCulled = false; b.matrixAutoUpdate = false;
    all.forEach((t, i) => { this.geo[t] = b.addGeometry(g[i]); g[i].dispose(); }); for (let i = 0; i < room; i++) { const id = b.addInstance(this.geo.post); b.setVisibleAt(id, false); this.ids.push(id); }
    for (const p of wayside().puts) { const k = this.key(Math.floor(p.x / SQUARE), Math.floor(p.z / SQUARE)), l = this.cells.get(k); if (l) l.push(p); else this.cells.set(k, [p]); }
    lampsAt('road', 'road', wayside().puts.filter(p => p.kind === 'lamp').map(p => ({ x: p.x, y: p.y, z: p.z, rot: p.ry })));
    this.group.add(b); void this.boards(tier); void this.texts(tier);
  }
  /** The boards of the stops and the numbers on the kilometre posts. */
  private async texts(tier: number) {
    const sg = new Signs(tier ? 2048 : 1024, undefined, true), k = new Kit(() => 0), look: Look = { bg: '#f1efe6', ink: '#1d1d1b', sub: '#1d1d1b' }; stopSigns(sg, k);
    for (const s of wayside().stones) for (const t of [0, Math.PI]) { k.push(s.x, s.y, s.z, s.ry + t); s.b ? sg.face(k, 0.42, 0.26, 0, 0.44, 0.103, s.a, s.b, look) : sg.face(k, 0.17, 0.1, 0, 0.24, 0.073, s.a, '', look); k.pop(); }
    const m = await sg.build(tier ? 8 : 4), mat = m.material as THREE.MeshStandardMaterial; if (this.gone) { m.geometry.dispose(); mat.map?.dispose(); mat.dispose(); return; }
    m.name = 'stop signs'; m.matrixAutoUpdate = false; m.receiveShadow = tier > 0; this.own.push(m.geometry, mat); if (mat.map) this.own.push(mat.map); this.group.add(m);
  }
  private key(i: number, j: number) { return (i + 256) * 512 + j + 256; }
  private async boards(tier: number) {
    const B = wayside().boards, { map, at } = await paint(B, tier ? 2048 : 1536, tier ? 16 : 8), blank = at('blank'), pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = []; if (this.gone) { map.dispose(); return; }
    B.forEach(b => {
      const c = Math.cos(b.ry), s = Math.sin(b.ry), quad = (x0: number, x1: number, y0: number, y1: number, z: number, t: number[], shade: number[], back = false) => { const i = pos.length / 3; for (const [q, r] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = q ? x1 : x0, y = r ? y1 : y0; pos.push(b.x + x * c + z * s, b.y + y, b.z - x * s + z * c); nor.push(back ? -s : s, 0, back ? -c : c); uv.push(t[q * 2], t[r * 2 + 1]); col.push(...shade); } if (back) idx.push(i, i + 2, i + 1, i, i + 3, i + 2); else idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
      const w = b.w / 2, h = b.h / 2, e = 0.045, mid = [(blank[0] + blank[2]) / 2, (blank[1] + blank[3]) / 2], solid = [mid[0], mid[1], mid[0], mid[1]];
      quad(-w, w, -h, h, 0, solid, [22, 6, 2.2]); quad(-w + e, w - e, -h + e, h - e, 0.006, solid, [1, 1, 1]); quad(-w, w, -h, h, -0.03, solid, [12, 1.7, 0.75], true); // white rim, blue field, grey back
      const H = b.w / SHAPE, on = [1, 1, 1], put = (k: string, s: number[], x: number, y: number, z = 0.012, flip = false, big = 1) => { const [u0, v0, u1, v1] = at(k), p = s[0] * H * big / 2, q = s[1] * H * big / 2; quad(x * H - p, x * H + p, y * H - q, y * H + q, z, flip ? [u1, v0, u0, v1] : [u0, v0, u1, v1], on); }, [l, m] = b.lines;
      if (!m) { put(l.arrow, [0.36, 0.36], 0.56, 0); put(`side ${l.vi}`, SIDE, -0.2, 0.06, 0.012, false, 1.16); put(l.far, FAR, -0.2, -0.165, 0.016); return; } // one direction: name and arrow
      const f = m.arrow === 'right' ? -1 : 1; put(`top ${l.vi}`, TOP, 0, 0.385); put(l.far, FAR, 0, 0.25, 0.016); put('drawn', DRAWN, f * -0.06, -0.15, 0.012, f < 0); put(`side ${m.vi}`, SIDE, f * -0.33, 0.035, 0.018); put(m.far, FAR, f * -0.33, -0.175, 0.016); // the road drawn, names at the points of its arrows
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.45 }), o = new THREE.Mesh(g, m); o.name = 'direction signs'; o.receiveShadow = tier > 0; o.matrixAutoUpdate = false; this.own.push(g, m, map); this.group.add(o);
  }
  update(eye: THREE.Vector3) {
    if (Math.hypot(eye.x - this.at.x, eye.z - this.at.z) < 16) return; this.at.copy(eye); const n = Math.ceil(this.reach * BEYOND / SQUARE), ci = Math.floor(eye.x / SQUARE), cj = Math.floor(eye.z / SQUARE), near: { p: Put; d: number }[] = [];
    for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) for (const p of this.cells.get(this.key(i, j)) ?? []) { const d = Math.hypot(p.x - eye.x, p.z - eye.z); if (d < this.reach * (p.kind === 'post' || p.kind === 'km' || p.kind === 'h' ? 0.6 : p.kind === 'lamp' ? 1.3 : STOP.has(p.kind) ? BEYOND : 1)) near.push({ p, d }); }
    if (near.length > this.ids.length) near.sort((a, b) => a.d - b.d); const M = new THREE.Matrix4();
    this.ids.forEach((id, i) => { const o = near[i]?.p, far = o && STOP.has(o.kind) && near[i].d > this.near; this.batch.setVisibleAt(id, !!o); if (!o) return; M.makeRotationY(o.ry).setPosition(o.x, o.y, o.z); this.batch.setGeometryIdAt(id, this.geo[far ? `${o.kind} far` : o.kind]); this.batch.setMatrixAt(id, M); });
  }
  dispose() { this.gone = true; this.batch.dispose(); for (const o of this.own) o.dispose(); this.group.removeFromParent(); }
}
