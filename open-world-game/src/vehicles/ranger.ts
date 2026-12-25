/** Ford Ranger Wildtrak, the double cab sold in Vietnam: skin from rangerbody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { mirror, steering, unit } from './carparts.ts';
import { alloy, badge, bench, chair, comb, console, dash, drawn, flat, handle, liners, lining, pol, scuttle, shell, strokes, sweep, tyre, wipers } from './everyday.ts';
import { BLACK, GLOSS, on, STEEL, Z } from './paint.ts';
import { CELLS, rangerLettering } from './rangerbadge.ts';
import { ARCH, carve, FOG, FZ, gaps, GRILLE, INTAKE, R, rangerSkin, RZ } from './rangerbody.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { brake } from './wheel.ts';

export const RANGER = { wheels: [[-.81, R, FZ], [.81, R, FZ], [-.81, R, RZ], [.81, R, RZ]] as V3[], radius: [R, R] as [number, number], seat: [-.40, .83, -.11] as V3 };
const ORANGE = 0xc4571b;

function cabin(k: Kit, s: Skin, roof: (x: number, z: number) => number) {
  const low = k.detail < .6, X = -.40;
  scuttle(k, [-1.12, 1.285], .66, roof);
  dash(k, [[-1.12, 1.285], [-.94, 1.290], [-.86, 1.280], [-.79, 1.255], [-.77, 1.20], [-.79, 1.12], [-.78, 1.02], [-.80, .92], [-.88, .80], [-.96, .60]], .74, .80, { x: X, w: .22, h: .04, at: 2.6 });
  k.push(0, 0, -.10); on(k, Z.plain, ORANGE, .7).tube([[.17, 1.165, -.676], [.40, 1.168, -.676], [.76, 1.160, -.690]], .0028, 4); STEEL(k, .4, 0x7b7f84).box(.52, .016, .02, .46, 1.075, -.676, { b: .003 });
  BLACK(k, .3).box(.235, .335, .03, 0, 1.095, -.655, { b: .008, r: [-.14, 0, 0] }); k.push(X, 1.20, -.665, 0, -.14); k.box(.34, .135, .02, 0, 0, -.006, { b: .005 }); k.pop();
  BLACK(k, .5).box(.05, .20, .03, -.155, 1.10, -.672, { b: .008 }).box(.05, .20, .03, .155, 1.10, -.672, { b: .008 }).box(.07, .16, .03, .72, 1.12, -.695, { b: .008 }).box(.07, .16, .03, -.72, 1.12, -.695, { b: .008 }); if (!low) { STEEL(k, .4, 0x5c6065); for (const x of [-.155, .155, .72, -.72]) for (let i = 0; i < 5; i++) k.box(.042, .003, .01, x, 1.045 + i * .028, Math.abs(x) > .5 ? -.678 : -.655, { b: 0 }); }
  console(k, [[-.72, .90, .14], [-.52, .86, .14], [-.32, .81, .13], [.02, .80, .125], [.10, .895, .125], [.38, .90, .125], [.45, .80, .12]], .52);
  STEEL(k, .3, 0x8f9297).cyl([0, .83, -.36], [0, .90, -.365], .011, .011, 8); BLACK(k, .35).box(.052, .075, .06, 0, .93, -.368, { b: .014 });
  k.pop(); shell(k, { roof, z: [-.42, .97], w: .50, floor: .505, fz: [-1.05, 1.06], fw: .80, mirror: [0, 1.585, -.535] });
  if (!low) STEEL(k, .4, 0x7d8084).box(.05, .08, .012, -.28, .66, -.95, { r: [-.5, 0, 0], b: .003 }).box(.09, .055, .012, -.42, .68, -.93, { r: [-.5, 0, 0], b: .003 });
  BLACK(k, .5).cyl([X, 1.07, -.57], [X, 1.12, -.80], .04, .058, 12);
  for (const x of [X, -X]) chair(k, [x, RANGER.seat[1], RANGER.seat[2] - .02], 0x1d1e21, ORANGE); bench(k, .84, .655, .70, 0x1d1e21, .98);
  lining(k, s, [.16, .97], [.60, 1.30], ['side', 'cup2', 'gap', 'hole', 'lip']); BLACK(k, .85); for (const m of [-1, 1]) k.beam([m * .80, .54, .13], [m * .765, 1.32, .13], .10, .06, { b: .005 }).beam([m * .745, 1.31, .115], [m * .610, 1.70, .125], .04, .08, { b: .005 });
  on(k, Z.plain, 0x1a1b1e, .95).sheet(4, 2, (u, v) => [lerp(-.76, .76, u), lerp(.50, 1.40, v), 1.055], { flip: true }); on(k, Z.tail, 0xb01217, .3).box(.17, .018, .02, 0, 1.79, 1.075, { b: .003 });
}
/** Six arms that fork toward the rim, all black, with an orange clip on every other one. */
function rim(k: Kit) {
  tyre(k, R, .255, .232, .070);
  alloy(k, { R: .238, x: .062, n: 6, plain: true, bolts: 6, hub: .040, dark: () => on(k, Z.plain, 0x1a1c1f, .42, .2), bright: () => on(k, Z.plain, 0x2c2f33, .36, .3), hole: [[.098, 21], [.092, 30], [.098, 39], [.150, 45.5], [.205, 46.5], [.214, 40], [.214, 20], [.205, 13.5], [.150, 14.5]], hole2: [[.142, 0], [.170, 6.4], [.210, 7.8], [.215, 0], [.210, -7.8], [.170, -6.4]], cut: [[[.112, -9], [.112, 9], [.150, 11.4], [.203, 11.2], [.204, 9.6], [.165, 8.4], [.133, 0], [.165, -8.4], [.204, -9.6], [.203, -11.2], [.150, -11.4]]] });
  k.push(.062, 0, 0, Math.PI / 2); for (const a of [30, 150, 270]) { const [x, y] = pol(.093, a); k.push(x, y, .019, 0, 0, a * Math.PI / 180); on(k, Z.plain, ORANGE, .35).box(.034, .030, .012, 0, 0, 0, { b: .003 }); k.pop(); } k.pop();
}
const WILD: P2[][] = [[[0, 1], [.24, 0], [.5, .74], [.76, 0], [1, 1]], [[.5, 0], [.5, 1]], [[.08, 1], [.08, 0], [.92, 0]], [[.08, 0], [.08, 1], [.7, 1], [.92, .78], [.92, .22], [.7, 0], [.08, 0]], [[0, 1], [1, 1]], [[.5, 1], [.5, 0]], [[.08, 0], [.08, 1], [.8, 1], [.94, .85], [.94, .55], [.8, .42], [.08, .42]], [[.55, .42], [.96, 0]], [[.02, 0], [.02, .8], [.22, 1], [.78, 1], [.98, .8], [.98, 0]], [[.02, .36], [.98, .36]], [[.08, 0], [.08, 1]], [[.95, 1], [.08, .46]], [[.4, .62], [.97, 0]]], WHICH = [0, 1, 2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7];

