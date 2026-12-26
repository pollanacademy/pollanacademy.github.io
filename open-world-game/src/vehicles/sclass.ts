/** Mercedes-Benz S 450 4MATIC, long body: skin from sclassbody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { mirror, steering, unit } from './carparts.ts';
import { alloy, badge, bench, chair, console, dash, flat, liners, scuttle, shell, tyre, wipers } from './everyday.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { CELLS, sclassLettering, STAR } from './sclassbadge.ts';
import { ARCH, carve, FZ, gaps, GRILLE, R, RZ, sclassSkin } from './sclassbody.ts';
import { brake } from './wheel.ts';

export const SCLASS = { wheels: [[-.822, R, FZ], [.822, R, FZ], [-.830, R, RZ], [.830, R, RZ]] as V3[], radius: [R, R] as [number, number], seat: [-.385, .545, .16] as V3 };
const HIDE = 0x8d7860, SEAM = 0x6d5b47, CHROME = (k: Kit) => on(k, Z.chrome, 0xe9ecef, .16, .62);

/** The three-pointed star in its ring, `r` across the half, standing in the plane that faces z. */
function emblem(k: Kit, r: number, thick: number) {
  const low = k.detail < .6, n = low ? 14 : 30; CHROME(k).tube(Array.from({ length: n + 1 }, (_, i): V3 => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), r * .075, low ? 4 : 7);
  // every arm is a ridge: two faces falling away from its middle, on both sides
  const P = STAR(.16).map(([x, y]): P2 => [x * r * .97, y * r * .97]); k.fresh1();
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const a = P[i], b = P[(i + 1) % 6], A: V3 = [a[0], a[1], 0], B: V3 = [b[0], b[1], 0], C: V3 = [0, 0, s * thick], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...e), N = unit([e[1] / l, -e[0] / l, s * 1.1]), id = [A, B, C].map(p => k.v(...p, ...N, 0, 0)); if (s > 0) k.tri(id[0], id[1], id[2]); else k.tri(id[0], id[2], id[1]); }
}
function cabin(k: Kit, roof: (x: number, z: number) => number) {
  const low = k.detail < .6;
  scuttle(k, [-.925, .985], .70, roof);
  dash(k, [[-.925, .985], [-.80, 1.000], [-.66, .996], [-.585, .972], [-.562, .93], [-.585, .87], [-.59, .79], [-.62, .68], [-.71, .56], [-.80, .36]], .70, .79, { x: -.385, w: .20, h: .02, at: 2.4 });
  console(k, [[-.60, .60, .125], [-.45, .57, .13], [-.25, .53, .13], [.05, .53, .125], [.12, .62, .12], [.45, .64, .115], [.52, .55, .11]], .20);
  shell(k, { roof, z: [-.20, 1.55], w: .55, floor: .195, fz: [-.95, 1.75], fw: .82, mirror: [0, 1.285, -.33], light: 0xa8a298 });
  BLACK(k, .5).cyl([-.385, .82, -.40], [-.385, .88, -.59], .038, .055, 12);
  GLOSS(k).box(.32, .135, .014, -.385, .965, -.545, { b: .005, r: [-.14, 0, 0] }).box(.215, .275, .014, 0, .765, -.515, { b: .005, r: [-.42, 0, 0] });
  // a band of walnut with a thin line of light over it, vents in bright frames, padded lids on the console
  const strip = (y0: number, y1: number, d: number, X = .755) => k.sheet(low ? 6 : 20, 1, (u, v) => { const a = u * 2 - 1; return [a * X, lerp(y0, y1, v), d - Math.abs(a) ** 4 * .03 + (v - .5) * .004]; }, {}); on(k, Z.plain, 0x33211a, .22); strip(.800, .862, -.576); on(k, Z.plain, 0x9cc4ff, .3); strip(.864, .868, -.574);
  for (const [x, y, w, h] of low ? [] : [[-.128, .905, .078, .036], [-.043, .905, .078, .036], [.043, .905, .078, .036], [.128, .905, .078, .036], [-.700, .850, .030, .095], [-.662, .850, .030, .095], [.700, .850, .030, .095], [.662, .850, .030, .095]]) { CHROME(k).box(w, h, .02, x, y, -.572, { b: .004 }); BLACK(k, .5).box(w - .010, h - .010, .02, x, y, -.570, { b: .002 }); CHROME(k); if (w > h) k.box(w - .012, .003, .02, x, y, -.568, { b: 0 }); else k.box(.003, h - .012, .02, x, y, -.568, { b: 0 }); }
  on(k, Z.plain, 0x1a1310, .14).sheet(4, low ? 2 : 8, (u, v) => { const z = lerp(-.44, -.06, v); return [(u - .5) * .20, lerp(.592, .540, v) + .004, z]; }, { flip: true }); on(k, Z.plain, HIDE, .7); for (const m of [-1, 1]) k.box(.112, .035, .36, m * .058, .640, .26, { b: low ? 0 : .012 });
  for (const x of [-.385, .385]) chair(k, [x, SCLASS.seat[1], SCLASS.seat[2]], HIDE, SEAM); bench(k, .56, 1.28, .62, HIDE);
  on(k, Z.plain, 0x2a2623, .95).sheet(6, 3, (u, v) => [(u * 2 - 1) * lerp(.66, .60, v), 1.03 + v * .03, lerp(1.62, 2.10, v)], { two: true });
  BLACK(k, .8); for (const m of [-1, 1]) k.beam([m * .80, .30, .275], [m * .80, .99, .275], .10, .05, { b: .005 }).beam([m * .80, .99, .275], [m * .63, 1.385, .275], .085, .045, { b: .005 });
}
/** Fifteen slim spokes, black with a cut face. Radius in metres, degrees from three o'clock. */
function rim(k: Kit) {
  tyre(k, R, .262, .256, .092);
  alloy(k, { R: .262, x: .080, n: 15, bolts: 5, hub: .036, dark: () => GLOSS(k), bright: () => on(k, Z.plain, 0xe4e7e9, .28, .35),
    hole: [[.088, 8.2], [.13, 4.2], [.226, 2.4], [.236, 4.8], [.236, 19.2], [.226, 21.6], [.13, 19.8], [.088, 15.8]],
    cut: [[[.050, -8], [.088, -5.6], [.13, -2.9], [.243, -1.7], [.243, 1.7], [.13, 2.9], [.088, 5.6], [.050, 8]]] });
  on(k, Z.plain, 0xe4e7e9, .28, .35); k.push(0, 0, 0, 0, 0, -Math.PI / 2); k.lathe([[.2545, .0970], [.2475, .0972]], k.detail < .6 ? 24 : 54); k.pop();
}
/** Where the grille's outline stands at height y. */
const half = (y: number) => { let x = 0; for (let i = 0; i + 1 < GRILLE.length; i++) { const [a, b] = [GRILLE[i], GRILLE[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) x = Math.max(x, lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))); } return x; };

