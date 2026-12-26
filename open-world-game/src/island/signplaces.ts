/** Which road sign stands where, on every road of the island and in the town, and the squares that put them up. The faces are in town/roadsigns.ts. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { ISLAND } from '../core/config.ts';
import { floorAt } from '../core/ground.ts';
import { Kit } from '../world/kit.ts';
import { SignFaces, TOWNS, paintSigns, signMaterial, type Plate, type SignPlace } from '../town/roadsigns.ts';
import { HALF, ROADS, along, type Road } from './plan.ts';
import { register, type Host } from './squares.ts';
import { verge, wayside } from './wayside.ts';
import { VIEW } from './woods.ts';

/** Speed limits as the police know them (police/place.ts): km/h, where the post stands, and the way one drives past it. */
export const LIMITS: readonly (readonly [number, number, number, number, number])[] = [
  [80, 1200.8, 424.5, 0.12, 0.99], [60, 1004.0, 812.3, 0, 1], [60, 1020.4, 813.2, 0.83, 0.56], [50, 1215.7, 419.1, -0.12, -0.99], [60, 112.3, 544.3, -0.59, -0.81], [60, -285.9, 581.3, -0.11, 0.99],
  [60, -636.9, 448.9, 0.06, -1], [60, -1064.0, 315.1, -0.49, -0.87], [60, -1713.4, 54.8, -1, -0.07], [80, 1044.7, -226.6, -0.9, -0.43], [60, 966.1, -283.8, -0.86, -0.52], [50, 1037.0, -213.1, 0.9, 0.44],
  [60, 301.3, 1023.0, 0.48, 0.88], [60, -55.8, 1341.8, 0.56, 0.83], [60, -618.6, 1457.6, -0.25, -0.97], [60, -1598.7, 902.8, 1, -0], [80, 691.9, 110.4, -0.98, -0.2], [60, 467.6, 93.4, -0.1, 0.99],
  [50, 708.6, 130.0, 0.97, 0.23], [50, 108.4, -77.6, -1, -0.1], [80, 97.6, -67.4, 1, -0.03], [50, -94.5, -67.4, 0.99, -0.15], [80, -99.2, -75.7, -0.99, 0.14],
  [40, 350.7, 282.9, 0.06, -1], [80, 335.2, 281.9, -0.06, 1], [80, 359.8, 160.5, 0.08, -1], [40, 344.1, 163.3, -0.08, 1], [60, 99.1, -130.7, 0.98, -0.19], [50, 94.4, -137.9, -0.98, 0.18],
  [80, 991.4, -240.1, 0.77, 0.63], [80, 993.3, -298.4, 0.46, -0.89], [60, -98.4, -138.7, -0.99, -0.16], [50, -95.1, -130.0, 0.99, 0.16], [80, -1675.8, 79.4, 0.83, 0.56], [80, -1698.1, 77.4, -0.03, 1],
  [60, -4.1, -43.2, 0.05, 1], [80, 131.5, 568.8, 1, 0.08], [80, 104.7, 550.9, -1, -0.07], [50, 3.7, -47.3, -0.06, -1], [80, -1050.1, 339.1, 0.98, 0.2], [80, -1072.7, 322.9, -0.99, 0.12],
  [80, -610.9, 1476.8, 0.99, -0.11], [80, -628.9, 1463.1, -1, 0.09], [80, -274.1, 579.1, 0.98, 0.18], [80, -286.0, 559.8, -0.92, -0.39], [60, 1303.1, 338.9, 1, 0.01], [50, 1299.4, 331.0, -1, -0.01],
  [60, 1303.0, -53.5, 0.99, -0.15], [50, 1297.8, -60.7, -0.99, 0.15], [80, 1025.0, 804.8, 0.98, -0.2], [80, 990.7, 795.9, -0.98, 0.18], [80, -1617.7, 906.9, 0.01, 1], [80, -1602.5, 891.5, -0.05, -1],
  [80, -48.0, 1333.4, 0.92, -0.39], [80, -70.2, 1325.8, -0.92, 0.38], [80, -634.8, 468.2, 1, 0.07], [80, -648.5, 451.6, -1, -0.07], [50, 702.9, -130.3, 0.41, -0.91], [60, 741.3, -222.1, 0.38, -0.93],
  [50, 730.7, -217.4, -0.38, 0.93], [60, 696.9, -136.4, -0.41, 0.91], [80, 309.9, 1012.5, 0.82, -0.57], [80, 287.3, 1010.3, -0.77, 0.64], [60, 474.2, 189.7, -0.02, -1], [80, 479.2, 91.3, 0.99, 0.15],
  [80, 466.4, 73.8, -0.99, -0.15], [40, 466.1, 185.2, 0.01, 1]];

