/** Yamaha Sirius FI 115 RC: sharp-edged underbone on cast wheels, black nose mask, long rising tail, closed silver chain case. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net, type NetOpts } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, cross, curve, DARK, draw, line, lip, low, MATT, PAINT, pair, panel, polar, poly, pw, type Q, rotor, SATIN, seen, side, sideStand, spoke, sub, tyre, unit, whole, word } from './parts.ts';
import type { Built, Seat } from './types.ts';
import { barrel, clutch, kicker, muffler, pegs, round, spring, sweep, turned } from './wave.ts';
import { numberPlate } from './plates.ts';

const RF = .279, RR = .288, FZ = -.6175, RZ = .6175, RAKE = (26.5 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, .9, -.242];
const seat: Seat = { hip: [0, .852, .26], hands: [[.3, 1.022, -.142], [-.3, 1.022, -.142]], feet: [[.215, .247, .02], [-.215, .247, .02]], lean: .06, door: [-.6, 0, .1] };
export const SIRIUS = { wheels: [[0, RF, FZ], [0, RR, RZ]] as V3[], radius: [RF, RR] as [number, number], seat, ratio: 1 };

/** Points are [z, y, half width] in metres. */
const S = (z: number, y: number, x = 0): V3 => [x, y, z], { bar, pod } = side(S);
/** A net that faces `out`, whichever way round its points were given. */
const net = (rows: Q[][], out: V3, o: NetOpts = {}) => { const n = new Net(rows.map(r => r.map(q => S(q[0], q[1], q[2]))), o), v = n.normal(n.R * .45, n.C * .5); if (v[0] * out[0] + v[1] * out[1] + v[2] * out[2] < 0) o.flip = true; return n; };
const R = (n: Net) => new Net(n.P, { ...n.o, side: 'r' });
const CAST = (k: Kit) => on(k, Z.plain, 0x7d8186, .38, .6), CASE = (k: Kit) => on(k, Z.plain, 0x8a8e93, .42, .5), ZINC = (k: Kit) => on(k, Z.plain, 0xb4b1a4, .3, .7), GOLD = (k: Kit) => on(k, Z.plain, 0x9a733a, .35, .5);

// --- front --------------------------------------------------------------------------------------------------------------------------
/** Black mask between the painted halves, tip to neck; the hood lies on it. */
const MASK = net([
  [[-.544, .686], [-.552, .702], [-.538, .744], [-.503, .766], [-.45, .806], [-.386, .85], [-.33, .874]],
  [[-.541, .686, .022], [-.549, .703, .024], [-.533, .742, .032], [-.498, .768, .046], [-.443, .808, .056], [-.375, .853, .064], [-.322, .878, .07]],
  [[-.531, .688, .037], [-.542, .705, .045], [-.518, .74, .063], [-.49, .776, .088], [-.431, .822, .106], [-.346, .875, .122], [-.3, .886, .128]],
], [0, .6, -1], { middle: true, rs: 3, cs: 3, corner: [[2, 1]] });
/** Hood on the mask: a flat panel with a lip that stands over the mouth. */
const HOOD = net([
  [[-.507, .782], [-.474, .812], [-.411, .861], [-.372, .879], [-.34, .888]],
  [[-.498, .782, .034], [-.464, .813, .042], [-.4, .859, .053], [-.362, .878, .058], [-.332, .888, .06]],
  [[-.484, .788, .066], [-.45, .816, .078], [-.386, .857, .096], [-.348, .875, .1], [-.322, .885, .1]],
], [0, 1, -.6], { middle: true, rs: 3, cs: 4 });
/** Painted half of the shield: seam beside the mask, round the tip, along the wheel opening to the toe; last row is the edge toward the rider. Column 5 is the crease under the turn signal. */
const LEG = net([
  [[-.3, .886, .128], [-.346, .875, .122], [-.431, .822, .106], [-.49, .776, .088], [-.542, .705, .045], [-.531, .688, .037], [-.492, .677, .09], [-.452, .646, .139], [-.409, .605, .151], [-.347, .524, .146], [-.302, .457, .142], [-.273, .378, .132], [-.27, .308, .122], [-.247, .224, .104], [-.242, .18, .097]],
  [[-.296, .886, .155], [-.334, .874, .16], [-.4, .831, .16], [-.452, .789, .137], [-.507, .722, .098], [-.488, .706, .118], [-.468, .688, .13], [-.432, .655, .172], [-.392, .608, .181], [-.33, .528, .172], [-.284, .459, .166], [-.255, .38, .158], [-.25, .308, .151], [-.234, .219, .122], [-.232, .18, .1]],
  [[-.291, .883, .176], [-.325, .858, .185], [-.362, .824, .188], [-.396, .79, .186], [-.44, .752, .175], [-.43, .726, .181], [-.412, .7, .188], [-.388, .656, .198], [-.355, .602, .2], [-.298, .525, .194], [-.258, .458, .189], [-.232, .385, .187], [-.218, .311, .182], [-.215, .214, .141], [-.222, .18, .1]],
  [[-.286, .879, .178], [-.324, .848, .188], [-.346, .82, .191], [-.363, .791, .192], [-.344, .772, .194], [-.33, .752, .1965], [-.308, .712, .198], [-.272, .644, .2], [-.226, .566, .196], [-.192, .508, .192], [-.182, .471, .19], [-.185, .391, .189], [-.176, .312, .184], [-.19, .21, .145], [-.203, .182, .102]],
], [1, 0, -.2], { fold: [1], corner: [[5, 3]], rs: 2, cs: 3 });
/** Rider's side of the shield, neck to the top of the frame. */
const INNER = net([
  [[-.2, .836], [-.204, .838, .05], [-.25, .858, .1], [-.291, .877, .17]],
  [[-.215, .8], [-.219, .8, .055], [-.27, .8, .12], [-.347, .821, .186]],
  [[-.225, .762], [-.229, .762, .06], [-.277, .762, .13], [-.349, .77, .1885]],
  [[-.212, .73], [-.216, .728, .064], [-.262, .72, .13], [-.321, .726, .1925]],
], [0, 0, 1], { middle: true, rs: 3, cs: 4 });
const SPINE = net([
  [[-.228, .752], [-.172, .683], [-.105, .613], [-.055, .556], [-.011, .529], [.031, .525], [.084, .534], [.124, .55]],
  [[-.232, .75, .05], [-.175, .68, .05], [-.107, .61, .05], [-.057, .553, .052], [-.011, .525, .055], [.031, .521, .058], [.084, .53, .062], [.124, .546, .064]],
  [[-.262, .745, .1], [-.19, .67, .094], [-.118, .602, .083], [-.064, .545, .08], [-.015, .515, .082], [.031, .509, .085], [.08, .516, .088], [.12, .53, .092]],
  [[-.332, .75, .19], [-.284, .655, .191], [-.165, .604, .14], [-.088, .555, .11], [-.03, .505, .099], [.028, .4925, .098], [.075, .495, .099], [.113, .504, .101]],
], [.3, 1, 0], { middle: true, fold: [2], rs: 3, cs: 3 });
/** Gloss black cover from the shield to the engine; row 2 is its long crease. */
const COVER = net([
  [[-.268, .638, .197], [-.206, .611, .163], [-.147, .601, .136], [-.087, .555, .110], [-.027, .504, .099], [.045, .4925, .098], [.112, .503, .1]],
  [[-.214, .548, .192], [-.178, .543, .172], [-.135, .53, .15], [-.085, .5, .13], [-.027, .48, .116], [.035, .478, .11], [.098, .487, .106]],
  [[-.184, .485, .1895], [-.155, .482, .178], [-.12, .476, .162], [-.08, .467, .145], [-.03, .458, .128], [.022, .459, .118], [.082, .468, .108]],
  [[-.186, .4, .1885], [-.155, .4, .173], [-.12, .4, .158], [-.085, .402, .143], [-.05, .407, .128], [-.014, .418, .117], [.024, .432, .108]],
  [[-.18, .335, .185], [-.158, .335, .166], [-.135, .336, .15], [-.112, .34, .137], [-.088, .346, .125], [-.064, .356, .115], [-.035, .376, .106]],
  [[-.177, .285, .174], [-.162, .285, .156], [-.145, .286, .143], [-.128, .288, .131], [-.111, .292, .121], [-.095, .297, .112], [-.078, .304, .104]],
  [[-.19, .212, .146], [-.177, .216, .137], [-.164, .221, .129], [-.15, .228, .122], [-.136, .237, .116], [-.122, .246, .11], [-.109, .255, .104]],
], [1, 0, 0], { fold: [2], rs: 2, cs: 3 });

