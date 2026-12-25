/** Koenigsegg Jesko Attack: skin from jeskobody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { along, arches, mirror, seat, steering, unit } from './carparts.ts';
import { AF, AR, carve, FR, FZ, gaps, jeskoSkin, RR, RZ } from './jeskobody.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake, wheel } from './wheel.ts';

export const JESKO = { wheels: [[-.85, FR, FZ], [.85, FR, FZ], [-.83, RR, RZ], [.83, RR, RZ]] as V3[], radius: [FR, RR] as [number, number], seat: [-.34, .24, .02] as V3 };

/** The boomerang wing: a carbon blade, a slot, a painted flap; upright end plates; two long fins that carry it from above. */
function wing(k: Kit, paint: () => void) {
  const low = k.detail < .6, n = low ? 8 : 20, H = .905;
  const lead = (a: number) => lerp(1.845, 1.600, a ** 1.25), chord = (a: number) => lerp(.345, .235, a), low0 = (a: number) => lerp(.948, 1.020, a ** 1.3), rise = (a: number) => lerp(.105, .072, a);
  // t runs along the chord, s is the side of the blade
  const at = (x: number, t: number, s: number, thick: number, t0: number, t1: number): V3 => { const a = Math.abs(x) / H, q = lerp(t0, t1, t), y = low0(a) + rise(a) * q ** 1.7; return [x, y + s * thick * Math.sqrt(Math.max(0, t * (1 - t))) * (1.5 - t) + (s > 0 ? .004 : 0), lead(a) + chord(a) * q]; };
  const blade = (t0: number, t1: number, thick: number, dy: number) => k.sheet(n, low ? 6 : 12, (u, v) => { const a = v * 2, s = a < 1 ? 1 : -1, t = a < 1 ? 1 - a : a - 1, p = at((u * 2 - 1) * H, .5 - .5 * Math.cos(t * Math.PI), s, thick, t0, t1); return [p[0], p[1] + dy, p[2]]; });
  BLACK(k, .35); blade(0, .60, .036, 0); paint(); blade(.635, 1, .020, .012);
  for (const m of [-1, 1]) {
    k.push(m * (H + .006), 0, 0, Math.PI / 2); BLACK(k, .35).poly([[-1.845, 1.092], [-1.80, 1.052], [-1.62, .968], [-1.555, .985], [-1.495, 1.105], [-1.425, 1.207], [-1.57, 1.200]].reverse() as [number, number][], .012, { b: .003 }); k.pop();
    const x = m * .27; k.push(x, 0, 0, Math.PI / 2);
    BLACK(k, .35).poly([[-.60, 1.045], [-.80, 1.028], [-1.55, 1.020], [-1.90, 1.045], [-2.12, 1.078], [-2.14, 1.070], [-1.93, 1.008], [-1.80, .955], [-1.70, .905], [-1.45, .862], [-1.20, .845], [-.95, .915], [-.72, .990]] as [number, number][], .014, { b: .004 }); k.pop();
  }
}

