/** Yamaha Janus 125: round retro scooter with an egg-shaped lamp, second colour on nose, inner shield and bar cover, pointed tail. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net, type NetOpts } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, curve, DARK, draw, label, line, lip, low, MATT, pair, panel, polar, poly, pw, type Q, rotor, SATIN, seen, side, sideStand, spoke, sub, surface, tyre, unit, whole, word } from './parts.ts';
import { forks, mapped } from './sirius.ts';
import type { Built, Seat } from './types.ts';
import { muffler, round, spring, sweep, turned } from './wave.ts';
import { numberPlate } from './plates.ts';

const RF = .242, RR = .248, FZ = -.63, RZ = .63, RAKE = (26 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, .88, -.325];
const seat: Seat = { hip: [0, .85, .185], hands: [[.29, 1.004, -.226], [-.29, 1.004, -.226]], feet: [[.115, .292, -.13], [-.115, .292, -.13]], lean: .05, door: [-.6, 0, .08] };
export const JANUS = { wheels: [[0, RF, FZ], [0, RR, RZ]] as V3[], radius: [RF, RR] as [number, number], seat, ratio: 1 };

/** Points are [z, y, half width] in metres. */
const S = (z: number, y: number, x = 0): V3 => [x, y, z], { bar, pod } = side(S);
/** A net that faces `out`, whichever way round its points were given. */
const net = (rows: Q[][], out: V3, o: NetOpts = {}) => { const n = new Net(rows.map(r => r.map(q => S(q[0], q[1], q[2]))), o), v = n.normal(n.R * .45, n.C * .5); if (v[0] * out[0] + v[1] * out[1] + v[2] * out[2] < 0) o.flip = true; return n; };
/** Satin paint, and the second colour of the bike. */
const PAINT = (k: Kit) => on(k, Z.paint, 0xffffff, .68, .05), TWO = (k: Kit) => on(k, Z.accent, 0xffffff, .66, .3), CASE = (k: Kit) => on(k, Z.plain, 0x9a9ea3, .4, .5);

// --- front --------------------------------------------------------------------------------------------------------------------------
/** Panel down the middle of the nose, top to bottom, middle to seam. */
const NOSE = net([
  [[-.412, .923], [-.458, .915], [-.5, .888], [-.536, .855], [-.58, .797], [-.613, .742], [-.637, .69], [-.6485, .652], [-.64, .628]],
  [[-.411, .923, .034], [-.457, .912, .028], [-.499, .885, .026], [-.5345, .853, .034], [-.577, .795, .042], [-.609, .74, .048], [-.632, .688, .053], [-.641, .651, .053], [-.63, .629, .05]],
  [[-.402, .922, .066], [-.452, .903, .052], [-.497, .875, .047], [-.525, .848, .064], [-.566, .785, .077], [-.593, .735, .0865], [-.615, .682, .0955], [-.617, .655, .094], [-.6, .632, .09]],
], [0, .4, -1], { middle: true, rs: 4, cs: 3 });
/** Painted half of the shield, top to toe: seam with the nose, front face, crease, edge toward the rider. */
const LEG = (() => { const R: Q[][] = [
  [[-.402, .922, .066], [-.452, .903, .052], [-.497, .875, .047], [-.525, .848, .064], [-.566, .785, .077], [-.593, .735, .0865], [-.615, .682, .0955], [-.6, .632, .09], [-.55, .592, .128], [-.492, .538, .155], [-.45, .487, .17], [-.426, .427, .176], [-.396, .367, .174], [-.379, .31, .165]],
  [[-.392, .92, .092], [-.43, .907, .09], [-.468, .881, .093], [-.495, .852, .105], [-.537, .795, .12], [-.56, .746, .132], [-.562, .7, .145], [-.535, .656, .157], [-.495, .608, .17], [-.448, .545, .179], [-.416, .487, .184], [-.397, .426, .185], [-.374, .367, .181], [-.363, .311, .17]],
  [[-.375, .914, .112], [-.388, .901, .126], [-.418, .873, .137], [-.447, .846, .144], [-.489, .80, .157], [-.503, .758, .17], [-.487, .716, .183], [-.46, .672, .192], [-.428, .612, .197], [-.4, .548, .198], [-.38, .487, .196], [-.365, .425, .192], [-.35, .366, .185], [-.345, .312, .174]],
  [[-.347, .902, .135], [-.331, .889, .155], [-.334, .87, .168], [-.362, .836, .178], [-.405, .79, .191], [-.427, .742, .209], [-.424, .71, .2135], [-.405, .672, .2145], [-.372, .61, .2115], [-.34, .545, .208], [-.314, .485, .204], [-.306, .42, .199], [-.307, .365, .19], [-.312, .313, .178]],
]; R[1] = R[1].map((q, i): Q => [0, 1, 2].map(j => lerp((R[0][i][j]! + R[2][i][j]!) / 2, q[j]!, .3)) as Q); return net(R, [1, 0, -.4], { fold: [2], rs: 3, cs: 3 }); })();
/** Inner shield: middle facing the rider, round the corner to the edge of the painted shield. */
const INNER = net([
  [[-.27, .872], [-.262, .843], [-.262, .81], [-.277, .765], [-.296, .7], [-.293, .65], [-.272, .565], [-.24, .43], [-.217, .355], [-.196, .285]],
  [[-.268, .872, .066], [-.261, .843, .07], [-.262, .81, .074], [-.277, .765, .08], [-.296, .7, .086], [-.293, .65, .088], [-.272, .565, .092], [-.24, .43, .1], [-.217, .355, .104], [-.196, .285, .108]],
  [[-.292, .888, .115], [-.281, .853, .13], [-.283, .815, .1385], [-.299, .765, .1485], [-.317, .7, .1555], [-.312, .65, .1545], [-.286, .565, .1485], [-.2465, .43, .146], [-.2215, .355, .149], [-.199, .285, .154]],
  [[-.345, .9005, .1335], [-.333, .87, .1665], [-.362, .835, .1765], [-.406, .786, .19], [-.4245, .72, .2115], [-.402, .676, .2128], [-.33, .612, .188], [-.24, .42, .1615], [-.217, .345, .1595], [-.206, .3, .162]],
], [0, 0, 1], { middle: true, fold: [2], rs: 3, cs: 3 });
/** Matt black leg panel that widens downward between the two. */
const SHIN = net([
  [[-.405, .675, .213], [-.372, .61, .2105], [-.34, .545, .207], [-.314, .485, .203], [-.306, .42, .198], [-.307, .365, .189], [-.312, .3, .178], [-.322, .25, .172]],
  [[-.404, .676, .2126], [-.352, .613, .205], [-.312, .54, .195], [-.285, .47, .189], [-.272, .4, .184], [-.262, .34, .181], [-.258, .29, .18], [-.262, .25, .18]],
  [[-.403, .677, .2125], [-.33, .612, .188], [-.28, .53, .17], [-.247, .44, .162], [-.225, .37, .1605], [-.212, .33, .16], [-.2, .285, .165], [-.2, .255, .178]],
], [1, 0, .3], { rs: 3, cs: 3 });

