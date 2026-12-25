/** Sporty step-through: pointed mask, stepped side fairings, two-level seat, sharp rising tail. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net, type NetOpts, ribbon } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import type { Built, Seat } from './types.ts';

const R = 0.264, FZ = -0.638, RZ = 0.638, RAKE = (26.5 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, 0.9, -0.269];
const seat: Seat = { hip: [0, 0.875, 0.14], hands: [[0.25, 1.032, -0.236], [-0.25, 1.032, -0.236]], feet: [[0.125, 0.335, -0.14], [-0.125, 0.335, -0.14]], lean: 0.08, door: [-0.6, 0, 0.05] };
export const VARIO = { wheels: [[0, R, FZ], [0, R, RZ]] as V3[], radius: [R, R] as [number, number], seat, ratio: 1 };

type Q = [number, number, number?];
/** Points are read off a side photograph: pixel across, pixel down, then half width in metres. */
const M = 0.001373, S = (px: number, py: number, x = 0): V3 => [x, (975 - py) * M, (px - 740) * M];
const net = (rows: Q[][], o: NetOpts = {}) => new Net(rows.map(r => r.map(q => S(q[0], q[1], q[2]))), o);
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => add(a, b, -1);
/** Every column turns a corner: flat facets instead of curves. */
const EDGY = (c: number): [number, number][] => Array.from({ length: c }, (_, i) => [i + 1, 99]);
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const pw = (n: number, p: number) => Math.sign(n) * Math.pow(Math.abs(n), p);

const MATT = (k: Kit) => on(k, Z.plain, 0x1f2124, 0.62), SATIN = (k: Kit) => on(k, Z.plain, 0x17181b, 0.34), SILVER = (k: Kit) => on(k, Z.plain, 0xa2a7ae, 0.36, 0.5), PAINT = (k: Kit) => on(k, Z.paint, 0xffffff, 0.3, 0.2), DARK = (k: Kit) => on(k, Z.plain, 0x0b0b0d, 0.9);

/** Kit.sheet thins its grid on low detail; ask for the count that comes out as n. */
const whole = (k: Kit, n: number) => (k.detail < 0.6 ? Math.floor(n / 0.6 + 1e-6) : n);
/** Points along a smooth curve. */
const curve = (p: V3[], k?: Kit): V3[] => { const per = k && k.detail < 0.6 ? 2 : 3, n = new Net([p]); return Array.from({ length: (p.length - 1) * per + 1 }, (_, i) => n.at(0, i / per)); };
/** Draw for +x, then again for -x. */
function pair(k: Kit, fn: () => void) {
  fn(); const n = k.ni; k.pushM(new THREE.Matrix4().makeScale(-1, 1, 1)); fn(); k.pop();
  const I = k['idx']; for (let i = n; i < k.ni; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
}
/** Rounded return along the edges of a panel, so that it reads as a moulded part and not as paper. Edges: t and b are the first and last row, f and r the first and last column. */
function lip(k: Kit, n: Net, edges: string, depth = 0.014, rad = 0.0028) {
  const flat = k.detail < 0.6, step = flat ? 1 : 4, J = flat ? 1 : 3;
  for (const e of edges) {
    const row = e === 't' || e === 'b', len = row ? n.C : n.R, end = e === 't' || e === 'f' ? 0 : row ? n.R : n.C, inn = end ? end - 0.05 : 0.05, m = Math.max(1, len * step), P: V3[][] = [[], [], [], []];
    for (let i = 0; i <= m; i++) {
      const t = (i / m) * len, a = row ? n.at(end, t) : n.at(t, end), b = row ? n.at(inn, t) : n.at(t, inn), q = row ? n.normal(inn, t) : n.normal(t, inn), o = unit(sub(a, b));
      P[0].push(a); P[1].push(add(add(a, o, rad * 0.7), q, -rad * 0.3)); P[2].push(add(add(a, o, rad), q, -rad)); P[3].push(add(add(a, o, rad * 0.6), q, -depth));
    }
    const at = (u: number, v: number): V3 => { const j = flat ? (v > .5 ? 3 : 0) : Math.round(v * 3), x = u * m, i = Math.min(m - 1, Math.floor(x)); return mix3(P[j][i], P[j][i + 1], x - i); };
    for (const s of n.o.side === 'l' ? [-1] : n.o.side === 'r' ? [1] : [1, -1]) k.sheet(whole(k, m), J, (u, v) => { const p = at(u, v); return [p[0] * s, p[1], p[2]]; });
  }
}
const low = (k: Kit) => k.detail < 0.6;
const draw = (k: Kit, n: Net, over: NetOpts = {}) => n.draw(k, low(k) ? { rs: (n.o.rs ?? 4) * 0.6, cs: (n.o.cs ?? 4) * 0.6, ...over } : over);
/** Panel with its returns. */
const panel = (k: Kit, n: Net, edges = '', depth = 0.014, over: NetOpts = {}) => { draw(k, n, over); if (edges) lip(k, n, edges, depth); };
const line = (k: Kit, n: Net, path: [number, number][], w: number, off: number, side: 'both' | 'r' | 'l' = 'both') => n.strip(k, path, w, off, side, low(k) ? 2 : 5);
const lay = (k: Kit, n: Net, q: [number, number][], off: number, g: [number, number], side: 'both' | 'r' | 'l' = 'both', bow = 0) => n.patch(k, q, off, low(k) ? [Math.ceil(g[0] / 2.4), Math.ceil(g[1] / 2.4)] : g, side, bow);
/** Row and column of the spot that lies at a given pixel of the side photograph, or null if the panel does not reach there. */
function rc(n: Net, px: number, py: number): [number, number] | null {
  const [, y, z] = S(px, py); let b: [number, number] = [0, 0], best = 1e9;
  for (let i = 0; i <= n.R * 3; i++) for (let j = 0; j <= n.C * 3; j++) { const p = n.at(i / 3, j / 3), d = (p[1] - y) ** 2 + (p[2] - z) ** 2; if (d < best) { best = d; b = [i / 3, j / 3]; } }
  const cl = (v: number, m: number) => Math.min(m, Math.max(0, v));
  for (let it = 0; it < 14; it++) {
    const h = 1e-3, p = n.at(b[0], b[1]), r1 = b[0] + h > n.R ? -h : h, c1 = b[1] + h > n.C ? -h : h, a = n.at(b[0] + r1, b[1]), c = n.at(b[0], b[1] + c1), ay = (a[1] - p[1]) / r1, az = (a[2] - p[2]) / r1, cy = (c[1] - p[1]) / c1, cz = (c[2] - p[2]) / c1, ey = y - p[1], ez = z - p[2], D = ay * cz - az * cy;
    if (Math.abs(D) < 1e-9) break; b = [cl(b[0] + 0.8 * (ey * cz - ez * cy) / D, n.R), cl(b[1] + 0.8 * (ay * ez - az * ey) / D, n.C)];
  }
  const p = n.at(b[0], b[1]); return Math.hypot(p[1] - y, p[2] - z) < 0.0015 ? b : null;
}
/** Beam of rounded-square section through [px, py, x, half width, half height]. Ends are closed and rounded. */
function bar(k: Kit, sec: number[][], seg = 14, pow = 0.5, per = 1) {
  const flat = k.detail < 0.6; if (flat) { per = 1; seg = Math.ceil(Math.max(8, seg * 0.6) / 0.6 - 0.5); }
  const n0 = sec.length, C = sec.map(s => S(s[0], s[1], s[2])), T = C.map((_, i) => unit(sub(C[Math.min(n0 - 1, i + 1)], C[Math.max(0, i - 1)]))), rings: { c: V3; t: V3; w: number; h: number }[] = [];
  const mid = (t: number) => { const i = Math.min(n0 - 2, Math.floor(t)), u = t - i; return { c: per > 1 ? new Net([C]).at(0, t) : mix3(C[i], C[i + 1], u), t: unit(mix3(T[i], T[i + 1], u)), w: lerp(sec[i][3], sec[i + 1][3], u), h: lerp(sec[i][4], sec[i + 1][4], u) }; };
  for (let i = 0; i <= (n0 - 1) * per; i++) rings.push(mid(i / per));
  const cap = (r: (typeof rings)[0], s: number) => { const e = Math.min(r.w, r.h) * 0.22; return [{ ...r, c: add(r.c, r.t, s * e * 0.7), w: r.w - e * 0.3, h: r.h - e * 0.3 }, { ...r, c: add(r.c, r.t, s * e), w: r.w - e, h: r.h - e }, { ...r, c: add(r.c, r.t, s * e), w: 1e-4, h: 1e-4 }].slice(flat ? 1 : 0); };
  const all = [...cap(rings[0], -1).reverse(), ...rings, ...cap(rings[rings.length - 1], 1)], n = all.length - 1;
  k.sheet(seg, whole(k, n), (u, v) => {
    const x = Math.min(n, v * n), i = Math.min(n - 1, Math.floor(x + 1e-6)), f = x - i, a = all[i], b = all[i + 1], c = mix3(a.c, b.c, f), t = a.t, up = unit(cross(t, [1, 0, 0])), side = unit(cross(up, t)), an = u * Math.PI * 2 + Math.PI / 4;
    const p = add(c, side, pw(Math.cos(an), pow) * lerp(a.w, b.w, f)); return add(p, up, pw(Math.sin(an), pow) * lerp(a.h, b.h, f));
  });
}
/** Moulded cover: an outline in the side photograph, from x0 to x1, with a soft edge. */
function pod(k: Kit, pts: [number, number][], x0: number, x1: number, b = 0.012) {
  let P = pts.map(([px, py]): [number, number] => { const p = S(px, py); return [-p[2], p[1]]; }), A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) P = P.reverse();
  k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition((x0 + x1) / 2, 0, 0)); k.poly(P, Math.abs(x1 - x0), { b }); k.pop();
}
const bolt = (k: Kit, p: V3, d: V3, r = 0.006, h = 0.005) => k.cyl(p, add(p, d, h), r, r * 0.86, 6);

