/**
 * Parts every bicycle shares. A bicycle of its own: see bicycle.ts, and
 * - build in metres, nose to -z, origin on the ground midway between the axles; points are `S(z, y, x)`
 * - `head(rake, at)` gives the steering axis; draw fork, bar and what turns with them between `st.pushM(h.inv)` and `st.pop()`
 * - wheels are drawn round their own axle with `wheel`; cranks round theirs with the right arm forward (`arms`, `ring`), one pedal round its spindle (`pedal`)
 * - `crank: { kit, pedal, ...CRANK }` in what the maker returns turns the legs: ride.ts and `tread` in model.ts do the rest. An unpowered one needs nothing else
 * - the seat's `feet` are only used while getting on; give them for cranks at rest: [x - .01, y + .014, z ∓ arm + .09]
 */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { BLACK, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, curve, low, pair, side, sub, unit } from './parts.ts';
import { sweep, turned } from './wave.ts';

/** Points are [z, y, x]. */
export const S = (z: number, y: number, x = 0): V3 => [x, y, z], { pod } = side(S);
export const FRAME = (k: Kit) => on(k, Z.paint, 0xffffff, .3, .3), CHROME = (k: Kit) => STEEL(k, .16, 0xd2d5d8), ALLOY = (k: Kit) => STEEL(k, .34, 0xb9bdc2), DARK = (k: Kit) => on(k, Z.plain, 0x1a1b1d, .42, .35);
/** Sides of a frame tube. */
export const V = (k: Kit) => low(k) ? 6 : 14;
export const rod = (k: Kit, a: V3, b: V3, r: number, r1 = r) => k.cyl(a, b, r, r1, low(k) ? 5 : 10, false);
/** Cable or bent wire through points. */
export const cable = (k: Kit, pts: V3[], r = .0025) => k.tube(curve(pts, k), r, low(k) ? 4 : 5);
/** Oval frame tube through points: `w` is half its width seen from above, `h` half its height seen from the side. */
export const oval = (k: Kit, pts: V3[], w: number[], h: number[], pow = 1, per = 3) => sweep(k, pts, h, w, [1, 0, 0], low(k) ? 8 : 20, per, pow);

/** Steering axis from the angle back from upright and a point on it. */
export function head(rake: number, at: V3) {
  const axis: V3 = [0, Math.cos(rake), Math.sin(rake)]; return { at, axis, inv: new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...axis))).setPosition(new THREE.Vector3(...at)).invert() };
}

/** Flat ring round an axle along x, from radius `a` out to `b(share of the way round)`. */
export function flat(k: Kit, y: number, z: number, a: number, b: number | ((t: number) => number), x0: number, x1: number, n: number) {
  k.sheet(n, 4, (u, v) => { const q = Math.round(v * 4) % 4, r = q === 1 || q === 2 ? (typeof b === 'number' ? b : b(u)) : a, w = u * Math.PI * 2; return [q < 2 ? x1 : x0, y + Math.cos(w) * r, z - Math.sin(w) * r]; });
}
/** Chain wheel with its teeth. */
export const cog = (k: Kit, y: number, z: number, r: number, teeth: number, x: number, w = .0022, a = r * .84) => low(k) ? flat(k, y, z, a, r, x - w / 2, x + w / 2, 18) : flat(k, y, z, a, u => r + (Math.round(u * teeth * 4) % 4 < 2 ? .0028 : -.0026), x - w / 2, x + w / 2, teeth * 4);
/** Chain round two wheels, [z, y, radius] each, in single links. */
export function chain(k: Kit, f: V3, b: V3, x: number, color = 0x6a6d70) {
  const dz = b[0] - f[0], dy = b[1] - f[1], L = Math.hypot(dz, dy), t = Math.atan2(dy, dz), c = Math.acos((f[2] - b[2]) / L), path: V3[] = [], arc = (o: V3, from: number, to: number) => { const n = low(k) ? 5 : Math.max(4, Math.round((Math.abs(to - from) * o[2]) / .0127)); for (let i = 0; i <= n; i++) { const a = from + (to - from) * (i / n); path.push(S(o[0] + Math.cos(a) * o[2], o[1] + Math.sin(a) * o[2], x)); } };
  arc(f, t + c, t + Math.PI * 2 - c); arc(b, t - c, t + c); path.push(path[0]); on(k, Z.plain, color, .42, .75); if (low(k)) { k.tube(path, .0036, 4); return; }
  let odd = 0; for (let i = 1; i < path.length; i++) { const p = path[i - 1], q = path[i], n = Math.max(1, Math.round(Math.hypot(q[1] - p[1], q[2] - p[2]) / .0127)); for (let j = 0; j < n; j++) { const m = (s: number) => add(p, sub(q, p), (j + s) / n); k.beam(m(-.12), m(1.12), odd++ % 2 ? .0042 : .0068, .0078, { b: 0 }); } }
}

