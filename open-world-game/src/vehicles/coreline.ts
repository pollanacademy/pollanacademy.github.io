/** State Core-Line: single speed on a slim steel frame, deep coloured rims, bullhorn bar, nothing on it that it does not need. */
import { Kit, type V3 } from '../world/kit.ts';
import { ALLOY, arms, cable, chain, CHROME, cog, DARK, FRAME, pedal, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, caliper, crest, diamond, fork, plan, rails, saddle, sheet, TONE, turning } from './diamond.ts';
import { BLACK, on, Z } from './paint.ts';
import { add, type Box, curve, low, pair, sideStand } from './parts.ts';
import type { Built, Seat } from './types.ts';

const P = plan({ r: .342, base: .975, bb: .286, stay: .405, seat: 74.5, head: 73, tube: .5, rake: .043, fork: .386, ht: .115 });
const CRANK = { at: [0, P.bb, P.bz] as V3, arm: .165, x: .125, gear: 2.875 }, RING = .093, COG = .0323, LINE = .044, CLAMP = P.ax(P.top + .032, 0, .070);
const seat: Seat = { hip: [0, .934, .275], hands: [[.196, CLAMP[1] + .012, CLAMP[2] - .11], [-.196, CLAMP[1] + .012, CLAMP[2] - .11]], feet: [[.115, P.bb + .014, P.bz - .075], [-.115, P.bb + .014, P.bz + .255]], lean: .80, door: [-.55, 0, .15] };
export const CORELINE = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1 };