/** The bright edge along a flush handle. */
const blade = (k: Kit, s: Skin, m: number, z: number, y: number) => k.sheet(10, 1, (u, v) => { const Z0 = z + (u - .5) * .20, h = y - .005 + (v - .5) * .007; return [m * ((s.find('side', Z0, h, ['door', 'side'])?.p[0] ?? .9) + .0015), h, Z0]; }, { flip: m > 0 });
const skins = new Map<number, Skin>();
export function sclass(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 14), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5))), low = detail < .6;
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(sclassSkin(detail), low ? 16 : 36), low)); const q = s;
  const paint = (o: Kit) => on(o, Z.paint, 0xffffff, .34, .5), bevel = low ? 0 : .002;
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]];
  const into = (d: number) => (p: V3): V3 => [p[0] - d * .5, p[1] - d * .15, p[2] + d * .8], fwd = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] - d];
  const top = (x: number, z: number) => q.find('top', z, Math.abs(x))?.p[1] ?? 1, face = (x: number, y: number, of?: string[]) => q.find('front', Math.abs(x), y, of, [-3, -2])?.p[2] ?? -2.45, lens = (o: Kit) => on(o, Z.chrome, 0xc3c9ce, .16, .5);
  // --- painted skin and its returns
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).wall(k, 'hole', inn(low ? .03 : .045), { bevel: low ? 0 : .005 }); s.put(k, 'fuel');
  BLACK(k, .85); s.put(k, 'gap', { to: sink(.0014) }).wall(k, 'door', inn(.09), { bevel: 0 });
  BLACK(k, .6); s.put(k, 'cowl', { to: sink(.016) }).wall(k, 'cowl', sink(.016), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'rearfrit']);
  CHROME(k); s.put(k, 'arc', { to: sink(-.003) }).put(k, ['sill', 'strip'], { to: sink(-.001) }); if (!low) s.wall(k, 'arc', sink(-.003), { out: true, bevel: 0 });
  wipers(k, top, [[[-.55, -.955], [-.62, -.900], [.02, -.955]], [[.12, -1.00], [.08, -.965], [.58, -.905]]]);
  if (!low) { CHROME(k); for (const m of [1, -1]) blade(k, s, m, 1.330, .946); }
  // --- grille: frame, three double bars, the upright and the panel the radar looks through
  CHROME(k); s.put(k, 'frame', { to: fwd(.012) }).wall(k, 'frame', fwd(.012), { bevel: 0, out: true }).wall(k, 'grille', back(.045), { bevel: 0 }); BLACK(k, .9); s.put(k, 'grille', { to: back(.055) });
  const slat = (y: number, h: number, off: number, deep: number, e = .006) => { const X = half(y) + e, n = low ? 8 : 14; k.sheet(n, 4, (u, v) => { const x = lerp(-X, X, u), z = face(x, y) + off, a = ([[-h, deep], [-h * .8, 0], [0, -.004], [h * .8, 0], [h, deep]] as P2[])[Math.round(v * 4)]; return [x, y + a[0], z + a[1]]; }, {}); };
  for (const y of [.708, .632, .556]) { CHROME(k); slat(y, .0075, .004, .025); if (!low) { on(k, Z.plain, 0x3c4045, .3, .6); slat(y - .024, .005, .014, .02); GLOSS(k); slat(y - .043, .003, .028, .015); } }
  CHROME(k); for (const m of low ? [0] : [-1, 1]) k.sheet(2, low ? 6 : 12, (u, v) => { const y = lerp(.474, .770, v); return [m * .0085 + (u - .5) * (low ? .024 : .011), y, face(0, y) - .004 - (u === .5 ? .004 : 0)]; }, { flip: true });
  GLOSS(k); for (const m of [-1, 1]) k.sheet(4, 4, (u, v) => { const y = lerp(.590, .735, v), x = m * lerp(.017, .135, u); return [x, y, face(x, y) + .003]; }, { flip: m > 0 });
  // --- bumper: mesh behind the plate, an opening with two blades in each corner, the bright line underneath
  BLACK(k, .8); s.wall(k, 'mesh', back(.05), { bevel }).wall(k, 'vent', back(.05), { bevel }).put(k, 'vent', { to: back(.05) }); MESH(k); s.put(k, 'mesh', { to: back(.045) });
  if (!low) { CHROME(k); for (const m of [-1, 1]) for (const [y, a, b] of [[.422, .652, .879], [.362, .682, .877]] as const) k.sheet(8, 4, (u, v) => { const x = lerp(a, b, u), h = lerp(.0025, .007, u), c = ([[-h, .03], [-h * .8, 0], [0, -.003], [h * .8, 0], [h, .03]] as P2[])[Math.round(v * 4)]; return [m * x, y + c[0] + (u - .5) * .008, face(x, y) + .010 + c[1]]; }, { flip: m < 0 }); }
  CHROME(k); s.put(k, 'foot', { to: sink(-.005) }).wall(k, 'foot', sink(-.005), { out: true, bevel: 0 }); BLACK(k, .5); s.put(k, 'lip');
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .395, -2.522, { b: .002 }); BLACK(k, .5).box(.49, .125, .035, 0, .395, -2.503, { b: .003 });
  // --- lamps
  on(k, Z.chrome, 0x5d646b, .16, .55); s.put(k, 'lamp', { to: into(.034) }).wall(k, 'lamp', into(.034), { bevel }); on(k, Z.head, 0xf4f7ff, .12); s.put(k, 'drl', { to: into(.010) }); lens(k); s.put(k, 'trace', { to: into(.016) }); BLACK(k, .3); if (!low) s.wall(k, 'drl', into(.034), { bevel: 0, out: true }).wall(k, 'trace', into(.034), { bevel: 0, out: true });
  for (const [x, y, r] of [[.625, .698, .017], [.690, .706, .024], [.762, .716, .024], [.828, .728, .019]]) { const kd = k.detail; k.detail = 1; const f = s.find('front', x, y, ['lamp'], [-2.5, -2]); if (f) for (const m of [-1, 1]) { const c = into(.024)(f.p); k.push(m * c[0], c[1], c[2], m * -.30, -Math.PI / 2 + .1); STEEL(k, .12, 0xc4c8cc).lathe([[r * 1.25, -.012], [r * 1.28, .008], [r * 1.05, .010], [r, .003]], low ? 8 : 24); on(k, Z.head, 0xe6edf5, .06).lathe([[r, .003], [r * .72, .013], [r * .38, .018], [.0005, .019]], low ? 7 : 20); k.pop(); } k.detail = kd; }
  // --- tail: lamps lying on their side, the plate in its hollow, pipes and the dark strake between them
  on(k, Z.plain, 0x8e0a14, .09); s.put(k, 'tl', { to: sink(-.004) }); on(k, Z.tail, 0xd8161e, .2); s.put(k, 'led', { to: sink(-.0045) }).put(k, 'dot', { to: sink(-.0045) }); on(k, Z.plain, 0x6a090e, .3); s.wall(k, 'tl', sink(-.004), { out: true, bevel: 0 });
  paint(k); s.put(k, 'well', { to: back(-.020) }).wall(k, 'well', back(-.020), { bevel });
  on(k, Z.plain, 0xf1f0ea, .45).box(.33, .125, .008, 0, .842, 2.722, { b: .002, r: [.10, 0, 0] }); BLACK(k, .5).box(.345, .138, .02, 0, .842, 2.711, { b: .003, r: [.10, 0, 0] });
  on(k, Z.plain, 0xa81119, .18); s.put(k, 'reflector', { to: sink(-.002) }); GLOSS(k); s.put(k, 'strake', { to: back(-.012) }).wall(k, 'strake', back(-.012), { bevel });
  CHROME(k); s.put(k, ['pipe', 'line'], { to: sink(-.004) }); if (!low) s.wall(k, 'pipe', sink(-.004), { out: true, bevel: 0 }); BLACK(k, .6); s.wall(k, 'bore', back(-.05), { bevel: 0 }).put(k, 'bore', { to: back(-.05) });
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear']);
  // --- arches, floor, cabin
  liners(k, ARCH, .92, .60, .20); BLACK(k, .95); k.box(1.72, .03, 2.36, 0, .175, 0, { b: 0 }).box(1.16, .03, 3.9, 0, .205, -.18, { b: 0 }).box(1.30, .02, .30, 0, .215, -2.16, { b: 0 });
  k.sheet(low ? 8 : 16, 1, (u, v) => { const x = (u * 2 - 1) * .80; return [x, .318 - v * .10, 2.75 - Math.abs(x) ** 2.6 * .34 - v * .98]; }, { two: true });
  cabin(k, (x, z) => q.find('top', z, x, ['top', 'band', 'frit', 'rearfrit', 'screen', 'rear', 'dlo'])?.p[1] ?? 1.4);
  if (!low) for (const [i, [x, y, z]] of SCLASS.wheels.entries()) brake(k, x - Math.sign(x) * .02, y, z, i < 2 ? .172 : .165, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0x8b8e92);
  // --- the star on the bonnet
  { const z = -2.268, y = top(0, z); k.push(0, y, z); CHROME(k); k.lathe([[.0001, .010], [.010, .010], [.016, .004], [.017, -.004]], low ? 8 : 18); k.cyl([0, .005, 0], [0, .030, 0], .0035, .003, 8); k.push(0, .066, 0); emblem(k, .037, .006); k.pop(); k.pop(); }
  { const f = s.find('front', 0, .985, ['tail'], [2.3, 3]); if (f) { k.push(0, f.p[1], f.p[2] + .005, 0, Math.atan2(f.n[1], f.n[2]) * -1); emblem(k, .042, .007); k.pop(); } }
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .90, .6, -.905], side = sign > 0 ? 'r' as const : 'l' as const; for (const o of [d, g]) o.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }); GLOSS(d); s.put(d, 'window', { side }); CHROME(d); s.put(d, 'doorarc', { side, to: sink(-.003) }); if (!low) s.wall(d, 'doorarc', sink(-.003), { side, out: true, bevel: 0 }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x1a1b1e, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.84, .22, u), y = lerp(.30, .96, v), o = q.find('side', z, y, ['door', 'side', 'gap']); return [sign * ((o?.p[0] ?? .90) - .05), y, z]; }, { two: true }); else { s.put(d, 'door', { side, flip: true, to: inn(.055) }); s.wall(d, 'door', inn(.055), { side, bevel: 0, out: true }).put(d, 'window', { side, flip: true, to: inn(.018) }).wall(d, 'doorglass', inn(.018), { side, bevel: 0 }); }
    on(d, Z.plain, HIDE, .7).box(.065, .05, .56, sign * .835, .72, -.28, { b: .016 });
    on(d, Z.plain, 0x33211a, .22).box(.03, .045, .66, sign * .862, .850, -.30, { b: .008 }); CHROME(d).box(.014, .020, .10, sign * .842, .80, -.56, { b: .004 });
    if (!low) { CHROME(d); blade(d, s, sign, .070, .930); d.push(sign * .872, .46, -.70, 0, 0, sign * Math.PI / 2); d.lathe([[.078, 0], [.076, .010], [.070, .012]], 24); on(d, Z.plain, 0x6a6e73, .5, .6).lathe([[.070, .010], [.001, .010]], 20); d.pop(); }
    BLACK(d, .5).beam([sign * .845, .995, -.60], [sign * .90, 1.020, -.585], .06, .035, { b: .008 }); paint(d); mirror(d, sign, [-.037, .250, .03], 1.45, true, .80);
    for (const o of [d, g]) o.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, .86, .186); st.push(0, .021, 0, 0, -Math.PI / 2); emblem(st, .027, .004); st.pop(); CHROME(st); for (const m of [-1, 1]) st.beam([m * .016, .004, .055], [m * .020, .002, .150], .016, .010, { b: 0 }); const w = K(); rim(w);
  // --- badges
  const B = K(), F: P2 = [-3, -2], T: P2 = [2.3, 3], tail = ['tail', 'gap', 'strip', 'top', 'band'];
  badge(B, s, CELLS.name, 'front', 1, -.500, .966, .165, .036, .002, tail, T); badge(B, s, CELLS.drive, 'front', 1, .505, .966, .155, .030, .002, tail, T); badge(B, s, CELLS.ring, 'front', -1, 0, .8225, .036, .024, .002, ['top', 'nose', 'gap'], F);
  flat(B, CELLS.long, -1, 0, .395, -2.5275, .465, .106); flat(B, CELLS.short, 1, 0, .842, 2.7275, .325, .121, -.10); flat(B, CELLS.dials, 1, -.385, .965, -.536, .305, .122, .14); flat(B, CELLS.tablet, 1, 0, .765, -.505, .200, .262, .42);
  return { body, glass, doors, decals: [{ kit: B, draw: sclassLettering }], steer: { kit: st, at: [-.385, .84, -.375], axis: unit([0, .42, .91]) }, wheel: [w, w] };
}