// --- painted panels ------------------------------------------------------------------------------------------------------------------
/** Centre line, ridge, valley beside it, crest over the side lamp, outer edge; nose to handlebar. */
const MASK = new Net([
  [[0, .687, -.73], [0, .748, -.676], [0, .812, -.606], [0, .892, -.52], [0, .944, -.464]],
  [[.034, .7, -.717], [.05, .766, -.668], [.066, .834, -.6], [.083, .902, -.522], [.096, .948, -.456]],
  [[.105, .734, -.664], [.119, .778, -.614], [.132, .828, -.55], [.148, .888, -.466], [.16, .936, -.39]],
  [[.176, .769, -.608], [.187, .796, -.578], [.199, .838, -.518], [.21, .892, -.432], [.217, .946, -.32]],
], { fold: [1], middle: true, flip: true, rs: 5, cs: 5 });
/** Upper flank under the horn. */
const FLANK = net([[[318, 407, .187], [362, 365, .199], [425, 327, .21], [500, 292, .217]], [[318, 412, .188], [380, 389, .204], [446, 389, .212], [512, 320, .214]], [[330, 418, .188], [390, 400, .204], [450, 400, .21], [500, 394, .207]]], { rs: 4, cs: 4, flip: true });
/** Fairing: lamp edge to front crease, then the broad side. */
const CHEEK = net([[[299, 414, .178], [265, 462, .156], [231, 511, .128]], [[330, 400, .206], [297, 465, .195], [280, 536, .162]], [[361, 389, .227], [330, 476, .222], [334, 571, .19]]], { rs: 4, cs: 5 });
const FAIR = net([
  [[362, 381, .214], [432, 379, .221], [470, 380, .22], [506, 383, .217]],
  [[361, 389, .227], [436, 389, .239], [477, 391, .238], [517, 394, .233]],
  [[330, 476, .222], [430, 466, .237], [486, 455, .236], [543, 441, .231]],
  [[334, 571, .19], [412, 526, .206], [462, 515, .211], [503, 484, .211]],
], { fold: [1, 2], corner: [[1, 3], [2, 3]], rs: 4, cs: 4, flip: true });
/** Lamp unit between the mask and the chin. */
const LAMP = new Net([
  [[0, .688, -.722], [.048, .706, -.706], [.105, .731, -.672], [.176, .765, -.606]],
  [[0, .666, -.728], [.05, .682, -.712], [.106, .706, -.677], [.166, .736, -.626]],
  [[0, .64, -.728], [.05, .646, -.716], [.1, .656, -.694], [.146, .69, -.662]],
  [[0, .622, -.722], [.046, .622, -.715], [.09, .626, -.704], [.127, .637, -.692]],
], { rs: 5, cs: 6, flip: true });
const SCREEN = new Net([
  [[0, .806, -.622], [0, .86, -.574], [0, .92, -.515], [0, .98, -.442]],
  [[.024, .809, -.618], [.034, .863, -.569], [.04, .922, -.508], [.042, .978, -.434]],
  [[.036, .824, -.602], [.056, .874, -.55], [.068, .928, -.488], [.072, .972, -.418]],
], { corner: [[1, 99]], fold: [1], middle: true, flip: true, rs: 3, cs: 4 });
/** Shell behind the front, facing the rider. */
const INNER = net([
  [[552, 298, 0], [584, 345, 0], [562, 440, 0], [560, 560, 0], [592, 757, 0]],
  [[550, 298, .06], [582, 345, .06], [558, 440, .06], [557, 565, .07], [592, 757, .08]],
  [[540, 297, .12], [580, 345, .115], [545, 440, .125], [552, 580, .14], [592, 757, .15]],
  [[512, 294, .19], [566, 350, .165], [530, 440, .18], [548, 590, .19], [591, 757, .19]],
  [[500, 292, .217], [540, 365, .2], [515, 440, .208], [536, 588, .209], [580, 751, .204]],
], { rs: 3, cs: 5, flip: true });
const LINER = net([[[350, 410, .19], [440, 400, .19], [528, 385, .192]], [[360, 500, .188], [430, 480, .192], [508, 450, .197]], [[372, 600, .186], [450, 600, .198], [528, 596, .202]]], { rs: 2, cs: 2, flip: true });
const BLADE = net([[[480, 478, .214], [494, 520, .216], [512, 566, .218]], [[508, 470, .21], [530, 535, .211], [550, 592, .208]]], { rs: 2, cs: 4 });
const COWL = net([
  [[338, 570, .186], [388, 545, .208], [440, 525, .222], [478, 540, .223], [513, 565, .221]],
  [[366, 606, .19], [410, 598, .214], [450, 598, .228], [480, 604, .227], [503, 610, .224]],
  [[402, 648, .192], [425, 656, .212], [452, 664, .224], [472, 662, .225], [488, 655, .223]],
  [[434, 700, .194], [442, 702, .206], [452, 703, .216], [462, 698, .22], [472, 692, .22]],
], { corner: [[2, 99]], rs: 3, cs: 4, flip: true });
const LEG = net([
  [[513, 565, .221], [494, 630, .223], [462, 703, .219], [490, 775, .207], [500, 796, .204]],
  [[532, 578, .217], [525, 650, .217], [520, 712, .214], [538, 768, .207], [545, 800, .204]],
  [[550, 592, .207], [564, 650, .206], [577, 700, .205], [592, 750, .204], [598, 803, .202]],
], { rs: 3, cs: 4 });
const TRIM = net([
  [[458, 701, .222], [482, 757, .213], [503, 792, .206], [590, 806, .204], [676, 822, .196]],
  [[446, 701, .215], [468, 765, .204], [486, 822, .192], [572, 834, .186], [664, 836, .182]],
  [[436, 702, .2], [456, 770, .184], [468, 852, .13], [558, 859, .138], [640, 859, .142]],
  [[446, 706, .166], [466, 772, .15], [478, 850, .09], [560, 859, .12], [640, 859, .13]],
], { fold: [1, 2], rs: 3, cs: 4, flip: true });
const SKIRT = net([
  [[545, 768, .206], [600, 752, .207], [700, 731, .208], [790, 716, .205], [848, 705, .2], [893, 667, .195], [980, 623, .187]],
  [[540, 790, .204], [600, 782, .206], [700, 772, .206], [790, 762, .202], [856, 744, .195], [905, 700, .189], [990, 640, .182]],
  [[540, 800, .2], [600, 812, .199], [690, 822, .192], [800, 816, .184], [860, 780, .182], [912, 724, .18], [996, 652, .174]],
  [[540, 804, .19], [600, 816, .186], [655, 858, .135], [806, 857, .13], [858, 816, .14], [912, 748, .15], [996, 664, .155]],
], { fold: [1], rs: 3, cs: 4, flip: true });
const BODY = net([
  [[686, 512, 0], [688, 512, .06], [702, 513, .112], [745, 516, .142], [820, 528, .17], [890, 544, .186], [962, 554, .198], [1010, 588, .185]],
  [[707, 580, 0], [709, 580, .06], [724, 580, .108], [765, 578, .138], [830, 578, .164], [895, 584, .18], [962, 590, .19], [1002, 604, .182]],
  [[705, 650, 0], [707, 650, .062], [722, 650, .112], [762, 648, .142], [826, 640, .17], [890, 630, .184], [955, 618, .188], [988, 622, .181]],
  [[692, 742, 0], [694, 742, .068], [710, 742, .125], [755, 734, .165], [830, 716, .192], [892, 676, .192], [955, 640, .186], [986, 630, .18]],
], { rs: 4, cs: 4, flip: true });
const PLATE = net([
  [[724, 717, .17], [800, 645, .168], [872, 624, .191], [940, 608, .199], [979, 622, .193]],
  [[742, 718, .186], [826, 668, .193], [882, 645, .205], [938, 624, .208], [977, 624, .197]],
  [[768, 720, .19], [846, 705, .201], [886, 664, .204], [932, 641, .205], [975, 627, .195]],
], { fold: [1], corner: [[1, 0], [2, 2]], rs: 4, cs: 5, flip: true });
/** Tail: seat edge, light upper face, crease, dark lower face. */
const TAIL = net([
  [[786, 549, .168], [884, 489, .185], [962, 446, .188], [1120, 410, .164], [1300, 345, .104]],
  [[788, 553, .173], [880, 555, .197], [966, 557, .215], [1120, 487, .192], [1277, 385, .121]],
  [[790, 556, .16], [882, 561, .182], [1010, 592, .18], [1140, 522, .156], [1265, 405, .107]],
], { fold: [1], corner: [[2, 99]], rs: 6, cs: 6, flip: true });
const RED = net([
  [[1300, 346, .108], [1334, 341, .09], [1360, 343, .06], [1368, 345, 0]],
  [[1283, 376, .117], [1322, 366, .098], [1356, 362, .062], [1366, 363, 0]],
  [[1267, 405, .112], [1306, 390, .094], [1340, 380, .058], [1350, 379, 0]],
], { rs: 4, cs: 5, flip: true });
/** Dark tub under the tail. */
const TUB = net([
  [[1010, 591, .182], [1106, 544, .168], [1188, 487, .142], [1265, 406, .108], [1306, 391, .09], [1340, 381, .055]],
  [[1030, 588, .14], [1118, 548, .128], [1204, 500, .112], [1284, 432, .092], [1318, 398, .078], [1342, 384, .05]],
  [[1036, 586, 0], [1122, 546, 0], [1210, 500, 0], [1290, 430, 0], [1322, 398, 0], [1344, 384, 0]],
], { rs: 3, cs: 3, flip: true });
const SEAT = net([
  [[684, 508, 0], [698, 462, 0], [730, 426, 0], [784, 401, 0], [880, 395, 0], [965, 378, 0], [1040, 345, 0], [1120, 338, 0], [1200, 327, 0], [1252, 332, 0]],
  [[685, 508, .055], [700, 463, .062], [733, 428, .07], [787, 403, .08], [880, 396, .092], [965, 380, .096], [1042, 348, .09], [1122, 341, .085], [1200, 330, .074], [1250, 334, .05]],
  [[692, 510, .108], [712, 470, .118], [748, 442, .132], [800, 422, .144], [880, 415, .156], [968, 398, .154], [1048, 366, .138], [1126, 356, .126], [1200, 342, .106], [1246, 340, .074]],
  [[700, 516, .122], [730, 498, .136], [770, 486, .15], [820, 472, .162], [885, 450, .172], [968, 424, .17], [1052, 402, .15], [1124, 376, .134], [1198, 352, .111], [1240, 347, .078]],
  [[702, 525, .116], [745, 527, .138], [790, 520, .152], [835, 503, .165], [890, 476, .173], [968, 442, .172], [1056, 424, .155], [1122, 390, .136], [1194, 358, .112], [1236, 351, .08]],
], { middle: true, rs: 4, cs: 4, flip: true });
/** Dark deck beside and behind the seat. */
const DECK = net([
  [[1010, 424, .16], [1080, 400, .143], [1150, 370, .12], [1220, 344, .085], [1290, 336, .06], [1345, 330, .045], [1382, 323, .03]],
  [[1016, 428, .182], [1085, 404, .17], [1156, 374, .146], [1226, 350, .12], [1290, 338, .1], [1345, 330, .085], [1384, 323, .07]],
  [[1022, 440, .188], [1090, 424, .176], [1160, 395, .156], [1232, 367, .131], [1298, 348, .108], [1350, 341, .088], [1380, 330, .072]],
], { rs: 4, cs: 4, flip: true });
const DECKTOP = net([[[1205, 348, 0], [1290, 337, 0], [1345, 330, 0], [1388, 322, 0]], [[1205, 350, .09], [1290, 338, .062], [1345, 331, .047], [1384, 323, .032]]], { rs: 2, cs: 2, flip: true });

