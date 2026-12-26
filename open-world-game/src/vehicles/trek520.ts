/** Trek 520: steel touring bicycle, drop bar, racks front and rear with four bags and a rolled mat, disc brakes. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { ALLOY, arms, cable, chain, CHROME, cog, DARK, FRAME, oval, pedal, pod, rod, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, crest, diamond, fork, plan, rails, saddle, sheet, TONE, turning } from './diamond.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, badge, type Box, curve, low, pair, sideStand } from './parts.ts';
import type { Built, Seat } from './types.ts';
import { round } from './wave.ts';

const P = plan({ r: .352, base: 1.054, bb: .276, stay: .45, seat: 73.5, head: 71.5, tube: .53, rake: .052, fork: .408, ht: .155 });
const CRANK = { at: [0, P.bb, P.bz] as V3, arm: .17, x: .130, gear: 2.6 }, RING = .089, COG = .0365, LINE = .045, CLAMP = P.ax(P.top + .046, 0, .088);
/** Points of the drop bar on the right, out from the clamp. */
const BAR: V3[] = [[0, 0, 0], [.120, 0, 0], [.178, -.002, -.006], [.204, -.006, -.034], [.212, -.012, -.074], [.216, -.036, -.104], [.220, -.080, -.106], [.223, -.116, -.080], [.225, -.128, -.040], [.226, -.130, .012]].map(([x, y, z]) => [x, CLAMP[1] + y, CLAMP[2] + z] as V3);
const HOOD: V3 = [.214, CLAMP[1] + .012, CLAMP[2] - .104];
const seat: Seat = { hip: [0, .940, .270], hands: [[HOOD[0], HOOD[1] + .012, HOOD[2] + .012], [-HOOD[0], HOOD[1] + .012, HOOD[2] + .012]], feet: [[.120, P.bb + .014, P.bz - .080], [-.120, P.bb + .014, P.bz + .260]], lean: .66, door: [-.55, 0, .15] };
export const TREK520 = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1 };

