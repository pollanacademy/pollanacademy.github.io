/** Yamaha Exciter 155: sporting underbone with an arrow nose over the wheel, the engine in full view, a stepped seat and an open chain. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, cross, curve, DARK, draw, lay, line, lip, low, MATT, PAINT, pair, panel, polar, poly, pw, rotor, SATIN, seen, side, sideStand, spoke, sub, tyre, unit, word } from './parts.ts';
import type { Built, Seat } from './types.ts';

const RF = 0.288, RR = 0.3, FZ = -0.645, RZ = 0.645, RAKE = (25.83 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, 0.9, -0.296];
const seat: Seat = { hip: [0, 0.862, 0.24], hands: [[0.255, 1.035, -0.205], [-0.255, 1.035, -0.205]], feet: [[0.175, 0.292, 0.12], [-0.175, 0.292, 0.12]], lean: 0.2, door: [-0.6, 0, 0.1] };
export const EXCITER = { wheels: [[0, RF, FZ], [0, RR, RZ]] as V3[], radius: [RF, RR] as [number, number], seat, ratio: 1 };

/** Every point is given as [distance back from the middle, height, half width], in metres. */
const S = (z: number, y: number, x = 0): V3 => [x, y, z], { net, bar, pod } = side(S);
const TRIM = (k: Kit) => on(k, Z.accent, 0xffffff, .32, .25), CAST = (k: Kit) => on(k, Z.plain, 0x43464a, .5, .5), GOLD = (k: Kit) => on(k, Z.plain, 0x9a733a, .35, .5);

// --- body panels ---------------------------------------------------------------------------------------------------------------------
/** Arrow nose: middle, ridge beside the vent, shoulder, lower edge over the lamps. Tip to rear. */
const NOSE = net([
  [[-.714, .704, 0], [-.703, .748, 0], [-.66, .806, 0], [-.61, .842, 0], [-.57, .862, 0], [-.545, .872, 0]],
  [[-.712, .704, .014], [-.7, .75, .03], [-.655, .812, .042], [-.6, .852, .052], [-.545, .884, .06], [-.49, .91, .068]],
  [[-.711, .705, .022], [-.697, .751, .046], [-.648, .812, .07], [-.58, .86, .09], [-.5, .898, .1], [-.43, .925, .1]],
  [[-.71, .706, .026], [-.694, .748, .056], [-.645, .796, .1], [-.57, .842, .145], [-.47, .885, .175], [-.37, .897, .17]],
  [[-.708, .707, .028], [-.692, .742, .062], [-.65, .772, .105], [-.585, .8, .158], [-.47, .835, .2], [-.342, .872, .2]],
], { middle: true, flip: true, fold: [2], rs: 3, cs: 4 });
const VENT = net([
  [[-.547, .871, 0], [-.5, .902, 0], [-.44, .922, 0]], [[-.49, .909, .068], [-.46, .918, .075], [-.43, .925, .06]], [[-.431, .924, .1], [-.425, .925, .098], [-.415, .926, .09]],
], { middle: true, flip: true, rs: 3, cs: 3 });
/** Black band between the nose and the fairing; the lamps sit in its front end. */
const BAND = net([
  [[-.708, .706, .027], [-.692, .742, .062], [-.65, .772, .105], [-.585, .8, .158], [-.47, .835, .2], [-.342, .872, .2], [-.29, .872, .17]],
  [[-.704, .702, .035], [-.688, .728, .07], [-.645, .752, .115], [-.58, .778, .166], [-.465, .81, .205], [-.35, .835, .206], [-.282, .83, .178]],
  [[-.698, .697, .042], [-.68, .706, .078], [-.632, .718, .122], [-.555, .744, .172], [-.45, .776, .203], [-.384, .79, .206], [-.262, .765, .175]],
], { flip: true, rs: 3, cs: 3 });
/** Side fairing: rear edge first (over the duct, down to the wing), then forward to the edge beside the wheel. */
const FAIR = net([
  [[-.662, .697, .08], [-.56, .739, .165], [-.425, .782, .2], [-.352, .706, .203], [-.28, .622, .198], [-.115, .533, .18], [-.122, .42, .168], [-.2, .31, .148], [-.3, .19, .122]],
  [[-.665, .695, .078], [-.575, .71, .166], [-.452, .722, .205], [-.38, .65, .206], [-.307, .575, .2], [-.185, .5, .189], [-.19, .4, .174], [-.245, .295, .15], [-.313, .187, .121]],
  [[-.669, .692, .075], [-.59, .672, .155], [-.488, .65, .19], [-.41, .59, .194], [-.335, .525, .192], [-.26, .462, .186], [-.262, .375, .172], [-.292, .276, .148], [-.327, .183, .12]],
  [[-.672, .69, .07], [-.6, .648, .135], [-.51, .594, .17], [-.43, .54, .177], [-.355, .48, .176], [-.322, .43, .172], [-.325, .35, .16], [-.334, .26, .14], [-.34, .18, .118]],
], { flip: true, corner: [[2, 0], [3, 0], [5, 0]], rs: 3, cs: 4 });
const BROW = net([
  [[-.425, .782, .2], [-.384, .787, .2], [-.32, .765, .185], [-.262, .742, .16], [-.2, .713, .125]],
  [[-.4, .75, .206], [-.37, .755, .207], [-.315, .74, .197], [-.26, .727, .17], [-.2, .712, .127]],
  [[-.354, .708, .203], [-.345, .713, .203], [-.301, .717, .195], [-.255, .716, .17], [-.201, .7115, .127]],
], { flip: true, rs: 3, cs: 3 });
/** Black top of the frame from the steering head to the seat. */
const SPINE = net([
  [[-.29, .875, 0], [-.255, .8, 0], [-.237, .768, 0], [-.19, .742, 0], [-.09, .7, 0], [-.01, .677, 0], [.03, .675, 0], [.06, .705, 0]],
  [[-.292, .872, .07], [-.257, .797, .06], [-.239, .765, .056], [-.191, .739, .052], [-.09, .697, .048], [-.01, .673, .045], [.03, .671, .046], [.06, .701, .048]],
  [[-.29, .872, .17], [-.268, .8, .165], [-.25, .752, .145], [-.2, .714, .118], [-.1, .678, .098], [-.008, .658, .088], [.05, .656, .088], [.09, .676, .086]],
  [[-.282, .83, .178], [-.262, .765, .175], [-.24, .73, .15], [-.2, .7, .126], [-.1, .672, .111], [0, .652, .099], [.08, .654, .098], [.13, .668, .1]],
], { middle: true, flip: true, rs: 3, cs: 3 });
/** Long side panel from the fairing up to the tail lamp. */
const PANEL = net([
  [[-.2, .7, .127], [-.1, .677, .112], [0, .658, .1], [.08, .664, .1], [.2, .684, .118], [.315, .707, .134], [.425, .72, .142], [.505, .77, .14], [.6, .817, .128], [.74, .85, .1], [.845, .858, .055]],
  [[-.19, .66, .15], [-.09, .636, .13], [.01, .626, .118], [.09, .634, .12], [.215, .653, .135], [.335, .678, .149], [.45, .7, .157], [.54, .735, .157], [.635, .777, .143], [.755, .822, .11], [.846, .855, .058]],
  [[-.155, .6, .162], [-.07, .575, .142], [.03, .585, .13], [.11, .6, .13], [.24, .624, .143], [.365, .652, .154], [.48, .682, .16], [.57, .71, .158], [.66, .753, .143], [.76, .803, .112], [.847, .852, .06]],
  [[-.108, .53, .165], [-.05, .507, .145], [.06, .551, .128], [.13, .569, .13], [.26, .6, .14], [.39, .637, .148], [.52, .677, .15], [.62, .73, .145], [.7, .762, .132], [.77, .79, .108], [.847, .85, .06]],
], { flip: true, rs: 3, cs: 3 });
const DROP = net([
  [[-.11, .535, .164], [-.12, .47, .16], [-.128, .4, .152], [-.165, .345, .14]], [[-.08, .52, .155], [-.098, .46, .152], [-.114, .4, .146], [-.15, .345, .134]], [[-.05, .505, .145], [-.078, .455, .144], [-.103, .4, .14], [-.14, .345, .128]],
], { rs: 2, cs: 3 });
/** Insert of the duct: a raised blade with a crease. */
const DUCT = net([
  [[-.325, .684, .17], [-.248, .69, .168], [-.17, .668, .162], [-.08, .637, .152], [0, .618, .14], [.079, .61, .129]],
  [[-.31, .675, .176], [-.235, .668, .178], [-.155, .637, .177], [-.07, .606, .168], [0, .596, .156], [.072, .602, .135]],
  [[-.3, .655, .184], [-.22, .63, .187], [-.14, .59, .185], [-.06, .572, .173], [0, .578, .159], [.065, .594, .136]],
  [[-.305, .628, .184], [-.25, .588, .186], [-.16, .533, .176], [-.075, .528, .155], [0, .558, .14], [.05, .576, .13]],
], { flip: true, fold: [2], rs: 3, cs: 3 });
/** Black frame cover under the side panel. */
const ARCH = net([
  [[-.106, .4, .14], [-.051, .505, .144], [.06, .55, .127], [.2, .585, .135], [.324, .618, .143], [.46, .655, .148], [.62, .728, .142], [.765, .788, .108], [.845, .85, .058]],
  [[-.1, .392, .135], [-.045, .49, .14], [.065, .5, .137], [.2, .53, .142], [.325, .575, .143], [.45, .63, .141], [.62, .712, .128], [.76, .772, .098], [.843, .843, .052]],
  [[-.09, .388, .112], [-.035, .47, .118], [.08, .41, .122], [.2, .447, .126], [.32, .502, .128], [.42, .592, .126], [.61, .7, .11], [.755, .762, .08], [.84, .836, .042]],
], { flip: true, rs: 3, cs: 3 });
const SEAT = net([
  [[.038, .728, 0], [.044, .75, 0], [.071, .776, 0], [.11, .793, 0], [.18, .793, 0], [.25, .792, 0], [.32, .8, 0], [.388, .82, 0], [.441, .845, 0], [.5, .858, 0], [.6, .863, 0], [.672, .864, 0]],
  [[.04, .727, .03], [.046, .749, .032], [.073, .774, .045], [.111, .79, .055], [.18, .79, .066], [.25, .789, .074], [.32, .797, .078], [.389, .817, .077], [.443, .842, .072], [.501, .855, .066], [.6, .86, .058], [.67, .861, .048]],
  [[.045, .725, .05], [.054, .741, .058], [.08, .759, .078], [.118, .77, .094], [.183, .769, .112], [.252, .768, .127], [.323, .776, .134], [.394, .797, .132], [.45, .822, .124], [.506, .836, .114], [.602, .843, .1], [.665, .848, .083]],
  [[.052, .722, .054], [.066, .722, .064], [.094, .72, .083], [.13, .711, .099], [.19, .7, .116], [.258, .702, .131], [.33, .713, .138], [.405, .73, .138], [.462, .762, .134], [.52, .802, .124], [.605, .826, .108], [.66, .842, .088]],
], { middle: true, flip: true, rs: 3, cs: 4 });
const TAILTOP = net([
  [[.6, .84, 0], [.7, .858, 0], [.79, .864, 0], [.855, .862, 0]], [[.6, .838, .06], [.7, .856, .05], [.79, .863, .038], [.853, .861, .022]], [[.6, .817, .128], [.7, .842, .109], [.79, .856, .08], [.845, .858, .055]],
], { middle: true, flip: true, rs: 3, cs: 4 });
/** Tail lamp, standing on its point, and the black surround beside it. */
const RED = net([
  [[.858, .858, 0], [.838, .832, 0], [.808, .802, 0], [.782, .782, 0]], [[.856, .857, .01], [.834, .83, .032], [.804, .801, .034], [.781, .782, .018]], [[.853, .857, .02], [.828, .828, .043], [.798, .799, .044], [.779, .782, .026]],
], { middle: true, flip: true, rs: 4, cs: 4 });
const BACK = net([
  [[.852, .86, .02], [.825, .829, .044], [.795, .799, .045], [.774, .778, .026], [.745, .762, 0]], [[.848, .857, .042], [.812, .826, .072], [.782, .796, .078], [.755, .77, .06], [.735, .758, .03]], [[.845, .853, .06], [.8, .815, .092], [.765, .786, .106], [.72, .76, .115], [.69, .74, .11]],
], { flip: true, rs: 3, cs: 4 });

