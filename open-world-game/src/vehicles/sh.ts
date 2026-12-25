/** Honda SH 160i: tall wheels, a flat floor behind an upright leg shield, the headlamp low in a wide apron, a level seat and a carrier. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, curve, DARK, draw, front, label, lay, line, lip, low, MATT, PAINT, pair, panel, polar, poly, pw, rotor, SATIN, seen, side, sideStand, spoke, sub, surface, tyre, unit, wing, word } from './parts.ts';
import type { Built, Seat } from './types.ts';

const RF = 0.283, RR = 0.299, FZ = -0.6765, RZ = 0.6765, RAKE = (26 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, 0.9, -0.31];
const seat: Seat = { hip: [0, 0.885, 0.17], hands: [[0.27, 1.045, -0.215], [-0.27, 1.045, -0.215]], feet: [[0.115, 0.324, -0.13], [-0.115, 0.324, -0.13]], lean: 0.06, door: [-0.62, 0, 0.05] };
export const SH = { wheels: [[0, RF, FZ], [0, RR, RZ]] as V3[], radius: [RF, RR] as [number, number], seat, ratio: 1 };

/** Every point is given as [distance back from the middle, height, half width], in metres. */
const S = (z: number, y: number, x = 0): V3 => [x, y, z], { net, bar, pod } = side(S);
const RIM = (k: Kit) => on(k, Z.plain, 0x1c1d20, .42, .15), AMBER = (k: Kit) => on(k, Z.turn, 0xd98a18, .2);

