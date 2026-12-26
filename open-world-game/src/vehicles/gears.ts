/** Gears and brakes of modern bicycles: cassette, chain through a derailleur, disc brake, flat bar with its controls. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3 } from './body.ts';
import { ALLOY, cog, DARK, oval, S, V } from './cycle.ts';
import { TONE } from './diamond.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, cross, curve, low, pair, sub, unit } from './parts.ts';

const GREY = TONE(0x2b2d30, .45, .3);
/** Cogs on a hub drawn round its own axle: largest inside at `x0`, smallest at `x1`. */
export function cassette(k: Kit, n: number, big: number, small: number, x0: number, x1: number) {
  const m = low(k) ? 3 : n; STEEL(k, .3, 0xa9adb1); for (let i = 0; i < m; i++) { const t = i / (m - 1), r = lerp(big, small, t ** .8); cog(k, 0, 0, r, Math.round((r * Math.PI * 2) / .0127), lerp(x0, x1, t), .0018, Math.max(.013, r * .62)); } k.cyl([x0, 0, 0], [x1, 0, 0], .0172, .0172, 14, true);
}
/** Chain over wheels given as [z, y, radius, way round], 1 or -1, in order; single links. */
export function belt(k: Kit, w: [number, number, number, 1 | -1][], x: number, color = 0x74777a) {
  const n = w.length, dir = w.map((a, i) => { const b = w[(i + 1) % n], dz = b[0] - a[0], dy = b[1] - a[1]; return Math.atan2(dy, dz) + Math.asin((a[3] * a[2] - b[3] * b[2]) / Math.hypot(dz, dy)); }), path: V3[] = [];
  w.forEach(([z, y, r, s], i) => { const from = dir[(i + n - 1) % n]; let turn = (dir[i] - from) * s; while (turn < -.05) turn += Math.PI * 2; while (turn > Math.PI * 2 - .05) turn -= Math.PI * 2; const m = low(k) ? 3 : Math.max(2, Math.round((turn * r) / .009)); for (let j = 0; j <= m; j++) { const a = from + s * turn * (j / m); path.push(S(z + s * r * Math.sin(a), y - s * r * Math.cos(a), x)); } });
  path.push(path[0]); on(k, Z.plain, color, .42, .75); if (low(k)) { k.tube(path, .0036, 4); return; }
  let rest = 0, odd = 0; const at = (d: number, i: number) => { const p = path[i - 1], q = path[i], L = Math.hypot(q[1] - p[1], q[2] - p[2]); return mix3(p, q, d / Math.max(1e-6, L)); }; let last: V3 | null = null;
  for (let i = 1; i < path.length; i++) { const L = Math.hypot(path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]); while (rest <= L) { const p = at(rest, i); if (last) { const d = sub(p, last); k.beam(add(last, d, -.12), add(p, d, .12), odd++ % 2 ? .0042 : .0066, .0078, { b: 0 }); } last = p; rest += .0127; } rest -= L; }
}
/** Rear derailleur under the axle at [z, y]; its guide and tension wheels sit at `g` and `t`, all in the plane of the chain. */
export function mech(k: Kit, axle: [number, number], g: [number, number], t: [number, number], x: number, out: number, paint: (k: Kit) => unknown = GREY) {
  const A = S(axle[0] + .006, axle[1] - .026, out), G = S(g[0], g[1], x), T = S(t[0], t[1], x), d = unit(sub(T, G)); paint(k); k.beam(S(axle[0], axle[1], out - .004), A, .006, .02, { b: .002 }); k.cyl(add(A, [-.007, 0, 0]), add(A, [.009, 0, 0]), .0095, .0095, 12);
  oval(k, [add(A, [.002, 0, 0]), add(mix3(A, G, .45), [.008, -.002, .009]), add(G, [.016, .004, .006])], [.009, .0115, .011], [.0125, .0165, .014]); k.cyl(add(G, [.008, 0, 0]), add(G, [.021, 0, 0]), .0125, .011, 12);
  for (const s of [.0062, -.0062]) oval(k, [add(add(G, d, -.012), [s, 0, 0]), add(G, [s, 0, 0]), add(mix3(G, T, .5), [s, 0, 0]), add(T, [s, 0, 0]), add(add(T, d, .012), [s, 0, 0])], [.0012, .0012, .0012, .0012, .0012], [.007, .0125, .0085, .0125, .006], .9, 2);
  BLACK(k, .5); for (const c of [G, T]) { cog(k, c[1], c[2], .0205, 11, x, .003, .004); k.cyl(add(c, [-.009, 0, 0]), add(c, [.0095, 0, 0]), .0042, .0042, 8); }
}
/** Disc caliper: middle over the disc's edge, the way along the disc, and its cable's end. */
export function clamp(k: Kit, at: V3, along: V3, paint: (k: Kit) => unknown = GREY) {
  const d = unit(along), o = cross(d, [1, 0, 0]); paint(k); oval(k, [add(at, d, -.027), add(at, d, -.02), add(at, d, .02), add(at, d, .027)], [.011, .0165, .0165, .011], [.010, .0165, .0165, .010], .6); ALLOY(k); for (const s of [-1, 1]) { const p = add(add(at, d, s * .031), o, -.004); k.cyl(add(p, [-.012, 0, 0]), add(p, [.012, 0, 0]), .0052, .0052, 6); }
}
/** Right half of a bar that is bent: points from the middle outward. Drawn for both sides. */
export function bar(k: Kit, half: V3[], r = .0112, paint: (k: Kit) => unknown = DARK) { paint(k); const l = half.map(([x, y, z]): V3 => [-x, y, z]).reverse(); k.tube([...l, ...half], r, low(k) ? 6 : 12, true); }
/** Brake levers with their clamps, on a bar at `at` whose outer end lies along `out`; `reach` is where the tip ends. */
export function levers(k: Kit, at: V3, out: V3, paint: (k: Kit) => unknown = GREY, long = .085, both = true) {
  const d = unit(out), one = () => { paint(k); k.cyl(add(at, d, -.007), add(at, d, .007), .0165, .0165, low(k) ? 8 : 16); oval(k, [add(at, [-.004, -.006, -.014]), add(at, [-.010, -.012, -.032]), add(at, [-.040, -.011, -.036])], [.009, .010, .007], [.008, .0095, .007]); oval(k, [add(at, [-.004, -.013, -.036]), add(add(at, d, .03), [0, -.018, -.052]), add(add(at, d, long * .8), [0, -.022, -.050]), add(add(at, d, long), [0, -.022, -.042])], [.0055, .0062, .006, .0055], [.0045, .0045, .0045, .005], .8); }; if (both) pair(k, one); else one();
}
/** Stem from the steering tube to the bar. */
export function stem(k: Kit, foot: V3, axis: V3, C: V3, r = .016, paint: (k: Kit) => unknown = DARK) {
  const n = V(k), o = unit(sub(C, foot)); paint(k); k.cyl(add(foot, axis, -.021), add(foot, axis, .021), r + .004, r + .004, n, true); oval(k, [add(foot, o, .008), mix3(foot, C, .5), add(C, o, -.008)], [r * 1.02, r * .86, r * 1.2], [r * 1.1, r * .95, r * 1.1], .75); k.cyl(add(C, [-.024, 0, 0]), add(C, [.024, 0, 0]), r + .0045, r + .0045, n, true); ALLOY(k); pair(k, () => { for (const s of [-1, 1]) k.cyl(add(add(C, o, .016), axis, s * .012).map((q, i) => i ? q : .015) as V3, add(add(C, o, .0215), axis, s * .012).map((q, i) => i ? q : .015) as V3, .0036, .0036, 6); });
}
/** Words drawn with a thick pen: letters 100 high, y down, each with its width. */
const PEN: Record<string, [number, string]> = {
  A: [92, 'M9 100L46 12L83 100M25 72H67'], C: [82, 'M76 24C66 9 50 9 44 9C20 9 9 28 9 50C9 72 20 91 44 91C50 91 66 91 76 76'], G: [88, 'M78 22C68 9 52 9 46 9C20 9 9 28 9 50C9 72 20 91 46 91H79V53H50'], H: [80, 'M10 0V100M70 0V100M10 50H70'], I: [20, 'M10 0V100'],
  M: [102, 'M10 100V6L51 74L92 6V100'], N: [84, 'M10 100V6L74 94V0'], O: [94, 'M47 9C20 9 9 28 9 50C9 72 20 91 47 91C74 91 85 72 85 50C85 28 74 9 47 9Z'], R: [80, 'M10 100V10H46C76 10 76 56 46 56H10M40 56L72 100'], T: [78, 'M0 10H78M39 10V100'],
  Y: [84, 'M4 0L42 52L80 0M42 50V100'], D: [84, 'M10 10H38C62 10 75 28 75 50C75 72 62 90 38 90H10Z'], U: [82, 'M10 0V56C10 80 22 91 41 91C60 91 72 80 72 56V0'], E: [70, 'M68 10H10V90H68M10 50H60'],
};
/** Writes `word` as wide as `w` and `h` high from [x, y]; `pen` is the stroke in hundredths of the height. */
export function wide(g: CanvasRenderingContext2D, word: string, x: number, y: number, w: number, h: number, pen = 20, gap = 14, lean = 0) {
  const L = [...word].map(c => PEN[c]), all = L.reduce((a, q) => a + q[0] + gap, -gap); g.save(); g.translate(x, y); g.transform(w / all, 0, 0, h / 100, 0, 0); g.transform(1, 0, -lean, 1, lean * 100, 0); g.lineWidth = pen; g.lineJoin = 'miter'; g.lineCap = 'butt';
  for (const [n, d] of L) { g.stroke(new Path2D(d)); g.translate(n + gap, 0); } g.restore();
}
/** Drop bar from the clamp at `C`, wound with tape, with its brake hoods and levers. Gives the place of the right hand on the hood. */
export const HOODS = (C: V3): V3 => [.21, C[1] + .024, C[2] - .098];
export function drops(k: Kit, C: V3, tape: (k: Kit) => unknown, metal: (k: Kit) => unknown = DARK) {
  const n = V(k), P = ([[0, 0, 0], [.05, 0, 0], [.13, 0, .002], [.180, -.001, -.004], [.203, -.004, -.034], [.208, -.012, -.071], [.211, -.044, -.092], [.214, -.088, -.083], [.216, -.117, -.052], [.217, -.125, -.012], [.217, -.127, .030]] as V3[]).map(q => add(C, q)); metal(k); k.cyl(add(C, [-.085, 0, 0]), add(C, [.085, 0, 0]), .0155, .0155, n);
  pair(k, () => {
    tape(k); const w = curve([add(C, [.085, 0, 0]), ...P.slice(2)], k); k.tube(w, .0158, low(k) ? 6 : 12, true); if (!low(k)) for (let i = 1; i < w.length - 1; i++) k.cyl(w[i], mix3(w[i], w[i + 1], .13), .0163, .0163, 12, false); BLACK(k, .4); k.cyl(P[10], add(P[10], [0, 0, .005]), .016, .014, n, true);
    const h = (y: number, z: number, x = .2085): V3 => add(C, [x, y, z]); RUBBERY(k); oval(k, [h(-.012, -.066), h(-.002, -.082), h(.001, -.112), h(.012, -.138), h(.034, -.150), h(.046, -.150)], [.013, .0155, .0145, .0145, .012, .007], [.014, .019, .0185, .017, .0125, .007], .9);
    metal(k); oval(k, [h(-.004, -.142), h(-.034, -.153, .21), h(-.072, -.146, .215), h(-.102, -.130, .221), h(-.112, -.122, .222)], [.007, .008, .0085, .008, .006], [.009, .0065, .0055, .0055, .005], .8); oval(k, [h(-.012, -.134, .2), h(-.046, -.141, .198), h(-.066, -.133, .2)], [.004, .006, .004], [.008, .009, .006], .8);
  });
}
const RUBBERY = TONE(0x19191b, .7);