// --- what turns with the bar
const VISOR = net([
  [[-.476, .989, 0], [-.435, 1.02, 0], [-.385, 1.056, 0], [-.325, 1.091, 0], [-.278, 1.111, 0]],
  [[-.467, .993, .045], [-.43, 1.02, .055], [-.382, 1.055, .06], [-.322, 1.092, .06], [-.272, 1.116, .057]],
  [[-.447, 1.003, .084], [-.405, 1.022, .107], [-.36, 1.045, .107], [-.305, 1.082, .099], [-.263, 1.126, .091]],
  [[-.44, .996, .088], [-.395, 1.005, .12], [-.345, 1.028, .118], [-.295, 1.062, .108], [-.258, 1.11, .095]],
], { middle: true, flip: true, fold: [2], rs: 3, cs: 4 });
const SHELL = net([
  [[-.43, 1.0, .074], [-.38, 1.01, .104], [-.32, 1.045, .108], [-.27, 1.068, .098], [-.22, 1.045, .075], [-.186, 1.0, .055]],
  [[-.418, .964, .073], [-.37, .966, .102], [-.31, .985, .108], [-.262, .985, .098], [-.225, .965, .078], [-.202, .95, .06]],
  [[-.422, .921, .049], [-.375, .912, .08], [-.31, .897, .088], [-.275, .882, .08], [-.255, .87, .066], [-.24, .86, .056]],
], { flip: true, rs: 3, cs: 3 });
const LENS = net([
  [[-.47, .993, 0], [-.459, .957, 0], [-.44, .922, 0]], [[-.463, .996, .044], [-.452, .957, .042], [-.436, .922, .028]], [[-.43, 1.004, .078], [-.42, .964, .072], [-.424, .922, .048]],
], { middle: true, rs: 5, cs: 5 });
const CHIN = net([
  [[-.44, .923, 0], [-.446, .91, 0], [-.41, .9, 0], [-.34, .893, 0]], [[-.436, .922, .03], [-.436, .911, .038], [-.4, .903, .05], [-.33, .895, .05]], [[-.422, .922, .05], [-.415, .916, .062], [-.375, .92, .08], [-.31, .897, .088]],
], { middle: true, rs: 3, cs: 4 });
const FENDER = net([
  [[-.82, .552, 0], [-.77, .585, 0], [-.71, .602, 0], [-.64, .606, 0], [-.56, .596, 0], [-.5, .57, 0], [-.43, .522, 0], [-.383, .463, 0], [-.343, .345, 0]],
  [[-.817, .551, .014], [-.767, .58, .03], [-.708, .596, .04], [-.64, .599, .046], [-.561, .589, .048], [-.5, .564, .048], [-.431, .516, .046], [-.385, .459, .042], [-.345, .344, .034]],
  [[-.812, .548, .02], [-.76, .567, .046], [-.7, .571, .06], [-.64, .568, .067], [-.565, .557, .07], [-.496, .532, .07], [-.432, .486, .068], [-.392, .432, .062], [-.35, .34, .05]],
], { middle: true, flip: true, rs: 3, cs: 4 });
const FLAP = net([
  [[-.684, .568, .061], [-.63, .565, .067], [-.55, .552, .0705]], [[-.655, .5, .073], [-.612, .5, .078], [-.565, .505, .078]], [[-.677, .4, .07], [-.645, .396, .074], [-.606, .417, .073]],
], { flip: true, rs: 3, cs: 4 });

