/** The lorry that fetches motorbikes left where they must not stand: white cab over the engine, a steel bed with drop sides and blue panels, twin wheels behind. */
import { Kit, type V3 } from '../../world/kit.ts';
import { lerp } from '../../vehicles/body.ts';
import { steering, unit } from '../../vehicles/carparts.ts';
import type { Cell } from '../../vehicles/carbadge.ts';
import { chair, dash, flat, liners, pad, scuttle, stick, sweep, tyre } from '../../vehicles/everyday.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from '../../vehicles/paint.ts';
import { type P2, sink, type Skin } from '../../vehicles/skin.ts';
import type { Build, Built, Seat } from '../../vehicles/types.ts';
import { ART, drawTruck } from './art.ts';
import { dress } from './car.ts';
import type { Foil } from './foil.ts';
import { barrier, type Bar, cone, sign, tray } from './gear.ts';
import { ARCH, BACK, cabSkin, carve, FZ, gaps, R, RZ } from './lorrybody.ts';

export const TRUCK_BAR: Bar = { y: 2.232, z: -1.47, half: .60, mid: .055, h: .060, d: .135, vee: .05 };
/** The bed: its floor, and where things lie in it. Up to four motorbikes stand in two staggered rows with their nose to the cab; cones, folded barriers and the folded sign fill the rest. */
export const BED = { floor: .960, half: .90, z: [-.55, 2.47] as [number, number], cones: [[-.66, 2.02], [.22, 2.14]] as [number, number][], bars: [-.475, -.395], sign: [-.868, .975, 2.05] as V3, load: [{ x: -.66, y: .960, z: .64, yaw: 0 }, { x: .22, y: .960, z: .64, yaw: 0 }, { x: -.22, y: .960, z: 1.46, yaw: 0 }, { x: .66, y: .960, z: 1.46, yaw: 0 }] };
const Z0 = -.62, Z1 = 2.56, X = .955, HINGE: V3 = [0, .985, 2.50], SEAT: V3 = [-.43, 1.17, -1.27], GREY = 0x55585c, NAVY = 0x0c3390, WHITE: V3[] = [[-.765, R, FZ], [.765, R, FZ], [-.715, R, RZ], [.715, R, RZ]];
const door = (h0: number, h1: number, cell: Cell, v: [number, number]): Foil[] => [{ view: 'right', h: [h1, h0], v, cell }, { view: 'left', h: [h0, h1], v, cell }];
// On either side one reads TRAFFIC, the shield, POLICE.
const FOIL: Foil[] = [{ view: 'front', h: [.57, .15], v: [1.300, 1.170], cell: ART.csgt }, ...(['right', 'left'] as const).flatMap((view): Foil[] => { const s = view === 'right' ? -1 : 1, c = -1.475, at = (a: number, b: number): [number, number] => [c + s * a, c + s * b]; return [{ view, h: at(-.420, -.105), v: [1.205, 1.135], cell: ART.traffic }, { view, h: at(-.082, .082), v: [1.262, 1.072], cell: ART.shield }, { view, h: at(.105, .395), v: [1.205, 1.135], cell: ART.police }]; })];

