/** Patrol car: a big square off-roader in white with one broad blue band, a light bar on the roof and blue plates. */
import { Kit, type V3 } from '../../world/kit.ts';
import { lerp } from '../../vehicles/body.ts';
import { mirror, steering, unit } from '../../vehicles/carparts.ts';
import { alloy, bench, chair, console, dash, flat, handle, liners, lining, scuttle, shell, tyre, wipers } from '../../vehicles/everyday.ts';
import { BLACK, GLOSS, on, STEEL, Z } from '../../vehicles/paint.ts';
import { type P2, sink, type Skin } from '../../vehicles/skin.ts';
import type { Build, Built } from '../../vehicles/types.ts';
import { brake } from '../../vehicles/wheel.ts';
import { ART, drawCar } from './art.ts';
import { type Foil, flanks, lay } from './foil.ts';
import { type Bar, tray } from './gear.ts';
import { ARCH, carve, FZ, gaps, R, RZ, suvSkin } from './suvbody.ts';

export const CAR_BAR: Bar = { y: 1.852, z: .10, half: .62, mid: .15, h: .055, d: .125, vee: .13 };
/** Middle and half height of the band: dead straight along the doors and the tail, bending down to the headlamp and growing narrower only in front of them. */
const band = (z: number): [number, number] => { const t = Math.max(0, (-.90 - z) / 1.25); return [1.108 + z * .0125 - .072 * t * t, .094 - .030 * t * t]; };
const FOIL: Foil[] = [...flanks(.02, 4.36, [1, -1], ART.blue, { along: band }), ...flanks(.66, 2.74, [.80, -.78], ART.wide, { along: band, off: .0042 }), { view: 'top', h: [.30, -.30], v: [-1.50, -1.70], cell: ART.csgt, face: .6 }];
const SEAT: V3 = [-.40, .86, .02], BEIGE = 0xcdbfa4, SAND = 0xb7a78a;