// --- tail
const TAIL = net([
  [[.112, .504, .101], [.23, .573, .119], [.308, .614, .124], [.402, .651, .124], [.5, .69, .122], [.605, .73, .117], [.7, .762, .109], [.788, .794, .097], [.86, .824, .077], [.921, .8465, .045]],
  [[.098, .486, .105], [.226, .548, .129], [.314, .59, .137], [.408, .627, .139], [.505, .664, .138], [.61, .702, .133], [.705, .738, .123], [.79, .774, .109], [.853, .8, .093], [.902, .823, .066]],
  [[.08, .461, .107], [.228, .512, .132], [.325, .548, .142], [.42, .58, .144], [.515, .614, .142], [.613, .651, .137], [.7, .689, .128], [.775, .727, .116], [.825, .755, .105], [.856, .772, .095]],
  [[.052, .4235, .105], [.2, .462, .125], [.33, .492, .134], [.452, .515, .136], [.54, .556, .133], [.63, .597, .127], [.7, .628, .121], [.765, .665, .112], [.815, .697, .103], [.846, .7215, .094]],
], [1, 0, 0], { fold: [1], rs: 3, cs: 3 });
const TAILTOP = net([[[.62, .79], [.72, .806], [.82, .825], [.923, .8485]], [[.62, .78, .06], [.72, .799, .054], [.82, .82, .043], [.923, .848, .024]], [[.62, .735, .115], [.72, .769, .106], [.82, .807, .09], [.921, .8465, .045]]], [0, 1, 0], { middle: true, rs: 3, cs: 3 });
/** Tail lamp, front corner round to the middle. */
const RED = net([
  [[.902, .823, .066], [.913, .829, .052], [.92, .832, .03], [.922, .833]],
  [[.856, .772, .095], [.868, .771, .081], [.879, .768, .046], [.882, .767]],
  [[.846, .7215, .094], [.858, .723, .079], [.868, .725, .045], [.87, .7255]],
], [.4, 0, 1], { rs: 4, cs: 4 });
/** Matt cover below the tail. */
const LOWER = net([
  [[.052, .4205, .104], [.18, .454, .122], [.313, .487, .131], [.45, .513, .134]],
  [[.066, .409, .106], [.185, .43, .122], [.31, .456, .13], [.424, .492, .131]],
  [[.096, .388, .1], [.19, .397, .112], [.31, .409, .118], [.396, .466, .12]],
], [1, 0, 0], { fold: [1], rs: 2, cs: 3 });

/** Seat: top line, lower edge and half width, front to back; the rows between are worked out. */
const SEAT = (() => {
  const T: Q[] = [[.068, .69, .052], [.07, .72, .066], [.085, .752, .078], [.106, .775, .087], [.138, .781, .098], [.21, .7825, .115], [.28, .784, .125], [.375, .791, .128], [.45, .804, .126], [.511, .821, .122], [.581, .832, .116], [.656, .841, .108], [.731, .848, .096], [.795, .854, .08], [.826, .848, .066]];
  const B: [number, number][] = [[.082, .669], [.09, .668], [.1, .667], [.114, .666], [.142, .664], [.21, .66], [.28, .655], [.36, .652], [.42, .664], [.49, .691], [.565, .722], [.632, .742], [.69, .764], [.75, .791], [.79, .811]];
  const row = (f: (t: Q, b: [number, number], i: number) => Q) => T.map((t, i) => f(t, B[i], i));
  return net([
    row(t => [t[0], t[1]]), row(t => [t[0] + .001, t[1] - .0015, t[2]! * .66]),
    row((t, b) => [lerp(t[0], b[0], .1), lerp(t[1], b[1], .1), t[2]! * .95]), row((t, b) => [lerp(t[0], b[0], .5), lerp(t[1], b[1], .5), t[2]!]), row((t, b) => [b[0], b[1], t[2]! * .965]),
  ], [.2, 1, 0], { middle: true, fold: [2], rs: 3, cs: 2 });
})();
const BOX = net([
  [[.097, .668], [.098, .668, .05], [.11, .668, .078], [.17, .664, .1], [.26, .657, .114], [.395, .65, .121]],
  [[.11, .609], [.111, .609, .05], [.12, .608, .076], [.16, .607, .097], [.23, .61, .111], [.34, .631, .121]],
  [[.124, .55], [.125, .549, .052], [.127, .542, .078], [.13, .513, .1], [.22, .567, .117], [.305, .613, .1235]],
], [.5, 0, -1], { rs: 3, cs: 3 });
const GUARD = net([
  [[.815, .705], [.826, .662], [.85, .62], [.895, .575], [.932, .518], [.987, .4755], [1.034, .426]],
  [[.8, .705, .045], [.815, .66, .05], [.842, .615, .052], [.889, .569, .05], [.927, .513, .045], [.985, .473, .036], [1.032, .4255, .018]],
  [[.705, .634, .068], [.75, .624, .068], [.802, .578, .066], [.858, .524, .061], [.912, .492, .053], [.985, .4455, .04], [1.03, .4245, .02]],
], [.3, 1, .6], { middle: true, rs: 3, cs: 3 });

// --- fender with its skirts over the fork, one piece
const FENDER = net([
  [[-.79, .577], [-.754, .609], [-.686, .643], [-.6, .664], [-.54, .668], [-.47, .672]],
  [[-.789, .577, .007], [-.752, .605, .022], [-.683, .637, .034], [-.597, .656, .042], [-.537, .66, .05], [-.468, .664, .062]],
  [[-.787, .576, .012], [-.748, .597, .038], [-.675, .621, .056], [-.59, .64, .07], [-.53, .646, .086], [-.462, .65, .096]],
  [[-.785, .5735, .012], [-.742, .578, .04], [-.67, .584, .06], [-.59, .589, .077], [-.545, .573, .093], [-.5135, .549, .101]],
], [.3, 1, 0], { fold: [2], rs: 3, cs: 3 });
const SKIRT = net([
  [[-.53, .645, .0865], [-.515, .552, .1015], [-.545, .459, .106]],
  [[-.468, .65, .096], [-.48, .56, .11], [-.508, .4625, .114]],
  [[-.425, .612, .096], [-.444, .55, .105], [-.467, .468, .1065]],
], [1, 0, 0], { fold: [1], rs: 4, cs: 5 });

// --- handlebar cover
const LENS = net([
  [[-.391, .929], [-.3985, .943], [-.397, .968], [-.388, 1.01], [-.367, 1.0545]],
  [[-.387, .932, .036], [-.3945, .946, .04], [-.3935, .97, .043], [-.384, 1.01, .044], [-.363, 1.0545, .044]],
  [[-.372, .94, .064], [-.381, .954, .072], [-.381, .973, .078], [-.373, 1.012, .082], [-.352, 1.054, .083]],
], [0, 0, -1], { middle: true, rs: 3, cs: 3 });
/** Pointed corner of the lamp glass. */
const HORN = net([
  [[-.352, 1.054, .084], [-.335, 1.055, .112], [-.307, 1.0555, .148]],
  [[-.371, 1.016, .083], [-.351, 1.022, .112], [-.318, 1.04, .142]],
  [[-.38, .974, .0795], [-.362, .988, .106], [-.33, 1.018, .134]],
], [.3, 0, -1], { rs: 3, cs: 3 });
const VISOR = net([
  [[-.25, 1.102], [-.266, 1.11], [-.292, 1.1025], [-.32, 1.0885], [-.348, 1.07], [-.368, 1.057]],
  [[-.248, 1.099, .045], [-.264, 1.107, .045], [-.289, 1.0995, .045], [-.317, 1.0855, .045], [-.344, 1.0685, .045], [-.3635, 1.057, .045]],
  [[-.24, 1.092, .078], [-.257, 1.098, .08], [-.281, 1.0915, .081], [-.307, 1.079, .082], [-.333, 1.0655, .083], [-.3525, 1.0565, .084]],
  [[-.225, 1.077, .108], [-.243, 1.0775, .111], [-.264, 1.0755, .113], [-.289, 1.0705, .114], [-.314, 1.0635, .114], [-.335, 1.0575, .1125]],
], [0, 1, 0], { middle: true, fold: [2], rs: 3, cs: 2 });
/** Top of the cover out to the switches. */
const TOPW = net([
  [[-.2, 1.076, .105], [-.198, 1.074, .155], [-.194, 1.069, .195], [-.188, 1.062, .226]],
  [[-.255, 1.0775, .111], [-.248, 1.074, .155], [-.236, 1.068, .197], [-.217, 1.06, .229]],
  [[-.335, 1.0575, .1125], [-.306, 1.0565, .149], [-.27, 1.051, .191], [-.233, 1.044, .228]],
], [0, 1, 0], { rs: 3, cs: 3 });
/** Face beside and below the lamp, drawn in to the grips. */
const FACE = net([
  [[-.38, .953, .0725], [-.361, .985, .107], [-.329, 1.0165, .135], [-.306, 1.055, .1495], [-.27, 1.05, .1915], [-.233, 1.043, .2285]],
  [[-.368, .938, .072], [-.345, .962, .108], [-.318, .985, .138], [-.291, 1.004, .163], [-.258, 1.004, .196], [-.222, 1.0, .231]],
  [[-.34, .926, .069], [-.316, .942, .105], [-.29, .957, .135], [-.262, .967, .161], [-.233, .966, .196], [-.2, .961, .224]],
], [.2, -.2, -1], { fold: [1], rs: 3, cs: 3 });
/** Painted neck under the lamp. */
const NECK = net([
  [[-.34, .926, .069], [-.316, .942, .105], [-.29, .957, .135], [-.262, .967, .161], [-.2, .961, .224]],
  [[-.325, .906, .062], [-.3, .912, .078], [-.275, .928, .092], [-.25, .945, .102], [-.232, .955, .114]],
  [[-.315, .888, .05], [-.29, .88, .066], [-.27, .883, .07], [-.255, .915, .08], [-.24, .945, .095]],
], [.4, 0, -1], { rs: 3, cs: 3 });
/** Black column cover toward the rider. */
const COLUMN = net([
  [[-.151, 1.036], [-.142, .992], [-.144, .949], [-.16, .912], [-.197, .847]],
  [[-.152, 1.036, .055], [-.143, .992, .052], [-.145, .949, .048], [-.161, .912, .046], [-.198, .848, .045]],
  [[-.168, 1.033, .102], [-.16, .99, .094], [-.166, .948, .081], [-.184, .911, .068], [-.222, .858, .064]],
  [[-.232, .985, .118], [-.232, .962, .106], [-.246, .944, .094], [-.262, .908, .075], [-.278, .879, .067]],
], [.2, 0, 1], { middle: true, rs: 3, cs: 3 });

