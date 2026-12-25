/** Honda Vision 110: small, rounded, a big front wheel, the headlamp in the handlebar cover and two leaf-shaped lamps on the apron. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net } from './body.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, curve, DARK, draw, lay, line, lip, low, MATT, PAINT, pair, panel, polar, poly, pw, rotor, SATIN, side, sideStand, spoke, sub, tyre, unit, wing, word } from './parts.ts';
import type { Built, Seat } from './types.ts';

const RF = 0.275, RR = 0.259, FZ = -0.6385, RZ = 0.6385, RAKE = (26.5 * Math.PI) / 180, UPA: V3 = [0, Math.cos(RAKE), Math.sin(RAKE)], HEAD: V3 = [0, 0.9, -0.261];
const seat: Seat = { hip: [0, 0.872, 0.15], hands: [[0.27, 1.022, -0.2], [-0.27, 1.022, -0.2]], feet: [[0.11, 0.35, -0.1], [-0.11, 0.35, -0.1]], lean: 0.06, door: [-0.6, 0, 0.05] };
export const VISION = { wheels: [[0, RF, FZ], [0, RR, RZ]] as V3[], radius: [RF, RR] as [number, number], seat, ratio: 1 };

/** Every point is given as [distance back from the middle, height, half width], in metres. */
const S = (z: number, y: number, x = 0): V3 => [x, y, z], { net, bar, pod } = side(S);
const GREY = (k: Kit) => on(k, Z.plain, 0x3a3d41, 0.55), RED = (k: Kit) => on(k, Z.plain, 0x9c1220, 0.35);

// --- painted panels ------------------------------------------------------------------------------------------------------------------
/** Apron, from the middle line outward: inner edge of the lamp, outer edge of the lamp, shoulder. Neck to nose. */
const APRON = net([
  [[-.335, .944, 0], [-.425, .919, 0], [-.488, .863, 0], [-.545, .793, 0], [-.584, .733, 0], [-.593, .674, 0]],
  [[-.33, .943, .055], [-.418, .916, .055], [-.481, .861, .053], [-.54, .791, .046], [-.581, .731, .04], [-.589, .673, .038]],
  [[-.315, .938, .11], [-.39, .907, .118], [-.462, .852, .116], [-.526, .782, .091], [-.571, .72, .063], [-.578, .67, .075]],
  [[-.292, .93, .15], [-.35, .898, .166], [-.43, .84, .177], [-.494, .79, .177], [-.545, .722, .128], [-.545, .664, .115]],
  [[-.262, .918, .17], [-.3, .89, .187], [-.365, .83, .197], [-.42, .768, .202], [-.476, .702, .184], [-.5, .656, .144]],
], { middle: true, rs: 5, cs: 5 });
/** Corner beside the knees, from the shoulder back to the inner shield. */
const CORNER = net([
  [[-.262, .918, .17], [-.3, .89, .187], [-.365, .83, .197], [-.42, .768, .202], [-.34, .737, .204]],
  [[-.252, .904, .171], [-.292, .872, .187], [-.352, .822, .195], [-.4, .772, .2], [-.332, .738, .203]],
  [[-.243, .894, .158], [-.28, .858, .168], [-.33, .81, .173], [-.374, .77, .181], [-.324, .742, .192]],
  [[-.226, .884, .158], [-.248, .846, .166], [-.284, .8, .171], [-.31, .764, .178], [-.311, .737, .189]],
  [[-.208, .868, .165], [-.226, .835, .18], [-.25, .79, .188], [-.268, .757, .191], [-.3, .728, .196]],
], { fold: [1], rs: 3, cs: 4 });
/** Leg shield: edge of the wheel arch, round the side, to the black inner shield. Top to bottom. */
const SHIELD = net([
  [[-.5, .656, .144], [-.452, .6, .158], [-.41, .505, .162], [-.386, .42, .155], [-.363, .297, .14], [-.346, .192, .125]],
  [[-.476, .702, .184], [-.425, .625, .19], [-.388, .51, .187], [-.37, .42, .18], [-.356, .3, .165], [-.344, .19, .15]],
  [[-.42, .768, .202], [-.36, .66, .206], [-.346, .53, .2], [-.343, .42, .193], [-.345, .3, .18], [-.34, .189, .166]],
  [[-.34, .737, .204], [-.314, .66, .2], [-.317, .53, .193], [-.323, .42, .186], [-.334, .3, .177], [-.33, .19, .17]],
], { rs: 4, cs: 4 });
/** Black shield in front of the knees: middle, knee, corner, outer edge. */
const INNER = net([
  [[-.204, .872, 0], [-.236, .79, 0], [-.266, .72, 0], [-.268, .65, 0], [-.251, .57, 0], [-.218, .45, 0], [-.18, .33, 0]],
  [[-.206, .871, .09], [-.237, .79, .1], [-.267, .72, .105], [-.269, .65, .105], [-.253, .57, .103], [-.22, .45, .1], [-.182, .33, .1]],
  [[-.207, .869, .15], [-.242, .79, .165], [-.276, .725, .165], [-.283, .65, .155], [-.272, .57, .15], [-.246, .45, .148], [-.205, .33, .148]],
  [[-.208, .868, .165], [-.25, .79, .188], [-.3, .728, .196], [-.313, .65, .197], [-.317, .55, .194], [-.323, .44, .187], [-.332, .3, .176]],
], { middle: true, flip: true, rs: 4, cs: 4 });
/** Side of the body: under the seat edge, upper face, widest line, lower edge. Tail lamp to floor. */
const FLANK = net([
  [[.915, .817, 0], [.8, .817, 0], [.68, .803, 0], [.55, .768, .11], [.4, .736, .125], [.262, .697, .126], [.14, .606, .108], [.196, .515, .138], [.18, .43, .15], [.124, .356, .154]],
  [[.893, .81, .06], [.79, .807, .088], [.67, .782, .128], [.55, .752, .15], [.4, .722, .155], [.255, .682, .148], [.15, .592, .132], [.222, .508, .158], [.2, .426, .164], [.15, .36, .163]],
  [[.862, .79, .108], [.785, .776, .15], [.665, .737, .184], [.54, .692, .2], [.415, .652, .2], [.316, .603, .191], [.262, .55, .181], [.282, .48, .183], [.25, .42, .181], [.2, .374, .176]],
  [[.82, .773, .154], [.766, .733, .178], [.69, .697, .189], [.58, .64, .202], [.45, .592, .199], [.39, .534, .196], [.35, .488, .194], [.322, .452, .192], [.292, .42, .19], [.263, .392, .186]],
], { rs: 5, cs: 4 });
const SILL = net([
  [[.124, .356, .154], [.09, .338, .157], [.045, .318, .16], [-.02, .303, .163], [-.15, .287, .168], [-.322, .275, .175]],
  [[.195, .374, .176], [.165, .327, .176], [.1, .277, .175], [.02, .245, .174], [-.12, .234, .174], [-.334, .233, .175]],
  [[.263, .392, .186], [.237, .322, .176], [.152, .24, .16], [.07, .188, .146], [-.1, .184, .146], [-.33, .19, .15]],
], { rs: 5, cs: 4 });
/** Black leaf under the front of the seat, and the strip of body colour before it. */
const LEAF = net([
  [[.03, .6, .085], [.034, .54, .1], [.028, .48, .112], [.016, .42, .122], [.004, .345, .13]],
  [[.09, .605, .108], [.1, .54, .127], [.1, .48, .137], [.085, .42, .143], [.052, .32, .152]],
  [[.14, .606, .108], [.196, .515, .138], [.198, .47, .147], [.18, .43, .15], [.124, .356, .154]],
], { rs: 4, cs: 4 });
const SHIN = net([
  [[.02, .61, 0], [.02, .54, 0], [.013, .48, 0], [.004, .42, 0], [-.002, .34, 0]],
  [[.021, .61, .05], [.021, .54, .06], [.014, .48, .068], [.005, .42, .073], [-.001, .34, .08]],
  [[.03, .6, .085], [.034, .54, .1], [.028, .48, .112], [.016, .42, .122], [.004, .345, .13]],
], { middle: true, rs: 3, cs: 4 });
const SEAT = net([
  [[-.008, .612, 0], [-.021, .66, 0], [.012, .748, 0], [.075, .798, 0], [.2, .8, 0], [.32, .802, 0], [.45, .827, 0], [.6, .846, 0], [.76, .857, 0]],
  [[-.004, .612, .055], [-.016, .66, .066], [.017, .745, .08], [.078, .795, .092], [.2, .798, .102], [.32, .8, .107], [.45, .824, .1], [.6, .843, .086], [.755, .855, .07]],
  [[.02, .611, .09], [.022, .662, .108], [.048, .728, .125], [.1, .768, .14], [.2, .775, .153], [.32, .779, .157], [.45, .803, .15], [.6, .823, .131], [.745, .842, .1]],
  [[.055, .611, .1], [.085, .617, .112], [.13, .63, .124], [.188, .662, .138], [.25, .694, .15], [.34, .737, .156], [.46, .768, .154], [.6, .79, .137], [.74, .822, .106]],
], { middle: true, flip: true, rs: 4, cs: 4 });
/** Dark trim that closes the tail below the painted edge. */
const UNDER = net([
  [[.82, .773, .154], [.766, .733, .178], [.69, .697, .189], [.58, .64, .202]],
  [[.79, .712, .128], [.74, .683, .14], [.67, .662, .15], [.58, .632, .165]],
  [[.8, .7, 0], [.74, .672, 0], [.67, .655, 0], [.58, .628, 0]],
], { fold: [1], rs: 4, cs: 4 });
/** Tail lamp and signals in one curved lens. */
const REAR = net([
  [[.916, .81, 0], [.888, .778, 0], [.858, .748, 0], [.834, .727, 0]],
  [[.894, .802, .06], [.876, .776, .07], [.848, .747, .067], [.826, .724, .058]],
  [[.861, .784, .104], [.848, .766, .104], [.826, .741, .1], [.805, .714, .092]],
  [[.822, .769, .15], [.812, .756, .149], [.8, .739, .143], [.787, .723, .131]],
], { middle: true, flip: true, rs: 5, cs: 3 });