// --- floor and body
/** Black side of the floor, rising to a point behind the knee: edge of the mat, crease, side, belly. */
const SILL = net([
  [[-.379, .311, .165], [-.314, .313, .178], [-.27, .264, .17], [-.18, .272, .168], [-.06, .29, .165], [.01, .312, .158], [.07, .366, .156], [.14, .432, .162], [.203, .463, .1835]],
  [[-.382, .272, .16], [-.337, .262, .182], [-.29, .234, .191], [-.18, .239, .197], [-.06, .254, .198], [.045, .27, .196], [.093, .298, .193], [.137, .35, .191], [.17, .388, .188]],
  [[-.381, .226, .148], [-.342, .206, .172], [-.29, .2, .181], [-.18, .201, .188], [-.06, .204, .188], [.06, .212, .187], [.125, .232, .184], [.18, .275, .182], [.212, .335, .181]],
  [[-.373, .182, .1], [-.34, .166, .118], [-.29, .16, .128], [-.18, .154, .14], [-.06, .151, .145], [.06, .15, .145], [.13, .157, .14], [.195, .157, .135], [.232, .178, .135]],
], [1, 0, 0], { fold: [1], rs: 3, cs: 3 });
/** Painted front of the seat box, middle to the seam with the side. */
const BOX = net([
  [[-.05, .58], [-.036, .527], [-.022, .466], [-.024, .4], [-.038, .34], [-.04, .292]],
  [[-.046, .582, .06], [-.032, .529, .06], [-.018, .468, .062], [-.02, .402, .065], [-.034, .342, .07], [-.036, .292, .075]],
  [[-.008, .586, .112], [.005, .535, .112], [.014, .475, .114], [.012, .41, .12], [0, .35, .13], [-.01, .298, .137]],
  [[.11, .625, .152], [.112, .572, .157], [.11, .512, .16], [.1, .452, .16], [.065, .384, .1555], [.02, .318, .15]],
  [[.252, .673, .18], [.268, .636, .189], [.264, .588, .194], [.238, .527, .19], [.206, .466, .183], [.165, .444, .17]],
], [.6, 0, -1], { middle: true, rs: 3, cs: 3 });
/** Rear body: seam that rises from the footboard and turns back under the seat; crease that follows it; flat side; wheel arch. */
const BODY = net([
  [[.164, .383, .179], [.206, .466, .183], [.264, .588, .194], [.252, .673, .18], [.33, .698, .184], [.44, .729, .189], [.6, .751, .187], [.685, .7455, .171], [.755, .743, .149], [.815, .7425, .126], [.855, .7305, .106]],
  [[.198, .394, .19], [.243, .475, .201], [.287, .573, .2135], [.313, .628, .217], [.352, .664, .22], [.42, .69, .2225], [.6, .7265, .2145], [.7, .7245, .191], [.765, .7235, .167], [.825, .7225, .137], [.852, .7225, .119]],
  [[.235, .405, .189], [.273, .455, .1985], [.324, .54, .2095], [.355, .583, .2135], [.4, .62, .2165], [.465, .646, .219], [.61, .682, .212], [.71, .7, .19], [.77, .703, .166], [.82, .7095, .139], [.8475, .7135, .12]],
  [[.27, .417, .187], [.3, .4275, .194], [.367, .492, .204], [.405, .529, .2085], [.456, .565, .2115], [.517, .586, .2125], [.629, .617, .199], [.72, .648, .175], [.765, .664, .157], [.81, .683, .137], [.841, .702, .1165]],
], [1, 0, 0], { fold: [1], corner: [[3, 0]], rs: 3, cs: 3 });
/** Black underside of the tail down to the turn signals. */
const UNDER = net([
  [[.43, .55, .198], [.5, .583, .2], [.629, .619, .19], [.74, .657, .165], [.8, .679, .139], [.842, .704, .115]],
  [[.45, .535, .15], [.52, .565, .158], [.63, .601, .15], [.735, .616, .14], [.783, .645, .124], [.815, .69, .108]],
  [[.45, .53], [.52, .56], [.63, .597], [.735, .612], [.783, .643], [.82, .694]],
], [0, -1, .2], { fold: [1], rs: 2, cs: 3 });
/** Tail lamp, tip on top of the side round to the middle: a shallow U. */
const RED = net([
  [[.722, .7475, .152], [.775, .7565, .118], [.81, .753, .079], [.829, .746, .053], [.835, .7435]],
  [[.75, .7455, .15], [.808, .7455, .126], [.842, .738, .093], [.856, .7315, .055], [.861, .73]],
  [[.79, .743, .138], [.853, .7285, .1075], [.861, .717, .09], [.867, .7125, .05], [.869, .713]],
  [[.80, .742, .134], [.842, .704, .1145], [.847, .6995, .092], [.853, .7025, .05], [.855, .705]],
], [.3, .2, 1], { rs: 3, cs: 4 });
/** Cover in the second colour between seat and lamp. */
const CAP = net([
  [[.64, .79], [.72, .787], [.775, .775], [.814, .758], [.836, .745]],
  [[.64, .785, .075], [.72, .78, .072], [.775, .77, .066], [.812, .755, .058], [.83, .7465, .05]],
  [[.62, .749, .183], [.69, .7475, .167], [.728, .7495, .148], [.777, .758, .115], [.812, .7535, .077]],
], [0, 1, .2], { middle: true, rs: 3, cs: 3 });
/** Seat: top line, lower edge and half width, front to back; the rows between are worked out. */
const SEAT = (() => {
  const T: Q[] = [[-.064, .592, .068], [-.056, .637, .08], [-.037, .687, .09], [0, .74, .103], [.05, .769, .118], [.111, .7765, .139], [.2, .776, .165], [.283, .781, .176], [.377, .793, .184], [.447, .805, .186], [.545, .817, .184], [.62, .825, .176], [.68, .8305, .155], [.735, .832, .122], [.768, .8295, .08]];
  const B: [number, number][] = [[-.06, .575], [-.045, .575], [-.02, .576], [.02, .588], [.068, .61], [.118, .63], [.2, .655], [.27, .679], [.36, .706], [.43, .729], [.53, .7465], [.6, .757], [.655, .788], [.71, .811], [.752, .82]];
  const row = (f: (t: Q, b: [number, number]) => Q) => T.map((t, i) => f(t, B[i]));
  return net([
    row(t => [t[0], t[1]]), row(t => [t[0] + .001, t[1] - .002, t[2]! * .55]), row((t, b) => [lerp(t[0], b[0], .06), lerp(t[1], b[1], .08), t[2]! * .83]),
    row((t, b) => [lerp(t[0], b[0], .3), lerp(t[1], b[1], .34), t[2]! * .975]), row((t, b) => [lerp(t[0], b[0], .7), lerp(t[1], b[1], .7), t[2]!]), row((t, b) => [b[0], b[1], t[2]! * .985]),
  ], [.2, 1, 0], { middle: true, rs: 3, cs: 3 });
})();
const GUARD = net([
  [[.735, .616], [.82, .608], [.852, .575], [.874, .522], [.901, .455], [.925, .4], [.945, .355], [.972, .293]],
  [[.72, .612, .06], [.812, .603, .06], [.846, .57, .062], [.869, .518, .062], [.897, .451, .056], [.922, .396, .048], [.943, .351, .038], [.9715, .2925, .022]],
  [[.66, .597, .11], [.725, .572, .114], [.774, .524, .113], [.816, .473, .107], [.86, .417, .097], [.898, .362, .08], [.931, .319, .063], [.969, .2915, .044]],
], [.2, .4, 1], { middle: true, fold: [1], rs: 3, cs: 3 });
const FENDER = net([
  [[-.852, .458], [-.81, .504], [-.752, .543], [-.667, .58], [-.594, .604], [-.53, .608]],
  [[-.846, .46, .032], [-.802, .5, .052], [-.745, .5385, .062], [-.662, .5755, .066], [-.59, .5985, .066], [-.527, .602, .064]],
  [[-.836, .461, .048], [-.785, .487, .084], [-.73, .519, .101], [-.655, .551, .108], [-.583, .573, .108], [-.522, .577, .105]],
  [[-.828, .4595, .05], [-.77, .472, .086], [-.71, .4825, .105], [-.645, .488, .113], [-.585, .4895, .113], [-.532, .488, .111]],
], [.3, 1, 0], { middle: true, rs: 3, cs: 4 });