type Mine = [code: string, x: number, z: number, /** the way one drives past it */ dx: number, dz: number, more?: Pick<SignPlace, 'below' | 'plate' | 'big'>];
/** The town and the street of the school, where every spot is chosen by hand: on the pavement, right of the traffic. */
const E = -68.42, W = -76.38, SEA_E = -129.02, SEA_W = -136.98, IN_E = 61.62, OUT_E = 69.6, IN_W = -61.62, OUT_W = -69.6;
const TOWN: readonly Mine[] = [
  // zebra crossings
  ['I.423b', -5.4, E, 1, 0], ['I.423b', 5.4, W, -1, 0], ['I.423b', -4.4, SEA_E, 1, 0], ['I.423b', 4.4, SEA_W, -1, 0], ['I.423b', -49.4, SEA_E, 1, 0], ['I.423b', -40.6, SEA_W, -1, 0], ['I.423b', 29.6, SEA_E, 1, 0], ['I.423b', 38.6, SEA_W, -1, 0],
  ['I.423b', IN_W, -87.6, 0, -1], ['I.423b', OUT_W, -96.4, 0, 1], ['I.423b', OUT_E, -87.6, 0, -1], ['I.423b', IN_E, -96.4, 0, 1],
  // lights at Palm Road and the harbour street
  ['W.209', IN_E, -122, 0, 1], ['W.209', 27, E, 1, 0, { plate: 'cameras' }],
  // no parking before the square and the gate, parking for motorbikes at the market
  ['P.131a', -16.4, W, -1, 0], ['P.130', 14.5, E, 1, 0], ['I.408', 61, W, -1, 0, { plate: 'bikes' }], ['P.131a', 20, SEA_E, 1, 0], ['I.443', 35, W, -1, 0], ['I.431', 44, SEA_E, 1, 0],
  ['W.225', -33, E, 1, 0], ['W.245a', -56, SEA_E, 1, 0], ['W.245a', 56, SEA_W, -1, 0]];