// --- front fender, drawn round the wheel
const wrap = (deg: number, r: number, x: number): V3 => { const a = (deg * Math.PI) / 180; return [x, R + Math.cos(a) * r, FZ + Math.sin(a) * r]; };
const FENDER = new Net([
  [wrap(-50, .273, 0), wrap(-34, .276, 0), wrap(-14, .279, 0), wrap(8, .28, 0), wrap(32, .28, 0)],
  [wrap(-49, .2715, .003), wrap(-34, .2735, .02), wrap(-14, .2765, .037), wrap(8, .278, .046), wrap(32, .278, .05)],
  [wrap(-48, .269, .006), wrap(-34, .265, .034), wrap(-14, .264, .058), wrap(8, .266, .071), wrap(32, .271, .083)],
  [wrap(-47, .2665, .008), wrap(-34, .2525, .045), S(222, 635, .062), S(286, 640, .082), S(366, 628, .094)],
], { fold: [1, 2], middle: true, flip: true, rs: 3, cs: 4 });
const STRUT = net([
  [[244, 638, .069], [274, 664, .087], [298, 694, .104], [312, 733, .113]],
  [[306, 622, .09], [316, 654, .106], [320, 692, .114], [320, 738, .117]],
  [[382, 590, .092], [378, 642, .105], [358, 694, .112], [334, 734, .114]],
], { fold: [1], rs: 3, cs: 4 });

// --- handlebar cover
const VISOR = net([
  [[436, 263, 0], [462, 234, 0], [486, 206, 0], [508, 181, 0]],
  [[437, 263, .026], [463, 234, .04], [487, 206, .046], [509, 181, .042]],
  [[444, 265, .04], [472, 238, .07], [496, 210, .086], [513, 184, .064]],
], { corner: [[2, 99]], middle: true, flip: true, rs: 3, cs: 4 });
const ACCENT = net([[[444, 265, .042], [472, 238, .072], [496, 210, .088], [513, 184, .066]], [[449, 270, .052], [488, 246, .098], [518, 216, .124], [528, 192, .102]]], { corner: [[2, 99]], flip: true, rs: 3, cs: 4 });
const SHROUD = net([
  [[449, 271, .051], [489, 248, .097], [519, 217, .123], [529, 193, .101]],
  [[470, 284, .05], [520, 268, .092], [550, 236, .116], [556, 204, .098]],
  [[500, 296, .045], [552, 282, .078], [574, 246, .1], [566, 216, .088]],
], { corner: [[2, 0]], flip: true, rs: 3, cs: 4 });
const BACK = net([
  [[566, 215, 0], [583, 250, 0], [588, 292, 0], [588, 332, 0]],
  [[566, 215, .045], [581, 250, .045], [585, 292, .036], [585, 332, .034]],
  [[566, 216, .088], [574, 246, .1], [552, 284, .078], [548, 330, .05]],
  [[540, 220, .09], [540, 250, .09], [510, 294, .05], [510, 330, .045]],
], { rs: 3, cs: 4, flip: true });