// --- painted panels ------------------------------------------------------------------------------------------------------------------
/** Apron, from the middle line outward: middle, V, inner and outer edge of the signals, shoulder. Neck to headlamp. */
const APRON = net([
  [[-.38, .955, 0], [-.45, .956, 0], [-.512, .93, 0], [-.572, .88, 0], [-.622, .824, 0], [-.655, .757, 0]],
  [[-.378, .955, .07], [-.446, .954, .068], [-.505, .928, .066], [-.565, .878, .062], [-.616, .822, .058], [-.65, .76, .055]],
  [[-.365, .952, .145], [-.41, .942, .15], [-.465, .91, .145], [-.525, .862, .13], [-.575, .808, .118], [-.622, .77, .115]],
  [[-.35, .95, .185], [-.39, .935, .183], [-.435, .9, .172], [-.495, .85, .157], [-.552, .795, .146], [-.6, .768, .152]],
  [[-.335, .945, .205], [-.355, .923, .217], [-.38, .885, .222], [-.42, .84, .222], [-.475, .785, .212], [-.577, .709, .165]],
], { middle: true, rs: 4, cs: 4 });
/** Leg shield in one piece from the shoulder to the floor: front edge (along the apron, then the wheel arch), side, edge at the knees. */
const SHIELD = net([
  [[-.335, .945, .205], [-.355, .923, .217], [-.38, .885, .222], [-.42, .84, .222], [-.475, .785, .212], [-.577, .709, .165], [-.548, .661, .168], [-.514, .591, .178], [-.466, .49, .183], [-.418, .322, .172], [-.388, .16, .152]],
  [[-.331, .928, .211], [-.343, .903, .22], [-.36, .864, .227], [-.385, .82, .231], [-.43, .765, .229], [-.49, .7, .22], [-.475, .65, .222], [-.452, .585, .222], [-.42, .485, .216], [-.392, .32, .2], [-.376, .157, .178]],
  [[-.328, .91, .205], [-.333, .885, .215], [-.345, .845, .222], [-.354, .8, .228], [-.36, .74, .23], [-.355, .69, .23], [-.35, .64, .229], [-.354, .57, .226], [-.358, .48, .22], [-.361, .3, .202], [-.364, .151, .18]],
], { corner: [[5, 0]], rs: 5, cs: 3 });
/** Black shield in front of the knees: middle, knee, corner, edge. */
const INNER = net([
  [[-.245, .905, 0], [-.285, .835, 0], [-.311, .765, 0], [-.3, .7, 0], [-.272, .61, 0], [-.245, .48, 0], [-.212, .312, 0]],
  [[-.246, .905, .1], [-.286, .835, .11], [-.312, .765, .115], [-.301, .7, .115], [-.273, .61, .113], [-.246, .48, .11], [-.213, .312, .11]],
  [[-.268, .905, .17], [-.3, .835, .18], [-.322, .765, .186], [-.312, .7, .186], [-.29, .61, .18], [-.266, .48, .17], [-.24, .308, .162]],
  [[-.328, .91, .205], [-.345, .845, .222], [-.357, .77, .2295], [-.355, .69, .23], [-.353, .59, .227], [-.358, .47, .219], [-.361, .29, .201]],
], { middle: true, flip: true, rs: 4, cs: 4 });
/** Lower side cover, front to rear, its tail running up under the seat panel. */
const SILL = net([
  [[-.364, .24, .194], [-.19, .247, .185], [0, .277, .18], [.098, .306, .18], [.152, .36, .19], [.225, .442, .2], [.29, .518, .206]],
  [[-.364, .195, .188], [-.19, .2, .178], [.01, .215, .172], [.11, .243, .178], [.19, .295, .188], [.222, .385, .198], [.3, .495, .204]],
  [[-.362, .152, .17], [-.19, .15, .155], [.02, .153, .145], [.12, .185, .15], [.258, .264, .166], [.215, .36, .186], [.313, .472, .2]],
], { flip: true, fold: [1], rs: 4, cs: 4 });
/** Black band between the floor board and the cover below it. */
const EDGE = net([
  [[-.362, .29, .2], [-.217, .305, .178], [-.022, .33, .17], [.05, .328, .172], [.112, .366, .184], [.196, .444, .197], [.29, .522, .205]], [[-.362, .265, .2], [-.2, .277, .189], [-.01, .303, .181], [.075, .317, .18], [.132, .363, .19], [.21, .443, .2], [.29, .52, .207]],
  [[-.364, .24, .194], [-.19, .247, .185], [0, .277, .18], [.098, .306, .18], [.152, .36, .19], [.225, .442, .2], [.29, .518, .206]],
], { flip: true, rs: 2, cs: 3 });
/** Side of the body: under the seat edge, upper face, widest line, lower edge. Tail lamp to floor. */
const FLANK = net([
  [[.85, .805, .135], [.79, .833, .155], [.69, .83, .172], [.55, .806, .187], [.41, .777, .186], [.33, .735, .178], [.215, .7, .163], [.15, .654, .147], [.065, .578, .13], [.048, .53, .14], [.085, .44, .155], [.04, .322, .165]],
  [[.848, .798, .14], [.78, .805, .172], [.675, .79, .2], [.54, .757, .216], [.42, .715, .221], [.33, .665, .213], [.24, .615, .2], [.18, .57, .19], [.13, .52, .182], [.115, .478, .178], [.118, .425, .175], [.072, .34, .17]],
  [[.845, .793, .138], [.765, .77, .178], [.66, .74, .212], [.54, .697, .23], [.44, .655, .235], [.37, .62, .231], [.3, .565, .222], [.245, .51, .213], [.2, .465, .204], [.168, .43, .195], [.14, .395, .186], [.1, .352, .177]],
  [[.843, .788, .13], [.745, .742, .17], [.65, .694, .2], [.53, .642, .218], [.45, .605, .222], [.39, .583, .22], [.3, .524, .212], [.25, .482, .206], [.21, .447, .2], [.175, .414, .194], [.146, .385, .187], [.112, .36, .179]],
], { rs: 4, cs: 3 });
/** Black shin panel under the front of the seat. */
const SHIN = net([
  [[-.02, .56, 0], [-.035, .5, 0], [-.012, .4, 0], [-.022, .325, 0]], [[-.018, .56, .06], [-.033, .5, .07], [-.01, .4, .085], [-.02, .325, .095]], [[.01, .567, .1], [-.005, .505, .112], [.02, .41, .13], [-.002, .325, .14]], [[.066, .578, .131], [.05, .53, .141], [.087, .44, .156], [.042, .322, .166]],
], { middle: true, rs: 3, cs: 4 });
const SEAT = net([
  [[-.06, .54, 0], [-.072, .59, 0], [-.045, .68, 0], [0, .757, 0], [.058, .81, 0], [.16, .812, 0], [.25, .813, 0], [.34, .838, 0], [.432, .897, 0], [.5, .906, 0], [.6, .908, 0], [.7, .927, 0], [.745, .921, 0]],
  [[-.058, .54, .045], [-.068, .59, .06], [-.041, .68, .072], [.004, .755, .082], [.06, .806, .092], [.16, .809, .1], [.25, .81, .105], [.34, .834, .105], [.432, .892, .1], [.5, .901, .095], [.6, .903, .085], [.7, .923, .068], [.744, .919, .048]],
  [[-.05, .538, .078], [-.055, .59, .1], [-.02, .675, .12], [.025, .74, .137], [.08, .782, .15], [.165, .785, .162], [.25, .787, .17], [.34, .81, .176], [.43, .865, .172], [.5, .88, .165], [.59, .885, .152], [.69, .908, .12], [.742, .916, .085]],
  [[-.03, .536, .088], [-.008, .548, .105], [.03, .572, .118], [.07, .598, .133], [.112, .642, .145], [.17, .691, .158], [.24, .73, .168], [.34, .772, .18], [.43, .79, .186], [.5, .81, .183], [.58, .845, .168], [.67, .885, .135], [.738, .912, .092]],
], { middle: true, flip: true, rs: 4, cs: 3 });
/** Cover between the seat and the tail lamp, and the lamp itself in one curved piece. */
const CAP = net([
  [[.69, .885, 0], [.8, .897, 0], [.9, .899, 0], [.964, .889, 0]], [[.69, .88, .09], [.8, .892, .088], [.9, .895, .08], [.952, .887, .07]], [[.69, .832, .172], [.76, .85, .17], [.85, .87, .145], [.911, .875, .125]],
], { middle: true, flip: true, rs: 3, cs: 4 });
const LAMP = net([
  [[.964, .889, 0], [.956, .862, 0], [.932, .838, 0], [.899, .81, 0], [.866, .79, 0]], [[.952, .887, .07], [.945, .861, .072], [.921, .838, .072], [.889, .811, .07], [.859, .791, .06]],
  [[.911, .875, .125], [.905, .856, .13], [.885, .837, .13], [.862, .815, .124], [.842, .796, .11]], [[.79, .8505, .167], [.8, .844, .166], [.808, .833, .163], [.82, .818, .156], [.832, .802, .143]],
], { middle: true, flip: true, rs: 5, cs: 4 });
const EYE = net([
  [[-.655, .757, 0], [-.66, .738, 0], [-.646, .708, 0], [-.622, .687, 0]], [[-.65, .76, .055], [-.655, .74, .055], [-.64, .712, .055], [-.617, .693, .055]], [[-.622, .77, .115], [-.628, .75, .115], [-.614, .724, .112], [-.596, .708, .108]], [[-.6, .768, .152], [-.604, .752, .154], [-.6, .737, .148], [-.59, .723, .138]],
], { middle: true, rs: 5, cs: 4 });

