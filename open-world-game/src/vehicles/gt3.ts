/** Porsche 911 GT3 (992): skin from gt3body.ts, everything that hangs on it from here. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { along, arches, mirror, seat, steering, stickers, unit } from './carparts.ts';
import { CELLS, gt3Lettering } from './gt3badge.ts';
import { AF, AR, carve, FR, FZ, gaps, gt3Skin, LAMP, RR, RZ } from './gt3body.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake, wheel } from './wheel.ts';

export const GT3 = { wheels: [[-.80, FR, FZ], [.80, FR, FZ], [-.776, RR, RZ], [.776, RR, RZ]] as V3[], radius: [FR, RR] as [number, number], seat: [-.36, .29, .08] as V3 };

/** A plate standing along the car: outline in [z, y], centred on x. */
function slab(k: Kit, p: P2[], x: number, th: number) {
  const q = p.map(([z, y]): P2 => [-z, y]); if (THREE.ShapeUtils.area(q.map(c => new THREE.Vector2(...c))) < 0) q.reverse(); k.push(x, 0, 0, Math.PI / 2); k.poly(q, th, { b: .002 }); k.pop();
}
/** Flat dash with round instruments, a low console, belts of trim, and the empty space behind the seats with its hoop. */
function cabin(k: Kit) {
  const low = k.detail < .6, D = [[-.92, .845], [-.72, .862], [-.52, .862], [-.475, .845], [-.48, .80], [-.455, .785], [-.46, .735], [-.52, .66], [-.60, .56], [-.68, .36]];
  on(k, Z.plain, 0x16171a, .8).sheet(low ? 16 : 28, low ? 12 : 18, (u, v) => { const [z, y] = along(D, v * 9), x = (u * 2 - 1) * lerp(.66, .77, Math.min(1, v * 3)), hood = Math.exp(-(((x + .36) / .19) ** 4)) * Math.max(0, 1 - Math.abs(v * 9 - 2.6) / 2.2), side = Math.abs(u * 2 - 1) ** 6; return [x, y + hood * .062 - side * .02, z + hood * .035]; }, { flip: true });
  on(k, Z.plain, 0x2c2e32, .35, .5).box(.98, .022, .008, .25, .765, -.452, { b: .002 }); BLACK(k, .12).box(.27, .115, .010, .02, .775, -.440, { b: .003, r: [-.12, 0, 0] });
  k.push(-.36, .815, -.448, 0, -.18); BLACK(k, .4).box(.36, .118, .012, 0, 0, -.006, { b: .004 }); k.pop();
  // console with the short lever
  const C = [[-.62, .60, .13], [-.46, .575, .13], [-.30, .505, .12], [.05, .47, .11], [.20, .50, .11], [.34, .53, .10]];
  on(k, Z.plain, 0x17181a, .6).sheet(low ? 8 : 10, low ? 8 : 16, (u, v) => { const [z, y, w] = along(C, v * 5), a = u * 2 - 1, q = Math.min(1, Math.abs(a) / .62); return [Math.sign(a) * (q < 1 ? w * q : w + (Math.abs(a) - .62) * .05), q < 1 ? y - .008 * q ** 6 : lerp(y - .008, .16, (Math.abs(a) - .62) / .38), z]; }, { flip: true });
  STEEL(k, .3, 0x8c9095).cyl([0, .53, -.33], [0, .60, -.335], .011, .009, 8); BLACK(k, .4).cyl([0, .595, -.335], [0, .655, -.345], .022, .026, 10);
  // wall and shelf behind the seats, floor mats, pedals, column, inner mirror
  on(k, Z.plain, 0x141517, .95).sheet(10, 5, (u, v) => { const [z, y, w] = along([[.40, .16, .80], [.56, .74, .74], [.70, .80, .66], [1.15, .86, .60], [1.55, .895, .52]], v * 4); return [(u * 2 - 1) * w, y, z]; }, { two: true });
  BLACK(k, .9); for (const x of [-.79, .79]) k.box(.02, .55, .32, x, .44, -.62, { b: 0 }); for (const x of [-.36, .36]) k.box(.46, .012, .62, x, .172, -.55, { b: .003 }); STEEL(k, .35, 0xa9acb0); if (!low) k.box(.055, .09, .012, -.28, .31, -.80, { r: [-.5, 0, 0], b: .003 }).box(.075, .06, .012, -.42, .33, -.78, { r: [-.5, 0, 0], b: .003 }); BLACK(k, .5).cyl([-.36, .735, -.29], [-.36, .79, -.50], .035, .05, 12);
  BLACK(k, .4).box(.22, .055, .025, 0, 1.115, -.32, { b: .010 }).beam([0, 1.13, -.33], [0, 1.18, -.30], .02, .02);
  if (low) return; const hoop: V3[] = [[-.70, .70, .60], [-.67, .92, .62], [-.58, 1.10, .64], [-.44, 1.16, .65], [0, 1.175, .65], [.44, 1.16, .65], [.58, 1.10, .64], [.67, .92, .62], [.70, .70, .60]]; BLACK(k, .4).tube(hoop, .019, 8); for (const m of [-1, 1]) k.tube([[m * .50, 1.13, .66], [m * .47, .87, 1.18]], .017, 7).tube([[m * .62, 1.05, .63], [-m * .62, .72, .60]], .017, 7);
}

