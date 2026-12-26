/** Trek Marlin 5: aluminium mountain bicycle with a sprung fork, 29-inch knobbly tyres, disc brakes and nine gears. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3 } from './body.ts';
import { arms, cable, cog, DARK, FRAME, grips, oval, pedal, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, crest, diamond, plan, rails, saddle, sheet, TONE, turning } from './diamond.ts';
import { bar, belt, cassette, clamp, levers, mech, stem } from './gears.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, type Box, curve, low, pair, sideStand } from './parts.ts';
import type { Built, Seat } from './types.ts';

const TRAVEL = .1, P = plan({ r: .366, base: 1.163, bb: .308, stay: .438, seat: 73.6, head: 66.5, tube: .435, rake: .046, fork: .508, ht: .1 });
const CRANK = { at: [0, P.bb, P.bz] as V3, arm: .17, x: .134, gear: 1.9 }, RING = .0606, LINE = .050, COG = .034, LEG = .063;
const FOOT = P.ax(P.top + .038), C = add(P.ax(P.top + .048), [0, .006, -.066]), GRIP: V3 = [.236, C[1] + .021, C[2] + .012], END: V3 = [.362, C[1] + .024, C[2] + .036];
const seat: Seat = { hip: [0, .985, .335], hands: [[.302, C[1] + .022, C[2] + .024], [-.302, C[1] + .022, C[2] + .024]], feet: [[.124, P.bb + .014, P.bz - .08], [-.124, P.bb + .014, P.bz + .26]], lean: .62, door: [-.6, 0, .15] };
export const MARLIN = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1 };

const RIM = (k: Kit) => on(k, Z.plain, 0x18191b, .4, .35), BLK = TONE(0x17181a, .5, .25), SATIN = TONE(0x1d1e20, .36, .35);
const WHEEL: WheelSpec = { r: P.r, tyre: .0295, deep: .021, half: .0155, rim: RIM, spokes: 32, hub: .0165, flange: .029, end: .050, shell: DARK, knobs: [5, 58, .0036], disc: [-.041, .080], wire: .001 };
const CELL = { name: [0, 0, 1, .27], model: [0, .29, .5, .38], crest: [.6, .29, 1, .62], fork: [0, .4, .5, .47] } satisfies Record<string, Box>;
/** The maker's upright block letters, 0..1 wide and high. */
const TREK: [number, string][] = [[.92, 'M0 0H.92V.26H.6V1H.3V.26H0Z'], [.9, 'M0 0H.56C.98 0 .98 .6 .64 .64L.94 1H.6L.36 .68H.29V1H0ZM.29 .24V.45H.5C.62 .45 .62 .24 .5 .24Z'], [.8, 'M0 0H.78V.23H.29V.385H.72V.6H.29V.77H.8V1H0Z'], [.98, 'M0 0H.29V.37L.6 0H.95L.55 .46L.98 1H.62L.29 .58V1H0Z']];
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const ink = pale ? '#1b1c1e' : '#eef0f1', word = (t: string, x: number, y: number, h: number, w: number, c = ink) => { g.fillStyle = c; g.font = `700 ${h}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, x, y, w); };
  sheet(g, size, CELL.name, 400, h => { const H = h * .86, W = H * 1.02; let x = (400 - TREK.reduce((a, q) => a + q[0] * W + 9, -9)) / 2; g.fillStyle = ink; for (const [w, d] of TREK) { g.save(); g.translate(x, (h - H) / 2); g.scale(W, H); g.fill(new Path2D(d), 'evenodd'); g.restore(); x += w * W + 9; } });
  sheet(g, size, CELL.model, 160, h => word('MARLIN 5', 80, h * .54, h * .72, 150)); sheet(g, size, CELL.fork, 160, h => word('SUNTOUR XCT', 80, h * .54, h * .72, 152, '#c9cccf'));
  sheet(g, size, CELL.crest, 100, h => { g.fillStyle = ink; g.beginPath(); g.moveTo(14, 4); g.lineTo(86, 4); g.lineTo(80, h * .68); g.lineTo(50, h - 4); g.lineTo(20, h * .68); g.closePath(); g.fill(); g.fillStyle = pale ? '#eef0f1' : '#1b1c1e'; g.fillRect(28, h * .2, 44, h * .11); g.fillRect(43, h * .2, 14, h * .5); });
}

export function marlin(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(381), st = K(382), leg = K(383), D = K(384), fine = !low(k), n = V(k);
  // hydroformed main tubes round the plain ones
  diamond(k, P, { down: .015, top: .013, seat: .0168, head: .0232, cs: .0125, ss: .0086, rear: .071, drop: [.05, .028] }, FRAME); FRAME(k);
  const a = P.up(0), b = P.ax(P.fork + .032), t0 = P.up(P.tube - .05), t1 = P.ax(P.top - .03); oval(k, [0, .1, .3, .6, .82, 1].map(t => mix3(a, b, t)), [.027, .0255, .0245, .0245, .023, .0205], [.021, .0265, .0295, .0295, .0285, .027], .86);
  oval(k, [0, .12, .5, .8, 1].map(t => mix3(t0, t1, t)), [.0165, .0175, .0185, .0195, .0195], [.0145, .0165, .0175, .0205, .022], .86); k.beam(add(mix3(t0, a, .06), [0, 0, -.004]), add(mix3(t0, t1, .16), [0, -.012, 0]), .009, .012, { b: .002 });
  // post, clamp, saddle
  const tip = P.up(.6); SATIN(k); k.cyl(P.up(P.tube), tip, .0137, .0137, n, true); k.cyl(P.up(P.tube - .012), P.up(P.tube + .009), .0205, .0205, n, true); k.box(.026, .012, .012, 0, P.up(P.tube)[1] - .003, P.up(P.tube)[2] + .024, { b: .002 });
  rails(k, .185, .918, .27, tip, DARK); saddle(k, .185, .918, .27, TONE(0x1a1a1b, .72)); on(k, Z.accent, 0xffffff, .6); pair(k, () => k.beam([.052, .922, .41], [.03, .915, .3], .002, .005, { b: 0 }));
  // drive train
  const g: [number, number] = [P.RZ + .012, P.r - .083], t: [number, number] = [P.RZ - .022, P.r - .158]; belt(k, [[P.bz, P.bb, RING, 1], [t[0], t[1], .019, 1], [g[0], g[1], .019, -1], [P.RZ, P.r, COG, 1]], LINE); mech(k, [P.RZ, P.r], g, t, LINE, .079);
  clamp(k, S(P.RZ - .045, P.r + .068, -.041), [0, .55, -.6], BLK); BLACK(k, .5);
  cable(k, [P.ax(P.top - .055, .026, .02), mix3(b, a, .1), mix3(b, a, .22)].map((p, i): V3 => i ? [.024, p[1] + .02, p[2]] : p), .0026); cable(k, [S(P.RZ - .12, P.r - .025, .072), S(P.RZ + .04, P.r - .03, .096), S(P.RZ + .05, P.r - .075, .09), S(g[0] + .012, g[1] + .004, .07)], .0026); cable(k, [S(P.RZ - .15, P.r + .13, -.05), S(P.RZ - .09, P.r + .1, -.056), S(P.RZ - .055, P.r + .075, -.05)], .0026);
  turning(st, P, () => {
    // crown with its two tubes; the lower legs below ride up them
    const f = P.rake; SATIN(st); oval(st, [P.ax(.482, -LEG, f), P.ax(.488, -.045, f - .004), P.ax(.496, 0, f * .55), P.ax(.488, .045, f - .004), P.ax(.482, LEG, f)], [.022, .021, .024, .021, .022], [.0165, .017, .016, .017, .0165], .8); pair(st, () => { SATIN(st); st.cyl(P.ax(.462, LEG, f), P.ax(.506, LEG, f), .0192, .0185, n, true); STEEL(st, .12, 0xcfd3d6); st.cyl(P.ax(.3, LEG, f), P.ax(.465, LEG, f), .014, .014, n, false); on(st, Z.plain, 0x2a62a8, .4); st.cyl(P.ax(.506, LEG, f), P.ax(.514, LEG, f), .0125, .0115, 12, true); }); SATIN(st); st.cyl(P.ax(.49), P.ax(P.fork), .0215, .0232, n, true);
    DARK(st); for (const [u, v, r] of [[P.top, P.top + .012, .0236], [P.top + .012, P.top + .018, .0195]]) st.cyl(P.ax(u), P.ax(v), r, r * .97, n, true); st.cyl(P.ax(P.top + .018), P.ax(P.top + .064), .0165, .0165, n, true); stem(st, FOOT, P.steer.axis, C, .0165, SATIN);
    bar(st, curve([[0, C[1], C[2]], [.05, C[1], C[2]], [.105, C[1] + .012, C[2] + .001], [.15, C[1] + .019, C[2] + .003], GRIP, END], st), .0112, SATIN); grips(st, GRIP, END, .0162, TONE(0x161617, .85), 12); SATIN(st); pair(st, () => { st.cyl(GRIP, add(GRIP, [.008, 0, .0015]), .0178, .0178, n); st.cyl(add(END, [-.006, 0, -.001]), add(END, [.003, 0, 0]), .0178, .0165, n); });
    levers(st, [.196, C[1] + .02, C[2] + .007], [1, .02, .2], BLK); BLK(st); st.box(.034, .018, .03, .172, C[1] + .004, C[2] + .012, { b: .005 }); st.beam([.176, C[1] - .004, C[2] + .02], [.196, C[1] - .008, C[2] + .036], .012, .005, { b: .002 });
    BLACK(st, .5); cable(st, [[.158, C[1] + .008, C[2] - .036], [.1, C[1] + .018, C[2] - .078], [.03, C[1] - .012, C[2] - .062], P.ax(P.top + .012, .032, .034), P.ax(P.top - .055, .026, .022)], .0026); cable(st, [[-.158, C[1] + .008, C[2] - .036], [-.11, C[1] + .012, C[2] - .085], [-.05, C[1] - .06, C[2] - .07], P.ax(.47, -.06, f + .03), P.ax(.36, -LEG - .016, f + .012)], .0026);
  });
  turning(leg, P, () => {
    const f = P.rake; pair(leg, () => { SATIN(leg); oval(leg, [.362, .35, .25, .12, .035, .004].map(q => P.ax(q, LEG + (q < .06 ? -.004 : 0), f)), [.0188, .0188, .0182, .0185, .02, .017], [.0188, .0185, .018, .0178, .0155, .011], 1); BLACK(leg); leg.cyl(P.ax(.361, LEG, f), P.ax(.367, LEG, f), .0165, .0155, n, true); });
    SATIN(leg); oval(leg, [P.ax(.34, -LEG, f + .012), P.ax(.372, -.054, f + .022), P.ax(.402, -.03, f + .026), P.ax(.41, 0, f + .027), P.ax(.402, .03, f + .026), P.ax(.372, .054, f + .022), P.ax(.34, LEG, f + .012)], [.013, .0125, .012, .012, .012, .0125, .013], [.007, .0065, .006, .006, .006, .0065, .007], .8); DARK(leg); leg.cyl([-.082, P.r, P.FZ], [.082, P.r, P.FZ], .0062, .0062, 10, true);
    clamp(leg, P.ax(.066, -.041, f - .046), [0, .9, .5], BLK); leg.beam(P.ax(.04, -.058, f - .012), P.ax(.045, -.045, f - .04), .008, .014, { b: .002 }); leg.beam(P.ax(.105, -.058, f - .012), P.ax(.1, -.045, f - .04), .008, .014, { b: .002 }); BLACK(leg, .5); cable(leg, [P.ax(.36, -LEG - .016, f + .012), P.ax(.22, -LEG - .021, f), P.ax(.12, -LEG - .018, f - .02), P.ax(.09, -.05, f - .048)], .0026);
  });
  const w0 = K(385), w1 = K(386), c = K(387), p = K(388); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .018, end: .066 }); cassette(w1, 9, .0935, .0225, .034, .062);
  BLACK(c, .4); cog(c, 0, 0, RING, 30, LINE, .003, .048); DARK(c); for (let i = 0; i < 4; i++) { const q = (i / 4) * Math.PI * 2 + .78; c.beam([LINE + .01, Math.cos(q) * .012, Math.sin(q) * .012], [LINE + .003, Math.cos(q) * .052, Math.sin(q) * .052], .006, .016, { b: .002 }); } arms(c, CRANK.arm, [.066, .084], SATIN, [.0135, .0072]); pedal(p, BLK, { w: .094, l: .082, platform: true });
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 }); along(D, CELL.name, mix3(a, b, .3), mix3(a, b, .8), [.0246, .0296], 52, -40, .0016); along(D, CELL.model, mix3(t0, t1, .42), mix3(t0, t1, .72), [.0195, .019], 40, -34, .0014); crest(D, CELL.crest, P.ax(P.fork + .03), P.ax(P.fork + .08), .0232);
  return { body: k, glass: K(389), stand: sideStand(K(380), S(P.RZ - .15, P.bb + .02, -.05), -.2, .07, [0, .16, 1]), steer: { kit: st, at: P.steer.at, axis: P.steer.axis }, fork: { kit: leg, travel: TRAVEL }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
