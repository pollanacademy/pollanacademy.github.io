/** Phượng Hoàng: the old black roadster with a top bar, rod brakes, full chain case, sprung leather saddle, rear rack and dynamo lamp. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { arms, cable, chain, CHROME, cog, FRAME, guard, grips, oval, pedal, pod, rod, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, crest, diamond, fork, plan, saddle, sheet, TONE, turning } from './diamond.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, badge, type Box, curve, low, pair } from './parts.ts';
import type { Built, Seat } from './types.ts';
import { round, spring, turned } from './wave.ts';

const P = plan({ r: .357, base: 1.17, bb: .293, stay: .5, seat: 68, head: 68, tube: .56, rake: .078, fork: .402, ht: .12 });
const CRANK = { at: [0, P.bb, P.bz] as V3, arm: .165, x: .138, gear: 2.4 }, RING = .097, COG = .0405, LINE = .046;
const seat: Seat = { hip: [0, .960, .352], hands: [[.262, 1.018, -.056], [-.262, 1.018, -.056]], feet: [[.128, P.bb + .014, P.bz - .075], [-.128, P.bb + .014, P.bz + .255]], lean: .08, door: [-.55, 0, .2] };
export const PHUONGHOANG = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1, pillion: { hip: [0, .872, .640], hands: [[.17, 1.04, .39], [-.17, 1.04, .39]], feet: [[.17, .372, .520], [-.17, .372, .520]] } as Partial<Seat> };

const HIDE = TONE(0x2a1c14, .5), GOLD = 0xc9a24a, IRON = (k: Kit) => STEEL(k, .26, 0xc6c9cc), GUM = TONE(0x17171a, .66);
const WHEEL: WheelSpec = { r: P.r, tyre: .0195, deep: .017, half: .0165, spokes: 36, hub: .0165, flange: .031, end: .052, reflect: false };
const CELL = { name: [0, 0, 1, .1], case: [0, .12, .62, .34], crest: [.66, .12, .92, .46], line: [0, .5, 1, .53] } satisfies Record<string, Box>;
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const gold = pale ? '#7a5a1c' : '#d8b35a';
  sheet(g, size, CELL.name, 300, h => { g.fillStyle = gold; g.font = `700 ${h * .74}px Georgia, "Times New Roman", serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('PHƯỢNG HOÀNG', 150, h * .58, 290); });
  sheet(g, size, CELL.case, 160, h => { g.fillStyle = gold; g.font = `italic 700 ${h * .62}px Georgia, "Times New Roman", serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('Phoenix', 80, h * .46, 150); g.strokeStyle = gold; g.lineWidth = 2; g.beginPath(); g.moveTo(18, h * .84); g.quadraticCurveTo(80, h * .74, 144, h * .84); g.stroke(); });
  // bird with raised wings and long tail feathers on a shield
  sheet(g, size, CELL.crest, 100, h => { g.fillStyle = '#8f1a1c'; g.strokeStyle = gold; g.lineWidth = 5; g.beginPath(); g.moveTo(50, 4); g.quadraticCurveTo(94, 10, 95, h * .42); g.quadraticCurveTo(92, h * .78, 50, h - 5); g.quadraticCurveTo(8, h * .78, 5, h * .42); g.quadraticCurveTo(6, 10, 50, 4); g.fill(); g.stroke(); g.fillStyle = gold; g.beginPath(); g.ellipse(50, h * .44, 7, 15, .1, 0, 7); g.fill(); g.beginPath(); g.arc(54, h * .27, 5.5, 0, 7); g.fill(); g.beginPath(); g.moveTo(58, h * .25); g.lineTo(67, h * .28); g.lineTo(58, h * .29); g.fill(); g.lineCap = 'round'; g.lineWidth = 4; for (const s of [1, -1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(50 + s * 5, h * (.40 + i * .025)); g.quadraticCurveTo(50 + s * (22 + i * 3), h * (.30 + i * .05), 50 + s * (34 - i * 2), h * (.16 + i * .085)); g.stroke(); } for (const x of [-13, 0, 13]) { g.beginPath(); g.moveTo(50, h * .54); g.quadraticCurveTo(50 + x * .3, h * .7, 50 + x, h * .86); g.stroke(); } });
  sheet(g, size, CELL.line, 100, h => { g.fillStyle = gold; g.fillRect(0, h * .3, 100, h * .4); });
}

export function phuonghoang(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(341), st = K(342), D = K(343), n = V(k), fine = !low(k), arc = (z: number, r: number, deg: number, x = 0): V3 => { const a = deg * Math.PI / 180; return [x, P.r + Math.cos(a) * r, z + Math.sin(a) * r]; };
  diamond(k, P, { down: .0148, top: .0135, seat: .0148, head: .0170, cs: .0100, ss: .0080, rear: .064, drop: [.030, .029] }, FRAME);
  // post, sprung leather saddle with rivets
  const tip = P.up(.640); IRON(k); k.cyl(P.up(P.tube - .004), tip, .0128, .0128, n, true); k.cyl(P.up(P.tube - .012), P.up(P.tube + .006), .0195, .0195, n, true); k.cyl([-.026, P.up(P.tube)[1] - .004, P.up(P.tube)[2] + .018], [.026, P.up(P.tube)[1] - .004, P.up(P.tube)[2] + .018], .005, .005, 8); k.box(.050, .024, .032, 0, tip[1] - .006, tip[2], { b: .004 });
  saddle(k, .200, .892, .285, HIDE, [[0, .004, -.026, .014], [.03, .017, -.010, .036], [.12, .024, -.002, .050], [.34, .031, -.004, .056], [.52, .050, -.004, .060], [.70, .084, .002, .064], [.84, .104, .008, .062], [.94, .100, .010, .052], [.985, .070, .006, .032], [1, .020, 0, .014]]);
  CHROME(k); pair(k, () => { cable(k, [S(.216, .862, .008), S(.270, .828, .022), S(.345, .826, .030), S(.425, .824, .052)], .004); cable(k, [S(.216, .858, .008), S(.280, .816, .022), S(.352, .812, .030), S(.425, .812, .070)], .0035); spring(k, S(.430, .812, .068), S(.430, .872, .068), .0145, .0026, fine ? 4 : 2); }); rod(k, S(.430, .812, -.072), S(.430, .812, .072), .004); if (fine) { on(k, Z.plain, GOLD, .3, .8); pair(k, () => { for (const [z, y, x] of [[.470, .876, .058], [.452, .874, .090], [.425, .869, .100]]) k.cyl([x, y, z], [x + .003, y, z + .004], .0052, .0040, 8); }); }
  // chain case: front bowl, long body, open at the back round the hub
  FRAME(k); pod(k, round([[P.bz - .118, .300], [P.bz - .100, .362], [P.bz - .045, .405], [P.bz + .040, .417], [.300, .417], [.480, .424], [.585, .420], [.640, .395], [.655, .357], [.638, .322], [.590, .298], [.470, .266], [.320, .226], [P.bz + .080, .186], [P.bz, .172], [P.bz - .070, .195], [P.bz - .108, .245]], low(k) ? 1 : 2), .034, .059, .005);
  IRON(k); turned(k, P.bb, P.bz, [[.040, .0585], [.040, .0605], [.0001, .0615]], fine ? 26 : 12); chain(k, [P.bz, P.bb, RING - .006], [P.RZ, P.r, COG - .004], LINE, 0x55585b);
  // mudguards, stays, lamp behind, white tail
  FRAME(k); guard(k, P.RZ, P.r, .3745, -96, 88, .0290); on(k, Z.plain, 0xf0f1ef, .4); guard(k, P.RZ, P.r, .3780, 72, 91, .0296); on(k, Z.plain, 0xb50d18, .14, .1); k.push(0, arc(P.RZ, .382, 62)[1], arc(P.RZ, .382, 62)[2], 0, .5 * Math.PI - .45, 0); k.lathe([[.0001, .017], [.012, .014], [.018, .005], [.0185, 0]], fine ? 18 : 10); IRON(k); k.lathe([[.0185, 0], [.0205, .002], [.0205, -.006], [.010, -.012], [.0001, -.012]], fine ? 18 : 10); k.pop();
  IRON(k); pair(k, () => { rod(k, arc(P.RZ, .368, 70, .028), S(P.RZ + .002, P.r + .004, .072), .0022); rod(k, arc(P.RZ, .368, 30, .028), S(P.RZ, P.r + .008, .072), .0022); });
  // rack over the rear wheel, with its spring clip
  const Y = .778; pair(k, () => { k.tube(curve([S(.300, .758, .020), S(.345, Y - .004, .034), S(.400, Y, .056), S(.560, Y, .062), S(.720, Y, .062), S(.762, Y, .048), S(.772, Y, .001)], k), .0052, low(k) ? 5 : 8, true); rod(k, S(.700, Y - .003, .062), S(P.RZ + .004, P.r + .012, .076), .0048); rod(k, S(.520, Y - .003, .060), S(P.RZ - .004, P.r + .012, .076), .0040); rod(k, S(.395, Y, .020), S(.768, Y, .020), .0035); }); for (const z of [.440, .560, .680]) rod(k, S(z, Y, -.060), S(z, Y, .060), .0035);
  k.tube(curve([S(.395, Y + .010, -.026), S(.560, Y + .016, -.030), S(.690, Y + .018, -.024), S(.708, Y + .018, 0), S(.690, Y + .018, .024), S(.560, Y + .016, .030), S(.395, Y + .010, .026)], k), .0032, 5, true); spring(k, S(.395, Y + .008, -.030), S(.395, Y + .008, .030), .0075, .0020, fine ? 7 : 3);
  // axle nuts, chain tensioners
  pair(k, () => { k.cyl([.074, P.r, P.RZ], [.082, P.r, P.RZ], .0115, .0105, 6); k.beam([.070, P.r, P.RZ], [.070, P.r - .002, P.RZ + .034], .003, .010, { b: 0 }); });
  // rod brakes: along the down tube, round the cranks, up to the inside of the rear rim
  const lug = P.ax(P.fork + .034), low0 = P.up(0), dn = (t: number, y: number, x: number): V3 => [x, lerp(lug[1], low0[1], t) + y, lerp(lug[2], low0[2], t) - y * .9]; rod(k, dn(.06, -.018, .018), dn(.90, -.018, .018), .0030); k.beam(dn(.88, -.034, .018), dn(.94, .004, .018), .010, .005, { b: .001 }); rod(k, dn(.86, -.026, -.020), dn(.86, -.026, .024), .0045); for (const t of [.2, .55]) k.beam(dn(t, -.004, .014), dn(t, -.024, .018), .008, .004, { b: 0 });
  rod(k, S(P.bz - .016, P.bb - .052, .018), S(P.bz + .118, P.bb - .036, .010), .0030); const pads = (q: Kit, z: number, a: number, yoke: V3, x: number) => { IRON(q); pair(q, () => { cable(q, [yoke, add(yoke, [.026, 0, 0]), arc(z, .345, a, .038), arc(z, .300, a, .036)], .0034); q.beam(arc(z, .306, a, .036), arc(z, .306, a, .014), .010, .005, { b: .001 }); BLACK(q, .8); q.beam(arc(z, .309, a - 4.6, .0125), arc(z, .309, a + 4.6, .0125), .011, .012, { b: .002 }); IRON(q); }); rod(q, add(yoke, [-.026, 0, 0]), add(yoke, [.026, 0, 0]), x); };
  pads(k, P.RZ, -104, S(P.bz + .118, P.bb - .036), .0036);
  // dynamo on the seat stay
  k.push(-.044, .640, .345, 0, -.35, .12); IRON(k); k.lathe([[.0001, -.046], [.012, -.044], [.0165, -.036], [.0165, .010], [.010, .018], [.0055, .020], [.0055, .032]], fine ? 16 : 8); BLACK(k, .5); k.lathe([[.0055, .030], [.0095, .032], [.0095, .044], [.0001, .045]], fine ? 14 : 8); k.pop();
  turning(st, P, () => {
    fork(st, P, FRAME, { r: .0150, crown: .386, wide: .040, end: .054, bend: .85 }); CHROME(st); for (const [a, b, r] of [[P.fork - .012, P.fork, .0205], [P.top, P.top + .012, .0205], [P.top + .013, P.top + .021, .0175]]) st.cyl(P.ax(a), P.ax(b), r, r * .97, n, true); pair(st, () => st.cyl(P.ax(.392, .030), P.ax(.392, .052), .0145, .0120, n, true));
    // quill stem and swept bar
    const C = P.ax(P.top + .150, 0, .050), q = P.ax(P.top + .128); st.cyl(P.ax(P.top + .02), P.ax(P.top + .142), .0112, .0112, n, true); st.cyl(q, [0, C[1], C[2]], .0125, .0130, n, true); st.cyl([-.022, C[1], C[2]], [.022, C[1], C[2]], .0170, .0170, n, true); st.cyl(P.ax(P.top + .142), P.ax(P.top + .150), .0075, .0065, 6);
    const A: V3 = [.2585, 1.010, -.098], B: V3 = [.266, 1.004, .014], half: V3[] = [[.020, C[1], C[2]], [.070, C[1] + .002, C[2] - .002], [.140, C[1] + .016, C[2] - .008], [.200, C[1] + .036, C[2] + .012], [.238, 1.012, -.215], [.254, 1.013, -.155], A, B]; st.cyl([-.024, C[1], C[2]], [.024, C[1], C[2]], .0118, .0118, n, false); pair(st, () => st.tube(curve(half, st), .0112, low(st) ? 6 : 10, true)); grips(st, A, B, .0150, GUM, 11); GUM(st); pair(st, () => st.cyl(B, add(B, [.0004, -.0004, .008]), .0172, .0150, n, true));
    // rod brake levers under the bar, rods down to the front stirrup
    IRON(st); pair(st, () => { cable(st, [[.034, C[1] - .022, C[2] + .004], [.140, C[1] - .012, C[2] + .004], [.204, C[1] + .006, C[2] + .026], [.236, .984, -.190], [.246, .976, -.130], [.252, .966, -.050], [.250, .962, -.024]], .0040); for (const p of [[.120, C[1] + .010, C[2] - .006], [.232, 1.008, -.226]] as V3[]) st.beam(p, add(p, [0, -.026, .010]), .010, .008, { b: .002 }); });
    rod(st, [-.036, C[1] - .022, C[2] + .004], [.036, C[1] - .022, C[2] + .004], .0040); const F = P.ax(P.fork + .040, 0, .046); rod(st, [.014, C[1] - .022, C[2] + .004], [.014, F[1], F[2]], .0032); rod(st, [-.018, C[1] - .022, C[2] + .004], [-.018, F[1] + .070, F[2] + .026], .0032); rod(st, [.014, F[1], F[2]], add(arc(P.FZ, .420, 12), [0, 0, 0]), .0032); st.cyl(add(F, [.014, -.010, 0]), add(F, [.014, .012, 0]), .0060, .0060, 6); pads(st, P.FZ, 12, arc(P.FZ, .412, 12), .0036);
    // front mudguard and stays, lamp on its bracket, bell
    FRAME(st); guard(st, P.FZ, P.r, .3745, -24, 108, .0285); on(st, Z.plain, 0xf0f1ef, .4); guard(st, P.FZ, P.r, .3780, 95, 111, .0291); IRON(st); pair(st, () => { rod(st, arc(P.FZ, .368, 92, .028), S(P.FZ, P.r + .004, .062), .0022); rod(st, arc(P.FZ, .368, -16, .028), S(P.FZ, P.r + .004, .062), .0022); }); const L = P.ax(P.top + .010, 0, .094); st.beam(P.ax(P.top + .006, 0, .018), P.ax(P.top - .012, 0, .080), .016, .004, { b: 0 });
    st.push(0, L[1], L[2], 0, -Math.PI / 2 + .04, 0); CHROME(st); st.lathe([[.0001, -.052], [.018, -.048], [.032, -.032], [.040, -.010], [.0415, .006], [.0385, .010]], fine ? 26 : 12); on(st, Z.plain, 0xe9eef0, .1, .25); st.lathe([[.0385, .009], [.024, .0125], [.0001, .0135]], fine ? 26 : 12); st.pop();
    CHROME(st); st.push(-.112, C[1] + .030, C[2] - .004, 0, .25, .1); st.lathe([[.0001, .022], [.012, .0205], [.022, .013], [.0265, .002], [.0260, 0], [.001, 0]], fine ? 22 : 12); st.lathe([[.009, -.018], [.009, 0]], 8); st.pop(); BLACK(st, .5); cable(st, [add(L, [0, -.030, .030]), P.ax(P.fork + .020, -.024, .030), P.ax(P.fork - .030, -.040, .012)], .0022);
  });
  const w0 = K(344), w1 = K(345), c = K(346), p = K(347); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .0205, end: .062 }); STEEL(w1, .4, 0x8e9296); cog(w1, 0, 0, COG, 20, LINE, .0028, .020); w1.cyl([.028, 0, 0], [LINE + .004, 0, 0], .0200, .0200, 14, true);
  arms(c, CRANK.arm, [.069, .083], CHROME, [.0105, .0070]); pedal(p, GUM, { w: .088, l: .072, reflect: fine ? 0xd98a1c : undefined });
  // gold lettering and lining
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .35, metal: .2 }); const mix = (a: V3, b: V3, t: number): V3 => [0, lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; along(D, CELL.name, mix(low0, lug, .34), mix(low0, lug, .80), .0148, 62, -44); for (const [a, b, r] of [[P.up(P.tube - .030), P.ax(P.top - .029), .0135], [P.up(.13), P.up(P.tube - .06), .0148]] as [V3, V3, number][]) for (const q of [20, -20]) along(D, CELL.line, mix(a, b, .05), mix(a, b, .95), r, q + 7, q - 7); crest(D, CELL.crest, P.ax(P.fork + .028), P.ax(P.top - .018), .0170, 66); badge(D, CELL.case, (u, v) => S(lerp(.480, .150, u), lerp(.4075, .3035, v), .0597), 1, 1);
  return { body: k, glass: K(348), stand: legs(K(349)), steer: { kit: st, at: P.steer.at, axis: P.steer.axis }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
/** Flat iron stand round the rear wheel, hung on the axle. */
function legs(k: Kit): NonNullable<Built['stand']> {
  const y = (x: number) => -P.r + .005 - x * Math.tan(.13); IRON(k); for (const s of [1, -1]) { k.beam([s * .079, .012, -.004], [s * .094, y(s * .094) * .5, .078], .013, .005, { b: .001 }); k.beam([s * .094, y(s * .094) * .5, .078], [s * .108, y(s * .108) + .004, .150], .013, .005, { b: .001 }); k.box(.030, .005, .036, s * .112, y(s * .112), .152, { b: .002, r: [0, 0, -.13] }); }
  k.tube(curve([[-.100, y(-.1) * .72, .108], [-.050, y(-.05) * .74, .114], [.050, y(.05) * .74, .114], [.100, y(.1) * .72, .108]], k), .0045, low(k) ? 5 : 8); return { kit: k, at: [0, P.r, P.RZ], axis: [1, 0, 0], fold: -1.28 };
}