const skins = new Map<number, Skin>();
export function ranger(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 23), body = K(), glass = K(), k = body, low = detail < .6, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .10) / .6)));
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(rangerSkin(detail), low), low)); const q = s;
  const paint = (o: Kit) => on(o, Z.paint, 0xffffff, .42, .55), bevel = low ? 0 : .0025, back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], into = (d: number) => (p: V3): V3 => [p[0] - d * .45, p[1], p[2] + d * .85];
  const top = (x: number, z: number) => q.find('top', z, Math.abs(x))?.p[1] ?? 1.3, front = (x: number, y: number, of?: string[]) => q.find('front', Math.abs(x), y, of, [-3, -2])?.p[2] ?? -2.4;
  // --- painted skin, grey lips round the wheels
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'back', 'bed', 'gate', 'rail', 'fuel', 'cup2']); on(k, Z.plain, 0x202225, .68); s.put(k, 'lip', { to: sink(low ? 0 : -.007) }); if (!low) s.wall(k, 'lip', sink(-.007), { out: true, bevel: 0 }); s.wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.0012) }).wall(k, 'door', inn(.09), { bevel: 0 }); BLACK(k, .6); s.put(k, 'cowl', { to: sink(low ? 0 : .014) }); if (!low) s.wall(k, 'cowl', sink(.014), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'rearfrit']);
  paint(k); for (const m of [1, -1] as const) handle(k, s, m, .655, .915, 1.212, .006, ['side', 'cup2'], 1.35); wipers(k, top, [[[-.56, -1.17], [-.64, -1.12], [.02, -1.175]], [[.08, -1.235], [.06, -1.19], [.58, -1.115]]]);
  BLACK(k, .55); s.put(k, 'vent', { to: inn(low ? 0 : .012) }); if (!low) s.wall(k, 'vent', inn(.012), { bevel }); if (!low) for (const m of [-1, 1]) for (let i = 0; i < 5; i++) k.beam([m * .912, .985 + i * .032, -1.118 + i * -.002], [m * .910, .985 + i * .032, -1.055 + i * .004], .010, .006, { b: 0 });
  // --- nose: black shield with a honeycomb, a thick bar that grips the lamps, legs down both sides
  GLOSS(k); s.put(k, 'mask').put(k, 'leg', { to: back(low ? 0 : -.014) }); if (!low) s.wall(k, 'leg', back(-.014), { out: true, bevel: 0 }); BLACK(k, .9); s.put(k, ['grille', 'intake', 'slot'], { to: back(.075) }).wall(k, 'grille', back(.075), { bevel }).wall(k, 'intake', back(.075), { bevel }).wall(k, 'slot', back(.03), { bevel: 0 });
  if (!low) { on(k, Z.plain, 0x131416, .25); comb(k, GRILLE, (x, y) => front(x, y, ['grille', 'mask']) + .014, .165, .092, .017, .035); BLACK(k, .45); for (const y of [.590, .632]) sweep(k, [[0, -2.436], [.27, -2.428], [.42, -2.415], [.50, -2.400]], 4, () => [[.03, y - .007], [0, y - .007], [0, y + .007], [.03, y + .007]]); }
  GLOSS(k); sweep(k, [[0, -2.486], [.22, -2.482], [.42, -2.470], [.56, -2.440], [.66, -2.394], [.712, -2.360], [.732, -2.335], [.735, -2.29]], low ? 7 : 14, t => { const c = Math.max(0, t - .86) / .14 * .012; return [[.07, .946 + c], [.010, .948 + c], [0, .956 + c], [0, .977], [.012, .985], [.012, 1.009], [0, 1.017], [0, 1.040 - c], [.010, 1.048 - c], [.07, 1.050 - c]]; });
  k.push(0, .998, -2.488, 0, Math.PI / 2); k.sheet(low ? 10 : 24, 1, (u, v) => { const a = u * Math.PI * 2; return [Math.cos(a) * .117, lerp(0, -.0145, v), Math.sin(a) * .046]; }, { two: true }); k.pop();
  on(k, Z.plain, 0xd4601c, .3); sweep(k, [[.545, -2.446], [.60, -2.422], [.668, -2.388]], 3, () => [[.006, .991], [.002, .993], [.002, 1.001], [.006, 1.003]]);
  // lamps: a bright hook round two square lenses
  on(k, Z.plain, 0x33373c, .18, .4); s.put(k, 'lamp', { to: into(.034) }).wall(k, 'lamp', into(.034), { bevel }); on(k, Z.head, 0xf4f7ff, .12); s.put(k, 'drl', { to: into(.006) }); BLACK(k, .3); if (!low) s.wall(k, 'drl', into(.030), { bevel: 0, out: true });
  for (const y of [1.028, .925]) { const f = s.find('front', .772, y, ['lamp'], [-2.6, -2.1]); if (f) for (const m of [-1, 1]) { const c = into(.022)(f.p); k.push(m * c[0], c[1], c[2], m * -.42); STEEL(k, .15, 0xb9bec3).box(.076, .064, .03, 0, 0, 0, { b: .010 }); on(k, Z.head, 0xe6edf5, .06).box(.052, .042, .012, 0, 0, -.014, { b: .008 }); k.pop(); } }
  BLACK(k, .5); s.put(k, 'fog', { to: into(low ? 0 : .045) }); if (!low) s.wall(k, 'fog', into(.045), { bevel }); { const f = s.find('front', FOG[0], FOG[1], ['fog'], [-2.6, -2]); if (f) for (const m of [-1, 1]) { const c = into(.026)(f.p); k.push(m * c[0], c[1], c[2], m * -.42); BLACK(k, .3).box(.16, .060, .02, 0, 0, .008, { b: .006 }); on(k, Z.head, 0xe9eef2, .1).box(.075, .030, .012, 0, 0, -.006, { b: .005 }); k.pop(); } }
  BLACK(k, .7); sweep(k, [[0, -2.420], [.27, -2.412], [.45, -2.394], [.62, -2.334], [.745, -2.244], [.82, -2.165]], low ? 5 : 10, () => [[-.018, .462], [-.022, .450], [-.006, .415], [.05, .350], [.12, .335]].reverse() as P2[]); k.box(1.14, .02, .80, 0, .345, -1.86, { b: 0 });
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .757, -2.497, { b: .002 }); BLACK(k, .5).box(.49, .125, .04, 0, .757, -2.476, { b: .003 });
  // --- tail
  on(k, Z.plain, 0x86121a, .12); s.put(k, 'tl', { to: sink(low ? 0 : -.006) }); if (!low) s.wall(k, 'tl', sink(-.006), { out: true, bevel: 0 }); on(k, Z.tail, 0xd0141e, .16); s.put(k, 'glow', { to: sink(-.007) }); on(k, Z.reverse, 0xd6d9db, .16); s.put(k, 'clear', { to: sink(-.0065) });
  BLACK(k, .5); s.put(k, 'pull', { to: back(-.028) }).wall(k, 'pull', back(-.028), { bevel }); k.box(.20, .030, .02, 0, 1.338, 2.798, { b: .005 });
  on(k, Z.plain, 0x1b1d20, .62); sweep(k, [[.33, 2.846], [.56, 2.846], [.74, 2.832], [.835, 2.796], [.885, 2.728], [.905, 2.62], [.922, 2.42], [.934, 2.15]], low ? 9 : 18, t => { const d = t > .62 ? .575 : .565 + .03 * t, h = Math.min(.812, .800 + .02 * t); return [[.10, d], [.018, d + .004], [0, d + .03], [.006, d + .105], [0, d + .115], [0, h - .028], [.010, h - .006], [.12, h]]; });
  BLACK(k, .6).box(1.56, .24, .05, 0, .73, 2.725, { b: 0 }).box(1.74, .22, .03, 0, .73, 2.17, { b: 0 }).box(1.5, .13, .03, 0, .47, 1.25, { b: 0 }).box(.68, .19, .05, 0, .70, 2.782, { b: .008 }).box(.68, .03, .09, 0, .60, 2.80, { b: .008 }); on(k, Z.plain, 0xf1f0ea, .45).box(.33, .150, .008, 0, .712, 2.812, { b: .002 }); on(k, Z.plain, 0xa81119, .18); for (const m of [-1, 1]) k.box(.10, .028, .01, m * .60, .625, 2.846, { b: .003 });
  // --- bed: roll cover, rails, sail bar
  BLACK(k, .75).box(1.55, .02, 1.58, 0, 1.362, 1.905, { b: 0 }); if (!low) for (let i = 0; i < 15; i++) k.box(1.46, .008, .062, 0, 1.374, 1.335 + i * .092, { b: 0 });
  const sail = (v: number): [number, number, number] => { const y = lerp(1.384, 1.822, v); return [lerp(.800, .615, v), y, v < .16 ? lerp(1.455, 1.405, v / .16) : lerp(1.405, 1.262, (v - .16) / .84)]; };
  on(k, Z.plain, 0x15171a, .35); for (const m of [-1, 1]) {
    k.sheet(low ? 10 : 18, 6, (u, v) => { const [x, y, z1] = sail(v), a = u * Math.PI * 2, c = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .35, d = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .6; return [m * (x - .028 + .028 * d), y, lerp(1.112, z1, (c + 1) / 2)]; }, { flip: m < 0 });
    k.tube([[m * .782, 1.445, 1.36], [m * .782, 1.458, 1.45], [m * .780, 1.460, 2.0], [m * .776, 1.458, 2.44], [m * .772, 1.445, 2.54], [m * .768, 1.394, 2.65]], .017, low ? 5 : 9); for (const z of [1.92, 2.44]) k.box(.03, .07, .07, m * .780, 1.418, z, { b: .006 });
    // roof rails
    k.tube([[m * .570, 1.755, -.445], [m * .588, 1.808, -.33], [m * .594, 1.848, -.18], [m * .588, 1.868, .10], [m * .584, 1.871, .50], [m * .582, 1.862, .74], [m * .582, 1.800, .89]], .0135, low ? 5 : 8); if (!low) k.box(.02, .06, .06, m * .588, 1.828, .28, { b: .005 });
  }
  k.beam([-.60, 1.795, 1.185], [.60, 1.795, 1.185], .13, .055, { b: .014 }); BLACK(k, .4); if (!low) k.tube([[0, 1.858, .90], [0, 1.885, .93], [0, 2.02, 1.02]], .003, 4); k.lathe([[.026, 0], [.018, .012], [.006, .022], [.001, .023]], 10, 0, 1.856, .90);
  // --- side steps, frame, axle
  BLACK(k, .8); for (const m of [-1, 1]) { k.box(.135, .042, 1.96, m * .868, .392, -.03, { b: .012 }).box(.30, .03, .05, m * .72, .40, -.70, { b: 0 }).box(.30, .03, .05, m * .72, .40, .65, { b: 0 }).box(.10, .13, 4.55, m * .44, .47, .22, { b: 0 }).box(.24, .20, .02, m * .82, .36, -1.095, { b: 0 }).box(.24, .24, .02, m * .82, .42, 2.165, { b: 0 }); if (!low) { on(k, Z.plain, 0x2a2c2f, .9).box(.10, .006, 1.80, m * .872, .4145, -.03, { b: 0 }); BLACK(k, .8).box(.07, .035, 1.25, m * .58, .36, 1.62, { b: 0 }); } }
  k.cyl([-.72, R, RZ], [.72, R, RZ], .045, .045, low ? 6 : 12).lathe([[.001, -.12], [.10, -.08], [.13, 0], [.10, .08], [.001, .12]], low ? 8 : 16, 0, R, RZ); STEEL(k, .4, 0x7d8185).cyl([.36, .40, .6], [.36, .40, 2.56], .036, .036, low ? 6 : 12, false);
  BLACK(k, .95).box(1.62, .03, 2.12, 0, .455, -.02, { b: 0 }).box(1.56, .03, 1.62, 0, .83, 1.93, { b: 0 }).box(1.10, .03, 1.2, 0, .60, -1.75, { b: 0 }); liners(k, ARCH.map(([z, y, r]) => [z, y, r] as [number, number, number]), .90, .58, .40); k.sheet(2, 2, (u, v) => [lerp(-.86, .86, u), lerp(.46, 1.34, v), 1.12], { flip: true });
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear']); cabin(k, s, (x, z) => q.find('top', z, x, ['top', 'band', 'frit', 'screen', 'dlo'])?.p[1] ?? 1.8); BLACK(k, .5).box(.18, .05, .10, 0, 1.675, -.60, { b: .012, r: [.45, 0, 0] });
  if (!low) for (const [i, [x, y, z]] of RANGER.wheels.entries()) if (i < 2) brake(k, x - Math.sign(x) * .02, y, z, .160, x > 0 ? 1 : -1, 1.9, 0x54575b); else STEEL(k, .35, 0x8d9195).cyl([x - Math.sign(x) * .03, y, z], [x - Math.sign(x) * .05, y, z], .150, .150, 26);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .885, .95, -.955], side = sign > 0 ? 'r' as const : 'l' as const; for (const o of [d, g]) o.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, ['door', 'cup'], { side }); GLOSS(d); s.put(d, 'frame', { side }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x1a1b1e, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.90, .07, u), y = lerp(.57, 1.28, v), o = q.find('side', z, y, ['door', 'side', 'gap', 'cup']); return [sign * ((o?.p[0] ?? .88) - .06), y, z]; }, { two: true }); else { s.put(d, ['door', 'cup'], { side, flip: true, to: inn(.065) }); s.wall(d, 'door', inn(.065), { side, bevel: 0, out: true }).put(d, 'frame', { side, flip: true, to: inn(.020) }).wall(d, 'doorglass', inn(.020), { side, bevel: 0 }); }
    BLACK(d, .6).box(.06, .05, .52, sign * .80, .99, -.36, { b: .014 }); STEEL(d, .35, 0xa4a7ab).box(.012, .02, .10, sign * .818, 1.14, -.60, { b: .004 }); paint(d); handle(d, s, sign, -.235, .025, 1.178, .006, ['door', 'cup'], 1.35);
    if (!low) { on(d, Z.plain, 0x1b1d20, .4); const w = .028, l = WILD.map((p, i) => p.map(([x, y]): P2 => [(WHICH[i] * 1.36 + x) * w, y * .026])); strokes(d, l, .0052, (x, y) => { const f = q.find('side', sign > 0 ? -.46 - x : -.76 + x, .665 + y, ['door']); return f && [sign * (f.p[0] + .0012), f.p[1], f.p[2]]; }, [sign, 0, 0]); }
    BLACK(d, .5).beam([sign * .80, 1.325, -.80], [sign * .90, 1.345, -.775], .07, .045, { b: .010 }); GLOSS(d); mirror(d, sign, [-.002, .573, -.075], 2.0, true, 1.146);
    for (const o of [d, g]) o.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, 1, .186); STEEL(st, .35, 0x9a9da1).box(.03, .006, .07, 0, .004, .12, { b: .001 }); const w = K(); rim(w);
  // --- badges
  const B = K(); if (low) drawn(B, CELLS.comb, GRILLE, (x, y) => front(x, y, ['grille', 'mask']) + .001);
  const T: P2 = [2.6, 3], gate = ['gate', 'gap', 'pull', 'rail'];
  flat(B, CELLS.oval, -1, 0, .998, -2.5035, .235, .094); badge(B, s, CELLS.oval, 'front', 1, 0, 1.165, .250, .100, .003, gate, T); badge(B, s, CELLS.ranger, 'front', 1, 0, .942, 1.16, .066, .0015, gate, T); badge(B, s, CELLS.wild, 'front', 1, .50, 1.248, .30, .028, .002, gate, T);
  flat(B, CELLS.long, -1, 0, .757, -2.5025, .465, .106); flat(B, CELLS.short, 1, 0, .712, 2.818, .325, .145); flat(B, CELLS.screen, 1, -.40, 1.20, -.7575, .30, .11, .14); flat(B, CELLS.touch, 1, 0, 1.10, -.7365, .205, .268, .14);
  return { body, glass, doors, decals: [{ kit: B, draw: rangerLettering }], steer: { kit: st, at: [-.40, 1.085, -.535], axis: unit([0, .42, .91]) }, wheel: [w, w] };
}