// --- what turns with the bar
const FENDER = net([
  [[-.885, .54, 0], [-.83, .592, 0], [-.77, .632, 0], [-.69, .671, 0], [-.62, .687, 0], [-.55, .674, 0], [-.49, .635, 0]], [[-.883, .54, .014], [-.826, .589, .034], [-.766, .627, .046], [-.688, .666, .054], [-.619, .681, .058], [-.55, .668, .06], [-.488, .63, .06]],
  [[-.878, .54, .026], [-.81, .574, .058], [-.745, .602, .076], [-.675, .627, .088], [-.61, .638, .095], [-.545, .628, .1], [-.483, .592, .102]], [[-.864, .543, .034], [-.79, .557, .066], [-.72, .562, .084], [-.65, .56, .094], [-.6, .556, .1], [-.54, .54, .105], [-.475, .51, .108]],
], { middle: true, flip: true, rs: 3, cs: 4 });
/** Handlebar cover: front half, middle to the side where the grip comes out, and the rear half with the neck. */
const COVER = net([
  [[-.295, 1.15, 0], [-.355, 1.115, 0], [-.4, 1.07, 0], [-.44, 1.025, 0], [-.456, .997, 0], [-.448, .977, 0]], [[-.292, 1.147, .046], [-.35, 1.113, .055], [-.396, 1.069, .06], [-.436, 1.024, .06], [-.452, .996, .057], [-.444, .976, .05]],
  [[-.28, 1.118, .112], [-.32, 1.098, .118], [-.36, 1.062, .122], [-.395, 1.022, .12], [-.41, .996, .115], [-.403, .975, .108]], [[-.262, 1.102, .178], [-.29, 1.088, .18], [-.32, 1.058, .182], [-.345, 1.025, .18], [-.35, .999, .172], [-.335, .976, .158]],
  [[-.245, 1.08, .206], [-.262, 1.072, .212], [-.28, 1.05, .214], [-.29, 1.025, .212], [-.285, 1.0, .205], [-.262, .985, .195]],
], { middle: true, rs: 4, cs: 4 });
const NECK = net([
  [[-.295, 1.15, 0], [-.235, 1.1, 0], [-.178, 1.045, 0], [-.17, 1.01, 0], [-.2, .955, 0], [-.245, .895, 0]], [[-.292, 1.147, .046], [-.234, 1.099, .064], [-.18, 1.044, .062], [-.172, 1.01, .056], [-.202, .955, .052], [-.247, .895, .046]],
  [[-.28, 1.118, .112], [-.235, 1.085, .125], [-.19, 1.04, .122], [-.188, 1.0, .09], [-.215, .95, .068], [-.257, .897, .062]], [[-.262, 1.102, .178], [-.225, 1.08, .18], [-.2, 1.04, .178], [-.21, 1.0, .14], [-.255, .955, .074], [-.29, .905, .068]],
  [[-.245, 1.08, .206], [-.222, 1.066, .21], [-.21, 1.035, .209], [-.235, 1.0, .195], [-.3, .965, .08], [-.325, .915, .064]],
], { middle: true, flip: true, rs: 3, cs: 4 });
const onApron = seen(APRON), onCover = seen(COVER);

// --- wheels --------------------------------------------------------------------------------------------------------------------------
function wheel(k: Kit, r: number, h: number, rear: boolean) {
  const f = .203, alloy = () => RIM(k), P = polar, w = rear ? .028 : .022;
  tyre(k, r, f, h, alloy); alloy(); k.push(0, 0, 0, 0, 0, -Math.PI / 2); k.lathe([[.001, -h * .85], [.036, -h * .85], [.045, -w], [.047, w], [.04, h * .85], [.001, h * .85]], low(k) ? 12 : 22); k.pop(); rotor(k, h, 1, .118);
  for (let i = 0; i < 5; i++) for (const s of low(k) ? [0] : [1, -1]) { const o = i * 72 + 18; spoke(k, [P(.04, o + s * 9, 0), P(.09, o + s * 6 + 3, 0), P(.14, o + s * 5 + 3, 0), P(f - .015, o + s * 6, 0)], low(k) ? [.03, .024, .022, .03] : [.016, .0125, .0115, .015], [w * .85, w * .7, w * .6, w * .55]); }
}

// --- lettering ----------------------------------------------------------------------------------------------------------------------
const SKIN: Box = [.002, .002, .998, .23], AT: Box = [-.4, .14, .33, .53];
const CELL = { low: [.01, .77, .7, .96], sh: [.01, .25, .5, .44], n160: [.52, .25, .85, .31], honda: [.52, .33, .85, .38], red: [.52, .4, .85, .45], dial: [.01, .47, .5, .76], wing: [.52, .55, .62, .62] } satisfies Record<string, Box>;
/** The three sports paints have a black lower cover with a large SH on it. */
const SPORT: Record<number, string> = { 0x1f3f7a: '#b3202c', 0x4d555c: '#a8702e' };
/** The two joined letters of the name, 100 wide and 44 high. */
function monogram(g: CanvasRenderingContext2D, c: string, x: number, y: number, w: number) {
  g.save(); g.translate(x, y); g.scale(w / 100, w / 100);
  poly(g, [[22, 0], [58, 0], [55, 7], [30, 7], [27, 12], [50, 18], [51, 24], [44, 38], [40, 41], [-2, 41], [1, 34], [35, 34], [39, 26], [14, 19], [13, 14], [18, 3]], c); poly(g, [[74, -3], [84, -3], [71, 17], [92, 13], [98, 15], [98, 20], [84, 41], [74, 41], [86, 21], [66, 25], [56, 41], [46, 41]], c);
  g.restore();
}
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean, body: number) {
  g.clearRect(0, 0, size, size); const X = (z: number) => lerp(SKIN[0], SKIN[2], (z - AT[0]) / (AT[2] - AT[0])) * size, Y = (y: number) => lerp(SKIN[1], SKIN[3], (AT[3] - y) / (AT[3] - AT[1])) * size;
  if (SPORT[body]) { g.fillStyle = '#17181a'; g.fillRect(SKIN[0] * size, SKIN[1] * size, (SKIN[2] - SKIN[0]) * size, (SKIN[3] - SKIN[1]) * size); }
  const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  if (SPORT[body]) cell(CELL.low, 100, () => { g.scale(1, .55); monogram(g, SPORT[body], 0, 3, 100); });
  cell(CELL.sh, 112, () => { monogram(g, 'rgba(0,0,0,.55)', 7, 3.2, 98); monogram(g, SPORT[body] && body !== 0x1f3f7a ? '#b98a3c' : pale ? '#33363a' : '#c9cdd2', 6, 2, 98); });
  cell(CELL.n160, 100, () => { g.strokeStyle = pale ? '#4a4e53' : '#c3c7cb'; word(g, '160i', 5, 3, 12, 22, 3.6, .35); });
  for (const [b, c] of [[CELL.honda, '#c6cacf'], [CELL.red, '#c91f2b']] as [Box, string][]) cell(b, 100, () => { g.strokeStyle = c; word(g, 'HONDA', 3, 2, 11, 16.2, 3, 0, 2); });
  cell(CELL.dial, 100, h => {
    g.fillStyle = '#0a0b0d'; g.fillRect(0, 0, 100, h); g.fillStyle = '#04060a'; g.fillRect(16, 9, 68, h - 20); g.strokeStyle = '#3b6fd0'; g.lineWidth = 2; g.beginPath(); g.moveTo(17, 20); g.quadraticCurveTo(30, 12, 78, 11); g.stroke(); g.fillStyle = '#eef2f6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 17px Arial, sans-serif'; g.fillText('0', 58, h * .5); g.font = '600 4px Arial, sans-serif'; g.fillText('km/h', 58, h * .67); g.fillText('14:17', 76, h - 15);
    g.font = '600 3.4px Arial, sans-serif'; ['0', '2', '4', '6', '8', '10', '12'].forEach((t, i) => g.fillText(t, 21 + i * 9, 18 - i * .5)); g.fillStyle = '#48c06a'; g.fillRect(6, 14, 5, 3); g.fillRect(89, 14, 5, 3); g.fillStyle = '#e6a020'; for (let i = 0; i < 3; i++) g.fillRect(90, 24 + i * 7, 4, 2.4);
  });
}