function cabin(k: Kit, s: Skin, roof: (x: number, z: number) => number) {
  const low = k.detail < .6, X = SEAT[0]; scuttle(k, [-1.02, 1.225], .74, roof);
  dash(k, [[-1.02, 1.225], [-.86, 1.236], [-.70, 1.232], [-.62, 1.200], [-.60, 1.13], [-.615, 1.05], [-.605, .96], [-.63, .86], [-.71, .74], [-.81, .56]], .77, .83, { x: X, w: .24, h: .05, at: 2.6 }, 0x4a4238);
  on(k, Z.plain, 0x5a3a22, .35).box(.46, .06, .02, .50, 1.060, -.600, { b: .005 }); BLACK(k, .3).box(.262, .150, .03, 0, 1.115, -.582, { b: .008, r: [-.12, 0, 0] }); k.push(X, 1.135, -.605, 0, -.16); k.box(.34, .13, .02, 0, 0, -.006, { b: .005 }); k.pop();
  console(k, [[-.65, .86, .14], [-.48, .82, .14], [-.30, .78, .135], [.02, .77, .13], [.10, .87, .13], [.36, .875, .13], [.44, .78, .125]], .50, 0x8d8069); BLACK(k, .35).lathe([[.001, -.12], [.010, -.10], [.010, -.02], [.026, .01], [.018, .03], [.001, .034]], 12, 0, .905, -.345);
  shell(k, { roof, z: [-.28, 2.20], w: .58, floor: .485, fz: [-.98, 2.38], fw: .85, mirror: [0, 1.565, -.46], light: 0xd9cfba }); BLACK(k, .5).cyl([X, 1.05, -.45], [X, 1.09, -.66], .04, .058, 12);
  for (const x of [X, -X]) chair(k, [x, SEAT[1], SEAT[2]], BEIGE, SAND); bench(k, .87, .78, .72, BEIGE, .98); bench(k, .93, 1.62, .66, BEIGE, .82);
  lining(k, s, [.25, .86], [.60, 1.27], ['side', 'cup2', 'gap', 'hole', 'lip', 'dlo'], SAND); lining(k, s, [1.02, 2.30], [.97, 1.30], ['side', 'cup2', 'gap', 'hole', 'lip', 'dlo', 'tl', 'led'], SAND);
  on(k, Z.plain, SAND, .8); for (const m of [-1, 1]) { k.beam([m * .84, .50, .235], [m * .785, 1.26, .225], .10, .06, { b: .005 }).beam([m * .755, 1.27, .222], [m * .625, 1.69, .262], .04, .08, { b: .005 }).beam([m * .765, 1.30, 1.128], [m * .645, 1.70, 1.115], .03, .12, { b: .005 }).beam([m * .735, 1.30, 2.24], [m * .610, 1.66, 2.10], .03, .14, { b: .005 }); }
  on(k, Z.plain, 0x6f6452, .95).sheet(4, 2, (u, v) => [lerp(-.80, .80, u), lerp(.49, 1.28, v), 2.42 + v * .03], { flip: true });
}
/** Six pairs of slim silver spokes. */
function rim(k: Kit) {
  tyre(k, R, .280, .234, .070); const pair = (m: 1 | -1): P2[] => [[.062, m * 2], [.062, m * 14], [.140, m * 13.5], [.212, m * 14.5], [.213, m * 8.5], [.145, m * 5.5]];
  alloy(k, { R: .238, x: .068, n: 6, bolts: 5, hub: .042, dark: () => STEEL(k, .34, 0xa9adb0), bright: () => STEEL(k, .24, 0xcdd1d4), hole: [[.098, 22], [.090, 30], [.098, 38], [.150, 43], [.208, 43.5], [.215, 30], [.208, 16.5], [.150, 17]], hole2: [[.115, 0], [.165, 3.6], [.205, 6], [.212, 0], [.205, -6], [.165, -3.6]], cut: [pair(1), pair(-1)] });
}
/** Foil for the body and for each door, so that the letters swing open with it. */
export function dress(b: Built, foils: Foil[], draw: NonNullable<Built['decals']>[number]['draw'], detail: number, extra?: (k: Kit) => void): NonNullable<Built['decals']> {
  const kit = () => new Kit(() => 0, detail, 11), K = kit(); for (const f of foils) lay(K, b.body, f); extra?.(K); const out: NonNullable<Built['decals']> = [{ kit: K, draw }];
  b.doors?.forEach((d, i) => { const q = kit(), at = d.at as V3; q.push(-at[0], -at[1], -at[2]); for (const f of foils) lay(q, d.kit, f, at); q.pop(); if (q.ni) out.push({ kit: q, draw, door: i }); }); return out;
}