// --- handlebar cover
/** Outline of the bright ring round the lamp, and of the glass in it; right half from the top. */
const RING = new Net([[[0, 1.131, -.365], [.036, 1.1275, -.367], [.069, 1.108, -.376], [.091, 1.071, -.389], [.0935, 1.03, -.4], [.084, .998, -.412], [.06, .966, -.422], [.03, .951, -.427], [0, .947, -.428]]]);
const GLASS = new Net([[[0, 1.112, -.402], [.031, 1.1085, -.403], [.0585, 1.092, -.408], [.0785, 1.059, -.415], [.0805, 1.024, -.422], [.071, .993, -.429], [.049, .969, -.434], [.025, .959, -.436], [0, .9565, -.436]]]);
const round8 = (n: Net, u: number): V3 => { const t = (u - Math.floor(u)) * 16, p = n.at(0, t > 8 ? 16 - t : t); return t > 8 ? [-p[0], p[1], p[2]] : p; };
/** Painted front half: ring, bulge, seam with the rear half. */
const HOOD = (() => {
  const r0 = [0, 1, 2, 2.7, 3.4, 4.2, 5, 6, 7, 7.5, 8].map((t): Q => { const p = RING.at(0, t); return [p[2], p[1], p[0]]; });
  return net([r0,
    [[-.347, 1.139], [-.346, 1.133, .046], [-.347, 1.107, .086], [-.345, 1.076, .13], [-.343, 1.048, .164], [-.347, 1.009, .166], [-.355, .98, .132], [-.367, .957, .088], [-.375, .942, .058], [-.381, .934, .033], [-.385, .931]],
    [[-.327, 1.137], [-.325, 1.13, .05], [-.318, 1.095, .1], [-.3, 1.065, .165], [-.277, 1.0445, .225], [-.275, 1.003, .2285], [-.28, .967, .17], [-.285, .942, .1], [-.296, .914, .062], [-.311, .893, .044], [-.32, .891]],
  ], [1, .2, -.5], { corner: [[4, 9], [5, 9]], rs: 4, cs: 3 });
})();
/** Rider's side of the bar cover, in the second colour; the instruments lie in its top. */
const FACE = net([
  [[-.3, 1.132], [-.252, 1.094], [-.21, 1.057], [-.178, 1.03], [-.1735, .999], [-.18, .965], [-.206, .912], [-.234, .857]],
  [[-.297, 1.127, .042], [-.25, 1.09, .058], [-.21, 1.0535, .056], [-.18, 1.027, .05], [-.1755, .998, .047], [-.182, .964, .043], [-.208, .911, .038], [-.235, .857, .034]],
  [[-.293, 1.12, .054], [-.263, 1.085, .092], [-.246, 1.058, .147], [-.24, 1.041, .222], [-.238, .999, .2225], [-.225, .967, .15], [-.229, .92, .082], [-.254, .865, .058]],
], [0, .2, 1], { middle: true, corner: [[3, 9], [4, 9]], rs: 4, cs: 3 });
const REARC = net([
  [[-.325, 1.13, .05], [-.318, 1.095, .1], [-.3, 1.065, .165], [-.277, 1.0445, .225], [-.275, 1.003, .2285], [-.28, .967, .17], [-.29, .928, .078], [-.311, .893, .044]],
  [[-.308, 1.127, .054], [-.291, 1.092, .1], [-.274, 1.063, .16], [-.258, 1.0445, .226], [-.257, 1, .228], [-.252, .966, .163], [-.259, .922, .084], [-.283, .878, .055]],
  [[-.293, 1.12, .054], [-.263, 1.085, .092], [-.246, 1.058, .147], [-.24, 1.041, .222], [-.238, .999, .2225], [-.225, .967, .15], [-.229, .92, .082], [-.254, .865, .058]],
], [1, .2, .2], { corner: [[3, 9], [4, 9]], rs: 2, cs: 3 });

const onLeg = surface(LEG), onBody = surface(BODY), onSill = surface(SILL), onHood = surface(HOOD), faceAt = seen(FACE, 0), noseAt = seen(NOSE, 0);
const dash = (x: number, y: number, o = 0): V3 => { const q = faceAt(Math.abs(x), y), p = FACE.at(...q), n = FACE.normal(...q); return [(p[0] + n[0] * o) * (Math.sign(x) || 1), p[1] + n[1] * o, p[2] + n[2] * o]; };
const nose = (x: number, y: number, o = 0): V3 => { const q = noseAt(Math.abs(x), y), p = NOSE.at(...q), n = NOSE.normal(...q); return [(p[0] + n[0] * o) * (Math.sign(x) || 1), p[1] + n[1] * o, p[2] + n[2] * o]; };
/** Sheet between rows of [z, y] on a side panel, on both sides. */
const sheet = (k: Kit, f: (z: number, y: number, o: number) => V3, rows: [number, number][][], off: number, g: [number, number]) => { const n = new Net(rows.map(r => r.map(([z, y]) => S(z, y)))); pair(k, () => k.sheet(whole(k, low(k) ? Math.ceil(g[0] / 2) : g[0]), whole(k, low(k) ? Math.ceil(g[1] / 2) : g[1]), (u, v) => { const p = n.at(v * n.R, u * n.C); return f(p[2], p[1], off); })); };
/** Turn signal: rear edge from its front tip over the top to the lower tip, middle, edge at the wheel. */
const TURN: [number, number][][] = [
  [[-.579, .6275], [-.548, .651], [-.521, .6585], [-.501, .64], [-.4895, .588], [-.4945, .543]],
  [[-.579, .626], [-.552, .63], [-.53, .625], [-.514, .605], [-.5, .572], [-.4952, .542]],
  [[-.578, .6235], [-.557, .6065], [-.539, .5895], [-.523, .572], [-.508, .5555], [-.496, .5415]],
];