const RIM = (k: Kit) => on(k, Z.accent, 0xffffff, .24, .1), HIDE = TONE(0x1b1b1d, .72);
const WHEEL: WheelSpec = { r: P.r, tyre: .0145, deep: .041, half: .0108, rim: RIM, spokes: 32, cross: .95, wire: .001, hub: .0165, flange: .031, end: .05, shell: ALLOY };
const CELL = { name: [0, 0, 1, .12], crest: [0, .14, .2, .4], steel: [.24, .14, .7, .22] } satisfies Record<string, Box>;
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const ink = pale ? '#17181a' : '#f2f3f3', text = (t: string, x: number, y: number, h: number, w: number, weight = 800) => { g.font = `${weight} ${h}px "Arial Narrow", Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, x, y, w); };
  sheet(g, size, CELL.name, 330, h => { g.fillStyle = ink; text('STATE BICYCLE CO.', 165, h * .52, h * .62, 318); });
  sheet(g, size, CELL.crest, 100, h => { g.fillStyle = ink; g.lineWidth = 4; g.strokeStyle = ink; g.beginPath(); g.moveTo(10, 10); g.lineTo(90, 10); g.lineTo(90, h * .62); g.quadraticCurveTo(86, h * .84, 50, h - 8); g.quadraticCurveTo(14, h * .84, 10, h * .62); g.closePath(); g.stroke(); text('STATE', 50, h * .34, 25, 68); text('BICYCLE CO.', 50, h * .56, 11, 66, 700); });
  sheet(g, size, CELL.steel, 150, h => { g.fillStyle = ink; text('CORE-LINE', 75, h * .54, h * .6, 140); });
}

export function coreline(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(301), st = K(302), D = K(303), n = V(k), fine = !low(k);
  diamond(k, P, { down: .0172, top: .0144, seat: .0146, head: .0178, cs: .0095, ss: .0078, rear: .062, drop: [.022, .026] }, FRAME);
  // seat post, saddle, chain
  const T = (.862 - P.bb) / Math.sin(74.5 * Math.PI / 180), tip = P.up(T - .058); DARK(k).cyl(P.up(P.tube), tip, .0136, .0136, n, true); k.cyl(P.up(P.tube - .010), P.up(P.tube + .007), .0178, .0178, n, true); k.box(.030, .010, .012, 0, P.up(P.tube)[1] - .003, P.up(P.tube)[2] + .020, { b: .002 }); k.cyl(P.up(T - .072, 0), P.up(T - .048, 0), .0165, .0150, n, true);
  rails(k, .140, .862, .272, tip); saddle(k, .140, .862, .272, HIDE); chain(k, [P.bz, P.bb, RING], [P.RZ, P.r, COG], LINE, fine ? 0x85888b : 0x6a6d70); DARK(k).cyl([-.045, P.bb, P.bz], [.040, P.bb, P.bz], .0185, .0185, n, true);
  // fork, stem, bullhorn bar, front brake
  turning(st, P, () => {
    fork(st, P, FRAME, { r: .0148, crown: .366, wide: .035, end: .052, bend: .75 }); BLACK(st, .5); for (const [a, b, r] of [[P.top + .001, P.top + .011, .0195], [P.top + .0115, P.top + .0165, .0172]]) st.cyl(P.ax(a), P.ax(b), r, r * .96, n, true); st.cyl(P.ax(P.fork - .011), P.ax(P.fork - .001), .0185, .0185, n, true);
    DARK(st).cyl(P.ax(P.top + .017), P.ax(P.top + .049), .0180, .0180, n, true); st.cyl(P.ax(P.top + .049), P.ax(P.top + .053), .0165, .0150, n, true); st.cyl(P.ax(P.top + .032, 0, .012), P.ax(P.top + .032, 0, .056), .0150, .0145, n, false); st.cyl([-.023, CLAMP[1], CLAMP[2]], [.023, CLAMP[1], CLAMP[2]], .0205, .0205, n, true);
    const half: V3[] = [[.06, 0, 0], [.13, 0, 0], [.170, -.003, -.008], [.190, -.008, -.034], [.195, -.006, -.070], [.197, .004, -.115], [.199, .022, -.160]].map(([x, y, z]) => [x, CLAMP[1] + y, CLAMP[2] + z] as V3);
    DARK(st).cyl([-.065, CLAMP[1], CLAMP[2]], [.065, CLAMP[1], CLAMP[2]], .0130, .0130, n, false); const path = curve(half, st);
    pair(st, () => { HIDE(st); st.tube(path, .0156, low(st) ? 6 : 12, true); if (fine) for (let i = 2; i < path.length - 1; i++) st.tube([add(path[i], [0, 0, 0]), add(path[i], [(path[i + 1][0] - path[i][0]) * .16, (path[i + 1][1] - path[i][1]) * .16, (path[i + 1][2] - path[i][2]) * .16])], .0162, 12, true); BLACK(st, .4).cyl(half[6], add(half[6], [.0005, .0035, -.008]), .0162, .0135, n, true); });
    const at = P.ax(.366, 0, .019), dir: V3 = P.steer.axis; caliper(st, at, dir, .054, [0, dir[2], -dir[1]]);
    // brake lever beside the clamp, its cable
    DARK(st); st.cyl([.088, CLAMP[1], CLAMP[2]], [.104, CLAMP[1], CLAMP[2]], .0190, .0190, n, true); st.box(.022, .016, .022, .096, CLAMP[1] - .006, CLAMP[2] - .022, { b: .004 }); ALLOY(st); st.beam([.092, CLAMP[1] - .010, CLAMP[2] - .032], [.150, CLAMP[1] - .016, CLAMP[2] - .048], .012, .006, { b: .002 }); BLACK(st, .5); cable(st, [[.086, CLAMP[1] - .002, CLAMP[2] - .024], [.050, CLAMP[1] + .012, CLAMP[2] - .046], [.024, CLAMP[1] - .040, CLAMP[2] - .040], [.040, at[1] + .075, at[2] - .020], [.050, at[1] + .034, at[2] - .014]], .0025);
  });
  const w0 = K(304), w1 = K(305), c = K(306), p = K(307); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .0185, end: .060 }); ALLOY(w1); cog(w1, 0, 0, COG, 16, LINE, .0025, .018); w1.cyl([.030, 0, 0], [LINE + .004, 0, 0], .0185, .0185, 14, true);
  BLACK(c, .34); cog(c, 0, 0, RING, 46, LINE, .0034, .074); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + .3; DARK(c).beam([LINE + .010, Math.cos(a) * .014, Math.sin(a) * .014], [LINE + .004, Math.cos(a) * .078, Math.sin(a) * .078], .006, .014, { b: .002 }); if (fine) CHROME(c).cyl([LINE + .002, Math.cos(a) * .078, Math.sin(a) * .078], [LINE + .0085, Math.cos(a) * .078, Math.sin(a) * .078], .0042, .0042, 6); }
  arms(c, CRANK.arm, [.060, .076], DARK, [.0118, .0066]); pedal(p, DARK, { w: .086, l: .068, reflect: fine ? 0xd98a1c : undefined });
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 }); along(D, CELL.name, P.up(0).map((v, i) => v + (P.ax(P.fork + .034)[i] - v) * .30) as V3, P.up(0).map((v, i) => v + (P.ax(P.fork + .034)[i] - v) * .78) as V3, .0172); crest(D, CELL.crest, P.ax(P.fork + .034), P.ax(P.fork + .082), .0178);
  const top = P.up(P.tube - .022), end = P.ax(P.top - .026); along(D, CELL.steel, top.map((v, i) => v + (end[i] - v) * .08) as V3, top.map((v, i) => v + (end[i] - v) * .30) as V3, .0144, 40, -28);
  return { body: k, glass: K(308), stand: sideStand(K(309), S(P.bz + .075, P.bb - .004, -.030), -.165, .235, [0, .12, 1]), steer: { kit: st, at: P.steer.at, axis: P.steer.axis }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