// --- wheels --------------------------------------------------------------------------------------------------------------------------
function wheel(k: Kit, r: number, h: number, rear: boolean) {
  const f = .216, fine = !low(k), alloy = () => TRIM(k), P = polar, w = rear ? .03 : .022;
  tyre(k, r, f, h, alloy, .024); alloy(); k.push(0, 0, 0, 0, 0, -Math.PI / 2); k.lathe([[.001, -h * .8], [.032, -h * .8], [.036, -w], [.05, -w * .7], [.05, w * .7], [.036, w], [.032, h * .8], [.001, h * .8]], fine ? 24 : 12); k.pop();
  for (let i = 0; i < 5; i++) {
    const o = i * 72; spoke(k, [P(.076, o - 36, 0), P(.074, o - 18, 0), P(.076, o, 0)], [.011, .009, .011], [w * .8, w * .7, w * .8]); spoke(k, [P(.04, o - 36, 0), P(.074, o - 36, 0)], [.014, .012], [w * .8, w * .8]);
    for (const s of [1, -1]) { const at = (q: number) => P(q, o - 36 + s * (Math.asin(.0165 / q) * 180) / Math.PI, 0); spoke(k, [at(.07), at(.135), at(f - .014)], [.0085, .0068, .0085], [w * .75, w * .55, w * .5]); }
  }
  rotor(k, h, 1, rear ? .1 : .1335);
  if (rear) { // sprocket on the left
    STEEL(k, .3, 0xc3c7cb); k.push(-.074, 0, 0, 0, 0, -Math.PI / 2); k.lathe([[.052, -.002], [.088, -.002], [.088, .002], [.052, .002], [.052, -.002]], fine ? 44 : 20); k.pop();
    if (fine) for (let i = 0; i < 42; i++) { const a = (i / 42) * 360; k.beam(P(.086, a, -.074), P(.0935, a, -.074), .0065, .0035); }
    for (let i = 0; i < 5; i++) k.beam(P(.03, i * 72, -.066), P(.06, i * 72, -.073), .018, .006); BLACK(k, .5).cyl([-.045, 0, 0], [-.07, 0, 0], .045, .04, fine ? 20 : 10);
  }
}
const FS: V3 = [-.074, .283, .095], RS: V3 = [-.074, RR, RZ];
/** Chain round both sprockets, link by link; from far away a plain band. */
function chain(k: Kit) {
  const r0 = .03, r1 = .091, d = sub(RS, FS), L = Math.hypot(d[1], d[2]), base = Math.atan2(d[1], d[2]), off = Math.asin((r1 - r0) / L), run = L * Math.cos(off), a0 = base + Math.PI / 2 + off, A = [Math.PI + 2 * off, Math.PI - 2 * off], per = 2 * run + A[0] * r1 + A[1] * r0;
  const at = (c: V3, r: number, a: number): V3 => [c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r], p = (q: number): V3 => {
    let s = ((q % per) + per) % per; if (s < run) return mix3(at(FS, r0, a0), at(RS, r1, a0), s / run); s -= run; if (s < A[0] * r1) return at(RS, r1, a0 - s / r1); s -= A[0] * r1;
    const e = a0 - A[0]; if (s < run) return mix3(at(RS, r1, e), at(FS, r0, e), s / run); s -= run; return at(FS, r0, e - s / r0);
  };
  const n = low(k) ? 20 : 96; on(k, Z.plain, 0x57554f, .45, .6); for (let i = 0; i < n; i++) k.beam(p((i / n) * per), p(((i + (low(k) ? 1 : .96)) / n) * per), i % 2 || low(k) ? .0085 : .006, i % 2 ? .009 : .013);
}