const skins = new Map<number, Skin>();
export function patrolCar(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 29), body = K(), glass = K(), k = body, low = detail < .6, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .10) / .6)));
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(suvSkin(detail), low), low)); const q = s;
  const paint = (o: Kit) => on(o, Z.paint, 0xffffff, .42, .25), bevel = low ? 0 : .0025, back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]], into = (d: number) => (p: V3): V3 => [p[0] - d * .5, p[1], p[2] + d * .8];
  const chrome = () => STEEL(k, .18, 0xb7b9ba), silver = () => STEEL(k, .40, 0xa3a7aa), top = (x: number, z: number) => q.find('top', z, Math.abs(x))?.p[1] ?? 1.25, front = (x: number, y: number, of?: string[]) => q.find('front', Math.abs(x), y, of, [-3, -1.9])?.p[2] ?? -2.32;
  const deep = (n: string, d: number, f = back) => { s.put(k, n, { to: f(low ? Math.min(d, .02) : d) }); if (!low || d > .03) s.wall(k, n, f(low ? Math.min(d, .02) : d), { bevel }); };
  // --- painted skin; the arches stand out in the same white
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail', 'cup2']); s.put(k, 'lip', { to: sink(low ? 0 : -.006) }); if (!low) s.wall(k, 'lip', sink(-.006), { out: true, bevel: 0 }); s.wall(k, 'hole', inn(low ? .03 : .05), { bevel: low ? 0 : .006 });
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.0012) }).wall(k, 'door', inn(.09), { bevel: 0 }); BLACK(k, .6); s.put(k, 'cowl', { to: sink(low ? 0 : .014) }); if (!low) s.wall(k, 'cowl', sink(.014), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'rearfrit']);
  paint(k); for (const m of [1, -1] as const) handle(k, s, m, .85, 1.075, 1.010, .003, ['side', 'cup2']); wipers(k, top, [[[-.56, -1.07], [-.66, -1.01], [.02, -1.055]], [[.12, -1.13], [.08, -1.08], [.62, -.985]]]);
  // --- nose: chrome frame with three broad bars, tall lamps, bumper with a bright strip
  chrome(); s.put(k, 'frame', { to: back(low ? 0 : -.014) }); if (!low) s.wall(k, 'frame', back(-.014), { out: true, bevel: .003 }); BLACK(k, .8); deep('grille', .06);
  for (let i = 0; i < 3; i++) { const y = .866 + i * .078, n = low ? 2 : 8; silver(); for (let j = 0; j < n; j++) { const a = -.462 + (j / n) * .924, b = a + .924 / n; k.beam([a, y, front(a, y) + .012], [b, y, front(b, y) + .012], .034, .030, { b: low ? 0 : .005 }); } } if (!low) { chrome(); k.push(0, .944, front(0, .944) - .004, 0, -Math.PI / 2); k.lathe([[.052, -.02], [.056, .004], [.050, .010], [.046, .004]], 32); GLOSS(k).lathe([[.046, .003], [.001, .006]], 24); k.pop(); }
  BLACK(k, .75); deep('lower', .035); if (!low) { on(k, Z.plain, 0x2a2c2f, .6); for (const y of [.52, .56, .60]) k.box(1.0, .010, .02, 0, y, -2.335, { b: 0 }); } silver(); s.put(k, 'trim', { to: back(low ? 0 : -.006) }); if (!low) s.wall(k, 'trim', back(-.006), { out: true, bevel: .002 });
  BLACK(k, .55); deep('fog', .045, into); { const f = s.find('front', .762, .578, ['fog'], [-2.6, -1.9]); if (f) for (const m of [-1, 1]) { const c = into(.012)(f.p); k.push(m * c[0], c[1], c[2], m * -.5, -Math.PI / 2); chrome(); k.lathe([[.046, -.02], [.050, .006], [.040, .009]], low ? 8 : 24); on(k, Z.head, 0xe6edf5, .08).lathe([[.040, .004], [.026, .012], [.0005, .015]], low ? 8 : 20); k.pop(); } }
  on(k, Z.plain, 0x9fa5aa, .16, .5); s.put(k, 'lamp', { to: into(.036) }).wall(k, 'lamp', into(.036), { bevel }); on(k, Z.head, 0xf4f7ff, .12); s.put(k, 'drl', { to: into(.006) }); on(k, Z.turn, 0xe07a22, .2); s.put(k, 'blink', { to: into(.012) }); if (!low) { BLACK(k, .3); s.wall(k, 'drl', into(.030), { bevel: 0, out: true }); }
  for (const [x, y, r] of [[.640, 1.012, .046], [.785, 1.016, .046]]) { const f = s.find('front', x, y, ['lamp'], [-2.6, -1.9]); if (f) for (const m of [-1, 1]) { const c = into(.020)(f.p); k.push(m * c[0], c[1], c[2], m * -.4, -Math.PI / 2); STEEL(k, .12, 0xc4c8cc).lathe([[r * 1.2, -.018], [r * 1.24, .008], [r * 1.05, .010], [r, .002]], low ? 8 : 24); on(k, Z.head, 0xe6edf5, .06).lathe([[r, .002], [r * .7, .016], [.0005, .022]], low ? 8 : 20); k.pop(); } }
  // clear cover over the lamp
  if (!low) { on(glass, Z.plain); }
  on(k, Z.plain, 0x1348a8, .45).box(.47, .110, .008, 0, .690, -2.402, { b: .002 }); BLACK(k, .5).box(.49, .125, .03, 0, .690, -2.386, { b: .003 }); BLACK(k, .7).box(1.1, .02, .80, 0, .392, -1.70, { b: 0 });
  // --- tail: tall red lamps, chrome strip over the plate, spoiler with the third brake lamp
  on(k, Z.plain, 0xb30e1a, .10); s.put(k, 'tl', { to: sink(low ? 0 : -.008) }); if (!low) s.wall(k, 'tl', sink(-.008), { out: true, bevel: 0 }); on(k, Z.tail, 0xc9161f, .16); s.put(k, 'led', { to: sink(-.0088) }); on(k, Z.reverse, 0xe4dcdc, .16); s.put(k, 'clear', { to: sink(-.0088) });
  paint(k); deep('well', .020, d => back(-d)); BLACK(k, .8); s.put(k, 'apron', { to: back(low ? 0 : -.012) }); if (!low) s.wall(k, 'apron', back(-.012), { bevel }); on(k, Z.tail, 0xa81119, .18); s.put(k, 'reflector', { to: sink(-.002) });
  chrome(); k.box(.70, .040, .022, 0, 1.095, 2.572, { b: low ? 0 : .008 }); on(k, Z.plain, 0x1348a8, .45).box(.33, .150, .008, 0, .985, 2.553, { b: .002 }); on(k, Z.tail, 0xb01217, .3).box(.30, .016, .02, 0, 1.752, 2.476, { b: .003 }); silver(); k.box(1.30, .012, .06, 0, .728, 2.580, { b: low ? 0 : .004 });
  BLACK(k, .6).box(.10, .09, .10, 0, .470, 2.58, { b: low ? 0 : .012 }).cyl([0, .47, 2.62], [0, .47, 2.68], .034, .034, low ? 6 : 14).beam([.10, 1.300, 2.556], [.44, 1.352, 2.536], .012, .012, { b: 0 }).lathe([[.028, 0], [.026, .02], [.001, .026]], low ? 8 : 16, .09, 1.285, 2.548);
  // --- roof: long silver rails, aerial
  for (const m of [-1, 1]) { silver(); k.tube([[m * .600, 1.790, -.10], [m * .604, 1.825, -.02], [m * .604, 1.842, .10], [m * .598, 1.846, 1.0], [m * .586, 1.838, 1.90], [m * .580, 1.820, 2.12], [m * .576, 1.778, 2.22]], .0165, low ? 5 : 9); for (const z of [.45, 1.25]) k.box(.022, .05, .11, m * .600, 1.815, z, { b: low ? 0 : .006 }); }
  if (!low) BLACK(k, .5).cyl([.40, 1.80, 2.15], [.40, 2.15, 2.30], .004, .0015, 5);
  // --- side steps, frame, axle
  for (const m of [-1, 1]) { silver(); k.box(.17, .050, 1.76, m * .905, .372, -.01, { b: low ? 0 : .016 }); BLACK(k, .85).box(.12, .006, 1.66, m * .910, .399, -.01, { b: 0 }).box(.30, .03, .05, m * .76, .37, -.62, { b: 0 }).box(.30, .03, .05, m * .76, .37, .60, { b: 0 }).box(.09, .12, 4.3, m * .45, .44, .10, { b: 0 }).box(.25, .24, .02, m * .84, .34, -.92, { b: 0 }).box(.25, .26, .02, m * .84, .36, 1.95, { b: 0 }); chrome(); k.beam([m * .950, .560, -.74], [m * .950, .572, .90], .020, .008, { b: 0 }); }
  BLACK(k, .8).cyl([-.74, R, RZ], [.74, R, RZ], .045, .045, low ? 6 : 12).lathe([[.001, -.12], [.10, -.08], [.13, 0], [.10, .08], [.001, .12]], low ? 8 : 16, 0, R, RZ).lathe([[.001, -.10], [.32, -.09], [.36, 0], [.32, .09]], low ? 10 : 22, 0, .40, 2.12); STEEL(k, .4, 0x7d8185).cyl([.60, .38, .6], [.60, .37, 2.50], .032, .032, low ? 6 : 12, false);
  BLACK(k, .95).box(1.72, .03, 1.90, 0, .425, 0, { b: 0 }).box(1.52, .03, 1.30, 0, .49, 1.76, { b: 0 }).box(1.20, .03, 1.2, 0, .55, -1.60, { b: 0 }); liners(k, ARCH.map(([z, y, r]) => [z, y, r] as [number, number, number]), .950, .60, .37);
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear']); cabin(k, s, (x, z) => q.find('top', z, x, ['top', 'band', 'frit', 'screen', 'dlo'])?.p[1] ?? 1.75);
  if (!low) for (const [i, [x, y, z]] of WHEELS.entries()) if (i < 2) brake(k, x - Math.sign(x) * .02, y, z, .165, x > 0 ? 1 : -1, 1.9, 0x54575b); else STEEL(k, .35, 0x8d9195).cyl([x - Math.sign(x) * .03, y, z], [x - Math.sign(x) * .05, y, z], .158, .158, 26);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .925, .90, -.872], side = sign > 0 ? 'r' as const : 'l' as const; for (const o of [d, g]) o.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, ['door', 'cup'], { side }); GLOSS(d); s.put(d, 'pane', { side }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, SAND, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.81, .16, u), y = lerp(.50, 1.24, v), o = q.find('side', z, y, ['door', 'side', 'gap', 'cup']); return [sign * ((o?.p[0] ?? .92) - .06), y, z]; }, { two: true }); else { s.put(d, ['door', 'cup'], { side, flip: true, to: inn(.065) }); s.wall(d, 'door', inn(.065), { side, bevel: 0, out: true }).put(d, 'pane', { side, flip: true, to: inn(.020) }).wall(d, 'doorglass', inn(.020), { side, bevel: 0 }); }
    on(d, Z.plain, BEIGE, .6).box(.06, .05, .52, sign * .835, .96, -.22, { b: .014 }); paint(d); handle(d, s, sign, -.070, .160, .990, .003, ['door', 'cup']);
    BLACK(d, .5).beam([sign * .845, 1.285, -.76], [sign * .95, 1.305, -.70], .06, .05, { b: .010 }); paint(d); mirror(d, sign, [.055, .530, -.015], 2.0, false, 1.10);
    for (const o of [d, g]) o.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, 1, .188); const w = K(); rim(w); tray(k, CAR_BAR, x => top(x, CAR_BAR.z));
  const plates = (B: Kit) => { flat(B, ART.long, -1, 0, .690, -2.4075, .465, .106); flat(B, ART.short, 1, 0, .985, 2.5585, .325, .145); flat(B, ART.dial, 1, SEAT[0], 1.135, -.5975, .30, .108, .16); }, all: Built = { body, glass, doors, steer: { kit: st, at: [SEAT[0], 1.055, -.405], axis: unit([0, .42, .91]) }, wheel: [w, w] };
  return { ...all, decals: dress(all, FOIL, drawCar, detail, plates) };
}
const WHEELS: V3[] = [[-.825, R, FZ], [.825, R, FZ], [-.825, R, RZ], [.825, R, RZ]];
export const CAR: Build = { make: patrolCar, wheels: WHEELS, radius: [R, R], ratio: 5.5, seat: { hip: [-.40, .89, .07], hands: [[-.24, 1.07, -.395], [-.56, 1.07, -.395]], feet: [[-.305, .55, -.75], [-.485, .55, -.73]], lean: -.22, door: [-1.6, 0, 0] } };
