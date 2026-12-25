/** Xích lô: the passenger in front between two wheels, the driver pedalling behind. Metres, nose to -z, origin on the ground between the axles. */
import { Kit, type V3 } from '../world/kit.ts';
import { on, RUBBER, STEEL, Z } from '../vehicles/paint.ts';
import { curve } from '../vehicles/parts.ts';
import type { Build, Built, Seat } from '../vehicles/types.ts';

const R = 0.33, FRONT = -0.62, BACK = 0.78, SIDE = 0.5, CRANK = { at: [0, 0.39, 0.33] as V3, arm: 0.165, x: 0.13, gear: 2.1 };
/** Half its width, ends and axle distance, for the traffic; and circles along the body, [z, radius]. */
export const CYCLO = { half: 0.58, nose: 1.2, tail: 1.12, base: BACK - FRONT, body: [[-0.72, 0.56], [-0.2, 0.52], [0.35, 0.34], [0.8, 0.34]] as [number, number][] };
const DRIVER: Seat = { hip: [0, 1.03, 0.6], hands: [[0.24, 1.1, 0.1], [-0.24, 1.1, 0.1]], feet: [[0.12, 0.404, 0.255], [-0.12, 0.404, 0.585]], lean: 0.2, door: [-0.6, 0, 0.5] };
/** The passenger's place counts from the foot board, `FLOOR` above the road. */
export const FLOOR = 0.24, GUEST: Seat = { hip: [0, 0.43, -0.4], hands: [[0.12, 0.53, -0.66], [-0.12, 0.53, -0.66]], feet: [[0.1, 0, -0.86], [-0.1, 0, -0.86]], lean: -0.2, door: [0, 0, -1.4] };

