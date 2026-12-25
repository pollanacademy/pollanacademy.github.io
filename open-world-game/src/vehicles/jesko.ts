/** Koenigsegg Jesko Attack: skin from jeskobody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { along, arches, mirror, seat, steering, stickers, unit } from './carparts.ts';
import { CELLS, jeskoLettering } from './jeskobadge.ts';
import { AF, AR, carve, FR, FZ, gaps, jeskoSkin, RR, RZ } from './jeskobody.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake, wheel } from './wheel.ts';

export const JESKO = { wheels: [[-.85, FR, FZ], [.85, FR, FZ], [-.83, RR, RZ], [.83, RR, RZ]] as V3[], radius: [FR, RR] as [number, number], seat: [-.34, .24, .02] as V3 };

/** A plain dark dash, a tall screen standing free in the middle, a silver console, four round vents. */
function cabin(k: Kit) {
  const low = k.detail < .6, D = [[-1.22, .742], [-1.0, .765], [-.80, .772], [-.70, .762], [-.665, .72], [-.68, .64], [-.74, .54], [-.84, .44], [-.90, .28]];
  on(k, Z.plain, 0x151618, .85).sheet(low ? 16 : 22, low ? 10 : 12, (u, v) => { const [z, y] = along(D, v * 7.999), x = (u * 2 - 1) * (z < -1 ? .60 : .745), side = Math.abs(u * 2 - 1) ** 5; return [x, y - side * .02, z - Math.cos(x * 1.6) * .03 + side * .05]; }, { flip: true });
  BLACK(k, .35).box(.175, .30, .022, 0, .655, -.665, { b: .008, r: [-.22, 0, 0] });
  if (!low) for (const x of [-.62, .62]) { k.push(x, .715, -.655, 0, Math.PI / 2 - .15); STEEL(k, .2, 0x9a9ea3).lathe([[.034, -.02], [.036, .006], [.030, .010], [.026, 0]], 20); BLACK(k, .8).lathe([[.026, 0], [.010, -.004], [.008, .006], [.0005, .007]], 14); k.pop(); }
  const C = [[-.72, .50, .085], [-.50, .42, .09], [-.20, .375, .095], [.12, .37, .095], [.22, .42, .095]];
  on(k, Z.plain, 0x9b9fa4, .32, .6).sheet(low ? 5 : 9, low ? 5 : 12, (u, v) => { const [z, y, w] = along(C, v * 3.999), a = u * 2 - 1; return [a * w, y - .010 * a ** 6, z]; }, { flip: true });
  on(k, Z.plain, 0x141517, .8); for (const m of [-1, 1]) k.sheet(1, low ? 5 : 8, (u, v) => { const [z, y, w] = along(C, v * 3.999); return [m * (w + u * .012), lerp(y - .010, .16, u), z]; }, { two: true });
  BLACK(k, .4).cyl([0, .42, -.40], [0, .49, -.40], .020, .024, low ? 8 : 16); if (!low) for (const z of [-.24, -.12]) k.push(0, .378, z), k.lathe([[.040, .004], [.034, .004], [.033, -.05], [.0005, -.05]], 20), k.pop();
  on(k, Z.plain, 0x121315, .95).sheet(12, 6, (u, v) => [(u * 2 - 1) * lerp(.76, .50, v), lerp(.15, 1.06, v), lerp(.36, .54, v ** 1.4)], { two: true });
  BLACK(k, .9); for (const x of [-.76, .76]) k.box(.02, .50, .30, x, .42, -.82, { b: 0 }); for (const x of [-.34, .34]) k.box(.46, .012, .62, x, .162, -.70, { b: .003 }); STEEL(k, .35, 0xa9acb0); if (!low) k.box(.055, .09, .012, -.26, .29, -.95, { r: [-.5, 0, 0], b: .003 }).box(.075, .06, .012, -.40, .31, -.94, { r: [-.5, 0, 0], b: .003 });
  BLACK(k, .5).cyl([-.34, .66, -.42], [-.34, .70, -.66], .035, .05, 12); BLACK(k, .4).box(.21, .05, .025, 0, .995, -.62, { b: .012 }).beam([0, 1.01, -.63], [0, 1.045, -.66], .02, .02);
}
/** The twin-turbo V8 under its glass: two ribbed carbon covers, silver pipes and a cross brace. */
function engine(k: Kit) {
  const low = k.detail < .6; BLACK(k, .95).box(1.0, .02, 1.30, 0, .54, 1.12, { b: 0 });
  for (const m of [-1, 1]) {
    BLACK(k, .3).sheet(low ? 4 : 8, low ? 4 : 8, (u, v) => { const z = lerp(.68, 1.20, v), a = u * 2 - 1; return [m * (.10 + v * .01) + a * .075, lerp(.86, .74, v) - .04 * Math.abs(a) ** 6, z]; }, { two: true }).box(.13, .12, .50, m * .105, .745, .94, { b: .012, r: [.22, 0, 0] });
    if (!low) { STEEL(k, .3, 0xb9bdc2); for (let i = 0; i < 4; i++) k.beam([m * (.065 + i * .022), .872, .72], [m * (.070 + i * .022), .772, 1.14], .005, .007, { b: 0 }); }
    STEEL(k, .28, 0x9fa3a8).tube([[m * .19, .80, .66], [m * .25, .78, .90], [m * .22, .70, 1.18], [m * .10, .66, 1.36]], .034, low ? 6 : 12);
  }
  STEEL(k, .3, 0x8a8e93).box(.52, .025, .035, 0, .875, .64, { b: .006 }).box(.40, .025, .035, 0, .735, 1.24, { b: .006 });
}
/** The boomerang wing: a thin carbon blade, a slot, a thin flap; big end plates; two swan necks that reach over it and hold it from above. */
function wing(k: Kit) {
  const low = k.detail < .6, n = low ? 8 : 16, H = .905;
  const lead = (a: number) => lerp(1.845, 1.600, a ** 1.25), chord = (a: number) => lerp(.345, .235, a), low0 = (a: number) => lerp(.962, 1.028, a ** 1.3), rise = (a: number) => lerp(.078, .052, a);
  // t runs along the chord, s is the side of the blade
  const at = (x: number, t: number, s: number, thick: number, t0: number, t1: number): V3 => { const a = Math.abs(x) / H, q = lerp(t0, t1, t), y = low0(a) + rise(a) * q ** 1.7; return [x, y + s * thick * Math.sqrt(Math.max(0, t * (1 - t))) * (1.5 - t) + (s > 0 ? .004 : 0), lead(a) + chord(a) * q]; };
  const blade = (t0: number, t1: number, thick: number, dy: number) => k.sheet(n, low ? 6 : 10, (u, v) => { const a = v * 2, s = a < 1 ? 1 : -1, t = a < 1 ? 1 - a : a - 1, p = at((u * 2 - 1) * H, .5 - .5 * Math.cos(t * Math.PI), s, thick, t0, t1); return [p[0], p[1] + dy, p[2]]; });
  BLACK(k, .35); blade(0, .62, .019, 0); blade(.665, 1, .010, .010);
  for (const m of [-1, 1]) {
    k.push(m * (H + .006), 0, 0, Math.PI / 2); BLACK(k, .35).poly([[-1.865, 1.092], [-1.82, 1.045], [-1.63, .948], [-1.555, .962], [-1.490, 1.100], [-1.415, 1.212], [-1.58, 1.205]].reverse() as [number, number][], .012, { b: .003 }); k.pop();
    const x = m * .27; k.push(x, 0, 0, Math.PI / 2);
    BLACK(k, .35).poly([[-.62, 1.022], [-.80, 1.026], [-1.55, 1.024], [-1.82, 1.042], [-2.02, 1.066], [-2.10, 1.074], [-2.10, 1.050], [-1.96, 1.010], [-1.84, .986], [-1.765, .972], [-1.71, .935], [-1.60, .890], [-1.40, .800], [-1.10, .84], [-.90, .91], [-.72, .980]] as [number, number][], .014, { b: .004 }); k.pop();
  }
}

