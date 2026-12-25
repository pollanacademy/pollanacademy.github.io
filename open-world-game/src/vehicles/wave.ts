/** Step-through underbone: tall leg shield, open frame, flat engine in view, wire wheels, long chain case. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net, type NetOpts } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, cross, curve, DARK, draw, lay, line, lip, low, MATT, PAINT, pair, panel, poly, pw, type Q, SATIN, side, sideStand, sub, tyre, unit, whole, wing, word } from './parts.ts';
import type { Built, Seat } from './types.ts';

const RF = .279, RR = .288, FZ = -.612, RZ = .612, RAKE = (26.5 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, .9, -.262];
const seat: Seat = { hip: [0, .845, .27], hands: [[.27, 1.008, -.19], [-.27, 1.008, -.19]], feet: [[.215, .292, .035], [-.215, .292, .035]], lean: .06, door: [-.6, 0, .1] };
export const WAVE = { wheels: [[0, RF, FZ], [0, RR, RZ]] as V3[], radius: [RF, RR] as [number, number], seat, ratio: 1 };

/** Points are [z, y, half width] in metres. */
const S = (z: number, y: number, x = 0): V3 => [x, y, z], { bar, pod, rc } = side(S);
/** A net that faces `out`, whichever way round its points were given. */
const net = (rows: Q[][], out: V3, o: NetOpts = {}) => { const n = new Net(rows.map(r => r.map(q => S(q[0], q[1], q[2]))), o), v = n.normal(n.R * .45, n.C * .5); if (v[0] * out[0] + v[1] * out[1] + v[2] * out[2] < 0) o.flip = true; return n; };

// --- painted panels ------------------------------------------------------------------------------------------------------------------
/** Middle of the nose, tip to neck, with a ridge down the centre line. */
const NOSE = net([
  [[-.512, .701], [-.527, .721], [-.5, .772], [-.451, .824], [-.408, .866], [-.374, .8965], [-.326, .89]],
  [[-.509, .703, .026], [-.522, .723, .026], [-.496, .771, .03], [-.448, .818, .04], [-.402, .855, .056], [-.363, .882, .072], [-.314, .884, .078]],
  [[-.501, .705, .046], [-.513, .728, .047], [-.488, .769, .056], [-.445, .802, .075], [-.394, .83, .108], [-.347, .851, .137], [-.296, .873, .146]],
], [0, 1, -1], { rs: 3, cs: 4 });
/** Leg shield: seam beside the nose, round its lower lip, then the edge of the wheel opening down to the toe; last row is the edge toward the rider. */
const LEG = net([
  [[-.292, .874, .147], [-.349, .848, .138], [-.395, .828, .109], [-.447, .8, .076], [-.489, .768, .057], [-.5135, .727, .048], [-.502, .702, .055], [-.472, .705, .108], [-.451, .671, .146], [-.43, .619, .153], [-.401, .544, .15], [-.353, .453, .143], [-.331, .405, .14], [-.311, .362, .134], [-.279, .298, .112], [-.241, .223, .098], [-.205, .166, .092]],
  [[-.291, .874, .1485], [-.342, .853, .153], [-.391, .832, .14], [-.443, .803, .115], [-.48, .769, .099], [-.497, .733, .088], [-.481, .709, .1], [-.456, .694, .14], [-.432, .66, .167], [-.41, .612, .173], [-.38, .54, .167], [-.337, .452, .159], [-.311, .404, .157], [-.282, .36, .156], [-.254, .295, .13], [-.225, .216, .107], [-.203, .167, .093]],
  [[-.289, .874, .149], [-.326, .851, .164], [-.364, .827, .169], [-.4, .796, .168], [-.42, .764, .176], [-.424, .729, .183], [-.418, .703, .187], [-.41, .676, .189], [-.391, .65, .19], [-.369, .606, .189], [-.34, .533, .182], [-.305, .45, .173], [-.28, .403, .172], [-.235, .358, .177], [-.218, .292, .146], [-.205, .205, .112], [-.2, .168, .093]],
  [[-.286, .873, .15], [-.311, .846, .17], [-.337, .816, .183], [-.351, .786, .191], [-.356, .76, .195], [-.354, .725, .1975], [-.35, .7, .1985], [-.346, .675, .1985], [-.335, .64, .198], [-.321, .597, .196], [-.297, .522, .188], [-.268, .447, .179], [-.244, .402, .177], [-.196, .355, .186], [-.185, .287, .152], [-.183, .195, .114], [-.196, .169, .094]],
], [1, 0, -.2], { fold: [1, 2], corner: [[6, 3], [13, 3]], rs: 2, cs: 3 });
/** Rider's side of the shield, neck to the saddle of the frame. */
const INNER = net([
  [[-.204, .833], [-.207, .835, .05], [-.24, .85, .1], [-.291, .872, .148]],
  [[-.216, .8], [-.218, .8, .056], [-.252, .802, .118], [-.33, .824, .179]],
  [[-.234, .762], [-.236, .762, .06], [-.268, .762, .128], [-.356, .765, .194]],
  [[-.237, .727], [-.24, .725, .066], [-.28, .718, .13], [-.35, .716, .197]],
], [0, 0, 1], { middle: true, rs: 3, cs: 4 });
/** Top of the frame from the shield to the seat. */
const SPINE = net([
  [[-.237, .727], [-.2, .688], [-.132, .62], [-.055, .553], [.005, .531], [.055, .534], [.118, .562]],
  [[-.24, .725, .052], [-.203, .685, .052], [-.134, .617, .052], [-.056, .549, .054], [.005, .526, .058], [.056, .53, .062], [.119, .557, .064]],
  [[-.248, .712, .092], [-.21, .672, .084], [-.138, .606, .076], [-.056, .539, .075], [.008, .514, .078], [.058, .52, .082], [.12, .546, .086]],
  [[-.28, .7, .135], [-.232, .681, .12], [-.16, .618, .098], [-.047, .528, .087], [.015, .4805, .088], [.056, .5, .089], [.114, .517, .094]],
], [.3, 1, 0], { middle: true, rs: 3, cs: 3 });
/** Side cover above its window, shield to rear tip: light band along the top, then the broad face. */
const COVER = net([
  [[-.349, .717, .194], [-.3, .717, .172], [-.245, .692, .134], [-.16, .618, .099], [-.1, .57, .091], [-.045, .527, .088], [.015, .48, .089]],
  [[-.343, .69, .195], [-.286, .686, .182], [-.226, .652, .157], [-.152, .595, .13], [-.1, .556, .116], [-.045, .515, .106], [.008, .481, .096]],
  [[-.322, .604, .194], [-.25, .59, .183], [-.2, .575, .17], [-.146, .568, .152], [-.1, .546, .133], [-.045, .505, .115], [-.002, .482, .101]],
  [[-.265, .443, .176], [-.215, .487, .172], [-.163, .538, .164], [-.133, .552, .152], [-.1, .541, .138], [-.045, .497, .12], [-.014, .482, .106]],
], [1, 0, 0], { fold: [1, 2], corner: [[2, 3], [4, 3]], rs: 2, cs: 4 });
/** Side cover below its window, down to the toe. */
const SHIN = net([
  [[.015, .479, .089], [-.06, .466, .118], [-.15, .434, .148], [-.204, .419, .163], [-.264, .442, .175]],
  [[-.007, .455, .092], [-.06, .444, .12], [-.14, .418, .149], [-.2, .407, .166], [-.248, .41, .176]],
  [[-.081, .409, .1], [-.11, .405, .124], [-.15, .395, .15], [-.188, .383, .167], [-.222, .379, .178]],
  [[-.12, .368, .102], [-.136, .367, .126], [-.155, .365, .147], [-.175, .36, .166], [-.196, .355, .182]],
  [[-.137, .275, .1], [-.147, .275, .119], [-.16, .276, .134], [-.173, .28, .143], [-.185, .287, .15]],
  [[-.14, .212, .088], [-.15, .207, .097], [-.162, .202, .103], [-.173, .197, .107], [-.183, .193, .11]],
], [1, 0, 0], { fold: [1, 2], corner: [[3, 2]], rs: 2, cs: 4 });
/** Frame cover over the engine: arch from the toe to the rear seam. */
const ARCH = net([
  [[-.1395, .212, .087], [-.137, .275, .099], [-.122, .358, .101], [-.081, .409, .099], [-.007, .455, .091], [.016, .4795, .088], [.056, .5, .089], [.114, .5165, .094], [.223, .505, .12], [.303, .526, .128], [.4, .558, .131], [.474, .55, .128]],
  [[-.137, .212, .09], [-.12, .276, .105], [-.095, .352, .108], [-.052, .396, .109], [.012, .427, .108], [.048, .443, .108], [.09, .45, .11], [.147, .45, .113], [.236, .443, .12], [.306, .47, .125], [.392, .517, .126], [.468, .548, .124]],
  [[-.129, .212, .08], [-.097, .276, .09], [-.062, .341, .095], [-.02, .38, .097], [.035, .397, .099], [.085, .404, .1], [.13, .393, .101], [.18, .376, .102], [.25, .373, .104], [.31, .409, .106], [.385, .47, .11], [.46, .545, .116]],
], [1, 0, 0], { rs: 3, cs: 3 });
/** Painted flank from its front tip to the tail lamp. */
const FLANK = net([
  [[.114, .518, .094], [.2, .567, .11], [.3, .622, .12], [.363, .684, .121], [.45, .709, .12], [.55, .735, .118], [.66, .762, .111], [.79, .797, .092], [.905, .8235, .05]],
  [[.114, .5175, .096], [.206, .55, .121], [.302, .594, .135], [.376, .647, .138], [.456, .664, .138], [.552, .69, .135], [.66, .722, .127], [.765, .762, .111], [.851, .791, .087]],
  [[.1145, .517, .096], [.214, .53, .124], [.303, .561, .137], [.388, .603, .14], [.464, .607, .139], [.555, .637, .135], [.66, .676, .127], [.748, .718, .114], [.791, .755, .104]],
  [[.115, .516, .094], [.223, .506, .121], [.303, .527, .13], [.4, .558, .132], [.474, .551, .129], [.56, .586, .125], [.66, .628, .117], [.735, .656, .108], [.772, .7, .104]],
], [1, 0, 0], { rs: 3, cs: 4 });
const TAILTOP = net([[[.66, .79], [.75, .8], [.83, .812], [.907, .8245]], [[.66, .782, .06], [.75, .795, .055], [.83, .809, .045], [.907, .8245, .026]], [[.66, .762, .111], [.745, .786, .1], [.83, .806, .08], [.905, .8235, .05]]], [0, 1, 0], { middle: true, rs: 3, cs: 3 });
/** Tail lamp, front corner round to the middle. */
const RED = net([
  [[.791, .755, .104], [.85, .7905, .0865], [.886, .807, .064], [.903, .814, .035], [.906, .8155]],
  [[.771, .719, .107], [.831, .744, .097], [.872, .763, .072], [.891, .774, .038], [.896, .778]],
  [[.79, .703, .099], [.824, .703, .092], [.852, .715, .07], [.868, .728, .038], [.873, .732]],
], [.4, 0, 1], { rs: 5, cs: 4 });
const SLIM = (z: number) => lerp(.79, .955, Math.min(1, Math.max(0, (z - .08) / .28)));
/** Seat and box as measured, brought in toward the nose; `flat` lifts the shoulder of the seat. */
const slim = (p: Q[][], flat = false): Q[][] => p.map((row, i) => row.map(([z, y, x = 0], j): Q => [z, flat && i === 2 && j > 3 ? lerp(y, p[0][j][1], .42) : y, x * SLIM(z)]));
const SEAT = net(slim([
  [[.066, .672], [.069, .713], [.09, .748], [.124, .77], [.17, .778], [.263, .7775], [.343, .784], [.423, .801], [.483, .8125], [.583, .822], [.677, .83], [.757, .8355], [.79, .822]],
  [[.0665, .672, .045], [.07, .713, .048], [.092, .747, .055], [.126, .768, .066], [.17, .776, .075], [.263, .7755, .084], [.343, .782, .086], [.423, .798, .085], [.483, .809, .083], [.583, .8185, .078], [.677, .827, .068], [.757, .832, .055], [.788, .82, .045]],
  [[.075, .671, .078], [.083, .706, .085], [.106, .734, .096], [.142, .75, .107], [.185, .7565, .116], [.263, .7555, .126], [.343, .764, .129], [.423, .78, .127], [.483, .79, .124], [.583, .801, .117], [.677, .812, .105], [.75, .819, .089], [.779, .811, .073]],
  [[.084, .669, .089], [.099, .69, .098], [.125, .703, .108], [.16, .71, .118], [.2, .7125, .126], [.265, .714, .134], [.345, .729, .136], [.425, .747, .134], [.485, .76, .131], [.583, .777, .124], [.675, .794, .112], [.742, .805, .096], [.768, .803, .08]],
  [[.088, .667, .087], [.112, .667, .099], [.138, .667, .109], [.17, .667, .117], [.206, .668, .124], [.266, .672, .131], [.35, .69, .132], [.428, .709, .13], [.487, .724, .127], [.583, .748, .12], [.668, .773, .108], [.73, .79, .093], [.756, .795, .077]],
], true), [.2, 1, 0], { middle: true, rs: 3, cs: 3 });
/** Black box under the seat, middle of its front face round to the side. */
const BOX = net(slim([
  [[.083, .669], [.084, .669, .05], [.1, .669, .085], [.16, .669, .107], [.25, .671, .118], [.365, .69, .1205]],
  [[.095, .626], [.096, .626, .05], [.108, .622, .083], [.152, .614, .102], [.22, .617, .114], [.33, .645, .1205]],
  [[.117, .562], [.118, .559, .055], [.121, .548, .083], [.125, .5235, .106], [.2, .566, .121], [.3, .621, .127]],
]), [.5, 0, -1], { middle: false, rs: 3, cs: 3 });