export function sh(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(71), glass = K(72), fine = detail > .6, shade = (y: number) => lerp(.42, 1, Math.min(1, Math.max(0, (y - .08) / .42)));
  k.aoFn = (_, y) => shade(y); bodywork(k, fine); rear(k, fine);
  const st = K(73), inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(new THREE.Vector3(...HEAD)).invert();
  st.aoFn = (_, y) => shade(y + .9); st.pushM(inv); steering(st, fine); st.pop();
  const D = K(76), E = K(77); for (const q of [D, E]) q.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 });
  { const from = D.n; draw(D, SILL, { off: .0009 }); const uv = D['uvs']; for (let i = from; i < D.n; i++) { uv[i * 2] = lerp(SKIN[0], SKIN[2], (uv[i * 2] - AT[0]) / (AT[2] - AT[0])); uv[i * 2 + 1] = lerp(SKIN[1], SKIN[3], (AT[3] - uv[i * 2 + 1]) / (AT[3] - AT[1])); } }
  label(D, surface(SILL), CELL.low, [-.29, .204], [-.05, .2], .066, 10, .0016); const flank = surface(FLANK); label(D, flank, CELL.sh, [.15, .581], [.283, .617], .053, 10, .003); label(D, flank, CELL.n160, [.128, .523], [.2, .538], .0135, 5);
  badge(D, CELL.honda, (u, v) => { const x = (u - .5) * .07, q = onApron(Math.abs(x), .949 - v * .0105), p = APRON.at(...q), n = APRON.normal(...q); return [(p[0] + n[0] * .0058) * Math.sign(-x || 1), p[1] + n[1] * .0058, p[2] + n[2] * .0058]; }, 6, 1);
  badge(D, CELL.red, (u, v) => [lerp(-.032, .032, u), .6955 - v * .0095, .9585 + v * .004], 1, 1);
  E.pushM(inv); badge(E, CELL.dial, (u, v) => screen(u, v, .001), 1, 1); E.pop();
  const w = [K(74), K(75)]; wheel(w[0], RF, .05, false); wheel(w[1], RR, .06, true);
  return { body: k, glass, stand: sideStand(K(78), [-.115, .175, .13], -.25, .1, [-.2, -.08, 1]), steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, each: true, draw: letters }, { kit: E, steer: true, draw: letters }] };
}