/** Pollan City: every spot is on the pavement, clear of trees, lamps and doors. */
const CITY: readonly Mine[] = [
  ['W.209', 802.11, 140.32, -0.963, -0.268], ['I.423b', 898.9, 145.42, 0, 1], ['I.423b', 909.1, 168.63, 0, -1], ['I.423b', 972.9, 140.54, 0, 1], ['I.423b', 983.1, 163.79, 0, -1],
  ['P.130', 999.02, 157.66, 0.997, -0.082], ['P.130', 956.95, 146.27, -0.997, 0.082], ['I.423b', 1030.9, 133.91, 0, 1], ['I.423b', 1041.1, 157.23, 0, -1], ['P.130', 1057.32, 150.26, 0.991, -0.134],
  ['P.130', 1014.64, 140.59, -0.991, 0.134], ['I.423b', 1088.9, 125.48, 0, 1], ['I.423b', 1099.1, 148.84, 0, -1], ['P.130', 1115.41, 141.57, 0.988, -0.151], ['P.130', 1072.59, 132.75, -0.988, 0.151],
  ['I.423b', 1146.9, 116.54, 0, 1], ['I.423b', 1157.1, 139.93, 0, -1], ['W.209', 1196, 112.24, -0.987, 0.161], ['P.130', 1173.47, 132.53, 0.987, -0.161], ['P.130', 1130.53, 123.94, -0.987, 0.161],
  ['P.106a', 750.9, -132.5, 0, 1], ['P.106a', 761.1, 333.5, 0, -1], ['P.106a', 824.9, -128, 0, 1], ['P.106a', 835.1, 329.5, 0, -1], ['P.106a', 772, -144.9, 1, 0],
  ['P.106a', 1127, -155.1, -1, 0], ['P.106a', 776.5, -92.9, 1, 0], ['P.106a', 1164, -103.1, -1, 0], ['P.106a', 776.5, -40.9, 1, 0], ['P.106a', 1200.5, -51.1, -1, 0],
  ['P.131a', 786, 11.1, 1, 0], ['P.131a', 890, 11.1, 1, 0], ['P.131a', 994, 11.1, 1, 0], ['P.131a', 1088.5, 13.2, 1, 0], ['P.131a', 785.5, 63.1, 1, 0],
  ['P.131a', 890, 63.1, 1, 0], ['P.131a', 994, 63.1, 1, 0], ['P.131a', 1088.5, 65.2, 1, 0], ['P.131a', 972.9, -120, 0, 1], ['P.131a', 972.9, -16, 0, 1],
  ['P.131a', 972.9, 88, 0, 1], ['P.131a', 972.9, 191, 0, 1], ['P.131a', 972.8, 296, 0, 1], ['P.131a', 1030.9, -121, 0, 1], ['P.131a', 1030.9, -16, 0, 1],
  ['P.131a', 1030.9, 88, 0, 1], ['P.131a', 1030.9, 191, 0, 1], ['P.131a', 1030.8, 296, 0, 1], ['I.428', 750.17, 142.41, 0.955, 0.297], ['I.428', 835.05, 140.56, -0.955, -0.297],
  ['I.428', 1088.5, 311.2, 1, 0], ['I.428', 1160, 298.8, -1, 0], ['I.425', 910, -0.5, -1, -0], ['W.245a', 928, 0.9, -1, -0], ['I.425', 849, 11.1, 1, 0],
  ['W.245a', 824.5, 13.2, 1, 0], ['W.227', 1145, 0.4, -1, -0], ['W.227', 1082.5, 11.1, 1, 0], ['W.227', 770, -40.9, 1, 0], ['W.227', 835.5, -53.2, -1, 0],
  ['W.225', 972.9, 185, 0, 1], ['W.225', 983.1, 280, 0, -1], ['W.225', 1030.9, 185, 0, 1], ['W.225', 1041.1, 280, 0, -1], ['I.408', 1008.75, -93.05, 1, 0],
  ['I.408', 1019.25, 53.05, -1, -0], ['I.408', 1008.75, 299.05, -1, -0]];