// --- front fender and its skirts over the fork
const FENDER = net([
  [[-.789, .5655], [-.74, .5955], [-.67, .628], [-.6, .6545], [-.53, .674], [-.465, .682]],
  [[-.788, .565, .008], [-.739, .589, .021], [-.668, .6185, .031], [-.598, .643, .038], [-.529, .661, .045], [-.465, .671, .055]],
  [[-.787, .5645, .012], [-.737, .579, .035], [-.664, .599, .049], [-.592, .614, .059], [-.527, .622, .076], [-.462, .634, .086]],
  [[-.786, .564, .012], [-.735, .572, .037], [-.66, .582, .052], [-.585, .5865, .063], [-.541, .577, .08], [-.5215, .557, .093]],
], [.3, 1, 0], { fold: [2], rs: 3, cs: 3 });
const SKIRT = net([
  [[-.527, .622, .0765], [-.522, .557, .0935], [-.511, .509, .1095]],
  [[-.446, .645, .1], [-.474, .568, .1215], [-.5, .5025, .127]],
  [[-.409, .602, .1], [-.419, .555, .114], [-.446, .507, .1185]],
], [1, 0, 0], { fold: [1], rs: 4, cs: 5 });
const GUARD = net([
  [[.775, .69], [.82, .668], [.86, .61], [.9, .553], [.945, .496], [.985, .457], [1.02, .424]],
  [[.76, .69, .045], [.81, .664, .05], [.854, .604, .052], [.896, .547, .05], [.943, .491, .045], [.984, .454, .037], [1.018, .423, .02]],
  [[.66, .632, .068], [.73, .622, .068], [.785, .592, .066], [.843, .537, .062], [.9, .485, .055], [.96, .452, .044], [1.015, .422, .022]],
], [.3, 1, .6], { middle: true, rs: 3, cs: 3 });

// --- handlebar cover
const VISOR = net([
  [[-.2, 1.056], [-.235, 1.082], [-.265, 1.0905], [-.305, 1.074], [-.343, 1.0525]],
  [[-.2, 1.055, .05], [-.235, 1.078, .05], [-.265, 1.085, .05], [-.302, 1.0705, .05], [-.337, 1.0525, .05]],
  [[-.2, 1.05, .095], [-.23, 1.065, .095], [-.258, 1.0705, .095], [-.29, 1.063, .096], [-.32, 1.0515, .0975]],
  [[-.2, 1.045, .13], [-.225, 1.051, .13], [-.25, 1.0535, .13], [-.277, 1.052, .127], [-.306, 1.047, .1105]],
], [0, 1, 0], { middle: false, rs: 3, cs: 3 });
const LENS = net([
  [[-.394, .939], [-.3965, .955], [-.388, .99], [-.368, 1.022], [-.3385, 1.0505]],
  [[-.392, .941, .034], [-.394, .957, .037], [-.385, .991, .044], [-.364, 1.022, .05], [-.334, 1.0505, .054]],
  [[-.38, .9495, .06], [-.3795, .966, .07], [-.366, .998, .0825], [-.345, 1.0255, .093], [-.3175, 1.0495, .1005]],
], [0, 0, -1], { middle: true, rs: 3, cs: 3 });
const WING = net([
  [[-.2, 1.045, .13], [-.25, 1.0535, .13], [-.306, 1.047, .1105], [-.332, 1.032, .101], [-.354, 1.001, .0885], [-.375, .966, .078]],
  [[-.198, 1.043, .17], [-.245, 1.049, .168], [-.286, 1.038, .158], [-.312, 1.024, .143], [-.345, .998, .115], [-.371, .967, .0875]],
  [[-.193, 1.026, .204], [-.235, 1.031, .206], [-.266, 1.027, .2], [-.29, 1.0195, .184], [-.331, 1.004, .141], [-.372, .965, .09]],
], [.5, 1, -.4], { rs: 3, cs: 3 });
const TURN = net([
  [[-.3735, .963, .09], [-.352, .989, .117], [-.331, 1.004, .1415], [-.292, 1.0185, .184]],
  [[-.375, .96, .0925], [-.356, .975, .122], [-.336, .986, .148], [-.299, 1.004, .185]],
  [[-.374, .957, .092], [-.354, .96, .12], [-.333, .967, .151], [-.302, .989, .182]],
], [.3, 0, -1], { rs: 4, cs: 5 });
/** Below the lamps, round the end of the bar and under. */
const CHIN = net([
  [[-.394, .938], [-.38, .948, .061], [-.374, .956, .092], [-.354, .959, .121], [-.333, .966, .152], [-.301, .988, .184], [-.262, 1.002, .2065]],
  [[-.386, .928], [-.374, .934, .06], [-.362, .94, .095], [-.342, .943, .125], [-.32, .949, .155], [-.284, .96, .187], [-.243, .968, .2085]],
  [[-.352, .917], [-.345, .918, .058], [-.33, .92, .094], [-.306, .923, .125], [-.284, .929, .154], [-.25, .94, .184], [-.214, .953, .203]],
], [.2, -.4, -1], { rs: 3, cs: 3 });
/** Black column cover toward the rider. */
const COLUMN = net([
  [[-.146, .99], [-.152, .957], [-.171, .91], [-.186, .876], [-.203, .8385]],
  [[-.147, .99, .05], [-.153, .957, .048], [-.172, .91, .044], [-.187, .876, .043], [-.204, .839, .043]],
  [[-.16, .99, .085], [-.168, .957, .078], [-.188, .912, .068], [-.206, .88, .065], [-.224, .8475, .065]],
  [[-.262, .985, .1], [-.262, .945, .086], [-.272, .912, .074], [-.28, .895, .071], [-.284, .878, .071]],
], [.2, 0, 1], { middle: true, rs: 3, cs: 4 });
const RCHIN = new Net(CHIN.P, { ...CHIN.o }), R = (n: Net) => new Net(n.P, { ...n.o, side: 'r' });

