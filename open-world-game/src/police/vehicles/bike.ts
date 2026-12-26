/** Patrol motorbike: a big upright machine of our own with a round lamp, a small screen, crash bars, white boxes and a lamp on a pole. Wheels, fork, controls and shocks are made with the same tools as the bikes of the shop. */
import { Kit, type V3 } from '../../world/kit.ts';
import { lerp } from '../../vehicles/body.ts';
import { stick } from '../../vehicles/everyday.ts';
import { BLACK, on, RUBBER, STEEL, Z } from '../../vehicles/paint.ts';
import { add, chain, curve, DARK, low, PAINT, pair, polar, rotor, side, sideStand, spoke, sprocket, tyre, unit } from '../../vehicles/parts.ts';
import { AMBER, caliper, controls, fork, headed, mirrors, shock } from '../../vehicles/scoot.ts';
import type { Build, Built, Seat } from '../../vehicles/types.ts';
import { ART, drawBike } from './art.ts';
import { type Foil, flanks, lay } from './foil.ts';
import { horn, pole } from './gear.ts';

const R = .300, FZ = -.725, RZ = .705, UP = unit([0, .90, .436]), HUB: V3 = [0, R, FZ], HEAD = add(add(HUB, UP, .66), [0, -.436, .90], .045);
/** Real chrome: dark where the ground is mirrored, bright where the sky is. */
const CHROME = (k: Kit) => STEEL(k, .21, 0x98948d);
const { bar, pod } = side((z: number, y: number, x = 0): V3 => [x, y, z]);
/** Foot and height of the pole behind the seat. */
export const POLE: { at: V3; h: number } = { at: [-.175, .895, 1.035], h: .56 };
const seat: Seat = { hip: [0, .885, .27], hands: [[.315, 1.075, -.185], [-.315, 1.075, -.185]], feet: [[.20, .345, .10], [-.20, .345, .10]], lean: .06, door: [-.75, 0, .15] };
const BOX = { x: .315, y: .675, z: .745, w: .20, h: .33, d: .47 };

function wheel(k: Kit, h: number, rear: boolean) {
  const f = .216, fine = !low(k), alloy = () => on(k, Z.plain, 0x8f959b, .34, .55), w = rear ? .032 : .024; tyre(k, R, f, h, alloy, .024); alloy(); k.push(0, 0, 0, 0, 0, -Math.PI / 2); k.lathe([[.001, -h * .8], [.032, -h * .8], [.038, -w], [.052, -w * .7], [.052, w * .7], [.038, w], [.032, h * .8], [.001, h * .8]], fine ? 24 : 12); k.pop(); alloy();
  for (let i = 0; i < 6; i++) { const at = (q: number) => polar(q, i * 60 + 12, 0); spoke(k, fine ? [at(.044), at(.12), at(f - .012)] : [at(.044), at(f - .012)], fine ? [.017, .011, .017] : [.016, .014], fine ? [w * .85, w * .6, w * .55] : [w * .8, w * .5]); }
  rotor(k, h, 1, rear ? .110 : .140); if (!rear) rotor(k, h, -1, .140); if (rear) sprocket(k, .090, 40);
}
/** Curved shell between two rounded-square rings, open at both ends. */
const shell = (k: Kit, s: number[][], n: number, p: number, two = false) => k.sheet(n, (s.length - 1) * (low(k) ? 1 : 3), (u, v) => { const a = u * Math.PI * 2 + Math.PI / 2, t = v * (s.length - 1), i = Math.min(s.length - 2, Math.floor(t)), g = t - i, e = g * g * (3 - 2 * g) * .5 + g * .5, q = s[i].map((w, j) => lerp(w, s[i + 1][j], e)), pw = (x: number) => Math.sign(x) * Math.abs(x) ** p; return [pw(Math.cos(a)) * q[2], q[1] + pw(Math.sin(a)) * q[3], q[0]]; }, { two });