function cabin(k: Kit, s: Skin) {
  const low = k.detail < .6, x0 = SEAT[0], roof = (x: number, z: number) => s.find('front', Math.min(.7, x), 1.36, ['frit', 'nose', 'screen'], [-2.6, -1.7]) && z < -2 ? 1.36 : 2.1;
  dash(k, [[-2.36, 1.335], [-2.22, 1.345], [-2.05, 1.335], [-1.965, 1.300], [-1.950, 1.22], [-1.965, 1.12], [-1.98, .98], [-2.02, .84]], .70, .78, { x: x0, w: .22, h: .05, at: 2.6 }, 0x3a3d41); scuttle(k, [-2.33, 1.335], .70, roof);
  BLACK(k, .3).box(.24, .13, .02, 0, 1.215, -1.945, { b: .006 }); on(k, Z.plain, 0x2d3033, .8).box(1.56, .03, 1.24, 0, .815, -1.42, { b: 0 }).box(.42, .22, .9, 0, .93, -1.25, { b: low ? 0 : .03 }).cyl([x0, 1.05, -1.93], [x0, 1.30, -1.80], .035, .045, 10); BLACK(k, .5).cyl([.02, 1.02, -1.62], [.04, 1.30, -1.66], .009, .007, 6).lathe([[.001, -.02], [.022, -.012], [.024, .012], [.001, .026]], 10, .04, 1.31, -1.66);
  chair(k, SEAT, GREY, 0x777b80); on(k, Z.plain, GREY, .8); pad(k, .28, [[1.06, -1.60, .42, .01, 0], [1.11, -1.60, .44, .045, 0], [1.11, -1.45, .45, .06, .01], [1.09, -1.12, .45, .06, .01], [1.10, -1.06, .42, .012, 0]], low ? 10 : 18, low ? 6 : 9, .4); pad(k, .28, [[1.16, -1.10, .42, .012, 0], [1.22, -1.07, .44, .05, 0], [1.48, -1.00, .44, .055, 0], [1.72, -.93, .42, .045, 0], [1.76, -.92, .38, .01, 0]], low ? 10 : 18, low ? 6 : 9, .4); if (!low) for (const x of [.08, .50]) pad(k, x, [[1.78, -.93, .09, .008, 0], [1.80, -.93, .125, .035, 0], [1.88, -.915, .125, .040, 0], [1.93, -.905, .09, .008, 0]], 12, 7);
  on(k, Z.plain, 0xa7a9a8, .95); s.put(k, ['roof', 'back', 'side'], { flip: true, to: sink(.030) }); k.sheet(1, 1, (u, v) => [lerp(-.8, .8, u), lerp(.80, 1.44, v), BACK - .06], {}); BLACK(k, .4).box(.24, .07, .03, 0, 1.90, -1.98, { b: .010 });
}
/** Black steel wheel; behind there are two side by side and the disc lies deep inside. */
function wheel(k: Kit, twin: boolean) {
  const low = k.detail < .6, seg = low ? 14 : 36, rim = .216; for (const x of twin ? [.112, -.112] : [0]) { k.push(x, 0, 0); tyre(k, R, .196, rim, .06); k.pop(); }
  const dark = (r = .5) => on(k, Z.plain, 0x25282b, r, .3), o = twin ? .112 : 0; k.push(o, 0, 0, 0, 0, -Math.PI / 2); // the axle points up from here on
  const P: P2[] = twin ? [[rim - .006, .066], [rim - .020, .040], [rim - .026, -.060], [.150, -.085], [.105, -.080], [.092, -.060], [.062, -.055], [.058, .010], [.045, .020], [.001, .022]] : [[rim - .006, .066], [rim - .018, .030], [rim - .030, .004], [.158, .012], [.118, .050], [.098, .056], [.066, .056], [.062, .085], [.048, .096], [.001, .098]]; dark().lathe(P, seg);
  const y = twin ? -.080 : .056, r = twin ? .078 : .082; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), t = Math.sin(a); STEEL(k, .45, 0x7e8387).cyl([c * r, y - .004 + (twin ? .02 : 0), t * r], [c * r, y + .020 + (twin ? .02 : 0), t * r], .011, .010, low ? 5 : 6); if (!low) { const b = a + Math.PI / 6, q = .140; BLACK(k, .95).lathe([[.020, 0], [.001, .001]], 12, Math.cos(b) * q, twin ? -.0815 : .0335, Math.sin(b) * q); } }
  k.pop();
}
/** Lettering on an upright board facing out on the side `s`, between z0 and z1. */
const board = (B: Kit, c: Cell, s: 1 | -1, x: number, y0: number, y1: number, z0: number, z1: number) => stick(B, c, 1, 1, (u, v) => ({ p: [s * x, lerp(y1, y0, v), s > 0 ? lerp(z1, z0, u) : lerp(z0, z1, u)], n: [s, 0, 0] }));