// --- wheel --------------------------------------------------------------------------------------------------------------------------
/** Slim rim with five arms that fork and lean; brake disc on the side given by `disc`. */
function rim(k: Kit, w: number, disc: 1 | -1, discR: number) {
  const h = w / 2, r = R, f = 0.184, fine = k.detail > 0.6, alloy = () => on(k, Z.accent, 0xffffff, 0.26, 0.6);
  const half: [number, number][] = [[f - .006, h * .6], [f + .004, h * .74], [f + .018, h * .93], [f + .034, h], [r - .032, h * .99], [r - .02, h * .9], [r - .011, h * .72], [r - .005, h * .5], [r - .0013, h * .25]], tyre = fine ? half : [half[0], half[2], half[4], half[6]], seg = fine ? 52 : 34;
  k.push(0, 0, 0, 0, 0, -Math.PI / 2);
  RUBBER(k).lathe([...tyre.map(([a, b]): [number, number] => [a, -b]), [r, 0], ...tyre.slice().reverse()], seg);
  if (fine) on(k, Z.plain, 0x2a2a2b, 0.8); if (fine) for (const s of [-1, 1]) k.lathe(s < 0 ? [[f + .022, -h * .965], [f + .025, -h * .985]] : [[f + .025, h * .985], [f + .022, h * .965]], 40);
  const L = h * .74; alloy().lathe(!fine ? [[f - .028, -L * .35], [f, -L], [f - .02, -L * .5], [f - .02, L * .5], [f, L], [f - .028, L * .35], [f - .028, -L * .35]] : [[f - .012, -L], [f, -L - .001], [f + .001, -L + .005], [f - .004, -L + .01], [f - .02, -L * .5], [f - .022, 0], [f - .02, L * .5], [f - .004, L - .01], [f + .001, L - .005], [f, L + .001], [f - .012, L], [f - .022, L - .012], [f - .028, L * .35], [f - .028, -L * .35], [f - .022, -L + .012], [f - .012, -L]], seg);
  alloy().lathe([[.001, -.05], [.036, -.05], [.04, -.03], [.046, -.014], [.046, .014], [.04, .03], [.036, .045], [.026, .052], [.001, .052]], fine ? 24 : 14);
  // disc on a dark carrier
  const y = disc * (h * .9 > .055 ? .056 : h * .9 + .008);
  STEEL(k, .3, 0xa8abb0).lathe([[discR * .62, y - .0025], [discR, y - .0025], [discR, y + .0025], [discR * .62, y + .0025], [discR * .62, y - .0025]], fine ? 48 : 30);
  BLACK(k, .45).lathe([[.022, y - .006], [discR * .5, y - .005], [discR * .5, y + .005], [.022, y + .006], [.022, y - .006]], 20);
  if (fine) for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, q = discR * [.7, .8, .9][i % 3]; DARK(k); k.lathe([[.0042, y - .0029], [.0042, y + .0029], [.0001, y + .0029]], 6, Math.sin(a) * q, 0, Math.cos(a) * q); k.lathe([[.0001, y - .0029], [.0042, y - .0029]], 6, Math.sin(a) * q, 0, Math.cos(a) * q); }
  k.pop();
  BLACK(k, .45); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + .3; k.cyl([y, Math.cos(a) * discR * .45, Math.sin(a) * discR * .45], [y, Math.cos(a + .25) * discR * .68, Math.sin(a + .25) * discR * .68], .009, .006, 6); }
  // arms: one root, then a straight branch and a leaning one
  const P = (rad: number, deg: number, x: number): V3 => { const a = (deg * Math.PI) / 180; return [x, Math.cos(a) * rad, Math.sin(a) * rad]; };
  const arm = (pts: V3[], wd: number[], th: number[]) => { const n = (pts.length - 1) * (fine ? 2 : 1), path = new Net([pts]); k.sheet(fine ? 8 : 5, n, (u, v): V3 => { const t = v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), g = t - i, c = path.at(0, t), d = unit(sub(path.at(0, Math.min(pts.length - 1, t + .05)), path.at(0, Math.max(0, t - .05)))), side = unit(cross([1, 0, 0], d)), an = u * Math.PI * 2 + Math.PI / 4; const p = add(c, side, pw(Math.cos(an), .55) * lerp(wd[i], wd[i + 1], g)); p[0] += pw(Math.sin(an), .55) * lerp(th[i], th[i + 1], g); return p; }); };
  alloy(); for (let i = 0; i < 5; i++) {
    const o = i * 72; for (const s of [1, -1]) {
      arm([P(.03, o, s * .02), P(.066, o + 5, s * .026), P(.09, o + 8, s * .022), P(.128, o + 1, s * .013), P(f - .02, o - 5, s * .008)], [.017, .014, .009, .0062, .0075], [.012, .011, .01, .009, .009]);
      arm([P(.066, o + 5, s * .026), P(.09, o + 11, s * .022), P(.125, o + 23, s * .013), P(f - .02, o + 33, s * .008)], [.012, .0085, .0058, .007], [.011, .01, .009, .009]);
      if (!fine) break;
    }
  }
  // tread: slanted cuts, alternating sides
  if (fine) { DARK(k); const n = 26; for (let i = 0; i < n; i++) for (const s of [1, -1]) { const a0 = ((i + (s > 0 ? 0 : .5)) / n) * Math.PI * 2, A: V3[] = [], N: V3[] = []; for (let j = 0; j <= 6; j++) { const t = j / 6, b = lerp(.06, .93, t), i0 = b * h, prof = [[0, r], [h * .25, r - .0013], [h * .5, r - .005], [h * .72, r - .011], [h * .9, r - .02], [h * .99, r - .032]]; let q = 0; while (q < 4 && prof[q + 1][0] < i0) q++; const g = (i0 - prof[q][0]) / (prof[q + 1][0] - prof[q][0]), rr = lerp(prof[q][1], prof[q + 1][1], g) + .0008, a = a0 + t * .3 - .1 * t * t * (i % 2 ? 1 : -.4); A.push([s * i0, Math.cos(a) * rr, Math.sin(a) * rr]); const tilt = b * b * .9; N.push(unit([s * tilt, Math.cos(a), Math.sin(a)])); } ribbon(k, A, N, t => .0055 * Math.sin(Math.PI * (t * .8 + .15)) + .001); } }
}