// --- small shapes, for any bike of this kind
/** Smooth closed outline through a few points. */
export const round = (p: [number, number][], per = 3): [number, number][] => { const n = p.length, q = new Net([[...p.slice(-2), ...p, ...p.slice(0, 2)].map(([z, y]) => S(z, y))]); return Array.from({ length: n * per }, (_, i) => { const [, y, z] = q.at(0, 2 + i / per); return [z, y]; }); };
/** Long chain case on the left: outline [z, y] from the side, between x0 and x1, with two pressed ribs, bolts and a warning label. */
export function chainCase(k: Kit, outline: [number, number][], x0: number, x1: number, bolts: [number, number][]) {
  const z = outline.map(p => p[0]), a = Math.min(...z), b = Math.max(...z), y = outline.map(p => p[1]), lo = Math.min(...y), hi = Math.max(...y), x = x1 - .0005;
  GLOSS(k); pod(k, round(outline, low(k) ? 1 : 3), x0, x1, .012); SATIN(k); for (const v of [lo + (hi - lo) * .24, lo + (hi - lo) * .74]) k.beam([x, v, a + .05], [x, v, b - .05], .003, .004, { b: .001 });
  STEEL(k, .35, 0xc0c4c9); if (!low(k)) for (const [bz, by] of bolts) bolt(k, [x1, by, bz], [-1, 0, 0], .0068, .005); const m = (lo + hi) / 2 - .004, c = lerp(a, b, .45); on(k, Z.plain, 0xc9ccd0, .6); k.box(.0008, .024, .082, x, m, c, { b: 0 }); on(k, Z.plain, 0x26282c, .6); for (const q of [-.006, .006]) k.box(.0008, .003, .066, x - .0008, m + q, c, { b: 0 });
}
/** Turned part with its axis across the vehicle: profile [radius, x], drawn on the side `s`. */
export const turned = (k: Kit, y: number, z: number, prof: [number, number][], seg: number, s: 1 | -1 = 1) => { k.push(0, y, z, 0, 0, -s * Math.PI / 2); k.lathe(prof, low(k) ? Math.ceil(seg / 2) : seg); k.pop(); };
/** Bar of rounded section along a smooth path, `up` fixed: half widths across and along it. */
export function sweep(k: Kit, pts: V3[], w: number[], h: number[], up: V3, seg = 12, per = 3, pow = .5) {
  const path = new Net([pts]), n = (pts.length - 1) * (low(k) ? 1 : per), m = pts.length - 1, e = .02, val = (a: number[], t: number) => { const i = Math.min(m - 1, Math.floor(t)); return lerp(a[i], a[i + 1], t - i); };
  k.sheet(low(k) ? 8 : seg, whole(k, n + 2), (u, v) => {
    const q = v * (n + 2), end = q < .5 || q > n + 1.5 ? 1e-3 : 1, t = Math.min(m, Math.max(0, ((q - 1) / n) * m)), c = path.at(0, t), d = unit(sub(path.at(0, Math.min(m, t + e)), path.at(0, Math.max(0, t - e)))), sd = unit(cross(up, d)), top = cross(d, sd), a = u * Math.PI * 2 + Math.PI / 4;
    return add(add(c, sd, pw(Math.cos(a), pow) * val(w, t) * end), top, pw(Math.sin(a), pow) * val(h, t) * end);
  });
}
/** Coil spring over a rod. `r` is the coil's radius and `turns` its number of turns from a to b. */
export function spring(k: Kit, a: V3, b: V3, r: number, wire: number, turns: number) {
  if (low(k)) { turns = Math.ceil(turns / 2); wire *= 1.5; } const d = unit(sub(b, a)), x = unit(cross(d, [1, 0, 0])), y = cross(d, x), n = Math.round(turns * (low(k) ? 4 : 8));
  k.tube(Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n, q = t * turns * Math.PI * 2, p = mix3(a, b, t); return add(add(p, x, Math.cos(q) * r), y, Math.sin(q) * r); }), wire, low(k) ? 4 : 5);
}
/** Wire wheel: polished rim, crossed spokes, drum hub of radius `drum` between -w and w. */
export function wire(k: Kit, r: number, half: number, f: number, drum: number, w: number) {
  const fine = !low(k), alloy = () => STEEL(k, .2, 0xc9ccd1), hub = () => on(k, Z.plain, 0xb4b8bd, .34, .75), n = fine ? 36 : 18, foot = Math.max(.05, drum - .012);
  tyre(k, r, f, half, alloy, .02);
  hub(); turned(k, 0, 0, fine ? [[.012, -w - .006], [.02, -w - .004], [drum * .55, -w], [drum - .008, -w + .003], [drum, -w + .009], [drum, -w + .02], [drum - .012, -w + .024], [drum - .014, w - .024], [drum, w - .02], [drum, w - .009], [drum - .008, w - .003], [drum * .62, w], [drum * .56, w - .004], [.026, w + .001], [.022, w + .008], [.012, w + .009]] : [[.012, -w - .004], [drum, -w + .004], [drum, w - .004], [.02, w + .005]], 30);
  if (fine) { on(k, Z.plain, 0x6d7176, .4, .7); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; k.cyl([w - .003, Math.cos(a) * drum * .84, Math.sin(a) * drum * .84], [w + .0015, Math.cos(a) * drum * .84, Math.sin(a) * drum * .84], .0034, .003, 5); } }
  STEEL(k, .3, 0xb9bdc2); for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, lace = i % 4 < 2 ? 1 : -1, a = (i / n) * Math.PI * 2, b = a - lace * .62, p: V3 = [s * (w - .014), Math.cos(b) * foot, Math.sin(b) * foot], q: V3 = [s * half * .16, Math.cos(a) * (f - .0135), Math.sin(a) * (f - .0135)];
    k.cyl(p, q, fine ? .0013 : .0018, undefined, fine ? 5 : 4, false); if (fine) k.cyl(mix3(p, q, .93), q, .0024, .0026, 5, false);
  }
}

