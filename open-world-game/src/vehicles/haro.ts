/** Haro Downtown: BMX for the street. 20-inch wheels, high bar, low saddle, four pegs, one gear and one brake. */
import { Matrix4 } from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { mix3 } from './body.ts';
import { arms, cable, cog, DARK, FRAME, grips, pedal, rod, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, caliper, crest, diamond, fork, plan, rails, saddle, sheet, TONE, turning } from './diamond.ts';
import { belt, levers, stem, wide } from './gears.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, type Box, curve, low, pair, sideStand, sub, unit } from './parts.ts';
import type { Built, Seat } from './types.ts';

const P = plan({ r: .258, base: .955, bb: .294, stay: .352, seat: 70, head: 75, tube: .215, rake: .032, fork: .318, ht: .115 });
const CRANK = { at: [0, P.bb, P.bz] as V3, arm: .17, x: .128, gear: 2.78 }, RING = .0525, COG = .0195, LINE = .046, FOOT = P.ax(P.top + .031), U = P.steer.axis, C = add(add(FOOT, U, .012), [0, 0, -.052]);
/** A place on the bar: across, up and back from the clamp. */
const B = (x: number, up: number, back = 0): V3 => add(add(C, U, up), [x, 0, back]);
const IN = B(.222, .226, .012), END = B(.362, .237, .044), HAND = mix3(IN, END, .52);
const seat: Seat = { hip: [0, .775, .285], hands: [[HAND[0], HAND[1] + .004, HAND[2]], [-HAND[0], HAND[1] + .004, HAND[2]]], feet: [[.12, P.bb + .014, P.bz - .08], [-.12, P.bb + .014, P.bz + .26]], lean: .3, door: [-.55, 0, .15] };
export const HARO = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1 };