// --- pieces laid on a panel, placed as they are seen from the side
type Spot = (z: number, y: number, off: number) => V3;
const spots = (n: Net): Spot => { const f = seen(n, 2); return (z, y, o) => { const q = f(z, y); return add(n.at(...q), n.normal(...q), o); }; };
const onLeg = spots(LEG), onTail = spots(TAIL), onCover = spots(COVER);
/** Sheet between rows of [z, y], on both sides. */
const sheet = (k: Kit, f: Spot, rows: [number, number][][], off: number, g: [number, number]) => { const n = new Net(rows.map(r => r.map(([z, y]) => S(z, y)))); pair(k, () => k.sheet(whole(k, low(k) ? Math.ceil(g[0] / 2) : g[0]), whole(k, low(k) ? Math.ceil(g[1] / 2) : g[1]), (u, v) => { const p = n.at(v * n.R, u * n.C); return f(p[2], p[1], off); })); };
/** Turn signal in the shield: upper edge, middle, lower edge, tip to rear. */
const TURN: [number, number][][] = [[[-.528, .7065], [-.505, .741], [-.456, .787], [-.384, .822]], [[-.526, .703], [-.49, .73], [-.444, .762], [-.396, .795]], [[-.52, .701], [-.482, .7165], [-.436, .7335], [-.42, .76]]];