// --- what turns with the bar
const FENDER = net([
  [[-.836, .533, 0], [-.79, .584, 0], [-.715, .625, 0], [-.625, .66, 0], [-.545, .652, 0], [-.468, .612, 0]],
  [[-.832, .532, .013], [-.785, .58, .03], [-.71, .619, .043], [-.62, .653, .052], [-.541, .645, .055], [-.465, .606, .055]],
  [[-.825, .533, .024], [-.765, .566, .055], [-.692, .592, .078], [-.608, .612, .094], [-.533, .602, .102], [-.462, .568, .104]],
  [[-.814, .535, .031], [-.742, .552, .062], [-.65, .561, .083], [-.585, .553, .1], [-.532, .526, .113], [-.489, .497, .121]],
], { middle: true, flip: true, rs: 4, cs: 5 });
/** Handlebar cover: front half, middle to the wing where the grip comes out. */
const COVER = net([
  [[-.262, 1.142, 0], [-.326, 1.122, 0], [-.376, 1.09, 0], [-.41, 1.045, 0], [-.425, .995, 0], [-.428, .967, 0]],
  [[-.258, 1.133, .052], [-.32, 1.114, .054], [-.368, 1.083, .056], [-.401, 1.04, .056], [-.416, .994, .05], [-.42, .967, .034]],
  [[-.25, 1.112, .098], [-.302, 1.1, .1], [-.342, 1.075, .101], [-.372, 1.035, .098], [-.388, .995, .083], [-.394, .969, .064]],
  [[-.24, 1.098, .15], [-.276, 1.092, .152], [-.306, 1.067, .154], [-.326, 1.032, .15], [-.334, 1.002, .136], [-.336, .98, .118]],
  [[-.226, 1.08, .2], [-.25, 1.077, .205], [-.274, 1.059, .208], [-.287, 1.032, .206], [-.285, 1.004, .2], [-.275, .982, .19]],
], { middle: true, rs: 5, cs: 5 });
/** Rear half, sloping under the instrument, and the neck below it. */
const NECK = net([
  [[-.262, 1.142, 0], [-.205, 1.07, 0], [-.153, 1.015, 0], [-.153, .982, 0], [-.178, .925, 0], [-.206, .866, 0]],
  [[-.258, 1.133, .052], [-.206, 1.07, .064], [-.156, 1.014, .062], [-.156, .98, .056], [-.18, .924, .052], [-.208, .866, .046]],
  [[-.25, 1.112, .098], [-.207, 1.07, .118], [-.172, 1.013, .112], [-.17, .975, .08], [-.196, .924, .068], [-.22, .868, .062]],
  [[-.24, 1.098, .15], [-.205, 1.071, .165], [-.185, 1.022, .165], [-.196, .98, .13], [-.24, .93, .074], [-.262, .88, .068]],
  [[-.226, 1.08, .2], [-.205, 1.063, .208], [-.198, 1.025, .207], [-.225, .982, .185], [-.29, .938, .07], [-.305, .89, .064]],
], { middle: true, flip: true, rs: 4, cs: 4 });