const BLK = TONE(0x18191b, .42, .3), PEG = (k: Kit) => STEEL(k, .3, 0xa4a8ac);
const WHEEL: WheelSpec = { r: P.r, tyre: .0295, deep: .02, half: .0165, rim: k => on(k, Z.accent, 0xffffff, .4, .2), spokes: 36, hub: .0165, flange: .03, end: .05, shell: DARK, knobs: [6, 52, .0018], wire: .0012 };
const CELL = { name: [0, 0, 1, .22], model: [0, .24, .6, .34], crest: [.66, .24, 1, .6], bar: [0, .37, .6, .47] } satisfies Record<string, Box>;
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const ink = pale ? '#17181a' : '#f3f4f4', cut = pale ? '#f3f4f4' : '#17181a'; g.strokeStyle = ink;
  sheet(g, size, CELL.name, 400, h => wide(g, 'HARO', 18, h * .1, 356, h * .8, 25, 12, .16)); g.fillStyle = ink;
  sheet(g, size, CELL.model, 240, h => { g.font = `italic 900 ${h * .82}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('DOWNTOWN', 120, h * .54, 226); });
  sheet(g, size, CELL.crest, 100, h => { g.beginPath(); g.arc(50, h / 2, 44, 0, Math.PI * 2); g.fill(); g.strokeStyle = cut; g.lineWidth = 3; g.beginPath(); g.arc(50, h / 2, 38, 0, Math.PI * 2); g.stroke(); wide(g, 'H', 28, h / 2 - 22, 42, 44, 26, 0, .14); });
  g.strokeStyle = '#f3f4f4'; sheet(g, size, CELL.bar, 240, h => wide(g, 'HARO', 40, h * .12, 160, h * .76, 24, 12, .16));
}

/** Steel tube over the end of an axle to stand and slide on, open at its outer end. */
function peg(k: Kit, [x, y, z]: V3) { const m = low(k) ? 8 : 18; k.push(x, y, z, 0, 0, -Math.PI / 2); k.lathe([[.004, 0], [.0185, 0], [.0195, .003], [.0195, .108], [.0185, .111], [.0152, .111], [.0152, .02], [.004, .02]], m); k.pop(); }
/** Tips the nose up by `a` about a line across at height `y` and `z`. */
const tilted = (y: number, z: number, a: number) => new Matrix4().makeTranslation(0, y, z).multiply(new Matrix4().makeRotationX(a)).multiply(new Matrix4().makeTranslation(0, -y, -z));

export function haro(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(401), st = K(402), D = K(403), n = V(k);
  diamond(k, P, { down: .0208, top: .0186, seat: .0168, head: .0232, cs: .0112, ss: .0092, rear: .058, drop: [.018, .026] }, FRAME); FRAME(k);
  // gusset behind the head tube, brace over the low saddle tube
  const a = P.up(0), b = P.ax(P.fork + .034), t0 = P.up(P.tube - .018), t1 = P.ax(P.top - .026); k.beam(add(mix3(b, a, .06), [0, 0, 0]), add(mix3(t1, t0, .16), [0, 0, 0]), .006, .05, { b: .002 });
  const tip = P.up(.3); DARK(k); k.cyl(P.up(P.tube), tip, .0132, .0132, n, true); BLK(k); k.cyl(P.up(P.tube - .008), P.up(P.tube + .013), .0205, .0205, n, true); k.box(.03, .012, .012, 0, P.up(P.tube)[1], P.up(P.tube)[2] + .024, { b: .002 });
  rails(k, .175, .655, .235, tip, DARK); k.pushM(tilted(.655, .29, .13)); saddle(k, .17, .66, .24, TONE(0x1b1b1c, .74), undefined, .98); k.pop();
  belt(k, [[P.bz, P.bb, RING, 1], [P.RZ, P.r, COG, 1]], LINE); BLK(k); pair(k, () => k.cyl([.036, P.bb, P.bz], [.044, P.bb, P.bz], .0215, .0205, n, true));
  // brake under the stays, its cable along the top tube
  const A = S(P.RZ, P.r), T = P.up(P.tube - .02), out = unit(sub(T, A)), at = add(A, out, P.r + .016); caliper(k, at, out, .066, [0, out[2], -out[1]], BLK); BLACK(k, .5); cable(k, [add(t1, [.022, .03, .01]), add(mix3(t1, t0, .1), [.0215, -.004, 0]), add(mix3(t1, t0, .85), [.0215, -.004, 0]), add(at, [.022, .02, -.014])], .0026);
  PEG(k); pair(k, () => peg(k, [.068, P.r, P.RZ]));
  turning(st, P, () => {
    fork(st, P, FRAME, { r: .0168, crown: .296, wide: .044, end: .058, bend: .3 }); BLK(st); for (const [u, v, r] of [[P.fork - .004, P.fork + .002, .0236], [P.top - .002, P.top + .010, .0236]]) st.cyl(P.ax(u), P.ax(v), r, r * .97, n, true); st.cyl(P.ax(P.top + .010), P.ax(P.top + .054), .0165, .0165, n, true); stem(st, FOOT, U, C, .0205, BLK);
    const paint = TONE(0x1b1c1e, .34, .35), half = curve([B(0, 0), B(.045, 0), B(.076, .004), B(.093, .030), B(.112, .082), B(.150, .192), B(.166, .216), B(.196, .224, .006), IN, END], st); paint(st); st.tube([...half.map(([x, y, z]): V3 => [-x, y, z]).reverse(), ...half], .0111, low(st) ? 6 : 12, true); rod(st, B(-.137, .154), B(.137, .154), .0095);
    grips(st, IN, END, .0158, TONE(0x141415, .85), 16); BLK(st); pair(st, () => st.cyl(END, add(END, [.007, 0, .0015]), .0172, .0165, n, true)); levers(st, B(.196, .2245, .006), [1, .08, .2], BLK, .08, false);
    BLACK(st, .5); cable(st, [B(.166, .206, -.034), B(.10, .16, -.066), B(.055, .02, -.075), P.ax(P.top + .01, .05, .05), add(t1, [.022, .03, .01])], .0026); PEG(st); pair(st, () => peg(st, [.068, P.r, P.FZ]));
  });
  const w0 = K(404), w1 = K(405), c = K(406), p = K(407); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .019, end: .052 }); STEEL(w1, .3, 0x9da1a5); cog(w1, 0, 0, COG, 9, LINE, .003, .008); DARK(w1); w1.cyl([.03, 0, 0], [LINE + .003, 0, 0], .0165, .0155, 14, true);
  on(c, Z.accent, 0xffffff, .36, .25); cog(c, 0, 0, RING, 25, LINE, .0045, .012); BLK(c); for (let i = 0; i < 5; i++) { const q = (i / 5) * Math.PI * 2; c.cyl([LINE + .0015, Math.cos(q) * .028, Math.sin(q) * .028], [LINE + .0032, Math.cos(q) * .028, Math.sin(q) * .028], .0075, .0075, low(c) ? 6 : 14, true); } arms(c, CRANK.arm, [.062, .080], BLK, [.0125, .0098]); pedal(p, BLK, { w: .098, l: .092, platform: true });
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 }); along(D, CELL.name, mix3(a, b, .26), mix3(a, b, .76), .0208, 58, -46); along(D, CELL.model, mix3(t0, t1, .3), mix3(t0, t1, .7), .0186, 40, -30); crest(D, CELL.crest, P.ax(P.fork + .032), P.ax(P.fork + .082), .0232, 68);
  return { body: k, glass: K(408), stand: sideStand(K(409), S(P.bz + .16, P.bb - .02, -.045), -.17, .26, [0, .1, 1]), steer: { kit: st, at: P.steer.at, axis: U }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