// --- lettering ----------------------------------------------------------------------------------------------------------------------
/** Graphics of each paint: wedge on the tail, its light edge, the bright second colour, hatching, SIRIUS, and the fender when it is not painted. */
interface Look { wedge: string; edge: string; hot: string; hatch: string; name: string; rim?: string; fender?: string; ring: [string, string] }
const RC: Look = { wedge: '#141517', edge: '#f4f5f6', hot: '#e8191c', hatch: '#17181a', name: '#e8191c', fender: '#151618', ring: ['#141517', '#d3d6da'] };
const LOOKS: Record<number, Look> = {
  0xb4b4b8: RC,
  0x1c2c9e: { wedge: '#10182f', edge: '#5f8fdc', hot: '#3fa4ee', hatch: '#79bdf6', name: '#eef2f6', rim: '#0b1226', ring: ['#0f1838', '#dfe5ec'] },
  0x202124: { wedge: '#0a0a0b', edge: '#b9bdc2', hot: '#e8191c', hatch: '#53575c', name: '#e8191c', ring: ['#0a0a0b', '#c9ccd0'] },
  0xc0131a: { ...RC, hot: '#f2f3f5', hatch: '#5a070b', name: '#f2f3f5', rim: '#141517', fender: undefined },
  0xeff0f1: { ...RC, wedge: '#1b3c96', edge: '#15171a', hot: '#2a6fe0', hatch: '#1b2a55', name: '#101216', fender: undefined },
};
const TBOX: Box = [.04, .86, .93, .41], LBOX: Box = [-.56, .9, -.17, .51];
const CELL = { tail: [.002, .002, .998, .5], leg: [.002, .504, .395, .897], name: [.4, .504, .998, .585], hatch: [.4, .59, .73, .672], fuel: [.735, .59, .998, .64], num: [.735, .645, .998, .77], yamaha: [.4, .77, .73, .85], ring: [.735, .775, .86, .9], plate: [.4, .855, .73, .998], dial: [.002, .9, .27, .998], fender: [.3, .92, .35, .97] } satisfies Record<string, Box>;
/** Yamaha's ring with three tuning forks, radius `r`. */
export function forks(g: CanvasRenderingContext2D, x: number, y: number, r: number, ink: string, ground?: string) {
  g.save(); g.translate(x, y); if (ground) { g.fillStyle = ground; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } g.strokeStyle = ink; g.lineWidth = r * .085; g.beginPath(); g.arc(0, 0, r * .92, 0, 7); g.stroke();
  for (let i = 0; i < 3; i++) { g.save(); g.rotate((i * 2 * Math.PI) / 3); g.lineWidth = r * .1; g.beginPath(); g.moveTo(0, r * .62); g.lineTo(0, -r * .3); g.moveTo(-r * .16, -r * .88); g.lineTo(-r * .16, -r * .46); g.quadraticCurveTo(-r * .15, -r * .32, 0, -r * .3); g.quadraticCurveTo(r * .15, -r * .32, r * .16, -r * .46); g.lineTo(r * .16, -r * .88); g.stroke(); g.restore(); }
  g.restore();
}
function letters(g: CanvasRenderingContext2D, size: number, _: boolean, body: number) {
  g.clearRect(0, 0, size, size); const L = LOOKS[body] ?? RC;
  /** Work in millimetres of the side view inside one cell. */
  const view = (c: Box, b: Box, f: (q: (col: string, ...p: [number, number][]) => void) => void) => { g.save(); g.beginPath(); g.rect(c[0] * size, c[1] * size, (c[2] - c[0]) * size, (c[3] - c[1]) * size); g.clip(); f((col, ...p) => poly(g, p.map(([z, y]) => [lerp(c[0], c[2], (z - b[0]) / (b[2] - b[0])) * size, lerp(c[1], c[3], (y - b[1]) / (b[3] - b[1])) * size]), col)); g.restore(); };
  view(CELL.tail, TBOX, q => {
    q(L.edge, [.03, .42], [.09, .51], [.176, .55], [.308, .63], [.402, .665], [.606, .735], [.62, .7255], [.585, .7165], [.437, .6515], [.3, .592], [.1, .5]);
    q(L.wedge, [.03, .405], [.1, .505], [.176, .5385], [.309, .5935], [.437, .648], [.535, .688], [.515, .66], [.47, .632], [.291, .553], [.271, .537], [.193, .482], [.153, .4715], [.318, .49], [.31, .47], [.05, .41]);
    q(L.edge, [.149, .4695], [.2, .4775], [.325, .4915], [.2, .4835]); q(L.edge, [.05, .4245], [.313, .49], [.313, .4865], [.05, .421]); q(L.edge, [.047, .423], [.108, .506], [.1115, .504], [.051, .421]);
  });
  view(CELL.leg, LBOX, q => {
    // blade beside the mask, bright at its top
    q(L.hot, [-.36, .872], [-.312, .892], [-.3, .872], [-.335, .862]); q(L.wedge, [-.366, .868], [-.339, .859], [-.4, .809], [-.44, .787]); q(L.hot, [-.412, .815], [-.368, .8475], [-.366, .8435], [-.409, .8115]);
    // sticker across the shield with its light edge, and the arrow under it
    q(L.edge, [-.42, .604], [-.25, .654], [-.24, .61], [-.268, .5745], [-.36, .549], [-.38, .552]); q(L.wedge, [-.42, .6], [-.25, .65], [-.244, .611], [-.27, .5785], [-.36, .5535], [-.376, .556]); q(L.wedge, [-.363, .544], [-.265, .5365], [-.345, .5265]);
  });
  const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.beginPath(); g.rect(b[0] * size, b[1] * size, (b[2] - b[0]) * size, (b[3] - b[1]) * size); g.clip(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  const ink = (c: string, t: string, x: number, y: number, h: number, w: number, pen: number, slant = 0) => { g.strokeStyle = c; word(g, t, x, y, h, w, pen, slant); };
  cell(CELL.name, 335, h => {
    const y = h - 27; for (const [c, p] of [[L.rim ?? '#f4f5f6', 9], [L.name, 5]] as const) { g.strokeStyle = c; const o = (9 - p) / 2; word(g, 'SIRIUS', 4 + o, y + o, 22 - o * 2, 36 - o * 2, p, .55); }
    for (const [c, p] of [[L.rim ?? '#141517', 20], [L.hot === '#f2f3f5' ? '#e8191c' : L.hot, 16.5], ['#eceef0', 10.5], ['#c3c7cc', 5]] as const) { const o = (21 - p) / 2; ink(c, 'RC', 205 + o, 6 + o, h - 7 - o * 2, 54 - o * 2, p, .6); }
  });
  cell(CELL.hatch, 250, h => { ink(L.hatch, 'RC', 2, 2, h - 4, 98, 24, .55); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 50; i++) { const x = i * 9 - 120; g.moveTo(x, h); g.lineTo(x + h * 1.5, 0); } g.stroke(); });
  cell(CELL.fuel, 160, h => { const c = body === 0xc0131a ? '#f2f3f5' : L.hot; ink(c, '11s', 1, 3, h - 6, 27, 5.4, .5); ink(c, 'FUEL', 76, 2, 10.5, 12, 2, .5); ink(c, 'INJECTION', 71, 16, 10.5, 9, 1.9, .5); });
  cell(CELL.num, 130, h => {
    ink(L.hot, 'LIMITED EDITION', 7, 2, 7.6, 7, 1.5, .5); const y = 13, H = h - y - 2;
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(130, 0); g.lineTo(130, y + H * .36); g.lineTo(0, y + H * .72); g.clip(); ink(L.hot, '11s', 0, y, H, 50, 13, .5); g.restore();
    g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(130, h); g.lineTo(130, y + H * .42); g.lineTo(0, y + H * .78); g.clip(); ink('#cfd2d6', '11s', 0, y, H, 50, 13, .5); g.restore();
  });
  cell(CELL.yamaha, 125, h => ink('#cdd0d4', 'YAMAHA', 1, 1, h - 2, 18, 5.6)); cell(CELL.ring, 100, h => forks(g, 50, h / 2, 48, L.ring[1], L.ring[0]));
  cell(CELL.plate, 100, h => { forks(g, 17, h * .4, 8.4, '#f4f5f6', '#c4161f'); ink('#d3202c', 'YAMAHA', 29, h * .4 - 5.5, 11, 9, 2.8); ink('#77797d', 'SIRIUS FI', 29, h * .4 + 10, 6, 6, 1); });
  cell(CELL.dial, 200, h => {
    g.fillStyle = '#0a0c12'; g.beginPath(); g.ellipse(100, h / 2, 99, h * .49, 0, 0, 7); g.fill(); g.fillStyle = '#1a34c4'; g.beginPath(); g.ellipse(100, h / 2, 95, h * .45, 0, 0, 7); g.fill();
    for (const [x, r, a0, a1, n] of [[66, 31, 2.4, 6.9, 9], [139, 24, 3.4, 6.6, 5]] as const) {
      const y = h * .52; g.fillStyle = '#0b0e18'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#e9edf2'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r - 1, 0, 7); g.stroke(); g.fillStyle = '#1d3bd6'; g.beginPath(); g.arc(x, y, r * .62, 0, 7); g.fill();
      g.lineWidth = 1.4; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)); g.beginPath(); g.moveTo(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72); g.lineTo(x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9); g.stroke(); }
      g.strokeStyle = '#f0261e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a0) * r * .8, y + Math.sin(a0) * r * .8); g.stroke(); g.fillStyle = '#f0261e'; g.beginPath(); g.arc(x, y, r * .16, 0, 7); g.fill();
    }
    forks(g, 104, h * .2, 6, '#e9edf2'); for (const [x, c] of [[100, '#1fae68'], [111, '#2b62e8'], [122, '#d98a1c']] as const) { g.fillStyle = c; g.beginPath(); g.arc(x, h * .86, 3.4, 0, 7); g.fill(); }
  });
  if (L.fender) { const c = CELL.fender; g.fillStyle = L.fender; g.fillRect(c[0] * size, c[1] * size, (c[2] - c[0]) * size, (c[3] - c[1]) * size); }
}
/** Give everything drawn by `f` new places in the picture, worked out from the side view that `Net.draw` leaves there. */
export function mapped(k: Kit, f: () => void, to: (z: number, y: number) => [number, number]) { const from = k.n; f(); const uv = k['uvs']; for (let i = from; i < k.n; i++) { const [u, v] = to(uv[i * 2], uv[i * 2 + 1]); uv[i * 2] = u; uv[i * 2 + 1] = v; } }
function skins(k: Kit) {
  const over = (n: Net, c: Box, b: Box, cell?: NetOpts['cell']) => mapped(k, () => draw(k, n, { off: .0009, cell }), (z, y) => { const t = (v: number) => Math.min(.997, Math.max(.003, v)); return [lerp(c[0], c[2], t((z - b[0]) / (b[2] - b[0]))), lerp(c[1], c[3], t((y - b[1]) / (b[3] - b[1])))]; });
  over(TAIL, CELL.tail, TBOX, (_, c) => c < 6); over(LEG, CELL.leg, LBOX, (_, c) => c < 4 || (c > 6 && c < 10));
  /** Words from a to b (nose on the left), `h` high, on both sides and the right way round on each. */
  const label = (f: Spot, c: Box, a: [number, number], b: [number, number], h: number, nu = 10, nv = 3) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    for (const s of [-1, 1]) k.sheet(nu, nv, (u, v) => { const t = s < 0 ? u : 1 - u, p = f(lerp(a[0], b[0], t) - uy * h * (.5 - v), lerp(a[1], b[1], t) + ux * h * (.5 - v), .0019); return [p[0] * s, p[1], p[2]]; }, { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
  };
  label(onTail, CELL.name, [.305, .5655], [.615, .7065], .045, 14); label(onTail, CELL.hatch, [.437, .5665], [.665, .6665], .06, 10, 4); label(onTail, CELL.fuel, [.665, .693], [.81, .752], .03, 8);
  label(onLeg, CELL.num, [-.386, .5815], [-.258, .6165], .0615, 6, 3); label(onLeg, CELL.ring, [-.408, .662], [-.368, .662], .04, 4, 4); label(onCover, CELL.yamaha, [-.155, .379], [-.038, .422], .03, 8);
}

// --- the bike -----------------------------------------------------------------------------------------------------------------------
export function sirius(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(71), glass = K(72), st = K(73), fine = detail > .6, shade = (y: number) => lerp(.45, 1, Math.min(1, Math.max(0, (y - .06) / .4)));
  k.aoFn = (x, y, z) => shade(y) * (Math.abs(x) < .085 && y > .2 && y < .66 && z > -.34 && z < .5 ? .62 : 1);
  bodywork(k); engine(k, fine); rear(k, fine);
  const inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(new THREE.Vector3(...HEAD)).invert();
  st.aoFn = (_, y) => shade(y + .9); st.pushM(inv); steering(st, fine); st.pop();
  const D = K(74), E = K(75); for (const q of [D, E]) q.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); skins(D);
  badge(D, CELL.ring, (u, v) => { const p = HOOD.at(Math.abs(.5 - u) * .5, 4.1 - v * 1.05); return [(.5 - u) * .03, p[1] + .0022, p[2] - .0012]; }, 4, 3);
  badge(D, CELL.yamaha, (u, v) => MUFFLE.spot(lerp(4.15, 2.75, u), lerp(34, 17, v) * Math.PI / 180, .0098), 6, 2);
  E.pushM(inv); badge(E, CELL.dial, (u, v) => dash(lerp(.1, .9, u), lerp(.9, .1, v), .0035), 6, 3); const c = CELL.fender; mapped(E, () => pair(E, () => { fender(E, .002); }), () => [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]); E.pop();
  const w = [K(76), K(77)]; cast(w[0], RF, .035, false); cast(w[1], RR, .04, true);
  return { body: k, glass, stand: sideStand(K(78), [-.1, .19, .12], -.245, .05, [-.12, -.12, 1]), steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, each: true, draw: letters }, { kit: E, steer: true, each: true, draw: letters }] };
}

