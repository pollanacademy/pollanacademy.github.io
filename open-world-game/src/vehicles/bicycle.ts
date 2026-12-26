/** Đồng Quê: step-through city bicycle with a woven basket, a padded seat over the rear wheel and a big white chain case. */
import { Kit, type V3 } from '../world/kit.ts';
import * as C from './cycle.ts';
import { lerp, mix3, Net } from './body.ts';
import { BLACK, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, badge, bolt, type Box, cross, curve, low, pair, pw, side, sub, unit, whole } from './parts.ts';
import type { Built, Seat } from './types.ts';
import { round, spring, sweep, turned } from './wave.ts';

const RW = .303, FZ = -.5225, RZ = .5225, H = C.head((20.4 * Math.PI) / 180, [0, .7, -.292]);
/** Middle of the cranks, their length, how far out the pedals sit, and turns of the wheel for one of theirs. */
const CRANK = { at: [0, .25, .111] as V3, arm: .155, x: .14, gear: 2.2 };
const seat: Seat = { hip: [0, .925, .29], hands: [[.27, 1.024, -.135], [-.27, 1.024, -.135]], feet: [[.13, .264, .046], [-.13, .264, .356]], lean: .06, door: [-.55, 0, .2] };
export const BICYCLE = { wheels: [[0, RW, FZ], [0, RW, RZ]] as V3[], radius: [RW, RW] as [number, number], seat, ratio: 1 };

const { S, FRAME, CHROME, V, rod, pod } = C, VINYL = (k: Kit) => on(k, Z.accent, 0xffffff, .74), CANE = (k: Kit) => on(k, Z.plain, 0x7c3c2e, .88), WHITE = (k: Kit) => on(k, Z.plain, 0xe4e6e8, .26, .15);

/** Broad tube from the head down to the cranks; the name follows its side. */
const MAIN = new Net([[S(-.292, .676), S(-.256, .654), S(-.212, .597), S(-.172, .537), S(-.13, .467), S(-.082, .387), S(-.036, .328), S(.02, .291), S(.066, .274), S(.111, .25)]]);
const TALL = [.024, .025, .026, .0265, .026, .0245, .023, .022, .0215, .021];
/** Spot on it: along, degrees round from the right-hand side upward, and how far off. */
const tubeAt = (t: number, deg: number, off = 0): V3 => {
  const c = MAIN.at(0, t), d = unit(sub(MAIN.at(0, Math.min(9, t + .05)), MAIN.at(0, Math.max(0, t - .05)))), up = cross(d, [1, 0, 0]), n = up[1] < 0 ? ([-up[0], -up[1], -up[2]] as V3) : up, a = (deg * Math.PI) / 180; return add(add(c, [1, 0, 0], Math.cos(a) * (.0185 + off)), n, Math.sin(a) * (lerp(TALL[Math.floor(t)], TALL[Math.floor(t) + 1], t % 1) + off));
};
/** Point on a circle round an axle, degrees from the top toward the rear. */
const arc = (z: number, r: number, deg: number, x = 0): V3 => { const a = (deg * Math.PI) / 180; return [x, RW + Math.cos(a) * r, z + Math.sin(a) * r]; };