/** Row and column of the spot of a panel that shows at a, b when looked at along one axis: from the front (x, y), or from the side (z, y). */
function seen(n: Net, A = 0): (x: number, y: number) => [number, number] {
  const G: [number, number, V3][] = []; for (let i = 0; i <= n.R * 3; i++) for (let j = 0; j <= n.C * 3; j++) G.push([i / 3, j / 3, n.at(i / 3, j / 3)]);
  return (x, y) => {
    let r = 0, c = 0, best = 1e9; for (const [i, j, p] of G) { const d = (p[A] - x) ** 2 + (p[1] - y) ** 2; if (d < best) { best = d; r = i; c = j; } }
    for (let it = 0; it < 7; it++) {
      const h = 1e-3, p = n.at(r, c), dr = r + h > n.R ? -h : h, dc = c + h > n.C ? -h : h, a = n.at(r + dr, c), b = n.at(r, c + dc), ax = (a[A] - p[A]) / dr, ay = (a[1] - p[1]) / dr, bx = (b[A] - p[A]) / dc, by = (b[1] - p[1]) / dc, D = ax * by - ay * bx, ex = x - p[A], ey = y - p[1]; if (Math.abs(D) < 1e-9) break;
      r = Math.min(n.R, Math.max(0, r + 0.9 * (ex * by - ey * bx) / D)); c = Math.min(n.C, Math.max(0, c + 0.9 * (ax * ey - ay * ex) / D));
    }
    return [r, c];
  };
}
const onApron = seen(APRON), onCover = seen(COVER), onFlank = seen(FLANK, 2), onShield = seen(SHIELD, 2);
/** Inner and outer edge of a leaf lamp as seen from the front, top to bottom. */
const LAMP_IN = new Net([[[.163, .888, 0], [.137, .869, 0], [.113, .833, 0], [.095, .783, 0], [.07, .736, 0], [.048, .692, 0]]]), LAMP_OUT = new Net([[[.163, .888, 0], [.176, .843, 0], [.179, .797, 0], [.146, .75, 0], [.102, .705, 0], [.05, .687, 0]]]);
/** Headlamp outline, half of it, from the middle of the top edge round to the middle of the bottom edge. */
const SHAPE: [number, number][] = [[0, 1.08], [.045, 1.0865], [.091, 1.092], [.073, 1.064], [.083, 1.036], [.076, 1.005], [.056, .983], [.028, .9705], [0, .969]];
/** A piece of the apron lamp: from t0 to t1 along it, from a to b across, `o` above the panel. */
const leaf = (k: Kit, t0: number, t1: number, a: number, b: number, o: number, nu: number, nv: number) => pair(k, () => k.sheet(nu, nv, (u, v) => { const t = lerp(t0, t1, u) * 5, p = mix3(LAMP_IN.at(0, t), LAMP_OUT.at(0, t), lerp(a, b, v)), q = onApron(p[0], p[1]); return add(APRON.at(...q), APRON.normal(...q), o); }, { flip: true }));
/** A piece of the headlamp, `s` its size about the lamp's middle. */
const shield = (k: Kit, s0: number, s1: number, o: number, nu: number, nv: number) => {
  const m: [number, number] = [0, 1.028], P = SHAPE, out = (u: number): [number, number] => { const t = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(t)), f = t - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
  pair(k, () => k.sheet(nu, nv, (u, v) => { const e = out(u), s = lerp(s0, s1, v), q = onCover(e[0] * s, m[1] + (e[1] - m[1]) * s); return add(COVER.at(...q), COVER.normal(...q), o); }, { flip: true }));
};

// --- wheels --------------------------------------------------------------------------------------------------------------------------
function wheel(k: Kit, r: number, w: number, n: number, rear: boolean) {
  const h = w / 2, f = rear ? .178 : .203, alloy = () => on(k, Z.accent, 0xffffff, .42, .2), P = polar;
  tyre(k, r, f, h, alloy); k.push(0, 0, 0, 0, 0, -Math.PI / 2);
  if (rear) { GREY(k).lathe([[.001, -.058], [.05, -.058], [.074, -.05], [.078, -.03], [.078, .01], [.06, .026], [.03, .034], [.001, .034]], low(k) ? 14 : 30); }
  else alloy().lathe([[.001, -.045], [.034, -.045], [.04, -.028], [.044, -.012], [.044, .012], [.04, .026], [.034, .04], [.001, .04]], low(k) ? 14 : 24);
  k.pop(); if (!rear) rotor(k, h, 1, .11); alloy();
  for (let i = 0; i < n; i++) {
    const o = (i * 360) / n; for (const s of low(k) ? [0] : [1, -1]) spoke(k, rear
      ? [P(.05, o, s * .02), P(.09, o + 3, s * .017), P(.13, o + 1, s * .013), P(f - .018, o - 5, s * .012)] : [P(.03, o, s * .02), P(.075, o + 5, s * .02), P(.125, o + 4, s * .014), P(f - .018, o - 3, s * .01)],
    rear ? [.034, .026, .024, .034] : [.02, .0165, .0145, .019], [.02, .017, .014, .013]);
  }
}

