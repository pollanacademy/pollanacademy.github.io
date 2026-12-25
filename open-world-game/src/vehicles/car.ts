/** Lamborghini Huracán LP 610-4: skin from carbody.ts, everything that hangs on it from here. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { AF, AR, carSkin, carve, FR, FZ, gaps, RR, RZ } from './carbody.ts';
import { type Cell, CELLS, lettering } from './carbadge.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake, wheel } from './wheel.ts';

export const WEDGE = { wheels: [[-0.84, FR, FZ], [0.84, FR, FZ], [-0.82, RR, RZ], [0.82, RR, RZ]] as V3[], radius: [FR, RR], door: [-0.87, 0.42], seat: [-0.36, 0.26, 0.02] as V3 };
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** One-piece sports seat: shell, a channel to sit in, raised bolsters, an angular headrest and hexagon stitching. */
function seat(k: Kit, x: number) {
  const [, y, z] = WEDGE.seat, L: [number, number, number, number, number][] = [ // y, z, half width, bolster height, thickness
    [.045, -.35, .20, .01, .05], [.075, -.32, .225, .025, .08], [.055, -.15, .235, .05, .09], [.035, .04, .235, .065, .09], [.075, .15, .225, .07, .09], [.20, .215, .225, .085, .08], [.38, .275, .235, .085, .075], [.52, .325, .215, .06, .07], [.60, .355, .15, .03, .065], [.67, .385, .125, .022, .06], [.755, .415, .115, .012, .05], [.785, .43, .09, 0, .02]];
  const at = (t: number, u: number, back = 0): V3 => {
    const i = Math.min(L.length - 2, Math.floor(t)), f = t - i, c = (n: number) => { const p = (j: number) => L[Math.min(L.length - 1, Math.max(0, j))][n], a = p(i - 1), b = p(i), d = p(i + 1), e = p(i + 2); return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); };
    const j = Math.min(L.length - 2, Math.max(1, Math.round(t))), dy = L[j + 1][0] - L[j - 1][0], dz = L[j + 1][1] - L[j - 1][1], l = Math.hypot(dy, dz), up = Math.abs(u), r = up < .55 ? 0 : Math.sin(Math.min(1, (up - .55) / .3) * Math.PI / 2) - Math.max(0, up - .88) / .12 * .55, h = c(3) * r - back * c(4);
    return [x + u * c(2), y + c(0) + (dz / l) * h, z + c(1) - (dy / l) * h];
  }, n = L.length - 1;
  on(k, Z.plain, 0x1a1b1e, .75).sheet(16, k.detail < .6 ? 18 : 33, (u, v) => at(v * n, u * 2 - 1), { flip: true }); on(k, Z.plain, 0x0f1012, .4).sheet(k.detail < .6 ? 8 : 16, k.detail < .6 ? 12 : 22, (u, v) => { const p = at(v * n, u * 2 - 1, 1); return p; });
  for (const s of [-1, 1]) k.sheet(2, k.detail < .6 ? 14 : 33, (u, v) => { const a = at(v * n, s), b = at(v * n, s, 1); return [lerp(a[0], b[0], u) + s * .008 * Math.sin(u * Math.PI), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }, { flip: s < 0 });
  k.box(.36, .10, .40, x, y - .06, z - .05, { b: .01 });
  if (k.detail < .6) return; on(k, Z.accent, 0xffffff, .6); // piping along the bolsters, hexagon seams down the middle
  for (const s of [-1, 1]) k.tube(Array.from({ length: 19 }, (_, i): V3 => { const p = at(1 + i * .42, s * .56); return [p[0], p[1] + .002, p[2] - .002]; }), .0028, 4);
  const seam = (a: V3, b: V3) => k.tube([a, b], .0016, 3); for (let r = 0; r < 9; r++) for (let q = -1; q <= 1; q++) { const t = 1.3 + r * .66, o = (r % 2) * .22, c = q * .44 + o - .11; if (Math.abs(c) > .5) continue; const g = (du: number, dt: number) => { const p = at(t + dt, Math.max(-.54, Math.min(.54, c + du))); return [p[0], p[1] + .0015, p[2] - .0015] as V3; }; seam(g(0, -.44), g(.22, -.22)); seam(g(.22, -.22), g(.22, .22)); seam(g(0, -.44), g(-.22, -.22)); }
}
/** Everything ahead of and between the seats, and the wall behind them. */
function cabin(k: Kit) {
  const along = (P: number[][], t: number) => { const i = Math.min(P.length - 2, Math.floor(t)), f = t - i; return P[0].map((_, c) => lerp(P[i][c], P[i + 1][c], f)); };
  // dash: from the windscreen back to a leather edge, down to the knees; a hood over the instruments
  const D = [[-1.24, .785], [-1.0, .795], [-.76, .800], [-.665, .790], [-.645, .765], [-.67, .70], [-.66, .64], [-.70, .56], [-.80, .47], [-.86, .30]];
  on(k, Z.plain, 0x141517, .8).sheet(30, 18, (u, v) => { const [z, y] = along(D, v * 9), w = z < -1 ? .70 : .775, x = (u * 2 - 1) * w, hood = Math.exp(-(((x + .36) / .15) ** 4)) * Math.max(0, 1 - Math.abs(v * 9 - 3) / 2.4), side = Math.abs(u * 2 - 1) ** 6; return [x, y + hood * .045 - side * .02, z + hood * .03 - Math.cos(x * 1.6) * .02 + side * .05]; }, { flip: true });
  on(k, Z.accent, 0xffffff, .5); k.tube(Array.from({ length: 13 }, (_, i): V3 => { const x = lerp(-.02, .72, i / 12); return [x, .742, -.635 - Math.cos(x * 1.6) * .02]; }), .004, 5);
  // instruments and the band of vents
  k.push(-.36, .752, -.632, 0, -.25); BLACK(k, .4).box(.27, .118, .012, 0, 0, -.006, { b: .004 }); k.pop();
  for (const x of [.02, .10, .18, .62]) { k.push(x, .705, -.668, 0, Math.PI / 2 - .2); STEEL(k, .4, 0x4a4d52).lathe([[.036, -.004], [.037, .008], [.031, .010], [.028, -.002]], 6); BLACK(k, .9).lathe([[.028, -.002], [.001, -.004]], 6); k.pop(); BLACK(k, .5); for (const q of [-.010, .010]) k.box(.048, .003, .006, x, .705 + q, -.662, { b: 0 }); }
  // console: climbs to the dash, switches and the red start cover on it
  const C = [[-.72, .66, .125], [-.64, .615, .13], [-.50, .52, .125], [-.36, .455, .115], [-.10, .42, .11], [.12, .43, .115], [.24, .50, .11]];
  on(k, Z.plain, 0x17181a, .6).sheet(10, 18, (u, v) => { const [z, y, w] = along(C, v * 6), a = u * 2 - 1, q = Math.min(1, Math.abs(a) / .62); return [Math.sign(a) * (q < 1 ? w * q : w + (Math.abs(a) - .62) * .05), q < 1 ? y - .008 * q ** 6 : lerp(y - .008, .16, (Math.abs(a) - .62) / .38), z]; }, { flip: true });
  k.push(0, .575, -.572, 0, .72); BLACK(k, .3).box(.20, .008, .085, 0, 0, 0, { b: .002 }); STEEL(k, .35, 0x9a9da2); for (let i = -3; i <= 3; i++) k.box(.018, .012, .03, i * .026, .008, -.018, { b: .003 }); k.pop();
  k.push(0, .487, -.43, 0, .45); on(k, Z.plain, 0xb01015, .35).box(.05, .014, .06, 0, .008, 0, { b: .005 }); STEEL(k, .4, 0x7d8085); for (const q of [-.045, .045]) k.box(.022, .012, .05, q, .006, 0, { b: .003 }); k.pop();
  // wall and parcel shelf behind the seats, floor mats, pedals, column
  on(k, Z.plain, 0x121315, .95).sheet(12, 6, (u, v) => { const x = u * 2 - 1; return [x * lerp(.80, .54, v), lerp(.16, 1.06, v), lerp(.36, .565, v ** 1.4)]; }, { two: true });
  BLACK(k, .9); for (const x of [-.79, .79]) k.box(.02, .62, .30, x, .47, -.80, { b: 0 }); for (const x of [-.36, .36]) k.box(.46, .012, .62, x, .172, -.72, { b: .003 }); STEEL(k, .35, 0xa9acb0); k.box(.055, .09, .012, -.28, .29, -1.0, { r: [-.5, 0, 0], b: .003 }).box(.075, .06, .012, -.42, .31, -.98, { r: [-.5, 0, 0], b: .003 }); BLACK(k, .5).cyl([-.36, .665, -.41], [-.36, .72, -.66], .035, .05, 14);
  // pillars and mirror
  BLACK(k, .4).box(.21, .055, .025, 0, 1.03, -.60, { b: .010 }).beam([0, 1.05, -.61], [0, 1.085, -.62], .02, .02);
}