function bed(k: Kit, gate: Kit, low: boolean) {
  const W = (q: Kit) => on(q, Z.plain, 0xeceee9, .5), b = low ? 0 : .008, F = BED.floor;
  on(k, Z.plain, 0x5b6064, .7, .2).box(1.80, .035, Z1 - Z0 - .08, 0, F - .0175, (Z0 + Z1) / 2, { b: 0 }); if (!low) for (let i = -7; i <= 7; i++) k.box(.020, .006, Z1 - Z0 - .16, i * .115, F + .003, (Z0 + Z1) / 2, { b: 0 });
  W(k); for (const s of [-1, 1] as const) {
    // drop side: rails round a blue board, seen from inside as plain steel
    k.box(.055, .165, Z1 - Z0 - .10, s * (X - .0275), .938, (Z0 + Z1) / 2, { b }).box(.055, .070, Z1 - Z0 - .20, s * (X - .0275), 1.405, (Z0 + Z1) / 2, { b }); for (const z of [Z0 + .175, Z1 - .175]) k.box(.050, .37, .11, s * (X - .0275), 1.20, z, { b: 0 }); on(k, Z.plain, NAVY, .38).box(.022, .36, Z1 - Z0 - .40, s * (X - .034), 1.195, (Z0 + Z1) / 2, { b: 0 }); W(k).box(.012, .36, Z1 - Z0 - .20, s * (X - .052), 1.195, (Z0 + Z1) / 2, { b: 0 }); if (!low) for (let i = 0; i < 5; i++) k.box(.018, .36, .035, s * (X - .062), 1.195, Z0 + .5 + i * .54, { b: 0 });
    // corner posts, the front ones as tall as the cab with a leaning brace
    k.box(.105, 1.29, .105, s * (X - .046), 1.385, Z0 + .055, { b }).beam([s * (X - .048), 2.005, Z0 + .09], [s * (X - .048), 1.445, Z0 + .35], .062, .062, { b: 0 }).box(.105, .90, .095, s * (X - .046), 1.170, Z1 - .048, { b }); STEEL(k, .45, 0x8c9094); for (const [y, z] of [[1.40, Z0 + .13], [1.40, Z1 - .11], [1.02, Z0 + .13], [1.02, Z1 - .11]]) k.box(.018, .055, .075, s * (X + .006), y, z, { b: 0 }); W(k);
  }
  // rack behind the cab
  for (const y of low ? [2.0, 1.45] : [2.0, 1.72, 1.45]) k.box(1.76, .060, .055, 0, y, Z0 + .055, { b }); for (let i = low ? -3 : -5; i <= (low ? 3 : 5); i++) k.box(.030, .56, .030, i * (low ? .24 : .15), 1.725, Z0 + .055, { b: 0 }); k.box(1.76, .49, .030, 0, 1.19, Z0 + .055, { b: 0 }).box(1.80, .13, .05, 0, .895, Z0 + .04, { b: 0 }).box(1.76, .15, .07, 0, .885, Z1 - .04, { b });
  // tailgate, hung at its lower edge
  W(gate).box(1.69, .055, .05, 0, 1.012, 2.505, { b }).box(1.69, .070, .05, 0, 1.405, 2.505, { b }); for (const x of [-.80, .80]) gate.box(.09, .37, .046, x, 1.20, 2.505, { b: 0 }); on(gate, Z.plain, NAVY, .38).box(1.55, .35, .020, 0, 1.205, 2.512, { b: 0 }); W(gate).box(1.60, .36, .012, 0, 1.205, 2.494, { b: 0 }); STEEL(gate, .45, 0x8c9094); for (const x of [-.6, 0, .6]) gate.box(.09, .05, .02, x, .995, 2.535, { b: 0 });
}
function chassis(k: Kit, low: boolean) {
  const b = low ? 0 : .006, dark = () => on(k, Z.plain, 0x1f2123, .8); dark(); for (const s of [-1, 1]) { k.box(.07, .17, 4.60, s * .37, .675, .22, { b: 0 }); for (const [z, l] of [[FZ, 1.0], [RZ, 1.2]]) { k.box(.07, .035, l, s * .46, .50, z, { b: 0 }).box(.07, .030, l * .6, s * .46, .468, z, { b: 0 }); } }
  for (const z of low ? [-.3, .55, 2.3] : [-.45, -.05, .35, .75, 1.95, 2.35]) k.box(1.78, .10, .06, 0, .865, z, { b: 0 }); k.cyl([-.62, R, RZ], [.62, R, RZ], .055, .055, low ? 6 : 12).cyl([-.62, R, FZ], [.62, R, FZ], .040, .040, low ? 6 : 10).lathe([[.001, -.15], [.13, -.10], [.16, 0], [.13, .10], [.001, .15]], low ? 8 : 16, 0, R, RZ).cyl([0, .52, -.55], [0, .42, 1.28], .045, .045, low ? 6 : 10).box(.46, .34, .90, 0, .60, -1.10, { b: 0 });
  // tank on the right, battery box on the left, exhaust
  STEEL(k, .45, 0x868b8f).box(.36, .32, .62, .66, .60, -.10, { b: low ? .02 : .05 }); BLACK(k, .7); for (const z of [-.28, .08]) k.box(.375, .335, .035, .66, .60, z, { b: low ? 0 : .02 }); k.box(.34, .28, .48, -.66, .60, -.16, { b: low ? 0 : .015 }); STEEL(k, .55, 0x6f7376).cyl([-.18, .47, .1], [-.18, .47, .72], .085, .085, low ? 8 : 16); 
  // side guards: two grey rails on struts, then the mud wings over the twin wheels
  for (const s of [-1, 1] as const) { on(k, Z.plain, 0xb4b8ba, .5); for (const y of [.46, .67]) k.box(.030, .075, 1.10, s * .895, y, .25, { b }); for (const z of [-.20, .30, .72]) k.box(.030, .42, .050, s * .872, .64, z, { b: 0 });
    BLACK(k, .7).sheet(low ? 8 : 18, 1, (u, v) => { const a = lerp(-.05, Math.PI + .05, u); return [s * lerp(.49, .94, v), RZ * 0 + R + Math.max(-.02, Math.sin(a)) * .435, RZ - Math.cos(a) * .47]; }, { two: true, thick: .008 }); RUBBER(k).box(.44, .32, .012, s * .715, .33, RZ + .49, { b: 0 }); if (low) continue; k.box(.24, .26, .012, s * .78, .34, FZ + .53, { b: 0 }); on(k, Z.turn, 0xe08a22, .3).box(.012, .030, .07, s * .958, .885, .30, { b: 0 }).box(.012, .030, .07, s * .958, .885, 1.9, { b: 0 }); }
  // tail: under-run bar, lamps, plate
  on(k, Z.plain, 0xb4b8ba, .5).box(1.66, .10, .05, 0, .47, 2.50, { b }); for (const s of [-1, 1]) { k.box(.05, .26, .05, s * .42, .58, 2.48, { b: 0 }); BLACK(k, .5).box(.36, .125, .05, s * .70, .715, 2.505, { b }); for (const [x, z, c] of [[.80, Z.turn, 0xe08a22], [.70, Z.tail, 0xc9161f], [.60, Z.reverse, 0xe4e4e2]] as const) on(k, z, c, .16).box(.088, .092, .016, s * x, .715, 2.534, { b: low ? 0 : .004 }); }
  BLACK(k, .5).box(.36, .175, .03, 0, .715, 2.505, { b }); on(k, Z.plain, 0x1348a8, .45).box(.34, .155, .008, 0, .715, 2.522, { b: 0 });
}