// --- lettering ----------------------------------------------------------------------------------------------------------------------
type Spot4 = [number, number][];
/** Pictures on the sides: `at` is the piece of the side view a cell of the canvas shows, `on` the four-cornered spots of the panel that carry it. */
const CELL: Record<'flank' | 'shield', { net: Net; f: (z: number, y: number) => [number, number]; at: Box; l: Box; r: Box; on: Spot4[] }> = {
  flank: { net: FLANK, f: onFlank, at: [.38, .56, .68, .79], l: [.002, .002, .66, .5], r: [.002, .504, .66, .998], on: [[[.396, .7235], [.604, .7735], [.608, .7535], [.4, .695]], [[.505, .7185], [.619, .753], [.58, .612], [.445, .578]]] },
  shield: { net: SHIELD, f: onShield, at: [-.51, .6, -.33, .72], l: [.67, .002, .998, .2], r: [.67, .21, .998, .408], on: [[[-.507, .69], [-.338, .716], [-.35, .655], [-.48, .62]]] },
};
const TAG = { honda: [.67, .43, .998, .5], small: [.67, .51, .998, .57], dial: [.67, .6, .998, .83], fan: [.67, .84, .82, .99] } satisfies Record<string, Box>;
/** The side graphics are a skin a hair further out than the panel, only as large as the picture. */
function wrap(k: Kit) {
  for (const a of Object.values(CELL)) for (const right of [false, true]) for (const [A, B, C, D] of a.on) {
    const spot = (u: number, v: number) => a.f(lerp(lerp(A[0], B[0], u), lerp(D[0], C[0], u), v), lerp(lerp(A[1], B[1], u), lerp(D[1], C[1], u), v)), o = a.at, c = right ? a.r : a.l;
    k.sheet(14, 8, (u, v) => { const q = spot(u, v), p = add(a.net.at(...q), a.net.normal(...q), .0012); return right ? p : [-p[0], p[1], p[2]]; }, { flip: !right, uv: (u, v) => { const p = a.net.at(...spot(u, v)), x = (p[2] - o[0]) / (o[2] - o[0]); return [lerp(c[0], c[2], right ? 1 - x : x), lerp(c[1], c[3], (o[3] - p[1]) / (o[3] - o[1]))]; } });
  }
}
function letters(g: CanvasRenderingContext2D, size: number, pale = false) {
  g.clearRect(0, 0, size, size); const red = '#b3121f', white = pale ? '#2a2c30' : '#e9ecef', grey = pale ? '#5a6167' : '#8b9196';
  for (const right of [false, true]) for (const [id, a] of Object.entries(CELL)) {
    const c = right ? a.r : a.l, o = a.at, k = ((c[2] - c[0]) * size) / (o[2] - o[0]), ky = ((c[3] - c[1]) * size) / (o[3] - o[1]);
    // drawn in millimetres, x toward the tail and y down; the right-hand side is mirrored, its words are turned back
    g.save(); g.beginPath(); g.rect(c[0] * size, c[1] * size, (c[2] - c[0]) * size, (c[3] - c[1]) * size); g.clip(); g.translate((right ? c[2] : c[0]) * size, c[1] * size); g.scale((right ? -k : k) / 1000, ky / 1000); g.translate(-o[0] * 1000, o[3] * 1000); g.scale(1, 1);
    const q = (p: number[][], col: string) => poly(g, p.map(([z, y]) => [z * 1000, -y * 1000]), col), text = (z0: number, y0: number, z1: number, y1: number, f: (len: number) => void) => { const [a0, b0, a1, b1] = right ? [z1, y1, z0, y0] : [z0, y0, z1, y1]; g.save(); g.translate(a0 * 1000, -b0 * 1000); if (right) g.scale(-1, 1); g.rotate(Math.atan2(-(b1 - b0), Math.abs(a1 - a0))); f(Math.hypot(a1 - a0, b1 - b0) * 1000); g.restore(); };
    if (id === 'flank') {
      q([[.594, .74], [.514, .72], [.456, .585], [.552, .63]], grey); q([[.615, .752], [.603, .75], [.56, .62], [.572, .62]], red);
      text(.405, .7, .582, .7425, l => { g.strokeStyle = pale ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.35)'; word(g, 'VISION', .8, -21.2, 22, l / 6.1, 6.4, .35); g.strokeStyle = pale ? red : '#dfe2e5'; word(g, 'VISION', 0, -22, 22, l / 6.1, 5.8, .35); });
    } else {
      q([[-.346, .691], [-.505, .657], [-.475, .637], [-.361, .661]], grey); q([[-.361, .656], [-.475, .63], [-.472, .626], [-.361, .651]], red);
      text(-.468, .674, -.36, .699, l => { g.strokeStyle = white; word(g, 'SPORT', 0, -14, 14, l / 5.9, 2.2, .3); });
    }
    g.restore();
  }
  const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  cell(TAG.honda, 100, () => { g.strokeStyle = '#d0202c'; word(g, 'HONDA', 3, 3, 14, 16.2, 3.6, 0, 2); });
  cell(TAG.small, 100, () => { g.strokeStyle = '#b9bdc2'; word(g, 'HONDA', 3, 2, 13, 16.2, 3, 0, 2); });
  cell(TAG.fan, 100, () => {
    g.beginPath(); g.arc(50, 50, 49, 0, 7); g.clip(); g.fillStyle = '#2b2d30'; g.fillRect(0, 0, 100, 100); g.fillStyle = '#060607';
    for (let j = -1; j < 12; j++) for (let i = -1; i < 6; i++) { const x = i * 21 + (j % 2 ? 10.5 : 0), y = j * 9.4; g.beginPath(); for (const [a, b] of [[-8.6, 0], [-5.6, -4], [5.6, -4], [8.6, 0], [5.6, 4], [-5.6, 4]]) g.lineTo(x + a, y + b); g.fill(); }
  });
  cell(TAG.dial, 100, h => {
    g.fillStyle = '#0b0d10'; g.fillRect(0, 0, 100, h); g.strokeStyle = '#e8ecf0'; g.fillStyle = '#e8ecf0'; g.font = '700 5.4px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i <= 24; i++) { const a = Math.PI * (1.08 - (i / 24) * 1.16), b = i % 4 === 0, r = 38; g.lineWidth = b ? 1.1 : .5; g.beginPath(); g.moveTo(50 + Math.cos(a) * r, 46 - Math.sin(a) * r * .92); g.lineTo(50 + Math.cos(a) * (r - (b ? 5 : 3)), 46 - Math.sin(a) * (r - (b ? 5 : 3)) * .92); g.stroke(); if (b) g.fillText(String(i * 5), 50 + Math.cos(a) * 27, 46 - Math.sin(a) * 25); }
    g.strokeStyle = '#e2202a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(50, 46); g.lineTo(18, 50); g.stroke(); g.fillStyle = '#23262a'; g.beginPath(); g.arc(50, 46, 5, 0, 7); g.fill(); g.fillStyle = '#a9bfae'; g.fillRect(37, 53, 26, 9); g.fillStyle = '#15201a'; g.fillText('0123.4', 50, 58); g.fillStyle = '#48c06a'; g.fillRect(24, 56, 5, 3); g.fillStyle = '#e6a020'; g.fillRect(71, 56, 5, 3);
  });
}

export function vision(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(23), glass = K(24), fine = detail > 0.6, shade = (y: number) => lerp(.42, 1, Math.min(1, Math.max(0, (y - .08) / .42)));
  k.aoFn = (_, y) => shade(y);
  // --- front
  PAINT(k); panel(k, APRON, 'fr', .02); panel(k, CORNER, 'r', .012); panel(k, SHIELD, 't', .02); lip(k, SHIELD, 'r', .012);
  MATT(k); draw(k, INNER);
  GLOSS(k); lay(k, APRON, [[0, .02], [1.18, .02], [.56, 2.2], [0, 2.2]], .0022, [7, 12]);
  DARK(k); line(k, APRON, [[0, 2.22], [.58, 2.22], [1.2, .02]], .004, .0012);
  BLACK(k, .5); pair(k, () => { k.box(.014, .042, .04, .17, .838, -.293, { b: .004, r: [.5, 0, 0] }); k.box(.01, .02, .022, .177, .842, -.3, { b: .003, r: [.5, 0, 0] }); }); DARK(k); line(k, SHIELD, [[2.98, .02], [2.02, .03], [1.05, .05]], .003, .001);
  lamps(k, fine);
  for (const [c, ro, a, b, d, e] of [[0x565c61, .4, [.1, .914], [.119, .914], [.103, .845], [.088, .83]], [0xb3121f, .35, [.122, .914], [.1275, .914], [.1125, .853], [.1075, .849]]] as [number, number, ...Spot4][]) on(k, Z.plain, c, ro).sheet(3, 6, (u, v) => { const x = lerp(lerp(a[0], b[0], u), lerp(e[0], d[0], u), v), y = lerp(lerp(a[1], b[1], u), lerp(e[1], d[1], u), v), q = onApron(x, y), p = add(APRON.at(...q), APRON.normal(...q), .0012); return [-p[0], p[1], p[2]]; });
  // key, hook, pocket
  { const p = INNER.at(1.1, .55), n = INNER.normal(1.1, .55); DARK(k); lay(k, INNER, [[.72, .12], [.72, .72], [1.56, .72], [1.5, .12]], .001, [4, 4], 'r'); BLACK(k, .3).cyl(p, add(p, n, .012), .022, .019, 18); STEEL(k, .3).cyl(add(p, n, .012), add(p, n, .0145), .011, .011, 14); }
  MATT(k); line(k, INNER, [[.4, .95], [1.5, 1.1], [1.6, 1.9], [.4, 2]], .006, .002, 'l'); SATIN(k); k.tube(curve([[0, .735, -.262], [0, .75, -.24], [0, .768, -.228], [0, .787, -.226]], k), .0055, 8, true); k.box(.04, .04, .014, 0, .742, -.262, { b: .004 });
  // wheel house and the closed top under the bar
  DARK(k).sheet(12, 12, (u, v) => { const s = u * 2 - 1, e = SHIELD.at(0, v * 5), c = mix3([0, .672, -.59], [0, .3, -.33], Math.pow(v, .7)), m: V3 = [0, lerp(.665, .19, v), lerp(-.5, -.3, Math.min(1, v * 1.8))], t = Math.pow(Math.abs(s), 2.2); void c; return [e[0] * s * .985, lerp(m[1], e[1], t), lerp(m[2], e[2], t)]; });
  DARK(k).sheet(12, 3, (u, v) => { const s = u * 2 - 1, r = Math.abs(s) * 4, a = APRON.at(r, 5), b: V3 = [Math.abs(s) * .144, .662, -.5]; const p = mix3(a, b, v); return [p[0] * Math.sign(s), p[1] + .003, p[2]]; });
  DARK(k).sheet(12, 4, (u, v) => { const s = u * 2 - 1, q = Math.abs(s), a = APRON.at(q * 4, 0), b = INNER.at(q * 3, 0), p = mix3(a, b, v); return [p[0] * Math.sign(s), p[1] - .012 - .02 * Math.sin(v * Math.PI), p[2]]; });
  // --- floor
  PAINT(k); panel(k, SILL, 'tb', .012); DARK(k); lay(k, SILL, [[.86, 2.05], [.98, 1.55], [1.86, 2.75], [1.82, 2.85]], .001, [5, 6]);
  line(k, SILL, [[.03, .05], [1, .03], [1.97, .02]], .0025, .0008);
  MATT(k); k.sheet(12, 12, (u, v) => { const s = u * 2 - 1, e = SILL.at(0, 5 - v * 5), t = Math.abs(s), z = Math.min(e[2], .03); return [e[0] * s * .995, lerp(e[1], lerp(.33, .35, v), 1 - Math.pow(t, 5)), z]; });
  on(k, Z.plain, 0x55585c, .6); for (let i = 0; i < (fine ? 7 : 3); i++) k.box(.2, .004, .008, 0, lerp(.3275, .3435, i / 6), -.165 + i * (fine ? .027 : .06), { b: .0015 });
  DARK(k).sheet(8, 6, (u, v) => { const p = SILL.at(2, v * 5); return [p[0] * (u * 2 - 1), p[1] + .003, p[2]]; });
  // --- body
  PAINT(k); panel(k, FLANK, 'b', .014); MATT(k); draw(k, SHIN); on(k, Z.plain, 0x1b1c1f, .42); draw(k, LEAF); DARK(k); line(k, LEAF, [[1.4, .1], [1.5, 2], [1.35, 3.9]], .003, .0008); line(k, FLANK, [[.05, 8.98], [1.5, 8.98], [2.97, 8.98]], .0025, .0008);
  MATT(k); draw(k, UNDER);
  on(k, Z.plain, 0x1a1b1d, .78); draw(k, SEAT); lip(k, SEAT, 'b', .02, .004); on(k, Z.plain, 0x0c0c0d, .85); line(k, SEAT, [[2.35, .3], [2.3, 2], [2.2, 4], [2.2, 6], [2.2, 7.8]], .003, .0005);
  DARK(k); bar(k, [[.03, .58, 0, .085, .035], [.1, .6, 0, .1, .05], [.2, .65, 0, .12, .05], [.35, .7, 0, .13, .05], [.55, .735, 0, .13, .045], [.74, .77, 0, .1, .035]], 12, .5); bar(k, [[.05, .4, 0, .1, .06], [.12, .47, 0, .12, .09], [.24, .53, 0, .14, .08], [.38, .6, 0, .15, .05]], 12, .5);
  // --- tail lamp
  GLOSS(k); draw(k, REAR, { off: -.001 }); on(k, Z.plain, 0x780810, .1); lay(k, REAR, [[0, .06], [1.5, .1], [1.44, 2.9], [0, 2.94]], .0015, [10, 8]); on(k, Z.tail, 0x8c0a12, .12); lay(k, REAR, [[0, 1.62], [1.3, 1.6], [1.26, 2.6], [0, 2.64]], .0026, [8, 5]); on(k, Z.plain, 0x5c060c, .1); line(k, REAR, [[0, 1.5], [1.4, 1.5]], .004, .0025); for (const r of [.5, 1]) line(k, REAR, [[r, .2], [r, 2.8]], .002, .0022);
  on(k, Z.plain, 0xc3c9ce, .08, .35); lay(k, REAR, [[1.62, .12], [2.9, .14], [2.86, 2.86], [1.56, 2.9]], .0012, [8, 6]); on(k, Z.turn, 0xc96a10, .2); lay(k, REAR, [[1.85, .7], [2.45, .7], [2.4, 2.3], [1.8, 2.3]], .0024, [5, 5]);
  rear(k, fine);

  // --- bar, fork, front fender
  const st = K(25), inv = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...UPA))).setPosition(new THREE.Vector3(...HEAD)).invert();
  st.aoFn = (_, y) => shade(y + .9); st.pushM(inv); steering(st, fine); st.pop();

  // --- lettering
  const D = K(28), E = K(29); for (const q of [D, E]) q.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); wrap(D);
  badge(D, TAG.honda, (u, v) => { const x = (u - .5) * .07, q = onApron(Math.abs(x), .927 - v * .013), p = APRON.at(...q), n = APRON.normal(...q); return [(p[0] + n[0] * .0034) * Math.sign(-x || 1), p[1] + n[1] * .0034, p[2] + n[2] * .0034]; }, 8, 1);
  badge(D, TAG.small, (u, v) => [lerp(-.028, .028, u), .699 - v * .004, .862 + v * .012], 1, 1);
  badge(D, TAG.fan, (u, v) => [.1345, .297 + .057 * (1 - 2 * v), .31 + .057 * (1 - 2 * u)], 1, 1);
  E.pushM(inv); badge(E, TAG.dial, (u, v) => dial(u, v, .003), 6, 5); E.pop();
  const w = [K(26), K(27)]; wheel(w[0], RF, .08, 5, false); wheel(w[1], RR, .092, 3, true);
  return { body: k, glass, stand: sideStand(K(30), [-.105, .2, .12], -.235, .09, [-.22, -.1, 1]), steer: { kit: st, at: HEAD, axis: UPA }, wheel: w, decals: [{ kit: D, draw: letters }, { kit: E, steer: true, draw: letters }] };
}