// --- lettering ----------------------------------------------------------------------------------------------------------------------
/** Regions of the side photograph that hold graphics, and their places in the lettering picture: left-hand side, right-hand side. */
type Box = [number, number, number, number];
const ART: { nets: Net[]; px: Box; l: Box; r: Box }[] = [
  { nets: [CHEEK, FAIR], px: [228, 376, 546, 576], l: [.67, .002, .998, .208], r: [.67, .212, .998, .418] },
  { nets: [TAIL], px: [784, 342, 1302, 596], l: [.002, .002, .662, .326], r: [.002, .33, .662, .654] },
];
const TAG = { honda: [.67, .43, .99, .49], dash: [.67, .5, .99, .65], esp: [.4, .67, .66, .75], abs: [.4, .77, .6, .84] } satisfies Record<string, Box>;
/** The side graphics follow the panels exactly: same mesh a hair further out, pictured from the side. */
function wrapArt(k: Kit) {
  const [X, Y, ZZ] = [M, 975, 740]; for (const a of ART) for (const s of ['l', 'r'] as const) for (const n of a.nets) {
    const from = k.n; draw(k, n, { off: .0011, side: s }); const uv = k['uvs'], c = a[s];
    for (let i = from; i < k.n; i++) { const u = (uv[i * 2] / X + ZZ - a.px[0]) / (a.px[2] - a.px[0]), v = (Y - uv[i * 2 + 1] / X - a.px[1]) / (a.px[3] - a.px[1]); uv[i * 2] = lerp(c[0], c[2], s === 'l' ? u : 1 - u); uv[i * 2 + 1] = lerp(c[1], c[3], v); }
  }
}
/** A badge on any surface: f gives the spot for 0..1 across (reading direction) and down. */
const badge = (k: Kit, c: Box, f: (u: number, v: number) => V3, nu = 6, nv = 2) => k.sheet(nu, nv, (u, v) => f(u, v), { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
/** Strokes of the letters we need, in a unit square, y down. */
const GLYPH: Record<string, number[][][]> = {
  V: [[[0, 0], [.36, 1], [1, 0]]], A: [[[0, 1], [.58, 0], [1, 1]], [[.3, .68], [.86, .68]]], R: [[[0, 1], [0, 0], [.84, 0], [1, .15], [1, .4], [.84, .55], [.1, .55]], [[.5, .55], [1, 1]]], I: [[[.5, 0], [.5, 1]]],
  O: [[[.16, 0], [.84, 0], [1, .18], [1, .82], [.84, 1], [.16, 1], [0, .82], [0, .18], [.16, 0], [.5, 0]]], 1: [[[.1, .16], [.5, 0], [.5, 1]]], 6: [[[.95, 0], [.18, 0], [0, .18], [0, .82], [.16, 1], [.84, 1], [1, .84], [1, .6], [.84, .44], [0, .44]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]], N: [[[0, 1], [0, 0], [1, 1], [1, 0]]], D: [[[0, 0], [.7, 0], [1, .25], [1, .75], [.7, 1], [0, 1], [0, 0]]],
};
GLYPH[0] = GLYPH.O;
/** Lettering drawn with a pen, so it looks the same whatever fonts the phone has. */
function word(g: CanvasRenderingContext2D, t: string, x: number, y: number, h: number, w: number, pen: number, slant = 0, serif = 0) {
  g.save(); g.transform(1, 0, -slant, 1, x + slant * h, y); g.lineWidth = pen; g.lineJoin = 'miter'; g.miterLimit = 3; g.lineCap = 'butt'; let q = 0;
  for (const ch of t) {
    const n = ch === 'I' || ch === '1' ? .34 : 1, b = w * n, i0 = pen / 2; if (ch === ' ') { q += w * .6; continue; }
    g.beginPath(); for (const s of GLYPH[ch]) s.forEach(([a, c], i) => { const X = q + i0 + a * (b - pen), Y = i0 * (c === 0 ? 1 : c === 1 ? 1 : 0) + c * (h - pen) + (c > 0 && c < 1 ? i0 : 0); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke();
    if (serif) { g.save(); g.lineWidth = pen * .5; g.beginPath(); const at = ch === 'H' || ch === 'N' ? [[0, 0], [1, 0], [0, 1], [1, 1]] : ch === 'A' ? [[0, 1], [1, 1]] : ch === 'D' ? [[0, 0], [0, 1]] : []; for (const [a, c] of at) { const X = q + i0 + a * (b - pen), Y = c ? h - pen * .25 : pen * .25; g.moveTo(X - serif, Y); g.lineTo(X + serif, Y); } g.stroke(); g.restore(); }
    q += b + w * .2;
  }
  g.restore();
}
const poly = (g: CanvasRenderingContext2D, p: number[][], c: string) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
/** The wing and the name under it as thin plates, x to the right and y up, `w` wide, in one plain red so that low sun does not bleach them. */
function wing(k: Kit, w: number) {
  const o: [number, number][] = [[100, 0]], q = w / 100, n = low(k) ? 3 : 7, X = (x: number) => (x - 50) * q, Y = (y: number) => (48 - y) * q; let [a, b] = o[0];
  for (const c of [[70, 5, 34, 16, 9, 31], [1, 36, 1, 43, 9, 45], [23, 48], [28, 54, 27, 61, 20, 68], [53, 68], [53, 60, 58, 55, 67, 52], [58, 49], [69, 48, 77, 44, 82, 38], [71, 36], [81, 34, 88, 29, 92, 22], [82, 22], [91, 16, 98, 8, 100, 0]]) {
    const [x1, y1, x2, y2, x, y] = c; if (c.length < 3) o.push([a = x1, b = y1]); else { for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t; o.push([m ** 3 * a + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t ** 3 * x, m ** 3 * b + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t ** 3 * y]); } a = x; b = y; }
  }
  o.pop(); on(k, Z.plain, 0x860710, 1); k.poly(o.map(([x, y]): [number, number] => [X(x), Y(y)]), .0016, { b: .0004, back: false });
  [...'HONDA'].forEach((ch, i) => { for (const s of GLYPH[ch]) for (let j = 1; j < s.length; j++) {
    const P = s.slice(j - 1, j + 1).map(([u, v]) => [X(15 + i * 15 + u * 10.4), Y(77 + v * 9)]), d = [P[1][0] - P[0][0], P[1][1] - P[0][1]], l = Math.hypot(d[0], d[1]), e = 1.4 * q, dx = (d[0] / l) * e, dy = (d[1] / l) * e, V = (p: number[], f: number, g: number) => k.v(p[0] + dx * f - dy * g, p[1] + dy * f + dx * g, .0006, 0, 0, 1, 0, 0);
    k.quad(V(P[0], -1, -1), V(P[1], 1, -1), V(P[1], 1, 1), V(P[0], -1, 1));
  } });
}
/** The whole lettering picture. */
function letters(g: CanvasRenderingContext2D, size: number, pale = false) {
  // on pale paint: graphite lettering with a red accent, and no outline round the words
  g.clearRect(0, 0, size, size); const white = pale ? '#1d1f23' : '#eef1f4', dark = pale ? '#a30c15' : '#101216', edge = pale ? 'transparent' : dark, grey = pale ? '#6b6f75' : '#8d939b';
  const side = (a: (typeof ART)[0], right: boolean, art: () => void, text: (turn: (x: number, y: number, deg: number, len: number, f: () => void) => void) => void) => {
    const c = right ? a.r : a.l, k = ((c[2] - c[0]) * size) / (a.px[2] - a.px[0]), ky = ((c[3] - c[1]) * size) / (a.px[3] - a.px[1]);
    g.save(); g.beginPath(); g.rect(c[0] * size, c[1] * size, (c[2] - c[0]) * size, (c[3] - c[1]) * size); g.clip(); g.translate((right ? c[2] : c[0]) * size, c[1] * size); g.scale(right ? -k : k, ky); g.translate(-a.px[0], -a.px[1]); art();
    // on the right the drawing is mirrored but words still read from left to right: start at the far end
    text((x, y, deg, len, f) => { const t = (deg * Math.PI) / 180; g.save(); g.translate(x, y); g.rotate(-t); if (right) { g.translate(len, 0); g.scale(-1, 1); } f(); g.restore(); }); g.restore();
  };
  for (const right of [false, true]) {
    const lean = .25;
    side(ART[0], right, () => {
      poly(g, [[262, 502], [322, 470], [350, 468], [496, 397], [500, 400], [352, 473], [308, 502]], white); poly(g, [[312, 502], [356, 476], [502, 404], [504, 409], [360, 482], [326, 503]], dark);
      poly(g, [[318, 512], [410, 511], [474, 474], [476, 469], [408, 504], [336, 504]], white);
    }, turn => {
      turn(364, 444, 24, 70, () => { g.strokeStyle = edge; word(g, 'HONDA', -.7, -.7, 10.9, 11.9, 3.8, 0, 1.6); g.strokeStyle = white; word(g, 'HONDA', 0, 0, 9.5, 11.6, 2.4, 0, 1.4); });
      turn(376, 480, 26, 98, () => { g.lineJoin = 'miter'; g.strokeStyle = edge; word(g, '160', -1, -1, 27, 36, 9.6, lean); g.strokeStyle = white; word(g, '160', 0, 0, 25, 35, 7.2, lean); });
    });
    side(ART[1], right, () => {
      poly(g, [[812, 531], [896, 484], [962, 452], [1052, 450], [1262, 366], [1264, 370], [1056, 458], [1040, 471], [958, 473], [902, 492]], white);
      poly(g, [[904, 497], [960, 478], [1036, 476], [1004, 497]], dark); poly(g, [[872, 507], [900, 501], [986, 501], [976, 512], [880, 512]], grey);
      poly(g, [[1006, 534], [1046, 532], [1232, 437], [1240, 426], [1040, 524], [1014, 526]], white);
    }, turn => {
      turn(...(right ? [1058, 467] : [990, 499]) as [number, number], 25.5, 156, () => { g.strokeStyle = edge; word(g, 'VARIO', -1, -1, 27, 31, 8.4, lean); g.strokeStyle = white; word(g, 'VARIO', 0, 0, 25, 30.4, 6, lean); });
      turn(...(right ? [990, 505] : [1164, 422]) as [number, number], 25.5, 56, () => { g.strokeStyle = edge; word(g, '160', -1, 0, 18, 21, 6, lean); g.strokeStyle = white; word(g, '160', 0, 1, 16, 20.4, 3.8, lean); });
    });
  }
  const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  cell(TAG.honda, 100, () => { g.strokeStyle = '#d5d9de'; word(g, 'HONDA', 3, 2, 14, 16.4, 3.6, 0, 2); });
  cell(TAG.esp, 100, () => { g.fillStyle = '#5f9be8'; g.font = 'italic 900 27px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('eSP+', 8, 16); });
  cell(TAG.abs, 100, () => { g.fillStyle = pale ? '#1d1f23' : '#c9ced4'; g.font = 'italic 900 27px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('ABS', 12, 18); });
  cell(TAG.dash, 100, h => {
    g.fillStyle = '#0a1118'; g.fillRect(0, 0, 100, h); g.fillStyle = '#132430'; g.fillRect(5, 4, 90, h - 8); g.strokeStyle = '#d9f1ff'; word(g, '0', 43, 10, 22, 14, 3.4, .08); g.fillStyle = '#bfe6f8'; g.font = '700 6px Arial, sans-serif'; g.fillText('km/h', 62, 31); g.fillText('07:30', 9, 13); g.fillText('ECO', 78, 13); g.fillStyle = '#5fd07a'; for (let i = 0; i < 6; i++) g.fillRect(9 + i * 4.4, 32 - i * .8, 3.2, 4 + i * .8); g.fillStyle = '#d9f1ff'; for (let i = 0; i < 5; i++) g.fillRect(70 + i * 4.6, 34, 3.4, 4);
  });
}
export function vario(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), body = K(3), glass = K(4), bar0 = K(5), k = body, fine = detail > 0.6;
  const shade = (y: number) => lerp(.42, 1, Math.min(1, Math.max(0, (y - .08) / .42)));
  k.aoFn = (_, y) => shade(y);

  // --- front
  const blue = (r: number, c: number) => (r === 2 && c === 0) || (r === 3 && c < 3);
  PAINT(k); panel(k, MASK, 'br'); panel(k, FLANK, 'r'); panel(k, CHEEK, 't', .02); pair(k, () => k.tube(Array.from({ length: 13 }, (_, i) => { const p = CHEEK.at(2, i / 6); return [p[0] - .0027, p[1], p[2] + .0012]; }), .0033, 6, true)); panel(k, FAIR, 'tr', .024); lip(k, FAIR, 'b', .024, .0012); panel(k, BLADE, 'tr', .012);
  draw(k, INNER, { cell: blue }); MATT(k); draw(k, INNER, { cell: (r, c) => !blue(r, c) }); compartment(k);
  lip(k, CHEEK, 'r', .01);
  SATIN(k); panel(k, SCREEN, 'tbfr', .03);
  // ledge between the fairing and the narrower flank
  PAINT(k); pair(k, () => k.sheet(12, 1, (u, v) => { const p = FAIR.at(0, u * 3), q = FLANK.at(2, u * 3); return [lerp(p[0], q[0] - .004, v), lerp(p[1], p[1] - .006, v), lerp(p[2], q[2], v)]; }));
  DARK(k); draw(k, LINER);
  BLACK(k, .4).cyl([.03, .598, -.585], [.03, .598, -.615], .026, .03, 16); STEEL(k, .3).cyl([.03, .598, -.615], [.03, .598, -.618], .018, .017, 14);
  PAINT(k); pair(k, () => k.sheet(6, 1, (u, v) => { const p = CHEEK.at(u * 2, 0); return [p[0] - .034 * v, p[1] - .003 * v, p[2] + .006 * v]; }));
  DARK(k); line(k, INNER, [[.9, .1], [1.05, 1], [1.1, 2], [1.25, 3], [1.3, 3.9]], .003, .001); line(k, INNER, [[3, 3.02], [2, 3.05], [1.18, 2.6]], .003, .001);
  // closed top under the handlebar, underside behind the chin, wheel house
  DARK(k); pair(k, () => { k.sheet(9, 3, (u, v) => { const a = MASK.at(u * 3, 4), b = INNER.at(u * 4, 0); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v) - .02 * Math.sin(v * Math.PI) - .004, lerp(a[2], b[2], v)]; }); });
  DARK(k).sheet(12, 8, (u, v) => { const s = u * 2 - 1, a = v < .45 ? mix3(LAMP.at(3, 3), S(334, 571, .188), v / .45) : mix3(S(334, 571, .188), S(440, 526, .22), (v - .45) / .55), c = mix3([0, .622, -.722], [0, .62, -.4], v); return mix3(c, [a[0] * Math.sign(s), a[1] + .004, a[2]], Math.pow(Math.abs(s), 1.3)); });
  const lane = net([[[340, 572, .186], [366, 606, .189], [402, 648, .191], [434, 700, .195], [457, 772, .182], [469, 853, .13]]]), core = net([[[430, 560, 0], [452, 600, 0], [472, 650, 0], [486, 700, 0], [496, 772, 0], [500, 853, 0]]]);
  DARK(k).sheet(16, 12, (u, v) => { const s = u * 2 - 1, e = lane.at(0, v * 5), c = core.at(0, v * 5), t = Math.abs(s), g = Math.pow(Math.max(0, (t - .45) / .55), 1.6); return [e[0] * s, lerp(c[1], e[1], g), lerp(c[2], e[2], g)]; });
  MATT(k); panel(k, COWL, 'tf', .02); panel(k, LEG); SILVER(k); panel(k, TRIM, 'tr', .01); 

  // --- lamps
  lamps(k, fine);

  // --- floor, skirts, belly
  MATT(k); panel(k, SKIRT, 'r', .02); 
  const deckEdge = (v: number): V3 => (v < .45 ? mix3(S(592, 750, .206), S(700, 731, .208), v / .45) : v < .8 ? mix3(S(700, 731, .208), S(790, 716, .205), (v - .45) / .35) : mix3(S(790, 716, .205), S(848, 705, .2), (v - .8) / .2));
  k.sheet(12, 10, (u, v) => { const s = u * 2 - 1, e = deckEdge(v), t = Math.abs(s); return [e[0] * s, e[1] - .006 * (1 - Math.pow(t, 6)), e[2]]; });
  on(k, Z.plain, 0x141517, .8); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -.186 + i * .0165; k.box(.105, .005, .0075, s * .115, lerp(.306, .331, i / 8), z, { b: .0018 }); }
  DARK(k).sheet(8, 6, (u, v) => { const p = SKIRT.at(3, 1 + v * 5), w = v < .1 ? S(480, 858, .13) : v < .25 ? S(655, 858, .135) : p; return [w[0] * (u * 2 - 1), w[1] + .002, w[2]]; });

  // --- box under the seat, silver panel, tail, seat
  MATT(k); draw(k, BODY); DARK(k).sheet(6, 4, (u, v) => { const p = BODY.at(v * 3, 7); return [p[0] * (u * 2 - 1), p[1], p[2] - .004]; });
  SILVER(k); panel(k, PLATE, 'tbfr', .012);
  { const c = [[822, 662], [838, 664], [816, 702], [802, 699]].map(([x, y]) => rc(PLATE, x, y)!) as [number, number][]; DARK(k); lay(k, PLATE, c, .0008, [2, 6]); MATT(k); line(k, PLATE, [c[0], c[3]], .004, .0015); }
  PAINT(k); panel(k, TAIL, 'tbr', .02); SATIN(k); panel(k, RED, 't', .01);
  on(k, Z.plain, 0x6a070d, .1); lay(k, RED, [[.26, .22], [.2, 2.98], [1.66, 2.98], [1.62, .16]], .002, [14, 5]); on(k, Z.tail, 0x8c0a10, .15); line(k, RED, [[.62, .4], [.7, 1.1], [.8, 1.8], [.85, 2.3]], .007, .0035); line(k, RED, [[1.25, .4], [1.28, 1.1], [1.25, 1.7]], .004, .0035);
  MATT(k); draw(k, TUB); panel(k, DECK, 't', .012); draw(k, DECKTOP); DARK(k); bar(k, [[700, 545, 0, .09, .03], [800, 530, 0, .13, .035], [960, 490, 0, .165, .045], [1100, 455, 0, .145, .04], [1230, 395, 0, .1, .03], [1330, 360, 0, .05, .012]], 12, .5);
  on(k, Z.plain, 0x1c1d20, .72); draw(k, SEAT); lip(k, SEAT, 'b', .02, .004); on(k, Z.plain, 0x0c0c0d, .8); line(k, SEAT, [[3.3, .4], [3.3, 3], [3.3, 5], [3.3, 7], [3.3, 8.6]], .003, .0006);

  rear(k, fine);
  const st = bar0, at = new THREE.Vector3(...HEAD), inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(at).invert();
  st.aoFn = (_, y) => shade(y + .9); st.pushM(inv); steering(st, fine); st.pop();
  // --- lettering
  const D = K(8), E = K(9), badges = (q: Kit) => q.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); badges(D); badges(E); wrapArt(D);
  { const [a, b] = PLATE_Z, y = unit(sub(a, b)), c = add(mix3(a, b, .5), PN, .0168); k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...y), new THREE.Vector3(...PN)).setPosition(...c)); wing(k, .125); k.pop(); }
  badge(D, TAG.esp, (u, v) => S(1128 + u * 78, 650 + v * 24 - u * 2, -.2572), 1, 1);
  E.pushM(inv); badge(E, TAG.honda, (u, v) => { const x = (.5 - u) * 2, p = VISOR.at(Math.abs(x) * .92, 2.46 - v * .5), n = VISOR.normal(Math.abs(x) * .92, 2.46 - v * .5); return [(p[0] + n[0] * .0016) * Math.sign(x), p[1] + n[1] * .0016, p[2] + n[2] * .0016]; }, 6, 2);
  badge(E, TAG.dash, (u, v) => { const p = dial(lerp(.13, .87, u), lerp(.11, .85, v)); return [p[0], p[1] + .0035, p[2]]; }, 6, 3);
  for (const q of [1, -1]) badge(E, TAG.abs, (u, v) => { const t = q > 0 ? 1 - u : u, x = 328 + t * 34, y = 628 + v * 11 - t * 6, c = rc(STRUT, x, y) ?? [1.5, .5], p = STRUT.at(...c), n = STRUT.normal(...c); return [(p[0] + n[0] * .0016) * q, p[1] + n[1] * .0016, p[2] + n[2] * .0016]; }, 3, 1); E.pop();
  const w = [K(6), K(7)]; rim(w[0], .1, -1, .11); rim(w[1], .124, 1, .1);
  return { body, glass, steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, draw: letters }, { kit: E, steer: true, draw: letters }] };
}