// --- lettering ----------------------------------------------------------------------------------------------------------------------
/** The part of the side view that holds the flank's graphics: z from, y from (top), z to, y to; and its places in the picture, left and right of the bike. */
const AT: Box = [.135, .775, .735, .525], ART: Record<'l' | 'r', Box> = { l: [.002, .002, .998, .417], r: [.002, .421, .998, .836] };
const TAG = { name: [.002, .85, .5, .93], nose: [.51, .85, .85, .93], leaf: [.86, .85, .998, .95], rear: [.002, .945, .3, .985] } satisfies Record<string, Box>;
function wrapArt(k: Kit) {
  const n = FLANK, H = low(k) ? [7, 14] : [13, 26], place = (r: number, c: number): V3 => add(n.at(r, c), n.normal(r, c), .0011);
  for (const s of ['l', 'r'] as const) { const b = ART[s], g = s === 'l' ? -1 : 1, id: number[][] = []; k.fresh1();
    for (let i = 0; i <= H[0]; i++) { id.push([]); for (let j = 0; j <= H[1]; j++) { const r = (i / H[0]) * 3, c = .2 + (j / H[1]) * 6.6, p = place(r, c), q = n.normal(r, c), u = (p[2] - AT[0]) / (AT[2] - AT[0]), v = (p[1] - AT[1]) / (AT[3] - AT[1]); id[i].push(u < 0 || u > 1 || v < 0 || v > 1 ? -1 : k.v(p[0] * g, p[1], p[2], q[0] * g, q[1], q[2], lerp(b[0], b[2], g < 0 ? u : 1 - u), lerp(b[1], b[3], v))); } }
    const flip = (g < 0) !== !!n.o.flip; for (let i = 0; i < H[0]; i++) for (let j = 0; j < H[1]; j++) { const q = [id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]]; if (q.includes(-1)) continue; if (flip) k.quad(q[0], q[1], q[2], q[3]); else k.quad(q[0], q[3], q[2], q[1]); }
  }
}
/** Large open alpha in outline, millimetres, in reading direction. */
const BIG = [[[30, 6], [78, 0], [108, 13], [140, 11], [129, 33], [155, 31], [164, 9], [251, 13], [242, 29], [188, 53]], [[10, 59], [20, 31], [67, 20], [90, 26], [80, 42], [125, 49]]];
/** The matte black carries white graphics with a blue edge, all others gold ones. */
const NIGHT = 0x26272a;
function letters(g: CanvasRenderingContext2D, size: number, pale = false, body = 0) {
  g.clearRect(0, 0, size, size); const night = body === NIGHT, ink = pale ? '#17181b' : '#f2f4f6', gold = night ? '#eef1f5' : pale ? '#c4842a' : '#e2b04c', edge = night ? '#2f6fd0' : pale ? '#8c9096' : '#7d5312', deep = night ? '#1d4c9c' : '#141210', M = 1000;
  for (const right of [false, true]) {
    const c = right ? ART.r : ART.l, X = (z: number) => (z - AT[0]) * M, Y = (y: number) => (AT[1] - y) * M;
    g.save(); g.beginPath(); g.rect(c[0] * size, c[1] * size, (c[2] - c[0]) * size, (c[3] - c[1]) * size); g.clip(); g.translate((right ? c[2] : c[0]) * size, c[1] * size); { const k = ((c[2] - c[0]) * size) / ((AT[2] - AT[0]) * M), ky = ((c[3] - c[1]) * size) / ((AT[1] - AT[3]) * M); g.scale(right ? -k : k, ky); }
    /** Gold band that runs with the panel, `w` wide in the middle and thin at its ends. */
    const band = (p: number[][], w: number, col: string) => { const n = new Net([p.map(([z, y]): V3 => [X(z), Y(y), 0])]), m = 40, a: number[][] = [], b: number[][] = []; for (let i = 0; i <= m; i++) { const t = (i / m) * n.C, q = n.at(0, t), d = unit(sub(n.at(0, Math.min(n.C, t + .05)), n.at(0, Math.max(0, t - .05)))), h = (w / 2) * (.22 + .78 * Math.sin((Math.PI * i) / m) ** 1.5); a.push([q[0] - d[1] * h, q[1] + d[0] * h]); b.unshift([q[0] + d[1] * h, q[1] - d[0] * h]); } poly(g, [...a, ...b], col); };
    const LOW = [[0.684, 0.708], [0.642, 0.691], [0.591, 0.680], [0.556, 0.662], [0.525, 0.630], [0.482, 0.610], [0.412, 0.589], [0.348, 0.568]], TOP = [[0.616, 0.721], [0.533, 0.699], [0.405, 0.666], [0.341, 0.646], [0.308, 0.625], [0.282, 0.601]], TIP = [[0.243, 0.577], [0.200, 0.562], [0.152, 0.538]];
    band(LOW.map(([z, y]) => [z, y - .0016]), 9.5, edge); band(LOW, 9, gold); band(TOP.map(([z, y]) => [z, y - .0012]), 6, edge); band(TOP, 5.6, gold); band(TIP, 3, gold);
    /** Lettering reads forward on both sides: along the panel from its front end on the left, from its rear end on the right. */
    const text = (z: number, y: number, deg: number, len: number, f: () => void) => { g.save(); g.translate(X(z), Y(y)); g.rotate((-deg * Math.PI) / 180); if (right) { g.translate(len, 0); g.scale(-1, 1); } f(); g.restore(); };
    text(.243, .5885, 18.5, 251, () => { g.lineJoin = 'round'; g.lineCap = 'butt'; for (const [col, w, o] of [[edge, 6.6, 1.2], [gold, 5.8, 0]] as const) { g.strokeStyle = col; g.lineWidth = w; for (const p of BIG) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + o, y + o) : g.moveTo(x + o, y + o))); g.stroke(); } } });
    text(.457, .664, 16, 266, () => {
      g.strokeStyle = deep; word(g, 'WAVE', -1.8, -1.8, 23.6, 36.6, 9.4, .4); g.strokeStyle = gold; word(g, 'WAVE', 0, 0, 20, 36, 5.4, .4);
      g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [col, w] of [[deep, 12.5], [gold, 8], [deep, 1.5]] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(264, 4); g.lineTo(251, 5.5); g.bezierCurveTo(243, 8, 236, 15, 226, 18.5); g.bezierCurveTo(214, 22, 199, 22.5, 187, 21); g.bezierCurveTo(173, 19, 172, 12, 181, 6.5); g.bezierCurveTo(191, 1, 214, 0, 224, 5); g.bezierCurveTo(234, 10, 240, 20, 250, 21); g.lineTo(264, 21); g.stroke(); }
    }); g.restore();
  }
  const box = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  // name on the side cover: black with a light edge, so that it reads on silver and on dark grey
  box(TAG.name, 116, () => { g.strokeStyle = 'rgba(255,255,255,.8)'; word(g, 'HONDA', 3.5, 2, 15.4, 18.3, 5.4, 0, 2.4); g.strokeStyle = '#0d0e10'; word(g, 'HONDA', 3, 1.5, 15, 18.3, 4.3, 0, 2.2); });
  box(TAG.nose, 100, () => { g.strokeStyle = ink; word(g, 'HONDA', 3, 3, 16, 16.4, 4.2, 0, 2); }); box(TAG.rear, 100, () => { g.strokeStyle = '#cfd3d8'; word(g, 'HONDA', 3, 1, 11, 16.4, 3.4, 0, 2); });
  box(TAG.leaf, 100, h => { g.save(); g.scale(1, h / 72); g.fillStyle = pale ? '#2a2c30' : '#c8ccd2'; g.beginPath(); g.moveTo(3, 68); g.quadraticCurveTo(22, 14, 90, 3); g.quadraticCurveTo(100, 36, 62, 54); g.quadraticCurveTo(36, 66, 3, 68); g.fill(); g.strokeStyle = pale ? '#e9ebee' : '#23262b'; g.lineWidth = 3; for (const y of [16, 30, 44]) { g.beginPath(); g.moveTo(24, 66 - (44 - y) * .3); g.quadraticCurveTo(44, y + 12, 88, y - 4); g.stroke(); } g.strokeStyle = gold; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 52); g.quadraticCurveTo(50, 36, 78, 28); g.stroke(); g.restore(); });
}

// --- the bike -----------------------------------------------------------------------------------------------------------------------
export function wave(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(3), glass = K(4), st = K(5), fine = detail > .6, shade = (y: number) => lerp(.45, 1, Math.min(1, Math.max(0, (y - .06) / .4)));
  k.aoFn = (x, y, z) => shade(y) * (Math.abs(x) < .085 && y > .2 && y < .66 && z > -.34 && z < .5 ? .62 : 1);
  bodywork(k, fine); engine(k, fine); rear(k, fine);
  const at = new THREE.Vector3(...HEAD), inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(at).invert();
  st.aoFn = (_, y) => shade(y + .9); st.pushM(inv); steering(st, fine); st.pop();
  const D = K(8); D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); wrapArt(D);
  const on2 = (n: Net, r: number, c: number, x: number): V3 => { const s = Math.sign(x) || 1, p = n.at(r, c), q = n.normal(r, c); return [(p[0] + q[0] * .0014) * s, p[1] + q[1] * .0014, p[2] + q[2] * .0014]; };
  for (const g of [1, -1]) badge(D, TAG.name, (u, v) => { const t = g > 0 ? 1 - u : u, q = rc(COVER, lerp(-.317, -.207, t), .6125 - t * .009 - v * .0186) ?? [1.8, 1.5]; return on2(COVER, q[0], q[1], g); }, 6, 2);
  badge(D, TAG.nose, (u, v) => { const x = (.5 - u) * 2; return on2(NOSE, Math.abs(x) * .98, 4.93 - v * .4 - Math.abs(x) * .1, x); }, 8, 2);
  badge(D, TAG.leaf, (u, v) => on2(LEG, lerp(.2, 1.9, u), lerp(2.0, 3.35, v) - .5 * u, -1), 5, 4);
  badge(D, TAG.rear, (u, v) => { const p = RED.at(2, 4); return [(u - .5) * .075, p[1] - .024 - v * .014, p[2] - .002 + v * .003]; }, 1, 1);
  const w = [K(6), K(7)]; wire(w[0], RF, .034, .2245, .083, .05); wire(w[1], RR, .039, .2265, .075, .058);
  return { body: k, glass, stand: sideStand(K(10), [-.1, .195, .1], -.245, .02, [-.12, -.16, 1]), steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, each: true, draw: letters }] };
}