// --- lettering ----------------------------------------------------------------------------------------------------------------------
/** Graphics of each paint: long stripe, block, thin stripe, the written name. */
interface Look { hot: string; block: string; thin: string; name: string }
const GREYBLACK: Look = { hot: '#a00f1c', block: '#121315', thin: '#b9c3cb', name: '#101113' };
const LOOKS: Record<number, Look> = {
  0x55555b: GREYBLACK, 0xa81019: { hot: '#0f1012', block: '#121315', thin: '#c9ced3', name: '#f0f1f2' }, 0x222326: { hot: '#b3121f', block: '#08090a', thin: '#8f969c', name: '#d3d7da' },
  0x23366f: { hot: '#c2ccd8', block: '#0c1020', thin: '#8ea0bd', name: '#e6eaef' }, 0xecebea: { hot: '#d8447f', block: '#17181a', thin: '#9aa3aa', name: '#17181a' }, 0x58adb0: { hot: '#e0568c', block: '#17181a', thin: '#e4ecec', name: '#101113' },
};
const SBOX: Box = [.22, .69, .77, .46], LBOX: Box = [-.41, .42, -.295, .33];
const CELL = { body: [.002, .002, .998, .42], leg: [.002, .43, .33, .69], name: [.34, .43, .998, .61], floor: [.34, .615, .998, .69], plate: [.002, .695, .33, .905], yamaha: [.34, .695, .66, .775], small: [.67, .695, .998, .795], ring: [.34, .78, .46, .9], dial: [.47, .8, .668, .998], fan: [.75, .8, .948, .998] } satisfies Record<string, Box>;
/** The name in handwriting: strokes of curves in a frame 100 wide and 28 high. */
function script(g: CanvasRenderingContext2D, ink: string, pen: number) {
  g.strokeStyle = ink; g.lineWidth = pen; g.lineJoin = g.lineCap = 'round'; g.beginPath();
  const m = (...p: number[]) => g.moveTo(p[0], p[1]), b = (...p: number[]) => g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]), l = (...p: number[]) => g.lineTo(p[0], p[1]);
  m(17, 3); l(36, 2); m(33, 2.5); b(28, 10, 25, 17, 20, 22); b(15, 26, 8, 25, 2, 26.5); // J with its long tail
  m(44, 10.5); b(37, 9.5, 31, 14, 29.5, 18.5); b(29, 22, 35, 21.5, 38, 18.5); b(41, 15.5, 43, 12.5, 44, 10.5); b(42, 15, 39, 20.5, 43, 20.5); // a
  m(51, 10.5); l(46.5, 20.5); m(49, 15); b(53, 11, 59, 9, 58.5, 12.5); b(58, 15, 54, 20.5, 58, 20.5); // n
  m(67, 10.5); b(65, 14.5, 61, 20, 65, 20.5); b(69, 20.5, 73, 15.5, 75, 10.5); b(73, 15, 70.5, 20.5, 74.5, 20.5); // u
  m(94, 10.5); b(88, 9, 82, 10, 82, 13); b(82, 15.8, 89, 14.6, 88, 17.6); b(87, 21, 80, 21, 75.5, 20.3); // s
  g.stroke();
}
function letters(g: CanvasRenderingContext2D, size: number, _: boolean, body: number) {
  g.clearRect(0, 0, size, size); const L = LOOKS[body] ?? GREYBLACK;
  type P = [number, number];
  const view = (c: Box, b: Box, f: (q: (col: string, ...p: P[]) => void) => void) => { g.save(); g.beginPath(); g.rect(c[0] * size, c[1] * size, (c[2] - c[0]) * size, (c[3] - c[1]) * size); g.clip(); f((col, ...p) => poly(g, p.map(([z, y]) => [lerp(c[0], c[2], (z - b[0]) / (b[2] - b[0])) * size, lerp(c[1], c[3], (y - b[1]) / (b[3] - b[1])) * size]), col)); g.restore(); };
  view(CELL.body, SBOX, q => {
    q(L.block, [.283, .568], [.449, .6155], [.398, .564], [.391, .55], [.346, .516], [.231, .472]);
    q(L.thin, [.24, .489], [.25, .5015], [.4, .5555], [.38, .5445]);
    // long stripe: hatched head, body that thins out, hatched end
    q(L.hot, [.338, .5445], [.349, .5695], [.398, .5855], [.47, .6085], [.601, .6465], [.66, .661], [.66, .6535], [.601, .634], [.47, .5965], [.4, .5715]);
    for (const [z, y] of [[.305, .5345], [.3155, .5375], [.326, .5405]]) q(L.hot, [z, y], [z + .0105, y + .0245], [z + .0165, y + .0265], [z + .006, y + .002]);
    for (let i = 0; i < 15; i++) { const z = .664 + i * .0062, t = i / 15, y = lerp(.6552, .6835, t), h = lerp(.0066, .002, t); q(L.hot, [z, y], [z + .003, y + h], [z + .0066, y + h + .001], [z + .0036, y + .001]); }
  });
  view(CELL.leg, LBOX, q => { q(L.block, [-.332, .404], [-.29, .421], [-.29, .3735], [-.356, .355], [-.343, .376]); q(L.hot, [-.42, .368], [-.343, .3885], [-.346, .378], [-.42, .3545]); q(L.thin, [-.39, .335], [-.38, .3475], [-.29, .373], [-.29, .3655]); });
  const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.beginPath(); g.rect(b[0] * size, b[1] * size, (b[2] - b[0]) * size, (b[3] - b[1]) * size); g.clip(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  const ink = (c: string, t: string, x: number, y: number, h: number, w: number, pen: number, slant = 0) => { g.strokeStyle = c; word(g, t, x, y, h, w, pen, slant); };
  cell(CELL.name, 102, () => { g.translate(1, 0); script(g, L.name, 3.1); }); cell(CELL.small, 102, () => { g.translate(1, 1); script(g, L.name, 3.5); g.fillStyle = L.hot === '#0f1012' ? '#f0f1f2' : L.hot; g.beginPath(); g.moveTo(4, 29); g.lineTo(88, 24.5); g.lineTo(88, 26.5); g.lineTo(4, 30.5); g.fill(); });
  cell(CELL.floor, 270, h => { ink('#e3e6e8', 'LIMITED', 2, h * .3, h * .42, 7.6, 2.4, .3); ink('#c4161f', 'EDITION', 66, h * .3, h * .42, 7.6, 2.4, .3); g.fillStyle = '#b3121f'; const bar = (x: number, w: number) => { g.beginPath(); g.moveTo(x, h * .72); g.lineTo(x + 5, h * .3); g.lineTo(x + w + 5, h * .3); g.lineTo(x + w, h * .72); g.fill(); }; for (let i = 0; i < 4; i++) bar(134 + i * 5, 2.6); bar(154, 64); for (let i = 0; i < 9; i++) bar(221 + i * 5, 2.6); });
  cell(CELL.plate, 200, h => { forks(g, 35, h * .4, 14, '#e8eaec', '#c4161f'); ink('#d11826', 'YAMAHA', 56, h * .4 - 10, 20, 17, 5.2); g.save(); g.translate(82, h * .58); g.scale(.62, .62); script(g, '#d5d8da', 2.4); g.restore(); });
  cell(CELL.yamaha, 125, h => ink('#33363a', 'YAMAHA', 2, h * .2, h * .6, 17, 5)); cell(CELL.ring, 100, h => forks(g, 50, h / 2, 47, '#d6dadd', '#17181a'));
  cell(CELL.dial, 100, h => {
    const c = Math.min(50, h / 2); g.fillStyle = '#0b0c0f'; g.beginPath(); g.arc(50, c, 49, 0, 7); g.fill(); g.strokeStyle = '#8d939a'; g.lineWidth = 1.2; g.beginPath(); g.arc(50, c, 47, 0, 7); g.stroke(); g.strokeStyle = '#eef1f4';
    for (let i = 0; i <= 28; i++) { const a = lerp(2.75, 6.68, i / 28), r = i % 4 ? 38 : 34; g.lineWidth = i % 4 ? .8 : 1.8; g.beginPath(); g.moveTo(50 + Math.cos(a) * r, c + Math.sin(a) * r); g.lineTo(50 + Math.cos(a) * 43, c + Math.sin(a) * 43); g.stroke(); }
    g.fillStyle = '#e6eaee'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; for (let i = 0; i <= 7; i++) { const a = lerp(2.75, 6.68, i / 7); g.fillText(String(i * 20), 50 + Math.cos(a) * 27, c + Math.sin(a) * 27 + 2); }
    g.strokeStyle = '#ff3b22'; g.lineWidth = 2; g.beginPath(); g.moveTo(50, c); g.lineTo(50 + Math.cos(2.75) * 38, c + Math.sin(2.75) * 38); g.stroke(); g.fillStyle = '#24272c'; g.beginPath(); g.arc(50, c, 6, 0, 7); g.fill();
    g.fillStyle = '#9fb4a4'; g.fillRect(33, c + 17, 34, 13); g.fillStyle = '#1c2420'; g.font = '700 9px sans-serif'; g.fillText('01204', 50, c + 27); for (const [x, q] of [[22, '#1fae68'], [78, '#1fae68'], [26, '#2b62e8'], [74, '#d98a1c']] as const) { g.fillStyle = q; g.beginPath(); g.arc(x, c + (x === 22 || x === 78 ? 20 : 28), 2.4, 0, 7); g.fill(); }
  });
  cell(CELL.fan, 100, () => { g.beginPath(); g.arc(50, 50, 49, 0, 7); g.clip(); g.fillStyle = '#050506'; g.fillRect(0, 0, 100, 100); g.strokeStyle = '#34373b'; g.lineWidth = 3; const r = 11.5; for (let i = -1; i < 7; i++) for (let j = -1; j < 7; j++) { const x = i * r * 1.732 + (j % 2 ? r * .866 : 0) + 4, y = j * r * 1.5 + 5; g.beginPath(); for (let a = 0; a < 7; a++) { const q = (a * Math.PI) / 3 + Math.PI / 6; g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } g.stroke(); } g.fillStyle = '#c3c7ca'; g.beginPath(); g.arc(50, 50, 6, 0, 7); g.fill(); g.fillStyle = '#4a4d51'; g.beginPath(); g.arc(50, 50, 2.6, 0, 7); g.fill(); });
}
function skins(k: Kit) {
  const over = (n: Net, c: Box, b: Box, cell: NonNullable<NetOpts['cell']>) => mapped(k, () => draw(k, n, { off: .0009, cell }), (z, y) => { const t = (v: number) => Math.min(.998, Math.max(.002, v)); return [lerp(c[0], c[2], t((z - b[0]) / (b[2] - b[0]))), lerp(c[1], c[3], t((y - b[1]) / (b[3] - b[1])))]; });
  over(BODY, CELL.body, SBOX, (r, c) => c < 9 && r > 0); over(LEG, CELL.leg, LBOX, (_, c) => c >= 10 && c < 13);
  label(k, onBody, CELL.name, [.553, .6375], [.683, .6745], .0355, 10); label(k, onSill, CELL.floor, [-.262, .2195], [.045, .2465], .0135, 12);
}

// --- the bike -----------------------------------------------------------------------------------------------------------------------
export function janus(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(81), glass = K(82), st = K(83), fine = detail > .6, shade = (y: number) => lerp(.45, 1, Math.min(1, Math.max(0, (y - .06) / .4)));
  k.aoFn = (x, y, z) => shade(y) * (Math.abs(x) < .1 && y > .16 && y < .56 ? (z > .2 ? .62 : z < -.33 ? .85 : 1) : 1);
  bodywork(k, fine); engine(k, fine); rear(k, fine);
  const inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(new THREE.Vector3(...HEAD)).invert();
  st.aoFn = (_, y) => shade(y + .88); st.pushM(inv); steering(st, fine); st.pop();
  const D = K(84), E = K(85); for (const q of [D, E]) q.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); skins(D);
  badge(D, CELL.ring, (u, v) => nose((.5 - u) * .0245, .9 + (.5 - v) * .022, .0042), 4, 3);
  badge(D, CELL.fan, (u, v) => [.1735, .286 + .0585 * (1 - 2 * v), .316 + .0585 * (1 - 2 * u)], 1, 1); badge(D, CELL.yamaha, (u, v) => [-.2368, lerp(.243, .224, v), lerp(.552, .614, u)], 1, 1); badge(D, CELL.yamaha, (u, v) => [lerp(-.034, .034, u), lerp(.849, .834, v), .8935], 1, 1);
  // the small name, on the rider's left only
  badge(D, CELL.small, (u, v) => { const p = onLeg(lerp(-.519, -.443, u), lerp(.838, .858, u) + lerp(.0115, -.0115, v), .0019); return [-p[0], p[1], p[2]]; }, 6, 2);
  E.pushM(inv); E.sheet(low(E) ? 14 : 28, 3, (u, v) => { const a = u * Math.PI * 2, y = Math.cos(a) * v, x = Math.sin(a) * v; return dash(x * (1 + .1 * y) * .064 || 1e-5, 1.079 + y * .038, .003); }, { uv: (u, v) => { const a = u * Math.PI * 2, c = CELL.dial; return [lerp(c[0], c[2], .5 + Math.sin(a) * v * .49), lerp(c[1], c[3], .5 - Math.cos(a) * v * .49)]; } }); E.pop();
  const w = [K(86), K(87)]; cast(w[0], RF, .04, false); cast(w[1], RR, .05, true);
  return { body: k, glass, stand: sideStand(K(88), [-.1, .18, .13], -.24, .06, [-.1, -.1, 1]), steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, each: true, draw: letters }, { kit: E, steer: true, draw: letters }] };
}