const near = (l: readonly SignPlace[], x: number, z: number, d: number) => l.some(o => Math.hypot(o.x - x, o.z - z) < d);
/** Turn of the road at `s`, radians a metre, + to the right. */
const turn = (r: Road, s: number): number => { const a = along(r, Math.max(0, s - 12)), b = along(r, Math.min(r.length, s + 12)); return Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz) / 24; };
/** 50 on the way into a town stands with "built-up area begins", the higher limit across the road with "ends". */
const edgeOf = ([v, x, z, dx, dz]: (typeof LIMITS)[number]) => v === 50 ? 'R.420' : v > 50 && LIMITS.some(o => o[0] === 50 && Math.hypot(o[1] - x, o[2] - z) < 30 && o[3] * dx + o[4] * dz < -0.6) ? 'R.421' : undefined;
/** The place an edge belongs to, by the code of its name in TOWNS. */
const named = (x: number, z: number): keyof typeof TOWNS => Math.hypot(x, z + 100) < 150 ? 'tt' : z < -90 && x < 850 ? 'old' : z < -190 && x < 1090 ? 'north' : x < 760 && z > 0 ? 'west' : 'tp';
let made: SignPlace[] | undefined;
/** Everything that stands, always the same. */
export function signPlaces(): readonly SignPlace[] {
  if (made) return made; const o: SignPlace[] = made = [];
  if (ISLAND.on) for (const l of LIMITS) {
    // where a town begins or ends its own sign stands on top
    const [v, x, z, dx, dz] = l, edge = edgeOf(l); o.push({ x, y: floorAt(x, z), z, ry: Math.atan2(-dx, -dz), code: edge ? `${edge} ${named(x, z)}` : `P.127-${v}`, ...(edge && { below: `P.127-${v}` }) });
  }
  for (const [code, x, z, dx, dz, more] of ISLAND.on ? [...TOWN, ...CITY] : TOWN) o.push({ x, y: floorAt(x, z), z, ry: Math.atan2(-dx, -dz), code, ...more });
  if (!ISLAND.on) return o;
  /** The nearest free spot at or a little before `s`; signs for the same drivers keep `room` metres between them. */
  const put = (r: Road, s: number, way: 1 | -1, code: string, plate?: Plate, room = 26, tries = 9): boolean => {
    for (let e = 0; e < tries; e++) for (const f of e ? [-1, 1] : [1]) { const at = s + way * f * e * 5, v = verge(r, at, way); if (!v || near(o, v.x, v.z, 7) || board(v)) continue; if (o.some(q => Math.hypot(q.x - v.x, q.z - v.z) < room && Math.cos(q.ry - v.ry) > 0.5)) continue; o.push({ ...v, code, ...(plate && { plate }), ...(r.kind === 'main' && { big: true }) }); return true; }
    return false;
  };
  const back = (r: Road, s: number, way: 1 | -1, m: number) => s - way * m;
  /** Would it hide a blue direction board, or stand hidden behind one? */
  const board = (v: { x: number; z: number; ry: number }) => wayside().boards.some(b => { const dx = b.x - v.x, dz = b.z - v.z; if (dx * dx + dz * dz > 38 * 38 || Math.cos(b.ry - v.ry) < 0.5) return false; const far = dx * Math.sin(v.ry) + dz * Math.cos(v.ry); return far > -38 && far < 14; });
  for (const r of ROADS) for (const j of r.joins) {
    const to = ROADS[j.to], out: 1 | -1 = j.end ? 1 : -1; if (j.s < 6 || j.s > to.length - 6) continue; // one road running on as another is no junction
    put(r, j.end ? r.length - HALF[to.kind] - 5 : HALF[to.kind] + 5, out, 'W.208', undefined, 8, 3);
    for (const way of [1, -1] as const) put(to, back(to, j.s, way, to.kind === 'main' ? 105 : 62), way, 'W.207a');
  }
  { const palm = ROADS.find(r => r.id === 'palm')!; put(palm, palm.length - 62, 1, 'W.209'); }
  for (const r of ROADS) for (const way of [1, -1] as const) {
    const n = Math.floor(r.length / 6), at = (i: number) => (way > 0 ? i : n - i) * 6, bends: { a: number; b: number; k: number }[] = [];
    for (let i = 3; i < n - 3; i++) { const k = turn(r, at(i)) * way, tight = Math.abs(k) > (r.kind === 'main' ? 1 / 110 : 1 / 60), l = bends[bends.length - 1]; if (!tight) continue; if (l && i - l.b < 4 && Math.sign(k) === Math.sign(l.k)) { l.b = i; if (Math.abs(k) > Math.abs(l.k)) l.k = k; } else bends.push({ a: i, b: i, k }); }
    // three bends close together share one sign
    for (let i = 0; i < bends.length; i++) { let j = i; while (j + 1 < bends.length && (bends[j + 1].a - bends[j].b) * 6 < 90) j++; const many = j - i >= 2, s = at(bends[i].a) - way * (r.kind === 'main' ? 70 : 42); put(r, s, way, many ? 'W.202a' : bends[i].k > 0 ? 'W.201b' : 'W.201a'); if (many) i = j; }
    // long steep ways down: at the top and again every 350 m
    for (let i = 5, run = 0, last = -999; i < n - 5; i++) { const a = along(r, at(i)), b = along(r, at(i + 5)); run = (a.y - b.y) / 30 > 0.075 ? run + 1 : 0; if (run === 8 || (run > 8 && (i - last) * 6 > 350)) { if (put(r, at(i - (run === 8 ? 10 : 0)), way, 'W.219')) last = i; } }
    // buffaloes and cows where the small roads run through the fields
    if (['rice', 'terrace', 'lake', 'mangrove', 'delta'].includes(r.id)) for (let s = 160; s < r.length - 120; s += r.kind === 'main' ? 1300 : 480) put(r, way > 0 ? s : r.length - s, way, 'W.230', 'buffalo');
  }
  return o;
}