/** Rider's side of the shield: pocket on the left, key on the right, bag hook. */
function compartment(k: Kit) {
  DARK(k); lay(k, INNER, [[1.5, .5], [1.6, 1.5], [2.7, 1.42], [2.7, .62]], .0015, [5, 6], 'l'); MATT(k); line(k, INNER, [[1.5, .5], [1.6, 1.5], [2.7, 1.42], [2.7, .62], [1.5, .5]], .008, .003, 'l');
  const p = INNER.at(1.5, .75), n = INNER.normal(1.5, .75); BLACK(k, .3).cyl(p, add(p, n, .012), .023, .02, 18); STEEL(k, .3); k.cyl(add(p, n, .012), add(p, n, .014), .011, .011, 14); DARK(k); k.box(.003, .012, .003, ...add(p, n, .0145), { b: 0 });
  const h = INNER.at(0, 1.75); SATIN(k); k.box(.05, .035, .012, 0, h[1], h[2] + .003, { b: .004 }); k.tube(curve([[0, h[1] + .008, h[2] + .006], [0, h[1], h[2] + .02], [0, h[1] - .012, h[2] + .02], [0, h[1] - .016, h[2] + .012]], k), .0045, 8, true);
}
function lamps(k: Kit, fine: boolean) {
  GLOSS(k); panel(k, LAMP, 'b', .02);
  const lens = () => on(k, Z.plain, 0x2b3037, .08, .3), chrome = () => STEEL(k, .16, 0x9aa1a9), lit = () => on(k, Z.head, 0xf4f8ff, .2);
  // light line under the mask, then three reflectors sunk in the dark housing
  lit(); line(k, LAMP, [[.52, .5], [.42, 1.3], [.36, 2], [.3, 2.8]], .0065, .003);
  lens(); lay(k, LAMP, [[1.2, .62], [1.0, 2.66], [2.1, 2.76], [2.62, .95]], .002, [10, 4]);
  chrome(); lay(k, LAMP, [[1.5, .92], [1.3, 2.42], [1.84, 2.5], [2.2, 1.06]], .005, [10, 3], 'both', -.0025);
  GLOSS(k); for (const c of [1.3, 1.68, 2.04]) line(k, LAMP, [[1.4, c - .02], [2.12, c + .08]], .007, .0062); line(k, LAMP, [[1.86, .98], [1.56, 2.46]], .0045, .0062);
  lit(); line(k, LAMP, [[2.3, 1.1], [2.16, 1.7], [1.94, 2.5]], .0035, .0045);
  // slivers in the mask
  GLOSS(k); lay(k, MASK, [[1.98, 1.42], [2.14, 3.3], [2.84, 3.42], [2.52, 1.9]], .0012, [12, 5]);
  lens(); lay(k, MASK, [[2.3, 1.95], [2.38, 3.16], [2.68, 3.24], [2.5, 2.1]], .0025, [8, 3]);
  lit(); line(k, MASK, [[2.12, 1.66], [2.2, 2.4], [2.28, 3.16]], .006, .0032);
  if (fine) { chrome(); line(k, MASK, [[2.44, 2.1], [2.5, 2.6], [2.55, 3.1]], .0045, .004); }
}