/** Black cast wheel with five broad spokes, a deep groove down each. */
function cast(k: Kit, r: number, h: number, back: boolean) {
  const fine = !low(k), alloy = () => on(k, Z.plain, 0x1a1b1d, .3, .2), t = back ? .014 : .012; tyre(k, r, .178, h, alloy, .03); alloy();
  turned(k, 0, 0, back ? [[.02, -.05], [.066, -.05], [.074, -.042], [.074, .034], [.066, .042], [.02, .044]] : [[.016, -.052], [.03, -.05], [.036, -.03], [.036, .026], [.028, .034], [.016, .036]], 24);
  for (let i = 0; i < 5; i++) {
    const a = i * 72 + (back ? 20 : 34), at = (rad: number, s: number, x = 0): V3 => add(polar(rad, a, x), polar(s, a + 90, 0));
    alloy(); spoke(k, [at(back ? .066 : .026, 0), at(.095, 0), at(.135, 0), at(.16, 0)], [.021, .0165, .0165, .027], [t, t, t * .95, t]);
    for (const s of [1, -1]) { alloy(); for (const q of fine ? [1, -1] : []) spoke(k, [at(back ? .068 : .034, q * .0125, s * t), at(.1, q * .0095, s * t), at(.15, q * .013, s * t)], [.0032, .003, .003], [.0035, .0035, .0025]); DARK(k); k.beam(at(back ? .076 : .045, 0, s * (t + .0004)), at(.142, 0, s * (t + .0002)), .009, .0012, { b: 0 }); }
  }
  STEEL(k, .3); k.cyl([-.058, 0, 0], [.058, 0, 0], .0095, .0095, 10); if (!back) rotor(k, h, 1, .089);
}

function bodywork(k: Kit, fine: boolean) {
  TWO(k); draw(k, NOSE); lip(k, NOSE, 'r', .014);
  // black trim down the nose with the running light, thin bright edge
  const W = new Net([[[.0665, 0, 0], [.054, 0, 0], [.044, 0, 0], [.0385, 0, 0], [.036, 0, 0], [.0345, 0, 0], [.0335, 0, 0], [.03, 0, 0], [.021, 0, 0], [.001, 0, 0]]]), YS = [.9215, .905, .89, .872, .845, .81, .775, .745, .727, .7175], yAt = (t: number) => { const i = Math.min(8, Math.floor(t)); return lerp(YS[i], YS[i + 1], t - i); };
  const keyhole = (sx: number, o: number, t0: number, nu: number, nv: number, dy = 0) => k.sheet(whole(k, nu), whole(k, nv), (u, v) => { const t = lerp(t0, 9, v), s = u * 2 - 1, e = Math.min(1, (1 - Math.abs(s)) * 7); return nose(s * (W.at(0, t)[0] * sx), yAt(t) + dy * v, o * Math.sqrt(e) + .0006); }, { flip: true });
  on(k, Z.plain, 0x292b2e, .5); keyhole(1, .0034, 0, 14, 18);
  GLOSS(k); k.sheet(8, whole(k, 14), (u, v) => { const s = u * 2 - 1, a = lerp(.02, 1, v); return nose(s * .0225 * Math.pow(Math.sin(Math.PI * lerp(.12, 1, a)), .35) || 1e-5, lerp(.879, .731, v), .0044); }, { flip: true });
  on(k, Z.head, 0xb9bec3, .2, .3); k.sheet(2, whole(k, 6), (u, v) => { const s = u * 2 - 1, y = lerp(.862, .75, v); return nose(s * (y > .77 ? .0052 : lerp(.0008, .0052, (y - .75) / .02)) || 1e-5, y, .0053); }, { flip: true });
  on(k, Z.plain, 0xdfe3e6, .12, .4); pair(k, () => k.sheet(2, whole(k, 6), (u, v) => { const y = lerp(.868, .748, v); return nose(lerp(.006, .0105, u) * (y > .772 ? 1 : lerp(.35, 1, (y - .748) / .024)), y, .005); }, { flip: true }));
  PAINT(k); panel(k, LEG, 'bf', .016); DARK(k); line(k, LEG, [[.02, .2], [.02, 2], [.02, 4], [.02, 6.8]], .0022, .0006);
  // turn signal: clear reflector in strips, amber bulb behind
  GLOSS(k); sheet(k, onLeg, TURN, .0012, [12, 4]); const T = new Net(TURN.map(r => r.map(([z, y]) => S(z, y)))), cut = (a: number, b: number, v0: number, v1: number): [number, number][][] => [v0, (v0 + v1) / 2, v1].map(v => [a, lerp(a, b, .5), b].map((u): [number, number] => { const p = T.at(v * 2, .12 + u * 4.76); return [p[2], p[1]]; }));
  for (const [i, c] of [0xd9dde0, 0xa4a9ad, 0xc6cbce, 0x8f9498, 0xd2d6d9, 0xa9aeb2].entries()) { on(k, Z.plain, c, .1, .45); sheet(k, onLeg, cut(i / 6, (i + 1) / 6, .07, .93), .003, [2, 3]); }
  on(k, Z.turn, 0xa3591c, .2); pair(k, () => { const p = onLeg(-.533, .624, .003), q = onLeg(-.533, .624, .006); k.cyl(p, q, .0165, .012, 16); });
  TWO(k); panel(k, INNER, 'f', .02, { cell: (_, c) => c < 7 }); MATT(k); draw(k, INNER, { cell: (_, c) => c >= 7 }); draw(k, SHIN); DARK(k); line(k, INNER, [[2.97, .05], [2.97, 2], [2.97, 4.6]], .003, .001);
  // floor
  MATT(k); panel(k, SILL, 'f', .01); k.sheet(12, 12, (u, v) => { const s = u * 2 - 1, e = SILL.at(0, 1.2 + v * 4), t = Math.abs(s); return [e[0] * s, lerp(e[1] + .006, e[1], Math.pow(t, 8)), e[2]]; }); on(k, Z.plain, 0x2c2e31, .75);
  if (fine) for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const y = SILL.at(0, 2.1 + i * .22); k.box(.115, .004, .0055, s * .078, y[1] + .0075, y[2], { b: .001 }); } DARK(k).sheet(6, 8, (u, v) => { const p = SILL.at(3, v * 8); return [p[0] * (u * 2 - 1), p[1] + .001, p[2]]; });
  // body and seat
  PAINT(k); draw(k, BOX); panel(k, BODY, 'b', .016); DARK(k); line(k, BODY, [[.03, .4], [.03, 1], [.03, 2], [.03, 2.95]], .0025, .0008); MATT(k); draw(k, UNDER); TWO(k); panel(k, CAP, 'b', .008);
  on(k, Z.plain, 0x1c1d1f, .74); draw(k, SEAT); { const under = (n: number, m: number, at: (t: number) => V3, g: V3) => pair(k, () => k.sheet(whole(k, n), m, (u, v) => { const p = at(u); return [p[0] * (1 - g[0] * v), p[1] + g[1] * v, p[2] + g[2] * v]; }, { two: true })); under(20, 1, u => SEAT.at(5, u * 14), [.12, -.004, 0]); under(8, 1, u => SEAT.at(u * 5, 0), [.1, -.003, .035]); } on(k, Z.plain, 0xe4e5e4, .6); line(k, SEAT, [[4.9, 8.12], [4, 8.2], [3, 8.5], [2.45, 9], [2.2, 9.7], [2.1, 11], [2.05, 12.4]], .0042, .0012); k.sheet(whole(k, 16), 1, (u, v) => { const s = u * 2 - 1, a = Math.abs(s), q = a > .55 ? [2.05 * lerp(.72, 1, (a - .55) / .45), lerp(13.55, 12.4, Math.pow((a - .55) / .45, 1.2))] : [2.05 * .72 * a / .55, 13.55], p = SEAT.at(q[0], q[1] + (v - .5) * .075), n = SEAT.normal(q[0], q[1]); return [(p[0] + n[0] * .0012) * (Math.sign(s) || 1), p[1] + .0014, p[2]]; }, { two: true });
  DARK(k); bar(k, [[.05, .52, 0, .08, .05], [.14, .57, 0, .13, .05], [.3, .64, 0, .16, .05], [.5, .69, 0, .17, .045], [.68, .72, 0, .13, .025]], 12, .5);
  // tail lamp
  on(k, Z.plain, 0x56040a, .1); draw(k, RED); lip(k, RED, 'b', .008); DARK(k); pair(k, () => k.sheet(whole(k, 8), 1, (u, v) => { const a = BODY.at(0, 6 + u * 4), b = CAP.at(2, u * 4), p = mix3(a, b, v); return [p[0], p[1] - .0035, p[2] - .002]; }, { two: true })); on(k, Z.plain, 0x860c13, .08); RED.patch(k, [[.18, .5], [.12, 3.97], [.9, 3.97], [.9, .9]], .0012, low(k) ? [2, 3] : [3, 12]); on(k, Z.tail, 0x6b060b, .15); line(k, RED, [[1.2, 1], [1.2, 2], [1.2, 3], [1.2, 3.98]], .0065, .0012); on(k, Z.plain, 0x3f0305, .15); line(k, RED, [[2.02, 1.1], [2.02, 2], [2.02, 3.98]], .002, .001);
  // rear turn signals in the underside
  pair(k, () => { const q = (x: number, y: number, o = 0): V3 => [x, y - o * .5, lerp(.79, .826, (y - .643) / .05) + o * .85], P: [number, number][] = [[.05, .677], [.104, .6765], [.116, .664], [.105, .651], [.064, .652]], c: [number, number] = [.086, .665]; GLOSS(k); const fan = (g: number, o: number) => k.sheet(whole(k, 5), whole(k, 1), (u, v) => { const i = Math.floor(u * 5 + 1e-6) % 5; return q(lerp(lerp(c[0], P[i][0], g), c[0], v), lerp(lerp(c[1], P[i][1], g), c[1], v), o); }, { two: true }); fan(1.12, .006); on(k, Z.plain, 0xc9cdd0, .1, .45); fan(1, .0085); on(k, Z.turn, 0xa3591c, .2); fan(.62, .011); });
  // lining behind the front wheel, lid under the bar
  { const M = new Net([[S(-.555, .63), S(-.492, .545), S(-.446, .46), S(-.404, .37), S(-.376, .27), S(-.366, .176)]]), wall = (s: number, v: number): V3 => { const e = v < .8 ? LEG.at(.02, 7 + (v / .8) * 6) : SILL.at(lerp(1, 3, (v - .8) / .2), 0), m = M.at(0, v * 5), t = Math.pow(Math.abs(s), 9); return [e[0] * s * .99, lerp(m[1], e[1], t), lerp(m[2] + .012 * s * s, e[2] + .003, t)]; };
    on(k, Z.plain, 0x3b3d41, .7).sheet(16, 12, (u, v) => wall(u * 2 - 1, v), { two: true }); if (fine) { on(k, Z.plain, 0x44474b, .6); for (const s of [.34, .62]) pair(k, () => k.tube(Array.from({ length: 8 }, (_, i) => add(wall(s, .12 + i * .1), [0, 0, -.001])), .0035, 5)); } }
  DARK(k).sheet(16, 4, (u, v) => { const s = u * 2 - 1, q = Math.abs(s), a = q < .5 ? NOSE.at(q * 4, 0) : LEG.at((q - .5) * 6, 0), b = INNER.at(q * 3, 0), p = mix3(a, b, v); return [p[0] * (Math.sign(s) || 1), p[1] - .004 - .02 * Math.sin(v * Math.PI) * (1 - q), p[2]]; }, { two: true });
  // key, bag hook, small pocket lid
  { const p = INNER.at(1.7, 2.2), n = INNER.normal(1.7, 2.2); GLOSS(k).cyl(p, add(p, n, .008), .021, .0195, 20); STEEL(k, .3, 0x9aa0a6).cyl(add(p, n, .008), add(p, n, .011), .0125, .0118, 16); DARK(k).box(.0024, .012, .001, p[0] + n[0] * .0113, p[1] + n[1] * .0113, p[2] + n[2] * .0113, { b: 0 }); }
  BLACK(k, .45); k.box(.026, .05, .012, 0, .752, -.279, { b: .004, r: [-.25, 0, 0] }); k.tube(curve([[0, .744, -.274], [0, .742, -.258], [0, .757, -.248], [0, .778, -.25]], k), .0045, 8, true);
}

