/** Brompton C Line: 16-inch wheels, arched main tube with its hinge, tall folding stem, black rear frame on a rubber block. */
import { Kit, type V3 } from '../world/kit.ts';
import { ALLOY, arms, cable, chain, CHROME, cog, DARK, flat, FRAME, guard, grips, oval, pedal, rod, S, V, wheel, type WheelSpec } from './cycle.ts';
import { along, caliper, crest, fork, plan, rails, saddle, sheet, TONE, turning } from './diamond.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import { add, type Box, curve, low, pair, sideStand } from './parts.ts';
import type { Built, Seat } from './types.ts';

const P = plan({ r: .21, base: 1.046, bb: .268, stay: .41, seat: 76, head: 72.5, tube: .25, rake: .045, fork: .251, ht: .108 });
const BZ = .118, CRANK = { at: [0, P.bb, BZ] as V3, arm: .17, x: .128, gear: 3.85 }, RING = .101, COG = .0265, LINE = .041;
/** Up the seat tube, by height; it runs behind the cranks. */
const post = (y: number, x = 0): V3 => S(.222 + (y - .481) * .249, y, x);
const TOP: V3 = [0, .905, -.277], GRIP: [V3, V3] = [[.172, 1.004, -.274], [.272, 1.000, -.258]];
const seat: Seat = { hip: [0, .932, .322], hands: [[.222, 1.016, -.264], [-.222, 1.016, -.264]], feet: [[.118, P.bb + .014, BZ - .08], [-.118, P.bb + .014, BZ + .26]], lean: .34, door: [-.55, 0, .2] };
export const BROMPTON = { wheels: P.wheels, radius: [P.r, P.r] as [number, number], seat, ratio: 1 };

