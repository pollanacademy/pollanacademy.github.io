/** Wheels, drawn with the axle along X and the outer face toward +X. */
import type { Kit, V3 } from '../world/kit.ts';
import { BLACK, on, RUBBER, STEEL, Z } from './paint.ts';

export interface WheelSpec { r: number; w: number; rim: number; spokes: number; kind: 'sport' | 'scooter' }
export function wheel(k: Kit, s: WheelSpec) {
  const { r, w, rim } = s, h = w / 2;
  k.push(0, 0, 0, 0, 0, -Math.PI / 2); // lathe axis Y -> +X
  const round = s.kind === 'scooter';
  RUBBER(k).lathe(round ? [[rim - 0.004, -h * 0.62], [rim + 0.012, -h * 0.8], [r * 0.86, -h], [r * 0.95, -h * 0.72], [r * 0.992, -h * 0.34], [r, 0], [r * 0.992, h * 0.34], [r * 0.95, h * 0.72], [r * 0.86, h], [rim + 0.012, h * 0.8], [rim - 0.004, h * 0.62]]
    : [[rim - 0.004, -h * 0.86], [rim + 0.012, -h * 0.98], [r * 0.9, -h], [r * 0.965, -h * 0.94], [r * 0.99, -h * 0.84], [r, -h * 0.66], [r, h * 0.66], [r * 0.99, h * 0.84], [r * 0.965, h * 0.94], [r * 0.93, h * 0.99], [r * 0.88, h], [rim + 0.012, h * 0.97], [rim - 0.004, h * 0.86]], 56);
  // tread grooves
  on(k, Z.plain, 0x0c0c0d, 1); for (const y of round ? [-0.2, 0.2] : [-0.42, 0, 0.42]) k.lathe([[r + 0.0008, y * h - 0.004], [r + 0.0008, y * h + 0.004]], 44);
  if (!round) { forged(k, s, h); k.pop(); return; }
  // rim: lip, barrel, hub
  const lip = h * 0.62;
  on(k, Z.accent, 0xffffff, 0.24, 0.75).lathe([[rim - 0.03, -lip], [rim, -lip], [rim, -lip + 0.008], [rim - 0.022, -lip * 0.5], [rim - 0.026, lip * 0.5], [rim, lip - 0.008], [rim, lip], [rim - 0.014, lip + 0.001], [rim - 0.026, lip - 0.018], [rim - 0.034, lip * 0.4], [rim - 0.034, -lip]], 44);
  const face = h * 0.35, hub = 0.045;
  on(k, Z.accent, 0xffffff, 0.24, 0.75).lathe([[0.001, face - 0.05], [hub, face - 0.05], [hub * 1.05, face - 0.006], [hub * 0.86, face + 0.004], [hub * 0.55, face + 0.004], [hub * 0.5, face - 0.006], [0.001, face - 0.006]], 24);
  k.pop();
  // spokes: each one leaves the hub as one and splits in two toward the rim
  on(k, Z.accent, 0xffffff, 0.24, 0.75);
  for (let i = 0; i < s.spokes; i++) {
    k.push(0, 0, 0, 0, (i / s.spokes) * Math.PI * 2); const R = rim - 0.022, a = (Math.PI / s.spokes) * 0.36, wd = 0.012, th = 0.011;
    for (const q of [-1, 1]) k.sheet(8, 10, (u, v): V3 => {
      const r = hub * 0.7 + (R - hub * 0.7) * v, open = Math.max(0, (v - 0.12) / 0.88), an = q * a * Math.pow(open, 0.85) + q * 0.05 * (1 - open), b = u * Math.PI * 2, sq = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), 0.45);
      const x = face - 0.014 - 0.02 * Math.sin(Math.PI * v), w = wd * (1.15 - 0.35 * v);
      return [x + sq(Math.sin(b)) * th, r * Math.cos(an) - sq(Math.cos(b)) * w * Math.sin(an), r * Math.sin(an) + sq(Math.cos(b)) * w * Math.cos(an)];
    }, { two: true });
    k.pop();
  }
}
/** Forged rim with twin spokes: flat bevelled faces, a stepped lip and a dished hub. Drawn with the axle along Y. */
function forged(k: Kit, s: WheelSpec, h: number) {
  const { rim } = s, lip = h * 0.9, hub = 0.066, metal = () => on(k, Z.accent, 0xffffff, 0.3, 0.7), P = Math.PI;
  metal().lathe([[rim - 0.004, lip - 0.003], [rim + 0.004, lip + 0.002], [rim + 0.002, lip + 0.007], [rim - 0.010, lip + 0.007], [rim - 0.014, lip - 0.002], [rim - 0.024, lip - 0.008], [rim - 0.028, lip - 0.03]], 56);
  on(k, Z.accent, 0x9a9a9a, 0.42, 0.7).lathe([[rim - 0.028, lip - 0.03], [rim - 0.042, lip * 0.35], [rim - 0.046, -lip * 0.5], [rim - 0.012, -lip]], 40);
  const top = lip - 0.016, dish = 0.026, at = (r: number) => top - dish * Math.pow(1 - Math.min(1, Math.max(0, (r - hub) / (rim - hub))), 1.6);
  metal().lathe([[hub + 0.012, at(hub) - 0.05], [hub + 0.012, at(hub) - 0.012], [hub, at(hub) + 0.002], [0.036, at(hub) + 0.002], [0.034, at(hub) - 0.002]], 30);
  on(k, Z.plain, 0x0b0c0e, 0.2).lathe([[0.034, at(hub) - 0.002], [0.033, at(hub) + 0.006], [0.028, at(hub) + 0.009], [0.001, at(hub) + 0.009]], 24);
  for (let i = 0; i < 5; i++) { const t = ((i + 0.5) / 5) * P * 2, c = Math.sin(t) * 0.051, q = Math.cos(t) * 0.051; BLACK(k, 0.9).cyl([c, at(hub) + 0.0025, q], [c, at(hub) + 0.003, q], 0.0105, 0.0105, 8); STEEL(k, 0.3, 0x6d6f73).cyl([c, at(hub) - 0.002, q], [c, at(hub) + 0.006, q], 0.0075, 0.0065, 6); }
  metal();
  for (let i = 0; i < s.spokes; i++) for (const q of [-1, 1]) {
    const a0 = (i / s.spokes) * P * 2, r0 = hub - 0.004, r1 = rim - 0.018, n = 6;
    // half angle between the twins and half width of one spoke, hub to rim
    const an = (v: number) => a0 + q * (v < 0.55 ? 0.16 + 0.03 * (v / 0.55) : 0.19 + 0.10 * ((v - 0.55) / 0.45)), wd = (v: number) => 0.0125 - 0.0035 * Math.sin(P * Math.min(1, v * 1.1)) + 0.009 * Math.max(0, v - 0.8) / 0.2;
    const p = (v: number, side: number, y: number): V3 => { const r = r0 + (r1 - r0) * v, t = an(v), w = side * wd(v) * Math.min(1, 0.6 + v * 3); return [r * Math.sin(t) + w * Math.cos(t), at(r) + y, r * Math.cos(t) - w * Math.sin(t)]; };
    const strip = (a: number, ya: number, b: number, yb: number) => k.sheet(1, n, (u, v) => p(v, a + (b - a) * u, ya + (yb - ya) * u), { flip: false });
    strip(-1.25, -0.034, -1, -0.004); strip(-1, -0.004, -0.62, 0.001); strip(-0.62, 0.001, 0.62, 0.001); strip(0.62, 0.001, 1, -0.004); strip(1, -0.004, 1.25, -0.034);
  }
}
/** Brake disc and caliper: they sit still while the wheel turns. `ang` turns the caliper round the axle. */
export function brake(k: Kit, x: number, y: number, z: number, r: number, s: 1 | -1, ang: number, color: number) {
  k.push(x, y, z, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  STEEL(k, 0.38, 0x8d8f93).lathe([[r * 0.45, -0.008], [r, -0.008], [r, 0.008], [r * 0.45, 0.008], [r * 0.45, -0.008]], 36); BLACK(k, 0.5).lathe([[0.001, 0.012], [r * 0.46, 0.012], [r * 0.46, -0.012]], 20);
  BLACK(k, 1); for (let i = 0; i < 30; i++) { const t = (i / 30) * Math.PI * 2, q = r * (0.58 + 0.13 * (i % 3)); k.cyl([Math.sin(t) * q, 0.0078, Math.cos(t) * q], [Math.sin(t) * q, 0.0086, Math.cos(t) * q], 0.004, 0.004, 5); }
  // caliper: a fat arc hugging the disc, narrower at its ends
  const a = 0.46, sec: [number, number][] = [[0.60, 0.026], [0.66, 0.036], [1.02, 0.036], [1.10, 0.024], [1.10, -0.024], [1.02, -0.034], [0.60, -0.03], [0.60, 0.026]], q = s > 0 ? Math.PI / 2 + ang : Math.PI / 2 + ang, pt = (i: number, u: number): V3 => { const t = q + (u * 2 - 1) * a, e = 1 - 0.35 * Math.pow(Math.abs(u * 2 - 1), 6); return [Math.sin(t) * r * sec[i][0] * (sec[i][0] > 0.9 ? 1 - 0.05 * (1 - e) : 1), sec[i][1] * e, Math.cos(t) * r * sec[i][0]]; };
  on(k, Z.plain, color, 0.3); for (let i = 0; i + 1 < sec.length; i++) k.sheet(8, 1, (u, v) => { const A = pt(i, u), B = pt(i + 1, u); return [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * v]; }, { two: true });
  k.pop();
}