/** Cast wheel: five pairs of thin bars that run together at the rim, with a cross piece; disc on the right in front, drum behind. */
function cast(k: Kit, r: number, h: number, back: boolean) {
  const fine = !low(k), alloy = () => on(k, Z.accent, 0xffffff, .28, .1), f = .225; tyre(k, r, f, h, alloy, .034); alloy();
  turned(k, 0, 0, back ? [[.02, -.05], [.07, -.048], [.078, -.04], [.078, .03], [.07, .036], [.02, .038]] : [[.016, -.05], [.03, -.048], [.036, -.03], [.036, .024], [.028, .032], [.016, .034]], 24); if (!back) { BLACK(k, .5); turned(k, 0, 0, [[.0365, -.014], [.0365, -.052], [.018, -.056]], 22); alloy(); }
  const t = back ? .011 : .0095, at = (a: number, rad: number, s: number): V3 => add(polar(rad, a, 0), polar(s, a + 90, 0));
  for (let i = 0; i < 5; i++) {
    const a = i * 72 + (back ? 158 : 14);
    for (const s of [1, -1]) spoke(k, [at(a, back ? .068 : .03, s * (back ? .024 : .03)), at(a, .105, s * .0185), at(a, .166, s * .0095)], [.0115, .0085, .0085], [t, t * .85, t * .8]);
    spoke(k, [at(a, .15, 0), at(a, .178, 0), at(a, .203, 0)], [.0155, .0125, .031], [t * .75, t * .8, t]);
    if (fine) spoke(k, [at(a, .1, 0), at(a, .117, 0)], [.018, .0165], [t * .65, t * .65]);
  }
  if (!back) turned(k, 0, 0, [[.028, -.013], [.058, -.01], [.0585, .01], [.028, .013]], 20);
  STEEL(k, .3); k.cyl([-.056, 0, 0], [.056, 0, 0], .0095, .0095, 10); if (!back) rotor(k, h, 1, .105);
}

function bodywork(k: Kit) {
  // mask, hood with its cap, screws in the mouth
  GLOSS(k); draw(k, MASK); panel(k, HOOD, 'fb', .012); { const p = HOOD.at(0, 3.7); GLOSS(k).cyl(add(p, [0, -.001, 0]), add(p, [0, .0035, -.0018]), .0165, .015, 20); }
  STEEL(k, .4, 0x55585c); if (!low(k)) pair(k, () => { const p = MASK.at(1.2, 2.75), d = MASK.normal(1.2, 2.75); k.cyl(p, add(p, d, .003), .005, .0045, 6); });
  PAINT(k); panel(k, LEG, 'tb', .018); STEEL(k, .35, 0xc9ccd0); line(k, LEG, [[.02, .9], [.02, 2], [.02, 3], [.02, 4]], .0022, .0006);
  // turn signal: dark frame, cut reflector, bulb
  GLOSS(k); sheet(k, onLeg, TURN, .0012, [9, 4]); const T = new Net(TURN.map(r => r.map(([z, y]) => S(z, y)))), cut = (a: number, b: number, v0 = .07, v1 = .93): [number, number][][] => [v0, v1].map(v => [a, lerp(a, b, .5), b].map((u): [number, number] => { const p = T.at(v * 2, .05 + u * 2.9); return [p[2], p[1]]; }));
  for (const [i, c] of [0x9ea5ab, 0xd3d8dc, 0x858c93, 0xc3c9ce, 0x7b838a].entries()) sheet(k, on2(k, c), cut(i / 5, (i + 1) / 5), .0036, [3, 4]); if (!low(k)) sheet(k, on2(k, 0xe3e7ea), cut(.3, .98, .04, .1), .004, [4, 1]);
  on(k, Z.turn, 0x8f4413, .2); pair(k, () => { const p = onLeg(-.436, .757, .0036), q = onLeg(-.436, .757, .0056); k.cyl(p, q, .0105, .008, 12); });
  MATT(k); panel(k, INNER, 't', .02); draw(k, SPINE); GLOSS(k); panel(k, COVER, 'b', .02);
  // triangular recess and screw of the cover
  sheet(k, on2(k, 0x0c0c0d, .8, 0), [[[-.205, .568], [-.146, .545], [-.09, .4965]], [[-.194, .536], [-.146, .522], [-.09, .4955]], [[-.186, .504], [-.142, .499], [-.09, .4945]]], .0012, [6, 4]);
  if (!low(k)) sheet(k, on2(k, 0x2a2c2f, .6, 0), [[[-.146, .522], [-.12, .508], [-.1, .4965]], [[-.142, .5], [-.12, .498], [-.1, .4955]]], .002, [3, 2]);
  pair(k, () => { const at: [number, number] = [-.14, .294], p = onCover(...at, 0), d = unit(sub(onCover(...at, 1), p)); BLACK(k, .7).cyl(p, add(p, d, .0016), .0155, .0155, 16); STEEL(k, .3).cyl(add(p, d, .0016), add(p, d, .0055), .0085, .0075, 12); DARK(k).cyl(add(p, d, .0055), add(p, d, .0058), .004, .004, 6); });
  DARK(k); line(k, COVER, [[.03, .3], [.03, 2], [.03, 4], [.03, 5.8]], .0028, .0006); line(k, SPINE, [[2.96, 3], [2.96, 5], [2.96, 6.9]], .0028, .0008);
  // tail, cover below it, box and seat
  PAINT(k); panel(k, TAIL, 'tb', .02); draw(k, TAILTOP); lip(k, TAILTOP, 'r', .008); MATT(k); panel(k, LOWER, 'tb', .018); draw(k, BOX); DARK(k); line(k, LOWER, [[.05, .1], [.05, 1.5], [.05, 2.9]], .003, .0006); for (const [z0, y0, z1, y1, w] of [[.2, .6, .62, .72, .085], [.6, .7, .84, .76, .065]] as const) k.beam([0, y0, z0], [0, y1, z1], w * 2, .06, { b: .01 });
  if (!low(k)) pair(k, () => { const n = LOWER.normal(1, .5), p = LOWER.at(1, .5); GLOSS(k).cyl(p, add(p, n, .002), .0095, .009, 14); });
  on(k, Z.plain, 0x1d1e20, .72); draw(k, SEAT); lip(k, SEAT, 'b', .02, .004); on(k, Z.plain, 0x101011, .8); line(k, SEAT, [[3.3, .4], [3.3, 3], [3.3, 7], [3.3, 11], [3.3, 13.6]], .0022, .0006); line(k, SEAT, [[.02, 3.4], [1, 3.4], [2, 3.5], [3.2, 3.8]], .0022, .0006);
  // tail lamp: dark red, clear indicators in its corners
  on(k, Z.plain, 0x5e0408, .12); panel(k, RED, 'tb', .012); for (const [c, a, b] of [[0xa3a6a8, .05, .4], [0xc6c9cb, .4, .8], [0x929597, .8, 1.25]] as const) on(k, Z.plain, c, .1, .5) && RED.patch(k, [[.95 - a * .62, a], [.95 - b * .62, b], [1.86, b], [1.86, a]], .0014, low(k) ? [1, 2] : [2, 5]);
  on(k, Z.turn, 0x8a5a2c, .2); pair(k, () => { const p = RED.at(1.25, .62), n = RED.normal(1.25, .62); k.cyl(add(p, n, .001), add(p, n, .004), .0075, .005, 10); }); on(k, Z.tail, 0x5c0509, .15); line(k, RED, [[.9, 1.45], [.9, 2.2], [.9, 3]], .0065, .0012);
  // lining behind the shield, flap behind the wheel, lid under the bar
  DARK(k).sheet(14, 10, (u, v) => { const s = u * 2 - 1, e = LEG.at(.02, Math.min(13.4, v * 7.8 + 5.8)), t = Math.pow(Math.abs(s), 2.4), y = lerp(.69, .3, v); return [e[0] * s * .995, lerp(y, e[1], t), lerp(lerp(-.335, -.23, v), e[2] + .004, t)]; });
  MATT(k); { const f = new Net([[S(-.405, .55), S(-.38, .475), S(-.338, .4), S(-.31, .33), S(-.275, .255), S(-.246, .185)]]); k.sheet(10, 10, (u, v) => { const s = u * 2 - 1, p = f.at(0, v * 5), a = Math.abs(s); return [s * lerp(.092, .062, v * v), p[1], p[2] - .03 * Math.pow(a, 5)]; }, { two: true, thick: .003 }); }
  DARK(k).sheet(10, 2, (u, v) => { const s = u * 2 - 1, a = INNER.at(.05, Math.abs(s) * 2.9), q = Math.sign(s) || 1; return mix3([a[0] * q, a[1] - .004, a[2]], [s * .12, .862 + .016 * (1 - Math.abs(s)), -.345], v); }, { two: true });
  // key switch, bag hook, screws of the column
  { const p = INNER.at(.85, 2.05), n = INNER.normal(.85, 2.05); GLOSS(k).cyl(p, add(p, n, .005), .0185, .017, 20); STEEL(k, .3, 0x9aa0a6).cyl(add(p, n, .005), add(p, n, .0075), .0125, .0118, 16); DARK(k).beam(add(add(p, n, .0076), [0, -.006, 0]), add(add(p, n, .0076), [0, .006, 0]), .0024, .001, { b: 0 }); }
  { const h = INNER.at(0, 2.3); BLACK(k, .4); k.box(.03, .028, .01, 0, h[1], h[2] + .003, { b: .003 }); k.tube(curve([[0, h[1] + .004, h[2] + .006], [0, h[1] - .004, h[2] + .02], [0, h[1] + .012, h[2] + .028], [0, h[1] + .02, h[2] + .026]], k), .004, 8, true); }
  BLACK(k, .45).tube(curve([[0, .84, -.25], [0, .7, -.225], [0, .565, -.12], [0, .49, .0], [0, .49, .15], [0, .56, .36]], k), .024, 10);
}
/** Choose a clear lens or plain surface, and hand back the place finder of the panel it belongs to. */
function on2(k: Kit, c: number, rough = .1, metal = .5): Spot { on(k, Z.plain, c, rough, metal); return metal ? onLeg : onCover; }