const RUB = TONE(0x18191a, .82), SILVER = (k: Kit) => STEEL(k, .3, 0xd3d6d9);
const WHEEL: WheelSpec = { r: P.r, tyre: .0172, deep: .019, half: .0125, spokes: 28, hub: .016, flange: .024, end: .037, shell: ALLOY };
const CELL = { name: [0, 0, 1, .16], crest: [0, .2, .3, .5], line: [.34, .2, .98, .28] } satisfies Record<string, Box>;
function letters(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  g.clearRect(0, 0, size, size); const ink = pale ? '#1b1c1e' : '#f3f4f4', text = (t: string, x: number, y: number, h: number, w: number) => { g.fillStyle = ink; g.font = `800 ${h}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(t, x, y, w); };
  sheet(g, size, CELL.name, 200, h => text('BROMPTON', 100, h * .54, h * .92, 194));
  sheet(g, size, CELL.crest, 100, () => { g.strokeStyle = ink; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(12, 66); g.lineTo(34, 40); g.lineTo(68, 40); g.lineTo(88, 66); g.moveTo(68, 40); g.lineTo(72, 18); g.moveTo(30, 40); g.lineTo(26, 22); g.stroke(); for (const x of [18, 84]) { g.beginPath(); g.arc(x, 72, 11, 0, 7); g.stroke(); } });
  sheet(g, size, CELL.line, 160, h => text('MADE IN LONDON', 80, h * .54, h * .74, 154));
}

export function brompton(detail: number): Built {
  const K = (seed: number) => new Kit(() => 0, detail, seed), k = K(321), st = K(322), D = K(323), n = V(k), fine = !low(k);
  // painted part: head tube, arched tube, seat tube, strut down to the cranks
  FRAME(k); k.cyl(P.ax(P.fork), P.ax(P.top), .0195, .0195, n, true); k.cyl(post(.236), post(.483), .0185, .0185, n, true); const W = [.0165, .017, .017, .0172, .0175, .0175, .017], T = [.0195, .0195, .0190, .0190, .0195, .0195, .0175];
  oval(k, [S(-.374, .492), S(-.2626, .500), S(-.155, .509), S(-.065, .5095), S(.007, .497), S(.079, .472), S(.200, .436)], W, T); oval(k, [S(.050, .474), S(.078, .428), S(.100, .384), S(.112, .317), S(.115, .270)], [.0125, .0125, .0125, .013, .014], [.0165, .0135, .0125, .013, .014]);
  k.cyl(S(BZ, P.bb, -.034), S(BZ, P.bb, .034), .0205, .0205, n, true); oval(k, [S(BZ, P.bb - .006), S(.142, .254), S(.170, .246)], [.014, .013, .014], [.015, .013, .015]);
  // hinge of the main tube with its clamp and lever
  SILVER(k); k.box(.040, .046, .010, 0, .4995, -.2626, { b: .004 }); DARK(k); k.box(.018, .040, .030, -.020, .4995, -.2626, { b: .005 }); k.cyl([-.022, .4995, -.2626], [-.046, .4995, -.2626], .0055, .0055, 8); k.beam([-.044, .512, -.262], [-.050, .458, -.254], .013, .008, { b: .003 }); SILVER(k); k.cyl([-.046, .4995, -.2626], [-.0505, .4995, -.2626], .0075, .0065, 8);
  // seat clamp, steel post, saddle
  DARK(k); k.cyl(post(.474), post(.492), .0235, .0235, n, true); k.box(.030, .015, .034, 0, .484, .252, { b: .004 }); k.beam([-.018, .484, .262], [-.024, .430, .270], .011, .008, { b: .003 }); SILVER(k); k.cyl(post(.488), post(.806), .0159, .0159, n, true); DARK(k); k.cyl(post(.782), post(.812), .0180, .0172, n, true); const tip = post(.812);
  rails(k, .180, .864, .268, tip, DARK); saddle(k, .180, .864, .268, TONE(0x1a1b1c, .74), undefined, 1.06);
  // rear frame, folding at the cranks, resting on its block
  DARK(k); k.cyl(S(.205, .244, -.036), S(.205, .244, .036), .0135, .0135, n, true); pair(k, () => {
    oval(k, [S(.208, .244, .032), S(.300, .235, .041), S(.420, .224, .048), S(.511, .2125, .053)], [.0085, .0095, .0095, .007], [.0105, .0110, .0110, .009]); oval(k, [S(.282, .411, .010), S(.330, .372, .030), S(.420, .299, .043), S(.514, .222, .053)], [.0080, .0085, .0085, .007], [.0085, .0090, .0090, .008]);
    k.box(.006, .044, .032, .054, .2105, .521, { b: .003 }); ALLOY(k); k.cyl([.057, P.r, P.RZ], [.063, P.r, P.RZ], .0098, .0090, 6); k.cyl([.063, P.r, P.RZ], [.070, P.r, P.RZ], .0048, .0044, 8); DARK(k);
  });
  rod(k, S(.226, .252), S(.290, .418), .0115); k.cyl(S(.2885, .414, -.018), S(.2885, .414, .018), .0105, .0105, n, true); RUB(k); k.cyl(S(.250, .4465), S(.291, .4390), .0190, .0215, n, true); DARK(k); k.cyl(S(.291, .4390), S(.297, .4380), .0165, .0165, n, true); rod(k, S(.297, .438), S(.290, .412), .007);
  rod(k, S(.312, .454, -.046), S(.312, .454, .046), .005); rod(k, S(.297, .438), S(.312, .454), .007); pair(k, () => { RUB(k); k.cyl(S(.312, .454, .030), S(.312, .454, .046), .0215, .0215, fine ? 18 : 10, true); CHROME(k); k.cyl(S(.312, .454, .046), S(.312, .454, .048), .008, .007, 8); });
  // chain, its tensioner, rear brake, mudguard with stays, lamp
  chain(k, [BZ, P.bb, RING], [P.RZ, P.r, COG], LINE, fine ? 0x7c7f82 : 0x606366); DARK(k); k.beam([LINE + .008, P.r, P.RZ], [LINE + .008, .172, .430], .007, .016, { b: .003 }); for (const z of [.430, .468]) k.cyl([LINE - .003, .1655 + (z - .430) * .14, z], [LINE + .006, .1655 + (z - .430) * .14, z], .0115, .0115, 12, true);
  SILVER(k); guard(k, P.RZ, P.r, .2235, -70, 52, .0245); const g = (deg: number, r: number, x: number): V3 => { const a = deg * Math.PI / 180; return [x, P.r + Math.cos(a) * r, P.RZ + Math.sin(a) * r]; }; pair(k, () => { for (const a of [2, 38]) rod(k, g(a, .218, .023), [.058, P.r + .010, P.RZ + .002], .0016); });
  const rb = g(-46, .236, 0); caliper(k, rb, [0, Math.cos(-46 * Math.PI / 180), Math.sin(-46 * Math.PI / 180)], .050, [0, .70, -.72]); DARK(k); k.beam(g(36, .228, 0), g(42, .240, 0), .030, .020, { b: .004 }); on(k, Z.plain, 0xb01018, .16, .1); k.box(.034, .020, .012, 0, .3955, .6985, { b: .004, r: [.72, 0, 0] });
  // luggage block on the head, cables along the frame
  DARK(k); k.beam(P.ax(P.fork + .030, 0, .022), P.ax(P.top - .008, 0, .030), .036, .022, { b: .004 }); k.box(.026, .020, .016, 0, P.ax(P.top)[1] - .004, P.ax(P.top)[2] - .034, { b: .004 }); CHROME(k); k.cyl(P.ax(P.fork - .009), P.ax(P.fork), .0205, .0215, n, true); k.cyl(P.ax(P.top), P.ax(P.top + .012), .0215, .0195, n, true);
  BLACK(k, .5); for (const [x, y] of [[.021, .004], [.024, -.006], [-.022, .002]]) cable(k, [S(-.300, .545 + y, x), S(-.283, .515 + y, x), S(-.215, .466 + y, x + .003), S(-.120, .425 + y, x + .004), S(.020, .345 + y, x + .008), S(.140, .300 + y, x + .008), S(.260, .285 + y, x + .008), S(.330, .330 + y, x * .8)], .0025);
  turning(st, P, () => {
    fork(st, P, DARK, { r: .0128, crown: .236, wide: .031, end: .0405, bend: .15 }); DARK(st); st.cyl(P.ax(P.top + .012), P.ax(P.top + .080), .0175, .0165, n, true); const H = P.ax(P.top + .078);
    st.box(.036, .024, .046, 0, H[1], H[2], { b: .006, r: [.31, 0, 0] }); st.cyl([-.018, H[1], H[2] - .016], [-.046, H[1], H[2] - .016], .0055, .0055, 8); st.beam([-.044, H[1] + .010, H[2] - .018], [-.050, H[1] - .040, H[2] - .006], .013, .008, { b: .003 }); oval(st, [H, [0, .70, H[2] + .030], [0, .82, -.297], TOP], [.0165, .0175, .0170, .0155], [.0185, .0190, .0180, .0165]);
    DARK(st); st.cyl([-.028, TOP[1] + .008, TOP[2]], [.028, TOP[1] + .008, TOP[2]], .0195, .0195, n, true); const half: V3[] = [[.03, 0, 0], [.052, .004, .001], [.074, .030, .002], [.092, .066, .003], [.112, .090, .003], [.140, .096, .002], [.175, .096, .003], [.270, .092, .019]].map(([x, y, z]) => [x, TOP[1] + .008 + y, TOP[2] + z] as V3);
    ALLOY(st); st.cyl([-.034, TOP[1] + .008, TOP[2]], [.034, TOP[1] + .008, TOP[2]], .0127, .0127, n, false); pair(st, () => st.tube(curve(half, st), .0112, low(st) ? 6 : 10)); grips(st, add(GRIP[0], [0, .005, 0]), add(GRIP[1], [0, .005, 0]), .0162, RUB, 7); DARK(st); pair(st, () => st.cyl(add(GRIP[1], [-.001, .005, 0]), add(GRIP[1], [.007, .005, .001]), .0172, .0155, n, true));
    // levers, shifter, bell, cables
    pair(st, () => { DARK(st); st.cyl([.140, 1.009, -.275], [.160, 1.009, -.275], .0175, .0175, n, true); st.box(.024, .018, .026, .148, 1.002, -.298, { b: .004 }); st.beam([.146, 1.000, -.306], [.185, .995, -.330], .012, .007, { b: .003 }); st.beam([.183, .995, -.329], [.255, .990, -.318], .012, .007, { b: .003 }); }); st.box(.034, .022, .034, .118, .984, -.262, { b: .005 }); st.beam([.122, .978, -.250], [.146, .966, -.238], .010, .006, { b: .002 }); CHROME(st); st.cyl([-.122, 1.014, -.274], [-.122, 1.030, -.274], .0125, .0080, fine ? 14 : 8, true);
    BLACK(st, .5); cable(st, [[.140, 1.000, -.304], [.080, .985, -.335], [.034, .900, -.340], [.022, .760, -.330], [.021, .640, -.322], [.021, .549, -.300]], .0025); cable(st, [[.116, .976, -.276], [.070, .955, -.318], [.036, .860, -.326], [.026, .720, -.318], [.024, .539, -.300]], .0025); cable(st, [[-.140, 1.000, -.304], [-.080, .985, -.332], [-.036, .890, -.338], [-.024, .740, -.332], [-.024, .560, -.350], [-.012, .488, -.440]], .0025);
    const at = P.ax(.242, 0, .020), dir = P.steer.axis; caliper(st, at, dir, .052, [0, dir[2], -dir[1]]); SILVER(st); guard(st, P.FZ, P.r, .2235, -12, 78, .0235); pair(st, () => rod(st, [.022, P.r + .070, P.FZ + .207], [.042, P.r, P.FZ + .004], .0016)); RUB(st); st.sheet(2, low(st) ? 3 : 6, (u, v) => { const a = (74 + 34 * v) * Math.PI / 180, q = .2225 + v * v * .006; return [(u * 2 - 1) * (.022 + v * .006), P.r + Math.cos(a) * q, P.FZ + Math.sin(a) * q]; }, { two: true, thick: .004 });
    DARK(st); st.beam(add(at, [0, .002, -.010]), add(at, [0, .030, -.040]), .012, .006, { b: .002 }); st.box(.040, .034, .030, 0, at[1] + .044, at[2] - .052, { b: .008 }); on(st, Z.plain, 0xf2f5f6, .12, .1); st.box(.032, .026, .004, 0, at[1] + .044, at[2] - .068, { b: .002 });
  });
  const w0 = K(324), w1 = K(325), c = K(326), p = K(327); wheel(w0, WHEEL); wheel(w1, { ...WHEEL, hub: .030, flange: .026, end: .054 }); ALLOY(w1); cog(w1, 0, 0, COG, 13, LINE, .0025, .014); w1.cyl([.026, 0, 0], [LINE + .004, 0, 0], .015, .015, 12, true); if (fine) for (const w of [w0, w1]) for (const s of [1, -1]) { on(w, Z.plain, 0xe4e6e6, .4, .1); flat(w, 0, 0, .1905, .1935, s > 0 ? .0170 : -.0176, s > 0 ? .0176 : -.0170, 56); }
  SILVER(c); cog(c, 0, 0, RING, 50, LINE, .0030, .086); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + .3; c.beam([LINE + .010, Math.cos(a) * .012, Math.sin(a) * .012], [LINE + .003, Math.cos(a) * .089, Math.sin(a) * .089], .006, .015, { b: .002 }); }
  arms(c, CRANK.arm, [.058, .074], SILVER, [.0122, .0068]); pedal(p, SILVER, { w: .084, l: .066, reflect: fine ? 0xd98a1c : undefined });
  D.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 }); along(D, CELL.name, S(.182, .4415), S(.078, .4725), [.0176, .0196], 34, -34, .0014); along(D, CELL.line, post(.300), post(.396), .0185, 22, -22); crest(D, CELL.crest, P.ax(P.fork + .004), P.ax(P.fork + .028), .0195, 50);
  return { body: k, glass: K(328), stand: sideStand(K(329), S(.196, .232, -.034), -.150, .262, [0, .1, 1]), steer: { kit: st, at: P.steer.at, axis: P.steer.axis }, wheel: [w0, w1], crank: { kit: c, pedal: p, ...CRANK }, decals: [{ kit: D, draw: letters }] };
}