// --- colours and lettering -----------------------------------------------------------------------------------------------------------
/** Each version has its own graphics: fairing and side panel (when they differ from the paint), the stripe with its number, and the words. */
interface Look { fair?: string; panel?: string; block?: string; stripe: string; number: string; word: string; thin: string; tail: string }
const LOOKS: Record<number, Look> = {
  0x1d1fa8: { fair: '#1c3550', panel: '#1c3550', block: '#1f1f9c', stripe: '#1cc4ec', number: '#12233a', word: '#eef1f4', thin: '#1cc4ec', tail: '#1cc4ec' },
  0x9a9bb0: { panel: '#1f3658', block: '#1f3658', stripe: '#8fe3a2', number: '#1f3658', word: '#16181c', thin: '#8fe3a2', tail: '#8fe3a2' },
  0x17181a: { block: '#b9bdc2', stripe: '#c81f2c', number: '#f2f4f6', word: '#d9dce0', thin: '#d9303a', tail: '#c81f2c' },
  0xb0141d: { panel: '#1a1b1e', block: '#1a1b1e', stripe: '#8b9096', number: '#ffffff', word: '#f2f3f5', thin: '#c9cdd2', tail: '#1a1b1e' },
  0xe9e8e3: { panel: '#2a2623', block: '#2a2623', stripe: '#a56a3a', number: '#f6f2ea', word: '#2a2623', thin: '#c58a56', tail: '#a56a3a' },
  0x1b1a18: { block: '#2d2a24', stripe: '#c69a3e', number: '#1b1a18', word: '#d6ad55', thin: '#d6ad55', tail: '#c69a3e' },
};
const lookOf = (body: number, pale: boolean): Look => LOOKS[body] ?? { panel: '#1b1c1f', block: '#1b1c1f', stripe: pale ? '#5a6067' : '#d5d9dd', number: pale ? '#ffffff' : '#1b1c1f', word: pale ? '#1b1c1f' : '#f0f2f4', thin: '#d5d9dd', tail: pale ? '#1b1c1f' : '#d5d9dd' };
const SKIN: Box = [.002, .002, .998, .452], AT: Box = [-.68, .17, .86, .87];
/** Words, each drawn once for both sides: cell of the picture, then left and right end of the line and its height, seen with the nose on the left. */
const CELL = { n155: [.01, .47, .33, .56], yamaha: [.34, .47, .66, .535], diasil: [.67, .47, .99, .505], speed: [.67, .515, .99, .55], gp: [.01, .575, .5, .612], vva: [.51, .575, .99, .605], tail: [.01, .62, .4, .656], ring: [.42, .62, .53, .73], abs: [.55, .62, .75, .665], plate: [.01, .75, .42, .985], dial: [.45, .75, .85, .985] } satisfies Record<string, Box>;
const sideOf = (n: Net) => { const f = seen(n, 2); return (z: number, y: number, o: number): V3 => { const q = f(z, y); return add(n.at(...q), n.normal(...q), o); }; };
function skins(k: Kit) {
  const skin = (n: Net) => { const from = k.n; draw(k, n, { off: .0009 }); const uv = k['uvs']; for (let i = from; i < k.n; i++) { uv[i * 2] = lerp(SKIN[0], SKIN[2], (uv[i * 2] - AT[0]) / (AT[2] - AT[0])); uv[i * 2 + 1] = lerp(SKIN[1], SKIN[3], (AT[3] - uv[i * 2 + 1]) / (AT[3] - AT[1])); } };
  for (const n of [PANEL, DROP, DUCT, FAIR, BROW]) skin(n);
  const fair = sideOf(FAIR), rail = sideOf(PANEL), nose = sideOf(NOSE), flap = sideOf(FLAP);
  /** A line of words from a to b (nose on the left), `h` high, on both sides and the right way round on each. */
  const label = (f: typeof fair, c: Box, a: [number, number], b: [number, number], h: number, nu = 10, only = 0) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    for (const s of [-1, 1]) if (!only || only === s) k.sheet(low(k) ? Math.ceil(nu / 3) : nu, low(k) ? 1 : 3, (u, v) => { const t = s < 0 ? u : 1 - u, p = f(lerp(a[0], b[0], t) - uy * h * (.5 - v), lerp(a[1], b[1], t) + ux * h * (.5 - v), .0019); return [p[0] * s, p[1], p[2]]; }, { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
  };
  label(fair, CELL.n155, [-.362, .533], [-.196, .567], .05); label(fair, CELL.yamaha, [-.295, .482], [-.207, .497], .0205, 5); label(fair, CELL.diasil, [-.268, .459], [-.196, .469], .0095, 4); label(fair, CELL.speed, [-.254, .441], [-.186, .451], .0085, 4);
  label(nose, CELL.gp, [-.575, .826], [-.395, .877], .014); label(rail, CELL.vva, [.115, .66], [.335, .694], .0165); label(rail, CELL.tail, [.555, .757], [.705, .81], .014); label(fair, CELL.ring, [-.4975, .664], [-.4505, .664], .047, 4); label(flap, CELL.abs, [-.638, .492], [-.603, .5], .009, 2);
}
/** Yamaha's ring with three tuning forks. */
function forks(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) {
  g.save(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = r * .13; g.beginPath(); g.arc(0, 0, r * .9, 0, 7); g.stroke();
  for (let i = 0; i < 3; i++) { g.save(); g.rotate((i * 2 * Math.PI) / 3); g.lineWidth = r * .12; g.beginPath(); g.moveTo(0, r * .5); g.lineTo(0, -r * .2); g.moveTo(-r * .17, -r * .8); g.lineTo(-r * .17, -r * .32); g.quadraticCurveTo(0, -r * .1, r * .17, -r * .32); g.lineTo(r * .17, -r * .8); g.stroke(); g.restore(); }
  g.restore();
}
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean, body: number) {
  g.clearRect(0, 0, size, size); const L = lookOf(body, pale), X = (z: number) => lerp(SKIN[0], SKIN[2], (z - AT[0]) / (AT[2] - AT[0])) * size, Y = (y: number) => lerp(SKIN[1], SKIN[3], (AT[3] - y) / (AT[3] - AT[1])) * size, q = (c: string | undefined, ...p: [number, number][]) => { if (c) poly(g, p.map(([z, y]) => [X(z), Y(y)]), c); };
  // side panel up to the slanted line where the tail begins, then the fairing with its blocks and the long stripe
  g.save(); g.beginPath(); g.rect(SKIN[0] * size, SKIN[1] * size, (SKIN[2] - SKIN[0]) * size, (SKIN[3] - SKIN[1]) * size); g.clip();
  q(L.panel, [-.24, .72], [.44, .74], [.43, .716], [.25, .63], [.19, .575], [.1, .5], [-.03, .3], [-.2, .3]);
  q(L.tail, [.475, .712], [.535, .75], [.83, .845], [.8, .823], [.62, .757]); q(L.fair, [-.7, .69], [-.6, .75], [-.42, .8], [-.18, .72], [-.2, .705], [-.3, .716], [-.354, .707], [-.33, .672], [-.28, .621], [-.114, .533], [-.1, .4], [-.29, .17], [-.36, .17], [-.36, .45]);
  g.save(); g.globalCompositeOperation = 'destination-out'; q('#000', [-.33, .69], [-.25, .7], [-.16, .672], [.082, .614], [.052, .574], [-.09, .53], [-.112, .5345], [-.28, .623]); g.restore();
  q(L.block, [-.425, .572], [-.31, .612], [-.17, .58], [-.4, .53]); q(L.block, [-.312, .514], [-.177, .552], [-.125, .527], [-.21, .502]); q(L.block === L.panel ? undefined : L.block, [-.2, .655], [-.06, .62], [0, .606], [-.13, .6]);
  q(L.stripe, [-.425, .541], [-.33, .558], [-.17, .592], [.05, .621], [.034, .601], [-.172, .55], [-.315, .511]); g.restore();
  const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  const text = (b: Box, t: string, c: string, w: number, pen: number, slant = .3, h0 = .8) => cell(b, 100, h => { g.strokeStyle = c; const H = h * h0; word(g, t, 1, (h - H) / 2, H, w, pen, slant); });
  text(CELL.n155, '155', L.number, 33, 5.4, .45, .7); text(CELL.yamaha, 'YAMAHA', L.word, 13, 3.5, 0); text(CELL.diasil, 'DIASIL', L.word, 15.5, 2.4); text(CELL.speed, '6-SPEED', L.word, 11.2, 1.8); text(CELL.gp, body === 0x1d1fa8 ? 'EXCITER GP' : 'EXCITER', L.thin, 9.2, 1.3, .5); text(CELL.tail, body === 0x1d1fa8 ? 'EXCITER GP' : body === 0x17181a ? 'EXCITER RC' : 'EXCITER', L.fair ?? (body === 0x9a9bb0 ? '#1f3658' : '#f4f5f6'), 9, 1.5, .5); text(CELL.abs, 'ABS', pale ? '#33363a' : '#c3c7cb', 26, 5, .3);
  cell(CELL.vva, 100, h => { g.strokeStyle = g.fillStyle = L.thin; word(g, 'VVA', .5, h * .1, h * .76, 7.2, 1.25, .4); g.font = `italic 600 ${h * .62}px Arial, sans-serif`; g.textBaseline = 'middle'; g.fillText('Variable Valve Actuation', 29, h * .5, 70); });
  cell(CELL.ring, 100, h => { g.fillStyle = '#0c0d0f'; g.beginPath(); g.arc(50, h / 2, 49, 0, 7); g.fill(); forks(g, 50, h / 2, 48, '#cdd1d6'); });
  cell(CELL.plate, 100, h => { g.fillStyle = '#b5121e'; g.beginPath(); g.arc(20, h * .42, 8.6, 0, 7); g.fill(); forks(g, 20, h * .42, 8.4, '#e4e7ea'); g.strokeStyle = '#d3202c'; word(g, 'YAMAHA', 31, h * .42 - 5, 10, 8.4, 2.6); g.fillStyle = '#d9dce0'; g.font = 'italic 700 6.6px Arial, sans-serif'; g.fillText('Revs Your Heart', 32, h * .42 + 13, 52); });
  cell(CELL.dial, 100, h => {
    g.fillStyle = '#07090b'; g.fillRect(0, 0, 100, h); g.fillStyle = '#10181c'; g.fillRect(4, 6, 92, h - 12); g.fillStyle = '#dfe9ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 22px Arial, sans-serif'; g.fillText('0', 62, h * .48); g.font = '600 5px Arial, sans-serif'; g.fillText('km/h', 82, h * .56); g.fillText('ODO 1550', 62, h * .78); g.font = '700 14px Arial, sans-serif'; g.fillStyle = '#3cd27a'; g.fillText('N', 18, h * .55);
    for (let i = 0; i < 22; i++) { g.fillStyle = i > 17 ? '#d8303a' : i < 5 ? '#dfe9ee' : '#33444c'; g.fillRect(8 + i * 3.9, 9 + 3 * Math.cos(i / 7), 2.7, 7); } g.fillStyle = '#e6a020'; g.fillText('', 0, 0);
  });
}

export function exciter(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(61), glass = K(62), fine = detail > .6, shade = (y: number) => lerp(.5, 1, Math.min(1, Math.max(0, (y - .08) / .42)));
  k.aoFn = (_, y) => shade(y); bodywork(k, fine); engine(k, fine); rear(k, fine);
  const st = K(63), inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(new THREE.Vector3(...HEAD)).invert();
  st.aoFn = (_, y) => shade(y + .9); st.pushM(inv); steering(st, fine); st.pop();
  const D = K(66), E = K(67); for (const q of [D, E]) q.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); skins(D);
  badge(D, CELL.plate, (u, v) => add(add(mix3(PLATE[0], PLATE[1], v), [lerp(-.095, .095, u), 0, 0]), PN, .0045), 1, 1);
  E.pushM(inv); badge(E, CELL.dial, (u, v) => screen(u, v, .001), 1, 1); badge(E, CELL.ring, (u, v) => [lerp(.0125, -.0125, u), lerp(.9215, .898, v), lerp(-.4462, -.4475, v)], 1, 1); E.pop();
  const w = [K(64), K(65)]; wheel(w[0], RF, .045, false); wheel(w[1], RR, .06, true);
  return { body: k, glass, stand: sideStand(K(68), [-.115, .19, .2], -.245, .15, [-.18, -.08, 1]), steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, each: true, draw: letters }, { kit: E, steer: true, draw: letters }] };
}