// --- lettering ----------------------------------------------------------------------------------------------------------------------
const CELL = { name: [.002, .002, .7, .22], case: [.002, .24, .5, .32], since: [.52, .24, .998, .29] } satisfies Record<string, Box>;
/** Joined handwriting: strokes of curves over a base line, and the width of each letter. */
const HAND: Record<string, [number, string]> = {
  T: [20, 'M-6 -14C-5 -20 2 -20 9 -18.5C14 -17.5 18 -18 21 -21M10 -18C7 -9 9 4 2 5C-4 5 -5 0 -1 -2'], h: [11, 'M-1 -5C2 -12 5 -22 3 -22C0 -22 1 -8 1 0M1 -5C3 -10 8 -12 8 -7L8 -2C8 0 10 0 12 -3'], o: [11, 'M7 -9C3 -11 1 -8 1 -5C1 -1 3 0 5 0C8 0 9 -3 9 -5C9 -8 7 -10 5 -9M8 -8C9 -6 10 -7 12 -8'],
  D: [20, 'M8 -19C7 -11 6 -5 3 0M1 -17C16 -25 23 -3 0 0M2 -10L12 -11'], Q: [18, 'M9 -19C-2 -18 -2 0 7 0C17 0 18 -19 8 -19M8 -5C11 -5 13 1 18 -1'], u: [11, 'M1 -10C-1 -2 3 2 8 -5M9 -10L8.8 -2C9 0 11 0 12 -3'], 'ồ': [11, 'M7 -9C3 -11 1 -8 1 -5C1 -1 3 0 5 0C8 0 9 -3 9 -5C9 -8 7 -10 5 -9M8 -8C9 -6 10 -7 12 -8M2 -13L5 -15.5L8 -13M7 -19L10 -16.5'],
  'ê': [11, 'M1 -4C8 -5 9 -10 5 -10C0 -10 0 0 5 0C8 0 10 -2 12 -3M2 -13L5 -15.5L8 -13'], 'ả': [11, 'M9 -8C6 -11 1 -9 1 -5C1 0 6 1 8 -4M9 -10L9 -2C9 0 11 0 12 -3M3 -16C5 -19 9 -17 6 -13'],
  n: [11, 'M1 -9L1 0M1 -5C3 -10 8 -12 8 -7L8 -2C8 0 10 0 12 -3'], g: [11, 'M9 -8C6 -11 1 -9 1 -5C1 0 6 1 8 -4M9 -10L8.6 5C8 10 2 10 0 6M8.8 2C10 0 11 -1 12 -3'], a: [11, 'M9 -8C6 -11 1 -9 1 -5C1 0 6 1 8 -4M9 -10L9 -2C9 0 11 0 12 -3'], t: [9, 'M5 -18L4 -3C4 0 7 0 10 -4M0 -11L9 -12'],
  ' ': [7, ''],
};
function hand(g: CanvasRenderingContext2D, t: string, ink: string, pen: number) { g.strokeStyle = ink; g.lineWidth = pen; g.lineCap = g.lineJoin = 'round'; g.save(); g.transform(1, 0, -.22, 1, 0, 0); for (const c of t) { const [w, d] = HAND[c]; if (d) g.stroke(new Path2D(d)); g.translate(w, 0); } g.restore(); }
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const cell = (b: Box, w: number, f: (h: number) => void) => { g.save(); g.beginPath(); g.rect(b[0] * size, b[1] * size, (b[2] - b[0]) * size, (b[3] - b[1]) * size); g.clip(); g.translate(b[0] * size, b[1] * size); const k = ((b[2] - b[0]) * size) / w; g.scale(k, k); f(((b[3] - b[1]) * size) / k); g.restore(); };
  cell(CELL.name, 114, h => { g.translate(13, h - 11); hand(g, 'Dồng Quê', pale ? '#5b3423' : '#eef0f1', 2.5); });
  cell(CELL.case, 150, h => { g.translate(8, h - 9); g.scale(.92, .8); hand(g, 'Thong thả', '#4a4d50', 1.2); });
  cell(CELL.since, 100, h => { g.fillStyle = pale ? '#5b3423' : '#e2e4e6'; g.font = `700 ${h * .82}px sans-serif`; g.textBaseline = 'middle'; g.fillText('ĐI ĐỒNG ĐI CHỢ', 2, h * .54, 96); });
}

