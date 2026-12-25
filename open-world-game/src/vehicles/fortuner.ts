/** Toyota Fortuner 2.4 AT, the seven-seat SUV sold in Vietnam: skin from fortunerbody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { mirror, steering, unit } from './carparts.ts';
import { alloy, badge, bench, chair, comb, console, dash, drawn, flat, handle, liners, lining, pad, scuttle, shell, sweep, tyre, wipers } from './everyday.ts';
import { CELLS, fortunerLettering } from './fortunerbadge.ts';
import { ARCH, carve, fortunerSkin, FZ, gaps, GRILLE, R, RZ } from './fortunerbody.ts';
import { BLACK, GLOSS, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake } from './wheel.ts';

export const FORTUNER = { wheels: [[-.775, R, FZ], [.775, R, FZ], [-.775, R, RZ], [.775, R, RZ]] as V3[], radius: [R, R] as [number, number], seat: [-.375, .80, -.02] as V3 };

function cabin(k: Kit, s: Skin, roof: (x: number, z: number) => number) {
  const low = k.detail < .6, X = -.375;
  scuttle(k, [-1.05, 1.225], .66, roof);
  dash(k, [[-1.05, 1.225], [-.90, 1.232], [-.74, 1.225], [-.67, 1.195], [-.65, 1.13], [-.665, 1.05], [-.655, .96], [-.68, .86], [-.76, .74], [-.86, .56]], .71, .76, { x: X, w: .23, h: .05, at: 2.6 });
  STEEL(k, .3, 0xa9adb1); for (const m of [-1, 1]) k.tube([[m * .150, 1.17, -.628], [m * .158, 1.06, -.630], [m * .142, .93, -.640], [m * .125, .84, -.665]], .007, 5); on(k, Z.plain, 0x4a3022, .4).box(.42, .055, .02, .48, 1.055, -.650, { b: .005 }); STEEL(k, .35, 0x9ea2a6).box(.42, .006, .022, .48, 1.022, -.650, { b: 0 });
  BLACK(k, .3).box(.262, .165, .03, 0, 1.105, -.632, { b: .008, r: [-.12, 0, 0] }); k.push(X, 1.130, -.655, 0, -.16); k.box(.34, .13, .02, 0, 0, -.006, { b: .005 }); k.pop();
  BLACK(k, .5).box(.27, .055, .03, 0, 1.216, -.665, { b: .008 }).box(.13, .08, .03, .64, 1.15, -.672, { b: .008 }).box(.13, .08, .03, -.66, 1.15, -.672, { b: .008 }); if (!low) { STEEL(k, .4, 0x5c6065); for (const x of [-.066, .066, .64, -.66]) for (let i = 0; i < 4; i++) k.box(.115, .003, .01, x, (Math.abs(x) > .5 ? 1.128 : 1.200) + i * .012, Math.abs(x) > .5 ? -.655 : -.647, { b: 0 }); }
  console(k, [[-.70, .84, .13], [-.52, .80, .13], [-.34, .76, .125], [-.02, .75, .12], [.06, .85, .12], [.32, .855, .12], [.40, .76, .115]], .48);
  STEEL(k, .3, 0x8f9297).cyl([0, .78, -.38], [0, .87, -.39], .009, .009, 8); BLACK(k, .35).lathe([[.001, -.03], [.022, -.02], [.026, .01], [.018, .03], [.001, .034]], 12, 0, .885, -.391);
  shell(k, { roof, z: [-.32, 1.95], w: .50, floor: .465, fz: [-.98, 2.18], fw: .78, mirror: [0, 1.565, -.50] });
  if (!low) STEEL(k, .4, 0x7d8084).box(.05, .08, .012, -.27, .62, -.80, { r: [-.5, 0, 0], b: .003 }).box(.09, .055, .012, -.40, .64, -.78, { r: [-.5, 0, 0], b: .003 });
  BLACK(k, .5).cyl([X, 1.02, -.50], [X, 1.07, -.70], .04, .058, 12);
  const hide = 0x232122; for (const x of [X, -X]) chair(k, [x, FORTUNER.seat[1], FORTUNER.seat[2] - .02], hide, 0x6b4a34); bench(k, .82, .68, .66, hide, .98);
  on(k, Z.plain, hide, .7); if (!low) for (const x of [-.31, .31]) { pad(k, x, [[.86, 1.36, .24, .01, 0], [.88, 1.38, .25, .05, .01], [.86, 1.60, .25, .055, .02], [.87, 1.76, .24, .05, .01], [.87, 1.78, .22, .01, 0]], 12, 8); pad(k, x, [[.90, 1.78, .22, .01, 0], [.94, 1.79, .24, .04, .01], [1.18, 1.85, .235, .045, .02], [1.38, 1.90, .21, .035, .01], [1.40, 1.905, .19, .01, 0]], 12, 8); }
  lining(k, s, [.25, .96], [.60, 1.28], ['side', 'cup2', 'gap', 'hole', 'lip']); lining(k, s, [1.06, 2.12], [.88, 1.33], ['side', 'cup2', 'gap', 'hole', 'lip', 'dlo', 'tl', 'dark', 'led']);
  BLACK(k, .85); for (const m of [-1, 1]) { k.beam([m * .79, .50, .215], [m * .735, 1.28, .215], .10, .06, { b: .005 }).beam([m * .690, 1.27, .205], [m * .552, 1.68, .255], .04, .08, { b: .005 }).beam([m * .660, 1.38, 1.27], [m * .562, 1.68, 1.02], .03, .10, { b: .005 }).beam([m * .625, 1.35, 2.06], [m * .505, 1.64, 1.92], .03, .12, { b: .005 }); }
  on(k, Z.plain, 0x1a1b1e, .95).sheet(4, 2, (u, v) => [lerp(-.70, .70, u), lerp(.47, 1.335, v), 2.20 + v * .06], { flip: true });
}
/** Six pairs of polished spokes. */
function rim(k: Kit) {
  tyre(k, R, .265, .230, .066);
  const pair = (m: 1 | -1): P2[] => [[.070, m * 1], [.070, m * 11], [.140, m * 14.5], [.207, m * 18.5], [.208, m * 11.5], [.145, m * 5]];
  alloy(k, { R: .234, x: .064, n: 6, bolts: 6, hub: .040, dark: () => on(k, Z.plain, 0x2a2c30, .4, .3), bright: () => STEEL(k, .24, 0xc4c8cc), hole: [[.094, 22], [.088, 30], [.094, 38], [.145, 41.5], [.205, 39.5], [.211, 30], [.205, 20.5], [.145, 18.5]], hole2: [[.128, 0], [.165, 4.6], [.205, 9], [.210, 0], [.205, -9], [.165, -4.6]], cut: [pair(1), pair(-1)] });
}