/** A round spot inside the leaf lamp: middle and radii in its own two directions. */
const blob = (k: Kit, t: number, a: number, rt: number, ra: number, o: number, n: number, m = 2) => pair(k, () => k.sheet(n, m, (u, v) => { const w = u * Math.PI * 2, e = 1 - v, T = (t + rt * e * pw(Math.cos(w), .8)) * 5, p = mix3(LAMP_IN.at(0, T), LAMP_OUT.at(0, T), a + ra * e * pw(Math.sin(w), .8)), q = onApron(p[0], p[1]); return add(APRON.at(...q), APRON.normal(...q), o + .0025 * v); }));
function lamps(k: Kit, fine: boolean) {
  const n = fine ? 22 : 14;
  GLOSS(k); leaf(k, 0, 1, -.13, 1.12, .001, n, 3);
  on(k, Z.plain, 0xc4cacf, .1, .45); leaf(k, .03, .97, .06, .95, .0022, n, 4);
  STEEL(k, .16, 0x80878d); leaf(k, .07, .2, .3, .85, .0032, 5, 2); leaf(k, .62, .68, .1, .9, .0036, 2, 3); on(k, Z.plain, 0x868d93, .25, .4); leaf(k, .73, .93, .2, .82, .003, 6, 3);
  if (fine) { on(k, Z.plain, 0xeef1f3, .15, .3); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) blob(k, .755 + i * .036, .32 + j * .19, .008, .05, .0036, 6, 1); }
  on(k, Z.turn, 0xd97e10, .25); blob(k, .4, .58, .17, .38, .0034, fine ? 22 : 12); on(k, Z.turn, 0xa85a08, .3); blob(k, .4, .58, .05, .13, .0052, 10, 1);
  on(k, Z.head, 0xf4f8ff, .2); leaf(k, .2, .92, .09, .15, .0036, n, 1);
}