function bodywork(k: Kit, fine: boolean) {
  const accent = () => on(k, Z.accent, 0xffffff, .38, .35);
  PAINT(k); draw(k, NOSE); panel(k, LEG, 'tb', .018); DARK(k); line(k, LEG, [[.02, .4], [.02, 2], [.02, 4], [.02, 5.6]], .003, .0006);
  MATT(k); panel(k, INNER, 't', .02); draw(k, SPINE);
  accent(); panel(k, COVER, 'b', .024); panel(k, SHIN, 't', .024);
  STEEL(k, .3, 0xc2c6cb); line(k, SHIN, [[.1, .15], [.1, 1], [.1, 2], [.1, 3], [.09, 3.8]], .0065, .0012); line(k, COVER, [[2.95, .4], [2.95, 2], [2.95, 3], [2.95, 4], [2.95, 5.6]], .004, .001);
  // recess round the window
  accent(); { const o: V3[] = [[.106, .482, -.014], [.138, .541, -.1], [.152, .552, -.133], [.164, .538, -.163], [.172, .487, -.215], [.176, .443, -.264], [.163, .419, -.204], [.148, .434, -.15], [.118, .466, -.06], [.106, .482, -.014]], h: V3[] = [[.088, .481, -.088], [.102, .508, -.13], [.11, .521, -.155], [.115, .512, -.17], [.125, .48, -.205], [.132, .452, -.246], [.128, .44, -.215], [.118, .445, -.175], [.1, .465, -.12], [.088, .481, -.088]]; pair(k, () => { for (const [i0, i1] of [[0, 2], [2, 5], [5, 6], [6, 9]]) { const n = i1 - i0, at = (p: V3[], u: number) => { const i = Math.min(n - 1, Math.floor(u * n)); return mix3(p[i0 + i], p[i0 + i + 1], u * n - i); }; k.sheet(whole(k, n), whole(k, 1), (u, v) => mix3(add(at(o, u), [-.012, 0, 0]), at(h, u), v)); k.sheet(whole(k, n), whole(k, 1), (u, v) => add(at(h, u), [-.022 * v, 0, 0])); } }); }
  MATT(k); panel(k, ARCH, 'b', .02); DARK(k); line(k, ARCH, [[.03, .1], [.03, 2], [.03, 4], [.03, 5]], .0032, .0006); line(k, SPINE, [[2.96, .4], [2.96, 2], [2.96, 3.9]], .003, .0008);
  // screws of the side cover
  pair(k, () => { for (const [n, r, c, q] of [[COVER, 1.1, 1.25, .009], [SHIN, 4.75, 2, .0115]] as const) { const p = n.at(r, c), d = n.normal(r, c); GLOSS(k).cyl(p, add(p, d, .003), q, q * .9, 14); STEEL(k, .4, 0x55585c).cyl(add(p, d, .003), add(p, d, .0042), q * .55, q * .5, 6); } });
  PAINT(k); panel(k, FLANK, 'tb', .02); draw(k, TAILTOP); DARK(k); line(k, FLANK, [[.03, .3], [.03, 1.5], [.03, 2.9]], .003, .0006); line(k, FLANK, [[2.97, .3], [2.97, 2], [2.97, 3.8]], .003, .0006);
  MATT(k); draw(k, BOX); DARK(k); for (const [z0, y0, z1, y1, w] of [[.2, .62, .62, .72, .085], [.6, .7, .82, .75, .07]] as const) k.beam([0, y0, z0], [0, y1, z1], w * 2, .06, { b: .01 });
  on(k, Z.plain, 0x1d1e20, .74); draw(k, SEAT); lip(k, SEAT, 'b', .02, .004); on(k, Z.plain, 0x0c0c0d, .8); line(k, SEAT, [[3.25, .5], [3.25, 3], [3.25, 6], [3.25, 9], [3.25, 11.4]], .003, .0006);
  // tail lamp: red, with a clear indicator let into each corner
  on(k, Z.plain, 0x7a080d, .1); panel(k, RED, 'tb', .012); on(k, Z.plain, 0x2c0305, .15); lay(k, RED, [[.42, .42], [.5, 1.84], [1.5, 1.62], [1.3, .36]], .0014, [6, 4]);
  // clear lens: three facets of the reflector, and the bulb's amber behind them
  for (const [c, q] of [[0x8f969c, [[.52, .52], [.58, 1.72], [.86, 1.68], [.8, .5]]], [0xc3c9cd, [[.81, .5], [.87, 1.68], [1.14, 1.62], [1.06, .48]]], [0x767d83, [[1.07, .48], [1.15, 1.62], [1.42, 1.54], [1.24, .44]]]] as [number, [number, number][]][]) lay(on(k, Z.plain, c, .1, .5), RED, q, .0026, [5, 1]);
  on(k, Z.turn, 0x8a5a2c, .2); for (const g of [1, -1]) { const p = RED.at(.95, 1.08), n = RED.normal(.95, 1.08), m: V3 = [n[0] * g, n[1], n[2]], q: V3 = [p[0] * g, p[1], p[2]]; k.cyl(add(q, m, .002), add(q, m, .0042), .0065, .0045, 10); } on(k, Z.tail, 0x5c0509, .15); line(k, RED, [[1.0, 2.5], [1.03, 3.2], [1.04, 4]], .008, .0014);
  // black lining behind the shield, and the flap that keeps the wheel's dirt off the engine
  const house = (v: number): V3 => { const c = v * 7.6 + 6.4; return LEG.at(.02, Math.min(14, c)); };
  DARK(k).sheet(14, 10, (u, v) => { const s = u * 2 - 1, e = house(v), t = Math.pow(Math.abs(s), 2.4), y = lerp(.7, .3, v); return [e[0] * s * .995, lerp(y, e[1], t), lerp(lerp(-.345, -.235, v), e[2] + .004, t)]; });
  MATT(k); { const f = new Net([[S(-.405, .55), S(-.372, .47), S(-.342, .4), S(-.316, .33), S(-.299, .262), S(-.288, .19)]]); k.sheet(10, 10, (u, v) => { const s = u * 2 - 1, p = f.at(0, v * 5), a = Math.abs(s); return [s * lerp(.088, .055, v * v), p[1], p[2] - .022 * Math.pow(a, 5)]; }, { two: true, thick: .003 }); }
  DARK(k).sheet(10, 2, (u, v) => { const s = u * 2 - 1, a = INNER.at(.05, Math.abs(s) * 2.9), q = Math.sign(s) || 1; return mix3([a[0] * q, a[1] - .004, a[2]], [s * .124, .83 + .03 * (1 - Math.abs(s)), -.345], v); }, { two: true });
  // key switch on the right, bag hook in the middle
  { const p = INNER.at(.75, 2.25), n = INNER.normal(.75, 2.25), up = unit(sub(INNER.at(.2, 2.25), p)), o: [number, number][] = Array.from({ length: fine ? 20 : 8 }, (_, i) => { const a = ((i + .5) / (fine ? 20 : 8)) * Math.PI * 2; return [Math.cos(a) * .0135, Math.sin(a) * .0135 + Math.sign(Math.sin(a) + 1e-9) * .018]; }); k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(...unit(cross(up, n))), new THREE.Vector3(...up), new THREE.Vector3(...n)).setPosition(...add(p, n, .001))); GLOSS(k).poly(o.map(([x, y]) => [x * 1.28, y * 1.13]), .004, { b: .001 }); STEEL(k, .3, 0xaeb2b7).poly(o, .008, { b: .0012 }); BLACK(k, .3).cyl([0, .012, .003], [0, .012, .0062], .0095, .009, 14); DARK(k).box(.0024, .011, .0012, 0, .012, .0064, { b: 0 }); if (fine) GLOSS(k).cyl([0, -.017, .003], [0, -.017, .006], .006, .0056, 6); k.pop(); }
  { const h = INNER.at(0, 2.4); BLACK(k, .4); k.box(.034, .03, .01, 0, h[1], h[2] + .003, { b: .003 }); k.tube(curve([[0, h[1] + .004, h[2] + .006], [0, h[1] - .004, h[2] + .022], [0, h[1] + .012, h[2] + .03], [0, h[1] + .02, h[2] + .028]], k), .004, 8, true); }
  // the frame's own tube, seen through the windows
  BLACK(k, .45).tube(curve([[0, .84, -.26], [0, .7, -.225], [0, .565, -.12], [0, .5, .0], [0, .5, .15], [0, .58, .36]], k), .024, 12);
}

