/** Ferrari 488 GTB: skin from ferraribody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { along, arches, mirror, seat, steering, stickers, unit } from './carparts.ts';
import { CELLS, ferrariLettering } from './ferraribadge.ts';
import { AF, AR, carve, ferrariSkin, FR, FZ, gaps, RR, RZ, TAILLAMP } from './ferraribody.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake, wheel } from './wheel.ts';

export const FERRARI = { wheels: [[-.835, FR, FZ], [.835, FR, FZ], [-.812, RR, RZ], [.812, RR, RZ]] as V3[], radius: [FR, RR] as [number, number], seat: [-.36, .27, -.06] as V3 };

/** Dash with a hooded binnacle and round vents, a bridge between the seats, the wall behind them. */
function cabin(k: Kit) {
  const low = k.detail < .6, D = [[-1.25, .800], [-1.02, .815], [-.80, .820], [-.735, .808], [-.72, .775], [-.735, .72], [-.74, .66], [-.78, .57], [-.86, .47], [-.92, .30]];
  on(k, Z.plain, 0x16171a, .8).sheet(low ? 16 : 28, low ? 12 : 18, (u, v) => { const [z, y] = along(D, v * 9), w = z < -1 ? .68 : .775, x = (u * 2 - 1) * w, hood = Math.exp(-(((x + .36) / .16) ** 4)) * Math.max(0, 1 - Math.abs(v * 9 - 3) / 2.4), side = Math.abs(u * 2 - 1) ** 6; return [x, y + hood * .050 - side * .02, z + hood * .04 - Math.cos(x * 1.6) * .02 + side * .05]; }, { flip: true });
  k.push(-.36, .778, -.690, 0, -.22); BLACK(k, .4).box(.32, .112, .012, 0, 0, -.006, { b: .004 }); k.pop();
  if (!low) for (const x of [-.04, .10, .30, .64]) { k.push(x, .735, -.752, 0, Math.PI / 2 - .2); STEEL(k, .4, 0x5a5d62).lathe([[.036, -.004], [.037, .008], [.031, .010], [.028, -.002]], 20); BLACK(k, .9).lathe([[.028, -.002], [.001, -.004]], 14); k.pop(); BLACK(k, .5); for (const q of [-.010, .010]) k.box(.048, .003, .006, x, .735 + q, -.746, { b: 0 }); }
  // low tunnel, and over it the thin bridge with three buttons
  const C = [[-.80, .44, .10], [-.55, .42, .10], [-.20, .41, .10], [.10, .42, .10], [.20, .47, .10]];
  on(k, Z.plain, 0x17181a, .7).sheet(low ? 8 : 10, low ? 8 : 14, (u, v) => { const [z, y, w] = along(C, v * 4), a = u * 2 - 1, q = Math.min(1, Math.abs(a) / .62); return [Math.sign(a) * (q < 1 ? w * q : w + (Math.abs(a) - .62) * .05), q < 1 ? y - .008 * q ** 6 : lerp(y - .008, .16, (Math.abs(a) - .62) / .38), z]; }, { flip: true });
  BLACK(k, .3).sheet(2, low ? 4 : 10, (u, v) => { const [z, y] = along([[-.76, .64], [-.62, .575], [-.44, .515], [-.24, .47]], v * 3); return [lerp(-.048, .048, u), y, z]; }, { two: true, thick: .014 }); on(k, Z.plain, 0xb01015, .35); if (!low) for (const [y, z] of [[.565, -.585], [.538, -.51], [.513, -.43]]) k.box(.030, .010, .026, 0, y, z, { b: .003, r: [.4, 0, 0] });
  on(k, Z.plain, 0x121315, .95).sheet(12, 6, (u, v) => [(u * 2 - 1) * lerp(.80, .52, v), lerp(.16, 1.10, v), lerp(.30, .50, v ** 1.4)], { two: true });
  BLACK(k, .9); for (const x of [-.79, .79]) k.box(.02, .55, .30, x, .44, -.84, { b: 0 }); for (const x of [-.36, .36]) k.box(.46, .012, .62, x, .172, -.74, { b: .003 }); STEEL(k, .35, 0xa9acb0); if (!low) k.box(.055, .09, .012, -.28, .30, -1.02, { r: [-.5, 0, 0], b: .003 }).box(.075, .06, .012, -.42, .32, -1.0, { r: [-.5, 0, 0], b: .003 }); BLACK(k, .5).cyl([-.36, .695, -.48], [-.36, .74, -.72], .035, .05, 12);
  BLACK(k, .4).box(.21, .055, .025, 0, 1.06, -.60, { b: .010 }).beam([0, 1.08, -.61], [0, 1.115, -.61], .02, .02);
}
/** The V8 under its glass: two red intake covers, black ducts to the sides, a silver filler cap in the middle. */
function engine(k: Kit) {
  const low = k.detail < .6; BLACK(k, .95).box(1.16, .02, 1.36, 0, .60, 1.12, { b: 0 });
  BLACK(k, .9); for (const m of [-1, 1]) k.sheet(3, 1, (u, v) => { const z = lerp(.34, .80, u); return [m * .555, lerp(.62, lerp(1.075, .94, u), v), z]; }, { two: true });
  for (const m of [-1, 1]) {
    on(k, Z.plain, 0xc01218, .32).sheet(low ? 4 : 10, low ? 4 : 10, (u, v) => { const z = lerp(.66, 1.10, v), w = lerp(.105, .085, v), a = u * 2 - 1; return [m * (.135 + v * .015) + a * w, lerp(.925, .845, v) - .05 * Math.abs(a) ** 7 - .008 * a * a, z]; }, { two: true }); k.box(.17, .09, .42, m * .143, .835, .88, { b: .015, r: [.18, 0, 0] });
    if (!low) { STEEL(k, .3, 0xc6c9cd); for (let i = 0; i < 3; i++) k.beam([m * (.105 + i * .022), .930, .74], [m * (.112 + i * .022), .872, 1.02], .006, .008, { b: 0 }); }
    BLACK(k, .5).tube([[m * .50, .80, .72], [m * .42, .81, 1.02], [m * .36, .77, 1.30], [m * .20, .74, 1.46]], low ? .06 : .075, low ? 7 : 14); STEEL(k, .25, 0xb4b8bc); if (!low) for (const t of [0, 1]) k.push(m * lerp(.44, .405, t), lerp(.812, .80, t), lerp(.95, 1.09, t), 0, Math.PI / 2), k.lathe([[.077, -.008], [.080, -.006], [.080, .006], [.077, .008]], 20), k.pop();
  }
  BLACK(k, .4).box(.17, .10, .42, 0, .80, 1.24, { b: .02, r: [.12, 0, 0] }); STEEL(k, .3, 0xd0d3d6).cyl([0, .855, 1.10], [0, .885, 1.105], .040, .036, low ? 8 : 20);
}