function bodywork(k: Kit, fine: boolean) {
  const n = fine ? 14 : 8;
  PAINT(k); draw(k, APRON); panel(k, SHIELD, 'r', .012); panel(k, SILL, 'b', .014); panel(k, FLANK, 't', .012); lip(k, FLANK, 'b', .014);
  MATT(k); draw(k, INNER); draw(k, EDGE); draw(k, SHIN);
  // --- the black V under the name, its bright edge, the seams of the apron
  GLOSS(k); front(k, APRON, onApron, [[0, .953], [.079, .953], [.034, .872], [0, .857]], .0014, 4, 6);
  STEEL(k, .3, 0x3c3f43); for (const [a, b] of [[[.083, .951], [.036, .869]], [[.036, .869], [0, .853]]] as [number, number][][]) { const [p, q] = [onApron(a[0], a[1]), onApron(b[0], b[1])]; line(k, APRON, [p, q] as [number, number][], .0045, .003); }
  DARK(k); line(k, APRON, [onApron(.125, .826), onApron(.128, .79), onApron(.142, .762)] as [number, number][], .003, .0008); line(k, SHIELD, [[.03, 5], [.75, 4.75], [1.4, 4.3], [1.97, 3.6]], .003, .0008);
  // --- signals: a slim amber strip in a dark frame on each side
  GLOSS(k); front(k, APRON, onApron, [[.151, .943], [.186, .938], [.139, .818], [.115, .862]], .001, 4, 10); on(k, Z.plain, 0xb7bcc1, .15, .3); front(k, APRON, onApron, [[.1535, .9405], [.1825, .9355], [.137, .823], [.1185, .8625]], .002, 4, 10); AMBER(k); front(k, APRON, onApron, [[.156, .9385], [.18, .9348], [.137, .832], [.1205, .8635]], .003, 3, 10); on(k, Z.head, 0xf4f8ff, .2); front(k, APRON, onApron, [[.1535, .9395], [.1565, .939], [.1215, .862], [.1185, .863]], .0034, 1, 10);
  // --- headlamp: two ribbed bowls and a middle one behind one wide lens
  GLOSS(k); draw(k, EYE); on(k, Z.plain, 0xc9d0d6, .14, .2); lay(k, EYE, [[0, .16], [2.93, .16], [2.9, 2.55], [0, 2.72]], .0012, [14, 6]);
  // cut glass: upright prisms over the whole width, a slanted tray under them, the bright middle one
  { const n = fine ? 22 : 8, prism = (i: number, a: number, b: number, c: number, off: number) => { on(k, i % 3 === 1 ? Z.plain : Z.head, [0xf6f9ff, 0x8d969e, 0xe4ebf2][i % 3], .12); const r0 = .52 + (i / n) * 2.32, r1 = .52 + ((i + .86) / n) * 2.32; lay(k, EYE, [[r0, a], [r1, a], [r1, b + c], [r0, b]], off, [1, 1]); };
    for (let i = 0; i < n; i++) { prism(i, .3, .86, 0, .0024); prism(i + 1, .92, 1.5 - .1 * (i / n), 0, .003); } on(k, Z.plain, 0x9aa2a9, .2, .4); lay(k, EYE, [[.55, 1.72], [2.82, 1.5], [2.72, 2.2], [.55, 2.3]], .0024, [8, 2]); on(k, Z.head, 0xe9f0f7, .15); line(k, EYE, [[.55, 1.62], [1.7, 1.52], [2.85, 1.42]], .003, .003);
    on(k, Z.head, 0xf8fbff, .12); lay(k, EYE, [[0, .3], [.46, .3], [.4, 2.35], [0, 2.45]], .0024, [3, 5]); on(k, Z.plain, 0x7e878f, .15); for (let i = 0; i < 4; i++) line(k, EYE, [[.06 + i * .11, .45], [.05 + i * .1, 1.4], [.05 + i * .09, 2.2]], .0022, .0032); DARK(k); line(k, EYE, [[.49, .25], [.47, 1.4], [.43, 2.5]], .0028, .0034); STEEL(k, .2, 0xb9c0c6); line(k, EYE, [[0, 2.8], [1.5, 2.74], [2.92, 2.6], [2.94, 1.4], [2.96, .2]], .003, .002); }
  // --- underside of the lamp, wheel house, top under the bar
  DARK(k).sheet(12, 4, (u, v) => { const s = u * 2 - 1, q = Math.abs(s) * 3, e = EYE.at(q, 3), a: V3 = [Math.abs(s) * .165, .7 + .009 * s * s, -.52 - .057 * s * s]; const p = mix3(e, a, v); return [p[0] * Math.sign(s || 1), p[1], p[2]]; }, { two: true }); k.sheet(4, 3, (u, v) => { const a = mix3(EYE.at(3, 3 * v), EYE.at(3, 3 * v), 0), b: V3 = mix3([.152, .768, -.6], [.165, .709, -.577], v); return mix3(a, b, u); }, { two: true });
  DARK(k).sheet(12, 12, (u, v) => { const s = u * 2 - 1, e = SHIELD.at(0, 5 + v * 5), m: V3 = [0, lerp(.7, .16, v), lerp(-.5, -.33, Math.min(1, v * 1.6))], t = Math.pow(Math.abs(s), 2.4); return [e[0] * s * .985, lerp(m[1], e[1], t), lerp(m[2], e[2] + .004, t)]; }, { two: true });
  DARK(k).sheet(12, 4, (u, v) => { const s = u * 2 - 1, q = Math.abs(s), a = APRON.at(q * 4, 0), b = INNER.at(q * 3, 0), p = mix3(a, b, v); return [p[0] * Math.sign(s || 1), p[1] - .012 - .02 * Math.sin(v * Math.PI), p[2]]; }, { two: true });
  // --- glove box, key, hook
  DARK(k); line(k, INNER, [[0, 1.1], [1.7, 1.2], [1.9, 2.4], [1.5, 3.1], [0, 3.2]], .004, .001); { const p = INNER.at(1.35, .5), m = INNER.normal(1.35, .5); BLACK(k, .3).cyl(p, add(p, m, .014), .024, .021, 18); STEEL(k, .3).cyl(add(p, m, .014), add(p, m, .017), .012, .012, 14); } SATIN(k); k.tube(curve([[0, .74, -.31], [0, .752, -.285], [0, .77, -.272], [0, .79, -.27]], k), .0055, 8, true); k.box(.04, .04, .014, 0, .747, -.306, { b: .004 });
  // --- flat floor with its rubber ribs, and the closed underside
  MATT(k).sheet(12, 8, (u, v) => { const s = u * 2 - 1, e = EDGE.at(0, v * 2.6), t = Math.abs(s); return [e[0] * s * .998, e[1] + .002 * (1 - t ** 6), e[2]]; }); on(k, Z.plain, 0x3b3d41, .75); for (let i = 0; i < (fine ? 6 : 3); i++) k.box(.27, .004, .009, 0, .314 + i * (fine ? .0031 : .0072), -.19 + i * (fine ? .026 : .06), { b: .0015 });
  DARK(k).sheet(8, 8, (u, v) => { const p = SILL.at(2, v * 4); return [p[0] * (u * 2 - 1), p[1] + .003, p[2]]; }, { two: true });
  // --- seat, crease beside the name, filler between
  on(k, Z.plain, 0x1a1b1d, .8); draw(k, SEAT); lip(k, SEAT, 'b', .02, .004); on(k, Z.plain, 0x0c0c0d, .85); line(k, SEAT, [[2.5, .4], [2.4, 2], [2.3, 4], [2.3, 6], [2.35, 8], [2.3, 11.6]], .003, .0005); line(k, SEAT, [[.02, 8.15], [1, 8.15], [2, 8.35], [2.9, 8.6]], .003, .0005);
  { const f = seen(FLANK, 2), t = (p: [number, number][]) => p.map(([z, y]) => f(z, y)) as [number, number][]; STEEL(k, .35, 0x5a5e63); line(k, FLANK, t([[.36, .628], [.27, .575], [.17, .533], [.085, .51]]), .0055, .0014); DARK(k); line(k, FLANK, t([[.36, .634], [.27, .581], [.17, .539], [.085, .516]]), .003, .001); }
  DARK(k); bar(k, [[.0, .54, 0, .08, .03], [.1, .57, 0, .11, .05], [.2, .64, 0, .13, .05], [.4, .73, 0, .16, .04], [.6, .78, 0, .16, .04], [.78, .82, 0, .13, .025]], 12, .5); bar(k, [[.03, .4, 0, .11, .07], [.12, .45, 0, .14, .08], [.24, .52, 0, .16, .06], [.4, .6, 0, .18, .04]], 12, .5);
}