// --- engine of a small lying single, in pieces that other bikes can use; `metal` chooses the surface
type Surface = (k: Kit) => Kit;
const METAL: Surface = k => on(k, Z.plain, 0x5f6367, .36, .7), CASE = (k: Kit) => on(k, Z.plain, 0x4b4e52, .4, .65);
/** Cylinder lying forward with its fins and head. */
export function barrel(k: Kit, fine: boolean, metal: Surface) {
  metal(k); if (fine) for (let i = 0; i < 7; i++) { const z = -.062 - i * .0125; k.box(.125 - (i % 2) * .004, .112, .0045, 0, .315 + i * .001, z, { b: .001 }); } k.box(.088, .084, .1, 0, .317, -.1, { b: .01 }); k.box(.12, .115, .07, 0, .325, -.185, { b: .016 }); k.box(.098, .075, .03, 0, .33, -.23, { b: .012 });
  BLACK(k, .5); k.cyl([-.07, .335, -.185], [.07, .335, -.185], .034, .034, 16); STEEL(k, .35); for (const x of [-.045, .045]) for (const y of [.285, .365]) k.cyl([x, y, -.244], [x, y, -.25], .006, .0055, 6);
}
/** Throttle body, inlet and air pipe behind the window. */
export function intake(k: Kit, metal: Surface) {
  metal(k); k.tube(curve([[0, .37, -.185], [.004, .42, -.19], [.008, .452, -.165], [.012, .46, -.13]], k), .019, 12); k.box(.085, .05, .055, .01, .465, -.18, { b: .009 }); k.cyl([.05, .468, -.2], [.074, .468, -.2], .016, .015, 14); STEEL(k, .3); k.cyl([.074, .468, -.2], [.078, .468, -.2], .007, .007, 6); BLACK(k, .5); k.tube(curve([[.012, .462, -.14], [.01, .47, -.08], [0, .46, -.01], [0, .45, .08]], k), .026, 12); k.tube(curve([[.045, .49, -.17], [.055, .53, -.19], [.03, .6, -.21]], k), .0045, 6);
}
/** Right side: broad cover, domed clutch lid with its rays, bolts. */
export function clutch(k: Kit, fine: boolean, metal: Surface) {
  metal(k); pod(k, round([[.162, .285], [.15, .33], [.118, .358], [.05, .368], [-.01, .364], [-.045, .337], [-.058, .295], [-.05, .245], [-.018, .213], [.045, .203], [.105, .212], [.148, .238]], fine ? 3 : 1), .05, .092, .014);
  turned(k, .293, .008, [[.077, .088], [.077, .096], [.073, .101], [.06, .1035], [.043, .105], [.041, .1085], [.036, .112], [.02, .114], [.0001, .1145]], 28);
  if (fine) { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + .5; k.cyl([.1035, .293 + Math.cos(a) * .043, .008 + Math.sin(a) * .043], [.099, .293 + Math.cos(a) * .073, .008 + Math.sin(a) * .073], .0028, .002, 5); } for (const s of [-.02, 0, .02]) k.box(.0015, .004, .01, .1145, .293, .008 + s * .8, { b: 0 }); }
  STEEL(k, .35, 0xa9adb2); if (fine) for (const [z, y] of [[.155, .285], [.118, .352], [.02, .366], [-.047, .33], [-.052, .25], [-.012, .217], [.06, .207], [.135, .23], [.09, .292]] as const) bolt(k, [.09, y, z], [1, 0, 0], .0062, .006);
}
/** Foot rests of the rider at [z, y] on their bar under the engine, which lies at the height `bar`. */
export function pegs(k: Kit, fine: boolean, z = .07, y = .262, bar = .184) {
  BLACK(k, .45); pair(k, () => { k.tube(curve([[.066, bar + .002, .2], [.066, bar, .1], [.066, bar, -.06], [.064, bar + .006, -.13], [.05, bar + .031, -.17]], k), .0115, 10, true); k.tube(curve([[.066, bar - .008, z + .018], [.12, bar - .012, z + .022], [.155, bar + .006, z + .02], [.172, y - .027, z + .008], [.178, y, z + .002]], k), .0115, 10); });
  pair(k, () => { RUBBER(k).cyl([.178, y, z], [.262, y, z], .0205, .0205, 16); if (fine) for (let i = 0; i < 6; i++) k.cyl([.186 + i * .0125, y, z], [.192 + i * .0125, y, z], .0225, .0225, 14); BLACK(k, .4).cyl([.262, y, z], [.266, y, z], .022, .019, 16); });
}
/** Kick starter: hub low on the right cover, arm back and up, tread folded along the bike. */
export function kicker(k: Kit, arm: Surface = q => BLACK(q, .4)) {
  STEEL(k, .4, 0x8b8f94).cyl([.09, .245, .15], [.118, .245, .15], .0155, .014, 16); arm(k); sweep(k, [[.112, .245, .15], [.117, .248, .19], [.121, .268, .213], [.126, .32, .235], [.132, .372, .259]], [.0095, .0085, .008, .0075, .0085], [.0105, .0105, .0095, .0085, .009], [0, .5, -1], 10); RUBBER(k).cyl([.14, .377, .262], [.143, .397, .192], .0095, .0095, 12); STEEL(k, .35); bolt(k, [.118, .245, .15], [1, 0, 0], .0075, .004);
}
function engine(k: Kit, fine: boolean) {
  // crankcase
  CASE(k); pod(k, round([[.18, .33], [.15, .37], [.06, .385], [-.04, .365], [-.06, .3], [-.05, .225], [0, .2], [.12, .195], [.19, .22]], fine ? 2 : 1), -.06, .06, .012);
  barrel(k, fine, METAL); intake(k, METAL); clutch(k, fine, METAL); pegs(k, fine); kicker(k);
  // left side: generator cover with its light triangular line, sprocket cover
  CASE(k); pod(k, round([[.075, .335], [.045, .372], [-.005, .378], [-.045, .352], [-.066, .3], [-.052, .245], [-.015, .222], [.035, .226], [.068, .262]], fine ? 3 : 1), -.05, -.102, .016); STEEL(k, .35, 0xb5b9be); k.tube([[-.1035, .355, -.02], [-.1035, .36, .035], [-.1035, .345, .045], [-.1035, .245, .012], [-.1035, .243, .002], [-.1035, .322, -.048], [-.1035, .342, -.042], [-.1035, .355, -.02]], .0024, 5); CASE(k); turned(k, .3, .004, [[.036, .1], [.034, .1055], [.0001, .107]], 24, -1);
  BLACK(k, .42); pod(k, round([[.2, .24], [.205, .33], [.17, .372], [.09, .375], [.07, .32], [.07, .25], [.1, .225], [.16, .22]], fine ? 2 : 1), -.05, -.092, .012); STEEL(k, .35); if (fine) for (const [z, y] of [[-.02, .368], [.055, .35], [-.05, .27], [.02, .232]] as const) bolt(k, [-.1, y, z], [-1, 0, 0], .006, .006); bolt(k, [-.09, .35, .12], [-1, 0, 0], .006, .006);
  // exhaust: out under the head, round to the right, into the silencer
  STEEL(k, .22, 0xc3c6ca).tube(curve([[.0, .272, -.19], [.012, .225, -.165], [.045, .18, -.1], [.082, .156, -.02], [.098, .152, .06], [.106, .155, .16], [.128, .178, .23], [.148, .213, .285]], k), t => (t < .12 ? .016 : .0145), 14); k.cyl([0, .29, -.19], [0, .262, -.19], .026, .024, 16);
  // brake pedal on the right, rocking gear pedal on the left
  STEEL(k, .32, 0xaeb2b7); sweep(k, [[.118, .238, .115], [.138, .246, .06], [.17, .262, .005], [.2, .272, -.035]], [.0075, .0075, .0075, .0075], [.004, .004, .004, .004], [0, 1, 0], 8); BLACK(k, .5).box(.06, .011, .032, .214, .2765, -.047, { b: .003 });
  STEEL(k, .3, 0xb9bdc2).tube(curve([[-.13, .258, -.098], [-.138, .244, -.07], [-.142, .235, -.01], [-.142, .236, .06], [-.142, .262, .12], [-.138, .292, .165]], k), .0062, 8); k.cyl([-.09, .238, .075], [-.148, .238, .075], .011, .011, 12); RUBBER(k).cyl([-.128, .262, -.1], [-.186, .262, -.1], .0115, .0115, 12); k.cyl([-.132, .296, .168], [-.188, .296, .168], .011, .011, 12);
  // battery box and cables in the shadow under the cover
  DARK(k); k.box(.13, .1, .13, 0, .42, .3, { b: .012 }); k.box(.12, .08, .1, 0, .42, .15, { b: .01 }); BLACK(k, .5).cyl([-.1, .3, .208], [.1, .3, .208], .03, .03, 20); STEEL(k, .35, 0xb5b9be); for (const s of [1, -1]) k.cyl([s * .1, .3, .208], [s * .106, .3, .208], .0135, .0125, 6);
}