const skins = new Map<number, Skin>();
export function patrolTruck(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 31), k = K(), glass = K(), gate = K(), low = detail < .6, ao = (_: number, y: number) => lerp(.40, 1, Math.min(1, Math.max(0, (y - .25) / .6))); k.aoFn = ao;
  let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(cabSkin(detail), low), low)); const q = s, bevel = low ? 0 : .0025, back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], into = (d: number) => (p: V3): V3 => [p[0] - d * .55, p[1], p[2] + d * .8];
  const paint = (o: Kit) => on(o, Z.paint, 0xffffff, .44, .1), front = (x: number, y: number, of?: string[]) => q.find('front', Math.abs(x), y, of, [-3, -1.6])?.p[2] ?? -2.4, deep = (n: string, d: number, f = back) => { s.put(k, n, { to: f(low ? Math.min(d, .02) : d) }); if (!low || d > .03) s.wall(k, n, f(low ? Math.min(d, .02) : d), { bevel }); };
  // --- cab
  paint(k); s.put(k, ['nose', 'roof', 'side', 'back']); s.put(k, 'lip', { to: sink(low ? 0 : -.006) }); if (!low) s.wall(k, 'lip', sink(-.006), { out: true, bevel: 0 }); s.wall(k, 'hole', inn(.05), { bevel: low ? 0 : .006 }); BLACK(k, .85); s.put(k, 'gap', { to: sink(.0014) }).wall(k, 'door', inn(.08), { bevel: 0 }); GLOSS(k); s.put(k, 'frit'); if (!low) s.wall(k, 'frit', sink(.006), { bevel: .002 });
  on(k, Z.plain, 0x9a9ea2, .42, .35); s.put(k, 'mask', { to: sink(low ? 0 : -.004) }); if (!low) s.wall(k, 'mask', sink(-.004), { out: true, bevel: 0 }); BLACK(k, .8); deep('slot', .045); if (!low) for (let i = -4; i <= 4; i++) on(k, Z.plain, 0x7f8387, .5, .3).box(.012, .24, .016, i * .095, .855, front(i * .095, .855) + .022, { b: 0 });
  k.push(0, .925, front(0, .925) - .002, 0, -Math.PI / 2); STEEL(k, .2, 0xb0b2b3).lathe([[.064, -.03], [.068, .006], [.060, .012], [.054, .006]], low ? 14 : 36); BLACK(k, .3).lathe([[.054, .005], [.001, .010]], low ? 10 : 28); k.pop();
  on(k, Z.plain, 0xb9bec2, .14, .55); s.put(k, 'lamp', { to: into(.040) }).wall(k, 'lamp', into(.040), { bevel }); on(k, Z.turn, 0xe59a3a, .16); s.put(k, 'blink', { to: into(.004) }); if (!low) s.wall(k, 'blink', into(.040), { bevel: 0, out: true });
  for (const [x, y, r] of [[.580, .845, .082], [.725, .850, .058]]) { const f = s.find('front', x, y, ['lamp'], [-2.6, -1.9]); if (f) for (const m of [-1, 1]) { const c = into(.030)(f.p); k.push(m * c[0], c[1], c[2], m * -.28, -Math.PI / 2); STEEL(k, .12, 0xc4c8cc).lathe([[r * 1.08, -.03], [r * 1.10, .008], [r, .012], [r * .96, .002]], low ? 10 : 28); on(k, Z.head, 0xe9eef4, .05).lathe([[r * .97, .003], [r * .7, .018], [.0005, .026]], low ? 10 : 24); k.pop(); } }
  const plan: P2[] = [[0, -2.560], [.30, -2.556], [.55, -2.530], [.74, -2.470], [.86, -2.370], [.905, -2.24], [.905, -2.06], [.900, -1.955]], prof: P2[] = [[.09, .392], [.02, .398], [0, .425], [0, .640], [.012, .672], [.05, .690], [.14, .694]]; BLACK(k, .6); sweep(k, plan, low ? 8 : 22, () => prof); BLACK(k, .8).box(1.60, .02, .52, 0, .400, -2.20, { b: 0 }); if (!low) { on(k, Z.plain, 0x0b0c0d, .9).box(.70, .09, .02, 0, .565, -2.556, { b: 0 }); }
  const px = .43; for (const m of [-1, 1]) { k.push(m * .70, .545, -2.488, m * -.42, -Math.PI / 2); BLACK(k, .5).lathe([[.055, -.02], [.055, .010], [.044, .012]], low ? 8 : 20); on(k, Z.head, 0xe6edf5, .08).lathe([[.044, .010], [.001, .016]], low ? 8 : 18); k.pop(); } on(k, Z.plain, 0x1348a8, .45).box(.47, .110, .008, px, .545, -2.572, { b: 0, r: [0, -.10, 0] }); BLACK(k, .5).box(.49, .125, .03, px, .545, -2.558, { b: 0, r: [0, -.10, 0] });
  BLACK(k, .55); for (const [p, a, b2] of [[[-.52, 1.338], [-.60, 1.385], [-.10, 1.50]], [[.06, 1.332], [-.02, 1.385], [.50, 1.46]]] as [P2, P2, P2][]) { const at = ([x, y]: P2, o: number): V3 => [x, y, front(x, y, ['frit', 'screen', 'nose']) - o], mid: P2 = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2]; k.tube([at(p, .014), at([(p[0] + mid[0]) / 2, (p[1] + mid[1]) / 2], .030), at(mid, .018)], .007, 5).tube([0, .25, .5, .75, 1].map(t => at([lerp(a[0], b2[0], t), lerp(a[1], b2[1], t)], .010)), .0055, 4); }
  liners(k, [[FZ, ARCH[0][1], ARCH[0][2]]], .86, .52, .40); dark(k); k.box(1.50, .03, .50, 0, .63, -2.14, { b: 0 }).box(1.60, .20, .10, 0, .70, -.82, { b: 0 }); for (const m of [-1, 1]) k.box(.12, .04, .20, m * .80, .52, -1.955 - .06, { b: 0 });
  on(glass, Z.plain); s.put(glass, ['screen', 'rear']); cabin(k, s); tray(k, TRUCK_BAR, x => 2.186 - .06 * (x / .7) ** 2);
  chassis(k, low); gate.push(-HINGE[0], -HINGE[1], -HINGE[2]); bed(k, gate, low); gate.pop();
  const doors: NonNullable<Built['doors']> = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .845, 1.0, -2.02], side = sign > 0 ? 'r' as const : 'l' as const; for (const o of [d, g]) o.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }); BLACK(d, .5); s.put(d, 'cup', { side, to: inn(.018) }); if (!low) s.wall(d, 'cup', inn(.018), { side, bevel }); d.box(.018, .030, .105, sign * .866, 1.215, -.998, { b: low ? 0 : .006 }); GLOSS(d); s.put(d, 'dlo', { side, to: sink(.002) }); on(g, Z.plain); s.put(g, 'doorglass', { side, to: sink(.004) });
    on(d, Z.plain, 0x6d7074, .85); s.put(d, 'door', { side, flip: true, to: inn(.055) }); s.wall(d, 'door', inn(.055), { side, bevel: 0, out: true }); s.put(d, 'dlo', { side, flip: true, to: inn(.02) }); BLACK(d, .6).box(.05, .04, .42, sign * .775, 1.24, -1.34, { b: low ? 0 : .012 });
    // mirror on its arm, a small one under it
    BLACK(d, .5).box(.05, .16, .07, sign * .862, 1.235, -1.985, { b: low ? 0 : .02 }).tube([[sign * .865, 1.20, -1.99], [sign * .98, 1.24, -2.14], [sign * 1.075, 1.33, -2.20], [sign * 1.085, 1.46, -2.20], [sign * 1.085, 1.80, -2.19]], .0115, low ? 5 : 8); d.box(.205, .345, .085, sign * 1.095, 1.625, -2.205, { b: low ? .02 : .036 }).box(.17, .15, .07, sign * 1.080, 1.355, -2.205, { b: low ? .015 : .03 }); STEEL(d, .06, 0xa8b4bc).box(.170, .300, .004, sign * 1.095, 1.625, -2.161, { b: 0 }).box(.14, .12, .004, sign * 1.08, 1.355, -2.169, { b: 0 });
    for (const o of [d, g]) o.pop(); return { kit: d, glass: g, at, sign };
  }); doors.push({ kit: gate, glass: K(), at: HINGE, sign: 1, swing: { axis: [1, 0, 0], turn: Math.PI / 2 - .02, out: 0 } });
  const st = K(); steering(st, 1, .205); const w = K(), w2 = K(); wheel(w, false); wheel(w2, true); const zm = (Z0 + Z1) / 2, all: Built = { body: k, glass, doors, steer: { kit: st, at: [SEAT[0], 1.375, -1.765], axis: unit([0, .80, .60]) }, wheel: [w, w2] };
  const more = (B: Kit) => { for (const m of [1, -1] as const) { board(B, ART.wide, m, X - .0215, 1.115, 1.275, zm - 1.20, zm + 1.20); board(B, ART.number, m, X + .0015, .892, .985, zm - .36, zm + .36); if (!low) { board(B, ART.rust, m, X + .0012, .862, .945, Z0 + .10, Z1 - .10); board(B, ART.rust, m, X + .0012, 1.375, 1.415, Z0 + .3, Z1 - .2); } } flat(B, ART.short, 1, 0, .715, 2.5275, .33, .148); flat(B, ART.dial, 1, SEAT[0], 1.265, -1.925, .26, .09, .2);
    stick(B, ART.long, 1, 1, (u, v) => ({ p: [px + (.5 - u) * .465 * .995, .545 + (.5 - v) * .106, -2.5775 + (.5 - u) * .465 * .0998], n: [.1, 0, -1] })); };
  const decals = dress(all, FOIL, drawTruck, detail, more), t = new Kit(() => 0, detail, 11); t.push(-HINGE[0], -HINGE[1], -HINGE[2]); flat(t, ART.wide, 1, 0, 1.205, 2.5235, 1.36, .12); t.pop(); decals.push({ kit: t, draw: drawTruck, door: 2 }); return { ...all, decals };
}
const dark = (k: Kit) => on(k, Z.plain, 0x1f2123, .85);
const driver: Seat = { hip: [SEAT[0], SEAT[1] + .02, SEAT[2]], hands: [[-.25, 1.40, -1.71], [-.61, 1.40, -1.71]], feet: [[-.33, .86, -1.86], [-.52, .86, -1.84]], lean: -.10, door: [-1.7, 0, -1.4] };
export const TRUCK: Build = { make: patrolTruck, wheels: WHITE, radius: [R, R], ratio: 5.5, seat: driver };
/** The driver, and two beside them on the bench. */
export const TRUCK_SEATS: Seat[] = [driver, ...[.50, .10].map((x): Seat => ({ hip: [x, 1.18, -1.27], hands: [[x + .12, 1.27, -1.56], [x - .12, 1.27, -1.56]], feet: [[x + .09, .86, -1.80], [x - .09, .86, -1.80]], lean: -.10, door: [1.7, 0, -1.4] }))];

/** What lies in the bed, one piece after the other, and where in the index each one ends. The face of the sign is a kit of its own. */
export function cargo(detail: number) {
  const k = new Kit(() => 0, detail, 17), face = new Kit(() => 0, detail, 18), ends: number[] = [];
  for (let i = 0; i < 6; i++) { const [x, z] = BED.cones[i % 2]; k.push(x, BED.floor + .006 + Math.floor(i / 2) * .10, z, i * .2); cone(k); k.pop(); ends.push(k.ni); }
  for (const z of BED.bars) { k.push(0, BED.floor + .006, z); barrier(k, true); k.pop(); ends.push(k.ni); }
  for (const q of [k, face]) q.push(...BED.sign, -Math.PI / 2); sign(k, face, true); ends.push(k.ni); for (const q of [k, face]) q.pop(); return { k, face, ends };
}