/** Lines from every sign to somebody who comes along the road, by squares of 64 m. */
let sight: Map<string, [x: number, z: number, x1: number, z1: number, half: number][]> | undefined;
VIEW.hides = (x, z, tall) => {
  if (!sight) { sight = new Map(); for (const [l, far] of [[wayside().boards.map(b => ({ ...b, half: b.w / 2 })), 48], [signPlaces().map(s => ({ ...s, half: 0.4 })), 28]] as const) for (const s of l) {
    const fx = Math.sin(s.ry), fz = Math.cos(s.ry), x1 = s.x + fx * far - fz * 4, z1 = s.z + fz * far + fx * 4, e = 7; for (let i = Math.floor((Math.min(s.x, x1) - e) / 64); i <= Math.floor((Math.max(s.x, x1) + e) / 64); i++) for (let j = Math.floor((Math.min(s.z, z1) - e) / 64); j <= Math.floor((Math.max(s.z, z1) + e) / 64); j++) { const k = `${i},${j}`, o = sight.get(k) ?? []; o.push([s.x, s.z, x1, z1, s.half]); sight.set(k, o); }
  } }
  for (const [a, b, c, d, half] of sight.get(`${Math.floor(x / 64)},${Math.floor(z / 64)}`) ?? []) { const ux = c - a, uz = d - b, t = Math.min(1, Math.max(0, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz))); if (Math.hypot(x - a - ux * t, z - b - uz * t) < half * (1 - t) + (tall ? 3.8 : 1.2)) return true; }
  return false;
};

/** Slim posts: nobody rides through them. */
const solid = (s: SignPlace): Collider => ({ t: 'c', x: s.x - Math.sin(s.ry) * 0.06, z: s.z - Math.cos(s.ry) * 0.06, r: 0.07, top: s.y + 2.6 });
let host: Host | undefined, sheet: THREE.MeshStandardMaterial | undefined;
register({
  id: 'road signs', radius: { low: 95, medium: 140, high: 220, ultra: 280 },
  async start(h) { host = h; const map = await paintSigns(h.tier ? 256 : 192, h.tier ? 16 : 8); if (host !== h) { map.dispose(); return; } sheet = signMaterial(map); sheet.name = 'road signs'; },
  stop() { host = undefined; sheet?.map?.dispose(); sheet?.dispose(); sheet = undefined; },
  has: sq => signPlaces().some(s => sq.holds(s.x, s.z)),
  make(sq) {
    const l = signPlaces().filter(s => sq.holds(s.x, s.z)); if (!l.length) return null; const colliders = l.map(solid); if (!host || !sheet) return { colliders };
    const k = new Kit(() => 0, sq.tier ? 1 : 0.6, 7), f = new SignFaces(), group = new THREE.Group(); k.lean = true; for (const s of l) { k.push(s.x, s.y, s.z, s.ry); f.add(k, s, sq.tier > 0); k.pop(); }
    const own = [k.build(), f.build()], put = (g: THREE.BufferGeometry, m: THREE.Material, name: string) => { const o = new THREE.Mesh(g, m); o.name = name; o.castShadow = sq.tier > 0 && m !== sheet; o.receiveShadow = true; group.add(o); }; put(own[0], host.built, 'sign posts'); put(own[1], sheet, 'sign faces');
    return { group, colliders, dispose() { for (const g of own) g.dispose(); } };
  },
});