function engine(k: Kit, fine: boolean) {
  DARK(k); bar(k, [[.1, .3, 0, .11, .06], [.22, .34, 0, .12, .09], [.36, .36, 0, .1, .09], [.5, .35, -.02, .07, .06]], 10, .5); CASE(k); bar(k, [[.2, .185, 0, .11, .03], [.3, .185, 0, .11, .035], [.4, .2, 0, .08, .025]], 12, .45);
  // left: bright gear case, black belt cover with its drum, air box above
  CASE(k); pod(k, [[.24, .29], [.29, .33], [.6, .345], [.659, .345], [.676, .306], [.704, .297], [.717, .25], [.711, .215], [.681, .184], [.62, .16], [.5, .165], [.36, .175], [.27, .18], [.23, .22]], -.06, -.15, .012); turned(k, .238, .676, [[.03, .15], [.03, .158], [.022, .162], [.001, .163]], 18, -1);
  MATT(k); pod(k, round([[.265, .291], [.291, .334], [.317, .376], [.347, .384], [.386, .365], [.473, .363], [.512, .344], [.577, .336], [.62, .31], [.65, .275], [.661, .232], [.646, .197], [.598, .167], [.559, .152], [.49, .17], [.403, .183], [.334, .209], [.295, .226], [.269, .256]], low(k) ? 1 : 2), -.14, -.2, .014);
  SATIN(k); turned(k, .249, .582, [[.0755, .19], [.0755, .222], [.07, .232], [.06, .2355], [.0001, .2365]], fine ? 36 : 24, -1); pod(k, [[.46, .22], [.47, .3], [.55, .322], [.56, .18], [.49, .19]], -.19, -.212, .008);
  BLACK(k, .5); turned(k, .271, .384, [[.043, .198], [.043, .206], [.039, .209], [.036, .206], [.035, .201]], fine ? 30 : 18, -1); DARK(k); turned(k, .271, .384, [[.035, .2015], [.0001, .2015]], 24, -1);
  STEEL(k, .4, 0xc3c7ca).box(.001, .032, .078, -.213, .262, .482, { b: 0, r: [.03, 0, 0] }); STEEL(k, .3, 0xc3c7ca); if (fine) for (const [z, y] of [[.3, .322], [.355, .36], [.28, .26], [.335, .222], [.425, .19], [.47, .185], [.64, .29], [.62, .327]] as const) { k.cyl([-.198, y, z], [-.2025, y, z], .0085, .008, 12); bolt(k, [-.2025, y, z], [-1, 0, 0], .0055, .004); }
  MATT(k); pod(k, [[.335, .375], [.36, .405], [.41, .447], [.503, .446], [.575, .429], [.6, .362], [.585, .345], [.49, .366], [.382, .369]], -.08, -.205, .018); SATIN(k); line2(k, [[-.206, .425, .43], [-.206, .427, .5], [-.206, .414, .562]], .003);
  // kick lever
  BLACK(k, .45); sweep(k, [[-.222, .256, .5], [-.236, .24, .497], [-.238, .2, .492], [-.238, .16, .49]], [.008, .0075, .007, .008], [.005, .005, .005, .005], [1, 0, 0], 8, 2); k.box(.05, .012, .034, -.256, .121, .503, { b: .003 }); k.beam([-.238, .165, .49], [-.24, .124, .498], .012, .01, { b: .002 }); k.cyl([-.2, .256, .5], [-.226, .256, .5], .013, .012, 14);
  // right: fan housing with its grille, cylinder shroud below
  SATIN(k); pod(k, round([[.405, .289], [.397, .342], [.36, .379], [.307, .393], [.253, .358], [.227, .31], [.237, .256], [.28, .225], [.333, .216], [.381, .236]], low(k) ? 1 : 2), .06, .155, .014); BLACK(k, .5); turned(k, .286, .316, [[.069, .15], [.069, .166], [.0645, .172], [.0595, .172], [.0585, .165]], fine ? 36 : 20); DARK(k); turned(k, .286, .316, [[.0588, .168], [.0001, .168]], 24);
  MATT(k); pod(k, [[.21, .25], [.24, .195], [.33, .188], [.42, .2], [.43, .228], [.36, .213], [.28, .22], [.235, .265]], .06, .14, .008); STEEL(k, .3, 0xb9bdc2); if (fine) for (const [z, y] of [[.4, .36], [.41, .325], [.405, .27], [.245, .372], [.385, .372]] as const) bolt(k, [.15, y, z], [1, 0, 0], .0065, .006); CASE(k); k.cyl([-.115, .182, .25], [.115, .182, .25], .017, .017, 16);
  STEEL(k, .5, 0x4a4b4d); k.tube(curve([[.05, .24, .2], [.075, .195, .2], [.1, .172, .25], [.125, .178, .33], [.145, .2, .4]], k), .014, 12);
}
const line2 = (k: Kit, p: V3[], r: number) => k.tube(p, r, 6);