const PLATE: [V3, V3] = [[0, .678, .957], [0, .528, 1.022]], PN = unit([0, PLATE[1][2] - PLATE[0][2], PLATE[0][1] - PLATE[1][1]]);
function rear(k: Kit, fine: boolean) {
  // --- tail lamp: signals and stop lamp above the black bar, red below it
  MATT(k); draw(k, CAP); GLOSS(k); draw(k, LAMP); on(k, Z.plain, 0x8a0812, .1); lay(k, LAMP, [[0, .16], [1.55, .2], [1.45, 1.55], [0, 1.6]], .0014, [8, 4]); lay(k, LAMP, [[0, 2.15], [1.9, 2.15], [1.35, 3.75], [0, 3.85]], .0014, [8, 5]); on(k, Z.tail, 0xa00c16, .12); lay(k, LAMP, [[0, .45], [1.45, .5], [1.4, 1.2], [0, 1.25]], .0028, [8, 2]); lay(k, LAMP, [[0, 2.5], [1.5, 2.45], [1.2, 3.2], [0, 3.3]], .0028, [7, 3]);
  on(k, Z.plain, 0xb9bec3, .1, .3); lay(k, LAMP, [[1.6, .2], [2.95, .3], [2.9, 1.4], [1.5, 1.55]], .0014, [7, 4]); AMBER(k); lay(k, LAMP, [[1.75, .5], [2.7, .55], [2.6, 1.15], [1.7, 1.2]], .0026, [5, 2]);
  // --- carrier: an arm on each side joined round the back, with a plate and ribs
  SATIN(k); {
    const out = new Net([[S(.55, .822, .193), S(.64, .862, .185), S(.745, .905, .166), S(.88, .925, .138), S(.97, .937, .108), S(1.018, .946, .062), S(1.026, .948, 0)]]), inn = new Net([[S(.575, .822, .176), S(.665, .86, .157), S(.75, .897, .13), S(.86, .918, .098), S(.93, .93, .074), S(.97, .94, .04), S(.974, .942, 0)]]);
    pair(k, () => k.sheet(8, 18, (u, v) => { const a = u * Math.PI * 2, o = out.at(0, v * 6), i = inn.at(0, v * 6), m = mix3(o, i, .5); return add(add(m, sub(o, m), pw(Math.cos(a), .6)), [0, 1, 0], pw(Math.sin(a), .6) * .009); }, { flip: true }));
    bar(k, [[.76, .915, 0, .125, .006], [.8, .921, 0, .118, .009], [.85, .925, 0, .108, .006]], 12, .4); pair(k, () => { k.beam([.03, .925, .84], [.03, .941, .985], .014, .012); k.beam([.085, .9, .81], [.085, .86, .8], .02, .03); }); k.box(.05, .02, .012, 0, .93, 1.01, { b: .003 });
  }
  // --- mudguard: shelf, plate holder and the long tongue behind the wheel
  MATT(k); bar(k, [[.6, .7, 0, .17, .016], [.7, .716, 0, .168, .028], [.82, .724, 0, .155, .034], [.92, .736, 0, .14, .022], [.975, .737, 0, .125, .014], [.997, .734, 0, .1, .006]], 14, .45, 2); bar(k, [[.86, .7, 0, .1, .03], [.895, .63, 0, .102, .03], [.94, .54, 0, .1, .024], [.99, .46, 0, .084, .013], [1.05, .41, 0, .062, .007], [1.1, .382, 0, .044, .004], [1.13, .367, 0, .025, .002]], 14, .45, 2);
  BLACK(k, .5).box(.11, .055, .03, 0, .705, .938, { r: [-.4, 0, 0], b: .005 }); on(k, Z.plain, 0x8c0a12, .15).box(.09, .025, .01, 0, .7135, .953, { r: [-.4, 0, 0], b: .003 });
  { const [a, b] = PLATE, y = unit(sub(a, b)); on(k, Z.plain, 0x111214, .6).sheet(2, 2, (u, v) => add([lerp(-.108, .108, u), lerp(a[1], b[1], v), lerp(a[2], b[2], v)], PN, .002), { two: true, thick: .003 }); k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...y), new THREE.Vector3(...PN)).setPosition(...add(mix3(a, b, .4), PN, .0045))); wing(k, .1, 0xdfe2e5); k.pop(); }
  // --- mudguard on the engine, a shock on each side
  MATT(k).sheet(10, fine ? 14 : 7, (u, v) => { const s = u * 2 - 1, d = lerp(-88, 10, v), p = polar(.324 - .024 * Math.abs(s) ** 3, d, s * lerp(.082, .07, v)); return [p[0], p[1] + RR, p[2] + RZ]; }, { two: true, thick: .004 });
  pair(k, () => {
    const a: V3 = [.118, .45, .735], b: V3 = [.118, .69, .696], t = (q: number) => mix3(a, b, q), n = fine ? 60 : 20; STEEL(k, .28, 0xb9bdc1).cyl(t(-.04), t(.45), .016, .015, 12); STEEL(k, .3).cyl(t(.4), t(1), .008, .008, 8); BLACK(k, .5); k.cyl(t(.9), t(1.02), .025, .022, 14); k.cyl(t(.36), t(.4), .027, .027, 14); STEEL(k, .3, 0xa9adb1).cyl(t(.12), t(.15), .022, .022, 12); on(k, Z.plain, 0x26272a, .3, .4).tube(new Array(n + 1).fill(0).map((_, i): V3 => { const q = i / n, p = t(lerp(.39, .92, q)), w = q * Math.PI * 2 * 7; return [p[0] + Math.cos(w) * .022, p[1], p[2] + Math.sin(w) * .022]; }), .0048, 6);
  });
  // --- right: cooling cover with its folded ribs, header, silencer with the bright blade
  DARK(k); bar(k, [[.14, .24, 0, .1, .05], [.24, .29, 0, .12, .09], [.38, .32, 0, .12, .09], [.5, .33, 0, .08, .07], [.58, .33, -.02, .05, .04]], 10, .5); MATT(k); pod(k, [[.434, .354], [.377, .395], [.32, .375], [.282, .325], [.251, .274], [.27, .23], [.339, .227], [.4, .25]], .08, .16, .012);
  BLACK(k, .5); for (let i = 0; i < (fine ? 6 : 3); i++) { const t = i * (fine ? .0215 : .046), A: V3 = [.163, .378 - t, .392 - t * .18], B: V3 = [.166, .352 - t * .98, .342 - t * .4], C: V3 = [.163, .322 - t * .8, .312 - t * .36]; k.beam(A, B, .012, .0075); k.beam(B, C, .012, .0075); }
  STEEL(k, .4, 0x6d6a66).tube(curve([[.05, .2, .1], [.09, .172, .17], [.125, .175, .28], [.15, .195, .38], [.165, .21, .44]], k), .015, 10);
  SATIN(k); bar(k, [[.405, .222, .165, .02, .022], [.45, .235, .18, .035, .04], [.52, .265, .198, .05, .062], [.61, .315, .212, .058, .078], [.72, .362, .222, .06, .083], [.83, .407, .226, .058, .075], [.89, .432, .226, .05, .058], [.913, .442, .226, .04, .044]], 20, .5, 2);
  STEEL(k, .16, 0xc9cdd1); k.sheet(fine ? 26 : 12, fine ? 5 : 3, (u, v) => { const T = u * 5, t = new Net([[S(.862, .487, .246), S(.73, .444, .262), S(.61, .392, .268), S(.525, .32, .255), S(.478, .258, .23), S(.47, .25, .222)]]).at(0, T), b = new Net([[S(.868, .462, .278), S(.72, .4, .29), S(.655, .345, .288), S(.6, .29, .274), S(.52, .247, .245), S(.474, .246, .224)]]).at(0, T), p = mix3(t, b, v), o = Math.sin(v * Math.PI) * .012 * Math.sin(Math.min(1, u * 1.02) * Math.PI) ** .4; return [p[0] + o, p[1] + o * .4, p[2]]; }, { flip: true, thick: .003, two: true });
  STEEL(k, .3); bolt(k, [.283, .39, .82], [1, 0, 0], .011, .007); bolt(k, [.25, .232, .53], [1, 0, 0], .008, .006); { const p: V3 = [.226, .437, .905], d = unit([0, .3, 1]); BLACK(k, .5).cyl(p, add(p, d, .022), .032, .029, 18); DARK(k).cyl(add(p, d, .0215), add(p, d, .0225), .02, .02, 14); }
  // --- left: belt cover, final drive, air box above, kick start
  STEEL(k, .42, 0x9a9da2); pod(k, [[.5, .345], [.6, .372], [.7, .362], [.752, .32], [.748, .25], [.69, .205], [.58, .2], [.5, .24]], -.075, -.165, .016); BLACK(k, .5); pod(k, [[.19, .29], [.24, .355], [.34, .378], [.5, .366], [.6, .35], [.625, .29], [.58, .235], [.44, .2], [.28, .2], [.2, .235]], -.075, -.19, .018); DARK(k); pod(k, [[.24, .29], [.28, .33], [.35, .335], [.39, .29], [.35, .245], [.28, .245]], -.18, -.196, .004); STEEL(k, .3); for (const [z, y] of [[.222, .315], [.36, .362], [.56, .345], [.56, .245], [.3, .216], [.44, .216]]) bolt(k, [-.19, y, z], [-1, 0, 0], .007, .005); for (const [z, y] of [[.7, .335], [.715, .25], [.62, .222]]) bolt(k, [-.165, y, z], [-1, 0, 0], .007, .005);
  MATT(k); pod(k, [[.38, .43], [.4, .52], [.47, .56], [.62, .55], [.7, .51], [.72, .44], [.66, .405], [.48, .4]], -.1, -.255, .024); BLACK(k, .5); pod(k, [[.44, .44], [.46, .51], [.6, .515], [.66, .48], [.64, .435], [.5, .425]], -.245, -.264, .007); STEEL(k, .3).cyl([.05, RR, RZ], [.09, RR, RZ], .013, .012, 6);
  BLACK(k, .45).tube([[-.19, .285, .3], [-.232, .28, .305], [-.247, .26, .35], [-.252, .22, .45], [-.26, .21, .5]], .0075, 8); k.cyl([-.25, .21, .5], [-.3, .21, .505], .011, .011, 10); k.cyl([-.18, .285, .3], [-.234, .285, .3], .016, .015, 12);
  // --- passenger foot plates, frame ends beside them, main stand
  pair(k, () => { BLACK(k, .48); pod(k, [[.23, .4], [.29, .47], [.36, .49], [.42, .44], [.4, .4], [.345, .36], [.3, .31], [.25, .32], [.225, .355]], .13, .178, .008); STEEL(k, .28, 0xbfc3c7); pod(k, [[.349, .458], [.308, .448], [.241, .375], [.244, .343], [.285, .328], [.32, .382]], .17, .194, .005); });
  BLACK(k, .5); pair(k, () => { k.tube([[.06, .2, .33], [.08, .17, .41], [.13, .13, .52], [.145, .118, .56]], .0095, 8); k.box(.035, .01, .05, .147, .112, .57, { b: .003 }); }); k.tube([[-.1, .15, .46], [.1, .15, .46]], .008, 8);
}