function bodywork(k: Kit, fine: boolean) {
  const n = fine ? 16 : 8;
  PAINT(k); panel(k, NOSE, 'r', .012); panel(k, FAIR, 'b', .02); lip(k, FAIR, 't', .03); draw(k, BROW); lip(k, BROW, 'b', .03); panel(k, PANEL, 't', .012); draw(k, DROP); draw(k, DUCT); pair(k, () => { DARK(k).sheet(12, 6, (u, v) => { const q: [number, number] = [v * 3, u * 8]; return add(FAIR.at(...q), FAIR.normal(...q), -.007); }, { two: true }); });
  MATT(k); draw(k, VENT); draw(k, BAND); lip(k, BAND, 'f', .01); draw(k, SPINE); draw(k, ARCH); lip(k, ARCH, 'b', .02); draw(k, TAILTOP); draw(k, BACK);
  DARK(k); line(k, NOSE, [[2.6, 2.6], [2.1, 3.6], [2.04, 4.9]], .003, .0008); line(k, FAIR, [[.6, .3], [.45, 1.4], [.42, 2.2], [.5, 3], [.35, 4]], .002, .0006); line(k, ARCH, [[.9, 2.2], [.9, 3.5], [1.2, 4.6], [1.9, 5.1]], .003, .0008); MATT(k); pair(k, () => { pod(k, [[-.042, .485], [.036, .524], [.128, .543], [.198, .517], [.222, .492], [.166, .44], [.082, .4085], [-.02, .462]], .11, .1445, .012); DARK(k); pod(k, [[.196, .523], [.262, .572], [.262, .553], [.21, .516]], .12, .147, .002); STEEL(k, .4, 0x5a5d61); for (const [y, z] of [[.545, .315], [.672, .5]]) bolt(k, [z < .4 ? .144 : .128, y, z], [1, 0, 0], .007, .005); }); MATT(k);
  // mouth of the duct, underside of the nose, inside of the tail
  pair(k, () => { DARK(k).sheet(n, 2, (u, v) => { const a = FAIR.at(0, 3 + u * 2), b: V3 = [lerp(.13, .12, u), a[1] + .01, a[2] + lerp(.06, .03, u)]; return mix3(a, b, v); }, { two: true }); k.sheet(n, 2, (u, v) => { const a = BROW.at(2, u * 4), b: V3 = [.12, a[1] - .03, a[2] + .02]; return mix3(a, b, v); }, { two: true }); });
  DARK(k).sheet(10, n, (u, v) => { const s = u * 2 - 1, e = BAND.at(2, v * 5); return [e[0] * s, e[1] + .012 * (1 - s * s) + .002, e[2] + .03 * (1 - s * s)]; }, { two: true });
  bar(k, [[.03, .66, 0, .07, .03], [.2, .67, 0, .1, .03], [.4, .7, 0, .125, .035], [.6, .77, 0, .115, .035], [.76, .825, 0, .07, .02]], 12, .5); bar(k, [[-.24, .72, 0, .07, .05], [-.1, .63, 0, .09, .045], [.08, .57, 0, .1, .06], [.25, .57, 0, .11, .07], [.42, .66, 0, .11, .05]], 12, .5);
  on(k, Z.plain, 0x1a1b1d, .82); draw(k, SEAT); lip(k, SEAT, 'b', .02, .004); on(k, Z.plain, 0x77797c, .7); line(k, SEAT, [[.02, 7.05], [1, 7.05], [2, 7.2], [2.95, 7.4]], .0014, .0006); line(k, SEAT, [[2.1, 7.4], [2.05, 9], [2.1, 10.8]], .0014, .0006); line(k, SEAT, [[.02, 2.1], [1, 2.1], [2, 2.3], [2.9, 2.6]], .0014, .0006);
  // lamps in the band: clear lower part, light line above it
  GLOSS(k); lay(k, BAND, [[.1, .2], [.1, 2.75], [1.3, 2.05], [1.95, .3]], .0008, [10, 5]); on(k, Z.plain, 0xaab1b7, .12, .5); lay(k, BAND, [[1, .32], [.75, 1.9], [1.75, 1.75], [1.9, .42]], .0024, [8, 5]); STEEL(k, .15, 0x767e85); lay(k, BAND, [[1.1, .95], [1, 1.35], [1.66, 1.3], [1.76, .9]], .0034, [3, 3]);
  on(k, Z.head, 0xf4f8ff, .2); lay(k, BAND, [[.24, .3], [.2, 2.6], [.34, 2.5], [.52, .34]], .003, [12, 1]); lay(k, BAND, [[1.18, .5], [1.12, .86], [1.6, .82], [1.68, .48]], .0036, [3, 3]);
  // turn signals where the fork meets the fairing
  pair(k, () => { on(k, Z.plain, 0x9da3a8, .14, .45); pod(k, [[-.555, .623], [-.5, .635], [-.474, .63], [-.42, .588], [-.395, .573], [-.411, .556], [-.452, .553], [-.503, .59]], .142, .197, .012); on(k, Z.turn, 0xb8641a, .25); pod(k, [[-.497, .606], [-.468, .61], [-.438, .584], [-.45, .572], [-.478, .586]], .16, .1985, .004); on(k, Z.plain, 0xc3c8cc, .15, .4); for (let i = 0; i < (fine ? 6 : 0); i++) { const t = i / 5; k.beam([.1975, lerp(.63, .592, t), lerp(-.53, -.425, t)], [.1975, lerp(.612, .562, t), lerp(-.532, -.44, t)], .0025, .0025); } });
  // radiator behind the wheel
  DARK(k).box(.19, .24, .03, 0, .52, -.265, { r: [.35, 0, 0] }); on(k, Z.plain, 0x6d7277, .5, .5); for (let i = 0; i < (fine ? 15 : 6); i++) { const x = lerp(-.085, .085, i / (fine ? 14 : 5)); k.beam([x, .63, -.243], [x, .42, -.319], fine ? .0035 : .008, .004); }
  BLACK(k, .5).cyl([0, .62, -.4], [0, .86, -.3], .03, .03, 12); pair(k, () => k.tube(curve([[0, .7, -.33], [.08, .62, -.3], [.1, .45, -.24], [.08, .3, -.2], [.04, .24, -.12]], k), .014, 8));
  // lower wing: long on the left, short on the right where the exhaust comes out
  MATT(k); pod(k, [[-.299, .195], [-.223, .239], [-.181, .232], [-.116, .209], [-.072, .18], [-.25, .172], [-.33, .176]], -.108, -.132, .006); pod(k, [[-.174, .215], [-.2, .228], [-.226, .231], [-.312, .176], [-.3, .168], [-.212, .167]], .108, .132, .006);
  pair(k, () => bar(k, [[-.104, .4, .13, .012, .012], [-.15, .35, .128, .012, .013], [-.205, .265, .122, .011, .013], [-.27, .2, .115, .01, .01]], 8, .5, 2));
}