function wheel(k: Kit, fine: number) {
  const seg = fine ? 32 : 16, n = fine ? 20 : 10, t = 0.02, m = fine ? 7 : 4; k.push(0, 0, 0, 0, 0, -Math.PI / 2);
  RUBBER(k).lathe(Array.from({ length: m + 1 }, (_, i): [number, number] => { const a = -2.3 + (4.6 * i) / m; return [R - t + Math.cos(a) * t, Math.sin(a) * t]; }), seg);
  STEEL(k, 0.25).lathe([[R - 0.031, -0.013], [R - 0.045, -0.006], [R - 0.045, 0.006], [R - 0.031, 0.013]], seg); k.pop();
  k.cyl([-0.05, 0, 0], [0.05, 0, 0], 0.022, 0.022, fine ? 10 : 6);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, s = i % 2 ? 0.035 : -0.035, b = a + (i % 4 < 2 ? 0.6 : -0.6); k.cyl([s, Math.cos(b) * 0.02, Math.sin(b) * 0.02], [0, Math.cos(a) * (R - 0.043), Math.sin(a) * (R - 0.043)], fine ? 0.0013 : 0.002, undefined, 3, false); }
}
function make(detail: number): Built {
  const fine = detail > 0.35 ? 1 : 0, K = (seed: number) => new Kit(() => 0, detail, seed), k = K(1), n = fine ? 10 : 5, per = fine ? 12 : 6, rod = (a: V3, b: V3, r: number) => k.cyl(a, b, r, r, n, false), bend = (p: V3[], r: number) => k.tube(curve(p, k), r, n);
  const PAINT = () => on(k, Z.paint, 0xffffff, 0.35, 0.2), CHROME = () => STEEL(k, 0.18, 0xd2d5d8), VINYL = (c = 0x8f1f22) => on(k, Z.plain, c, 0.5), both = (f: (s: 1 | -1) => void) => { f(1); f(-1); };
  // frame: one long tube, the fork of the rear wheel, the saddle post
  PAINT(); bend([[0, 0.36, FRONT], [0, 0.32, -0.2], [0, 0.39, CRANK.at[2]]], 0.021); rod([0, 0.39, CRANK.at[2]], [0, 0.9, 0.6], 0.017); rod([0, 0.86, 0.585], [0, 0.6, -0.12], 0.015); rod([0, 0.6, -0.12], [0, 0.34, -0.14], 0.017);
  both(s => { rod([s * 0.045, 0.385, CRANK.at[2] + 0.03], [s * 0.065, R, BACK], 0.011); rod([s * 0.02, 0.84, 0.59], [s * 0.065, R, BACK], 0.009); });
  rod([-SIDE, R, FRONT], [SIDE, R, FRONT], 0.016); rod([-0.36, 0.34, -0.14], [0.36, 0.34, -0.14], 0.014); both(s => { rod([s * 0.36, 0.34, -0.14], [s * 0.36, 0.34, -0.95], 0.014); bend([[s * 0.34, 0.34, -0.9], [s * 0.3, 0.26, -1.0], [s * 0.3, FLOOR - 0.02, -1.18]], 0.012); });
  k.box(0.66, 0.022, 0.34, 0, FLOOR - 0.012, -1.03, { b: 0.006 }); on(k, Z.plain, 0x2a2b2d, 0.8).box(0.6, 0.006, 0.28, 0, FLOOR + 0.001, -1.03, { b: 0 }); PAINT(); k.box(0.7, 0.2, 0.02, 0, 0.42, -0.72, { b: 0.006 });
  // seat: a box, a cushion, a back and two arm rests in buttoned vinyl
  k.box(0.72, 0.12, 0.56, 0, 0.45, -0.44, { b: 0.012 }); VINYL().box(0.7, 0.1, 0.54, 0, 0.555, -0.45, { b: 0.03 }); k.box(0.7, 0.5, 0.075, 0, 0.83, -0.125, { r: [0.2, 0, 0], b: 0.03 }); on(k, Z.plain, 0x6c1518, 0.6); for (const x of [-0.2, 0, 0.2]) k.box(0.008, 0.47, 0.079, x, 0.83, -0.125, { r: [0.2, 0, 0], b: 0 });
  PAINT(); k.box(0.74, 0.52, 0.02, 0, 0.83, -0.07, { r: [0.2, 0, 0], b: 0.008 }); both(s => { PAINT(); k.box(0.022, 0.24, 0.56, s * 0.37, 0.62, -0.42, { b: 0.008 }); VINYL().box(0.055, 0.035, 0.5, s * 0.372, 0.755, -0.42, { b: 0.014 }); CHROME(); bend([[s * 0.385, 0.76, -0.68], [s * 0.4, 0.68, -0.76], [s * 0.4, 0.5, -0.78], [s * 0.385, 0.38, -0.72]], 0.009); });
  // mudguards over the front wheels, one over the rear
  const guard = (x: number, z: number, a: number, b: number, w: number) => k.sheet(fine ? 4 : 2, per, (u, v) => { const g = a + (b - a) * v, r = R + 0.03 - 0.012 * (2 * u - 1) ** 2; return [x + (2 * u - 1) * w, R + Math.cos(g) * r, z - Math.sin(g) * r]; }, { two: true });
  PAINT(); both(s => guard(s * SIDE, FRONT, 1.1, -1.5, 0.042)); guard(0, BACK, 0.7, -1.7, 0.04);
  // hood, half up: folds of canvas on hoops that turn about the arm rests
  const hoop = (g: number, x: number, r: number): V3 => { const c = Math.cos(x * Math.PI), h = (0.02 + 0.98 * Math.abs(Math.sin(x * Math.PI)) ** 0.55) * r; return [Math.sign(c) * Math.abs(c) ** 0.6 * 0.405, 0.78 + h * Math.cos(g), -0.16 - h * Math.sin(g)]; }, A = -0.32, B = 0.86, m = fine ? 5 : 3;
  on(k, Z.accent, 0xffffff, 0.8); k.sheet(fine ? 14 : 8, fine ? m * 3 : m, (u, v) => hoop(A + (B - A) * v, u, 0.8 - (fine ? 0.02 * Math.sin(v * m * Math.PI) ** 2 : 0)), { two: true });
  // and closed behind, down to the back of the seat
  k.sheet(fine ? 14 : 8, 2, (u, v) => { const p = hoop(A, u, 0.8), y = Math.min(p[1], 1.0); return [p[0] + (Math.max(-0.36, Math.min(0.36, p[0])) - p[0]) * v, p[1] + (y - p[1]) * v, p[2] + (-0.05 - (1.0 - y) * 0.2 - p[2]) * v]; }, { two: true });
  if (fine) {
    CHROME(); for (const g of [A, 0.27, B]) k.tube(Array.from({ length: 15 }, (_, i) => hoop(g, i / 14, 0.785)), 0.006, 5, true);
    on(k, Z.plain, 0xe8e0cc, 0.8); k.sheet(28, 1, (u, v) => { const p = hoop(B, u, 0.8); p[1] -= v * (0.035 + 0.025 * Math.abs(Math.sin(u * Math.PI * 9))) * Math.abs(Math.sin(u * Math.PI)) ** 0.4; p[2] -= 0.004; return p; }, { two: true });
  }
  // the bar the driver steers by, the saddle, the chain
  CHROME(); bend([[-0.3, 1.09, 0.13], [-0.22, 1.09, 0.06], [0.22, 1.09, 0.06], [0.3, 1.09, 0.13]], 0.012); both(s => rod([s * 0.2, 1.09, 0.06], [s * 0.3, 0.8, -0.05], 0.009)); on(k, Z.plain, 0x1a1a1b, 0.8); both(s => k.cyl([s * 0.24, 1.09, 0.076], [s * 0.315, 1.09, 0.146], 0.0165, 0.0165, 8));
  on(k, Z.plain, 0x4a2c1c, 0.55); k.sheet(fine ? 12 : 8, fine ? 7 : 4, (u, v) => { const a = u * Math.PI * 2, w = 0.028 + 0.075 * v ** 1.6, y = Math.sin(a); return [Math.cos(a) * w * Math.min(1, 6 * v + 0.35), 0.925 + (y > 0 ? 0.022 : 0.045) * y, 0.47 + 0.27 * v]; }, { two: true }); k.box(0.17, 0.05, 0.02, 0, 0.92, 0.735, { b: 0.008 });
  on(k, Z.plain, 0x4b4d50, 0.5, 0.6); for (const y of [1, -1]) k.beam([0.055, CRANK.at[1] + y * 0.09, CRANK.at[2]], [0.055, R + y * 0.042, BACK], 0.004, 0.009, { b: 0 });
  const front = K(2), rear = K(3), c = K(4), p = K(5); wheel(front, fine); wheel(rear, fine);
  STEEL(c, 0.3).push(0.055, 0, 0, 0, 0, -Math.PI / 2); c.lathe([[0.07, -0.002], [0.092, -0.002], [0.092, 0.002], [0.07, 0.002]], fine ? 24 : 12); c.pop(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; c.beam([0.055, 0, 0], [0.055, Math.cos(a) * 0.075, Math.sin(a) * 0.075], 0.004, 0.014, { b: 0 }); }
  c.cyl([-0.07, 0, 0], [0.07, 0, 0], 0.014, 0.014, 8); for (const s of [1, -1]) c.beam([s * 0.075, 0, 0], [s * 0.085, 0, -s * CRANK.arm], 0.013, 0.024, { b: 0 }); on(p, Z.plain, 0x1d1d1e, 0.8).box(0.09, 0.022, 0.07, 0, 0, 0, { b: 0.004 });
  return { body: k, glass: K(6), wheel: [front, rear], crank: { kit: c, pedal: p, ...CRANK } };
}
export const CYCLO_BUILD: Build = { make, wheels: [[SIDE, R, FRONT], [-SIDE, R, FRONT], [0, R, BACK]], radius: [R, R], ratio: 1, seat: DRIVER };