const skins = new Map<number, Skin>();
export function jesko(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 13), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5))), low = detail < .6;
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(jeskoSkin(detail), low ? 22 : 48), low));
  const paint = (q: Kit) => on(q, Z.paint, 0xffffff, .30, .30), bevel = low ? 0 : .002;
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], into = (d: number) => (p: V3): V3 => [p[0] - d * .15, p[1] - d * .75, p[2] + d * .6], duct = (d: number) => (p: V3): V3 => [p[0] - d * .55, p[1], p[2] + d * .8];
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.007) }).wall(k, 'door', inn(.09), { bevel: 0 }); if (!low) s.wall(k, 'gap', sink(.007), { bevel: .0015 });
  GLOSS(k); s.put(k, ['dlo', 'frit', 'lid']); BLACK(k, .3); s.put(k, 'roof'); BLACK(k, .5); s.put(k, 'sill'); on(k, Z.plain, 0x0a0b0c, .6); s.put(k, 'chin');
  // --- nose
  BLACK(k, .7); s.wall(k, 'mouth', back(.16), { bevel }); MESH(k); s.put(k, 'mouth', { to: back(.15) });
  { const P = [[0, -2.370], [.19, -2.352], [.32, -2.328], [.46, -2.297], [.62, -2.252], [.80, -2.178], [.905, -2.076], [.975, -1.925], [1.005, -1.80], [.995, -1.715]], n = low ? 16 : 28, up = (u: number) => .165 * Math.max(0, (u - .62) / .38) ** 2;
    for (const m of [-1, 1]) { const at = (u: number) => along(P, u * 8.999), f = { flip: m < 0 }, inner = (u: number): V3 => { const [x, z] = at(u), X = Math.min(.93, x * .94); return [m * X, lerp(.262, .215, u), (s!.find('front', X, .21, undefined, [-3, -1.6])?.p[2] ?? z + .1) + .02]; };
      // it sweeps up into the bumper in one curve, and its edge is only a finger thick
      on(k, Z.plain, 0x0a0b0c, .6).sheet(n, low ? 3 : 5, (u, v) => { const [x, z] = at(u), i = inner(u); return [lerp(m * x, i[0], v), lerp(.136 + up(u), Math.max(i[1], .140 + up(u) * .6), v ** 2), lerp(z, i[2], v)]; }, f);
      k.sheet(n, 1, (u, v) => { const [x, z] = at(u); return [m * x, (.136 + up(u) - v * .008), z]; }, f).sheet(n, 1, (u, v) => { const [x, z] = at(u), i = inner(u); return [lerp(m * x, i[0], v), lerp(.128 + up(u), .124, v), lerp(z, i[2], v)]; }, f); } }
  BLACK(k, .4).box(.028, .17, .20, 0, .245, -2.16, { b: .006, r: [.35, 0, 0] });
  // the hooked blades on the corners
  BLACK(k, .38); for (const m of [-1, 1]) { const Q = [[-1.985, .300, .004], [-1.93, .306, .030], [-1.86, .330, .052], [-1.79, .385, .064], [-1.745, .478, .050]]; k.sheet(low ? 5 : 12, 2, (u, v) => { const [z, y, w] = along(Q, u * 3.999), q = s!.find('side', z, y, 'side', [-2.2, -1.6]), x = q?.p[0] ?? .9; return [m * (x - .004 + w * v), y + .012 * v, z + .018 * v]; }, { two: true, thick: .008 }); }
  const vent = (p: V3): V3 => [p[0], p[1] - .055 * Math.min(1, Math.max(0, (-1.325 - p[2]) / .26)) ** .8, p[2]]; // deepest at the front lip, level with the bonnet at the glass
  // --- lamps
  BLACK(k, .3); s.put(k, ['lamp', 'drl'], { to: into(.045) }).wall(k, 'lamp', into(.045), { bevel }); on(k, Z.head, 0xf4f7ff, .2); s.put(k, 'drl', { to: into(.012) }); BLACK(k, .3); if (!low) s.wall(k, 'drl', into(.045), { bevel: 0, out: true });
  { const kd = k.detail; k.detail = 1; for (const [x, y, r] of [[.800, .592, .027], [.832, .665, .022]] as const) { const q = s.find('front', x, y, ['lamp', 'drl'], [-2.4, -1.3]); if (!q) continue; const c = into(.034)(q.p); for (const m of [-1, 1]) { k.push(m * c[0], c[1], c[2], m * -.12, -Math.PI / 2 + .25); STEEL(k, .14, 0xa9aeb4).lathe([[r * 1.12, -.02], [r * 1.14, .010], [r, .014], [r * .92, .004]], low ? 12 : 28); on(k, Z.head, 0xe6edf5, .08).lathe([[r * .92, .004], [r * .6, .012], [r * .3, .016], [.0005, .017]], low ? 10 : 22); k.pop(); } } k.detail = kd; }
  if (!low) for (let i = 0; i < 6; i++) { const z = lerp(-1.50, -1.15, i / 5), P: V3[] = []; for (let j = 0; j <= 6; j++) { const x = lerp(.70, .82, j / 6), q = s.find('top', z + (x - .76) * .5, x, 'vent'); if (q) P.push(q.p); } if (P.length > 2) for (const m of [-1, 1]) BLACK(k, .4).sheet(P.length - 1, 1, (u, v) => { const p = P[Math.round(u * (P.length - 1))]; return [m * p[0], p[1] - .002 - v * .022, p[2] - v * .030]; }, { two: true, thick: .004 }); }
  BLACK(k, .7); s.put(k, 'vent', { to: sink(.03) }).wall(k, 'vent', sink(.03), { bevel }); BLACK(k, .35); s.put(k, 'bonnet', { to: vent }).wall(k, 'bonnet', vent, { bevel });
  // --- flank
  BLACK(k, .9); s.put(k, 'scoop', { to: duct(.16) }).wall(k, 'scoop', duct(.16), { bevel: low ? 0 : .005 }).put(k, 'channel', { to: sink(.05) }).wall(k, 'channel', sink(.05), { bevel: low ? 0 : .004 }).put(k, 'pocket', { to: sink(.05) }).wall(k, 'pocket', sink(.05), { bevel });
  BLACK(k, .38); for (const m of [-1, 1]) {
    k.sheet(low ? 8 : 18, low ? 3 : 6, (u, v) => { const z = lerp(-.96, .99, u), out = lerp(.018, .050, Math.max(0, (u - .4) / .6)) * (1 - Math.max(0, u - .92) / .08 * .6); return [m * lerp(.90, (s!.find('side', Math.min(.45, Math.max(-.92, z)), .16, ['side', 'sill'], [-1, 1])?.p[0] ?? .93) + out, v), .118 + .018 * v + .035 * v * Math.max(0, (u - .7) / .3) ** 2, z]; }, { two: true, thick: .010 });
    k.sheet(low ? 6 : 14, 3, (u, v) => { const z = lerp(.06, .74, u), y = lerp(.468, .612, u ** 1.1), x0 = (s!.find('side', Math.min(z, .42), y - .01, ['side', 'door'], [-.1, .6])?.p[0] ?? .86) - .012, x1 = lerp(x0 + .010, .982, Math.min(1, u * 1.35) ** .8); return [m * lerp(x0, x1, v), y - .012 * v * u, z]; }, { two: true, thick: .012 });
  }
  on(k, Z.turn, 0xd9731a, .3); for (const m of [-1, 1]) { const q = s.find('side', -.905, .425, ['side', 'band']); if (q) k.box(.006, .020, .058, m * (q.p[0] + .001), .425, -.905, { b: .002 }); }
  // --- tail
  BLACK(k, .8); s.put(k, 'tailhole', { to: back(-.14) }).wall(k, 'tailhole', back(-.14), { bevel }); on(k, Z.plain, 0x1c0506, .12); s.put(k, 'taillamp', { to: back(-.020) }).wall(k, 'taillamp', back(-.020), { bevel }); on(k, Z.tail, 0x5c0606, .3); s.put(k, 'glow', { to: back(-.006) }); if (!low) s.wall(k, 'glow', back(-.020), { bevel: 0, out: true });
  on(k, Z.tail, 0x8a1410, .25); for (const m of [-1, 1]) k.box(.135, .022, .006, m * .462, .392, 2.088, { b: .003, r: [0, m * .26, 0] }); on(k, Z.reverse, 0xb9bec2, .2).box(.05, .022, .006, 0, .285, 2.128, { b: .003 });
  // two curved shelves in the opening, the wide pipe in the middle, plate, diffuser with six outward-leaning fins
  const hole = (x: number) => 2.165 - x * x * .30; BLACK(k, .4); for (const [y, w, d] of [[.468, .70, .045], [.408, .72, .03]]) k.sheet(low ? 10 : 18, low ? 4 : 6, (u, v) => { const x = (u * 2 - 1) * w, a = v * Math.PI * 2; return [x, y + .05 * (x / w) ** 2 + Math.sin(a) * .011, hole(x) - .035 - d + Math.cos(a) * d]; }, { flip: true });
  k.push(0, .530, 2.155, 0, Math.PI / 2); { const q = (a: number, r: number, h: number): V3 => { const c = Math.cos(a), n = Math.sin(a), e = (w: number) => Math.sign(w) * Math.abs(w) ** .55; return [e(c) * (.100 + r), h, e(n) * (.018 + r)]; }, R = low ? [[.030, -.12], [.034, 0], [.024, 0], [.022, -.09]] : [[.030, -.14], [.036, -.03], [.036, .002], [.032, .006], [.026, .004], [.024, -.09]];
    STEEL(k, .2, 0xb9bdc1).sheet(low ? 16 : 30, R.length - 1, (u, v) => { const [r, h] = R[Math.round(v * (R.length - 1))]; return q(u * Math.PI * 2, r, h); }, { flip: true }); BLACK(k, 1).box(.23, .004, .07, 0, -.085, 0, { b: 0 }); STEEL(k, .3, 0x9a9ea2).box(.010, .08, .060, 0, -.04, 0, { b: 0 }); } k.pop();
  BLACK(k, .4).box(.52, .125, .02, 0, .372, 2.160, { b: .004, r: [-.10, 0, 0] });
  BLACK(k, .42).sheet(low ? 10 : 14, low ? 3 : 4, (u, v) => { const x = (u * 2 - 1) * lerp(.68, .64, v); return [x, lerp(.285, .125, v ** .7), 2.12 - x * x * .22 - v * .42]; }, { two: true });
  on(k, Z.plain, 0x2c2e33, .4); // diffuser blades: [foot, lean, toe-in, height of the foot]; the outer pair is a broad curved panel that almost touches the road
  for (const m of [-1, 1]) for (const [x, f, t, h] of [[.150, .012, .03, .115], [.440, .035, .12, .095], [.678, .090, .240, .070]]) k.sheet(low ? 3 : 8, low ? 2 : 5, (u, v) => { const top = v * v * f; return [m * (x - f + top + (f * v - top) * .4 - t * (1 - u) ** .85), lerp(.335, lerp(h + .045, h, u), v), lerp(1.62, 2.080 + .085 * v - x * x * .08, u)]; }, { two: true, thick: .012 });
  wing(k); BLACK(k, .35); for (const m of [-1, 1]) { const E = [[.74, .330], [1.10, .262], [1.42, .205], [1.80, .150], [2.05, .118]]; k.sheet(low ? 8 : 20, 1, (u, v) => { const [z, x] = along(E, u * 3.999), y = s!.find('top', z, x + .004, ['top', 'band', 'lid', 'gap'])?.p[1] ?? .8; return [m * (x + .010 - v * .004), y - .004 + v * .030 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** .5, z]; }, { two: true, thick: .010 }); }
  on(glass, Z.plain); s.put(glass, ['screen', 'rear', 'engine', 'lamp']); cabin(k); engine(k);
  arches(k, [[FZ, FR, AF], [RZ, RR, AR]], .915); BLACK(k, .95); k.box(1.74, .03, 1.80, 0, .15, 0, { b: 0 }); k.box(1.1, .03, 3.7, 0, .14, -.05, { b: 0 });
  for (const x of [-.34, .34]) seat(k, [x, JESKO.seat[1], JESKO.seat[2]]);
  for (const [i, [x, y, z]] of JESKO.wheels.entries()) brake(k, x - Math.sign(x) * .03, y, z, i < 2 ? .205 : .1975, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0xe8590c);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .90, .5, -.78], side = sign > 0 ? 'r' as const : 'l' as const; for (const q of [d, g]) q.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s!.put(d, 'door', { side }); GLOSS(d); s!.put(d, 'seal', { side }); on(g, Z.plain); s!.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x17181a, .85); if (low) d.sheet(6, 4, (u, v) => { const z = lerp(-.70, .34, u), y = lerp(.30, .74, v), q = s!.find('side', z, y, ['door', 'side', 'gap', 'band']); return [sign * Math.min(.80, (q?.p[0] ?? .86) - .05), y, z]; }, { two: true }); else { s!.put(d, 'door', { side, flip: true, to: inn(.05) }); s!.wall(d, 'door', inn(.05), { side, bevel: 0, out: true }); }
    BLACK(d, .4); mirror(d, sign, [0, .078, .17], 1.5, false, .82); BLACK(d, .9); d.tube([[sign * .835, .765, -.60], [sign * .885, .800, -.565], [sign * .955, .872, -.475]], .013, low ? 5 : 9);
    for (const q of [d, g]) q.pop(); return { kit: d, glass: g, at, sign, swing: { axis: unit([-1, sign * .10, 0]), turn: 1.40, out: .34 } };
  });
  const st = K(); steering(st, .8, .172); const w = [K(), K()]; wheel(w[0], { r: FR, w: .265, rim: .262, spokes: 5, kind: 'five' }); wheel(w[1], { r: RR, w: .325, rim: .274, spokes: 5, kind: 'five' });
  BLACK(k, .3).box(.128, .090, .012, -.34, .744, -.420, { b: .004, r: [-.433, 0, 0] }); // the small screen stays level while the wheel turns
  // --- shield on the bonnet and on the wing's feet, the name behind the doors and in the tail, the maker's name on the plate and the flap
  const B = K(), { lay, quads, flat } = stickers(B, s), skin = ['top', 'nose', 'band', 'side', 'tail', 'gap'];
  { const n: P2 = [4, 5]; quads(lay(CELLS.shield, n, (u, v) => { const x = (.5 - u) * .050, q = s!.find('top', lerp(-2.050, -2.118, v), Math.abs(x), skin, [-2.3, -1.9]); return q && [x, q.p[1] + q.n[1] * .0015, q.p[2] + q.n[2] * .0015]; }), n); }
  const tall = Math.sqrt(1 - (s.find('side', .62, .872, skin)?.n[1] ?? 0) ** 2);
  for (const m of [1, -1]) { const n: P2 = [8, 3]; quads(lay(CELLS.name, n, (u, v) => { const z = .62 - (u - .5) * .22 * m, q = s!.find('side', z, .872 - (v - .5) * .062 * tall, skin); return q && [(q.p[0] + .0025) * m, q.p[1] + .001, q.p[2]]; }), n);
    for (const q of [-1, 1]) quads(lay(CELLS.shield, [1, 1], (u, v) => [m * .27 + q * .0095, lerp(.985, .928, v), 1.42 - (u - .5) * .046 * q]), [1, 1]); }
  flat(CELLS.name, 2.075, .545, 1, .135, .042, .40, 0); flat(CELLS.plate, 2.1735, .372, 1, .505, .118, 0, .10); flat(CELLS.screen, -.6515, .655, 1, .160, .285, 0, .22); flat(CELLS.dial, -.4125, .7475, 1, .116, .074, -.34, .46);
  return { body, glass, doors, decals: [{ kit: B, draw: jeskoLettering }], steer: { kit: st, at: [-.34, .66, -.40], axis: unit([0, .42, .91]) }, wheel: w };
}