function engine(k: Kit, fine: boolean) {
  const seg = fine ? 30 : 16, disc = (x0: number, x1: number, y: number, z: number, p: [number, number][]) => { k.push(x0, y, z, 0, 0, -Math.PI / 2); k.lathe(p.map(([r, t]) => [r, t * (x1 - x0)]), seg); k.pop(); };
  CAST(k); bar(k, [[-.13, .27, 0, .07, .05], [-.06, .3, 0, .092, .08], [.05, .3, 0, .092, .085], [.14, .29, 0, .085, .06]], 14, .42); on(k, Z.plain, 0x85898d, .45, .55); bar(k, [[-.09, .2, 0, .07, .018], [-.02, .19, 0, .082, .026], [.05, .2, 0, .075, .024]], 12, .45);
  // cylinder and head, leaning forward
  on(k, Z.plain, 0x8b8f93, .45, .5); const a: V3 = [0, .36, -.035], d = unit([0, .62, -.6]), side: V3 = [1, 0, 0], up = unit(cross(side, d)); for (let i = 0; i < (fine ? 9 : 3); i++) { const t = fine ? .012 + i * .0095 : .02 + i * .03; k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(...side), new THREE.Vector3(...d), new THREE.Vector3(...up)).setPosition(...add(a, d, t))); k.box(.136, fine ? .0035 : .02, .116, 0, 0, 0, { b: .001 }); if (!i) k.box(.112, .08, .094, 0, .034, 0); k.pop(); }
  on(k, Z.plain, 0x7b7f83, .42, .55); k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(...side), new THREE.Vector3(...d), new THREE.Vector3(...up)).setPosition(...add(a, d, .115))); k.box(.15, .06, .12, 0, 0, 0, { b: .012 }); BLACK(k, .5).cyl([-.075, 0, 0], [-.094, 0, 0], .034, .03, 16); k.cyl([.075, 0, 0], [.09, 0, 0], .03, .026, 16); STEEL(k, .3); for (const s of [1, -1]) for (const z of [-.045, .045]) bolt(k, [s * .074, .018, z], [s, 0, 0], .007, .005); k.pop(); BLACK(k, .5).cyl([-.06, .43, .06], [.06, .43, .06], .032, .032, 14); on(k, Z.plain, 0x5a5d61, .5, .5).cyl([-.075, .385, -.155], [-.03, .385, -.155], .02, .02, 12); BLACK(k, .6).tube(curve([[-.09, .455, -.13], [-.12, .47, -.09], [-.115, .44, -.02], [-.1, .4, .04]], k), .004, 6);
  BLACK(k, .5).tube(curve([[.02, .47, -.1], [.02, .5, -.02], [.01, .5, .06]], k), .024, 10);
  // left: generator cover, sprocket cover, gear lever
  BLACK(k, .45); pod(k, [[-.112, .33], [-.084, .362], [-.03, .38], [.012, .372], [.03, .34], [.022, .265], [-.017, .236], [-.062, .236], [-.107, .262]], -.08, -.122, .01); disc(-.12, -.146, .305, -.05, [[.064, 0], [.064, .5], [.056, .92], [.03, 1], [.029, .78], [.001, .78]]); SATIN(k); disc(-.139, -.1475, .305, -.05, [[.02, 0], [.02, 1], [.001, 1]]);
  MATT(k); pod(k, [[.018, .384], [.188, .415], [.179, .377], [.15, .37], [.115, .341], [.108, .298], [.142, .264], [.073, .258], [.014, .276], [.024, .33]], -.085, -.122, .007); BLACK(k, .5).box(.05, .07, .1, -.075, .355, .15, { b: .008 });
  STEEL(k, .3); for (const [y, z] of [[.352, -.095], [.372, -.03], [.355, .02], [.25, .01], [.248, -.075], [.3, -.108]]) bolt(k, [-.121, y, z], [-1, 0, 0], .007, .006); for (const [y, z] of [[.362, .04], [.392, .172], [.272, .118]]) bolt(k, [-.12, y, z], [-1, 0, 0], .006, .005);
  // right: clutch cover, water pump
  BLACK(k, .45); pod(k, [[.118, .343], [.08, .411], [.011, .424], [-.057, .368], [-.142, .27], [-.133, .22], [-.057, .232], [-.004, .245], [.103, .29]], .082, .12, .01); disc(.118, .146, .325, .036, [[.066, 0], [.066, .6], [.058, .95], [.05, 1], [.048, .86], [.001, .86]]); disc(.118, .136, .25, -.076, [[.024, 0], [.024, .8], [.018, 1], [.001, 1]]); STEEL(k, .3); for (const [y, z] of [[.4, .08], [.413, .012], [.362, -.052], [.27, -.13], [.23, -.09], [.3, .1], [.345, .112]]) bolt(k, [.119, y, z], [1, 0, 0], .007, .006);
  // exhaust: header under the engine, then the long black silencer with its cut silver end
  on(k, Z.plain, 0x26262a, .5, .4); k.tube(curve([[.02, .42, -.2], [.03, .34, -.225], [.05, .22, -.2], [.075, .185, -.1], [.09, .178, .03], [.105, .18, .14]], k), .017, 10);
  /** Tube whose rings lean: [distance back, height, x, half width, half height, how far the top sits ahead of the middle]. */
  const loft = (s: number[][], n: number, p: number) => k.sheet(n, (s.length - 1) * (fine ? 3 : 1), (u, v) => { const a = u * Math.PI * 2, t = v * (s.length - 1), i = Math.min(s.length - 2, Math.floor(t)), q = s[i].map((w, j) => lerp(w, s[i + 1][j], t - i)), y = pw(Math.sin(a), p); return [q[2] + pw(Math.cos(a), p) * q[3], q[1] + y * q[4], q[0] - y * q[5]]; });
  BLACK(k, .48); bar(k, [[.11, .18, .105, .02, .018], [.18, .183, .12, .032, .027], [.27, .199, .137, .041, .04], [.37, .23, .152, .046, .056], [.41, .243, .156, .046, .062]], 16, .42, 2); SATIN(k); loft([[.375, .24, .157, .047, .062, -.01], [.392, .245, .158, .053, .071, -.005], [.48, .272, .163, .056, .078, .01], [.58, .305, .168, .058, .081, .024], [.66, .333, .17, .056, .077, .036], [.74, .364, .17, .049, .062, .042]], 20, .42); BLACK(k, .5); k.sheet(20, 1, (u, v) => { const a = u * Math.PI * 2, w = lerp(1, .5, v); return [.157 + pw(Math.cos(a), .42) * .047 * w, .24 + pw(Math.sin(a), .42) * .062 * w, .375 - v * .004]; }, { two: true });
  on(k, Z.plain, 0xb4b8bc, .32, .6); loft([[.722, .357, .17, .049, .064, .044], [.722, .358, .17, .0545, .0705, .046], [.76, .37, .17, .052, .066, .03], [.796, .381, .17, .044, .053, .006], [.803, .383, .17, .036, .043, .002], [.79, .38, .17, .03, .036, 0]], 20, .36); DARK(k); k.sheet(16, 1, (u, v) => { const a = u * Math.PI * 2; return [.17 + Math.cos(a) * .032 * (1 - v), .38 + Math.sin(a) * .038 * (1 - v), .791]; }, { two: true }); on(k, Z.plain, 0x8b8f93, .4, .5).tube([[.17, .376, .78], [.17, .381, .8]], .019, 14);
  STEEL(k, .3); for (const [y, z] of [[.385, .68], [.335, .53], [.21, .22]]) bolt(k, [y > .3 ? .227 : .157, y, z], [1, 0, 0], .008, .005);
  // pegs and pedals
  pair(k, () => { BLACK(k, .5).beam([.07, .2, .13], [.13, .236, .125], .02, .016); RUBBER(k).box(.075, .018, .028, .175, .238, .125, { b: .006 }); STEEL(k, .35, 0xb4b8bc).box(.075, .007, .024, .175, .227, .125, { b: .002 }); }); BLACK(k, .5).tube([[-.13, .21, .13], [.13, .21, .13]], .011, 8);
  STEEL(k, .3, 0xb9bdc1).tube(curve([[.115, .215, .11], [.15, .165, .06], [.158, .15, .02], [.158, .17, -.022], [.15, .236, -.034]], k), .007, 8); k.box(.045, .01, .03, .15, .241, -.036, { b: .003 }); BLACK(k, .5).tube(curve([[-.12, .225, .09], [-.142, .205, .04], [-.146, .2, -.03]], k), .0055, 7); RUBBER(k).cyl([-.135, .2, -.032], [-.185, .2, -.032], .0095, .0095, 10);
}