/** Middle of the silencer: [z, y, x, half width, half height]. */
const PIPE = [[.385, .195, .142, .018, .018], [.43, .214, .16, .036, .036], [.49, .243, .178, .045, .052], [.57, .275, .186, .048, .061], [.67, .305, .188, .049, .063], [.77, .332, .188, .046, .059], [.835, .35, .187, .041, .05]];
/** Number plate, 0..1 across (reading direction from behind) and down, and the way it faces. */
const PA: V3 = [0, .527, .8735], PB: V3 = [0, .4, .9285], PN = unit([0, PB[2] - PA[2], PA[1] - PB[1]]), plate = (u: number, v: number): V3 => [lerp(-.1, .1, u), lerp(PA[1], PB[1], v), lerp(PA[2], PB[2], v)];
function rear(k: Kit, fine: boolean) {
  { const { spot, shell } = muffler(k, fine, PIPE), D = Math.PI / 180; MATT(k); shell(-74, 66, .5, 5.5, .009, .4); SATIN(k); shell(-60, 24, 1.1, 5.2, .0112, .7); for (const t of [2.1, 4.7]) { const p = spot(t, -14 * D, .0105); BLACK(k, .3).cyl(p, add(p, [1, -.1, 0], .002), .0095, .009, 14); STEEL(k, .35, 0x8d9196).cyl(add(p, [1, -.1, 0], .002), add(p, [1, -.1, 0], .0035), .005, .0045, 6); } }
  BLACK(k, .5); bar(k, [[.39, .345, .1, .008, .03], [.47, .33, .11, .008, .026], [.56, .318, .125, .007, .016]], 10, .4); bar(k, [[.44, .33, .07, .011, .022], [.54, .29, .072, .011, .02], [.63, .248, .074, .015, .02]], 10, .45); STEEL(k, .3).cyl([.05, RR, RZ], [.094, RR, RZ], .012, .011, 6);
  // drum plate with its lever and rod on the left
  CASE(k); turned(k, RR, RZ, [[.07, .05], [.071, .058], [.05, .064], [.012, .066]], 24, -1); STEEL(k, .3, 0xb4b8bc); k.beam([-.155, .19, .69], [-.155, .14, .7], .006, .016, { b: .002 }); k.cyl([-.155, .146, .698], [-.155, .152, .59], .0035, .0035, 6); if (fine) spring(k, [-.155, .1475, .68], [-.155, .151, .62], .0075, .0016, 9);
  // one shock on the left: black coil on a bright rod
  { const a: V3 = [-.118, .56, .606], b: V3 = [-.118, .345, .655], p = (t: number) => mix3(a, b, t); STEEL(k, .2, 0xc6cacd).cyl(a, b, .0105, .0105, 12); BLACK(k, .45); k.cyl(p(0), p(.12), .02, .02, 14); k.cyl(p(.86), p(.94), .022, .02, 14); spring(k, p(.08), p(.42), .0225, .0042, 5); spring(k, p(.42), p(.88), .0225, .0042, 4.5); CASE(k).cyl([-.13, .345, .655], [-.09, .345, .655], .015, .015, 14); }
  // black grab rail sweeping out behind the seat, a plate across it
  { SATIN(k); const H: V3[] = [[.15, .757, .628], [.163, .772, .672], [.166, .801, .725], [.156, .824, .785], [.128, .836, .84], [.078, .8395, .873], [0, .8405, .882]], full = [...H, ...H.slice(0, -1).reverse().map(([x, y, z]): V3 => [-x, y, z])], w = [.012, .02, .02, .018, .017, .0165, .0165], h = [.012, .021, .019, .0135, .0105, .0095, .0095]; sweep(k, full, [...w, ...w.slice(0, -1).reverse()], [...h, ...h.slice(0, -1).reverse()], [0, 1, 0], 14, 3, .55); BLACK(k, .5); k.sheet(8, 3, (u, v) => { const s = u * 2 - 1; return [s * lerp(.14, .1, v), lerp(.812, .833, v), lerp(.735, .862, v)]; }, { two: true, thick: .005 }); }
  // folded foot rests of bright metal
  pair(k, () => { STEEL(k, .3, 0xd2d5d8); const p: V3[] = [[.2, .322, .222], [.214, .345, .245], [.24, .375, .272], [.256, .402, .305]]; sweep(k, p, [.006, .0125, .014, .009], [.004, .0055, .0055, .004], [1, .25, 0], 10, 2); BLACK(k, .5); k.beam([.16, .3, .215], [.203, .328, .224], .024, .018, { b: .004 }); });
  // mudguard, plate, reflector
  MATT(k); panel(k, GUARD, 'b', .008); DARK(k); draw(k, GUARD, { off: -.006 }); BLACK(k, .5); k.box(.05, .022, .06, 0, .586, .862, { b: .006 }); k.cyl([-.02, .584, .885], [.02, .584, .885], .009, .009, 10);
  numberPlate(k, PA, PB, 'janus', .0105); on(k, Z.plain, 0x121315, .85).sheet(4, 3, (u, v) => add(plate(u, v), PN, .006), { two: true, thick: .003 }); on(k, Z.plain, 0x8f1018, .15).box(.076, .026, .008, 0, .384, .937, { b: .003, r: [-.42, 0, 0] }); BLACK(k, .5).box(.092, .036, .008, 0, .384, .9345, { b: .003, r: [-.42, 0, 0] });
  // hugger over the wheel, main stand
  MATT(k).sheet(8, 14, (u, v) => { const s = u * 2 - 1, a = lerp(-85, -5, v) * Math.PI / 180, r = .28 - .02 * Math.pow(Math.abs(s), 3); return [s * .068, RR + Math.cos(a) * r, RZ + Math.sin(a) * r]; }, { two: true, thick: .004 });
  BLACK(k, .5); pair(k, () => { k.tube([[.06, .178, .25], [.08, .16, .38], [.115, .13, .5]], .0095, 8, true); k.box(.034, .01, .044, .12, .122, .505, { b: .003 }); }); k.cyl([-.095, .148, .42], [.095, .148, .42], .008, .008, 8); k.tube([[-.115, .13, .5], [-.15, .155, .52], [-.165, .16, .53]], .007, 6, true); if (fine) spring(STEEL(k, .3, 0xb9bdc2), [-.12, .185, .36], [-.12, .16, .45], .008, .002, 10);
}