// --- the bicycle --------------------------------------------------------------------------------------------------------------------
export function bicycle(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(91), glass = K(92), st = K(93), fine = detail > .6; frame(k, fine); saddles(k, fine);
  st.pushM(H.inv); steering(st, fine); st.pop();
  const D = K(94); D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .45 });
  for (const s of [1, -1]) D.sheet(low(D) ? 12 : 30, low(D) ? 5 : 10, (u, v) => { const p = tubeAt(lerp(4.35, .95, s > 0 ? u : 1 - u), lerp(64, -52, v), .0014); return [p[0] * s, p[1], p[2]]; }, { flip: true, uv: (u, v) => [lerp(CELL.name[0], CELL.name[2], u), lerp(CELL.name[1], CELL.name[3], v)] });
  badge(D, CELL.case, (u, v) => S(lerp(.432, .3, u), lerp(.3375, .3155, v), .0755), 1, 1);
  // small letters down the seat tube
  for (const s of [1, -1]) D.sheet(3, whole(D, 3), (u, v) => { const c = mix3(S(.2305, .583), S(.212, .532), u), a = lerp(.75, -.75, v) * s, d = unit(S(-.105, -.289)), n = cross(d, [1, 0, 0]); return add(add(c, [1, 0, 0], s * Math.cos(a) * .0174), n, -Math.sin(a) * .0174); }, { flip: s < 0, uv: (u, v) => [lerp(CELL.since[0], CELL.since[2], u), lerp(CELL.since[1], CELL.since[3], v)] });
  const w = [K(96), K(97)]; C.wheel(w[0], { ...WHEEL, hub: .017, end: .05 }); C.wheel(w[1], { ...WHEEL, hub: .022, end: .062 });
  const c = K(98), p = K(99); cranks(c, fine); C.pedal(p, VINYL, { reflect: 0xf0f1f2 });
  return { body: k, glass, stand: legs(K(90)), steer: { kit: st, at: H.at, axis: H.axis }, wheel: w, crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}

const WHEEL = { r: RW, tyre: .0165, reflect: true };
/** Mudguard over part of a wheel, `a`..`b` in degrees, with its wire stays. */
function guard(k: Kit, z: number, a: number, b: number, w: number, stay: number, x: number) {
  C.guard(WHITE(k), z, RW, .3185, a, b, w);
  CHROME(k); pair(k, () => rod(k, arc(z, .311, stay, w), S(z, RW, x), .0019)); BLACK(k).cyl(arc(z, .318, stay, 0), arc(z, .324, stay, 0), .004, .004, 8);
}