const PLATE: [V3, V3] = [[0, .6, .964], [0, .478, 1.028]], PN = unit([0, PLATE[1][2] - PLATE[0][2], PLATE[0][1] - PLATE[1][1]]);
function rear(k: Kit, fine: boolean) {
  // --- tail lamp
  GLOSS(k); draw(k, RED, { off: -.001 }); on(k, Z.plain, 0x8a0812, .1); lay(k, RED, [[0, .08], [1.85, .2], [1.85, 2.8], [0, 2.92]], .0012, [6, 10]); on(k, Z.tail, 0x9c0a14, .12); lay(k, RED, [[0, .35], [.45, .4], [.45, 2.5], [0, 2.6]], .0028, [2, 8]); lay(k, RED, [[.5, 1.9], [1.6, 1.8], [1.5, 2.5], [.5, 2.55]], .0028, [3, 3]);
  // --- grab rail: a pointed arch
  TRIM(k); { const out = new Net([[S(.655, .84, .112), S(.73, .87, .128), S(.79, .891, .106), S(.824, .907, .05), S(.836, .914, 0)]]), inn = new Net([[S(.69, .85, .094), S(.732, .868, .102), S(.775, .887, .083), S(.8, .901, .04), S(.809, .906, 0)]]); pair(k, () => k.sheet(10, 16, (u, v) => { const a = u * Math.PI * 2, o = out.at(0, v * 4), i = inn.at(0, v * 4), m = mix3(o, i, .5), d = sub(o, m); return add(add(m, d, pw(Math.cos(a), .6)), [0, 1, 0], pw(Math.sin(a), .6) * .009); }, { flip: true })); }
  // --- mudguard arm, plate, signals
  MATT(k); bar(k, [[.66, .725, 0, .07, .02], [.76, .735, 0, .066, .024], [.86, .708, 0, .058, .024], [.94, .68, 0, .05, .018], [.975, .667, 0, .04, .008]], 14, .5, 2); bar(k, [[.9, .67, 0, .055, .03], [.93, .6, 0, .062, .022], [.965, .53, 0, .064, .014], [.995, .455, 0, .056, .008], [1.012, .405, 0, .04, .004]], 14, .45, 2);
  { const [a, b] = PLATE; on(k, Z.plain, 0x141517, .6).sheet(2, 2, (u, v) => add([lerp(-.1, .1, u), lerp(a[1], b[1], v), lerp(a[2], b[2], v)], PN, .002), { two: true, thick: .003 }); BLACK(k, .5).box(.06, .05, .03, 0, .565, .955, { r: [-.46, 0, 0], b: .004 }); on(k, Z.plain, 0x7c0a10, .15).box(.074, .024, .01, 0, .628, .957, { r: [-.46, 0, 0], b: .003 }); }
  pair(k, () => { BLACK(k, .5).cyl([.05, .707, .8], [.125, .707, .79], .012, .011, 10); on(k, Z.plain, 0xc9ced3, .1, .25); bar(k, [[.74, .707, .165, .038, .009], [.758, .708, .165, .046, .017], [.785, .707, .162, .05, .017], [.803, .706, .158, .042, .012]], 12, .6); on(k, Z.turn, 0xd97e10, .25); bar(k, [[.797, .7065, .155, .026, .0095], [.807, .7065, .154, .024, .008]], 10, .6); });
  // --- swing arm, chain and its guard
  const L = -.1; BLACK(k, .5); bar(k, [[.17, .3, L + .006, .014, .024], [.4, .3, L, .013, .026], [.6, .3, L, .013, .026], [.715, .299, L, .012, .022]], 12, .35); bar(k, [[.17, .3, .085, .014, .024], [.4, .3, .09, .013, .024], [.6, .3, .09, .013, .024], [.7, .3, .09, .012, .02]], 12, .35); k.box(.2, .07, .05, 0, .315, .3, { b: .012 }); k.cyl([-.12, .3, .185], [.12, .3, .185], .018, .018, 12);
  STEEL(k, .3); k.box(.004, .026, .05, L - .013, .3, .655, { b: .001 }); k.cyl([L - .012, RR, RZ], [L - .03, RR, RZ], .013, .012, 6); k.cyl([.1, RR, RZ], [.118, RR, RZ], .013, .012, 6); on(k, Z.plain, 0x6d7074, .6); for (let i = 0; i < (fine ? 4 : 0); i++) k.box(.0008, .0014, .042, L - .0133, .299 + i * .005, .24);
  MATT(k); pod(k, [[.4, .345], [.425, .39], [.72, .387], [.722, .374], [.5, .362], [.63, .322], [.61, .312], [.44, .335]], -.066, -.084, .004); chain(k); STEEL(k, .35).cyl([-.066, FS[1], FS[2]], [-.08, FS[1], FS[2]], .028, .028, 16);
  // --- mudguard on the arm, rear brake
  MATT(k).sheet(8, fine ? 12 : 6, (u, v) => { const s = u * 2 - 1, d = lerp(-84, -28, v), p = polar(.316 - .022 * Math.abs(s) ** 3, d, s * lerp(.078, .07, v)); return [p[0], p[1] + RR, p[2] + RZ]; }, { two: true, thick: .004 });
  GOLD(k); bar(k, [[.535, .372, .062, .017, .02], [.565, .39, .062, .018, .024], [.6, .398, .062, .016, .018]], 10, .45); BLACK(k, .5).tube(curve([[.066, .385, .55], [.085, .4, .45], [.1, .45, .37], [.11, .52, .34]], k), .004, 6); on(k, Z.plain, 0xd9cfae, .3); k.cyl([.128, .475, .375], [.128, .505, .375], .019, .019, 14); BLACK(k, .5).cyl([.128, .505, .375], [.128, .52, .375], .021, .021, 14);
  // --- single shock with its spring
  BLACK(k, .4).cyl([0, .35, .315], [0, .57, .245], .013, .013, 12); { const a: V3 = [0, .385, .304], b: V3 = [0, .53, .258], n = fine ? 70 : 24; on(k, Z.plain, 0x2c2d30, .3, .4).tube(new Array(n + 1).fill(0).map((_, i): V3 => { const t = i / n, p = mix3(a, b, t), q = t * Math.PI * 2 * 7; return [p[0] + Math.cos(q) * .027, p[1], p[2] + Math.sin(q) * .027]; }), .0055, 6); }
  // --- brackets with the folded passenger pegs
  pair(k, () => { BLACK(k, .42); const A: V3 = [.15, .482, .262], B: V3 = [.15, .446, .2], C: V3 = [.156, .35, .358]; k.beam(A, C, .015, .026, { b: .003 }); k.beam(B, C, .015, .026, { b: .003 }); k.beam(add(A, [0, .004, .006]), add(B, [0, -.004, -.006]), .014, .028, { b: .003 }); k.beam([.12, .465, .235], [.15, .465, .235], .03, .03); STEEL(k, .28, 0xc4c8cc); pod(k, [[.36, .336], [.39, .378], [.428, .43], [.442, .434], [.449, .422], [.422, .38], [.396, .338], [.384, .323], [.368, .322]], .158, .172, .003); if (fine) for (let i = 0; i < 7; i++) { const t = i / 6; k.box(.012, .0035, .006, .165, lerp(.35, .412, t), lerp(.404, .4425, t), { r: [-.95, 0, 0] }); } STEEL(k, .3); for (const q of [A, B]) bolt(k, add(q, [.007, 0, 0]), [1, 0, 0], .01, .006); });
}