/** Instrument: a rounded triangle, wide at the top, facing the rider. */
const dial = (u: number, v: number, o = 0): V3 => { const s = u * 2 - 1, y = lerp(1.112, 1.045, v), w = lerp(.082, .036, Math.pow(Math.max(0, v), 1.4)); return [s * w, y + o * .7 - .004 * s * s, lerp(-.243, -.184, v) + o * .7]; };

function steering(k: Kit, fine: boolean) {
  const leg = (x: number, t: number): V3 => add([x, RF, FZ], UPA, t);
  pair(k, () => {
    BLACK(k, .38).cyl(leg(.09, -.032), leg(.09, .2), .018, .0165, 14); k.cyl(leg(.09, .2), leg(.09, .212), .0185, .0175, 14); STEEL(k, .25, 0xb4b8bc).cyl(leg(.09, .21), leg(.09, .41), .0125, .0125, 12); STEEL(k, .3); k.cyl([.108, RF, FZ], [.118, RF, FZ], .011, .01, 6); bolt(k, add(leg(.09, .17), [.016, 0, 0]), [1, 0, 0], .006);
  });
  BLACK(k, .5); k.cyl([-.112, RF, FZ], [.112, RF, FZ], .008, .008, 8); k.tube([leg(-.095, .41), leg(.095, .41)], .019, 12, true); k.cyl(add(HEAD, UPA, -.3), add(HEAD, UPA, .06), .028, .022, 14);
  PAINT(k); panel(k, FENDER, 'fbr', .008); DARK(k); draw(k, FENDER, { off: -.007 });
  // caliper on the right
  RED(k); bar(k, [[-.522, .284, .062, .02, .02], [-.512, .256, .062, .022, .026], [-.522, .226, .062, .02, .018]], 12, .45); BLACK(k, .4); bar(k, [[-.6, .262, .07, .012, .014], [-.555, .254, .074, .012, .018], [-.52, .25, .074, .01, .016]], 10, .5); STEEL(k, .3); bolt(k, [.084, .262, -.518], [1, 0, 0], .006); bolt(k, [.084, .238, -.518], [1, 0, 0], .006);
  BLACK(k, .6).tube(curve([[.07, .28, -.5], [.085, .32, -.485], [.088, .37, -.5], [.075, .43, -.5], [.05, .52, -.46]], k), .0045, 6);

  // --- cover
  PAINT(k); panel(k, COVER, 'r', .01); draw(k, NECK); lip(k, COVER, 'b', .012); MATT(k); lay(k, NECK, [[0, .16], [3.5, .16], [2.3, 2.6], [0, 2.6]], .0012, [12, 9]); lay(k, NECK, [[0, 2.58], [2.31, 2.58], [1.2, 4.98], [0, 4.98]], .0012, [8, 8]);
  DARK(k); pair(k, () => { const c: Spot4 = [[.163, 1.05], [.2, 1.056], [.196, .988], [.156, .992]]; k.sheet(5, 5, (u, v) => { const q = onCover(lerp(lerp(c[0][0], c[1][0], u), lerp(c[3][0], c[2][0], u), v), lerp(lerp(c[0][1], c[1][1], u), lerp(c[3][1], c[2][1], u), v)); return add(COVER.at(...q), COVER.normal(...q), .0014); }, { flip: true }); });
  DARK(k).sheet(12, 5, (u, v) => { const s = u * 2 - 1, q = Math.abs(s) * 4, a = COVER.at(q, 5), b = NECK.at(q, 3.4), p = mix3(a, b, v); return [p[0] * Math.sign(s) * .99, p[1] + .004, p[2]]; });
  pair(k, () => { const C = COVER, N = NECK, ring = (u: number): V3 => (u < .55 ? C.at(4, (u / .55) * 5) : N.at(4, 3 - ((u - .55) / .45) * 3)); DARK(k).sheet(18, 2, (u, v) => { const p = ring(u), c: V3 = [.165, 1.03, -.24]; return mix3(p, c, v); }); });
  GLOSS(k); shield(k, 0, 1.07, .0012, fine ? 32 : 16, 4); on(k, Z.plain, 0xa9b0b6, .16, .75); shield(k, 0, .96, .0024, fine ? 32 : 16, 4);
  { // ribs of the reflector, then the bulb with its silver cap
    const edge = (x: number, s: number, under: boolean) => { let best = under ? 9 : 0; for (let i = 0; i + 1 < SHAPE.length; i++) { const [a, b] = [SHAPE[i], SHAPE[i + 1]], lo = Math.min(a[0], b[0]) * s, hi = Math.max(a[0], b[0]) * s; if (x < lo || x > hi || hi - lo < 1e-6) continue; const y = 1.028 + (lerp(a[1], b[1], (x / s - a[0]) / (b[0] - a[0])) - 1.028) * s; best = under ? Math.min(best, y) : Math.max(best, y); } return best; };
    for (let i = 0; i < (fine ? 7 : 3); i++) { const x = fine ? .004 + i * .0105 : .01 + i * .024, w = fine ? .0052 : .011, a = edge(x + w / 2, .93, false), b = edge(x + w / 2, .93, true); on(k, Z.plain, i % 2 ? 0x878e94 : 0xd3d8dc, .14, .55); pair(k, () => k.sheet(1, fine ? 7 : 4, (u, v) => { const X = x + w * u, q = onCover(X, lerp(a, b, v)); return add(COVER.at(...q), COVER.normal(...q), .0036); }, { flip: true })); }
    const q = onCover(0, 1.034), p = COVER.at(...q), n = COVER.normal(...q); STEEL(k, .2, 0x8b9197).cyl(add(p, n, -.01), add(p, n, .005), .021, .02, 22); on(k, Z.head, 0xb8b2a4, .2).cyl(add(p, n, .004), add(p, n, .0062), .0128, .012, 20); STEEL(k, .18, 0x9aa0a6).cyl(add(p, n, .006), add(p, n, .0125), .0098, .0088, 16);
  }
  // vents beside the lamp
  DARK(k); { const q = [[.118, 1.086], [.165, 1.083], [.162, 1.078], [.122, 1.079]].map(([x, y]) => onCover(x, y)) as [number, number][]; lay(k, COVER, q, .001, [5, 2]); }
  // --- instrument
  BLACK(k, .4).sheet(20, 4, (u, v) => { const a = u * Math.PI * 2, r = .98 + .1 * v; return dial(.5 + pw(Math.cos(a), .7) * .5 * r, .5 + pw(Math.sin(a), .7) * .5 * r, .009 * Math.sin(v * Math.PI) - .002 * v); }, { two: true }); GLOSS(k).sheet(8, 6, (u, v) => dial(u, v, .001), { flip: true });
  pair(k, () => {
    const G: V3[] = [[.12, 1.04, -.25], [.17, 1.038, -.243], [.21, 1.032, -.228], [.336, 1.008, -.186]], dir = unit(sub(G[3], G[2])); BLACK(k, .4).tube(G, .011, 10);
    RUBBER(k).cyl(G[2], G[3], .016, .016, 16); for (let i = 0; i < (fine ? 9 : 3); i++) { const p = add(G[2], dir, .012 + i * .0135); k.cyl(p, add(p, dir, .005), .0176, .0176, 14, false); } BLACK(k, .35).cyl(add(G[3], dir, -.004), add(G[3], dir, .014), .0185, .0155, 16);
    k.push(.176, 1.034, -.222, -.28); BLACK(k, .45).box(.05, .056, .036, 0, 0, 0, { b: .01 }); on(k, Z.plain, 0x3a3d42, .5).box(.014, .012, .008, -.008, .012, .019, { b: .003 }); on(k, Z.plain, 0x55585d, .5).box(.012, .01, .008, .008, -.01, .019, { b: .003 }); k.pop();
    STEEL(k, .3, 0xc8ccd0); const L = new Net([[[.175, 1.022, -.29], [.21, 1.012, -.292], [.27, .998, -.268], [.336, .98, -.226]]]); k.tube(curve(L.P[0], k), t => lerp(.008, .0045, t), 8); k.cyl(add(L.at(0, 3), [-.004, .001, -.002]), add(L.at(0, 3), [.004, -.001, .002]), .008, .008, 10); BLACK(k, .4).box(.03, .026, .03, .182, 1.024, -.284, { b: .006 });
    // mirror
    BLACK(k, .45).cyl([.19, 1.074, -.266], [.191, 1.1, -.266], .0105, .009, 10); k.tube(curve([[.19, 1.08, -.266], [.194, 1.118, -.266], [.21, 1.136, -.264], [.236, 1.158, -.26], [.262, 1.19, -.256]], k), .0058, 8);
    const rimP: [number, number][] = [[.247, 1.19], [.264, 1.173], [.295, 1.163], [.32, 1.174], [.367, 1.202], [.379, 1.245], [.374, 1.274], [.355, 1.276], [.31, 1.262], [.271, 1.246], [.258, 1.222]], mc: [number, number] = [.314, 1.22];
    const loop = new Net([[...rimP, rimP[0]].map(([x, y]): V3 => [x, y, 0])]), zAt = (x: number, y: number) => -.243 + (x - mc[0]) * -.12 + (y - mc[1]) * .04, on2 = (u: number, s: number, d: number): V3 => { const p = loop.at(0, u * 11), x = lerp(mc[0], p[0], s), y = lerp(mc[1], p[1], s); return [x, y, zAt(x, y) + d]; };
    const prof: [number, number][] = [[.93, 0], [1, -.003], [.98, -.014], [.86, -.028], [.6, -.038], [.3, -.043], [.001, -.044]];
    SATIN(k).sheet(22, 6, (u, v) => { const x = v * 6, i = Math.min(5, Math.floor(x)), f = x - i; return on2(u, lerp(prof[i][0], prof[i + 1][0], f), lerp(prof[i][1], prof[i + 1][1], f)); }); STEEL(k, .04, 0xaebac2).sheet(22, 2, (u, v) => on2(1 - u, lerp(.94, .001, v), -.001));
  });
  BLACK(k, .6).tube(curve([[-.2, 1.01, -.28], [-.17, .985, -.31], [-.11, .972, -.31], [-.05, .95, -.29], [-.03, .9, -.29]], k), .004, 6);
}