const skins = new Map<number, Skin>();
export function fortuner(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 29), body = K(), glass = K(), k = body, low = detail < .6, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .10) / .6)));
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(fortunerSkin(detail), low), low)); const q = s;
  const paint = (o: Kit) => on(o, Z.paint, 0xffffff, .42, .55), bevel = low ? 0 : .0025, back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], into = (d: number) => (p: V3): V3 => [p[0] - d * .5, p[1], p[2] + d * .8];
  const chrome = () => STEEL(k, .16, 0xc6cacd), silver = () => STEEL(k, .42, 0x9da1a5), top = (x: number, z: number) => q.find('top', z, Math.abs(x))?.p[1] ?? 1.25, front = (x: number, y: number, of?: string[]) => q.find('front', Math.abs(x), y, of, [-3, -1.9])?.p[2] ?? -2.3;
  const deep = (n: string, d: number, f = back) => { s.put(k, n, { to: f(low ? Math.min(d, .02) : d) }); if (!low || d > .03) s.wall(k, n, f(low ? Math.min(d, .02) : d), { bevel }); };
  // --- painted skin, dark lips round the wheels
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail', 'cup2']); on(k, Z.plain, 0x202225, .68); s.put(k, 'lip', { to: sink(low ? 0 : -.005) }); if (!low) s.wall(k, 'lip', sink(-.005), { out: true, bevel: 0 }); s.wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.0012) }).wall(k, 'door', inn(.09), { bevel: 0 }); BLACK(k, .6); s.put(k, 'cowl', { to: sink(low ? 0 : .014) }); if (!low) s.wall(k, 'cowl', sink(.014), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'rearfrit']);
  chrome(); for (const m of [1, -1] as const) handle(k, s, m, 1.0, 1.236, 1.152, .004, ['side', 'cup2']); wipers(k, top, [[[-.52, -1.10], [-.62, -1.045], [.02, -1.09]], [[.10, -1.165], [.06, -1.115], [.58, -1.02]]]);
  // --- nose: tall grille between two bright hooks, body-coloured bumper over a silver guard
  BLACK(k, .8); deep('grille', .06); BLACK(k, .4); s.put(k, 'bar', { to: back(low ? 0 : .012) }); if (!low) s.wall(k, 'bar', back(.012), { bevel: 0 }); chrome(); s.put(k, 'hook', { to: back(low ? 0 : -.010) }); if (!low) s.wall(k, 'hook', back(-.010), { out: true, bevel: .002 });
  if (!low) { on(k, Z.plain, 0x1b1d20, .24); comb(k, GRILLE, (x, y) => front(x, y, ['grille', 'hook', 'nose']) + .008, .098, .054, .010, .030); GLOSS(k).box(.165, .112, .02, 0, .985, front(0, .985) + .010, { b: .03 }).box(.055, .055, .02, 0, .850, front(0, .85) + .012, { b: .006 }); }
  BLACK(k, .75); deep('lower', .035); silver(); s.put(k, 'skid', { to: back(low ? 0 : -.006) }); if (!low) s.wall(k, 'skid', back(-.006), { out: true, bevel: .002 }); BLACK(k, .85); deep('slot', .03);
  BLACK(k, .55); deep('fog', .045, into); if (!low) { on(k, Z.plain, 0x1a1c1e, .5); for (const m of [-1, 1]) { for (let i = 0; i < 5; i++) { const y = .665 + i * .036, a = s.find('front', .665, y, ['fog'], [-2.5, -1.9]), b = s.find('front', .825, y, ['fog'], [-2.5, -1.9]); if (a && b) k.beam([m * (a.p[0] - .008), y, a.p[2] + .024], [m * (b.p[0] - .012), y, b.p[2] + .022], .010, .007, { b: 0 }); } } }
  { const f = s.find('front', .765, .705, ['fog'], [-2.5, -1.9]); if (f) for (const m of [-1, 1]) { const c = into(.012)(f.p); k.push(m * c[0], c[1], c[2], m * -.62, -Math.PI / 2); GLOSS(k).lathe([[.040, -.02], [.042, .006], [.034, .008]], low ? 8 : 24); on(k, Z.head, 0xe6edf5, .08).lathe([[.034, .004], [.022, .012], [.0005, .015]], low ? 8 : 20); k.pop(); } }
  chrome(); s.put(k, 'trim', { to: sink(low ? 0 : -.005) }); if (!low) s.wall(k, 'trim', sink(-.005), { out: true, bevel: 0 });
  // lamps: dark back, bright brow, one projector and two small ones
  on(k, Z.plain, 0x2b2e33, .16, .4); s.put(k, 'lamp', { to: into(.032) }).wall(k, 'lamp', into(.032), { bevel }); on(k, Z.head, 0xf4f7ff, .12); s.put(k, 'drl', { to: into(.006) }); on(k, Z.turn, 0xe07a22, .2); s.put(k, 'blink', { to: into(.012) }); BLACK(k, .3); if (!low) s.wall(k, 'drl', into(.030), { bevel: 0, out: true });
  for (const [x, y, r] of low ? [[.735, 1.035, .030]] : [[.735, 1.032, .031], [.655, 1.022, .019], [.595, 1.016, .015]]) { const f = s.find('front', x, y, ['lamp'], [-2.5, -1.9]); if (f) for (const m of [-1, 1]) { const c = into(.018)(f.p); k.push(m * c[0], c[1], c[2], m * -.5, -Math.PI / 2); STEEL(k, .12, 0xc4c8cc).lathe([[r * 1.25, -.012], [r * 1.28, .008], [r * 1.05, .010], [r, .002]], low ? 8 : 22); on(k, Z.head, 0xe6edf5, .06).lathe([[r, .002], [r * .7, .012], [.0005, .017]], low ? 8 : 18); k.pop(); } }
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .555, -2.352, { b: .002 }); BLACK(k, .5).box(.49, .125, .03, 0, .555, -2.336, { b: .003 }); BLACK(k, .7).box(1.0, .02, .80, 0, .372, -1.68, { b: 0 });
  // --- tail
  on(k, Z.plain, 0xb30e1a, .10); s.put(k, 'tl', { to: sink(low ? 0 : -.006) }); if (!low) s.wall(k, 'tl', sink(-.006), { out: true, bevel: 0 }); on(k, Z.plain, 0x2a1214, .2); s.put(k, 'dark', { to: sink(-.002) }); on(k, Z.tail, 0xe0202a, .2); s.put(k, 'led', { to: sink(-.0066) }); on(k, Z.reverse, 0xd6d9db, .16); s.put(k, 'clear', { to: sink(-.004) });
  paint(k); s.put(k, 'well', { to: back(low ? 0 : -.014) }); if (!low) s.wall(k, 'well', back(-.014), { bevel }); silver(); s.put(k, 'apron', { to: back(low ? 0 : .012) }); if (!low) s.wall(k, 'apron', back(.012), { bevel }); on(k, Z.tail, 0xa81119, .18); s.put(k, 'reflector', { to: sink(-.002) });
  chrome(); sweep(k, [[0, 2.410], [.28, 2.404], [.46, 2.388], [.585, 2.360], [.625, 2.345]], low ? 6 : 12, t => { const e = Math.max(0, t - .72) / .28 * .010; return [[.05, 1.168 + e * .4], [.004, 1.172 + e * .4], [0, 1.178 + e * .4], [0, 1.204 - e], [.012, 1.213 - e], [.06, 1.216 - e]]; });
  on(k, Z.plain, 0xf1f0ea, .45).box(.33, .150, .008, 0, 1.035, 2.352, { b: .002, r: [.04, 0, 0] }); BLACK(k, .5).box(.345, .165, .03, 0, 1.035, 2.336, { b: .003, r: [.04, 0, 0] }); on(k, Z.tail, 0xb01217, .3).box(.30, .016, .02, 0, 1.752, 2.166, { b: .003 });
  BLACK(k, .5).lathe([[.028, 0], [.026, .02], [.001, .026]], low ? 8 : 16, 0, 1.318, 2.335).beam([0, 1.340, 2.352], [.20, 1.400, 2.316], .014, .012, { b: .003 }).beam([.03, 1.386, 2.322], [.36, 1.405, 2.292], .010, .012, { b: 0 });
  // --- roof: bright rails, fin
  for (const m of [-1, 1]) { silver(); k.tube([[m * .500, 1.785, -.10], [m * .502, 1.815, -.03], [m * .502, 1.827, .08], [m * .498, 1.827, .9], [m * .484, 1.818, 1.55], [m * .470, 1.804, 1.80], [m * .466, 1.772, 1.87]], .0115, low ? 5 : 8); if (!low) { BLACK(k, .6); for (const z of [.03, .85, 1.68]) k.box(.018, .03, .10, m * (z > 1 ? .478 : .500), 1.806, z, { b: .004 }); } }
  paint(k); k.push(0, 1.782, 1.80); for (const m of [-1, 1]) { const st = [[-.09, 0], [.05, 0], [.055, .058], [.03, .062], [-.03, .035]].map(([z, y]) => k.v(m * (y ? .003 : .030), y, z, m * .9, .4, 0, 0, 0)); for (let i = 1; i < 4; i++) if (m > 0) k.tri(st[0], st[i + 1], st[i]); else k.tri(st[0], st[i], st[i + 1]); } k.pop();
  // --- side steps, frame, axle, spare wheel under the boot
  BLACK(k, .8); for (const m of [-1, 1]) { k.box(.135, .055, 1.86, m * .845, .352, -.01, { b: .014 }).box(.30, .03, .05, m * .70, .36, -.62, { b: 0 }).box(.30, .03, .05, m * .70, .36, .60, { b: 0 }).box(.09, .12, 4.1, m * .42, .42, .10, { b: 0 }).box(.22, .22, .02, m * .79, .335, -.93, { b: 0 }).box(.22, .24, .02, m * .79, .35, 1.87, { b: 0 }); if (!low) { STEEL(k, .4, 0x8d9195).box(.006, .008, 1.72, m * .914, .366, -.01, { b: 0 }); on(k, Z.plain, 0x2a2c2f, .9).box(.09, .006, 1.70, m * .85, .381, -.01, { b: 0 }); BLACK(k, .8); } }
  k.cyl([-.68, R, RZ], [.68, R, RZ], .045, .045, low ? 6 : 12).lathe([[.001, -.12], [.10, -.08], [.13, 0], [.10, .08], [.001, .12]], low ? 8 : 16, 0, R, RZ).lathe([[.001, -.10], [.32, -.09], [.36, 0], [.32, .09]], low ? 10 : 22, 0, .37, 2.02); STEEL(k, .4, 0x7d8185).cyl([-.52, .38, .6], [-.52, .37, 2.32], .032, .032, low ? 6 : 12, false);
  BLACK(k, .95).box(1.60, .03, 1.86, 0, .415, 0, { b: 0 }).box(1.42, .03, 1.16, 0, .47, 1.66, { b: 0 }).box(1.10, .03, 1.2, 0, .55, -1.55, { b: 0 }); liners(k, ARCH.map(([z, y, r]) => [z, y, r] as [number, number, number]), .86, .55, .36);
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear']); cabin(k, s, (x, z) => q.find('top', z, x, ['top', 'band', 'frit', 'screen', 'dlo'])?.p[1] ?? 1.75); BLACK(k, .5).box(.18, .05, .10, 0, 1.640, -.54, { b: .012, r: [.45, 0, 0] });
  if (!low) for (const [i, [x, y, z]] of FORTUNER.wheels.entries()) if (i < 2) brake(k, x - Math.sign(x) * .02, y, z, .158, x > 0 ? 1 : -1, 1.9, 0x54575b); else STEEL(k, .35, 0x8d9195).cyl([x - Math.sign(x) * .03, y, z], [x - Math.sign(x) * .05, y, z], .152, .152, 26);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .865, .90, -.865], side = sign > 0 ? 'r' as const : 'l' as const; for (const o of [d, g]) o.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, ['door', 'cup'], { side }); GLOSS(d); s.put(d, 'frame', { side }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x1a1b1e, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.81, .16, u), y = lerp(.50, 1.24, v), o = q.find('side', z, y, ['door', 'side', 'gap', 'cup']); return [sign * ((o?.p[0] ?? .86) - .06), y, z]; }, { two: true }); else { s.put(d, ['door', 'cup'], { side, flip: true, to: inn(.065) }); s.wall(d, 'door', inn(.065), { side, bevel: 0, out: true }).put(d, 'frame', { side, flip: true, to: inn(.020) }).wall(d, 'doorglass', inn(.020), { side, bevel: 0 }); }
    BLACK(d, .6).box(.06, .05, .52, sign * .775, .95, -.24, { b: .014 }); on(d, Z.plain, 0x4a3022, .4).box(.02, .05, .40, sign * .790, 1.06, -.36, { b: .006 }); STEEL(d, .35, 0xa4a7ab).box(.012, .02, .10, sign * .785, 1.09, -.56, { b: .004 }); STEEL(d, .16, 0xc6cacd); handle(d, s, sign, -.090, .146, 1.105, .004, ['door', 'cup']);
    BLACK(d, .5).beam([sign * .775, 1.285, -.72], [sign * .88, 1.305, -.665], .06, .04, { b: .010 }); paint(d); mirror(d, sign, [-.005, .530, .015], 1.85, false, 1.115);
    for (const o of [d, g]) o.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, 1, .188); STEEL(st, .3, 0xb4b8bc).box(.05, .006, .06, 0, .004, .12, { b: .001 }); const w = K(); rim(w);
  // --- badges
  const B = K(), T: P2 = [2.1, 2.6]; if (low) drawn(B, CELLS.comb, GRILLE, (x, y) => front(x, y, ['grille', 'hook', 'nose', 'top']) + .001);
  flat(B, CELLS.front, -1, 0, .985, front(0, .985) - .004, .176, .124); badge(B, s, CELLS.emblem, 'front', 1, 0, 1.283, .118, .081, .004, ['tail', 'gap', 'top'], T); flat(B, CELLS.name, 1, 0, 1.191, 2.4105, .52, .0165);
  flat(B, CELLS.long, -1, 0, .555, -2.3575, .465, .106); flat(B, CELLS.short, 1, 0, 1.035, 2.3575, .325, .145, -.04); flat(B, CELLS.screen, 1, -.375, 1.130, -.6475, .30, .108, .16); flat(B, CELLS.touch, 1, 0, 1.105, -.6145, .235, .138, .12);
  return { body, glass, doors, decals: [{ kit: B, draw: fortunerLettering }], steer: { kit: st, at: [-.375, 1.045, -.455], axis: unit([0, .42, .91]) }, wheel: [w, w] };
}