/** Instrument: a flat screen behind the visor, facing the rider. */
const screen = (u: number, v: number, o = 0): V3 => { const s = u * 2 - 1; return [s * lerp(.058, .05, v), lerp(1.092, 1.064, v) + o, lerp(-.292, -.232, v) + o * .5]; };
function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, RF, FZ], UPA, t);
  pair(k, () => {
    BLACK(k, .38).cyl(leg(.092, -.04), leg(.092, .235), .0215, .02, 16); k.cyl(leg(.092, .235), leg(.092, .25), .0225, .021, 16); STEEL(k, .2, 0xc3c7ca).cyl(leg(.092, .25), leg(.092, .46), .0135, .0135, 14); STEEL(k, .3); k.cyl([.112, RF, FZ], [.12, RF, FZ], .012, .011, 6); bolt(k, add(leg(.092, .2), [.018, 0, -.012]), [1, 0, 0], .007);
  });
  BLACK(k, .5); k.cyl([-.114, RF, FZ], [.114, RF, FZ], .009, .009, 8); k.box(.225, .035, .05, 0, .672, -.452, { r: [RAKE, 0, 0], b: .008 }); k.cyl(add(HEAD, UPA, -.25), add(HEAD, UPA, .1), .026, .022, 14);
  PAINT(k); panel(k, FENDER, 'fbr', .008); panel(k, FLAP, 'fbr', .008); DARK(k); draw(k, FENDER, { off: -.007 });
  GOLD(k); bar(k, [[-.51, .345, .066, .022, .022], [-.492, .305, .066, .024, .03], [-.502, .262, .066, .022, .022]], 12, .45); BLACK(k, .4); bar(k, [[-.6, .33, .078, .012, .015], [-.55, .325, .08, .012, .02], [-.505, .31, .08, .01, .018]], 10, .5); STEEL(k, .3); for (const y of [.33, .285]) bolt(k, [.09, y, -.494], [1, 0, 0], .007);
  BLACK(k, .6).tube(curve([[.074, .34, -.485], [.092, .4, -.455], [.095, .48, -.445], [.07, .6, -.44], [.05, .7, -.4]], k), .0045, 6);
  // --- head: shell, visor, lamp
  MATT(k); draw(k, SHELL); draw(k, CHIN); lip(k, SHELL, 'r', .02); k.sheet(8, 6, (u, v) => { const s = u * 2 - 1, p = SHELL.at(v * 2, 5); return [p[0] * s, p[1], p[2] + .012 * (1 - s * s)]; }, { two: true }); k.sheet(8, 10, (u, v) => { const s = u * 2 - 1, p = SHELL.at(0, v * 5); return [p[0] * s, p[1] + .012 * (1 - s * s) * Math.sin(v * 3), p[2]]; }, { two: true });
  PAINT(k); panel(k, VISOR, 'b', .008); on(k, Z.plain, 0x0c0d0f, .5); { const s = seen(VISOR), at = (x: number, y: number) => s(x, y); lay(k, VISOR, [at(0, 1.094), at(.05, 1.103), at(.05, 1.098), at(0, 1.087)], .001, [5, 1]); } STEEL(k, .3); pair(k, () => { const p = VISOR.at(2.6, 2.2), n = VISOR.normal(2.6, 2.2); k.cyl(p, add(p, n, .003), .006, .005, 8); });
  GLOSS(k); draw(k, LENS); on(k, Z.plain, 0x9aa1a7, .12, .5); lay(k, LENS, [[0, .12], [1.9, .15], [1.8, 1.8], [0, 1.85]], .001, [10, 6]); on(k, Z.plain, 0x23272b, .2, .3); for (const r of [.02, .55, 1.1]) lay(k, LENS, [[r, .15], [r + .07, .15], [r + .07, 1.8], [r, 1.8]], .002, [1, 5]); lay(k, LENS, [[0, .88], [1.8, .88], [1.8, 1.02], [0, 1.02]], .002, [8, 1]); on(k, Z.head, 0xf2f6ff, .15); lay(k, LENS, [[.62, 1.1], [1.5, 1.1], [1.35, 1.65], [.62, 1.65]], .0024, [4, 3]); lay(k, LENS, [[.14, .3], [1.6, .3], [1.6, .42], [.14, .42]], .0024, [6, 1]);
  BLACK(k, .4).sheet(4, 4, (u, v) => screen(lerp(-.08, 1.08, u), lerp(-.12, 1.14, v), -.001), { flip: true }); BLACK(k, .5).box(.12, .03, .07, 0, 1.06, -.268, { r: [.44, 0, 0], b: .006 });
  pair(k, () => {
    const G: V3[] = [[.03, 1.035, -.262], [.09, 1.05, -.255], [.16, 1.048, -.236], [.205, 1.04, -.222], [.325, 1.013, -.187]], d = unit(sub(G[4], G[3])); BLACK(k, .4).tube(G, .011, 10); RUBBER(k).cyl(G[3], G[4], .0165, .0165, 16); for (let i = 0; i < (fine ? 8 : 3); i++) { const p = add(G[3], d, .012 + i * .0135); k.cyl(p, add(p, d, .006), .0178, .0178, 14, false); } BLACK(k, .35).cyl(add(G[4], d, -.004), add(G[4], d, .014), .0185, .015, 16);
    k.push(.17, 1.046, -.234, -.28); BLACK(k, .45).box(.048, .05, .042, 0, 0, 0, { b: .01 }); on(k, Z.plain, 0x4a4d52, .5).box(.014, .01, .008, -.006, .01, .022, { b: .003 }); k.box(.012, .01, .008, .008, -.01, .022, { b: .003 }); k.pop();
    BLACK(k, .4); const V = new Net([[[.16, 1.035, -.292], [.2, 1.02, -.3], [.26, 1.0, -.274], [.33, .978, -.232]]]); k.tube(curve(V.P[0], k), t => lerp(.008, .005, t), 8); k.cyl(add(V.at(0, 3), [-.005, .002, -.003]), V.at(0, 3), .0085, .0085, 10); k.box(.032, .026, .045, .16, 1.036, -.272, { b: .006 });
    // mirror on its long stalk
    k.cyl([.152, 1.06, -.25], [.154, 1.105, -.25], .011, .009, 10); k.tube(curve([[.154, 1.1, -.25], [.158, 1.13, -.25], [.18, 1.158, -.246], [.215, 1.178, -.238]], k), .006, 8);
    const R: [number, number][] = [[.205, 1.205], [.222, 1.178], [.26, 1.168], [.305, 1.178], [.338, 1.228], [.33, 1.246], [.25, 1.262], [.232, 1.252]], c: [number, number] = [.27, 1.215], P = [...R, R[0]], on2 = (u: number, s: number, e: number): V3 => { const t = u * R.length, i = Math.min(R.length - 1, Math.floor(t)), f = t - i, x = lerp(c[0], lerp(P[i][0], P[i + 1][0], f), s), y = lerp(c[1], lerp(P[i][1], P[i + 1][1], f), s); return [x, y, -.226 + (x - c[0]) * -.12 + (y - c[1]) * .06 + e]; };
    const prof: [number, number][] = [[.94, 0], [1, -.003], [.98, -.014], [.84, -.026], [.5, -.036], [.001, -.038]]; SATIN(k).sheet(24, 5, (u, v) => { const [s, e] = prof[Math.round(v * 5)]; return on2(u, s, e); }); STEEL(k, .04, 0xaebac2).sheet(24, 1, (u, v) => on2(1 - u, lerp(.94, .001, v), -.001));
  });
  BLACK(k, .6).tube(curve([[-.16, 1.02, -.285], [-.13, .985, -.33], [-.09, .95, -.33], [-.05, .88, -.3]], k), .004, 6);
}