const PLATE: [V3, V3] = [[0, .592, .9], [0, .455, .966]], PN = unit([0, PLATE[1][2] - PLATE[0][2], PLATE[0][1] - PLATE[1][1]]);
function rear(k: Kit, fine: boolean) {
  // --- grab rail: a flat plate that arches round behind the seat
  GREY(k); {
    const out = new Net([[[.158, .786, .59], [.164, .812, .67], [.16, .83, .76], [.138, .846, .85], [.09, .864, .915], [0, .873, .942]]] as V3[][]), inn = new Net([[[.13, .79, .6], [.13, .822, .68], [.122, .842, .755], [.1, .853, .82], [.062, .863, .866], [0, .869, .884]]] as V3[][]);
    pair(k, () => k.sheet(10, 20, (u, v) => { const a = u * Math.PI * 2, o = out.at(0, v * 5), i = inn.at(0, v * 5), m = mix3(o, i, .5), d = sub(o, m); return add(add(m, d, pw(Math.cos(a), .6)), [0, 1, 0], pw(Math.sin(a), .6) * .0065); }));
    k.sheet(8, 5, (u, v) => { const s = u * 2 - 1; return [s * lerp(.126, .1, v), lerp(.836, .856, v) + .004 * (1 - s * s), lerp(.735, .83, v)]; }, { two: true, thick: .005 }); pair(k, () => bar(k, [[.79, .846, .1, .012, .012], [.785, .812, .1, .014, .012]], 8, .5));
  }
  // --- mudguard arm, plate
  MATT(k); bar(k, [[.56, .628, 0, .12, .014], [.66, .652, 0, .122, .02], [.76, .667, 0, .122, .024], [.86, .679, 0, .12, .018], [.915, .675, 0, .108, .013], [.945, .667, 0, .09, .005]], 14, .5, 2);
  bar(k, [[.775, .65, 0, .094, .03], [.835, .59, 0, .098, .028], [.89, .51, 0, .09, .018], [.935, .44, 0, .074, .009], [.975, .385, 0, .058, .005], [1.008, .332, 0, .04, .003]], 14, .45, 2);
  BLACK(k, .5).box(.07, .05, .06, 0, .56, .885, { b: .006, r: [-.42, 0, 0] });
  on(k, Z.plain, 0x7c0a10, .15); { const c = add(mix3(PLATE[0], PLATE[0], 0), [0, .018, -.012]); k.box(.078, .024, .01, c[0], c[1], c[2] + .004, { b: .003, r: [-.42, 0, 0] }); }
  { const [a, b] = PLATE, y = unit(sub(a, b)), c = add(mix3(a, b, .5), PN, .0065); on(k, Z.plain, 0x111214, .6).sheet(4, 3, (u, v) => add([lerp(-.1, .1, u), lerp(a[1], b[1], v), lerp(a[2], b[2], v)], PN, .001), { two: true, thick: .003 }); k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...y), new THREE.Vector3(...PN)).setPosition(...c)); wing(k, .1, 0xd9dcdf); k.pop(); }
  // --- hugger over the wheel, shock on the left
  MATT(k); const hug = (d: number, r: number, x: number): V3 => { const p = polar(r, d, x); return [p[0], p[1] + RR, p[2] + RZ]; };
  k.sheet(10, 14, (u, v) => { const s = u * 2 - 1, d = lerp(-82, -6, v); return hug(d, .284 - .02 * Math.pow(Math.abs(s), 3), s * lerp(.086, .062, v)); }, { two: true, thick: .004 }); pair(k, () => bar(k, [[.42, .4, .078, .012, .02], [.45, .46, .08, .012, .03], [.52, .505, .074, .012, .022], [.6, .528, .064, .01, .006]], 10, .5));
  STEEL(k, .3).cyl([-.108, .3, .61], [-.108, .6, .555], .008, .008, 10); BLACK(k, .45).cyl([-.108, .575, .56], [-.108, .625, .551], .026, .022, 16); k.cyl([-.108, .33, .604], [-.108, .372, .597], .024, .024, 14);
  { const a: V3 = [-.108, .372, .597], b: V3 = [-.108, .578, .56], n = fine ? 84 : 30; on(k, Z.plain, 0xa3121c, .3).tube(new Array(n + 1).fill(0).map((_, i): V3 => { const t = i / n, p = mix3(a, b, t), q = t * Math.PI * 2 * 8; return [p[0] + Math.cos(q) * .024, p[1], p[2] + Math.sin(q) * .024]; }), .0052, 6); }
  // --- right: fan cover with its honeycomb, engine cover, silencer
  BLACK(k, .5); k.push(.12, .297, .31, 0, 0, -Math.PI / 2); k.lathe([[.07, -.03], [.074, .012], [.07, .02], [.06, .021], [.057, .014], [.001, .013]], fine ? 32 : 18); k.pop();
  MATT(k); pod(k, [[.492, .378], [.402, .396], [.372, .354], [.366, .264], [.396, .222], [.474, .25], [.53, .31]], .06, .15, .012); STEEL(k, .3); for (const [z, y] of [[.42, .372], [.493, .355], [.418, .288]]) bolt(k, [.15, y, z], [1, 0, 0], .008, .006);
  STEEL(k, .45, 0x6d6a66).tube(curve([[.06, .2, .2], [.09, .17, .27], [.13, .18, .36], [.15, .215, .43]], k), .014, 10);
  SATIN(k); bar(k, [[.425, .232, .15, .022, .024], [.47, .25, .152, .036, .04], [.54, .272, .152, .046, .054], [.64, .303, .15, .05, .062], [.74, .333, .148, .05, .06], [.79, .35, .146, .046, .05]], 22, .4);
  MATT(k); pod(k, [[.816, .394], [.786, .396], [.666, .356], [.54, .317], [.474, .282], [.414, .222], [.51, .21], [.588, .215], [.69, .253], [.78, .283], [.81, .352]], .182, .209, .0125); on(k, Z.plain, 0x26282b, .5); pod(k, [[.76, .366], [.6, .312], [.49, .262], [.47, .238], [.56, .236], [.68, .27], [.76, .3]], .205, .2135, .004); STEEL(k, .3); for (const [z, y] of [[.674, .33], [.503, .262]]) bolt(k, [.2125, y, z], [1, 0, 0], .008, .005);
  { const a: V3 = [.13, .357, .785], d: V3 = unit([0, .3, 1]); BLACK(k, .5).cyl(a, add(a, d, .02), .034, .031, 20); DARK(k).cyl(add(a, d, .02), add(a, d, .021), .016, .016, 14); }
  // --- left: belt cover, final drive, air box, kick start
  STEEL(k, .42, 0x9a9da2); pod(k, [[.28, .3], [.33, .36], [.46, .372], [.6, .35], [.7, .31], [.71, .24], [.65, .19], [.5, .178], [.34, .19], [.28, .23]], -.055, -.15, .014);
  MATT(k); pod(k, [[.25, .29], [.29, .355], [.37, .372], [.5, .352], [.64, .33], [.704, .3], [.71, .25], [.66, .208], [.52, .205], [.4, .196], [.3, .21], [.256, .245]], -.14, -.192, .016); GREY(k); pod(k, [[.29, .29], [.34, .335], [.42, .33], [.62, .305], [.66, .27], [.62, .235], [.42, .225], [.33, .232]], -.18, -.204, .012);
  DARK(k); for (let i = 0; i < 4; i++) k.beam([-.2045, .25, .36 + i * .018], [-.2045, .312, .35 + i * .018], .006, .003); STEEL(k, .3); for (const [z, y] of [[.3, .345], [.5, .34], [.69, .29], [.54, .214], [.3, .226]]) bolt(k, [-.19, y, z], [-1, 0, 0], .007, .006);
  SATIN(k); pod(k, [[.36, .4], [.38, .47], [.45, .505], [.58, .498], [.665, .465], [.68, .41], [.62, .378], [.46, .378]], -.075, -.198, .022); MATT(k); pod(k, [[.41, .415], [.43, .465], [.57, .47], [.635, .44], [.61, .4], [.46, .395]], -.19, -.208, .008);
  BLACK(k, .45).tube([[-.19, .265, .32], [-.224, .262, .322], [-.236, .24, .36], [-.24, .2, .46], [-.25, .19, .5]], .0075, 8); k.cyl([-.236, .19, .5], [-.29, .19, .505], .011, .011, 10); k.cyl([-.18, .265, .32], [-.226, .265, .32], .016, .015, 12);
  // --- engine block between, swing arm end, foot rests, main stand
  DARK(k); bar(k, [[.12, .24, 0, .09, .04], [.22, .28, 0, .1, .08], [.36, .32, 0, .1, .09], [.48, .33, 0, .08, .07], [.56, .33, -.02, .05, .04]], 10, .5); STEEL(k, .42, 0x8d9095); bar(k, [[.14, .225, 0, .1, .03], [.24, .205, 0, .11, .03], [.34, .195, 0, .1, .028], [.42, .205, 0, .08, .02]], 12, .45); BLACK(k, .5); bar(k, [[.44, .33, .068, .012, .024], [.55, .29, .068, .012, .02], [.6385, .259, .068, .016, .02]], 10, .5); STEEL(k, .3).cyl([.05, RR, RZ], [.09, RR, RZ], .013, .011, 6);
  pair(k, () => { STEEL(k, .28, 0xc4c8cc).beam([.21, .455, .334], [.215, .366, .272], .013, .024, { b: .004 }); BLACK(k, .5).beam([.196, .452, .34], [.2, .372, .284], .02, .014, { b: .004 }); });
  BLACK(k, .5); pair(k, () => { k.tube([[.055, .2, .3], [.075, .165, .38], [.12, .12, .5], [.135, .108, .54]], .0095, 8); k.box(.035, .01, .05, .137, .102, .55, { b: .003 }); }); k.tube([[-.09, .14, .44], [.09, .14, .44]], .008, 8);
}