function engine(k: Kit, fine: boolean) {
  CASE(k); pod(k, round([[.18, .33], [.15, .37], [.06, .385], [-.04, .365], [-.06, .3], [-.05, .225], [0, .2], [.12, .195], [.19, .22]], fine ? 2 : 1), -.055, .055, .012);
  barrel(k, fine, CAST); clutch(k, fine, CASE); pegs(k, fine, .058, .218, .172); kicker(k, ZINC);
  // left covers: generator with its raised ring and slotted plug, sprocket cover behind the dark joint
  CASE(k); pod(k, [[-.066, .27], [-.056, .325], [-.034, .366], [.022, .418], [.034, .418], [.078, .38], [.088, .37], [.09, .33], [.0965, .3], [.092, .262], [.07, .246], [.02, .23], [-.03, .24]], -.05, -.092, .01); pod(k, [[.1, .3], [.0925, .33], [.095, .384], [.23, .388], [.315, .396], [.24, .352], [.2, .325], [.205, .29], [.185, .262], [.1, .252]], -.05, -.088, .009);
  STEEL(k, .3, 0xa6abb0); turned(k, .298, .008, [[.0615, .09], [.0615, .1005], [.058, .104], [.052, .104], [.05, .1015]], 32, -1); CASE(k); turned(k, .298, .008, [[.05, .1015], [.047, .103], [.0001, .1045]], 28, -1);
  STEEL(k, .3, 0xa6abb0); turned(k, .305, .136, [[.0385, .086], [.0385, .0965], [.035, .1], [.03, .1], [.028, .0975]], 26, -1); CASE(k); turned(k, .305, .136, [[.028, .0975], [.0001, .099]], 22, -1); STEEL(k, .32, 0xb0b4b9); turned(k, .307, .067, [[.0165, .09], [.0165, .1025], [.013, .106], [.0001, .1065]], 18, -1); DARK(k).box(.001, .0035, .018, -.1068, .307, .067, { b: 0, r: [-.9, 0, 0] });
  STEEL(k, .3, 0xb9bdc2); if (fine) for (const [z, y] of [[.028, .405], [-.036, .351], [.076, .368], [-.062, .278], [.076, .256], [.112, .256], [.13, .352], [-.03, .247]] as const) { k.cyl([-.088, y, z], [-.0945, y, z], .009, .0085, 12); bolt(k, [-.0945, y, z], [-1, 0, 0], .0055, .004); }
  if (fine) { STEEL(k, .4, 0x9da2a7); [...'YAMAHA'].forEach((_, i) => k.box(.0012, .0085, .0052, -.1048, .3, -.02 + i * .0098, { b: 0 })); }
  // exhaust: black, out under the head, low round the front of the engine to the right
  BLACK(k, .45); k.tube(curve([[0, .27, -.19], [-.01, .232, -.168], [.0, .212, -.125], [.045, .2, -.06], [.09, .178, .02], [.108, .168, .11], [.125, .178, .19], [.148, .2, .25]], k), .0145, 12); k.cyl([0, .29, -.19], [0, .262, -.19], .025, .023, 14);
  // brake pedal on the right, long zinc rocker on the left
  ZINC(k); sweep(k, [[.118, .215, .11], [.138, .216, .06], [.165, .222, .0], [.2, .23, -.05]], [.0075, .0075, .0075, .0075], [.004, .004, .004, .004], [0, 1, 0], 8); k.box(.055, .008, .032, .214, .2345, -.06, { b: .002 });
  sweep(k, [[-.14, .245, -.068], [-.15, .236, -.02], [-.152, .23, .04], [-.152, .234, .1], [-.152, .241, .155], [-.15, .258, .182], [-.148, .277, .19]], [.004, .0045, .005, .005, .0045, .0045, .0045], [.0065, .008, .0105, .0095, .008, .0065, .006], [1, 0, 0], 8, 2); k.cyl([-.09, .23, .06], [-.15, .23, .06], .011, .011, 12); k.cyl([-.13, .282, .192], [-.178, .282, .192], .0085, .0085, 12);
  RUBBER(k).cyl([-.13, .247, -.07], [-.18, .247, -.07], .0135, .0135, 14);
  DARK(k); k.box(.13, .1, .13, 0, .42, .3, { b: .012 }); k.box(.12, .08, .1, 0, .43, .15, { b: .01 }); k.box(.12, .1, .12, 0, .43, -.06, { b: .01 }); BLACK(k, .5).cyl([-.1, .305, .222], [.1, .305, .222], .03, .03, 20);
}