const skins = new Map<number, Skin>();
export function gt3(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 12), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5))), low = detail < .6;
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(gt3Skin(detail), low ? 22 : 48), low));
  const paint = (q: Kit) => on(q, Z.paint, 0xffffff, .42, .55), bevel = low ? 0 : .002;
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], drop = (d: number) => (p: V3): V3 => [p[0], p[1] - d, p[2]];
  const round = (d: number) => (p: V3): V3 => [p[0] - d * .6, p[1], p[2] - d * .8], lampIn = (d: number) => (p: V3): V3 => [p[0], p[1] - d * .7, p[2] + d * .7];
  // --- painted skin and its returns
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.007) }).wall(k, 'door', inn(.09), { bevel: 0 }); if (!low) s.wall(k, 'gap', sink(.007), { bevel: .0015 });
  BLACK(k, .6); s.put(k, 'cowl', { to: sink(.018) }).wall(k, 'cowl', sink(.018), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'lid']); BLACK(k, .55); s.put(k, 'sill');
  // --- nose: satin black frame round a mesh, light strips, slots in the bonnet, splitter
  BLACK(k, .5); s.put(k, 'frame', { to: back(.007) }).wall(k, 'frame', back(.007), { bevel }).wall(k, 'mouth', back(.09), { bevel }); MESH(k); s.put(k, 'mouth', { to: back(.08) });
  BLACK(k, .42); for (const m of [-1, 1]) k.box(.016, .160, .075, m * .298, .243, -2.198, { b: .003 });
  BLACK(k, .3); s.wall(k, 'drl', back(.016), { bevel: 0 }).put(k, 'vent', { to: drop(.045) }).wall(k, 'vent', drop(.045), { bevel }).put(k, 'marker', { to: inn(.004) }); on(k, Z.head, 0xffffff, .25); s.put(k, 'drl', { to: back(.012) });
  { const P = [[0, -2.287], [.2, -2.278], [.40, -2.238], [.56, -2.168], [.69, -2.072], [.795, -1.972], [.85, -1.83], [.880, -1.69]], n = low ? 14 : 28; for (const m of [-1, 1]) { const at = (u: number) => along(P, u * 6.999), f = { flip: m < 0 }; BLACK(k, .5).sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x, lerp(.144, .134, v), z + (1 - v) * .05]; }, f).sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x, .134 - v * .012, z]; }, f).sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x * (1 - v * .3), .122, lerp(z, -1.6, v)]; }, f); } }
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .392, -2.290, { b: .002, r: [-.05, 0, 0] }); BLACK(k, .5).box(.49, .125, .024, 0, .392, -2.274, { b: .003, r: [-.05, 0, 0] });
  // --- lamps: round from the front though they lie back with the wing. Worked out in the disc you see from ahead, pushed out along its normal
  { const q = (u: number, v: number) => s!.find('front', LAMP[0] + u, LAMP[1] + v, 'lamp', [-2.1, -1.3])!.p, c = q(0, 0), a = q(.1, 0), b = q(-.1, 0), d = q(0, .1), e = q(0, -.1), gx = (a[2] - b[2]) / .2, gy = (d[2] - e[2]) / .2, z0 = c[2], ax = (a[2] + b[2] - 2 * z0) / .02, ay = (d[2] + e[2] - 2 * z0) / .02, N = unit([gx, gy, -1]);
    BLACK(k, .4); s.put(k, 'lamp', { to: lampIn(.05) }).wall(k, 'lamp', lampIn(.05), { bevel });
    const quad = (u: number, v: number) => z0 + gx * u + gy * v + ax * u * u + ay * v * v, off = Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2, u = Math.cos(t) * .111, v = Math.sin(t) * .111; return (s!.find('front', LAMP[0] + u, LAMP[1] + v, 'lamp', [-2.1, -1.3])?.p[2] ?? quad(u, v)) - quad(u, v); }).map(q => Math.min(q, .016));
    // where the disc meets the wing it takes the wing's own shape
    const edge = (u: number, v: number) => { const t = ((Math.atan2(v, u) / Math.PI / 2 + 1) % 1) * 24, i = Math.floor(t); return lerp(off[i % 24], off[(i + 1) % 24], t - i) * Math.min(1, Math.hypot(u, v) / .111) ** 4; };
    const pt = (m: number, u: number, v: number, h: number): V3 => [m * (c[0] + u + N[0] * h), c[1] + v + N[1] * h, quad(u, v) + edge(u, v) + N[2] * h];
    const ring = (m: number, Q: P2[], n: number, x = 0, y = 0, sq = 1, P = Q.map(([r, h]): P2 => [r * .926, h * .55])) => k.sheet(low ? Math.ceil(n * .7) : n, P.length - 1, (u, v) => { const [r, h] = P[Math.round(v * (P.length - 1))], t = u * Math.PI * 2, f = (w: number) => Math.sign(w) * Math.abs(w) ** sq; return pt(m, x * .926 + f(Math.cos(t)) * r, y * .926 + f(Math.sin(t)) * r, h); }, { flip: m > 0 });
    const kd = k.detail; k.detail = 1;
    for (const m of [-1, 1]) {
      GLOSS(k); ring(m, [[.1215, -.05], [.1205, .002], [.117, .004], [.113, .002]], 40); STEEL(k, .16, 0xb4b9bf); ring(m, [[.113, .002], [.108, .007], [.103, .005]], 40); on(k, Z.chrome, 0x2e3238, .16, .8); ring(m, [[.103, .005], [.060, .014], [.001, .017]], 32);
      for (const [x, y] of [[-.042, .042], [.042, .042], [-.042, -.042], [.042, -.042]]) { STEEL(k, .12, 0xb4b9bf); ring(m, [[.026, .013], [.0245, .022], [.020, .023], [.018, .020]], 16, x, y, .8); on(k, Z.head, 0xf4f7ff, .15); ring(m, [[.0165, .020], [.0005, .023]], 14, x, y, .8); }
      GLOSS(k); ring(m, [[.019, .017], [.017, .026], [.0005, .029]], 16); for (const w of [-1, 1]) k.sheet(1, 1, (u, v) => pt(m, w * lerp(.016, .082, u), lerp(.006, -.006, v), lerp(.0125, .0075, u)), { two: true });
    }
    k.detail = kd; }
  // --- tail: one dark band with the red line, ducktail slot, plate, black diffuser with two pipes in the middle
  GLOSS(k); s.put(k, 'bar', { to: round(.006) }).wall(k, 'bar', round(.006), { bevel }); on(k, Z.tail, 0xff2a1c, .3); s.put(k, 'led', { to: round(.0045) }); on(k, Z.tail, 0x7a1512, .3); s.put(k, 'stop', { to: round(.0045) }); on(k, Z.tail, 0xa01410, .25); s.put(k, 'reflector', { to: back(.0005) });
  BLACK(k, .5); s.put(k, 'slot', { to: back(-.05) }).wall(k, 'slot', back(-.05), { bevel }); paint(k); s.put(k, 'well', { to: back(-.012) }).wall(k, 'well', back(-.012), { bevel });
  BLACK(k, .5); s.put(k, 'diff', { to: round(.006) }).wall(k, 'diff', round(.006), { bevel }); BLACK(k, .7); s.put(k, 'tunnel', { to: back(-.10) }).wall(k, 'tunnel', back(-.10), { bevel }); BLACK(k, .5); for (const x of [.16, .27, .38]) for (const m of [-1, 1]) k.box(.010, .165, .11, m * x, .258, 2.185 - x * x * .28, { b: .002 });
  BLACK(k, .5).box(.25, .155, .10, 0, .275, 2.185, { b: .02 });
  for (const m of [-1, 1]) { k.push(m * .056, .284, 2.272, 0, Math.PI / 2); STEEL(k, .2, 0x8f9195).lathe(low ? [[.050, -.10], [.048, 0], [.043, -.004], [.042, -.08]] : [[.049, -.12], [.050, -.03], [.0505, -.004], [.0485, .001], [.0445, .001], [.043, -.006], [.0425, -.09]], low ? 16 : 32); BLACK(k, 1).lathe([[.043, -.06], [.001, -.06]], 14); k.pop(); }
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .514, 2.272, { b: .002, r: [-.06, 0, 0] }); BLACK(k, .5).box(.49, .125, .02, 0, .514, 2.262, { b: .003, r: [-.06, 0, 0] });
  // --- engine lid: long fins either side of a smooth middle, brake light above them
  { const hi = (x: number, z: number) => s!.find('top', z, Math.abs(x), ['lid', 'fins', 'top', 'rear'], [.7, 2.2])?.p[1] ?? .95; BLACK(k, .7); s.put(k, 'fins', { to: drop(.04) }).wall(k, 'fins', drop(.04), { bevel }); BLACK(k, .45);
    for (const m of [-1, 1]) for (let i = 0; i < (low ? 5 : 8); i++) { const x = m * lerp(.155, .40, i / (low ? 4 : 7)), zs = low ? [1.555, 1.85] : [1.555, 1.70, 1.85]; for (let j = 0; j + 1 < zs.length; j++) k.beam([x, hi(x, zs[j]) - .013, zs[j]], [x, hi(x, zs[j + 1]) - .013, zs[j + 1]], .010, .030, { b: 0 }); }
    k.sheet(6, 4, (u, v) => { const x = lerp(-.125, .125, u), z = lerp(1.545, 1.875, v); return [x, hi(x, z) - .004, z]; }); on(k, Z.tail, 0xff2a1c, .3).box(.20, .008, .010, 0, hi(0, 1.52) + .003, 1.52, { b: 0 }); }
  // --- wing: blade in body colour hung from two swan necks, black plates at its ends
  { const U: P2[] = [[2.170, 1.106], [2.12, 1.099], [2.05, 1.094], [1.98, 1.089], [1.93, 1.080], [1.906, 1.064], [1.915, 1.055], [1.95, 1.052], [2.02, 1.061], [2.10, 1.074], [2.166, 1.082], [2.172, 1.083], [2.170, 1.106]], rise = (x: number) => { const t = Math.min(1, Math.max(0, (Math.abs(x) - .5) / .17)); return .012 * t * t * (3 - 2 * t); };
    const kd = k.detail; k.detail = 1; paint(k).sheet(low ? 8 : 22, U.length - 1, (u, v) => { const x = lerp(-.712, .712, u), [z, y] = U[Math.round(v * (U.length - 1))]; return [x, y + rise(x) + .020, z]; });
    // arms: one long sweep from the lid up and over the blade, which hangs from their ends
    const N = [[1.485, .935, .075], [1.54, .990, .050], [1.62, 1.052, .036], [1.72, 1.108, .030], [1.82, 1.140, .027], [1.91, 1.150, .026], [1.98, 1.144, .028], [2.04, 1.126, .032]], rim = (q: number): P2[] => N.map(([z, y, w], i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(N.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [z - ((b[1] - a[1]) / l) * w * q, y + ((b[0] - a[0]) / l) * w * q]; });
    BLACK(k, .42); for (const m of [-1, 1]) { slab(k, [...rim(.5), ...rim(-.5).reverse()], m * .405, .012);
      // end plates: thin, bowed a little outward at the foot
      k.sheet(8, 5, (u, v) => { const z = lerp(lerp(1.888, 1.915, v), lerp(2.172, 2.145, v ** 2), u), t = 1.136 + .006 * Math.sin(u * Math.PI), b = lerp(1.012, 1.005, u) - .022 * Math.sin(u * Math.PI); return [m * (.714 + .014 * v * v), lerp(t, b, v), z]; }, { two: true, thick: .006 }); }
    k.detail = kd; }
  BLACK(k, .5).tube([[-.05, .884, -.915], [.28, .888, -.875], [.58, .892, -.74]], .006, 5).tube([[-.60, .890, -.70], [-.33, .886, -.86], [-.03, .886, -.895]], .006, 5);
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear']);
  // --- arches, floor, cabin
  arches(k, [[FZ, FR, AF], [RZ, RR, AR]], .885); BLACK(k, .95); k.box(1.70, .03, 1.62, 0, .16, 0, { b: 0 }); k.box(1.1, .03, 3.7, 0, .15, 0, { b: 0 });
  cabin(k); for (const x of [-.36, .36]) seat(k, [x, GT3.seat[1], GT3.seat[2]]);
  for (const [i, [x, y, z]] of GT3.wheels.entries()) brake(k, x - Math.sign(x) * .03, y, z, i < 2 ? .204 : .19, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0xb5161c);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .86, .5, -.66], side = sign > 0 ? 'r' as const : 'l' as const; for (const q of [d, g]) q.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }); GLOSS(d); s.put(d, 'seal', { side }); BLACK(d, .85); s.put(d, 'handle', { side, to: sink(.006) }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x17181a, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.62, .50, u), y = lerp(.27, .84, v), q = s.find('side', z, y, ['door', 'side', 'gap', 'band']); return [sign * ((q?.p[0] ?? .85) - .05), y, z]; }, { two: true }); else { s.put(d, 'door', { side, flip: true, to: inn(.05) }); s.wall(d, 'door', inn(.05), { side, bevel: 0, out: true }); }
    on(d, Z.accent, 0xffffff, .5).tube([[sign * .775, .68, -.35], [sign * .75, .645, -.22], [sign * .75, .64, .06], [sign * .775, .68, .2]], .013, 7);
    BLACK(d, .5).beam([sign * .765, .868, -.33], [sign * .85, .878, -.30], .05, .022, { b: .006 }); paint(d); mirror(d, sign, [-.124, .098, .335], 1.32, true, .80);
    for (const q of [d, g]) q.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, 1, .180); const w = [K(), K()]; wheel(w[0], { r: FR, w: .250, rim: .260, spokes: 5, kind: 'race' }); wheel(w[1], { r: RR, w: .310, rim: .280, spokes: 5, kind: 'race' });
  // --- crest just ahead of the bonnet, name in the dark band, type under it
  const B = K(), { lay, quads, face, flat } = stickers(B, s);
  { const n: P2 = [4, 5]; quads(lay(CELLS.crest, n, (u, v) => { const x = (.5 - u) * .054, q = s.find('top', lerp(-2.103, -2.165, v), Math.abs(x), ['top', 'nose', 'gap'], [-2.4, -1.9]); return q && [x, q.p[1] + q.n[1] * .0015, q.p[2] + q.n[2] * .0015]; }), n); }
  face(CELLS.name, .56, .722, .757, [1.8, 3], 1, ['bar', 'led'], -.0035); face(CELLS.gt3, .165, .642, .686, [1.8, 3], 1, ['tail', 'gap']);
  flat(CELLS.plate, 2.2775, .514, 1, .465, .106, 0, .06); flat(CELLS.plate, -2.2955, .392, -1, .465, .106); flat(CELLS.screen, -.441, .817, 1, .35, .108, -.36, .18);
  return { body, glass, doors, decals: [{ kit: B, draw: gt3Lettering }], steer: { kit: st, at: [-.36, .735, -.265], axis: unit([0, .42, .91]) }, wheel: w };
}
