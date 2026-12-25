/** Lamborghini Huracán LP 610-4: skin from carbody.ts, everything that hangs on it from here. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { AF, AR, carSkin, carve, FR, FZ, gaps, RR, RZ } from './carbody.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake, wheel } from './wheel.ts';

export const WEDGE = { wheels: [[-0.84, FR, FZ], [0.84, FR, FZ], [-0.82, RR, RZ], [0.82, RR, RZ]] as V3[], radius: [FR, RR], door: [-0.87, 0.42], seat: [-0.36, 0.26, 0.02] as V3 };
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function seat(k: Kit, x: number) {
  const [, y, z] = WEDGE.seat;
  on(k, Z.plain, 0x1d1e21, 0.7);
  const pad = (P: V3[], w: number[], th: number[]) => { // a cushion swept along the middle line with soft shoulders
    k.sheet(14, (P.length - 1) * 4, (u, v) => { const t = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(t)), f = t - i, p = [0, 1, 2].map(c => lerp(P[i][c], P[i + 1][c], f)), W = lerp(w[i], w[i + 1], f), H = lerp(th[i], th[i + 1], f), a = u * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a), q = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), 0.6), d = [P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2]], l = Math.hypot(d[0], d[1]); return [x + q(cx) * W, p[1] + (d[1] / l) * q(cy) * H, p[2] - (d[0] / l) * q(cy) * H]; });
  };
  pad([[0, y + .05, z - .34], [0, y + .04, z - .28], [0, y, z], [0, y + .03, z + .16], [0, y + .3, z + .27], [0, y + .55, z + .37], [0, y + .7, z + .42], [0, y + .73, z + .43]], [.05, .22, .23, .235, .24, .2, .11, .03], [.02, .05, .06, .065, .055, .05, .045, .01]);
  on(k, Z.accent, 0xffffff, 0.6); for (const q of [-.1, .1]) k.tube([[x + q, y + .062, z - .24], [x + q, y + .066, z], [x + q, y + .1, z + .13], [x + q, y + .3, z + .21], [x + q * .8, y + .54, z + .315]], 0.006, 5);
}


const skins = new Map<number, Skin>();
export function wedge(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 11), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5)));
  k.aoFn = ao;
  let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(carSkin(detail))));
  const paint = (q: Kit) => on(q, Z.paint, 0xffffff, 0.32, 0.25);
  // --- painted skin and its returns
  const dip = (p: V3, n: V3) => sink(.03 * Math.min(1, Math.max(0, (p[2] - .4) / .3)))(p, n), back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], drop = (p: V3): V3 => [p[0], p[1] - .07, p[2]], out = sink(-.014);
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']); s.put(k, 'trough', { to: dip }).wall(k, 'trough', dip).wall(k, 'hole', inn(.05), { bevel: .006 }).wall(k, 'mouth', back(.05), { bevel: .006 }).wall(k, 'bay', p => [p[0], p[1] - .02, p[2]], { bevel: .004 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.007) }).wall(k, 'gap', sink(.007), { bevel: .0015 }).wall(k, 'mouth', back(.13), { bevel: 0 }).wall(k, 'intake', inn(.1), { bevel: .003 }).put(k, 'scoop', { to: inn(.16) }).wall(k, 'scoop', inn(.16), { bevel: .003 }).put(k, 'bay', { to: drop }).wall(k, 'bay', drop, { bevel: 0 });
  BLACK(k, .6); s.put(k, 'cowl', { to: sink(.022) }).wall(k, 'cowl', sink(.022)); GLOSS(k); s.put(k, ['dlo', 'frit']);
  MESH(k); s.put(k, 'mouth', { to: back(.12) }).put(k, 'intake', { to: inn(.09) }).put(k, 'grille', { to: back(-.05) }); BLACK(k, .5); s.wall(k, 'grille', back(-.05));
  // --- lamps: a dark tray, light lines on it, clear cover flush with the wing
  BLACK(k, .35); s.put(k, 'lamp', { to: sink(.034) }).wall(k, 'lamp', sink(.034), { bevel: .002 }); on(k, Z.head, 0xffffff, .3); s.put(k, 'drl', { to: sink(.026) }).wall(k, 'drl', sink(.034), { bevel: 0 });
  for (const [x, y, r] of [[.788, .618, .021], [.690, .562, .024], [.583, .546, .021]]) { const q = s.find('front', x, y, ['lamp', 'drl'], [-3, -1.4]); if (q) for (const m of [-1, 1]) { k.push(m * (q.p[0] - q.n[0] * .03), q.p[1] - q.n[1] * .03, q.p[2] - q.n[2] * .03 - .004, 0, -Math.PI / 2 + .1); STEEL(k, .16, 0x55585d).lathe([[r, -.02], [r, .012], [r * .86, .014], [r * .8, .004]], 20); on(k, Z.plain, 0x1a222c, .04, .6).lathe([[r * .8, .004], [r * .6, .010], [r * .3, .013], [.0005, .014]], 16); k.pop(); } }
  on(k, Z.plain, 0x26060a, .1); s.put(k, 'lens', { to: back(-.012) }).wall(k, 'lens', back(-.012), { bevel: 0 }); on(k, Z.tail, 0xff2a1c, .3); s.put(k, 'led', { to: back(-.009) }).put(k, 'stop');
  // --- lower rear: black bumper standing proud, pipes in their housings, plate, floor with fins
  const deep = back(-.075), well = back(-.03); BLACK(k, .42); s.put(k, 'bumper', { to: out }).wall(k, 'bumper', out); BLACK(k, .6); s.wall(k, 'pipes', deep).wall(k, 'plate', well).put(k, ['pipes', 'plate'], { to: p => (p[0] > .5 ? deep(p) : well(p)) }).wall(k, 'vent', deep); MESH(k); s.put(k, 'vent', { to: back(-.05) });
  for (const [x, y, r] of [[.642, .369, .051], [.762, .351, .046]]) { const q = s.find('front', x, y, 'pipes', [1.4, 3]), z = q ? q.p[2] : 2; for (const m of [-1, 1]) { k.push(m * x, y, z, m * .12, Math.PI / 2 + .04); STEEL(k, .18, 0x9b9da1).lathe([[r - .004, -.09], [r, -.02], [r, .006], [r - .003, .012], [r - .009, .011], [r - .011, 0], [r - .012, -.08]], 28); BLACK(k, 1).lathe([[r - .011, -.05], [.001, -.05]], 14); k.pop(); } }
  on(k, Z.plain, 0xf1f0ea, .45).box(.53, .115, .01, 0, .392, 2.082, { b: .003, r: [-.05, 0, 0] });
  BLACK(k, .6).sheet(18, 5, (u, v) => { const x = (u * 2 - 1) * (.83 - v * .12), e = Math.abs(u * 2 - 1); return [x, lerp(.222, .135, Math.sin(v * Math.PI / 2)), 2.0 - e ** 3 * .17 - v * .42]; }); for (const x of [.58, .354, .12]) for (const m of [-1, 1]) k.box(.012, .085, .34, m * x, .18, 1.80, { b: .002, r: [.18, 0, 0] });
  // --- splitter under the nose
  { const P = [[0, -2.372], [.29, -2.366], [.40, -2.33], [.50, -2.325], [.60, -2.262], [.70, -2.17], [.785, -2.06], [.86, -1.87], [.92, -1.69]], at = (t: number) => { const i = Math.min(P.length - 2, Math.floor(t)), f = t - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }; for (const m of [-1, 1]) { GLOSS(k).sheet(16, 2, (u, v) => { const [x, z] = at(u * 8); return [m * (x - v * .16 * (u > .6 ? (u - .6) * 2.5 : 0)), .164 - (v > .4 && v < .6 ? 0 : 0), z + (v === 0 ? 0 : v * .2)]; }); k.sheet(16, 1, (u, v) => { const [x, z] = at(u * 8); return [m * x, .164 - v * .016, z]; }); BLACK(k, .8).sheet(16, 1, (u, v) => { const [x, z] = at(u * 8); return [m * x * (1 - v * .4), .148, lerp(z, -1.6, v)]; }); } }
  // --- engine cover: three broad louvres stepping down to a grate
  { const cache = new Map<string, number>(), hi = (x: number, z: number) => { const a = Math.min(Math.abs(x), .47), key = `${a.toFixed(3)} ${z.toFixed(3)}`; let y = cache.get(key); if (y === undefined) { const q = s.find('top', z, a, ['bay', 'top', 'gap'], [.3, 2.1]); cache.set(key, y = q ? q.p[1] : 1); } return y; };
    const wide = (z: number) => (z < .84 ? lerp(.24, .485, Math.min(1, Math.max(0, (z - .62) / .2))) : lerp(.485, .402, (z - .84) / .95)) - .012, slant = (a: number) => Math.max(0, a - .22) * .42;
    const slat = (z0: number, z1: number, d0: number, d1: number, y1 = .5) => k.sheet(20, 3, (u, v) => { const zc = lerp(z0, z1, v), w = wide(zc + .1), x = (u * 2 - 1) * w, z = zc + slant(Math.abs(x)); return [x, hi(x, z) - lerp(d0, d1, v ** y1), z]; }), lip = (z1: number) => k.sheet(20, 1, (u, v) => { const w = wide(z1 + .1), x = (u * 2 - 1) * w, z = z1 + slant(Math.abs(x)) - v * .012; return [x, hi(x, z) - .001 - v * .034, z]; });
    on(k, Z.plain, 0x1b1c1f, .34); slat(.615, .69, .004, .001); for (const [a, b] of [[.70, .985], [1.0, 1.355], [1.37, 1.725]]) { slat(a, b, .05, .001); lip(b); for (const m of [-1, 1]) k.beam([m * .2, hi(.2, a) - .04, a + .01], [m * .2, hi(.2, b) + .004, b - .06], .016, .02, { b: .004 }); }
    BLACK(k, .5); for (let i = -4; i <= 4; i++) k.beam([i * .07, hi(i * .07, 1.74) - .03, 1.74], [i * .07, hi(i * .07, 1.92) - .02, 1.92], .012, .02, { b: 0 }); }
  // --- wipers
  BLACK(k, .5); k.tube([[-.05, .813, -1.40], [.25, .822, -1.375], [.60, .838, -1.26]], .006, 5).tube([[-.62, .826, -1.31], [-.30, .82, -1.38], [-.02, .826, -1.36]], .006, 5);
  on(glass, Z.plain); s.put(glass, ['screen', 'frontglass', 'rearglass']); s.put(glass, ['lamp', 'drl'], { to: sink(.001) });
  // --- arches and floor: everything you must not see through
  for (const [cz, cy, R] of [[FZ, FR, AF], [RZ, RR, AR]]) for (const q of [-1, 1]) {
    BLACK(k, .95); const at = (u: number): [number, number] => { const a = lerp(-.5, Math.PI + .5, u); return [Math.max(.14, cy + Math.sin(a) * (R + .003)), cz - Math.cos(a) * (R + .003)]; };
    k.sheet(28, 1, (u, v) => { const [y, z] = at(u); return [q * lerp(.915, .56, v), y, z]; }); k.sheet(28, 1, (u, v) => { const [y, z] = at(u); return [q * .56, lerp(y, .14, v), z]; });
  }
  BLACK(k, .95); k.box(1.80, .03, 1.82, 0, .15, 0, { b: 0 }); k.box(1.1, .03, 3.3, 0, .15, -.2, { b: 0 });
  for (const x of [-.36, .36]) seat(k, x);
  // --- brakes sit inside the wheels
  for (const [i, [x, y, z]] of WEDGE.wheels.entries()) brake(k, x - Math.sign(x) * .03, y, z, i < 2 ? .185 : .18, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0xd8a514);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .92, .5, WEDGE.door[0] + .02], side = sign > 0 ? 'r' as const : 'l' as const; for (const q of [d, g]) q.push(-at[0], -at[1], -at[2]);
    d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }); GLOSS(d); s.put(d, 'seal', { side }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    // mirror: a wedge-shaped shell on a flat arm
    GLOSS(d); d.sheet(8, 4, (u, v) => { const a = u * Math.PI * 2, x = lerp(.835, .965, v); return [sign * x, lerp(.752, .795, v ** .8) + Math.sin(a) * .012, lerp(-.66, -.665, v) + Math.cos(a) * lerp(.06, .035, v)]; });
    paint(d); const shell = (v: number) => { const x = lerp(.872, 1.112, v), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 5)), .4); return { x, f: lerp(-.70, -.60, v) - .105 * e * (1 - v * .55), b: lerp(-.60, -.565, v), t: .826 + .05 * e * (1 - v * .12), l: .822 - .054 * e * (1 - v * .35) }; };
    d.sheet(22, 12, (u, v) => { const q = shell(v), a = lerp(-.5, .5, u) * Math.PI, c = Math.pow(Math.max(0, Math.cos(a)), .55), n = Math.sign(a) * Math.pow(Math.abs(Math.sin(a)), .75); return [sign * q.x, lerp((q.t + q.l) / 2, n > 0 ? q.t : q.l, Math.abs(n)), lerp(q.b, q.f, c)]; });
    BLACK(d, .5); d.sheet(2, 12, (u, v) => { const q = shell(v); return [sign * q.x, lerp(q.l, q.t, u), q.b]; }); STEEL(d, .05, 0xa8b4bc); d.sheet(4, 8, (u, v) => { const q = shell(lerp(.09, .90, v)); return [sign * q.x, lerp(q.l + .008, q.t - .008, u), q.b + .003]; });
    for (const q of [d, g]) q.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); BLACK(st, .6); st.tube(Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * Math.PI * 2; return [Math.cos(a) * .175, 0, Math.max(-.175, Math.min(.135, Math.sin(a) * .175))]; }), .014, 8);
  const w = [K(), K()]; wheel(w[0], { r: FR, w: .245, rim: .262, spokes: 5, kind: 'sport' }); wheel(w[1], { r: RR, w: .305, rim: .266, spokes: 5, kind: 'sport' });
  return { body, glass, doors, steer: { kit: st, at: [-.36, .66, -.4], axis: unit([0, .42, .91]) }, wheel: w };
}