function frame(k: Kit, fine: boolean) {
  const n = V(k); FRAME(k); sweep(k, Array.from({ length: 10 }, (_, i) => MAIN.at(0, i)), TALL, Array(10).fill(.0185), [1, 0, 0], low(k) ? 8 : 20, 3, 1);
  sweep(k, [S(-.083, .4145), S(-.02, .4035), S(.05, .3985), S(.11, .3985), S(.165, .4055)], Array(5).fill(.0195), Array(5).fill(.0165), [1, 0, 0], n, 3, 1);
  k.cyl(S(.111, .25), S(.247, .629), .0165, .0165, n, true); k.cyl(S(-.323, .616), S(-.2745, .7465), .0185, .0185, n, true); k.cyl([-.036, .25, .111], [.036, .25, .111], .0225, .0225, n, true);
  pair(k, () => {
    k.tube(curve([S(.243, .606, .014), S(.262, .584, .03), S(.32, .5215, .048), S(.505, .322, .072)], k), .0085, low(k) ? 5 : 8, true); k.tube(curve([S(.115, .262, .03), S(.2, .268, .038), S(.3, .271, .056), S(.51, .285, .07)], k), .0095, low(k) ? 5 : 8, true);
    k.tube(curve([S(.283, .561, .037), S(.35, .602, .052), S(.402, .632, .06), S(.43, .6385, .062), S(.56, .636, .062), S(.7, .633, .06)], k), .006, low(k) ? 5 : 8, true); rod(k, S(.67, .632, .06), S(.5, .334, .078), .006);
    k.box(.005, .052, .034, .072, .303, .512, { b: .002 });
  });
  rod(k, S(.7, .633, -.062), S(.7, .633, .062), .006); rod(k, S(.5, .637, -.062), S(.5, .637, .062), .005); rod(k, S(.3, .545, -.044), S(.3, .545, .044), .007);
  on(k, Z.plain, 0xf0f1f2, .4); for (const t of [.095, .13]) { const p = mix3(S(.247, .629), S(.111, .25), t); k.cyl(p, add(p, unit(S(-.136, -.379)), .0035), .0169, .0169, n, false); }
  CHROME(k); k.cyl(S(.2475, .634), S(.29, .766), .0125, .0125, n); k.cyl(S(.244, .6205), S(.2495, .637), .0205, .0205, n); k.box(.03, .01, .014, .012, .637, .222, { b: .002 }); k.beam([.026, .637, .222], [.03, .631, .28], .006, .008, { b: .002 });
  k.cyl(S(-.2745, .7465), S(-.266, .769), .0205, .0165, n); k.cyl(S(-.3265, .607), S(-.323, .616), .02, .0205, n);
  // rear wheel: mudguard, reflector, skirt guard
  guard(k, RZ, -84, 82, .026, 78, .066); BLACK(k, .5).box(.05, .03, .03, 0, .533, .75, { b: .004, r: [.72, 0, 0] }); on(k, Z.plain, 0xb50d18, .12, .1).box(.05, .05, .018, 0, .5385, .769, { b: .003, r: [.72, 0, 0] });
  on(k, Z.plain, 0xb7b3ac, .25, .1); const m = fine ? 16 : 6; for (let i = 0; i < m; i++) { const t = i / (m - 1), a = lerp(-1, -76, t), w = Math.sin(t * Math.PI) * .012; pair(k, () => k.tube(curve([arc(RZ, .292, a, .036), add(arc(RZ, .235, a - 3, .056), [0, w, 0]), add(arc(RZ, .175, lerp(-22, -58, t), .062), [0, -w * .5, 0]), arc(RZ, .13, lerp(-38, -52, t), .064)], k), .0024, 4)); }
  pair(k, () => { k.tube(curve([0, -26, -52, -78].map(a => arc(RZ, .294, a, .036)), k), .0026, 5); }); BLACK(k, .4); pair(k, () => { const p = arc(RZ, .13, -45, .068); k.cyl(add(p, [-.008, 0, 0]), p, .0095, .0095, 10); });
  // chain case with its opening, chain, drum brake, foot rests
  WHITE(k); pod(k, round([[.492, .3085], [.476, .338], [.4, .342], [.28, .3425], [.16, .3385], [.1, .333], [.055, .311], [.03, .268], [.034, .22], [.066, .182], [.108, .17], [.152, .187], [.188, .23], [.24, .262], [.31, .289], [.4, .2985], [.478, .301]], low(k) ? 1 : 2), .056, .0735, .004);
  BLACK(k, .6); turned(k, .25, .111, [[.034, .072], [.034, .0742], [.0001, .0742]], fine ? 28 : 14); on(k, Z.plain, 0x4b4e52, .45, .6); k.tube([S(.17, .197, .06), S(.33, .228, .06), S(.505, .262, .058)], .0032, 5); k.tube([S(.2, .262, .06), S(.5, .33, .06)], .0032, 5); turned(k, RW, RZ, [[.036, .056], [.036, .06], [.012, .062]], 18);
  CHROME(k); turned(k, RW, RZ, [[.046, .046], [.047, .058], [.035, .063], [.012, .065]], fine ? 24 : 12, -1); k.beam([-.07, RW, RZ], [-.066, .275, .36], .012, .004, { b: .001 }); pair(k, () => { k.cyl([.06, RW, RZ], [.086, RW, RZ], .0075, .0075, 6); k.beam([.074, .282, .45], [.112, .285, .45], .012, .008, { b: .002 }); });
  VINYL(k); pair(k, () => k.box(.024, .078, .03, .115, .317, .4505, { b: .005 }));
  BLACK(k, .5); k.tube(curve([S(-.318, .702, -.024), S(-.285, .625, -.026), S(-.225, .522, -.018), S(-.16, .432, -.006), S(-.07, .315, .006), S(.03, .243, .01), S(.12, .222, .02), S(.3, .25, -.05), S(.38, .28, -.066)], k), .0026, 5);
}