/** Instrument panel, sloping toward the rider. */
const dial = (u: number, v: number, o = 0): V3 => { const p = S(lerp(511, 566, v), lerp(181, 215, v) - 1.5 * Math.sin(v * Math.PI), (u * 2 - 1) * lerp(.066, .09, v)); return [p[0], p[1] + o, p[2]]; };
function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, R, FZ], UPA, t);
  pair(k, () => {
    BLACK(k, .38).cyl(leg(.077, -.035), leg(.077, .2), .02, .0185, 16); k.cyl(leg(.077, .2), leg(.077, .212), .021, .0195, 16); STEEL(k, .3, 0x4a4d52).cyl(leg(.077, .21), leg(.077, .4), .0135, .0135, 12);
    PAINT(k); panel(k, FENDER_R, 'fb', .008); panel(k, STRUT_R, 'fbr', .008); DARK(k); draw(k, FENDER_R, { off: -.007 }); draw(k, STRUT_R, { off: -.007 });
    STEEL(k, .3); bolt(k, S(318, 716, .118), [1, 0, 0], .007); STEEL(k, .3); k.cyl([.1, R, FZ], [.118, R, FZ], .011, .01, 6);
  });
  BLACK(k, .5); k.cyl([-.112, R, FZ], [.112, R, FZ], .009, .009, 8); k.tube([leg(-.082, .4), leg(.082, .4)], .021, 12, true);
  k.cyl(add(HEAD, UPA, -.33), add(HEAD, UPA, .1), .03, .022, 14);
  DARK(k).sheet(6, 10, (u, v) => wrap(lerp(26, 74, v), .284, (u * 2 - 1) * .066)); 
  // caliper and hose on the left
  BLACK(k, .4); bar(k, [[322, 742, -.074, .024, .022], [346, 772, -.074, .026, .026], [352, 806, -.074, .022, .02]], 12, .45); STEEL(k, .3); bolt(k, S(340, 760, -.1), [-1, 0, 0], .006); bolt(k, S(350, 794, -.096), [-1, 0, 0], .006);
  BLACK(k, .6).tube(curve([S(350, 750, -.09), S(382, 742, -.1), S(388, 700, -.1), S(372, 655, -.09), S(410, 600, -.05)], k), .0045, 6);

  // --- cover
  SATIN(k); panel(k, VISOR, 'fr', .012); PAINT(k); panel(k, ACCENT, 'bfr', .01); MATT(k); panel(k, SHROUD, 'f', .01); draw(k, BACK);
  MATT(k).sheet(10, 6, (u, v) => dial(u, v)); k.sheet(20, 4, (u, v) => { const a = u * Math.PI * 2, r = .92 + .08 * v; return dial(.5 + pw(Math.cos(a), .4) * .5 * (.8 + .2 * v), .5 + pw(Math.sin(a), .4) * .5 * r, .006 * Math.sin(v * Math.PI)); });
  GLOSS(k).sheet(10, 6, (u, v) => dial(lerp(.12, .88, u), lerp(.1, .86, v), .0025));
  pair(k, () => {
    // bar, grip, switches, lever, reservoir
    const G: V3[] = [[.07, 1.044, -.272], [.13, 1.046, -.268], [.19, 1.038, -.252], [.322, 1.014, -.204]], dir = unit(sub(G[3], G[2])); BLACK(k, .4).tube(G, .0115, 10);
    RUBBER(k).cyl(G[2], G[3], .0165, .0165, 16); for (let i = 0; i < (fine ? 9 : 3); i++) { const p = add(G[2], dir, .012 + i * .0135); k.cyl(p, add(p, dir, .005), .0182, .0182, 14, false); } BLACK(k, .35).cyl(add(G[3], dir, -.004), add(G[3], dir, .014), .019, .016, 16);
    k.push(.158, 1.042, -.26, -.28); BLACK(k, .45).box(.052, .046, .046, 0, 0, 0, { b: .012 }); on(k, Z.plain, 0x3a3d42, .5).box(.014, .012, .008, -.008, .008, .024, { b: .003 }); on(k, Z.plain, 0x2c2e32, .5).box(.012, .01, .008, .01, -.008, .024, { b: .003 }); k.pop();
    BLACK(k, .3).box(.05, .032, .044, .128, 1.075, -.292, { b: .007, r: [.35, -.2, 0] }); on(k, Z.plain, 0x26282c, .4).box(.044, .006, .038, .129, 1.0925, -.298, { b: .002, r: [.35, -.2, 0] });
    BLACK(k, .35); const L = new Net([[[.135, 1.046, -.3], [.165, 1.03, -.315], [.24, 1.008, -.298], [.326, .985, -.252]]]); k.tube(curve(L.P[0], k), t => lerp(.0085, .005, t), 8); k.cyl(add(L.at(0, 3), [-.004, .001, -.002]), add(L.at(0, 3), [.004, -.001, .002]), .0085, .0085, 8);
    // mirror: ball joint, bent stalk, tapering head
    BLACK(k, .45).cyl([.143, 1.055, -.288], [.1445, 1.1, -.284], .0095, .0085, 10); k.tube(curve([[.143, 1.06, -.288], [.146, 1.12, -.282], [.158, 1.146, -.278], [.205, 1.177, -.268], [.24, 1.197, -.257], [.272, 1.212, -.248]], k), .0055, 8);
    const rimP: [number, number][] = [[.226, 1.176], [.268, 1.179], [.312, 1.192], [.338, 1.202], [.353, 1.238], [.357, 1.268], [.345, 1.276], [.29, 1.269], [.246, 1.255], [.232, 1.222]], mc: [number, number] = [.292, 1.226];
    const loop = new Net([[...rimP, rimP[0]].map(([x, y]): V3 => [x, y, 0])]), zAt = (x: number, y: number) => -.236 + (x - mc[0]) * -.12 + (y - mc[1]) * -.18, on2 = (u: number, s: number, d: number): V3 => { const p = loop.at(0, u * 10), x = lerp(mc[0], p[0], s), y = lerp(mc[1], p[1], s); return [x, y, zAt(x, y) + d]; };
    const prof: [number, number][] = [[.93, 0], [1, -.003], [.98, -.014], [.86, -.028], [.6, -.037], [.3, -.041], [.001, -.042]];
    SATIN(k).sheet(20, 6, (u, v) => { const x = v * 6, i = Math.min(5, Math.floor(x)), f = x - i; return on2(1 - u, lerp(prof[i][0], prof[i + 1][0], f), lerp(prof[i][1], prof[i + 1][1], f)); });
    STEEL(k, .04, 0xaebac2).sheet(20, 2, (u, v) => on2(u, lerp(.94, .001, v), -.001));
    // cables
    BLACK(k, .6).tube(curve([[.15, 1.03, -.285], [.12, .985, -.32], [.07, .955, -.34], [.03, .93, -.3]], k), .004, 6);
  });
}
const FENDER_R = new Net(FENDER.P, { ...FENDER.o, side: 'r' }), STRUT_R = new Net(STRUT.P, { ...STRUT.o, side: 'r' });

/** Point given on the right-hand photograph. */
const T = (px: number, py: number): [number, number] => [740 - ((px - 688) * 0.00161) / M, 975 - ((854 - py) * 0.00161) / M];

