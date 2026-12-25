/** Wheels, drawn with the axle along X and the outer face toward +X. */
import type { Kit, V3 } from '../world/kit.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import type { P2 } from './skin.ts';

export interface WheelSpec { r: number; w: number; rim: number; spokes: number; kind: 'sport' | 'star' | 'race' | 'five' | 'scooter' }
export function wheel(k: Kit, s: WheelSpec) {
  const { r, w, rim } = s, h = w / 2;
  k.push(0, 0, 0, 0, 0, -Math.PI / 2); // lathe axis Y -> +X
  const round = s.kind === 'scooter';
  const plain = k.detail < .6 && !round; if (plain) RUBBER(k).lathe([[rim - 0.004, -h * 0.86], [r * 0.9, -h], [r, -h * 0.72], [r, h * 0.72], [r * 0.965, h * 0.94], [r * 0.88, h], [rim - 0.004, h * 0.9]], 34); else RUBBER(k).lathe(round ? [[rim - 0.004, -h * 0.62], [rim + 0.012, -h * 0.8], [r * 0.86, -h], [r * 0.95, -h * 0.72], [r * 0.992, -h * 0.34], [r, 0], [r * 0.992, h * 0.34], [r * 0.95, h * 0.72], [r * 0.86, h], [rim + 0.012, h * 0.8], [rim - 0.004, h * 0.62]]
    : [[rim - 0.004, -h * 0.86], [rim + 0.012, -h * 0.98], [r * 0.9, -h], [r * 0.965, -h * 0.94], [r * 0.99, -h * 0.84], [r, -h * 0.66], [r, h * 0.66], [r * 0.99, h * 0.84], [r * 0.965, h * 0.94], [r * 0.93, h * 0.99], [r * 0.88, h], [rim + 0.012, h * 0.97], [rim - 0.004, h * 0.86]], 56);
  // tread grooves
  on(k, Z.plain, 0x0c0c0d, 1); if (k.detail > .6) for (const y of round ? [-0.2, 0.2] : [-0.42, 0, 0.42]) k.lathe([[r + 0.0008, y * h - 0.004], [r + 0.0008, y * h + 0.004]], 44);
  if (!round) { (s.kind === 'race' || s.kind === 'five' ? centreLock : forged)(k, s, h); k.pop(); return; }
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
const HORSE: [number, number][] = [[35, 3], [38, 10], [50, 16], [57, 35], [70, 48], [80, 64], [84, 50], [80, 30], [90, 12], [99, 13], [91, 33], [95, 55], [80, 78], [73, 93], [80, 104], [75, 120], [63, 120], [70, 105], [52, 82], [41, 93], [44, 106], [36, 117], [28, 117], [36, 104], [32, 92], [41, 76], [36, 68], [17, 84], [8, 82], [22, 66], [36, 58], [11, 59], [2, 51], [23, 44], [37, 46], [34, 32], [16, 36], [11, 31], [24, 13]];
/** Forged rim: a thin bright lip, and pairs of slim arms that part at a knee and meet the lip close together. Drawn with the axle along Y. */
function forged(k: Kit, s: WheelSpec, h: number) {
  const low = k.detail < .6, n = (q: number) => (low ? q * .55 : q), { rim: R } = s, lip = h * 0.92, P = Math.PI, metal = () => (s.kind === 'star' ? on(k, Z.chrome, 0xc9cdd2, 0.32, 0.78) : STEEL(k, 0.3, 0xd3d6da)), hub = lip - 0.052, cap = R * 0.118;
  metal().lathe(low ? [[R + 0.005, lip], [R - 0.004, lip + 0.008], [R - 0.012, lip - 0.002]] : [[R - 0.004, lip - 0.004], [R + 0.005, lip + 0.003], [R + 0.003, lip + 0.008], [R - 0.007, lip + 0.007], [R - 0.012, lip - 0.002]], n(56));
  STEEL(k, 0.42, 0x8f9296).lathe(low ? [[R - 0.012, lip - 0.002], [R - 0.024, lip - 0.040]] : [[R - 0.012, lip - 0.002], [R - 0.021, lip - 0.018], [R - 0.024, lip - 0.040]], n(56)); on(k, Z.plain, 0x1f2124, 0.6, 0.4).lathe(low ? [[R - 0.024, lip - 0.040], [R - 0.034, -lip]] : [[R - 0.024, lip - 0.040], [R - 0.030, lip * 0.35], [R - 0.034, -lip * 0.5], [R - 0.012, -lip]], n(44));
  // height of the face: dished at the hub, rising to the lip
  const face = (r: number) => hub + (lip - 0.010 - hub) * Math.pow(Math.min(1, Math.max(0, (r / R - 0.2) / 0.76)), 0.75);
  metal().lathe(low ? [[R * 0.25, hub - 0.03], [R * 0.235, hub - 0.004], [cap + 0.006, hub - 0.002], [cap, hub + 0.007]] : [[R * 0.27, hub - 0.045], [R * 0.255, hub - 0.012], [R * 0.235, hub - 0.004], [cap + 0.006, hub - 0.002], [cap + 0.004, hub + 0.006], [cap, hub + 0.007]], n(40));
  BLACK(k, 0.9).lathe([[R * 0.44, hub - 0.05], [0.001, hub - 0.046]], n(24));
  const star = s.kind === 'star'; // centre cap: yellow with a horse, or black with a gold shield and a bull
  (star ? on(k, Z.plain, 0xf2c500, 0.3) : GLOSS(k)).lathe([[cap, hub + 0.007], [cap - 0.003, hub + 0.011], [0.001, hub + 0.012]], n(28));
  if (star) { if (!low) { k.push(0, hub + 0.0125, 0, P, -P / 2, 0, cap * 1.35 / 120); GLOSS(k).poly(HORSE.map(([x, y]): [number, number] => [x - 50, 60 - y]).reverse(), 6, { b: 0, back: false }); k.pop(); } } else {
  k.push(0, hub + 0.0125, 0, P, -P / 2, 0, cap * 1.5 / 120); on(k, Z.plain, 0xd9a93a, 0.35, 0.6);
  k.poly([[-42, -44], [0, -52], [42, -44], [39, 12], [24, 40], [0, 57], [-24, 40], [-39, 12]].map(([x, y]) => [x, -y] as [number, number]).reverse(), 6, { b: 0, back: false }); if (!low) GLOSS(k).poly([[-36, -38], [0, -45], [36, -38], [33, 10], [20, 34], [0, 49], [-20, 34], [-33, 10]].map(([x, y]) => [x, -y] as [number, number]).reverse(), 10, { b: 0, back: false });
  if (!low) on(k, Z.plain, 0xe6b94a, 0.35, 0.6).poly([[-27, 4], [-20, -10], [-24, -17], [-13, -13], [4, -21], [24, -14], [30, -25], [31, -9], [25, 6], [28, 21], [22, 22], [14, 8], [10, 26], [5, 25], [4, 7], [-9, 9], [-19, 22], [-24, 18], [-15, 6], [-25, 8]].map(([x, y]) => [x, -y] as [number, number]).reverse(), 13, { b: 0, back: false }); k.pop(); }
  for (let i = 0; i < 5 && !low; i++) { // bolts in dark wells, one between the arms of each pair
    const t = (i / 5) * P * 2, c = Math.sin(t) * R * 0.193, q = Math.cos(t) * R * 0.193; BLACK(k, 1).lathe([[0.0145, hub - 0.0025], [0.0001, hub - 0.0025]], 12, c, 0, q); STEEL(k, 0.4, 0x54575b).lathe([[0.0085, hub - 0.003], [0.0085, hub + 0.004], [0.007, hub + 0.0055], [0.0001, hub + 0.0055]], 6, c, 0, q);
  }
  metal(); const D = P / 180;
  for (let i = 0; i < s.spokes; i++) for (const q of [-1, 1]) {
    const a0 = (i / s.spokes) * P * 2, key: [number, number, number][] = star ? [[0.20, 24, 0.060], [0.32, 16.5, 0.056], [0.44, 12.8, 0.052], [0.56, 10.9, 0.050], [0.70, 9.8, 0.050], [0.84, 9.2, 0.054], [0.93, 9.2, 0.064], [0.99, 9.4, 0.085]] : [[0.185, 37, 0.030], [0.30, 29.5, 0.036], [0.44, 23.5, 0.040], [0.50, 21.4, 0.040], [0.66, 15.6, 0.034], [0.82, 11.6, 0.035], [0.93, 9.7, 0.042], [0.99, 8.9, 0.060]]; if (low) key.splice(5, 1), key.splice(3, 1), key.splice(1, 1);
    const mid = key.map(([r, a]): [number, number] => [r * R * Math.sin(a0 + q * a * D), r * R * Math.cos(a0 + q * a * D)]);
    const p = (v: number, side: number, y: number): V3 => { const j = Math.round(v * (key.length - 1)), a = mid[Math.max(0, j - 1)], b = mid[Math.min(key.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = side * key[j][2] * R * 0.5; return [mid[j][0] + ((b[1] - a[1]) / l) * w, face(key[j][0] * R) + y, mid[j][1] - ((b[0] - a[0]) / l) * w]; };
    const strip = (a: number, ya: number, b: number, yb: number) => tape(k, key.length - 1, (u, v) => p(v, a + (b - a) * u, ya + (yb - ya) * u));
    if (low) { strip(-1.2, -0.038, -.85, 0); strip(-.85, 0, .85, 0); strip(.85, 0, 1.2, -0.038); continue; }
    strip(-1.35, -0.038, -1, -0.007); strip(-1, -0.007, -0.5, 0.001); strip(-0.5, 0.001, 0.5, 0.001); strip(0.5, 0.001, 1, -0.007); strip(1, -0.007, 1.35, -0.038);
  }
}
/** Black rim held by one big nut: ten slim spokes that leave the hub in pairs and reach the rim evenly spread, or five thick hollow ones ('five'). Drawn with the axle along Y. */
function centreLock(k: Kit, s: WheelSpec, h: number) {
  const low = k.detail < .6, { rim: R } = s, lip = h * .92, P = Math.PI, hub = lip - .062, metal = (r = .34) => on(k, Z.accent, 0xffffff, r, .55);
  metal().lathe(low ? [[R + .005, lip], [R - .004, lip + .007], [R - .013, lip - .004]] : [[R - .004, lip - .004], [R + .005, lip + .002], [R + .003, lip + .007], [R - .006, lip + .007], [R - .012, lip + .001], [R - .015, lip - .012]], low ? 32 : 60);
  metal(.5).lathe(low ? [[R - .013, lip - .004], [R - .030, lip * .3], [R - .012, -lip]] : [[R - .015, lip - .012], [R - .024, lip - .040], [R - .030, lip * .3], [R - .034, -lip * .5], [R - .012, -lip]], low ? 24 : 44);
  const face = (r: number) => hub + (lip - .014 - hub) * Math.pow(Math.min(1, Math.max(0, (r / R - .24) / .72)), .8);
  // hub, then the nut: a toothed ring round a flat cap
  metal().lathe([[R * .30, hub - .05], [R * .285, hub - .010], [R * .26, hub - .002], [.052, hub], [.050, hub + .008]], low ? 20 : 40);
  on(k, Z.plain, 0x2a2c30, .38, .6).lathe([[.050, hub + .004], [.049, hub + .020], [.045, hub + .024], [.036, hub + .024], [.034, hub + .018], [.0005, hub + .018]], low ? 14 : 36);
  if (!low) { on(k, Z.plain, 0x0d0e10, .6); for (let i = 0; i < 10; i++) { const a = (i / 10) * P * 2; k.push(Math.sin(a) * .0405, hub + .0245, Math.cos(a) * .0405, a); k.box(.012, .002, .005, 0, 0, 0, { b: 0 }); k.pop(); } on(k, Z.plain, 0xd8dbde, .4, .4); for (const x of [-.011, 0, .011]) k.box(.008, .001, .011, x, hub + .0186, 0, { b: 0 }); }
  if (s.kind === 'five') { STEEL(k, .3, 0xc9cdd1).lathe([[.034, hub + .018], [.033, hub + .023], [.0005, hub + .024]], low ? 12 : 28); hollow(k, s, face, metal); return; }
  metal(); const D = P / 180, key: [number, number, number][] = low ? [[.20, 10, .11], [.45, 14, .062], [.97, 18, .075]] : [[.20, 9, .12], [.30, 11.5, .085], [.42, 13.6, .066], [.62, 16, .056], [.84, 17.6, .058], [.93, 18, .068], [.985, 18.2, .095]];
  for (let i = 0; i < s.spokes; i++) for (const q of [-1, 1]) {
    const a0 = (i / s.spokes) * P * 2, mid = key.map(([r, a]): [number, number] => [r * R * Math.sin(a0 + q * a * D), r * R * Math.cos(a0 + q * a * D)]);
    const p = (v: number, side: number, y: number): V3 => { const j = Math.round(v * (key.length - 1)), a = mid[Math.max(0, j - 1)], b = mid[Math.min(key.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = side * key[j][2] * R * .5; return [mid[j][0] + ((b[1] - a[1]) / l) * w, face(key[j][0] * R) + y, mid[j][1] - ((b[0] - a[0]) / l) * w]; };
    const strip = (a: number, ya: number, b: number, yb: number) => tape(k, key.length - 1, (u, v) => p(v, a + (b - a) * u, ya + (yb - ya) * u));
    if (low) { strip(-1.15, -.034, -.8, 0); strip(-.8, 0, .8, 0); strip(.8, 0, 1.15, -.034); continue; }
    strip(-1.3, -.036, -1, -.006); strip(-1, -.006, -.55, 0); strip(-.55, 0, .55, 0); strip(.55, 0, 1, -.006); strip(1, -.006, 1.3, -.036);
  }
}
/** Five straight carbon tubes: a flat front with slanted shoulders, spreading into the hub and the rim. */
function hollow(k: Kit, s: WheelSpec, face: (r: number) => number, metal: (r?: number) => Kit) {
  const low = k.detail < .6, { rim: R } = s, key: P2[] = low ? [[.17, .28], [.40, .20], [.80, .19], [.985, .34]] : [[.17, .34], [.24, .26], [.34, .215], [.50, .19], [.70, .18], [.84, .195], [.92, .235], [.985, .36]];
  metal(.3); for (let i = 0; i < s.spokes; i++) {
    const a = (i / s.spokes) * Math.PI * 2, p = (v: number, side: number, y: number): V3 => { const [r, w] = key[Math.round(v * (key.length - 1))], q = side * w * R * .5; return [r * R * Math.sin(a) + q * Math.cos(a), face(r * R) + y, r * R * Math.cos(a) - q * Math.sin(a)]; };
    for (const [x0, y0, x1, y1] of low ? [[-1, -.045, -.62, 0], [-.62, 0, .62, 0], [.62, 0, 1, -.045]] : [[-1.02, -.060, -1, -.022], [-1, -.022, -.60, -.002], [-.60, -.002, 0, .004], [0, .004, .60, -.002], [.60, -.002, 1, -.022], [1, -.022, 1.02, -.060]]) tape(k, key.length - 1, (u, v) => p(v, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u));
  }
}
/** A strip whose cross-section must keep its number of steps at any detail. */
function tape(k: Kit, n: number, f: (u: number, v: number) => V3) { const d = k.detail; k.detail = 1; k.sheet(1, n, f); k.detail = d; }
/** Brake disc and caliper: they sit still while the wheel turns. `ang` turns the caliper round the axle. */
export function brake(k: Kit, x: number, y: number, z: number, r: number, s: 1 | -1, ang: number, color: number) {
  k.push(x, y, z, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  const low = k.detail < .6; STEEL(k, 0.38, 0x8d8f93).lathe(low ? [[r, 0], [r, 0.008], [r * 0.45, 0.008]] : [[r * 0.45, -0.008], [r, -0.008], [r, 0.008], [r * 0.45, 0.008], [r * 0.45, -0.008]], 36); if (!low) BLACK(k, 0.5).lathe([[0.001, 0.012], [r * 0.46, 0.012], [r * 0.46, -0.012]], 20);
  BLACK(k, 1); for (let i = 0; i < 30 && k.detail > .6; i++) { const t = (i / 30) * Math.PI * 2, q = r * (0.58 + 0.13 * (i % 3)); k.cyl([Math.sin(t) * q, 0.0078, Math.cos(t) * q], [Math.sin(t) * q, 0.0086, Math.cos(t) * q], 0.004, 0.004, 5); }
  // caliper: a fat arc hugging the disc, narrower at its ends
  const a = 0.46, sec: [number, number][] = [[0.60, 0.026], [0.66, 0.036], [1.02, 0.036], [1.10, 0.024], [1.10, -0.024], [1.02, -0.034], [0.60, -0.03], [0.60, 0.026]], q = s > 0 ? Math.PI / 2 + ang : Math.PI / 2 + ang, pt = (i: number, u: number): V3 => { const t = q + (u * 2 - 1) * a, e = 1 - 0.35 * Math.pow(Math.abs(u * 2 - 1), 6); return [Math.sin(t) * r * sec[i][0] * (sec[i][0] > 0.9 ? 1 - 0.05 * (1 - e) : 1), sec[i][1] * e, Math.cos(t) * r * sec[i][0]]; };
  on(k, Z.plain, color, 0.3); for (let i = 0; i + 1 < (low ? 5 : sec.length); i++) k.sheet(low ? 5 : 8, 1, (u, v) => { const A = pt(i, u), B = pt(i + 1, u); return [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * v]; }, { two: !low });
  k.pop();
}