const skins = new Map<number, Skin>();
export function jesko(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 13), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5))), low = detail < .6;
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(jeskoSkin(detail), low ? 22 : 48), low));
  const paint = (q: Kit) => on(q, Z.paint, 0xffffff, .42, .55), bevel = low ? 0 : .002;
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], into = (d: number) => (p: V3): V3 => [p[0] - d * .15, p[1] - d * .75, p[2] + d * .6], duct = (d: number) => (p: V3): V3 => [p[0] - d * .55, p[1], p[2] + d * .8];
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.007) }).wall(k, 'door', inn(.09), { bevel: 0 }); if (!low) s.wall(k, 'gap', sink(.007), { bevel: .0015 });
  GLOSS(k); s.put(k, ['dlo', 'frit', 'lid']); BLACK(k, .3); s.put(k, 'roof'); BLACK(k, .5); s.put(k, 'sill');
  // --- nose
  BLACK(k, .7); s.wall(k, 'mouth', back(.16), { bevel }); MESH(k); s.put(k, 'mouth', { to: back(.15) });
  { const P = [[0, -2.370], [.19, -2.352], [.32, -2.328], [.46, -2.297], [.62, -2.252], [.80, -2.178], [.905, -2.076], [.975, -1.925], [1.005, -1.80], [.995, -1.715]], n = low ? 16 : 34, up = (u: number) => .135 * Math.max(0, (u - .62) / .38) ** 2;
    for (const m of [-1, 1]) { const at = (u: number) => along(P, u * 8.999), f = { flip: m < 0 }, inner = (u: number): V3 => { const [x, z] = at(u); return [m * x * .84, .185, Math.min(-1.74, z + .34)]; };
      BLACK(k, .38).sheet(n, low ? 2 : 5, (u, v) => { const [x, z] = at(u), i = inner(u); return [lerp(m * x, i[0], v), lerp(.162 + up(u), i[1], v), lerp(z, i[2], v)]; }, f);
      k.sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x, .162 + up(u) - v * .014, z]; }, f).sheet(n, 1, (u, v) => { const [x, z] = at(u), i = inner(u); return [lerp(m * x, i[0], v), lerp(.148 + up(u), .135, v), lerp(z, i[2], v)]; }, f); } }
  // the hooked blades on the corners
  BLACK(k, .38); for (const m of [-1, 1]) { const Q = [[-1.985, .300, .004], [-1.93, .306, .030], [-1.86, .330, .052], [-1.79, .385, .064], [-1.745, .478, .050]]; k.sheet(low ? 5 : 12, 2, (u, v) => { const [z, y, w] = along(Q, u * 3.999), q = s!.find('side', z, y, 'side', [-2.2, -1.6]), x = q?.p[0] ?? .9; return [m * (x - .004 + w * v), y + .012 * v, z + .018 * v]; }, { two: true, thick: .008 }); }
  const vent = (p: V3): V3 => [p[0], p[1] - .055 * Math.min(1, Math.max(0, (-1.325 - p[2]) / .26)) ** .8, p[2]]; // deepest at the front lip, level with the bonnet at the glass
  // --- lamps
  BLACK(k, .3); s.put(k, 'lamp', { to: into(.04) }).wall(k, 'lamp', into(.04), { bevel });
  BLACK(k, .7); s.put(k, 'vent', { to: sink(.03) }).wall(k, 'vent', sink(.03), { bevel }); BLACK(k, .35); s.put(k, 'bonnet', { to: vent }).wall(k, 'bonnet', vent, { bevel });
  // --- flank
  BLACK(k, .9); s.put(k, 'scoop', { to: duct(.16) }).wall(k, 'scoop', duct(.16), { bevel: low ? 0 : .005 }).put(k, 'channel', { to: sink(.05) }).wall(k, 'channel', sink(.05), { bevel: low ? 0 : .004 }).put(k, 'pocket', { to: sink(.05) }).wall(k, 'pocket', sink(.05), { bevel });
  BLACK(k, .38); for (const m of [-1, 1]) {
    k.sheet(low ? 8 : 18, low ? 3 : 6, (u, v) => { const z = lerp(-.96, .99, u), out = lerp(.018, .050, Math.max(0, (u - .4) / .6)) * (1 - Math.max(0, u - .92) / .08 * .6); return [m * lerp(.90, (s!.find('side', Math.min(.45, Math.max(-.92, z)), .16, ['side', 'sill'], [-1, 1])?.p[0] ?? .93) + out, v), .118 + .018 * v + .035 * v * Math.max(0, (u - .7) / .3) ** 2, z]; }, { two: true, thick: .010 });
    k.sheet(low ? 6 : 14, 3, (u, v) => { const z = lerp(.06, .74, u), y = lerp(.468, .612, u ** 1.1), x0 = (s!.find('side', Math.min(z, .42), y - .01, ['side', 'door'], [-.1, .6])?.p[0] ?? .86) - .012, x1 = lerp(x0 + .010, .982, Math.min(1, u * 1.35) ** .8); return [m * lerp(x0, x1, v), y - .012 * v * u, z]; }, { two: true, thick: .012 });
  }
  // --- tail
  BLACK(k, .8); s.put(k, 'tailhole', { to: back(-.14) }).wall(k, 'tailhole', back(-.14), { bevel }); on(k, Z.tail, 0xa01410, .25); s.put(k, 'taillamp', { to: back(-.004) });
  // two curved shelves in the opening, the wide pipe in the middle, plate, diffuser with six outward-leaning fins
  const hole = (x: number) => 2.165 - x * x * .30; BLACK(k, .4); for (const [y, w, d] of [[.468, .70, .045], [.408, .72, .03]]) k.sheet(low ? 10 : 22, low ? 4 : 8, (u, v) => { const x = (u * 2 - 1) * w, a = v * Math.PI * 2; return [x, y + .05 * (x / w) ** 2 + Math.sin(a) * .011, hole(x) - .035 - d + Math.cos(a) * d]; }, { flip: true });
  k.push(0, .530, 2.180, 0, Math.PI / 2); { const q = (a: number, r: number, h: number): V3 => { const c = Math.cos(a), n = Math.sin(a), e = (w: number) => Math.sign(w) * Math.abs(w) ** .55; return [e(c) * (.100 + r), h, e(n) * (.018 + r)]; }, R = low ? [[.030, -.12], [.034, 0], [.024, 0], [.022, -.09]] : [[.030, -.14], [.036, -.03], [.036, .002], [.032, .006], [.026, .004], [.024, -.09]];
    STEEL(k, .2, 0xb9bdc1).sheet(low ? 16 : 40, R.length - 1, (u, v) => { const [r, h] = R[Math.round(v * (R.length - 1))]; return q(u * Math.PI * 2, r, h); }, { flip: true }); BLACK(k, 1).box(.23, .004, .07, 0, -.085, 0, { b: 0 }); STEEL(k, .3, 0x9a9ea2).box(.010, .08, .060, 0, -.04, 0, { b: 0 }); } k.pop();
  BLACK(k, .4).box(.52, .125, .02, 0, .372, 2.160, { b: .004, r: [-.10, 0, 0] });
  BLACK(k, .42).sheet(low ? 12 : 24, low ? 3 : 6, (u, v) => { const x = (u * 2 - 1) * lerp(.70, .66, v); return [x, lerp(.285, .125, v ** .7), 2.12 - x * x * .22 - v * .42]; }, { two: true });
  for (const m of [-1, 1]) for (const [x, f] of [[.145, .02], [.45, .06], [.66, .10]]) { const z = 2.12 - x * x * .22; k.push(m * x, .285, 0, Math.PI / 2); k.push(0, 0, 0, 0, m * f * 3); k.poly([[-(z + .005), .02], [-(z + .025), -.10], [-(z - .02), -.205], [-(z - .32), -.17], [-(z - .20), -.02]], .010, { b: .002 }); k.pop(); k.pop(); }
  wing(k, () => paint(k));
  on(glass, Z.plain); s.put(glass, ['screen', 'rear', 'engine', 'lamp']);
  arches(k, [[FZ, FR, AF], [RZ, RR, AR]], .915); BLACK(k, .95); k.box(1.74, .03, 1.80, 0, .15, 0, { b: 0 }); k.box(1.1, .03, 3.7, 0, .14, -.05, { b: 0 });
  for (const x of [-.34, .34]) seat(k, [x, JESKO.seat[1], JESKO.seat[2]]);
  for (const [i, [x, y, z]] of JESKO.wheels.entries()) brake(k, x - Math.sign(x) * .03, y, z, i < 2 ? .205 : .1975, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0xe8590c);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .90, .5, -.78], side = sign > 0 ? 'r' as const : 'l' as const; for (const q of [d, g]) q.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s!.put(d, 'door', { side }); GLOSS(d); s!.put(d, 'seal', { side }); on(g, Z.plain); s!.put(g, 'doorglass', { side });
    BLACK(d, .4); mirror(d, sign, [0, .078, .17], 1.25, false, .85); d.tube([[sign * .835, .765, -.60], [sign * .885, .800, -.565], [sign * .955, .872, -.475]], .013, low ? 5 : 9);
    for (const q of [d, g]) q.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, .8, .172); const w = [K(), K()]; wheel(w[0], { r: FR, w: .265, rim: .262, spokes: 5, kind: 'five' }); wheel(w[1], { r: RR, w: .325, rim: .274, spokes: 5, kind: 'five' });
  return { body, glass, doors, decals: [], steer: { kit: st, at: [-.34, .66, -.40], axis: unit([0, .42, .91]) }, wheel: w };
}