const skins = new Map<number, Skin>();
export function ferrari(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 13), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5))), low = detail < .6;
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(ferrariSkin(detail), low ? 22 : 48), low));
  const paint = (q: Kit) => on(q, Z.paint, 0xffffff, .42, .55), bevel = low ? 0 : .002;
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]];
  const round = (d: number) => (p: V3): V3 => [p[0] - d * .6, p[1], p[2] - d * .8], into = (d: number) => (p: V3): V3 => [p[0] - d * .15, p[1] - d * .55, p[2] + d * .82], duct = (d: number) => (p: V3): V3 => [p[0] - d * .8, p[1] - d * .1, p[2] + d * .6];
  // --- painted skin and its returns
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.007) }).wall(k, 'door', inn(.09), { bevel: 0 }); if (!low) s.wall(k, 'gap', sink(.007), { bevel: .0015 });
  BLACK(k, .6); s.put(k, 'cowl', { to: sink(.018) }).wall(k, 'cowl', sink(.018), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'lid']); BLACK(k, .5); s.put(k, 'sill');
  // --- nose: two deep mesh mouths, between them two painted struts round a dark middle, short plate, splitter
  BLACK(k, .7); s.wall(k, 'mouth', back(.11), { bevel }).put(k, 'mid', { to: back(.085) }); MESH(k); s.put(k, ['mouth', 'strut'], { to: back(.10) }); paint(k); s.put(k, 'strut').wall(k, 'strut', back(.10), { bevel: 0, out: true });
  BLACK(k, .45); if (!low) k.box(.28, .055, .05, 0, .385, -2.345, { b: .012, r: [-.35, 0, 0] });
  on(k, Z.plain, 0xf1f0ea, .45).box(.285, .142, .008, 0, .318, -2.418, { b: .002, r: [.10, 0, 0] }); BLACK(k, .5).box(.297, .154, .05, 0, .318, -2.392, { b: .003, r: [.10, 0, 0] });
  { const P = [[0, -2.428], [.2, -2.420], [.38, -2.380], [.53, -2.335], [.66, -2.290], [.745, -2.235], [.83, -2.10], [.90, -1.92], [.935, -1.72]], n = low ? 14 : 28; for (const m of [-1, 1]) { const at = (u: number) => along(P, u * 7.999), f = { flip: m < 0 }; BLACK(k, .5).sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x, lerp(.192, .178, v), z + (1 - v) * .06]; }, f).sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x, .178 - v * .014, z]; }, f).sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x * (1 - v * .3), .163, lerp(z, -1.7, v)]; }, f); } }
  // --- lamps: a tall dark tray, one round lens low down, one light strip up the inner edge, clear cover on top
  BLACK(k, .3); s.put(k, ['lamp', 'drl', 'blink'], { to: into(.045) }).wall(k, 'lamp', into(.045), { bevel }); on(k, Z.turn, 0x5a3410, .3); s.put(k, 'blink', { to: into(.036) }); on(k, Z.head, 0xf4f7ff, .2); s.put(k, 'drl', { to: into(.012) }); BLACK(k, .3); if (!low) s.wall(k, 'drl', into(.045), { bevel: 0, out: true });
  { const kd = k.detail; k.detail = 1;
    for (const [x, y, r] of [[.690, .600, .030], [.752, .662, .020]] as const) { const q = s.find('front', x, y, ['lamp', 'drl', 'blink'], [-2.6, -1.4]); if (!q) continue; const c = into(.034)(q.p); for (const m of [-1, 1]) { k.push(m * c[0], c[1], c[2], m * -.12, -Math.PI / 2 + .25); STEEL(k, .14, 0xa9aeb4).lathe([[r * 1.12, -.02], [r * 1.14, .010], [r, .014], [r * .92, .004]], low ? 12 : 28); on(k, Z.head, 0xe6edf5, .08).lathe([[r * .92, .004], [r * .6, .012], [r * .3, .016], [.0005, .017]], low ? 10 : 22); k.pop(); } } k.detail = kd; }
  // --- tail: a dark duct beside each round lamp, slot under the lip, plate, black diffuser with a pipe each side
  BLACK(k, .6); s.put(k, 'house', { to: back(-.07) }).wall(k, 'house', back(-.07), { bevel }).put(k, 'slot', { to: back(-.05) }).wall(k, 'slot', back(-.05), { bevel }); paint(k); s.put(k, 'well', { to: back(-.012) }).wall(k, 'well', back(-.012), { bevel }); on(k, Z.tail, 0xa01410, .25); s.put(k, 'reflector', { to: back(.001) });
  BLACK(k, .8); s.put(k, 'taillamp', { to: back(-.075) }).wall(k, 'taillamp', back(-.075), { bevel });
  { const q = s.find('front', TAILLAMP[0], TAILLAMP[1], ['taillamp'], [1.6, 3]), z = q ? q.p[2] : 1.9, kd = k.detail; k.detail = 1; const n = low ? 20 : 44; for (const m of [-1, 1]) { k.push(m * TAILLAMP[0], TAILLAMP[1], z + .002, m * .30, Math.PI / 2 - .04);
      GLOSS(k).lathe([[.103, -.09], [.103, .004], [.100, .010], [.094, .010]], n); on(k, Z.tail, 0xb3130f, .18).lathe([[.094, .010], [.086, .014], [.074, .013], [.070, .006]], n); on(k, Z.plain, 0x2a0708, .1).lathe([[.070, .006], [.046, .006], [.043, .010]], n); on(k, Z.turn, 0x6a4a3a, .15).lathe([[.043, .010], [.032, .015]], n); on(k, Z.reverse, 0xb9bec2, .12).lathe([[.032, .015], [.016, .019], [.0005, .020]], n); k.pop(); } k.detail = kd; }
  BLACK(k, .5); s.put(k, 'diff', { to: back(-.10) }).wall(k, 'diff', back(-.10), { bevel }); MESH(k); if (!low) for (const m of [-1, 1]) k.sheet(1, 1, (u, v) => { const x = lerp(.40, .735, u), y = lerp(.235, .425, v); return [m * x, y, 2.075 - x * x * .22 - .055]; }, { two: true });
  BLACK(k, .45).sheet(low ? 14 : 24, low ? 3 : 6, (u, v) => { const a = u * 2 - 1, x = a * lerp(.80, .72, v); return [x, lerp(.265 - .04 * a ** 4, .135, v ** .8), 2.055 - x * x * .25 - v * .30]; }, { two: true });
  for (const x of [.17, .33, .50, .66]) for (const m of [-1, 1]) k.push(m * x, 0, 0, Math.PI / 2), k.poly([[-(2.045 - x * x * .25), .245], [-(2.015 - x * x * .25), .128], [-(1.80 - x * x * .25), .128], [-(1.80 - x * x * .25), .20]], .010, { b: .002 }), k.pop(); k.box(.15, .13, .10, 0, .262, 2.045, { b: .025 }); on(k, Z.tail, 0x8a1410, .25).box(.06, .065, .008, 0, .268, 2.098, { b: .004 });
  for (const m of [-1, 1]) { const x = .318, r = .059; k.push(m * x, .358, 2.082, 0, Math.PI / 2); STEEL(k, .18, 0xa9acb0).lathe(low ? [[r, -.12], [r - .002, 0], [r - .008, -.004], [r - .009, -.10]] : [[r - .003, -.14], [r, -.03], [r + .001, -.004], [r - .001, .001], [r - .005, .001], [r - .007, -.006], [r - .008, -.10]], low ? 16 : 36); BLACK(k, 1).lathe([[r - .008, -.07], [.001, -.07]], 14); k.pop(); }
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .562, 2.128, { b: .002, r: [-.08, 0, 0] }); BLACK(k, .5).box(.49, .124, .03, 0, .562, 2.112, { b: .003, r: [-.08, 0, 0] });
  // --- behind the doors: the intake with its flap; the third brake light at the foot of the glass
  BLACK(k, .85); s.put(k, 'scoop', { to: duct(.13) }).wall(k, 'scoop', duct(.13), { bevel: low ? 0 : .004 }); paint(k);
  { const E: P2[] = [[.476, .752], [.62, .772], [.77, .806], [.905, .845]], at = E.map(([z, y]) => s!.find('side', z, y, ['scoop', 'side', 'band'], [.3, 1.1])?.p ?? [.9, y, z] as V3), n = low ? 3 : 9; for (const m of [-1, 1]) k.sheet(low ? 4 : 10, n, (u, v) => { const [x, y, z] = along(at, v * 2.999), a = u * Math.PI * 2, c = Math.cos(a), t = Math.sin(a), sq = (w: number) => Math.sign(w) * Math.abs(w) ** .5; return [m * (x - .042 + sq(c) * .048), y + sq(t) * .010, z + .012 - sq(c) * .012]; }, { flip: m < 0 }); }
  on(k, Z.tail, 0xff2a1c, .3).box(.24, .008, .010, 0, (s.find('top', 1.742, 0, ['lid', 'top'])?.p[1] ?? .9) + .003, 1.742, { b: 0 });
  engine(k);
  BLACK(k, .5).tube([[-.05, .858, -1.40], [.28, .864, -1.35], [.58, .872, -1.19]], .006, 5).tube([[-.62, .872, -1.17], [-.34, .866, -1.32], [-.03, .862, -1.385]], .006, 5);
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear', 'lamp']);
  // --- arches, floor, cabin
  arches(k, [[FZ, FR, AF], [RZ, RR, AR]], .915); BLACK(k, .95); k.box(1.78, .03, 1.82, 0, .16, 0, { b: 0 }); k.box(1.1, .03, 3.7, 0, .15, -.1, { b: 0 });
  cabin(k); for (const x of [-.36, .36]) seat(k, [x, FERRARI.seat[1], FERRARI.seat[2]]);
  for (const [i, [x, y, z]] of FERRARI.wheels.entries()) brake(k, x - Math.sign(x) * .03, y, z, i < 2 ? .199 : .18, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0xe2b100);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .91, .5, -.86], side = sign > 0 ? 'r' as const : 'l' as const; for (const q of [d, g]) q.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }); GLOSS(d); s.put(d, 'seal', { side }); BLACK(d, .85); s.put(d, 'handle', { side, to: sink(.006) }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x17181a, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.84, .34, u), y = lerp(.27, .78, v), q = s.find('side', z, y, ['door', 'side', 'gap', 'band']); return [sign * Math.min(.765, (q?.p[0] ?? .88) - .05), y, z]; }, { two: true }); else { s.put(d, 'door', { side, flip: true, to: inn(.05) }); s.wall(d, 'door', inn(.05), { side, bevel: 0, out: true }); }
    on(d, Z.accent, 0xffffff, .5).tube([[sign * .795, .62, -.55], [sign * .77, .585, -.42], [sign * .77, .58, -.14], [sign * .795, .62, 0]], .013, 7);
    paint(d); d.sheet(8, 4, (u, v) => { const a = u * Math.PI * 2, x = lerp(.845, .965, v); return [sign * x, lerp(.765, .800, v ** .8) + Math.sin(a) * .011, lerp(-.655, -.660, v) + Math.cos(a) * lerp(.055, .034, v)]; }, { flip: sign > 0 }); mirror(d, sign, [0, .012, .005], 1.45);
    for (const q of [d, g]) q.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, .8, .178); const w = [K(), K()]; wheel(w[0], { r: FR, w: .245, rim: .272, spokes: 5, kind: 'star' }); wheel(w[1], { r: RR, w: .305, rim: .278, spokes: 5, kind: 'star' });
  // --- small badge on the nose, horse on the tail, shields on the wings, the name on the glass
  const B = K(), { lay, quads, face, flat } = stickers(B, s), skin = ['top', 'nose', 'band', 'side', 'tail', 'gap'];
  { const n: P2 = [4, 5]; quads(lay(CELLS.nose, n, (u, v) => { const x = (.5 - u) * .044, q = s.find('top', lerp(-2.352, -2.412, v), Math.abs(x), skin, [-2.5, -2.2]); return q && [x, q.p[1] + q.n[1] * .0015, q.p[2] + q.n[2] * .0015]; }), n); }
  face(CELLS.horse, .082, .742, .842, [1.8, 3], 1, ['tail', 'gap', 'slot'], .003);
  for (const m of [1, -1]) { const n: P2 = [4, 5]; quads(lay(CELLS.shield, n, (u, v) => { const z = -1.005 - (u - .5) * .070 * m, q = s.find('side', z, lerp(.768, .677, v), ['side', 'gap']); return q && [(q.p[0] + .0025) * m, q.p[1], q.p[2]]; }), n); }
  { const n: P2 = [8, 2]; quads(lay(CELLS.name, n, (u, v) => { const x = (u - .5) * .30, q = s.find('top', lerp(1.585, 1.665, v), Math.abs(x), ['lid', 'rear'], [1, 2]); return q && [x, q.p[1] + .002, q.p[2]]; }), n); }
  flat(CELLS.plate, 2.1335, .562, 1, .465, .106, 0, .08); flat(CELLS.square, -2.4235, .318, -1, .281, .138, 0, -.10); flat(CELLS.screen, -.6765, .780, 1, .30, .104, -.36, .22);
  return { body, glass, doors, decals: [{ kit: B, draw: ferrariLettering }], steer: { kit: st, at: [-.36, .695, -.46], axis: unit([0, .42, .91]) }, wheel: w };
}