/** Middle of the silencer from its mouth to its end: [z, y, x, half width, half height]. */
const PIPE = [[.268, .212, .148, .021, .021], [.315, .229, .152, .027, .029], [.39, .256, .156, .034, .039], [.5, .294, .158, .039, .045], [.63, .3365, .158, .041, .047], [.74, .371, .157, .04, .0465], [.798, .3885, .156, .037, .0435]];
/** Silencer along `PIPE` with its closed end; gives the tools to lay a shield on it. */
export function muffler(k: Kit, fine: boolean, PIPE: number[][]) {
  const path = new Net([PIPE.map(p => S(p[0], p[1], p[2]))]), dir = unit(sub(path.at(0, 6), path.at(0, 1))), up = unit(cross(dir, [1, 0, 0])), n = PIPE.length - 1;
  const spot = (t: number, a: number, off = 0): V3 => { const i = Math.min(n - 1, Math.floor(t)), f = t - i, c = path.at(0, t); return add([c[0] + pw(Math.cos(a), .75) * (lerp(PIPE[i][3], PIPE[i + 1][3], f) + off), c[1], c[2]], up, pw(Math.sin(a), .75) * (lerp(PIPE[i][4], PIPE[i + 1][4], f) + off)); }, D = Math.PI / 180;
  SATIN(k).sheet(fine ? 24 : 16, fine ? 14 : 12, (u, v) => spot(v * n, u * Math.PI * 2)); { const e = path.at(0, n); k.sheet(20, 4, (u, v) => { const q = spot(n, -u * Math.PI * 2), r = [1, .93, .6, .4, .001][Math.round(v * 4)], o = [0, .008, .01, .002, .002][Math.round(v * 4)]; return add(mix3(e, q, r), dir, o); }); STEEL(k, .35, 0x8b8e92).cyl(add(e, dir, -.01), add(e, dir, .016), .0135, .0135, 16); DARK(k).cyl(add(e, dir, .0162), add(e, dir, .0166), .0115, .0115, 14); }
  /** Sheet over the silencer from angle a0 to a1 (degrees, 0 outward) and from t0 to t1 along it, `off` above it, cut to a point in front. */
  const shell = (a0: number, a1: number, t0: number, t1: number, off: number, cut = 0) => k.sheet(whole(k, fine ? 10 : 5), whole(k, fine ? 18 : 6), (u, v) => { const e = Math.min(1, Math.min(u, 1 - u) * 9), z0 = t0 + cut * Math.abs(u - .5) * 2; return spot(lerp(z0, t1, v), lerp(a0, a1, u) * D, lerp(off - .004, off, Math.sqrt(e))); });
  return { spot, shell };
}
function silencer(k: Kit, fine: boolean) {
  const { spot, shell } = muffler(k, fine, PIPE), D = Math.PI / 180;
  // the shield: two bright bands with a dark one sunk between them
  STEEL(k, .1, 0xe2e4e7); shell(-72, 78, .75, 5.96, .0065, .35); SATIN(k); shell(-13, 5, 2.35, 5.72, .0078, .5); shell(6, 22, 1.45, 2.2, .0078, -.2);
  for (const t of [3.0, 4.72]) { const p = spot(t, 6 * D, .006); STEEL(k, .15, 0xdadde1).cyl(p, add(p, [1, .05, 0], .005), .0125, .0115, 18); STEEL(k, .4, 0x8d9196).cyl(add(p, [1, .05, 0], .005), add(p, [1, .05, 0], .008), .006, .0055, 6); }
}
function rear(k: Kit, fine: boolean) {
  silencer(k, fine);
  // swing arm, chain case, chain tensioners
  BLACK(k, .45); pair(k, () => bar(k, [[.205, .3, .084, .014, .024], [.36, .296, .088, .012, .021], [.56, .289, .092, .011, .018], [.655, .287, .092, .009, .018]], 12, .4));
  chainCase(k, [[.189, .3], [.194, .232], [.222, .206], [.31, .205], [.43, .198], [.55, .187], [.645, .188], [.704, .22], [.728, .285], [.704, .35], [.63, .386], [.53, .389], [.4, .385], [.24, .384], [.197, .362]], -.084, -.118, [[.215, .295], [.29, .353], [.285, .25], [.6, .232], [.655, .34]]);
  SATIN(k); k.beam([-.119, .333, .235], [-.119, .333, .69], .003, .004, { b: .001 }); k.beam([-.119, .238, .22], [-.119, .232, .67], .003, .004, { b: .001 }); STEEL(k, .35, 0xc0c4c9); for (const [z, y] of [[.21, .295], [.29, .353], [.285, .25], [.6, .232], [.655, .34]] as const) bolt(k, [-.118, y, z], [-1, 0, 0], .0068, .005); on(k, Z.plain, 0xc9ccd0, .6); k.box(.0008, .024, .082, -.1184, .283, .43, { b: 0 }); on(k, Z.plain, 0x26282c, .6); for (const y of [.277, .289]) k.box(.0008, .003, .066, -.1192, y, .43, { b: 0 });
  STEEL(k, .3); for (const s of [1, -1]) { k.cyl([s * .1, .288, RZ], [s * .134, .288, RZ], .0085, .0085, 10); k.cyl([s * .12, .288, RZ], [s * .13, .288, RZ], .0145, .014, 6); k.cyl([s * .108, .288, RZ + .01], [s * .108, .285, RZ + .085], .004, .004, 6); }
  // rear brake: rod, arm and stay on the right, drum plate behind the silencer
  on(k, Z.plain, 0xa4a8ad, .38, .7); turned(k, RR, RZ, [[.07, .056], [.071, .066], [.05, .073], [.02, .078], [.012, .078]], 26); BLACK(k, .5); k.beam([.078, .215, .575], [.086, .188, .59], .006, .02, { b: .002 }); STEEL(k, .3); k.cyl([.088, .19, .59], [.1, .195, .17], .0032, .0032, 6); k.cyl([.08, .24, .655], [.09, .225, .36], .005, .005, 6);
  // shocks
  pair(k, () => { const a: V3 = [.124, .585, .518], b: V3 = [.122, .302, .616], p = (t: number) => mix3(a, b, t); STEEL(k, .2, 0xc7cace).cyl(a, b, .0075, .0075, 10); STEEL(k, .28, 0xb9bdc2); k.cyl(p(.0), p(.13), .0145, .021, 16); k.cyl(p(.86), p(.9), .024, .017, 16); k.cyl(p(.6), p(.88), .0125, .0125, 12); k.cyl(add(b, [-.016, 0, 0]), add(b, [.014, 0, 0]), .0155, .0155, 14); k.cyl(add(a, [-.02, 0, 0]), add(a, [.012, 0, 0]), .015, .015, 14); STEEL(k, .18, 0xd6d9dd); spring(k, p(.12), p(.36), .0225, .0036, 6); spring(k, p(.36), p(.87), .0245, .0036, 5.5); });
  // passenger's foot rests on forked silver arms
  pair(k, () => { on(k, Z.plain, 0xb9bdc2, .34, .7); const hub: V3 = [.142, .37, .438]; sweep(k, [[.088, .5, .372], [.126, .425, .41], hub], [.008, .008, .012], [.011, .01, .013], [1, 0, 0], 10, 2); sweep(k, [[.086, .458, .318], [.122, .41, .388], hub], [.008, .008, .012], [.011, .01, .013], [1, 0, 0], 10, 2); k.beam([.126, .425, .405], [.128, .43, .478], .006, .008, { b: .002 }); k.cyl(add(hub, [-.012, 0, 0]), add(hub, [.022, 0, 0]), .012, .011, 12); RUBBER(k); sweep(k, [[.163, .356, .443], [.165, .394, .468], [.166, .432, .496]], [.0095, .011, .0095], [.0135, .0155, .0135], [1, 0, 0], 10, 2); });
  // grab rail: one hoop round the back of the seat
  { SATIN(k); const H: V3[] = [[.121, .744, .598], [.124, .769, .65], [.121, .802, .712], [.111, .833, .772], [.088, .856, .822], [.05, .8665, .848], [0, .8685, .855]], full = [...H, ...H.slice(0, -1).reverse().map(([x, y, z]): V3 => [-x, y, z])], w = [.007, .0095, .0105, .0115, .013, .0145, .015], h = [.011, .0145, .0155, .0145, .012, .0095, .0085]; sweep(k, full, [...w, ...w.slice(0, -1).reverse()], [...h, ...h.slice(0, -1).reverse()], [0, .9, -.35], 12, 3); MATT(k); pair(k, () => k.beam([.1, .757, .67], [.108, .8, .725], .016, .02, { b: .004 })); }
  // mudguard, plate and reflector
  MATT(k); panel(k, GUARD, 'b', .008); DARK(k); draw(k, GUARD, { off: -.006 }); pair(k, () => k.sheet(3, 2, (u, v) => { const a = GUARD.at(2, u * 1.4), b: V3 = [.1, lerp(.63, .69, u), lerp(.66, .78, u)]; return mix3(a, b, v); }));
  { const a: V3 = [0, .652, .858], b: V3 = [0, .536, .936], n = unit([0, b[2] - a[2], a[1] - b[1]]), y = unit(sub(a, b)), c = add(mix3(a, b, .5), n, .012); MATT(k).beam(add(a, n, -.004), add(b, n, .002), .07, .014, { b: .003 }); on(k, Z.plain, 0x3c4046, .75).sheet(4, 3, (u, v) => add([lerp(-.095, .095, u), lerp(a[1] + .006, b[1] - .006, v), lerp(a[2] - .004, b[2] + .004, v)], n, .009), { two: true, thick: .003 }); k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...y), new THREE.Vector3(...n)).setPosition(...c)); wing(k, .115); k.pop(); }
  MATT(k); k.sheet(8, 4, (u, v) => { const s = u * 2 - 1; const p = RED.at(2, 4 - Math.min(4, Math.abs(s) * 3.6)); return [p[0] * Math.sign(s) * .97, p[1] - v * .044, p[2] - .006 - v * (.012 + .03 * Math.abs(s))]; });
  // inner fender over the front of the wheel
  MATT(k).sheet(8, 14, (u, v) => { const s = u * 2 - 1, a = lerp(-80, -8, v) * Math.PI / 180, r = .312 - .02 * Math.pow(Math.abs(s), 3); return [s * .056, RR + Math.cos(a) * r, RZ + Math.sin(a) * r]; }, { two: true, thick: .004 });
  // centre stand, folded back
  BLACK(k, .45); pair(k, () => { k.tube([[.075, .168, .24], [.1, .152, .34], [.11, .14, .44]], .0095, 8, true); }); k.cyl([-.11, .141, .435], [.11, .141, .435], .008, .008, 8); k.cyl([-.085, .17, .24], [.085, .17, .24], .012, .012, 10); if (fine) spring(STEEL(k, .3, 0xb9bdc2), [.118, .168, .3], [.122, .146, .38], .0065, .0018, 9); bolt(k, [.085, .17, .3], [1, 0, 0], .008, .008);
}