/** Middle of the silencer from its mouth to its end: [z, y, x, half width, half height]. */
const PIPE = [[.235, .194, .148, .018, .018], [.29, .217, .162, .03, .032], [.37, .257, .178, .04, .045], [.47, .307, .186, .045, .051], [.57, .356, .189, .046, .052], [.66, .4, .19, .044, .0505], [.715, .427, .19, .041, .047]];
/** Measured once without drawing, for the lettering on the shield. */
const MUFFLE = muffler(new Kit(() => 0, .45, 1), false, PIPE);
/** Number plate, 0..1 across (reading direction from behind) and down, and the way it faces. */
const PA: V3 = [0, .628, .868], PB: V3 = [0, .514, .966], PN = unit([0, PB[2] - PA[2], PA[1] - PB[1]]), plate = (u: number, v: number): V3 => [lerp(-.095, .095, u), lerp(PA[1], PB[1], v), lerp(PA[2], PB[2], v)];
function rear(k: Kit, fine: boolean) {
  // silencer under a raised black shield with slots
  { const { spot, shell } = muffler(k, fine, PIPE), D = Math.PI / 180; on(k, Z.plain, 0x1b1c1e, .5); shell(-40, 62, .9, 5.3, .009, .5); SATIN(k); shell(-34, 6, 1.6, 4.9, .0105, .4); DARK(k); shell(-52, -44, 1.3, 5.2, .006); for (const t of [1.5, 4.95]) { const p = spot(t, 14 * D, .009); STEEL(k, .4, 0x55585c).cyl(p, add(p, [1, .1, 0], .005), .0085, .008, 6); } }
  // swing arm; on the left it runs across the closed chain case
  BLACK(k, .45); k.push(0, 0, 0); bar(k, [[.21, .305, .088, .013, .024], [.4, .298, .092, .012, .02], [.6175, .288, .094, .01, .018]], 12, .4); k.pop();
  CASE(k); pod(k, round([[.193, .334], [.232, .353], [.314, .392], [.392, .398], [.506, .396], [.603, .384], [.675, .369], [.724, .341], [.748, .294], [.746, .245], [.717, .196], [.658, .164], [.604, .162], [.502, .174], [.424, .186], [.303, .212], [.248, .228], [.211, .263], [.204, .292]], low(k) ? 1 : 2), -.076, -.106, .012);
  DARK(k); pod(k, [[.203, .33], [.232, .338], [.389, .317], [.558, .298], [.66, .286], [.668, .237], [.391, .269], [.216, .29], [.2, .305]], -.1, -.1078, .002); CASE(k); pod(k, [[.21, .323], [.232, .3315], [.389, .31], [.558, .291], [.655, .28], [.662, .244], [.391, .276], [.222, .296], [.207, .307]], -.1, -.114, .003);
  BLACK(k, .6); turned(k, .223, .416, [[.021, .104], [.021, .1085], [.018, .1105], [.0001, .1105]], 20, -1); BLACK(k, .5).box(.0008, .026, .054, -.1146, .281, .476, { b: 0, r: [-.11, 0, 0] }); on(k, Z.plain, 0xc9ccd0, .6); if (fine) for (const [y, z] of [[.287, .458], [.286, .472], [.285, .488], [.277, .46], [.276, .475], [.275, .49]] as const) k.box(.0008, .005, .009, -.1152, y, z, { b: 0 });
  STEEL(k, .32, 0xb9bdc2); for (const [z, y] of [[.345, .343], [.33, .244], [.59, .195], [.632, .335]] as const) { k.cyl([-.105, y, z], [-.1095, y, z], .0125, .0115, 14); bolt(k, [-.1095, y, z], [-1, 0, 0], .006, .004); } k.cyl([-.11, .309, .222], [-.121, .309, .222], .0135, .0125, 14);
  for (const s of [1, -1]) { k.cyl([s * .1, .285, .6175], [s * (s < 0 ? .132 : .124), .285, .6175], .0085, .0085, 10); k.cyl([s * .11, .285, .6175], [s * (s < 0 ? .126 : .118), .285, .6175], .0145, .014, 6); k.beam([s * (s < 0 ? .1165 : .108), .284, .63], [s * (s < 0 ? .1165 : .108), .277, .7], .004, .009, { b: 0 }); }
  // drum plate, brake rod and stay on the right
  CAST(k); turned(k, RR, RZ, [[.078, .042], [.079, .056], [.06, .064], [.022, .07], [.012, .07]], 26); BLACK(k, .5); k.beam([.074, .215, .58], [.084, .186, .596], .006, .02, { b: .002 }); STEEL(k, .3); k.cyl([.086, .188, .596], [.1, .19, .15], .0032, .0032, 6); k.cyl([.078, .235, .65], [.09, .225, .36], .005, .005, 6);
  // black shocks on silver feet
  pair(k, () => { const a: V3 = [.133, .548, .522], b: V3 = [.133, .303, .597], p = (t: number) => mix3(a, b, t); STEEL(k, .25, 0x9da2a7).cyl(a, b, .0075, .0075, 8); GLOSS(k); k.cyl(p(0), p(.1), .0145, .02, 14); k.cyl(p(.55), p(.84), .0135, .0135, 10); k.cyl(p(.82), p(.87), .0235, .018, 14); k.cyl(add(a, [-.02, 0, 0]), add(a, [.012, 0, 0]), .014, .014, 12); spring(k, p(.08), p(.4), .0205, .0038, 6.5); spring(k, p(.4), p(.83), .0225, .0038, 5.5); STEEL(k, .3, 0xb9bdc2).cyl(p(.86), p(.97), .0115, .0125, 10); k.cyl(add(b, [-.02, 0, 0]), add(b, [.013, 0, 0]), .0145, .0145, 12); });
  // passenger's foot rests, folded up on forked black arms
  pair(k, () => { BLACK(k, .4); const hub: V3 = [.143, .335, .462]; sweep(k, [[.1, .492, .45], [.13, .428, .418], hub], [.006, .006, .009], [.009, .009, .012], [1, 0, 0], 8, 2); sweep(k, [[.1, .44, .345], [.128, .416, .385], hub], [.006, .006, .009], [.009, .009, .012], [1, 0, 0], 8, 2); k.cyl(add(hub, [-.012, 0, 0]), add(hub, [.022, 0, 0]), .012, .011, 12); RUBBER(k).beam([.162, .345, .472], [.166, .415, .537], .024, .034, { b: .005 }); if (fine) for (let i = 0; i < 6; i++) k.beam(mix3([.1755, .357, .483], [.1795, .403, .526], i / 5), add(mix3([.1755, .357, .483], [.1795, .403, .526], i / 5), [0, .003, .003]), .003, .032, { b: 0 }); });
  // black grab rail round the back of the seat
  { SATIN(k); const H: V3[] = [[.118, .737, .632], [.123, .762, .695], [.119, .797, .77], [.107, .838, .838], [.085, .868, .88], [.045, .8835, .8985], [0, .886, .902]], full = [...H, ...H.slice(0, -1).reverse().map(([x, y, z]): V3 => [-x, y, z])], w = [.006, .0085, .0095, .0105, .012, .013, .0135], h = [.008, .0125, .014, .0135, .0115, .0095, .0085]; sweep(k, full, [...w, ...w.slice(0, -1).reverse()], [...h, ...h.slice(0, -1).reverse()], [0, .9, -.35], 12, 3); MATT(k); pair(k, () => k.beam([.1, .757, .69], [.108, .805, .765], .016, .02, { b: .004 })); }
  // mudguard and plate
  MATT(k); panel(k, GUARD, 'b', .008); DARK(k); draw(k, GUARD, { off: -.006 }); pair(k, () => k.sheet(4, 2, (u, v) => { const a = GUARD.at(2, u * 1.2), b: V3 = [.112, lerp(.6, .705, u), lerp(.64, .84, u)]; return mix3(a, b, v); }));
  MATT(k).beam(add(PA, PN, -.012), add(PB, PN, -.004), .07, .02, { b: .003 }); numberPlate(k, PA, PB, 'sirius', .0135); on(k, Z.plain, 0xe9eaeb, .5).sheet(4, 3, (u, v) => add(plate(u, v), PN, .009), { two: true, thick: .003 });
  MATT(k); k.sheet(8, 4, (u, v) => { const s = u * 2 - 1, p = RED.at(2, 3 - Math.min(3, Math.abs(s) * 2.9)); return [p[0] * Math.sign(s) * .97, p[1] - v * .035, p[2] - .006 - v * (.02 + .03 * Math.abs(s))]; });
  // inner fender over the front of the wheel, centre stand with its foot lever
  MATT(k).sheet(8, 14, (u, v) => { const s = u * 2 - 1, a = lerp(-80, -8, v) * Math.PI / 180, r = .312 - .02 * Math.pow(Math.abs(s), 3); return [s * .058, RR + Math.cos(a) * r, RZ + Math.sin(a) * r]; }, { two: true, thick: .004 });
  BLACK(k, .45); pair(k, () => { k.tube([[.075, .182, .15], [.1, .172, .3], [.11, .163, .44]], .0105, 8, true); }); k.cyl([-.11, .163, .43], [.11, .163, .43], .008, .008, 8); k.cyl([-.085, .185, .15], [.085, .185, .15], .012, .012, 10); k.tube(curve([[-.11, .165, .42], [-.122, .185, .458], [-.126, .225, .465], [-.132, .243, .472]], k), .0065, 6, true); if (fine) spring(STEEL(k, .3, 0xb9bdc2), [-.112, .192, .19], [-.114, .184, .25], .0065, .0018, 9); bolt(k, [-.085, .188, .155], [-1, 0, 0], .008, .008);
}