/** Instrument: a flat screen under a hood, facing the rider. */
const screen = (u: number, v: number, o = 0): V3 => { const s = u * 2 - 1; return [s * lerp(.066, .06, v), lerp(1.125, 1.079, v) + o, lerp(-.256, -.208, v) + o * .7]; };
function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, RF, FZ], UPA, t);
  pair(k, () => { BLACK(k, .38).cyl(leg(.095, -.035), leg(.095, .205), .02, .018, 14); k.cyl(leg(.095, .205), leg(.095, .22), .021, .019, 14); STEEL(k, .25, 0xb4b8bc).cyl(leg(.095, .22), leg(.095, .43), .0135, .0135, 12); STEEL(k, .3); k.cyl([.114, RF, FZ], [.123, RF, FZ], .012, .011, 6); bolt(k, add(leg(.095, .17), [.017, 0, 0]), [1, 0, 0], .006); });
  BLACK(k, .5); k.cyl([-.115, RF, FZ], [.115, RF, FZ], .009, .009, 8); k.tube([leg(-.1, .43), leg(.1, .43)], .02, 12, true); k.cyl(add(HEAD, UPA, -.24), add(HEAD, UPA, .08), .028, .022, 14);
  PAINT(k); panel(k, FENDER, 'fbr', .008); DARK(k); draw(k, FENDER, { off: -.007 });
  on(k, Z.plain, 0x9a733a, .35, .5); bar(k, [[-.555, .32, .066, .02, .02], [-.543, .288, .066, .022, .027], [-.553, .254, .066, .02, .02]], 12, .45); BLACK(k, .4); bar(k, [[-.632, .3, .076, .012, .015], [-.59, .292, .079, .012, .019], [-.552, .286, .079, .01, .016]], 10, .5); STEEL(k, .3); for (const y of [.304, .27]) bolt(k, [.088, y, -.55], [1, 0, 0], .006); BLACK(k, .6).tube(curve([[.074, .32, -.535], [.09, .37, -.515], [.092, .43, -.52], [.078, .5, -.52], [.05, .6, -.47]], k), .0045, 6);
  // --- cover, its darker inner half, the lamp in its nose
  PAINT(k); panel(k, COVER, 'r', .01); draw(k, NECK); lip(k, COVER, 'b', .012); MATT(k); lay(k, NECK, [[0, .1], [2.2, .1], [1.9, 2.5], [0, 2.5]], .0012, [10, 7]); lay(k, NECK, [[0, 2.48], [1.92, 2.48], [1.3, 4.98], [0, 4.98]], .0012, [6, 7]);
  DARK(k); line(k, COVER, [onCover(.113, 1.112), onCover(.098, 1.06), onCover(.066, 1.02)] as [number, number][], .0035, .001); line(k, COVER, [onCover(.066, 1.02), onCover(.07, .99)] as [number, number][], .003, .001);
  GLOSS(k); front(k, COVER, onCover, [[0, 1.017], [.068, 1.023], [.034, .983], [0, .983]], .0012, 6, 4); on(k, Z.plain, 0xaab1b7, .12, .5); front(k, COVER, onCover, [[0, 1.011], [.058, 1.0165], [.031, .988], [0, .988]], .0024, 6, 3); on(k, Z.head, 0xf4f8ff, .2); front(k, COVER, onCover, [[0, 1.004], [.043, 1.0085], [.028, .996], [0, .996]], .0034, 5, 1); STEEL(k, .3, 0x6a6f75); front(k, COVER, onCover, [[0, 1.092], [.05, 1.094], [.046, 1.0915], [0, 1.0895]], .0016, 4, 1);
  DARK(k).sheet(12, 5, (u, v) => { const s = u * 2 - 1, q = Math.abs(s) * 4, p = mix3(COVER.at(q, 5), NECK.at(q, 3.4), v); return [p[0] * Math.sign(s || 1) * .99, p[1] + .004, p[2]]; }, { two: true });
  pair(k, () => { const ring = (u: number): V3 => (u < .55 ? COVER.at(4, (u / .55) * 5) : NECK.at(4, 3 - ((u - .55) / .45) * 3)); DARK(k).sheet(18, 2, (u, v) => mix3(ring(u), [.17, 1.035, -.25], v), { two: true }); });
  BLACK(k, .4).sheet(4, 4, (u, v) => screen(lerp(-.1, 1.1, u), lerp(-.16, 1.2, v), -.001), { flip: true }); k.push(0, 0, 0); k.sheet(8, 2, (u, v) => { const s = u * 2 - 1; return [s * .085, lerp(1.142 - .006 * s * s, 1.118, v), lerp(-.246, -.262, v)]; }, { two: true, thick: .004 }); k.pop();
  k.pushM(new THREE.Matrix4().makeRotationX(-.75).setPosition(0, 1.0535, -.1835)); wing(k, .026, 0xc6cacf); k.pop();
  pair(k, () => {
    const G: V3[] = [[.12, 1.048, -.262], [.17, 1.048, -.25], [.21, 1.043, -.232], [.334, 1.019, -.195]], d = unit(sub(G[3], G[2])); BLACK(k, .4).tube(G, .011, 10); RUBBER(k).cyl(G[2], G[3], .016, .016, 16); for (let i = 0; i < (fine ? 8 : 3); i++) { const p = add(G[2], d, .013 + i * .0145); k.cyl(p, add(p, d, .006), .0176, .0176, 14, false); } BLACK(k, .35).cyl(add(G[3], d, -.004), add(G[3], d, .014), .0185, .0155, 16);
    k.push(.186, 1.046, -.226, -.28); BLACK(k, .45).box(.05, .056, .036, 0, 0, 0, { b: .01 }); on(k, Z.plain, 0x4a4d52, .5); k.box(.014, .012, .008, -.008, .012, .019, { b: .003 }); k.box(.012, .01, .008, .008, -.01, .019, { b: .003 }); k.pop();
    STEEL(k, .3, 0xc8ccd0); const L = new Net([[[.18, 1.03, -.3], [.215, 1.02, -.305], [.275, 1.004, -.28], [.34, .985, -.236]]]); k.tube(curve(L.P[0], k), t => lerp(.008, .0045, t), 8); k.cyl(add(L.at(0, 3), [-.004, .001, -.002]), add(L.at(0, 3), [.004, -.001, .002]), .008, .008, 10); BLACK(k, .4).box(.03, .026, .03, .188, 1.032, -.294, { b: .006 });
    // mirror
    BLACK(k, .45).cyl([.186, 1.085, -.268], [.188, 1.118, -.268], .012, .0095, 10); k.tube(curve([[.187, 1.11, -.268], [.19, 1.14, -.268], [.208, 1.17, -.264], [.236, 1.196, -.258], [.262, 1.222, -.252]], k), .006, 8);
    const P: [number, number][] = [[.243, 1.25], [.249, 1.228], [.28, 1.206], [.302, 1.204], [.352, 1.23], [.378, 1.268], [.379, 1.284], [.352, 1.297], [.266, 1.283]], c: [number, number] = [.308, 1.252], loop = new Net([[...P, P[0]].map(([x, y]): V3 => [x, y, 0])]), at = (u: number, s: number, e: number): V3 => { const i = Math.min(8, Math.floor(u * 9)), q = loop.at(0, u * 9), p = mix3(q, mix3(loop.at(0, i), loop.at(0, i + 1), u * 9 - i), .75), x = lerp(c[0], p[0], s), y = lerp(c[1], p[1], s); return [x, y, -.238 + (x - c[0]) * -.12 + (y - c[1]) * .05 + e]; }, prof: [number, number][] = [[.94, 0], [1, -.003], [.98, -.014], [.84, -.028], [.5, -.04], [.001, -.043]];
    SATIN(k).sheet(20, 5, (u, v) => at(u, ...prof[Math.round(v * 5)])); STEEL(k, .04, 0xaebac2).sheet(20, 1, (u, v) => at(1 - u, lerp(.94, .001, v), -.001));
  });
  BLACK(k, .6).tube(curve([[-.2, 1.02, -.29], [-.17, .995, -.33], [-.11, .985, -.335], [-.05, .96, -.32], [-.03, .9, -.31]], k), .004, 6);
}