/** Saddle with its springs, and the pad over the rear wheel. */
function saddles(k: Kit, fine: boolean) {
  // along it: top line and lower edge
  const top = new Net([[S(.163, .826, .0004), S(.166, .834, .012), S(.176, .846, .024), S(.2, .852, .031), S(.235, .853, .038), S(.275, .853, .055), S(.315, .8545, .083), S(.355, .857, .1), S(.39, .857, .102), S(.41, .849, .088), S(.419, .836, .055), S(.424, .824, .0004)]]), foot = new Net([[S(.163, .826), S(.166, .819), S(.176, .811), S(.2, .804), S(.235, .793), S(.275, .776), S(.315, .765), S(.355, .772), S(.39, .782), S(.41, .792), S(.419, .806), S(.424, .824)]]);
  VINYL(k).sheet(whole(k, 22), whole(k, 20), (u, v) => { const a = top.at(0, v * 11), b = foot.at(0, v * 11), g = u * Math.PI * 2 - Math.PI / 2, c = Math.cos(g), s = Math.sin(g), mid = lerp(a[1], b[1], .42); return [pw(c, .8) * a[0], s > 0 ? mid + pw(s, .75) * (a[1] - mid) : mid + pw(s, .9) * (mid - b[1]), a[2]]; });
  CHROME(k); pair(k, () => { k.tube([S(.21, .79, .012), S(.28, .772, .022), S(.37, .765, .04)], .0033, 5); spring(k, S(.374, .742, .052), S(.374, .785, .052), .012, .0024, fine ? 3 : 2); k.tube([S(.29, .76, .012), S(.374, .742, .03), S(.374, .742, .06)], .0033, 5); }); k.box(.044, .02, .034, 0, .7655, .29, { b: .004, r: [-.3, 0, 0] });
  const P: [number, number][] = [[.001, .637], [.93, .638], [.985, .644], [1, .654], [1, .668], [.985, .672], [1, .678], [.985, .694], [.93, .706], [.001, .7115]];
  VINYL(k).sheet(whole(k, 26), whole(k, 9), (u, v) => { const a = u * Math.PI * 2, t = v * 9, i = Math.min(8, Math.floor(t)), r = lerp(P[i][0], P[i + 1][0], t - i), y = lerp(P[i][1], P[i + 1][1], t - i), z = .549 + pw(Math.sin(a), .42) * .1685 * r; return [pw(Math.cos(a), .42) * .082 * r * (1 - .1 * Math.max(0, (.45 - z) / .07)), y - (y > .69 ? Math.max(0, .42 - z) * .15 : 0), z]; }, { two: true });
  BLACK(k, .6).box(.13, .006, .3, 0, .636, .55, { b: .002 });
}