/** Face of the instruments, 0..1 across and from the rider's edge up to the visor, `o` above it. */
const dash = (u: number, v: number, o = 0): V3 => { const s = u * 2 - 1; return [s * lerp(.108, .092, v), lerp(1.041, 1.096, v) + o * .87, lerp(-.155, -.247, v) + o * .49 - .003 * s * s]; };
/** Fender and skirt with their returns, right half. */
function fender(k: Kit, off = 0) { for (const [n, e] of [[R(FENDER), 'bf'], [R(SKIRT), 'br']] as const) panel(k, off ? Net.from(n.R, n.C, (r, c) => add(n.at(r, c), n.normal(r, c), off), (r, c, a, b) => n.normal(r, c, a, b), n.o) : n, e, .01); }
function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, RF, FZ + .03], UPA, t);
  pair(k, () => {
    on(k, Z.plain, 0xa6aaaf, .32, .75); sweep(k, [leg(.079, -.05), leg(.079, -.012), leg(.079, .04), leg(.078, .12), leg(.078, .215)], [.011, .0155, .0155, .0155, .0165], [.013, .021, .018, .0165, .0175], [1, 0, 0], 14, 2, .8); k.cyl([.066, RF, FZ], [.094, RF, FZ], .0165, .0155, 14);
    BLACK(k, .5).cyl(leg(.078, .21), leg(.078, .37), .0155, .0145, 12); STEEL(k, .3); k.cyl([.094, RF, FZ], [.101, RF, FZ], .0115, .011, 6); k.cyl([.101, RF, FZ], [.106, RF, FZ], .0065, .006, 8);
    PAINT(k); fender(k); DARK(k); draw(k, R(FENDER), { off: -.006 }); draw(k, R(SKIRT), { off: -.007 });
  });
  BLACK(k, .5); k.box(.19, .03, .07, ...leg(0, .375), { b: .008, r: [RAKE, 0, 0] }); k.cyl(leg(0, .36), add(HEAD, UPA, -.02), .026, .026, 14);
  // gold caliper behind the right fork leg, its hose; speedometer cable on the left
  GOLD(k); k.box(.034, .046, .05, .054, .292, -.497, { b: .006, r: [-.25, 0, 0] }); k.box(.018, .03, .032, .074, .296, -.497, { b: .004, r: [-.25, 0, 0] }); k.cyl([.07, .3, -.49], [.085, .3, -.49], .012, .011, 14); BLACK(k, .5); k.box(.012, .05, .026, .066, .276, -.527, { b: .003, r: [-.5, 0, 0] }); STEEL(k, .35); if (fine) for (const [y, z] of [[.31, -.51], [.274, -.512]] as const) bolt(k, [.076, y, z], [1, 0, 0], .0055, .005);
  BLACK(k, .6); k.tube(curve([[.066, .315, -.485], [.074, .35, -.455], [.09, .4, -.44], [.088, .47, -.425], [.075, .58, -.39], [.05, .75, -.34], [.03, .88, -.3]], k), .0042, 6); k.tube(curve([[-.072, .262, -.585], [-.082, .255, -.51], [-.086, .3, -.44], [-.084, .371, -.399], [-.078, .476, -.38], [-.06, .62, -.37], [-.04, .8, -.32]], k), .0036, 6);

  // --- cover and lamp
  PAINT(k); draw(k, VISOR); lip(k, VISOR, 'r', .01); draw(k, TOPW); lip(k, TOPW, 'r', .012); draw(k, FACE); lip(k, FACE, 'r', .014); draw(k, NECK); MATT(k); draw(k, COLUMN); DARK(k).sheet(6, 3, (u, v) => { const s = (u * 2 - 1); return [s * lerp(.07, .05, v), lerp(.932, .886, v), lerp(-.375, -.3, v) + .012 * s * s]; }, { two: true }); k.cyl([0, .8, -.262], [0, .9, -.262], .036, .036, 12);
  on(k, Z.plain, 0xaeb0b1, .1, .7); draw(k, LENS); on(k, Z.plain, 0xa6a8a9, .08, .65); draw(k, HORN);
  // upright flutes above and cut corners beside the round reflector
  const face = seen(LENS, 0), place = (x: number, y: number, o = .0012): V3 => { const q = face(Math.abs(x), y), p = LENS.at(...q), n = LENS.normal(...q); return [(p[0] + n[0] * o) * (Math.sign(x) || 1), p[1] + n[1] * o, p[2] + n[2] * o]; };
  for (const [i, c] of [0xb4b6b7, 0x97999b, 0xadafb0, 0x929496, 0xb9bbbc].entries()) { on(k, Z.plain, c, .08, .6); pair(k, () => k.sheet(whole(k, 1), whole(k, fine ? 4 : 2), (u, v) => { const x = .004 + (i + u) * .0145; return place(x, lerp(1.049, 1.02 + .0014 * i * i, v)); })); }
  // round bowl behind the glass: darker toward its floor, no outline, the bulb a small light in it
  { const c = .992; for (const [r0, r1, s0, s1, col] of [[.036, .025, 0, 6.29, 0x9fa1a3], [.025, .0125, 0, 6.29, 0x7c7e81]] as const) { on(k, Z.plain, col, .12, .65); k.sheet(whole(k, fine ? 24 : 12), whole(k, 1), (u, v) => { const a = lerp(s0, s1, u), r = lerp(r0, r1, v); return place(Math.sin(a) * r || 1e-5, c + Math.cos(a) * r, r0 > .03 ? .0014 : .0016); }); }
    on(k, Z.head, 0x5d6368, .2, .5); k.sheet(12, 2, (u, v) => { const a = u * Math.PI * 2, r = .0128 * (1 - v); return place(Math.sin(a) * r || 1e-5, c + Math.cos(a) * r, .002 + .003 * v); }); }
  for (let i = low(k) ? 2 : 0; i < 3; i++) { on(k, Z.plain, [0xb9bbbc, 0x8e9092, 0xabadae][i], .08, .55); HORN.patch(k, [[.22, .1 + i * .55], [.22, .6 + i * .55], [1.75, .6 + i * .55], [1.75, .1 + i * .55]], .0009, low(k) ? [1, 1] : [2, 3]); }
  // black seal all round the glass
  GLOSS(k); line(k, LENS, [[0, 3.96], [1, 3.96], [1.98, 3.96]], .006, .0012); line(k, HORN, [[.03, 0], [.03, 1], [.03, 1.98]], .006, .0012); line(k, HORN, [[1.97, 0], [1.97, 1], [1.97, 1.98]], .006, .0012); line(k, LENS, [[1.96, 0], [1.96, 1], [1.96, 1.9]], .006, .0012); line(k, LENS, [[0, .05], [1, .05], [1.98, .05]], .006, .0012); line(k, HORN, [[.05, 1.97], [1, 1.97], [1.95, 1.97]], .004, .0012);

  // --- instruments in a black shell, closed toward the cover
  MATT(k).sheet(12, 6, (u, v) => dash(u, v)); on(k, Z.plain, 0x0b0d14, .08).sheet(whole(k, 24), 1, (u, v) => { const a = u * Math.PI * 2, r = v; return dash(.5 + Math.cos(a) * .42 * r, .5 + Math.sin(a) * .43 * r, .0028); });
  MATT(k); pair(k, () => {
    k.sheet(6, 3, (u, v) => { const t = lerp(.106, .224, u), a: V3 = [t, lerp(1.072, 1.06, u), lerp(-.2, -.189, u)], b: V3 = [t, lerp(1.034, .985, u), lerp(-.158, -.178, u)]; return mix3(a, b, v); }); k.sheet(5, 3, (u, v) => { const a: V3 = [lerp(.092, .222, u), lerp(.952, .962, u), lerp(-.245, -.2, u)], b: V3 = [lerp(.1, .224, u), lerp(1.034, .985, u), lerp(-.162, -.178, u)]; return mix3(a, b, v); });
    k.sheet(4, 2, (u, v) => mix3(dash(1, u), [lerp(.112, .107, u), lerp(1.034, 1.076, u), lerp(-.16, -.21, u)], v)); k.sheet(4, 2, (u, v) => mix3(dash(lerp(.5, 1, u), 1), VISOR.at(u * 2, 0), v)); k.sheet(2, 2, (u, v) => mix3(dash(1, 1 - .3 * u), add(VISOR.at(2 + u, 0), [.004 * u, 0, 0]), v)); k.sheet(5, 1, (u, v) => mix3(dash(lerp(.5, 1, u), 0), COLUMN.at(u * 2.3, .2), v)); k.sheet(3, 3, (u, v) => mix3(mix3([.2285, 1.06, -.217], [.2285, 1.043, -.233], u), mix3([.2235, .975, -.182], [.2245, .961, -.2], u), v));
  });

  // --- bar ends: grips, one brake lever on the right, mirrors
  const G: V3[] = [[.185, 1.021, -.186], [.24, 1.017, -.166], [.352, 1.009, -.125]], dir = unit(sub(G[2], G[1]));
  pair(k, () => {
    BLACK(k, .4).tube(G, .0112, 10); RUBBER(k).cyl(G[1], G[2], .0158, .0158, 16); if (fine) for (let i = 0; i < 8; i++) { const p = add(G[1], dir, .012 + i * .0125); k.cyl(p, add(p, dir, .0055), .0174, .0174, 12, false); } k.cyl(add(G[1], dir, .002), add(G[1], dir, .009), .021, .02, 14); BLACK(k, .35).cyl(add(G[2], dir, -.003), add(G[2], dir, .011), .0185, .0165, 14);
    MATT(k).box(.034, .054, .046, .217, 1.017, -.182, { b: .009, r: [.3, -.3, 0] }); on(k, Z.plain, 0x4a4d52, .5); k.box(.013, .009, .007, .213, 1.03, -.157, { b: .002 }); k.box(.013, .009, .007, .215, 1.008, -.154, { b: .002 });
    BLACK(k, .4).cyl([.18, 1.066, -.198], [.18, 1.1, -.199], .0135, .01, 12); k.tube(curve([[.18, 1.09, -.199], [.181, 1.122, -.199], [.2, 1.145, -.195], [.29, 1.186, -.18]], k), .0052, 8);
    const c: V3 = [.337, 1.21, -.172], ax = .069, by = .047, th = .5, egg = (a: number, s: number, d: number): V3 => { const q = 1 + .13 * Math.cos(a), x = Math.cos(a) * ax * s, y = Math.sin(a) * by * s * q; return [c[0] + x * Math.cos(th) - y * Math.sin(th), c[1] + x * Math.sin(th) + y * Math.cos(th), c[2] + d - x * .1 - y * .12]; };
    const pr: [number, number][] = [[.93, 0], [1, -.003], [.99, -.012], [.88, -.024], [.6, -.032], [.001, -.036]]; SATIN(k).sheet(20, 5, (u, v) => { const x = v * 5, i = Math.min(4, Math.floor(x)), f = x - i; return egg(-u * Math.PI * 2, lerp(pr[i][0], pr[i + 1][0], f), lerp(pr[i][1], pr[i + 1][1], f)); }); STEEL(k, .04, 0xaebac2).sheet(20, 2, (u, v) => egg(u * Math.PI * 2, lerp(.94, .001, v), -.001));
  });
  BLACK(k, .35); sweep(k, [[.214, 1.006, -.218], [.245, .996, -.228], [.305, .986, -.226], [.357, .977, -.212]], [.006, .0062, .0055, .005], [.005, .0055, .0055, .0048], [0, 1, 0], 10); k.cyl([.355, .9775, -.213], [.363, .976, -.21], .0075, .0068, 10); k.box(.034, .03, .034, .207, 1.004, -.212, { b: .005 });
  BLACK(k, .6); k.tube(curve([[.2, .982, -.215], [.185, .965, -.25], [.14, .945, -.29], [.09, .925, -.31], [.05, .9, -.3]], k), .0042, 6);
}