const skins = new Map<number, Skin>();
export function wedge(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 11), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5)));
  k.aoFn = ao;
  const low = detail < .6; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(carSkin(detail), low ? 28 : 48)));
  const paint = (q: Kit) => on(q, Z.paint, 0xffffff, 0.42, 0.55);
  // --- painted skin and its returns
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], drop = (p: V3): V3 => [p[0], p[1] - .07, p[2]];
  const into = (d: number) => (p: V3): V3 => [p[0] - d * .25, p[1] - d * .5, p[2] + d * .83];
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 }).wall(k, 'bay', p => [p[0], p[1] - .006, p[2]], { bevel: .003 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.007) }).wall(k, 'mouth', back(.13), { bevel: low ? 0 : .002 }).put(k, 'intake', { to: inn(.15) }).wall(k, 'intake', inn(.15), { bevel: .003 }).put(k, 'scoop', { to: inn(.15) }).wall(k, 'scoop', inn(.15), { bevel: .002 }).put(k, 'bay', { to: drop }).wall(k, 'bay', drop, { bevel: 0 }).wall(k, 'door', inn(.09), { bevel: 0 }); if (!low) s.wall(k, 'gap', sink(.007), { bevel: .0015 });
  BLACK(k, .6); s.put(k, 'cowl', { to: sink(.022) }).wall(k, 'cowl', sink(.022), { bevel: low ? 0 : .0025 }); GLOSS(k); s.put(k, ['dlo', 'frit']);
  MESH(k); s.put(k, 'mouth', { to: back(.12) }); on(k, Z.mesh, 0x141518, .9); s.put(k, 'grille', { to: back(-.05) }); BLACK(k, .9); s.wall(k, 'grille', back(-.05), { bevel: low ? 0 : .001 });
  // --- lamps: a dark tray, light blades on it, clear cover flush with the wing
  BLACK(k, .3); s.put(k, ['lamp', 'drl', 'blink'], { to: into(.032) }).wall(k, 'lamp', into(.032), { bevel: low ? 0 : .002 }); on(k, Z.head, 0xffffff, .3); s.put(k, 'drl', { to: into(.012) }); on(k, Z.turn, 0x5a3410, .3); s.put(k, 'blink', { to: into(.028) }).put(k, 'turn', { to: back(.0015) }); on(k, Z.plain, 0x3b3f45, .3); if (!low) s.wall(k, 'drl', into(.032), { bevel: 0 });
  for (const [x, y, r] of [[.783, .617, .015], [.688, .567, .019], [.578, .548, .015]]) { const q = s.find('front', x, y, ['lamp', 'drl'], [-3, -1.4]); if (q && !low) for (const m of [-1, 1]) { const c = into(.026)(q.p); k.push(m * c[0], c[1], c[2], 0, -Math.PI / 2 + .1); STEEL(k, .16, 0x55585d).lathe([[r, -.02], [r, .010], [r * .86, .012], [r * .8, .003]], 20); on(k, Z.plain, 0x1a222c, .04, .6).lathe([[r * .8, .003], [r * .6, .008], [r * .3, .011], [.0005, .012]], 16); k.pop(); } }
  on(k, Z.plain, 0x26060a, .1); s.put(k, ['lens', 'turn']); BLACK(k, .8); s.wall(k, 'lens', back(-.05), { bevel: 0, out: true }); on(k, Z.tail, 0xff2a1c, .3); s.put(k, 'led', { to: back(.0015) }).put(k, 'stop', { to: back(.0015) });
  on(k, Z.reverse, 0x4a4d52, .15); for (const m of [-1, 1]) { const q = s.find('front', .47, .832, 'lens', [1.6, 3]); if (q) k.box(.05, .014, .004, m * .487, .834, q.p[2] + .001, { b: 0 }); }
  // --- lower rear: black bumper standing proud, pipes in their housings, plate, floor with fins
  const deep = back(-.075), well = back(-.03); BLACK(k, .42); s.put(k, ['bumper', 'shelf']); BLACK(k, .6); s.wall(k, 'pipes', deep).wall(k, 'plate', well).put(k, ['pipes', 'plate'], { to: p => (p[0] > .5 ? deep(p) : well(p)) }).wall(k, 'vent', deep); MESH(k); s.put(k, 'vent', { to: back(-.05) });
  for (const [x, y, r] of [[.642, .369, .051], [.762, .351, .046]]) { const q = s.find('front', x, y, 'pipes', [1.4, 3]), z = q ? q.p[2] : 2; for (const m of [-1, 1]) { k.push(m * x, y, z, m * .12, Math.PI / 2 + .04); STEEL(k, .18, 0x9b9da1).lathe([[r - .004, -.09], [r, -.02], [r, .006], [r - .003, .012], [r - .009, .011], [r - .011, 0], [r - .012, -.08]], low ? 14 : 28); BLACK(k, 1).lathe([[r - .011, -.05], [.001, -.05]], 14); k.pop(); } }
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .392, 2.086, { b: .002, r: [-.05, 0, 0] }).box(.47, .110, .008, 0, .275, -2.336, { b: .002, r: [-.05, 0, 0] }); BLACK(k, .5).box(.49, .13, .02, 0, .275, -2.322, { b: .003, r: [-.05, 0, 0] });
  BLACK(k, .6).sheet(18, 5, (u, v) => { const e = Math.abs(u * 2 - 1), x = (u * 2 - 1) * (.83 - v * .12); return [x, lerp(.205 + e ** 3 * .05, .135 + e ** 4 * .07, Math.sin(v * Math.PI / 2)), 1.975 - e ** 3 * .16 - v * .42]; });
  // --- lip under the nose, set back so only its shadow line shows
  { const P = [[0, -2.352], [.29, -2.346], [.40, -2.31], [.50, -2.300], [.60, -2.237], [.70, -2.145], [.785, -2.035], [.86, -1.85], [.92, -1.69]], at = (t: number) => { const i = Math.min(P.length - 2, Math.floor(t)), f = t - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }; for (const m of [-1, 1]) { BLACK(k, .8).sheet(16, 1, (u, v) => { const [x, z] = at(u * 8); return [m * x, .166 - v * .026, z]; }).sheet(16, 1, (u, v) => { const [x, z] = at(u * 8); return [m * x * (1 - v * .4), .140, lerp(z, -1.6, v)]; }); } }
  // --- engine cover: three broad louvres stepping down to a grate
  { const cache = new Map<string, number>(), hi = (x: number, z: number) => { const a = Math.min(Math.abs(x), .47), key = `${a.toFixed(3)} ${z.toFixed(3)}`; let y = cache.get(key); if (y === undefined) { const q = s.find('top', z, a, ['bay', 'top', 'gap'], [.3, 2.1]); cache.set(key, y = q ? q.p[1] : 1); } return y; };
    const wide = (z: number) => (z < .84 ? lerp(.24, .485, Math.min(1, Math.max(0, (z - .62) / .2))) : lerp(.485, .402, (z - .84) / .95)) - .012, slant = (a: number) => Math.max(0, a - .22) * .42;
    const slat = (z0: number, z1: number, d0: number, d1: number, y1 = .5) => k.sheet(20, 3, (u, v) => { const zc = lerp(z0, z1, v), w = wide(zc + .1), x = (u * 2 - 1) * w, z = zc + slant(Math.abs(x)); return [x, hi(x, z) - lerp(d0, d1, v ** y1), z]; }), lip = (z1: number) => k.sheet(20, 1, (u, v) => { const w = wide(z1 + .1), x = (u * 2 - 1) * w, z = z1 + slant(Math.abs(x)) - v * .012; return [x, hi(x, z) - .001 - v * .034, z]; });
    on(k, Z.plain, 0x1b1c1f, .34); slat(.615, .69, .004, .001); for (const [a, b] of [[.70, .985], [1.0, 1.355], [1.37, 1.725]]) { slat(a, b, .05, .001); lip(b); for (const m of [-1, 1]) k.beam([m * .2, hi(.2, a) - .04, a + .01], [m * .2, hi(.2, b) + .004, b - .06], .016, .02, { b: .004 }); }
    BLACK(k, .5); for (let i = -4; i <= 4; i++) k.beam([i * .07, hi(i * .07, 1.74) - .03, 1.74], [i * .07, hi(i * .07, 1.92) - .02, 1.92], .012, .02, { b: 0 }); }
  // --- wipers
  BLACK(k, .5); k.tube([[-.05, .813, -1.40], [.25, .822, -1.375], [.60, .838, -1.26]], .006, 5).tube([[-.62, .826, -1.31], [-.30, .82, -1.38], [-.02, .826, -1.36]], .006, 5);
  on(glass, Z.plain); s.put(glass, ['screen', 'frontglass', 'rearglass']);
  // --- arches and floor: everything you must not see through
  for (const [cz, cy, R] of [[FZ, FR, AF], [RZ, RR, AR]]) for (const q of [-1, 1]) {
    BLACK(k, .95); const at = (u: number): [number, number] => { const a = lerp(-.5, Math.PI + .5, u); return [Math.max(.14, cy + Math.sin(a) * (R + .003)), cz - Math.cos(a) * (R + .003)]; };
    k.sheet(28, 1, (u, v) => { const [y, z] = at(u); return [q * lerp(.915, .56, v), y, z]; }); k.sheet(28, 1, (u, v) => { const [y, z] = at(u); return [q * .56, lerp(y, .14, v), z]; });
  }
  BLACK(k, .95); k.box(1.80, .03, 1.82, 0, .15, 0, { b: 0 }); k.box(1.1, .03, 3.3, 0, .15, -.2, { b: 0 });
  cabin(k); for (const x of [-.36, .36]) seat(k, x);
  // --- brakes sit inside the wheels
  for (const [i, [x, y, z]] of WEDGE.wheels.entries()) brake(k, x - Math.sign(x) * .03, y, z, i < 2 ? .185 : .18, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0xd8a514);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .92, .5, WEDGE.door[0] + .02], side = sign > 0 ? 'r' as const : 'l' as const; for (const q of [d, g]) q.push(-at[0], -at[1], -at[2]);
    d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }); GLOSS(d); s.put(d, 'seal', { side }); BLACK(d, .85); s.put(d, 'handle', { side, to: sink(.006) }); on(g, Z.plain); s.put(g, 'doorglass', { side }); on(d, Z.plain, 0x17181a, .85); s.put(d, 'door', { side, flip: true, to: p => [p[0] - .055, p[1], p[2]] }); if (!low) s.wall(d, 'door', p => [p[0] - .055, p[1], p[2]], { side, bevel: 0, out: true });
    on(d, Z.accent, 0xffffff, .5).tube([[sign * .80, .60, -.55], [sign * .775, .565, -.40], [sign * .775, .56, -.12], [sign * .80, .60, .02]], .013, 7);
    // mirror: a wedge-shaped shell on a flat arm
    paint(d); d.sheet(8, 4, (u, v) => { const a = u * Math.PI * 2, x = lerp(.835, .965, v); return [sign * x, lerp(.752, .795, v ** .8) + Math.sin(a) * .012, lerp(-.66, -.665, v) + Math.cos(a) * lerp(.06, .035, v)]; }, { flip: sign > 0 });
    paint(d); const shell = (v: number) => { const x = lerp(.872, 1.112, v), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 5)), .4); return { x, f: lerp(-.70, -.60, v) - .105 * e * (1 - v * .55), b: lerp(-.60, -.565, v), t: .826 + .043 * e * (1 - v * .12), l: .822 - .046 * e * (1 - v * .55) }; };
    d.sheet(low ? 14 : 22, low ? 8 : 12, (u, v) => { const q = shell(v), a = lerp(-.5, .5, u) * Math.PI, c = Math.pow(Math.max(0, Math.cos(a)), .7), n = Math.sign(a) * Math.pow(Math.abs(Math.sin(a)), .85); return [sign * q.x, lerp((q.t + q.l) / 2, n > 0 ? q.t : q.l, Math.abs(n)), lerp(q.b, q.f, c)]; }, { flip: sign < 0 });
    BLACK(d, .5); d.sheet(2, 12, (u, v) => { const q = shell(v); return [sign * q.x, lerp(q.l, q.t, u), q.b]; }); STEEL(d, .05, 0xa8b4bc); d.sheet(4, 8, (u, v) => { const q = shell(lerp(.09, .90, v)); return [sign * q.x, lerp(q.l + .008, q.t - .008, u), q.b + .003]; });
    for (const q of [d, g]) q.pop(); return { kit: d, glass: g, at, sign };
  });
  // --- steering wheel: flat at the bottom, thick grips, three spokes; drawn lying down, top toward -z
  const st = K(); on(st, Z.plain, 0x151618, .75).tube(Array.from({ length: 41 }, (_, i): V3 => { const a = (i / 40) * Math.PI * 2; return [Math.cos(a) * .178, 0, Math.min(.138, Math.sin(a) * .178)]; }), .0155, 9);
  BLACK(st, .35).lathe([[.062, -.03], [.066, -.004], [.052, .012], [.001, .018]], 6); st.sheet(8, 1, (u, v) => [lerp(-.165, .165, u), .002 - Math.abs(u - .5) * .006, lerp(-.022, .026, v)], { two: true, thick: .012 }).sheet(1, 3, (u, v) => [(u - .5) * .07, 0, lerp(.04, .136, v)], { two: true, thick: .012 }); STEEL(st, .3, 0x8d9095); for (const m of [-1, 1]) st.box(.03, .004, .10, m * .125, -.03, -.03, { b: .001 });
  const w = [K(), K()]; wheel(w[0], { r: FR, w: .245, rim: .262, spokes: 5, kind: 'sport' }); wheel(w[1], { r: RR, w: .305, rim: .266, spokes: 5, kind: 'sport' });
  // --- badges laid on the paint: sampled off the skin so they follow it
  const B = K(); B.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 });
  const lay = (c: Cell, n: [number, number], f: (u: number, v: number) => V3 | null) => { const last: V3 = [0, 0, 0]; const id: number[] = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1], p = f(u, v) ?? last; id.push(B.v(p[0], p[1], p[2], 0, .3, 1, lerp(c[0], c[2], u), lerp(c[1], c[3], v))); } return id; };
  const quads = (id: number[], n: [number, number]) => { for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i; B.quad(id[a], id[a + n[0] + 1], id[a + n[0] + 2], id[a + 1]); } };
  const front = (c: Cell, w: number, y0: number, y1: number, z: P2, dir: 1 | -1) => { const n: P2 = [10, 5]; quads(lay(c, n, (u, v) => { const x = (u - .5) * w * dir, q = s.find('front', Math.abs(x), lerp(y1, y0, v), ['nose', 'top', 'tail', 'gap', 'stop'], z); return q && [q.p[0] * Math.sign(x) + 0, q.p[1] + q.n[1] * .0012, q.p[2] + q.n[2] * .0012]; }), n); };
  front(CELLS.shield, .092, .444, .506, [-3, -1.9], -1); front(CELLS.script, .31, .803, .866, [1.6, 3], 1);
  for (const m of [1, -1]) { const n: P2 = [8, 2]; quads(lay(CELLS.model, n, (u, v) => { const z = .80 - (u - .5) * .17 * m, q = s.find('side', z, lerp(.455, .427, v), ['side', 'gap']); return q && [(q.p[0] + .003) * m, q.p[1], q.p[2]]; }), n); }
  { const pl = (z: number, y: number, dir: 1 | -1, w: number, h: number, c: Cell, x = 0, tilt = .05): void => { const n: P2 = [1, 1]; quads(lay(c, n, (u, v) => [x + (u - .5) * w * dir, y + (.5 - v) * h, z + (.5 - v) * h * tilt * -1]), n); }; pl(2.0912, .392, 1, .465, .106, CELLS.plate); pl(-2.3412, .275, -1, .465, .106, CELLS.plate); pl(-.6235, .753, 1, .25, .10, CELLS.screen, -.36, .25); }
  return { body, glass, doors, decals: [{ kit: B, draw: lettering }], steer: { kit: st, at: [-.36, .66, -.4], axis: unit([0, .42, .91]) }, wheel: w };
}