function engine(k: Kit, fine: boolean) {
  const seg = fine ? 28 : 14, cast = () => on(k, Z.plain, 0x7f8387, .42, .55), cover = (s: 1 | -1, y: number, z: number, r: number, x0: number, x1: number) => { k.push(0, y, z, 0, 0, -s * Math.PI / 2); k.lathe([[r, x0], [r, x1 - .010], [r - .010, x1], [r * .62, x1 + .002], [r * .58, x1 - .006], [.001, x1 - .006]], seg); k.pop(); };
  cast(); bar(k, [[-.20, .34, 0, .085, .075], [-.08, .335, 0, .115, .105], [.10, .335, 0, .118, .11], [.27, .36, 0, .095, .085]], 14, .42); BLACK(k, .5); bar(k, [[-.14, .215, 0, .09, .025], [.12, .215, 0, .09, .025]], 12, .4);
  // two cylinders side by side, leaning a little forward, with their fins
  k.push(0, .43, -.075, 0, -.16); BLACK(k, .5).box(.27, .24, .15, 0, .10, 0, { b: .012 }); cast(); for (let i = 0; i < (fine ? 9 : 4); i++) k.box(.315, fine ? .006 : .014, .195, 0, .018 + i * (fine ? .023 : .052), 0, { b: 0 }); on(k, Z.plain, 0x8e9296, .35, .55).box(.29, .055, .17, 0, .245, 0, { b: .014 }); pair(k, () => { BLACK(k, .5); k.cyl([.146, .245, 0], [.152, .245, 0], .030, .030, 14); }); k.pop();
  STEEL(k, .28); for (const s of [1, -1] as const) cover(s, .325, .02, .095, .10, .168); cover(-1, .335, .185, .066, .08, .146); BLACK(k, .5); cover(1, .345, .195, .050, .08, .140); pair(k, () => bar(k, [[.09, .56, .075, .032, .032], [.20, .60, .075, .034, .036]], 12, .8));
  // pipes: down in front, along the side, a long bright silencer below each box
  pair(k, () => { STEEL(k, .16, 0xc3c7ca).tube(curve([[.075, .60, -.17], [.082, .565, -.265], [.100, .44, -.300], [.125, .285, -.250], [.150, .215, -.10], [.170, .215, .15], [.190, .262, .37]], k), .0215, 12); bar(k, [[.36, .258, .192, .026, .026], [.42, .275, .200, .043, .043], [.80, .345, .226, .046, .046], [.96, .374, .238, .036, .036]], 18, 1, 2); DARK(k); bar(k, [[.955, .374, .238, .024, .024], [.973, .377, .239, .024, .024]], 12, 1); });
}
function body(k: Kit, glass: Kit, fine: boolean) {
  // frame
  BLACK(k, .42).cyl(add(HEAD, UP, -.10), add(HEAD, UP, .035), .034, .034, 14); k.tube(curve([[0, .86, -.33], [0, .855, -.12], [0, .79, .14], [0, .755, .30]], k), .024, 10);
  pair(k, () => { k.tube(curve([[.025, .845, -.345], [.075, .62, -.315], [.105, .34, -.27], [.112, .215, -.17], [.112, .205, .10], [.108, .30, .29], [.106, .50, .345], [.108, .73, .39], [.112, .775, .62], [.112, .80, .90]], k), .0155, fine ? 9 : 6); k.tube([[.108, .47, .34], [.114, .72, .66]], .012, 8); });
  // tank, side covers, seat, tail
  PAINT(k); bar(k, [[-.315, .895, 0, .092, .050], [-.255, .912, 0, .138, .084], [-.13, .916, 0, .168, .102], [.02, .895, 0, .160, .092], [.125, .862, 0, .118, .062], [.150, .855, 0, .096, .045]], fine ? 30 : 16, .72, 4); CHROME(k).lathe([[.034, -.012], [.034, .006], [.028, .010], [.001, .011]], 22, 0, 1.018, -.12);
  PAINT(k); pair(k, () => pod(k, [[.150, .735], [.40, .755], [.42, .60], [.33, .515], [.205, .53], [.165, .62]], .085, .128, .014)); bar(k, [[.55, .765, 0, .115, .040], [.74, .795, 0, .110, .046], [.93, .815, 0, .085, .040], [1.00, .822, 0, .066, .026]], 16, .6, 2);
  on(k, Z.plain, 0x1b1c1e, .8); bar(k, [[.095, .845, 0, .085, .026], [.19, .812, 0, .142, .040], [.36, .806, 0, .160, .044], [.50, .826, 0, .150, .048], [.56, .850, 0, .145, .046], [.74, .862, 0, .138, .042], [.89, .872, 0, .110, .028]], fine ? 24 : 14, .55, 3); if (fine) { STEEL(k, .3); pair(k, () => k.tube(curve([[.155, .775, .20], [.168, .770, .40], [.158, .800, .62], [.142, .832, .84]], k), .0035, 5)); }
  // lamp in a white cowl with the screen on it
  const Y = .925; PAINT(k); shell(k, [[-.640, Y, .112, .112], [-.605, Y + .008, .136, .128], [-.540, Y + .022, .170, .146], [-.460, Y + .036, .196, .152], [-.420, Y + .042, .200, .146]], 34, .82); DARK(k); shell(k, [[-.625, Y, .104, .104], [-.54, Y + .022, .161, .137], [-.420, Y + .042, .192, .138]], 20, .82, true);
  CHROME(k); k.push(0, Y, -.632, 0, -Math.PI / 2); k.lathe([[.094, -.02], [.112, .000], [.110, .014], [.099, .020], [.092, .012]], fine ? 40 : 20); on(k, Z.plain, 0xc9ced3, .12, .4).lathe([[.093, .010], [.07, -.018], [.001, -.03]], 24); on(k, Z.head, 0xeef3f8, .06).lathe([[.092, .010], [.080, .021], [.050, .029], [.001, .033]], fine ? 32 : 16); k.pop();
  const screen = (u: number, v: number): V3 => { const s = u * 2 - 1; return [s * lerp(.196, .142, v * v), lerp(1.085, 1.395, v) - .035 * s * s * (1 - .3 * v), lerp(-.520, -.352, v) + .10 * s * s]; }; on(glass, Z.plain).sheet(14, 8, screen, { flip: true }); BLACK(k, .5); for (const v of [0, 1]) k.tube(Array.from({ length: 13 }, (_, i) => screen(i / 12, v)), .0042, 5); pair(k, () => k.tube(Array.from({ length: 7 }, (_, i) => screen(1, i / 6)), .0042, 5));
  if (fine) { STEEL(k, .3); pair(k, () => { for (const u of [.68, .92]) { const p = screen(u, .05); k.cyl(add(p, [0, 0, -.006]), add(p, [0, 0, .01]), .007, .007, 8); } }); }
  // clocks behind the screen
  for (const x of [-.062, .062]) { k.push(x, 1.055, -.415, 0, .95); CHROME(k).lathe([[.001, -.05], [.036, -.045], [.050, -.02], [.052, .004], [.048, .010], [.044, .004]], fine ? 22 : 12); on(k, Z.plain, 0x08090b, .3).lathe([[.045, .003], [.001, .003]], fine ? 18 : 12); k.pop(); }
  // signals, front and back
  pair(k, () => { BLACK(k, .5).cyl([.19, .87, -.47], [.262, .865, -.495], .009, .009, 8); k.push(.272, .865, -.505, 0, -Math.PI / 2); CHROME(k).lathe([[.001, -.05], [.026, -.04], [.036, 0], [.034, .006]], fine ? 16 : 9); AMBER(k).lathe([[.034, .004], [.026, .016], [.001, .022]], fine ? 16 : 9); k.pop(); BLACK(k, .5).cyl([.05, .775, .985], [.128, .765, 1.030], .008, .008, 8); k.push(.140, .764, 1.040, 0, Math.PI / 2); CHROME(k).lathe([[.001, -.045], [.022, -.036], [.031, 0], [.029, .005]], fine ? 14 : 8); AMBER(k).lathe([[.029, .003], [.022, .014], [.001, .018]], fine ? 14 : 8); k.pop(); });
  on(k, Z.plain, 0x2a1012, .3).box(.13, .062, .04, 0, .800, 1.012, { b: .012 }); on(k, Z.tail, 0xc3141d, .15).box(.118, .050, .02, 0, .800, 1.028, { b: .010 });
}
function outfit(k: Kit, fine: boolean) {
  // crash bars in front with the horn and a spot lamp, bars round the boxes
  const { x, y, z, w, h, d } = BOX; CHROME(k); pair(k, () => { k.tube(curve([[.040, .765, -.345], [.17, .775, -.375], [.300, .705, -.375], [.345, .585, -.345], [.325, .455, -.305], [.225, .345, -.255], [.108, .305, -.255]], k), .0135, fine ? 10 : 6); k.tube([[.09, .55, -.31], [.200, .56, -.355], [.342, .56, -.338]], .009, 8); k.tube(curve([[.11, .52, .38], [.30, .475, .47], [.430, .485, .52], [.442, .50, .745], [.430, .515, .97], [.28, .52, 1.00], [.10, .70, .98]], k), .0115, fine ? 9 : 6); RUBBER(k).tube([[.331, .635, -.360], [.345, .585, -.345], [.336, .52, -.325]], .019, fine ? 10 : 7); CHROME(k); });
  horn(k, -.235, .640, -.440, .072); BLACK(k, .5).beam([-.235, .64, -.37], [-.235, .74, -.38], .02, .012, { b: 0 }); k.push(.235, .650, -.430, 0, -Math.PI / 2); CHROME(k).lathe([[.001, -.07], [.040, -.055], [.056, -.01], [.057, .010], [.050, .014]], fine ? 22 : 12); on(k, Z.head, 0xe9eff5, .08).lathe([[.051, .010], [.035, .020], [.001, .024]], fine ? 20 : 10); k.pop(); BLACK(k, .5).beam([.235, .65, -.385], [.235, .74, -.38], .02, .012, { b: 0 });
  // boxes with lid, seam, latch and a red reflector
  for (const s of [-1, 1]) { PAINT(k).box(w, h, d, s * x, y, z, { b: fine ? .030 : .02 }).box(w + .012, .085, d + .012, s * x, y + h / 2 + .030, z, { b: fine ? .026 : .018 }); BLACK(k, .6).box(w + .004, .009, d + .004, s * x, y + h / 2 - .014, z, { b: 0 }); if (fine) { CHROME(k).box(.010, .046, .040, s * (x + w / 2 + .006), y + h / 2 - .010, z, { b: .003 }); BLACK(k, .5).box(.05, .05, .30, s * (x - w / 2 - .015), y + .05, z, { b: 0 }); } on(k, Z.plain, 0xb3121b, .2).box(.09, .040, .006, s * x, y - .06, z + d / 2 + .002, { b: 0 }); }
  // rack, pole, aerial
  CHROME(k); pair(k, () => k.tube(curve([[.105, .800, .66], [.135, .880, .74], [.145, .895, .86], [.145, .895, 1.05], [.10, .895, 1.105]], k), .009, 8)); k.tube([[-.10, .895, 1.105], [.10, .895, 1.105]], .009, 8); for (const q of [.90, .98]) k.cyl([-.145, .895, q], [.145, .895, q], .006, .006, 8); k.cyl([-.145, .895, 1.035], [-.185, .895, 1.035], .009, .009, 8); BLACK(k, .5).box(.20, .075, .15, 0, .942, .965, { b: .012 }); pole(k, POLE.at, POLE.h); BLACK(k, .4).cyl([.075, .98, 1.01], [.095, 1.62, 1.10], .003, .0016, 5).cyl([.075, .97, 1.01], [.076, 1.02, 1.016], .007, .005, 8);
}
function rear(k: Kit, fine: boolean) {
  BLACK(k, .45); const L = .105; pair(k, () => bar(k, [[.27, .335, L, .014, .030], [.50, .315, L, .014, .026], [.735, .300, L, .013, .022]], 12, .4)); k.box(.22, .06, .05, 0, .325, .33, { b: .010 }); k.cyl([-.12, R, RZ], [.12, R, RZ], .010, .010, 8); chain(k, [-.076, .335, .185], [-.076, R, RZ], .034, .092); BLACK(k, .5); pod(k, [[.30, .395], [.32, .420], [.70, .412], [.72, .392], [.42, .370]], -.068, -.088, .004);
  pair(k, () => shock(k, [.128, .345, .660], [.128, .735, .560], 8)); PAINT(k).sheet(10, fine ? 16 : 9, (u, v) => { const s = u * 2 - 1, p = polar(.345 - .030 * Math.abs(s) ** 3, lerp(-58, 88, v), s * .084); return [p[0], p[1] + R, p[2] + RZ]; }, { two: true, thick: .004 });
  // plate, pegs, pedals
  k.push(0, .600, 1.062, 0, -.16); BLACK(k, .5).box(.205, .155, .008, 0, 0, 0, { b: .002 }); k.pop(); BLACK(k, .5).beam([0, .77, .99], [0, .655, 1.045], .07, .012, { b: 0 });
  pair(k, () => { STEEL(k, .3); k.cyl([.11, .325, .10], [.165, .322, .10], .010, .010, 8); RUBBER(k).cyl([.165, .322, .10], [.262, .322, .10], .0145, .0145, 12); STEEL(k, .3); k.cyl([.11, .42, .44], [.150, .415, .46], .009, .009, 8); RUBBER(k).cyl([.150, .415, .46], [.235, .415, .46], .0135, .0135, 12); }); STEEL(k, .3).tube(curve([[.175, .315, .07], [.180, .275, .00], [.180, .270, -.07]], k), .0065, 7); k.tube(curve([[-.175, .315, .08], [-.182, .295, .00], [-.182, .305, -.06]], k), .006, 7);
}
function steering(k: Kit, fine: boolean) {
  fork(k, HUB, UP, HEAD, .098, .30, .735, false); PAINT(k).sheet(10, fine ? 18 : 10, (u, v) => { const s = u * 2 - 1, p = polar(.332 - .034 * Math.abs(s) ** 3, lerp(-48, 82, v), s * lerp(.068, .074, v)); return [p[0], p[1] + R, p[2] + FZ]; }, { two: true, thick: .004 }); CHROME(k); pair(k, () => { k.tube([[.074, .56, FZ + .10], [.094, .50, FZ + .092]], .006, 6); k.tube([[.074, .605, FZ - .02], [.086, .44, FZ + .03]], .005, 6); });
  for (const s of [1, -1] as const) caliper(k, FZ + .125, .375, s, () => on(k, Z.plain, 0x54585c, .4, .4), .066);
  const G: V3[] = [[.045, 1.045, -.350], [.150, 1.090, -.315], [.235, 1.085, -.235], [.365, 1.070, -.160]]; CHROME(k); k.tube([[-.05, 1.045, -.350], [.05, 1.045, -.350]], .0125, 10); controls(k, G, [[.225, 1.072, -.275], [.265, 1.066, -.305], [.33, 1.056, -.272], [.405, 1.045, -.205]], [.205, 1.088, -.255]); CHROME(k); pair(k, () => k.tube(curve(G.slice(0, 3), k), .0125, 10)); k.box(.15, .022, .055, 0, 1.030, -.352, { b: .006 });
  mirrors(k, [[.335, 1.268], [.352, 1.243], [.478, 1.250], [.506, 1.274], [.500, 1.330], [.478, 1.350], [.358, 1.340], [.336, 1.318]], -.235, [[.185, 1.095, -.265], [.215, 1.165, -.275], [.285, 1.245, -.262], [.36, 1.290, -.250]], .3, () => CHROME(k), () => CHROME(k));
}
const FOIL: Foil[] = [
  ...flanks(-.085, .245, [.965, .892], ART.csgt, { face: .3 }), ...flanks(-.09, .50, [.882, .848], ART.stripe, { face: -.2 }),
  ...flanks(BOX.z, .47, [.705, .655], ART.stripe, { face: .8, from: BOX.x + BOX.w / 2 - .002 }), ...flanks(BOX.z, .30, [.805, .718], ART.csgt, { face: .8, from: BOX.x + BOX.w / 2 - .002 }), ...flanks(BOX.z, .34, [.640, .612], ART.sub, { face: .8, from: BOX.x + BOX.w / 2 - .002 }),
  ...[-1, 1].flatMap((s): Foil[] => [{ view: 'back', h: [s * BOX.x - .1, s * BOX.x + .1], v: [.705, .655], cell: ART.stripe, face: .8, from: .97 }, { view: 'back', h: [s * BOX.x - .07, s * BOX.x + .07], v: [.80, .76], cell: ART.csgt, face: .8, from: .97 }]), ...flanks(.285, .20, [.665, .625], ART.stripe, { face: .8 }),
];
export function patrolBike(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(71), glass = K(72), fine = detail > .6, shade = (y: number) => lerp(.5, 1, Math.min(1, Math.max(0, (y - .08) / .42))); k.aoFn = (_, y) => shade(y); body(k, glass, fine); outfit(k, fine); engine(k, fine); rear(k, fine);
  const st = K(73); st.aoFn = (_, y) => shade(y + .9); headed(st, HEAD, UP, () => steering(st, fine)); const D = K(74); for (const f of FOIL) lay(D, k, f);
  { const c = Math.cos(-.16), s = Math.sin(-.16); stick(D, ART.short, 1, 1, (u, v) => { const y = (.5 - v) * .140, q = .0055; return { p: [(u - .5) * .190, .600 + y * c - q * s, 1.062 + y * s + q * c], n: [0, -s, c] }; }); }
  for (const [i, x] of [-.062, .062].entries()) { const m = (ART.dial[0] + ART.dial[2]) / 2, c = [i ? m : ART.dial[0], ART.dial[1], i ? ART.dial[2] : m, ART.dial[3]] as [number, number, number, number]; stick(D, c, 1, 1, (u, v) => ({ p: [x + (u - .5) * .080, 1.055 + (.5 - v) * .080 * Math.sin(.95) + .006, -.415 - (.5 - v) * .080 * Math.cos(.95) + .006], n: [0, .58, .81] })); }
  const w = [K(75), K(76)]; wheel(w[0], .052, false); wheel(w[1], .066, true);
  return { body: k, glass, stand: sideStand(K(77), [-.125, .20, .17], -.275, .13, [-.18, -.08, 1]), steer: { kit: st, at: HEAD, axis: UP }, wheel: w, decals: [{ kit: D, draw: drawBike }] };
}
export const BIKE: Build = { make: patrolBike, wheels: [HUB, [0, R, RZ]], radius: [R, R], ratio: 1, seat, pillion: { hip: [0, .935, .68], hands: [[.16, .86, .92], [-.16, .86, .92]], feet: [[.20, .435, .46], [-.20, .435, .46]] } };