const TAPE = TONE(0x19191b, .78), CLOTH = (k: Kit) => on(k, Z.accent, 0xffffff, .72), STRAP = TONE(0x202123, .85), FLASH = (k: Kit) => on(k, Z.plain, 0xe8ebec, .25, .2);
const WHEEL: WheelSpec = { r: P.r, tyre: .0190, deep: .020, half: .0130, rim: k => on(k, Z.plain, 0x1c1d1f, .36, .4), spokes: 36, hub: .0180, flange: .029, end: .050, shell: DARK, disc: [-.036, .080] };
const CELL = { name: [0, 0, .7, .22], num: [.72, 0, 1, .12], crest: [.72, .16, 1, .44], bag: [0, .26, .5, .38] } satisfies Record<string, Box>;
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const ink = pale ? '#1b1c1e' : '#f1f2f2', text = (t: string, x: number, y: number, h: number, w: number, c = ink) => { g.fillStyle = c; g.font = `italic 900 ${h}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, x, y, w); };
  sheet(g, size, CELL.name, 200, h => { g.translate(100, h * .54); g.scale(1.5, 1); text('ĐƯỜNG DÀI', 0, 0, h * .7, 128); }); sheet(g, size, CELL.num, 80, h => text('520', 40, h * .54, h * .9, 74));
  sheet(g, size, CELL.crest, 100, h => { g.fillStyle = ink; g.beginPath(); g.moveTo(8, 8); g.lineTo(92, 8); g.lineTo(84, h * .72); g.lineTo(50, h - 6); g.lineTo(16, h * .72); g.closePath(); g.fill(); text('Đ', 48, h * .46, h * .62, 60, pale ? '#f1f2f2' : '#1b1c1e'); });
  sheet(g, size, CELL.bag, 160, h => { g.fillStyle = '#eef0f0'; g.fillRect(0, h * .4, 160, h * .2); });
}
/** Roll-top bag on one side: outline from the side at its widest, thickness from `x0` to `x1`. */
function bag(k: Kit, z0: number, z1: number, y0: number, y1: number, x0: number, x1: number, cut = 0) {
  const z = (t: number) => lerp(z0, z1, t), m = low(k) ? 1 : 2, h = y1 - y0; CLOTH(k); pod(k, round([[z(.10 + cut), y0 + .004], [z(.5), y0], [z(.90), y0 + .004], [z(.985), y0 + h * .12], [z(1), y0 + h * .5], [z(.985), y1 - .004], [z(.5), y1], [z(.015), y1 - .004], [z(0 + cut * .3), y0 + h * .5], [z(.015 + cut), y0 + h * .12]], m), x0, x1, .020);
  const X = (x0 + x1) / 2, w = (x1 - x0) * .30; k.cyl([X, y1 + .020, z(.05)], [X, y1 + .020, z(.95)], w * .62, w * .62, V(k), true); k.box((x1 - x0) * .62, .030, (z1 - z0) * .92, X, y1 + .002, z(.5), { b: .008 }); STRAP(k); for (const t of [.05, .95]) k.cyl([X, y1 + .020, z(t) - .004], [X, y1 + .020, z(t) + .004], w * .78, w * .78, V(k), true);
  k.beam([x1 + .001, y1 - .012, z(.5)], [x1 + .001, y0 + h * .16, z(.5)], .003, .0245, { b: 0 }); k.beam([x1 - .004, y1 + .034, z(.5)], [x1 + .001, y1 - .014, z(.5)], .003, .0245, { b: 0 }); k.beam([X, y1 + .020 + w * .8, z(.5)], [x1 - .004, y1 + .034, z(.5)], .003, .0245, { b: 0 }); k.box(.008, .030, .034, x1 + .003, y0 + h * .62, z(.5), { b: .002 }); k.beam([x0 - .002, y1 - .035, z(.06)], [x0 - .002, y1 - .035, z(.94)], .016, .008, { b: .002 }); if (!low(k)) { FLASH(k); k.cyl([x1 - .001, y0 + h * .30, z(.76)], [x1 + .0012, y0 + h * .30, z(.76)], .019, .019, 18, true); }
}

export function trek520(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(361), st = K(362), D = K(363), n = V(k), fine = !low(k), BLK = (q: Kit) => on(q, Z.plain, 0x1b1c1e, .5, .3);
  diamond(k, P, { down: .0180, top: .0150, seat: .0152, head: .0188, cs: .0100, ss: .0082, rear: .068, drop: [.026, .028] }, FRAME);
  const tip = P.up(.578); DARK(k); k.cyl(P.up(P.tube), tip, .0136, .0136, n, true); k.cyl(P.up(P.tube - .010), P.up(P.tube + .008), .0186, .0186, n, true); k.box(.030, .010, .012, 0, P.up(P.tube)[1] - .003, P.up(P.tube)[2] + .021, { b: .002 }); k.cyl(P.up(.562), P.up(.584), .0165, .0150, n, true);
  rails(k, .128, .872, .275, tip); saddle(k, .128, .872, .275, TONE(0x1c1b1c, .70), undefined, 1.04);
  // bottles on the down tube and the seat tube
  const bottle = (a: V3, b: V3, c: number) => { on(k, Z.plain, c, .42); k.cyl(a, b, .0365, .0365, fine ? 18 : 10, true); const t = (q: number): V3 => [0, lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; BLK(k); k.cyl(t(1), t(1.10), .0350, .0290, fine ? 18 : 10, true); k.cyl(t(1.10), t(1.20), .0110, .0100, 10, true); k.cyl(t(-.02), t(.03), .0385, .0385, fine ? 18 : 10, true); if (fine) { ALLOY(k); for (const q of [.28, .62]) k.cyl(t(q), t(q + .018), .0388, .0388, 18, false); } }, U = (t: number): V3 => { const a = P.up(0), b = P.ax(P.fork + .034); return [0, lerp(a[1], b[1], t) + .046, lerp(a[2], b[2], t) + .040]; };
  bottle(U(.27), U(.54), 0xd9dcdd); const v = P.up(.15), u = P.up(.30); bottle([0, v[1] + .016, v[2] - .056], [0, u[1] + .016, u[2] - .056], 0x33373b);
  // gears: cassette side, derailleur, cables
  chain(k, [P.bz, P.bb, RING], [P.RZ, P.r, COG], LINE, fine ? 0x85888b : 0x65686b); BLK(k); k.beam([.066, P.r - .012, P.RZ + .006], [.062, P.r - .072, P.RZ + .012], .018, .012, { b: .004 }); k.beam([LINE + .010, P.r - .068, P.RZ + .006], [LINE + .010, P.r - .150, P.RZ - .040], .015, .004, { b: .001 }); for (const [y, z] of [[.076, .002], [.142, -.036]]) k.cyl([LINE - .003, P.r - y, P.RZ + z], [LINE + .012, P.r - y, P.RZ + z], .0145, .0145, 12, true);
  BLACK(k, .5); cable(k, [P.ax(P.top - .05, .024, .02), S(-.240, .640, .022), S(-.080, .440, .020), S(P.bz - .02, P.bb - .026, .014), S(.200, .280, .034), S(.440, .318, .060), S(P.RZ + .035, .300, .070), S(P.RZ + .026, .285, .066)], .0025); cable(k, [P.ax(P.top - .05, -.024, .02), S(-.240, .640, -.022), S(-.080, .440, -.020), S(P.bz - .02, P.bb - .026, -.014), S(.200, .290, -.034), S(.400, .340, -.058)], .0025);
  BLK(k); k.box(.020, .046, .034, -.052, P.r + .054, P.RZ - .056, { b: .005, r: [-.75, 0, 0] });
  // rear rack, bags, mat across the top, lamp
  const Y = .752; BLK(k); pair(k, () => { k.tube(curve([S(.255, Y - .016, .020), S(.330, Y, .046), S(.420, Y, .058), S(.700, Y, .058), S(.742, Y, .040), S(.748, Y, .001)], k), .0052, low(k) ? 5 : 8, true); for (const z of [.430, .545, .680]) rod(k, S(z, Y, .058), S(P.RZ + .004 + (z - .545) * .12, P.r + .030, .076), .0048); rod(k, S(.440, .620, .067), S(.655, .620, .067), .0042); rod(k, S(.330, Y - .002, .046), P.up(P.tube - .035, .014), .0045); }); k.box(.062, .004, .330, 0, Y + .001, .560, { b: .001 }); for (const z of [.400, .560, .720]) rod(k, S(z, Y, -.057), S(z, Y, .057), .0040);
  pair(k, () => bag(k, .432, .735, .388, .716, .084, .226, .16)); on(k, Z.plain, 0x4c5a4a, .85); const M: V3 = [0, Y + .062, .560]; k.cyl([-.215, M[1], M[2]], [.215, M[1], M[2]], .0600, .0600, fine ? 26 : 12, true); on(k, Z.plain, 0x39453a, .9); for (const x of [-.2155, .2155]) if (fine) for (const r of [.046, .030, .014]) k.cyl([x - .0006, M[1], M[2]], [x + .0006, M[1], M[2]], r, r, 20, false); STRAP(k); for (const x of [-.120, .120]) k.cyl([x - .010, M[1], M[2]], [x + .010, M[1], M[2]], .0618, .0618, fine ? 26 : 12, false);
  BLK(k); k.box(.060, .034, .014, 0, Y - .014, .752, { b: .004 }); on(k, Z.plain, 0xb50d18, .14, .1); k.box(.052, .026, .008, 0, Y - .014, .7605, { b: .003 });
  turning(st, P, () => {
    fork(st, P, FRAME, { r: .0152, crown: .384, wide: .039, end: .054, bend: .45 }); DARK(st); for (const [a, b, r] of [[P.fork - .011, P.fork - .001, .0195], [P.top + .001, P.top + .011, .0200], [P.top + .0115, P.top + .0275, .0175]]) st.cyl(P.ax(a), P.ax(b), r, r * .97, n, true); st.cyl(P.ax(P.top + .028), P.ax(P.top + .064), .0182, .0182, n, true); st.cyl(P.ax(P.top + .064), P.ax(P.top + .068), .0165, .0150, n, true);
    st.cyl(P.ax(P.top + .046, 0, .012), P.ax(P.top + .046, 0, .074), .0152, .0145, n, false); st.cyl([-.022, CLAMP[1], CLAMP[2]], [.022, CLAMP[1], CLAMP[2]], .0205, .0205, n, true); st.cyl([-.070, CLAMP[1], CLAMP[2]], [.070, CLAMP[1], CLAMP[2]], .0145, .0145, n, false);
    const path = curve(BAR.map((p, i): V3 => i ? p : [.066, p[1], p[2]]), st); pair(st, () => { TAPE(st); st.tube(path, .0158, low(st) ? 6 : 12, true); if (fine) for (let i = 2; i < path.length - 1; i++) st.tube([path[i], [lerp(path[i][0], path[i + 1][0], .14), lerp(path[i][1], path[i + 1][1], .14), lerp(path[i][2], path[i + 1][2], .14)]], .0164, 12, true); const e = BAR[9]; BLK(st); st.cyl(e, add(e, [0, 0, .008]), .0164, .0140, n, true);
      // hoods and levers
      TAPE(st); oval(st, [[HOOD[0] - .001, HOOD[1] - .006, HOOD[2] + .034], [HOOD[0], HOOD[1] + .002, HOOD[2] + .004], [HOOD[0], HOOD[1] + .006, HOOD[2] - .030], [HOOD[0], HOOD[1] + .030, HOOD[2] - .052], [HOOD[0], HOOD[1] + .042, HOOD[2] - .054]], [.0135, .0155, .0160, .0145, .0080], [.0150, .0190, .0205, .0165, .0090]); DARK(st); st.beam([HOOD[0], HOOD[1] + .012, HOOD[2] - .056], [HOOD[0] + .003, HOOD[1] - .055, HOOD[2] - .058], .016, .009, { b: .003 }); st.beam([HOOD[0] + .003, HOOD[1] - .053, HOOD[2] - .058], [HOOD[0] + .009, HOOD[1] - .118, HOOD[2] - .030], .013, .008, { b: .003 }); });
    BLACK(st, .5); pair(st, () => { cable(st, [[HOOD[0] - .012, HOOD[1] + .012, HOOD[2] - .036], [.160, HOOD[1] + .022, HOOD[2] - .070], [.080, HOOD[1] - .020, HOOD[2] - .050], [.030, P.top + .20, CLAMP[2] + .012], P.ax(P.top - .05, .024, .026)], .0025); }); cable(st, [[-.080, HOOD[1] - .020, HOOD[2] - .050], [-.040, .800, -.420], [-.046, .690, -.420], [-.050, .540, -.452], [-.058, .420, -.490]], .0025); BLK(st); st.box(.020, .046, .034, -.056, P.r + .062, P.FZ + .040, { b: .005, r: [.45, 0, 0] });
    // front rack with its two smaller bags, lamp
    BLK(st); const F = .728; pair(st, () => { st.tube(curve([S(-.430, F, .001), S(-.436, F, .040), S(-.470, F, .056), S(-.620, F, .056), S(-.655, F, .040), S(-.662, F, .001)], st), .0048, low(st) ? 5 : 8, true); for (const z of [-.490, -.600]) rod(st, S(z, F, .056), S(P.FZ + (z + .545) * .1, P.r + .024, .064), .0044); rod(st, S(-.625, .600, .060), S(-.430, .600, .060), .0040); }); for (const z of [-.480, -.545, -.610]) rod(st, S(z, F, -.055), S(z, F, .055), .0036); rod(st, S(-.440, F, 0), P.ax(P.fork + .005, 0, .012), .0050);
    pair(st, () => bag(st, -.650, -.415, .372, .628, .074, .186)); BLK(st); st.box(.050, .040, .030, 0, F + .024, -.648, { b: .008 }); FLASH(st); st.box(.040, .030, .006, 0, F + .024, -.665, { b: .003 });
  });
  const w0 = K(364), w1 = K(365), c = K(366), p = K(367); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .0190, end: .064 }); STEEL(w1, .32, 0xa5a9ad); for (let i = 0; i < (fine ? 8 : 3); i++) { const t = i / (fine ? 7 : 2); cog(w1, 0, 0, lerp(.062, .024, t), Math.round(lerp(32, 12, t)), lerp(.033, .056, t), .0018, .016); } w1.cyl([.030, 0, 0], [.058, 0, 0], .0172, .0172, 14, true);
  BLACK(c, .34); cog(c, 0, 0, RING, 44, LINE, .0030, .072); cog(c, 0, 0, .066, 32, LINE - .008, .0026, .054); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + .5; DARK(c); c.beam([LINE + .012, Math.cos(a) * .014, Math.sin(a) * .014], [LINE + .004, Math.cos(a) * .076, Math.sin(a) * .076], .007, .019, { b: .002 }); if (fine) { CHROME(c); c.cyl([LINE + .002, Math.cos(a) * .072, Math.sin(a) * .072], [LINE + .009, Math.cos(a) * .072, Math.sin(a) * .072], .0042, .0042, 6); } }
  arms(c, CRANK.arm, [.062, .080], DARK, [.0122, .0068]); pedal(p, DARK, { w: .090, l: .074, reflect: fine ? 0xd98a1c : undefined });
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 }); const mix = (a: V3, b: V3, t: number): V3 => [0, lerp(a[1], b[1], t), lerp(a[2], b[2], t)], low0 = P.up(0), lug = P.ax(P.fork + .034); along(D, CELL.name, mix(low0, lug, .58), mix(low0, lug, .92), .0180, 60, -56); const top = P.up(P.tube - .026), end = P.ax(P.top - .028); along(D, CELL.num, mix(top, end, .10), mix(top, end, .24), .0150, 44, -36); crest(D, CELL.crest, P.ax(P.fork + .066), P.ax(P.fork + .112), .0188);
  for (const s of [1, -1]) badge(D, CELL.bag, (q, t) => { const z = lerp(.500, .690, s > 0 ? 1 - q : q); return S(z, lerp(.450, .425, t), s * .2272); }, 1, 1);
  return { body: k, glass: K(368), stand: sideStand(K(369), S(P.bz + .080, P.bb - .002, -.032), -.170, .260, [0, .12, 1]), steer: { kit: st, at: P.steer.at, axis: P.steer.axis }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