export interface WheelSpec {
  /** Radius of the wheel, and half the thickness of its tyre. */ r: number; tyre: number;
  /** Depth and half width of the rim. */ deep?: number; half?: number; rim?: (k: Kit) => unknown;
  spokes?: number; /** 0 straight .. 1.05 crossed */ cross?: number; wire?: number;
  /** Radius of the hub, half the distance of its flanges, and of its ends. */ hub: number; flange?: number; end: number; shell?: (k: Kit) => unknown;
  /** Colour of the side of the tyre. */ wall?: number;
  /** Blocks of the tread: rows across, number round, height. */ knobs?: [number, number, number];
  /** Brake disc: x and radius. */ disc?: [number, number]; reflect?: boolean;
}
/** Wheel round its own axle, which lies along x. */
export function wheel(k: Kit, o: WheelSpec) {
  const fine = !low(k), seg = fine ? 56 : 36, n = fine ? o.spokes ?? 36 : Math.min(18, o.spokes ?? 18), m = fine ? 10 : 6, t = o.tyre, R = o.r - (o.knobs && fine ? o.knobs[2] : 0), mid = R - t, top = R - 2 * t + .007, deep = o.deep ?? .02, w = o.half ?? .0135, bed = top - deep, fl = o.flange ?? .0285;
  const band = (a: number, b: number) => k.lathe(Array.from({ length: m + 1 }, (_, i): [number, number] => { const q = a + (i / m) * (b - a); return [mid + Math.cos(q) * t, Math.sin(q) * t * 1.02]; }), seg);
  k.push(0, 0, 0, 0, 0, -Math.PI / 2); if (o.wall === undefined) { RUBBER(k); band(-2.35, 2.35); } else { RUBBER(k); band(-1.05, 1.05); on(k, Z.plain, o.wall, .8); band(-2.35, -1.05); band(1.05, 2.35); }
  (o.rim ?? (q => STEEL(q, .24, 0xc9ccd0)))(k); k.lathe([[top - .004, -w + .001], [top, -w], [top - .0005, -w + .003], [bed + .005, -w + .003], [bed, -w * .45], [bed, w * .45], [bed + .005, w - .003], [top - .0005, w - .003], [top, w], [top - .004, w - .001]], seg); k.pop();
  if (o.knobs && fine) { RUBBER(k); const [rows, round, h] = o.knobs; for (let i = 0; i < round; i++) for (let j = 0; j < rows; j++) { const a = ((i + (j % 2) * .5) / round) * Math.PI * 2, q = ((j + .5) / rows - .5) * 2.5, c: V3 = [Math.sin(q) * t, (mid + Math.cos(q) * t) * Math.cos(a), (mid + Math.cos(q) * t) * Math.sin(a)], d = unit([Math.sin(q), Math.cos(q) * Math.cos(a), Math.cos(q) * Math.sin(a)]); k.beam(add(c, d, -.001), add(c, d, h), t * 2 / rows * .72, ((mid * Math.PI * 2) / round) * .62, { b: 0 }); } }
  (o.shell ?? CHROME)(k); const H = o.hub, e = o.end; turned(k, 0, 0, [[.004, -e], [.0065, -e], [.0065, -e + .012], [H + .012, -fl - .0015], [H + .012, -fl + .0015], [H, -fl + .0045], [H, fl - .0045], [H + .012, fl - .0015], [H + .012, fl + .0015], [.0065, e - .012], [.0065, e], [.004, e]], fine ? 18 : 10);
  STEEL(k, .3, 0xc3c7ca); const cross = o.cross ?? 1.05, wire = o.wire ?? .0011; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, lace = i % 4 < 2 ? 1 : -1, a = (i / n) * Math.PI * 2, b = a - lace * cross, f = H + .009; k.cyl([s * fl, Math.cos(b) * f, Math.sin(b) * f], [s * .003, Math.cos(a) * (bed + .001), Math.sin(a) * (bed + .001)], fine ? wire : wire * 1.4, undefined, 4, false); }
  if (o.reflect) { on(k, Z.plain, 0xe6e8ea, .2, .3); for (const y of [.55, -.55]) k.box(.004, .03, .042, .012, y * R, 0, { b: .002 }); }
  if (o.disc) { const [x, r] = o.disc; STEEL(k, .3, 0xb4b8bc); flat(k, 0, 0, r - .014, r, x - .001, x + .001, fine ? 40 : 18); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = a + .5; k.beam([x, Math.cos(a) * .018, Math.sin(a) * .018], [x, Math.cos(b) * (r - .012), Math.sin(b) * (r - .012)], .002, .007, { b: 0 }); } DARK(k); turned(k, 0, 0, [[.002, x - Math.sign(x) * .002], [.022, x - Math.sign(x) * .002], [.022, x + Math.sign(x) * .003], [.002, x + Math.sign(x) * .003]].map(([a, b]): [number, number] => [a, b]), 14); }
  BLACK(k).cyl([0, bed * .7225, bed * .6895], [0, bed * .6225, bed * .599], .0032, .0028, 6);
}

