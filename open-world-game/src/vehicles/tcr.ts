/** Giant TCR Advanced: carbon road racer. Sloping compact frame, deep black rims, drop bar, two rings and twelve cogs, disc brakes. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3 } from './body.ts';
import { arms, cable, cog, DARK, FRAME, oval, pedal, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, crest, diamond, plan, rails, saddle, sheet, TONE, turning } from './diamond.ts';
import { belt, cassette, clamp, drops, HOODS, mech, stem, wide } from './gears.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, type Box, low, pair, sideStand } from './parts.ts';
import type { Built, Seat } from './types.ts';

const P = plan({ r: .339, base: .985, bb: .272, stay: .405, seat: 73, head: 73, tube: .455, rake: .045, fork: .376, ht: .125 });
const CRANK = { at: [0, P.bb, P.bz] as V3, arm: .17, x: .124, gear: 2.9 }, RING = .1005, COG = .0325, LINE = .0455, FOOT = P.ax(P.top + .034), C = add(FOOT, [0, .013, -.1]), HAND = HOODS(C);
const seat: Seat = { hip: [0, .957, .285], hands: [HAND, [-HAND[0], HAND[1], HAND[2]]], feet: [[.114, P.bb + .014, P.bz - .08], [-.114, P.bb + .014, P.bz + .26]], lean: .9, door: [-.55, 0, .15] };
export const TCR = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1 };

const COAL = TONE(0x17181a, .3, .15), BLK = TONE(0x18191b, .42, .3), TAPE = TONE(0x17171a, .8);
const WHEEL: WheelSpec = { r: P.r, tyre: .0142, deep: .04, half: .0118, rim: k => on(k, Z.plain, 0x131416, .3, .2), spokes: 24, cross: .8, wire: .001, hub: .0165, flange: .027, end: .046, shell: DARK, disc: [-.036, .074] };
const CELL = { name: [0, 0, 1, .16], model: [0, .18, .5, .28], adv: [.5, .18, 1, .26], crest: [.72, .3, 1, .56], cup: [0, .3, .6, .42] } satisfies Record<string, Box>;
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const ink = pale ? '#17181a' : '#f4f5f5', words = (c: Box, t: string, w: number, color: string, pen = 21) => { g.strokeStyle = color; sheet(g, size, c, 300, h => wide(g, t, (300 - w) / 2, h * .12, w, h * .76, pen, 14)); };
  words(CELL.name, 'CAOCAO', 270, ink); words(CELL.cup, 'CAOCAO', 220, '#f4f5f5');
  g.fillStyle = ink; sheet(g, size, CELL.model, 200, h => { g.font = `italic 900 ${h * .95}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('ĐUA', 100, h * .54, 150); }); sheet(g, size, CELL.adv, 200, h => { g.font = `600 ${h * .72}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('SIÊU NHẸ', 100, h * .54, 180); });
  sheet(g, size, CELL.crest, 100, h => { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(74, h * .26); g.bezierCurveTo(52, h * .08, 20, h * .2, 20, h * .5); g.bezierCurveTo(20, h * .8, 52, h * .92, 78, h * .74); g.lineTo(78, h * .52); g.lineTo(50, h * .52); g.stroke(); });
}

export function tcr(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(421), st = K(422), D = K(423), n = V(k), fine = !low(k);
  diamond(k, P, { down: .016, top: .012, seat: .0155, head: .0205, cs: .0098, ss: .0066, rear: .066, drop: [.03, .03] }, FRAME); FRAME(k);
  const a = P.up(0), b = P.ax(P.fork + .036), t0 = P.up(P.tube - .03), t1 = P.ax(P.top - .03), at = (p: V3, q: V3, r: number[]) => r.map(t => mix3(p, q, t));
  oval(k, at(a, b, [0, .1, .3, .6, .85, 1]), [.033, .031, .0285, .0275, .025, .022], [.026, .0295, .031, .0305, .031, .033], .62); oval(k, at(t0, t1, [0, .15, .5, .85, 1]), [.0145, .0155, .0175, .02, .021], [.0125, .0125, .014, .018, .022], .66);
  oval(k, at(a, P.up(P.tube), [0, .15, .5, .85, 1]), [.03, .0175, .0145, .0145, .0145], [.024, .0215, .0205, .0205, .0205], .85); oval(k, at(P.ax(P.fork), P.ax(P.top), [0, .25, .7, 1]), [.0245, .023, .0215, .021], [.0285, .0275, .026, .0245], .9);
  // aero post, saddle
  const tip = P.up(.575); COAL(k); oval(k, at(P.up(P.tube - .01), tip, [0, .4, .9, 1]), [.0118, .0118, .0118, .011], [.0175, .0175, .0165, .013], .9); BLK(k); k.beam(P.up(P.tube - .004), P.up(P.tube + .006), .032, .046, { b: .003 });
  rails(k, .148, .884, .255, tip, DARK); saddle(k, .148, .884, .255, TONE(0x18181a, .6), undefined, 1.02);
  // chain, derailleurs, rear brake
  const g: [number, number] = [P.RZ + .010, P.r - .070], t: [number, number] = [P.RZ - .008, P.r - .128]; belt(k, [[P.bz, P.bb, RING, 1], [t[0], t[1], .019, 1], [g[0], g[1], .019, -1], [P.RZ, P.r, COG, 1]], LINE); mech(k, [P.RZ, P.r], g, t, LINE, .074, BLK);
  const f = P.up(.128, .036); BLK(k); k.beam(P.up(.118, .014), P.up(.150, .030), .016, .02, { b: .003 }); for (const x of [.0405, .0515]) k.beam([x, f[1] - .012, f[2] - .046], [x, f[1] + .001, f[2] + .040], .0022, .02, { b: 0 }); k.beam([.046, f[1] + .012, f[2] + .01], [.046, f[1] + .012, f[2] - .02], .012, .003, { b: 0 });
  clamp(k, S(P.RZ - .062, P.r + .038, -.037), [0, .16, -1], BLK); BLACK(k, .5); cable(k, [S(P.RZ - .11, P.r - .018, .066), S(P.RZ + .03, P.r - .018, .092), S(P.RZ + .046, P.r - .06, .086), S(g[0] + .012, g[1] + .004, .066)], .0024);
  // bottle in its cage on the down tube
  const u = add(mix3(a, b, .30), [0, .056, .034]), v = add(mix3(a, b, .60), [0, .056, .034]), q = (s: number) => mix3(u, v, s); on(k, Z.accent, 0xffffff, .42); k.cyl(q(0), q(.86), .0365, .0365, fine ? 22 : 10, true); BLK(k); k.cyl(q(.86), q(.98), .0368, .0300, fine ? 22 : 10, true); k.cyl(q(.98), q(1.10), .0125, .0095, 12, true); COAL(k); for (const s of [.16, .56]) k.cyl(q(s), q(s + .05), .0378, .0378, fine ? 22 : 10, false); k.beam(add(q(0), [0, -.032, -.022]), add(q(.62), [0, -.032, -.022]), .02, .006, { b: .002 });
  turning(st, P, () => {
    // blades deep in the wind, from a crown that carries on the line of the head tube
    FRAME(st); const e = .052, w = .031; oval(st, [P.ax(.366, -w), P.ax(.381, -.018), P.ax(.386, 0), P.ax(.381, .018), P.ax(.366, w)], [.019, .023, .0245, .023, .019], [.02, .024, .027, .024, .02], .85);
    pair(st, () => { oval(st, [0, .2, .45, .7, .9, .985].map(s => P.ax(lerp(.378, 0, s), lerp(w, e, s ** 1.4), P.rake * Math.max(0, (s - .1) / .9) ** 1.5)), [.0125, .0118, .0105, .0092, .0085, .008], [.025, .0225, .0195, .0165, .0135, .011], .85); });
    BLK(st); st.cyl([-e - .012, P.r, P.FZ], [e + .010, P.r, P.FZ], .0068, .0068, 10, true); clamp(st, P.ax(.064, -.037, P.rake - .044), [0, .95, .3], BLK);
    COAL(st); for (const [l, m, r] of [[P.top, P.top + .009, .0225], [P.top + .009, P.top + .016, .0195]]) st.cyl(P.ax(l), P.ax(m), r, r * .95, n, true); st.cyl(P.ax(P.top + .016), P.ax(P.top + .058), .0165, .0165, n, true); stem(st, FOOT, P.steer.axis, C, .0165, COAL); drops(st, C, TAPE, COAL);
    BLACK(st, .5); pair(st, () => cable(st, [[.075, C[1] - .012, C[2] - .006], [.05, C[1] - .03, C[2] - .012], [.02, C[1] - .03, C[2] + .04], P.ax(P.top + .008, .010, .02)], .0026)); BLK(st); st.box(.046, .014, .072, 0, C[1] + .022, C[2] - .062, { b: .005 }); on(st, Z.plain, 0x26343a, .12); st.box(.034, .002, .048, 0, C[1] + .0295, C[2] - .066, { b: 0 }); BLK(st); st.beam([0, C[1] + .012, C[2] - .018], [0, C[1] + .014, C[2] - .05], .016, .006, { b: .002 });
  });
  const w0 = K(424), w1 = K(425), c = K(426), p = K(427); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .02, end: .062 }); cassette(w1, 12, .069, .0225, .031, .058);
  STEEL(c, .3, 0x54575b); cog(c, 0, 0, RING, 50, LINE, .003, .080); cog(c, 0, 0, .0687, 34, LINE - .0075, .0024, .057); BLK(c); for (const o of [.5, 1.2, 2.9, 3.6]) c.beam([LINE + .010, Math.cos(o) * .014, Math.sin(o) * .014], [LINE + .0035, Math.cos(o) * .086, Math.sin(o) * .086], .007, .021, { b: .002 });
  arms(c, CRANK.arm, [.060, .076], BLK, [.0135, .0078]); pedal(p, BLK, { w: .072, l: .078 });
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35 }); along(D, CELL.name, mix3(a, b, .28), mix3(a, b, .86), [.0282, .0311], 50, -42, .0016); along(D, CELL.model, mix3(t0, t1, .62), mix3(t0, t1, .86), [.0190, .0162], 44, -40, .0016); along(D, CELL.adv, mix3(t0, t1, .12), mix3(t0, t1, .48), [.0166, .0132], 36, -36, .0016); crest(D, CELL.crest, P.ax(P.fork + .044), P.ax(P.fork + .092), .0272, 40); along(D, CELL.cup, q(.2), q(.55), .0366, 40, -30, .0012);
  return { body: k, glass: K(428), stand: sideStand(K(429), S(P.RZ - .12, P.bb + .035, -.056), -.18, .22, [0, .1, 1]), steer: { kit: st, at: P.steer.at, axis: P.steer.axis }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