/** Angle at a share of the way round the basket's rim, so that the weave is even. */
const RING = (() => { const n = 400, at = (i: number) => { const a = (i / n) * Math.PI * 2; return [pw(Math.sin(a), .5) * .15, pw(Math.cos(a), .5) * .117]; }, s = [0]; for (let i = 1; i <= n; i++) { const p = at(i - 1), q = at(i); s.push(s[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); } return s.map(x => x / s[n]); })();
const ringAt = (u: number) => { let i = 0; const w = u - Math.floor(u), n = RING.length - 1; while (i < n - 1 && RING[i + 1] < w) i++; return ((i + (w - RING[i]) / (RING[i + 1] - RING[i])) / n) * Math.PI * 2; };
/** Wall of the basket: once round from the middle of the back, top to bottom. */
const basket = (u: number, v: number, off = 0): V3 => {
  const a = ringAt(u), z0 = lerp(-.303, -.372, v), z1 = lerp(-.578, -.566, v), z = (z0 + z1) / 2 + ((z0 - z1) / 2 + off) * pw(Math.cos(a), .5), t = (z0 - z) / (z0 - z1);
  return [pw(Math.sin(a), .5) * (lerp(.172, .128, v) + off), lerp(lerp(.888, .913, t), lerp(.62, .643, t), v), z];
};
function steering(k: Kit, fine: boolean) {
  const n = V(k); FRAME(k); pair(k, () => { sweep(k, [S(-.3275, .612, .034), S(-.3465, .541, .036), S(-.37, .47, .039), S(-.4075, .4, .043), S(-.4615, .342, .047), S(FZ, RW, .05)], [.0145, .0145, .013, .0115, .0095, .008], [.0125, .0125, .0115, .0105, .009, .008], [1, 0, 0], low(k) ? 6 : 10, 3, 1); k.box(.005, .03, .026, .05, RW, FZ, { b: .002 }); });
  k.tube(curve([S(-.328, .608, -.034), S(-.3265, .619, -.02), S(-.3255, .622, 0), S(-.3265, .619, .02), S(-.328, .608, .034)], k), .0135, n); rod(k, S(-.266, .769), S(-.2475, .82), .0115); CHROME(k); k.cyl(S(-.2475, .82), S(-.219, .8965), .0112, .0112, n); k.cyl(S(-.222, .889), S(-.253, .905), .012, .012, n); k.cyl([-.021, .907, -.2545], [.021, .907, -.2545], .0165, .0165, n); bolt(k, S(-.219, .8965), H.axis, .006, .005);
  const half: V3[] = [[.03, .908, -.2545], [.062, .918, -.258], [.1, .952, -.263], [.142, .995, -.264], [.18, 1.02, -.254], [.215, 1.026, -.228], [.246, 1.022, -.19], [.262, 1.018, -.15]], bar = [...half.slice().reverse().map(([x, y, z]): V3 => [-x, y, z]), [0, .907, -.2545] as V3, ...half]; k.tube(curve(bar, k), .0108, low(k) ? 6 : 10);
  const A: V3 = [.2465, 1.0215, -.188], B: V3 = [.287, 1.008, -.082], d = unit(sub(B, A));
  pair(k, () => {
    VINYL(k).cyl(A, B, .0152, .0152, n); if (fine) for (let i = 0; i < 9; i++) { const p = add(A, d, .01 + i * .0108); k.cyl(p, add(p, d, .0012), .0158, .0158, n, false); } BLACK(k, .5).cyl(add(B, d, -.001), add(B, d, .011), .0168, .015, n); k.cyl(add(A, d, -.004), add(A, d, .002), .0165, .0165, n);
    VINYL(k); k.beam([.232, 1.024, -.206], [.212, .97, -.243], .016, .022, { b: .004 }); STEEL(k, .22, 0xd5d8da); sweep(k, [[.213, .974, -.24], [.232, .966, -.208], [.252, .95, -.172], [.264, .926, -.148], [.268, .907, -.14]], [.0055, .006, .006, .0055, .004], [.003, .0032, .0032, .003, .003], [1, 0, 0], 8, 2); VINYL(k).cyl([.199, .972, -.243], [.225, .972, -.243], .0075, .0075, 8);
  });
  // bell, basket, its rods, brake
  CHROME(k); k.push(-.172, 1.0365, -.256, 0, .15, 0); k.lathe([[.001, 0], [.026, 0], [.0265, .004], [.022, .013], [.012, .018], [.001, .0195]], fine ? 22 : 12); k.lathe([[.012, -.012], [.012, 0]], 10); k.pop(); k.beam([-.15, 1.04, -.252], [-.128, 1.036, -.23], .008, .004, { b: .001 });
  // open weave: flat canes in and out between upright ones
  CANE(k); const ribs = fine ? 40 : 20, rows = fine ? 13 : 8, gap = fine ? .3 : .22; for (let i = 0; i < rows; i++) k.sheet(ribs * 2, 1, (u, v) => basket(u, (i + gap / 2 + v * (1 - gap)) / rows, Math.cos(u * ribs * Math.PI + i * Math.PI) * .0026), { two: true });
  on(k, Z.plain, 0x6b3226, .88); for (let i = 0; i < ribs; i++) k.beam(basket((i + .5) / ribs, 0), basket((i + .5) / ribs, 1), .006, .003, { b: 0 }); CANE(k); k.sheet(8, 6, (u, v) => { const t = Math.abs(v * 2 - 1); return [(u * 2 - 1) * .126 * Math.pow(1 - Math.pow(t, 5), .3), lerp(.622, .643, v), lerp(-.374, -.564, v)]; }, { two: true, thick: .003 });
  CANE(k); for (const [v, r] of [[0, .0052], [1, .004]]) k.tube(Array.from({ length: fine ? 57 : 25 }, (_, i) => basket(i / (fine ? 56 : 24), v, .001)), r, fine ? 6 : 4);
  STEEL(k, .35, 0x8e9296); pair(k, () => rod(k, S(FZ, RW, .058), S(-.525, .634, .085), .0026)); k.tube([S(-.27, .776, -.02), S(-.318, .782, -.05), S(-.33, .783, 0), S(-.318, .782, .05), S(-.27, .776, .02)], .0028, 5);
  guard(k, FZ, 101, -5, .025, 86, .056);
  CHROME(k); pair(k, () => k.beam([.03, .602, -.355], [.036, .525, -.385], .009, .012, { b: .002 })); k.cyl([-.03, .6, -.355], [.03, .6, -.355], .005, .005, 8); BLACK(k, .6); pair(k, () => { k.box(.012, .012, .046, .02, .563, -.385, { b: .003, r: [-.45, 0, 0] }); k.cyl([.05, RW, FZ], [.064, RW, FZ], .0075, .007, 6); });
  BLACK(k, .5); for (const s of [1, -1]) k.tube(curve([[s * .21, .972, -.25], [s * .17, 1.0, -.31], [s * .1, .99, -.325], [s * .03, .93, -.31], [s * .02, .82, -.292], ...((s > 0 ? [[.02, .7, -.334], [.012, .612, -.357]] : [[-.024, .75, -.301], [-.024, .702, -.318]]) as V3[])], k), .0026, 5);
}

/** Cranks and chain ring, drawn round their axle: right one forward, left one back. */
function cranks(k: Kit, fine: boolean) {
  CHROME(k); turned(k, 0, 0, [[.0335, .0735], [.0335, .0775], [.026, .0785], [.0255, .0745]], fine ? 28 : 14); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.beam([.076, 0, 0], [.076, Math.cos(a) * .029, Math.sin(a) * .029], .003, .009, { b: 0 }); }
  C.arms(k, CRANK.arm, [.0835, .0885], WHITE);
}
/** Wire stand round the rear wheel, let down. The bicycle leans a little to the left on it. */
function legs(k: Kit): NonNullable<Built['stand']> {
  const g = (x: number) => -RW + .006 - x * Math.tan(.13); CHROME(k); k.tube(curve([[-.076, 0, 0], [-.08, -.09, .07], [-.1, -.2, .155], [-.13, g(-.13) + .018, .215], [-.145, g(-.145), .25], [-.12, g(-.12), .272], [-.06, g(-.06) + .02, .262], [0, g(0) + .024, .258], [.06, g(.06) + .02, .262], [.12, g(.12), .272], [.145, g(.145), .25], [.13, g(.13) + .018, .215], [.1, -.2, .155], [.08, -.09, .07], [.076, 0, 0]], k), .0042, low(k) ? 5 : 8);
  for (const s of [1, -1]) k.box(.004, .05, .03, s * .078, -.012, .01, { b: .0015 }); return { kit: k, at: [0, RW, RZ], axis: [1, 0, 0], fold: -.75 };
}