/** Both crank arms round their axle, right one forward. `x` is how far out they run, [at the axle, at the pedal]. `size` are half width and half thickness. */
export function arms(k: Kit, arm: number, x: [number, number], paint: (k: Kit) => unknown, size: [number, number] = [.0125, .007]) {
  const [w, h] = size; CHROME(k).cyl([-x[0], 0, 0], [x[0], 0, 0], .0095, .0095, 12);
  for (const s of [1, -1]) { const z = -s * arm, a = s * x[0], b = s * x[1]; paint(k); sweep(k, [[a, 0, -z * .06], [a, 0, 0], [(a + b) / 2, 0, z * .35], [b, 0, z * .97], [b, 0, z * 1.06]], [w * .96, w * 1.3, w, w * .92, w * .64], [h * .92, h * 1.2, h, h * .92, h * .7], [1, 0, 0], 10, 2, .7); CHROME(k); k.cyl([a + s * .005, 0, 0], [a + s * .0115, 0, 0], .0095, .0085, 6); k.cyl([b + s * .002, 0, z], [b + s * .0115, 0, z], .0062, .0062, 8); }
}
/** One pedal round its own spindle: two bars and cross pieces, or a flat platform with pins. */
export function pedal(k: Kit, body: (k: Kit) => unknown, o: { w?: number; l?: number; platform?: boolean; reflect?: number } = {}) {
  const w = o.w ?? .084, l = o.l ?? .072; CHROME(k).cyl([-w / 2 - .003, 0, 0], [w / 2 + .003, 0, 0], .0055, .0055, 8); body(k);
  if (o.platform) { for (const z of [-1, 1]) k.box(w, .016, l * .2, 0, 0, z * l * .4, { b: .003 }); for (const x of [-1, 1]) k.box(w * .12, .016, l, x * w * .44, 0, 0, { b: .003 }); k.box(w * .9, .018, l * .22, 0, 0, 0, { b: .004 }); if (!low(k)) { STEEL(k, .3, 0xb0b4b8); for (const x of [-.4, 0, .4]) for (const z of [-.42, .42]) for (const y of [1, -1]) k.cyl([x * w, y * .007, z * l], [x * w, y * .012, z * l], .002, .002, 5); } }
  else { for (const z of [-1, 1]) k.box(w, .021, .02, 0, 0, z * (l / 2 - .01), { b: .004 }); for (const x of [-1, 0, 1]) k.box(.012, .018, l * .56, x * w * .405, 0, 0, { b: .002 }); }
  if (o.reflect !== undefined) { on(k, Z.plain, o.reflect, .2, .2); for (const z of [-1, 1]) k.box(.03, .012, .002, 0, 0, z * (l / 2 + .0005), { b: 0 }); for (const x of [-1, 1]) k.cyl([x * (w / 2 + .0005), 0, 0], [x * (w / 2 + .002), 0, 0], .0085, .0085, 12); }
}

/** Mudguard over part of a wheel: middle z and y, radius, `a`..`b` in degrees from the top toward the rear, half width. */
export function guard(k: Kit, z: number, y: number, r: number, a: number, b: number, w: number) {
  k.sheet(low(k) ? 4 : 8, low(k) ? 13 : 26, (u, v) => { const s = u * 2 - 1, end = Math.sqrt(Math.min(1, Math.min(v, 1 - v) * 22 + .25)), g = ((a + (b - a) * v) * Math.PI) / 180, q = r - .0125 * Math.abs(s) ** 3; return [s * w * end, y + Math.cos(g) * q, z + Math.sin(g) * q]; }, { two: true, thick: .0012 });
}
/** Both grips from the inner to the outer end on the right, with rings. */
export function grips(k: Kit, a: V3, b: V3, r: number, paint: (k: Kit) => unknown, rings = 9) {
  const d = unit(sub(b, a)), L = Math.hypot(...sub(b, a)), n = V(k); pair(k, () => { paint(k); k.cyl(a, b, r, r, n); if (!low(k)) for (let i = 0; i < rings; i++) { const p = add(a, d, L * (.08 + (.84 * i) / Math.max(1, rings - 1))); k.cyl(p, add(p, d, .0012), r + .0006, r + .0006, n, false); } });
}