const PLATE_Z = [S(1398, 520), S(1452, 606)], PN = unit([0, PLATE_Z[1][2] - PLATE_Z[0][2], -(PLATE_Z[1][1] - PLATE_Z[0][1])]);
function rear(k: Kit, fine: boolean) {
  // --- grab rail: two arms rising to a slotted plate
  SATIN(k); pair(k, () => {
    bar(k, [[1072, 424, .166, .012, .011], [1112, 392, .16, .013, .011], [1160, 368, .148, .013, .01], [1230, 342, .13, .013, .009], [1300, 314, .112, .013, .008], [1348, 300, .1, .013, .007]], 12, .5, 2);
    bar(k, [[1236, 372, .126, .008, .009], [1286, 330, .112, .009, .009], [1306, 316, .108, .009, .006]], 8, .5);
  });
  { const c = S(1332, 304), e = S(1352, 299); k.sheet(16, 10, (u, v) => { const a = v * Math.PI * 2, m = mix3(c, e, .5), s = u * 2 - 1, q = 1 - .06 * s * s; return [s * .11, m[1] + pw(Math.sin(a), .5) * .006 - pw(Math.cos(a), .5) * -.004, m[2] + pw(Math.cos(a), .5) * .022 * q - .012 * s * s]; }); }

  // --- plate hanger, indicators
  MATT(k); bar(k, [[1225, 462, 0, .06, .016], [1290, 448, 0, .045, .013], [1345, 446, 0, .05, .014], [1392, 446, 0, .058, .012], [1418, 452, 0, .05, .006]], 14, .5, 2);
  bar(k, [[1336, 452, 0, .04, .016], [1366, 500, 0, .046, .02], [1392, 548, 0, .05, .014], [1440, 612, 0, .06, .006], [1500, 686, 0, .056, .003]], 14, .4, 2);
  on(k, Z.plain, 0x7c0a10, .15); bar(k, [[1392, 462, 0, .036, .008], [1414, 474, 0, .036, .008]], 10, .4);
  pair(k, () => { BLACK(k, .5).cyl(S(1376, 450, .05), S(1378, 452, .105), .008, .008, 8); on(k, Z.turn, 0xf2f0ea, .15); { const c = S(1378, 452); k.sheet(14, 8, (u, v) => { const a = u * Math.PI * 2, q = Math.pow(Math.sin(Math.min(1, v * 1.02) * Math.PI), .5); return [.1 + v * .07, c[1] + Math.sin(a) * .015 * q, c[2] + Math.cos(a) * .024 * q * (1 - v * .3)]; }); } on(k, Z.turn, 0xe07a10, .25); k.cyl(S(1388, 546, .058), S(1388, 546, .072), .021, .019, 18); BLACK(k, .5).cyl(S(1388, 546, .04), S(1388, 546, .064), .025, .025, 18); });
  { const [a, b] = PLATE_Z, n = PN; on(k, Z.plain, 0x3c4046, .75).sheet(4, 3, (u, v) => add([lerp(-.1, .1, u), lerp(a[1], b[1], v), lerp(a[2], b[2], v)], n, .012), { two: true, thick: .003 }); }

  // --- rear wheel cover, shock, swing arm
  MATT(k); const hug = (d: number, r: number, x: number): V3 => { const a = (d * Math.PI) / 180; return [x, R + Math.cos(a) * r, RZ + Math.sin(a) * r]; };
  k.sheet(10, 16, (u, v) => { const s = u * 2 - 1; return hug(lerp(-66, 34, v), .288 - .016 * Math.pow(Math.abs(s), 3), s * .074); }, { two: true, thick: .004 });
  STEEL(k, .3).cyl(S(1184, 498, -.118), S(1214, 625, -.122), .009, .009, 10); BLACK(k, .45).cyl(S(1204, 580, -.12), S(1216, 634, -.122), .02, .02, 14); k.cyl(S(1183, 492, -.118), S(1187, 512, -.118), .024, .024, 14);
  { const a = S(1187, 512, -.118), b = S(1205, 588, -.12), n = fine ? 72 : 28; on(k, Z.plain, 0x101113, .35).tube(new Array(n + 1).fill(0).map((_, i): V3 => { const t = i / n, p = mix3(a, b, t), q = t * Math.PI * 2 * 7; return [p[0] + Math.cos(q) * .024, p[1], p[2] + Math.sin(q) * .024]; }), .005, 6); }
  bar(BLACK(k, .5), [[...T(440, 700), .108, .013, .022], [...T(360, 695), .11, .012, .018], [...T(292, 690), .11, .012, .02]], 10, .5); STEEL(k, .3).cyl([.12, R, RZ], [.135, R, RZ], .014, .012, 6); BLACK(k, .45); bar(k, [[...T(300, 742), .066, .022, .02], [...T(326, 752), .066, .022, .02]], 10, .45);

  // --- air box: rounded body, sharp shoulder, louvres
  SATIN(k); pod(k, [[998, 660], [1026, 622], [1090, 610], [1236, 626], [1272, 652], [1264, 694], [1230, 744], [1180, 740], [1090, 714], [1010, 702]], -.1, -.238, .026);
  MATT(k); pod(k, [[1096, 632], [1232, 640], [1258, 658], [1250, 692], [1218, 728], [1130, 700]], -.21, -.256, .016); pod(k, [[1040, 598], [1130, 584], [1228, 592], [1268, 640], [1000, 640]], -.075, -.18, .016);
  DARK(k); for (let i = 0; i < 4; i++) k.beam(S(1030 + i * 14, 690, -.2385), S(1044 + i * 14, 650, -.2385), .007, .003); STEEL(k, .3); for (const [x, y] of [[1010, 712], [1072, 718], [1152, 738]] as const) bolt(k, S(x, y, -.17), [-1, 0, 0], .008, .012);

  // --- transmission: alloy case under a dark cover with intake slots
  STEEL(k, .42, 0x9a9da2); pod(k, [[900, 760], [960, 722], [1120, 742], [1224, 766], [1252, 796], [1244, 834], [1170, 858], [1040, 850], [930, 838]], -.06, -.15, .014);
  MATT(k); pod(k, [[882, 770], [902, 722], [956, 702], [1052, 726], [1186, 770], [1216, 794], [1212, 822], [1150, 838], [1062, 836], [1010, 850], [936, 842], [896, 810]], -.13, -.186, .014); pod(k, [[1000, 752], [1060, 752], [1160, 786], [1186, 804], [1140, 818], [1030, 818], [990, 800]], -.17, -.196, .01);
  DARK(k); for (let i = 0; i < 3; i++) k.beam(S(930 + i * 15, 768, -.1865), S(942 + i * 15, 728, -.1865), .012, .004); BLACK(k, .3); for (const [x, y] of [[916, 800], [1012, 734], [1020, 832], [1196, 806]] as const) bolt(k, S(x, y, -.184), [-1, 0, 0], .008, .006);
  STEEL(k, .4, 0xa7aaae); bar(k, [[862, 800, 0, .09, .03], [900, 815, 0, .11, .04], [960, 822, 0, .11, .035], [996, 836, -.02, .08, .02]], 12, .45); for (let i = 0; i < 5; i++) k.box(.2, .004, .05, 0, .186 + i * .013, .235, { b: .001 });
  DARK(k); bar(k, [[850, 740, 0, .1, .06], [920, 730, 0, .1, .07], [1010, 730, 0, .075, .07], [1060, 740, -.02, .04, .05]], 10, .5);

  // --- radiator with its slats on the right, exhaust
  BLACK(k, .45); pod(k, [T(424, 566), T(466, 548), T(500, 600), T(548, 646), T(586, 716), T(560, 738), T(500, 746), T(440, 738), T(412, 668)], .08, .168, .016);
  DARK(k); for (let i = 0; i < 8; i++) { const a = T(446 + i * 9, 640 + i * 10), b = T(500 + i * 8, 622 + i * 10); k.beam(S(...a, .169), S(...b, .169), .008, .004); }
  pair(k, () => { STEEL(k, .28, 0xc4c8cc).beam(S(924, 728, .178), S(972, 664, .182), .011, .02, { b: .004 }); BLACK(k, .5).beam(S(930, 724, .19), S(966, 676, .192), .02, .012, { b: .004 }); });
  const E = (px: number, py: number, x: number, w: number, h: number) => [...T(px, py), x, w, h];
  SATIN(k); bar(k, [E(434, 716, .176, .024, .026), E(408, 698, .194, .042, .048), E(378, 677, .205, .051, .064), E(300, 634, .212, .054, .068), E(184, 570, .217, .049, .056)], 24, .26);
  MATT(k); bar(k, [E(384, 668, .24, .026, .03), E(318, 632, .247, .026, .036), E(212, 573, .247, .022, .028)], 14, .24);
  on(k, Z.plain, 0x82868c, .42, .75); bar(k, [E(188, 572, .217, .0455, .052), E(172, 563, .217, .044, .049), E(156, 555, .217, .036, .041)], 24, .42);
  { const a = S(...T(156, 555), .217), b = S(...T(188, 572), .217), d = unit(sub(a, b)), p = add(a, d, .008); DARK(k).cyl(add(p, [0, .008, .004]), add(add(p, [0, .008, .004]), d, .0045), .024, .023, 18); k.cyl(add(p, [0, -.025, -.012]), add(add(p, [0, -.025, -.012]), d, .0045), .008, .008, 10); }
  STEEL(k, .45, 0x6d6a66).tube(curve([[.19, .222, .41], [.15, .185, .34], [.08, .172, .22], [.03, .19, .12], [.02, .25, .07], [.02, .32, .08]], k), .0145, 10);

  // --- stands
  BLACK(k, .5); k.tube([S(800, 838, -.12), S(850, 862, -.15), S(930, 868, -.17), S(960, 866, -.172)], .008, 8); k.box(.03, .008, .036, -.176, .146, .31, { b: .003 }); pair(k, () => { k.tube([S(842, 838, .07), S(900, 862, .1), S(990, 872, .12)], .009, 8); k.box(.03, .01, .05, .122, .138, .352, { b: .003 }); });
}