function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, RF, FZ - .006], UPA, t);
  pair(k, () => {
    BLACK(k, .4); sweep(k, [leg(.082, -.03), leg(.082, .01), leg(.082, .06), leg(.081, .14), leg(.081, .25)], [.011, .0165, .0155, .0145, .0145], [.014, .022, .0175, .0165, .0165], [1, 0, 0], 14, 2, .8); k.cyl(leg(.081, .25), leg(.081, .36), .0125, .0125, 12); STEEL(k, .25); k.cyl([.09, RF, FZ], [.1, RF, FZ], .0115, .011, 6); k.cyl([.1, RF, FZ], [.105, RF, FZ], .0065, .006, 8);
  });
  PAINT(k); panel(k, FENDER, 'bfr', .012); DARK(k); draw(k, FENDER, { off: -.005 }); BLACK(k, .5); k.box(.19, .03, .07, ...leg(0, .37), { b: .008, r: [RAKE, 0, 0] }); k.cyl(leg(0, .36), add(HEAD, UPA, -.01), .024, .024, 14);
  // caliper on the right, hose; cable on the left
  BLACK(k, .45); k.box(.036, .044, .05, .06, .335, -.545, { b: .007, r: [-.3, 0, 0] }); k.box(.02, .03, .034, .081, .338, -.545, { b: .004, r: [-.3, 0, 0] }); STEEL(k, .3); if (fine) for (const [y, z] of [[.352, -.557], [.32, -.54]] as const) bolt(k, [.09, y, z], [1, 0, 0], .0055, .004);
  BLACK(k, .6); k.tube(curve([[.07, .36, -.53], [.08, .4, -.5], [.09, .45, -.47], [.07, .55, -.455], [.04, .7, -.42], [.02, .85, -.36]], k), .0042, 6); k.tube(curve([[-.07, .262, -.605], [-.088, .275, -.55], [-.09, .34, -.5], [-.082, .43, -.47], [-.06, .55, -.46], [-.03, .75, -.4]], k), .0036, 6);

  // --- lamp: glass over a bright bowl, wide satin ring
  const C: V3 = [0, 1.03, -.4535], pt = (u: number, v: number, o = 0): V3 => { const e = round8(GLASS, u), r = 1 - v; return [e[0] * r, lerp(C[1], e[1], r), lerp(C[2], e[2], Math.pow(r, 2.3)) - o]; };
  on(k, Z.plain, 0xcdd1d4, .22, .55); k.sheet(whole(k, fine ? 40 : 20), whole(k, 4), (u, v) => { const p = mix3(round8(RING, u), round8(GLASS, u), v), b = Math.sin(v * Math.PI) * .005; return [p[0] * (1 + b * 1.2), p[1] + (p[1] > 1.03 ? b * .5 : -b * .3), p[2] - b]; });
  DARK(k); k.sheet(whole(k, fine ? 40 : 20), whole(k, 1), (u, v) => pt(u, v * .05, .0006)); on(k, Z.plain, 0xb4b6b7, .1, .65); k.sheet(whole(k, fine ? 36 : 18), whole(k, 4), (u, v) => pt(u, v));
  /** Spot of the glass that shows at x, y from the front. */
  const at = (x: number, y: number, o: number): V3 => { const w = (u: number) => { const e = round8(GLASS, u); return Math.atan2(e[0], e[1] - C[1]); }, g = Math.atan2(Math.abs(x), y - C[1]); let a = 0, b = .5; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (w(m) < g) a = m; else b = m; } const e = round8(GLASS, a), p = pt(a, 1 - Math.min(.955, Math.hypot(x, y - C[1]) / Math.hypot(e[0], e[1] - C[1])), o); return [p[0] * (Math.sign(x) || 1), p[1], p[2]]; };
  { const n = fine ? 10 : 5, W = .066, tint = [0xc3c5c6, 0x86888a, 0xaaacad, 0x999b9d]; for (let i = 0; i < n; i++) { on(k, Z.plain, tint[i % 4], .08, .6); pair(k, () => { for (const s of [1, -1]) k.sheet(whole(k, 1), whole(k, 2), (u, v) => { const x = ((i + u) / n) * W, c = Math.sqrt(1 - (x / .083) ** 2), q = Math.sqrt(Math.max(0, .036 ** 2 - x * x)) * s; return at(x || 1e-4, C[1] + lerp((s > 0 ? .076 : -.069) * c, q, v), .0009); }); }); } }
  for (const [a, b, c] of [[.52, .72, 0xa9abac], [.72, .84, 0x6d6f72]]) { on(k, Z.plain, c, .12, .65); k.sheet(whole(k, fine ? 24 : 12), whole(k, 1), (u, v) => pt(u, lerp(a, b, v), .001)); } on(k, Z.head, 0x5d6368, .2, .5); k.sheet(14, 2, (u, v) => { const p = pt(u, lerp(.84, 1, v), .0016 + .002 * v); return p; });

  // --- cover: body colour in front, second colour toward the rider
  PAINT(k); draw(k, HOOD); lip(k, HOOD, 'b', .008); TWO(k); draw(k, FACE); draw(k, REARC); { const T = new Net([[S(-.327, 1.137), S(-.313, 1.137), S(-.3, 1.132)], [S(-.326, 1.135, .025), S(-.312, 1.1345, .023), S(-.2985, 1.13, .021)], [S(-.325, 1.13, .05), S(-.308, 1.127, .054), S(-.293, 1.12, .054)]]); k.sheet(whole(k, 10), 3, (u, v) => { const s = u * 2 - 1, p = T.at(Math.abs(s) * 2, v * 2); return [p[0] * Math.sign(s), p[1] - .0004, p[2]]; }, { two: true }); } DARK(k); line(k, REARC, [[.03, .1], [.03, 1.5], [.03, 3], [.03, 4], [.03, 5.5], [.03, 6.9]], .0028, .0006);
  DARK(k); sheet(k, onHood, [[[-.352, 1.0], [-.335, 1.0115], [-.299, 1.013]], [[-.35, .988], [-.325, .991], [-.296, .994]], [[-.345, .977], [-.32, .9685], [-.296, .9735]]], .0011, [5, 4]);
  pair(k, () => { const p = REARC.at(1.6, 5.6), n = REARC.normal(1.6, 5.6); BLACK(k, .5).cyl(p, add(p, n, .0015), .006, .0055, 10); });
  on(k, Z.plain, 0x14161a, .3); { const c = [0, 1.079], ring = (r0: number, r1: number, o0: number, o1: number, n: number) => k.sheet(whole(k, n), whole(k, 1), (u, v) => { const a = u * Math.PI * 2, r = lerp(r0, r1, v), y = Math.cos(a), x = Math.sin(a) * (1 + .1 * y); return dash(x * .0725 * r || 1e-5, c[1] + y * .043 * r, lerp(o0, o1, v)); }, { two: true }); ring(1.02, .88, .0008, .004, fine ? 36 : 18); on(k, Z.plain, 0x0b0c0f, .08); ring(.9, .001, .002, .002, fine ? 28 : 14); }

  // --- grips, levers, switches, mirrors
  const G: V3[] = [[.19, 1.004, -.25], [.238, 1.001, -.24], [.346, .985, -.212]], dir = unit(sub(G[2], G[1]));
  pair(k, () => {
    BLACK(k, .4).tube(G, .0112, 10); RUBBER(k).cyl(G[1], G[2], .0155, .0155, 16); if (fine) for (let i = 0; i < 8; i++) { const p = add(G[1], dir, .012 + i * .012); k.cyl(p, add(p, dir, .0052), .017, .017, 12, false); } k.cyl(add(G[1], dir, .002), add(G[1], dir, .009), .021, .02, 14); BLACK(k, .35).cyl(add(G[2], dir, -.003), add(G[2], dir, .01), .018, .016, 14);
    SATIN(k).box(.036, .05, .05, .226, 1.004, -.24, { b: .01, r: [.2, -.25, 0] }); on(k, Z.plain, 0x4a4d52, .5); k.box(.013, .009, .007, .222, 1.016, -.2135, { b: .002 }); k.box(.013, .009, .007, .224, .994, -.2115, { b: .002 });
    STEEL(k, .22, 0xc9cdd0); sweep(k, [[.15, .992, -.318], [.205, .985, -.318], [.265, .972, -.302], [.31, .963, -.28], [.342, .958, -.262]], [.007, .0068, .006, .0055, .005], [.0045, .0055, .0055, .0055, .0045], [0, 1, 0], 10); k.cyl([.34, .958, -.263], [.35, .957, -.257], .0078, .0072, 10); BLACK(k, .4).box(.04, .024, .03, .195, .989, -.3, { b: .005 });
    BLACK(k, .4).cyl([.152, 1.058, -.262], [.152, 1.092, -.264], .0125, .0095, 12); k.tube(curve([[.152, 1.08, -.263], [.156, 1.108, -.263], [.19, 1.127, -.258], [.27, 1.16, -.241]], k), .005, 8);
    const c: V3 = [.323, 1.172, -.232], ax = .064, by = .047, th = .28, egg = (a: number, s: number, d: number): V3 => { const q = 1 + .12 * Math.cos(a), x = pw(Math.cos(a), .9) * ax * s, y = pw(Math.sin(a), .9) * by * s * q; return [c[0] + x * Math.cos(th) - y * Math.sin(th), c[1] + x * Math.sin(th) + y * Math.cos(th), c[2] + d - x * .1 + y * .25]; };
    const pr: [number, number][] = [[.93, 0], [1, -.003], [.99, -.012], [.88, -.024], [.6, -.032], [.001, -.036]]; SATIN(k).sheet(20, 5, (u, v) => { const x = v * 5, i = Math.min(4, Math.floor(x)), f = x - i; return egg(-u * Math.PI * 2, lerp(pr[i][0], pr[i + 1][0], f), lerp(pr[i][1], pr[i + 1][1], f)); }); STEEL(k, .04, 0xaebac2).sheet(20, 2, (u, v) => egg(u * Math.PI * 2, lerp(.94, .001, v), -.001));
  });
  BLACK(k, .6); k.tube(curve([[.19, .98, -.3], [.17, .955, -.335], [.12, .935, -.36], [.06, .92, -.37], [.02, .89, -.35]], k), .0042, 6);
}
