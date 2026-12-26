/** What the fixie, the touring bicycle, the roadster and the folding bicycle share on top of cycle.ts: a frame worked out from its angles, saddles, rim brakes, lettering round a tube. */
import type { Kit, V3 } from '../world/kit.ts';
import { lerp, mix3 } from './body.ts';
import { cable, CHROME, DARK, head, oval, rod, S, V } from './cycle.ts';
import { BLACK, on, Z } from './paint.ts';
import { add, type Box, cross, low, pair, pw, sub, unit, whole } from './parts.ts';

const RAD = Math.PI / 180;
export interface Angles {
  /** Radius of the wheels, distance of the axles, height of the cranks, length of the chain stays. */ r: number; base: number; bb: number; stay: number;
  /** Seat tube and head tube back from the level, degrees. */ seat: number; head: number;
  /** Length of the seat tube; how far the axle lies ahead of the steering axis; from the axle up the axis to the head tube, and the head tube's length. */ tube: number; rake: number; fork: number; ht: number;
}
export type Plan = ReturnType<typeof plan>;
/** The points of a frame. `up(t)` runs up the seat tube from the cranks, `ax(t)` up the steering axis from beside the front axle. */
export function plan(a: Angles) {
  const RZ = a.base / 2, FZ = -RZ, bz = RZ - Math.sqrt(a.stay ** 2 - (a.r - a.bb) ** 2), rk = (90 - a.head) * RAD, sa = a.seat * RAD;
  const up = (t: number, x = 0): V3 => S(bz + Math.cos(sa) * t, a.bb + Math.sin(sa) * t, x), ax = (t: number, x = 0, fwd = 0): V3 => S(FZ + (a.rake - fwd) * Math.cos(rk) + Math.sin(rk) * t, a.r - (a.rake - fwd) * Math.sin(rk) + Math.cos(rk) * t, x);
  return { ...a, RZ, FZ, bz, up, ax, top: a.fork + a.ht, steer: head(rk, ax(a.fork)), wheels: [[0, a.r, FZ], [0, a.r, RZ]] as V3[] };
}
/** Half thicknesses of round frame tubes: down, top, seat, head, chain stay, seat stay. */
export interface Tubes { down: number; top: number; seat: number; head: number; cs: number; ss: number; /** top tube: how far below the end of the seat tube it joins, and below the top of the head tube */ drop?: [number, number]; /** half the width at the rear axle */ rear?: number; lug?: (k: Kit) => unknown }
export function diamond(k: Kit, p: Plan, t: Tubes, paint: (k: Kit) => unknown) {
  const n = V(k), rear = t.rear ?? .064, [d0, d1] = t.drop ?? [.03, .03], c = (a: V3, b: V3, r: number, e = r) => k.cyl(a, b, r, e, n, false); paint(k);
  k.cyl(p.up(0), p.up(p.tube), t.seat, t.seat, n, true); k.cyl(p.ax(p.fork), p.ax(p.top), t.head, t.head, n, true); c(p.up(0), p.ax(p.fork + .034), t.down); c(p.up(p.tube - d0), p.ax(p.top - d1), t.top); k.cyl(S(p.bz, p.bb, -.035), S(p.bz, p.bb, .035), .0215, .0215, n, true);
  for (const h of [p.fork + .003, p.top - .003]) k.cyl(p.ax(h - .005), p.ax(h + .005), t.head + .002, t.head + .002, n, true);
  pair(k, () => {
    paint(k); const A = S(p.RZ, p.r, rear), L = Math.hypot(A[1] - p.bb, A[2] - p.bz), q = p.r + .012, near = (1 - q / L);
    oval(k, [S(p.bz + .006, p.bb, .022), mix3(S(p.bz, p.bb, .029), A, Math.max(.12, near)), mix3(S(p.bz, p.bb, .040), A, .55), S(p.RZ - .012, p.r - .004, rear)], [t.cs * .85, t.cs * .8, t.cs * .95, t.cs * .62], [t.cs * 1.05, t.cs * 1.15, t.cs, t.cs * .7]);
    const T = p.up(p.tube - d0 - .002, .012); oval(k, [T, mix3(add(T, [.018, 0, 0]), A, .22), mix3(add(T, [.022, 0, 0]), A, .6), S(p.RZ - .002, p.r + .014, rear)], [t.ss * .85, t.ss, t.ss, t.ss * .8], [t.ss * .85, t.ss, t.ss, t.ss * .8]);
    k.box(.006, .05, .034, rear, p.r - .002, p.RZ - .004, { b: .003 }); (t.lug ?? DARK)(k); k.cyl([rear + .003, p.r, p.RZ], [rear + .009, p.r, p.RZ], .0095, .0085, 6); k.cyl([rear + .009, p.r, p.RZ], [rear + .015, p.r, p.RZ], .0048, .0044, 8);
  });
  paint(k); const b = p.r + .02, L = Math.hypot(p.r - p.bb, p.RZ - p.bz); rod(k, mix3(S(p.bz, p.bb, -.03), S(p.RZ, p.r, -.05), (L - b) / L), mix3(S(p.bz, p.bb, .03), S(p.RZ, p.r, .05), (L - b) / L), .0065);
}
/** Straight or bent fork blades with their crown; drawn in the space of the vehicle, inside the steering part. */
export function fork(k: Kit, p: Plan, paint: (k: Kit) => unknown, o: { r: number; crown: number; wide?: number; end?: number; bend?: number }) {
  const w = o.wide ?? .036, e = o.end ?? .051, bend = o.bend ?? .5; paint(k); k.cyl(p.ax(o.crown - .004), p.ax(p.fork), o.r * 1.15, o.r * 1.3, V(k), true); oval(k, [p.ax(o.crown + .002, -w), p.ax(o.crown + .012, 0), p.ax(o.crown + .002, w)], [o.r * .9, o.r, o.r * .9], [o.r, o.r * 1.15, o.r]);
  pair(k, () => { const f = (t: number) => p.rake * lerp(t, Math.max(0, (t - .62) / .38) ** 1.7, bend), at = (t: number) => p.ax(lerp(o.crown + .004, 0, t), lerp(w, e, t ** 1.4), f(t)); oval(k, [0, .25, .5, .72, .88, .985].map(at), [1, .98, .85, .7, .6, .5].map(q => q * o.r), [1.1, 1.05, .92, .78, .65, .55].map(q => q * o.r)); k.box(.006, .036, .026, e, p.r + .002, p.FZ, { b: .003 }); });
  DARK(k); pair(k, () => { k.cyl([e + .003, p.r, p.FZ], [e + .009, p.r, p.FZ], .0095, .0085, 6); k.cyl([e + .009, p.r, p.FZ], [e + .014, p.r, p.FZ], .0048, .0044, 8); });
}
/** Saddle from nose to tail: [share of the length, half width, top above its middle, depth of the flank]. */
export const SPORT = [[0, .003, -.012, .006], [.03, .014, -.004, .018], [.12, .020, 0, .026], [.36, .024, 0, .030], [.55, .036, .001, .034], [.72, .056, .004, .040], [.86, .069, .009, .040], [.95, .066, .012, .030], [.99, .046, .010, .018], [1, .012, .006, .008]];
export function saddle(k: Kit, z0: number, y: number, len: number, paint: (k: Kit) => Kit, prof = SPORT, wide = 1) {
  const at = (t: number, j: number) => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < t) i++; const a = prof[i], b = prof[i + 1], q = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))), s = q * q * (3 - 2 * q); return lerp(a[j], b[j], lerp(q, s, .5)); };
  paint(k).sheet(low(k) ? 12 : 24, low(k) ? 9 : 24, (u, v) => { const t = v < .12 ? v * v / .12 * .5 + v * .5 : v, a = u * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), w = at(t, 1) * wide, h = at(t, 3), m = y + at(t, 2) - h * .42; return [pw(c, .72) * w, s > 0 ? m + pw(s, .8) * h * .42 : m - pw(-s, 1.1) * h * .58 * Math.abs(pw(c, .25)) - (1 - Math.abs(c)) * .004, z0 + t * len]; });
}
/** Two wire rails under a saddle and the clamp on its post. */
export function rails(k: Kit, z0: number, y: number, len: number, post: V3, metal: (k: Kit) => unknown = CHROME) {
  metal(k); pair(k, () => cable(k, [S(z0 + len * .1, y - .022, .006), S(z0 + len * .32, y - .046, .021), S(z0 + len * .66, y - .046, .022), S(z0 + len * .86, y - .024, .036)], .0035)); DARK(k); k.box(.052, .010, .036, 0, y - .040, post[2], { b: .003 }).box(.052, .010, .038, 0, y - .052, post[2], { b: .003 }); k.cyl([0, y - .046, post[2] - .012], [0, y - .064, post[2] - .012], .003, .003, 6);
}
/** Side-pull rim brake: bolt at `at`, the wheel's direction outward `out`, its arms reaching `reach` down to the rim. */
export function caliper(k: Kit, at: V3, out: V3, reach: number, face: V3, metal: (k: Kit) => unknown = DARK) {
  const u = unit(out), f = unit(face), p = (x: number, d: number, o: number): V3 => add(add([x, at[1], at[2]], u, d), f, o); metal(k); k.cyl(p(0, 0, -.004), p(0, 0, .024), .008, .008, low(k) ? 6 : 12);
  pair(k, () => { oval(k, [p(-.004, .012, .013), p(.022, .008, .014), p(.034, -reach * .5, .013), p(.026, -reach, .012)], [.006, .0065, .006, .005], [.0075, .0085, .0075, .006]); });
  k.beam(p(.03, .004, .015), p(.052, .026, .015), .010, .007, { b: .002 }); BLACK(k, .8); pair(k, () => k.beam(p(.018, -reach, .012), p(.018, -reach, -.034), .009, .010, { b: .002 }));
}
/** Lettering round a tube, read from the ground on either side: from `a` (rear or low end) to `b`, half thickness `r`. */
export function along(D: Kit, c: Box, a: V3, b: V3, r: number | [number, number], from = 58, to = -50, off = .0011, sides: (1 | -1)[] = [1, -1]) {
  const [rx, ry] = typeof r === 'number' ? [r, r] : r, d = unit(sub(b, a)), n0 = cross(d, [1, 0, 0]), n = n0[1] < 0 ? ([-n0[0], -n0[1], -n0[2]] as V3) : n0;
  for (const s of sides) D.sheet(whole(D, 4), whole(D, 8), (u, v) => { const p = mix3(a, b, s > 0 ? u : 1 - u), q = lerp(from, to, v) * RAD; return add(add(p, [1, 0, 0], s * Math.cos(q) * (rx + off)), n, Math.sin(q) * (ry + off)); }, { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
}
/** Badge on the front of the head tube, from `a` at its lower end to `b`, `span` degrees to either side. */
export const crest = (D: Kit, c: Box, a: V3, b: V3, r: number, span = 62) => D.sheet(whole(D, 6), 2, (u, v) => { const q = lerp(-span, span, u) * RAD, p = mix3(b, a, v), d = unit(sub(b, a)); return add(add(p, [1, 0, 0], -Math.sin(q) * (r + .0014)), cross([1, 0, 0], d), -Math.cos(q) * (r + .0014)); }, { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
/** Draws into its cells: `f` gets the height of a cell whose width is `w`. */
export function sheet(g: CanvasRenderingContext2D, size: number, box: Box, w: number, f: (h: number) => void) { g.save(); g.beginPath(); g.rect(box[0] * size, box[1] * size, (box[2] - box[0]) * size, (box[3] - box[1]) * size); g.clip(); g.translate(box[0] * size, box[1] * size); const k = ((box[2] - box[0]) * size) / w; g.scale(k, k); f(((box[3] - box[1]) * size) / k); g.restore(); }
/** Colour that is the same on every paint. */
export const TONE = (c: number, rough = .5, metal = 0) => (k: Kit) => on(k, Z.plain, c, rough, metal);
/** Turning parts of the steering are drawn inside this. */
export const turning = (st: Kit, p: Plan, f: () => void) => { st.pushM(p.steer.inv); f(); st.pop(); };