function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, RF, FZ + .004], UPA, t);
  pair(k, () => {
    on(k, Z.plain, 0xa9adb2, .32, .75); sweep(k, [leg(.087, -.034), leg(.087, .0), leg(.086, .05), leg(.085, .15), leg(.085, .232)], [.012, .0165, .0165, .0165, .0175], [.012, .019, .0175, .0165, .0175], [1, 0, 0], 14, 2, .8); k.cyl(leg(.085, .232), leg(.085, .245), .0195, .018, 16);
    BLACK(k, .5).cyl(leg(.085, .243), leg(.083, .4), .0155, .0145, 12);
    STEEL(k, .3); k.cyl([.088, RF, FZ], [.108, RF, FZ], .0125, .012, 6); k.cyl([.108, RF, FZ], [.114, RF, FZ], .0065, .006, 8);
    PAINT(k); panel(k, R(FENDER), 'bf', .008); panel(k, R(SKIRT), 'br', .01); DARK(k); draw(k, R(FENDER), { off: -.006 }); draw(k, R(SKIRT), { off: -.007 });
  });
  BLACK(k, .5); k.cyl([-.1, RF, FZ], [.1, RF, FZ], .0075, .0075, 8); k.box(.2, .03, .07, ...leg(0, .405), { b: .008, r: [RAKE, 0, 0] }); k.cyl(leg(0, .39), add(HEAD, UPA, -.02), .026, .026, 14);
  // front brake: plate on the left with its arm, and the two cables that come down to it
  on(k, Z.plain, 0xa4a8ad, .38, .7); turned(k, RF, FZ, [[.079, .05], [.079, .056], [.06, .061], [.02, .066], [.012, .066]], 28, -1); if (fine) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + .3, p = (q: number, x: number): V3 => [-x, RF + Math.cos(a) * q, FZ + Math.sin(a) * q]; k.cyl(p(.024, .0645), p(.066, .0595), .0036, .0026, 5); } on(k, Z.plain, 0x6d7176, .4, .7); k.push(-.0575, RF, FZ, 0, 0, -Math.PI / 2); k.lathe([[.072, 0], [.0705, -.0012], [.069, 0]], 28); k.pop(); BLACK(k, .45); k.beam([-.068, .262, -.585], [-.07, .252, -.53], .006, .013, { b: .002 });
  BLACK(k, .6); k.tube(curve([[-.07, .254, -.53], [-.072, .262, -.475], [-.074, .3, -.425], [-.075, .4, -.4], [-.07, .56, -.39], [-.05, .75, -.345], [-.03, .88, -.31]], k), .0038, 6); k.tube(curve([[.066, .272, -.565], [.072, .278, -.49], [.074, .312, -.432], [.075, .42, -.402], [.066, .58, -.385], [.045, .76, -.34], [.025, .88, -.3]], k), .0036, 6);

  // --- cover and lamps
  PAINT(k); panel(k, VISOR, 'r', .012); panel(k, WING, 'b', .01); panel(k, RCHIN, 'b', .012); MATT(k); draw(k, COLUMN);
  on(k, Z.plain, 0x8b939a, .08, .75); draw(k, LENS);
  // cut facets fan out from the reflector to the edges
  for (let i = 0; i < 6; i++) { const c = (j: number) => .12 + j * .62; lay(on(k, Z.plain, i % 2 ? 0xb3bac0 : 0x868e95, .08, .65), LENS, [[1.3, c(i) * .86 + .3], [1.88, c(i)], [1.88, c(i + 1)], [1.3, c(i + 1) * .86 + .3]], .0009, [2, 2]); } GLOSS(k); line(k, LENS, [[1.96, .1], [1.96, 2], [1.96, 4]], .005, .001); line(k, LENS, [[0, 3.95], [1, 3.95], [1.96, 3.95]], .006, .001);
  // round reflector behind a fluted lens
  { const flute = fine ? 9 : 4, c: [number, number] = [0, .998], r0 = .049; on(k, Z.plain, 0xc3cace, .16, .6); const place = (x: number, y: number): V3 => { let a = 0, b = 4; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (LENS.at(0, m)[1] < y) a = m; else b = m; } const co = (a + b) / 2; let lo = 0, hi = 2; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (LENS.at(m, co)[0] < Math.abs(x)) lo = m; else hi = m; } const p = LENS.at((lo + hi) / 2, co), n = LENS.normal((lo + hi) / 2, co); return [(p[0] + n[0] * .0012) * (Math.sign(x) || 1), p[1] + n[1] * .0012, p[2] + n[2] * .0012]; };
    if (fine) for (let i = -flute + 1; i < flute; i++) { const x = (i / flute) * r0, h = Math.sqrt(r0 * r0 - x * x) * .97, m = 5; const P = Array.from({ length: m + 1 }, (_, j) => place(x, c[1] + lerp(-h, h, j / m))); k.tube(P, .0009, 4); }
    on(k, Z.plain, 0x565c62, .2, .6); k.tube(Array.from({ length: (fine ? 28 : 12) + 1 }, (_, i, a = (i / (fine ? 28 : 12)) * Math.PI * 2) => place(Math.sin(a) * r0, c[1] + Math.cos(a) * r0)), .0013, 4); on(k, Z.head, 0x5d6368, .2, .5); k.sheet(12, 2, (u, v) => { const a = u * Math.PI * 2, r = .02 * (1 - v); return add(place(Math.sin(a) * r, c[1] + Math.cos(a) * r), [0, .001 * v, -.002 * v]); }); }
  on(k, Z.plain, 0x9aa1a7, .08, .65); panel(k, TURN, '', 0); for (let i = 0; i < 3; i++) lay(on(k, Z.plain, i === 1 ? 0xd5dade : 0x7b838a, .08, .5), TURN, [[.25, .35 + i * .8], [.25, 1.1 + i * .8], [1.75, 1.05 + i * .8], [1.75, .3 + i * .8]], .0009, [2, 2]); GLOSS(k); line(k, TURN, [[.04, .1], [.04, 1.5], [.04, 2.9]], .004, .001); line(k, TURN, [[1.96, .1], [1.96, 1.5], [1.96, 2.9]], .004, .001); on(k, Z.turn, 0xb9702a, .2); for (const g of [1, -1]) { const p = TURN.at(1.05, 1.7), n = TURN.normal(1.05, 1.7), m: V3 = [n[0] * g, n[1], n[2]], q: V3 = [p[0] * g, p[1], p[2]]; k.cyl(q, add(q, m, .0032), .0088, .006, 12); }

  // --- dashboard: a round dial, telltales on its right, in a black shell
  const dash = (u: number, v: number, o = 0): V3 => { const s = u * 2 - 1; return [s * lerp(.118, .128, v), lerp(.99, 1.05, v) + o * .72 + .004 * Math.sin(v * Math.PI), lerp(-.147, -.203, v) + o * .69]; };
  MATT(k).sheet(12, 6, (u, v) => dash(u, v)); pair(k, () => { k.sheet(6, 3, (u, v) => { const t = lerp(.118, .206, u), a: V3 = [t, lerp(1.045, 1.026, u), -.197], b: V3 = [t, lerp(.985, .955, u), lerp(-.158, -.205, u)]; return mix3(a, b, v); }); k.sheet(5, 3, (u, v) => { const a = RCHIN.at(2, 1.5 + u * 4.5), b: V3 = [lerp(.085, .204, u), lerp(.985, .955, u), lerp(-.165, -.205, u)]; return mix3(a, b, v); }); k.sheet(3, 3, (u, v) => { const a = WING.at(2, u * 1.6), b = RCHIN.at(1, 6); return mix3(a, [.2085, lerp(.955, b[1], u), lerp(-.205, b[2], u)], v); }); });
  const disc = (cx: number, r: number, o: number, n: number) => k.sheet(whole(k, n), 1, (u, v) => { const a = -u * Math.PI * 2, q = r * v; return dash(.5 + (cx + Math.sin(a) * q) / .246, .52 + (Math.cos(a) * q) / .083, o); });
  const dial = (cx: number, a: number, r: number, o: number): V3 => dash(.5 + (cx + Math.sin(a) * r) / .246, .52 + (Math.cos(a) * r) / .083, o);
  GLOSS(k); disc(-.0, .043, .0045, fine ? 32 : 14); k.tube(Array.from({ length: (fine ? 32 : 14) + 1 }, (_, i) => dial(0, (i / (fine ? 32 : 14)) * Math.PI * 2, .044, .004)), .003, 6);
  on(k, Z.plain, 0xdfe3e6, .5); if (fine) for (let i = 0; i < 15; i++) { const a = lerp(-2.2, 2.2, i / 14), big = i % 2 === 0; k.beam(dial(0, a, big ? .031 : .034, .0056), dial(0, a, .039, .0056), big ? .0017 : .0009, .0006, { b: 0 }); } on(k, Z.plain, 0xd8261c, .5); k.beam(dial(0, 2.2 + Math.PI, .008, .0066), dial(0, -2.2, .034, .0066), .0016, .0008, { b: 0 }); BLACK(k, .3); k.cyl(dial(0, 0, 0, .005), dial(0, 0, 0, .0085), .0055, .005, 12);
  GLOSS(k); disc(.077, .021, .004, 18); disc(-.077, .021, .004, 18); if (fine) for (const [x, a, c] of [[.077, .5, 0x2fae5a], [.077, 2.6, 0xd98a1c], [.077, 4.7, 0x2f6fd0], [-.077, 1.6, 0x2fae5a], [-.077, 4.6, 0xc9ccd0]] as const) { on(k, Z.plain, c, .4); const p = dial(x, a, .011, .005); k.cyl(p, add(p, [0, .72, .69], .0008), .0032, .0032, 8); }

  // --- bar ends: grips on both sides, a brake lever on the right only
  const G: V3[] = [[.17, 1.012, -.214], [.205, 1.0105, -.207], [.325, 1.0015, -.173]], dir = unit(sub(G[2], G[1]));
  pair(k, () => {
    BLACK(k, .4).tube(G, .0112, 10); RUBBER(k).cyl(G[1], G[2], .0158, .0158, 16); if (fine) for (let i = 0; i < 8; i++) { const p = add(G[1], dir, .014 + i * .0128); k.cyl(p, add(p, dir, .0055), .0174, .0174, 14, false); } k.cyl(add(G[1], dir, .002), add(G[1], dir, .009), .022, .021, 16); BLACK(k, .35).cyl(add(G[2], dir, -.003), add(G[2], dir, .012), .019, .0165, 16);
    MATT(k).box(.036, .05, .045, .196, 1.006, -.208, { b: .009, r: [.3, -.27, 0] }); on(k, Z.plain, 0x4a4d52, .5).box(.013, .009, .007, .19, 1.018, -.183, { b: .002 }); on(k, Z.plain, 0x4a4d52, .5).box(.013, .009, .007, .192, .998, -.18, { b: .002 });
    // mirror: straight foot, bent stalk, egg-shaped head
    BLACK(k, .4).cyl([.183, 1.03, -.247], [.183, 1.062, -.25], .012, .009, 12); k.tube(curve([[.183, 1.055, -.25], [.183, 1.088, -.25], [.196, 1.106, -.25], [.236, 1.134, -.247]], k), .0052, 8);
    const c: V3 = [.277, 1.173, -.244], ax = .07, by = .046, th = .62, egg = (a: number, s: number, d: number): V3 => { const q = 1 + .13 * Math.cos(a), x = Math.cos(a) * ax * s, y = Math.sin(a) * by * s * q; return [c[0] + x * Math.cos(th) - y * Math.sin(th), c[1] + x * Math.sin(th) + y * Math.cos(th), c[2] + d - x * .1]; };
    const pr: [number, number][] = [[.93, 0], [1, -.003], [.99, -.012], [.88, -.024], [.62, -.032], [.3, -.036], [.001, -.037]]; SATIN(k).sheet(20, 6, (u, v) => { const x = v * 6, i = Math.min(5, Math.floor(x)), f = x - i; return egg(-u * Math.PI * 2, lerp(pr[i][0], pr[i + 1][0], f), lerp(pr[i][1], pr[i + 1][1], f)); }); STEEL(k, .04, 0xaebac2).sheet(20, 2, (u, v) => egg(u * Math.PI * 2, lerp(.94, .001, v), -.001));
  });
  STEEL(k, .22, 0xc9ccd0); sweep(k, [[.188, .998, -.243], [.215, .987, -.252], [.28, .975, -.246], [.334, .966, -.226]], [.006, .0062, .0055, .005], [.005, .0055, .0055, .0048], [0, 1, 0], 10); k.cyl([.332, .9665, -.227], [.34, .965, -.224], .0072, .0066, 10); BLACK(k, .4).box(.03, .022, .03, .186, .999, -.236, { b: .005 });
  BLACK(k, .6); k.tube(curve([[.178, .958, -.25], [.14, .935, -.292], [.095, .915, -.325], [.05, .895, -.325], [.02, .87, -.3]], k), .0042, 6);
}
