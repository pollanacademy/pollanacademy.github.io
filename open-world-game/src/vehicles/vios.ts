/** Toyota Vios G as sold in Vietnam since 2023: skin from viosbody.ts, everything that hangs on it from here. */
import { Kit, type V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import { mirror, steering, unit } from './carparts.ts';
import { alloy, badge, bench, chair, comb, console, dash, flat, handle, liners, scuttle, shell, tyre, wipers } from './everyday.ts';
import { BLACK, GLOSS, MESH, on, STEEL, Z } from './paint.ts';
import { type P2, sink, type Skin } from './skin.ts';
import type { Built } from './types.ts';
import { CELLS, viosLettering } from './viosbadge.ts';
import { ARCH, carve, EDGE, FOG, FZ, gaps, MESHED, R, RZ, viosSkin } from './viosbody.ts';
import { brake } from './wheel.ts';

export const VIOS = { wheels: [[-.7375, R, FZ], [.7375, R, FZ], [-.730, R, RZ], [.730, R, RZ]] as V3[], radius: [R, R] as [number, number], seat: [-.36, .53, .10] as V3 };

function cabin(k: Kit, roof: (x: number, z: number) => number) {
  const low = k.detail < .6;
  scuttle(k, [-1.04, .985], .66, roof);
  dash(k, [[-1.04, .985], [-.86, 1.000], [-.68, .995], [-.60, .975], [-.575, .93], [-.60, .86], [-.60, .78], [-.63, .68], [-.72, .56], [-.80, .36]], .66, .74, { x: -.36, w: .20, h: .045, at: 2.6 });
  STEEL(k, .35, 0x9a9da1).tube([[.16, .845, -.592], [.30, .870, -.588], [.52, .905, -.590], [.70, .925, -.605]], .006, 5); if (!low) for (const m of [-1, 1]) k.beam([m * .135 - .0, .93, -.566], [m * .10, .50, -.560], .012, .02, { b: .003 });
  // vents, screen, switches
  BLACK(k, .5).box(.235, .058, .03, 0, .845, -.592, { b: .006 }).box(.13, .05, .03, .64, .885, -.610, { b: .006 }).box(.09, .05, .03, -.655, .885, -.612, { b: .006 }); GLOSS(k).box(.245, .150, .022, 0, .965, -.565, { b: .005, r: [-.12, 0, 0] }).box(.235, .085, .02, 0, .755, -.592, { b: .005, r: [.10, 0, 0] });
  if (!low) { STEEL(k, .4, 0x6a6d71); for (const x of [-.058, .058]) for (const y of [-.012, .004, .018]) k.box(.10, .003, .01, x, .845 + y, -.574, { b: 0 }); for (const x of [-.08, .08]) { k.push(x, .755, -.578, 0, Math.PI / 2); k.lathe([[.021, 0], [.019, .014], [.001, .015]], 16); k.pop(); } }
  BLACK(k, .35); k.push(-.36, .925, -.572, 0, -.16); k.box(.35, .13, .012, 0, 0, -.006, { b: .004 }); k.pop();
  console(k, [[-.62, .62, .12], [-.45, .56, .115], [-.28, .50, .105], [.05, .49, .10], [.12, .58, .10], [.34, .60, .10], [.40, .50, .10]], .20);
  STEEL(k, .3, 0x9a9da1).cyl([0, .53, -.33], [0, .60, -.335], .009, .009, 8); BLACK(k, .35).cyl([0, .60, -.335], [0, .675, -.342], .022, .026, 12);
  shell(k, { roof, z: [-.33, 1.14], w: .53, floor: .195, fz: [-1.0, 1.45], fw: .74, mirror: [0, 1.255, -.455] });
  if (!low) { STEEL(k, .4, 0x7d8084).box(.05, .08, .012, -.24, .34, -.86, { r: [-.5, 0, 0], b: .003 }).box(.09, .055, .012, -.38, .36, -.84, { r: [-.5, 0, 0], b: .003 }); }
  BLACK(k, .5).cyl([-.36, .80, -.41], [-.36, .86, -.60], .038, .055, 12);
  for (const x of [-.36, .36]) chair(k, [x, VIOS.seat[1], VIOS.seat[2]]); bench(k, .53, .92, .63);
  // parcel shelf, pillars between the doors, wall behind the bench
  on(k, Z.plain, 0x1d1e21, .95).sheet(6, 3, (u, v) => { const z = lerp(1.22, 1.80, v); return [(u * 2 - 1) * lerp(.64, .56, v), 1.035 + v * .03, z]; }, { two: true }); BLACK(k, .8); for (const m of [-1, 1]) k.beam([m * .725, .30, .30], [m * .715, .98, .30], .09, .05, { b: .005 }).beam([m * .72, .98, .30], [m * .57, 1.38, .30], .07, .045, { b: .005 });
  on(k, Z.tail, 0xb01217, .3).box(.16, .018, .02, 0, 1.085, 1.70, { b: .003 });
}
/** Six blades that hook round at the rim, black with a cut face. Radius in metres, degrees from three o'clock. */
function rim(k: Kit) {
  tyre(k, R, .185, .203, .066);
  alloy(k, { R: .209, x: .056, n: 6, bolts: 4, hub: .031, dark: () => GLOSS(k), bright: () => on(k, Z.plain, 0xe9ebec, .3, .3),
    hole: [[.098, 12], [.100, 30], [.104, 47], [.158, 49], [.178, 42], [.193, 34], [.196, 20], [.197, 4], [.188, 1], [.172, 8], [.13, 8.5]],
    cut: [[[.056, -2], [.056, 4], [.10, 6.2], [.171, 5.4], [.184, -2], [.189, -3.4], [.194, -3.2], [.200, -1], [.2015, 6], [.2015, 14], [.2015, 24], [.2015, 34], [.2085, 35], [.2085, 24], [.2085, 13], [.2085, 2], [.2085, -8], [.2085, -20], [.192, -18.5], [.164, -8.3], [.10, -5.5]]] });
}

const skins = new Map<number, Skin>();
export function vios(detail: number): Built {
  const K = () => new Kit(() => 0, detail, 14), body = K(), glass = K(), k = body, ao = (_: number, y: number) => lerp(.38, 1, Math.min(1, Math.max(0, (y - .05) / .5))), low = detail < .6;
  k.aoFn = ao; let s = skins.get(detail); if (!s) skins.set(detail, s = gaps(carve(viosSkin(detail), low ? 16 : 40), low)); const q = s;
  const paint = (o: Kit) => on(o, Z.paint, 0xffffff, .42, .55), bevel = low ? 0 : .002;
  const back = (d: number) => (p: V3): V3 => [p[0], p[1], p[2] + d], inn = (d: number) => (p: V3): V3 => [p[0] - d, p[1], p[2]];
  const into = (d: number) => (p: V3): V3 => [p[0] - d * .45, p[1] - d * .35, p[2] + d * .75], round = (d: number) => (p: V3): V3 => [p[0] - d * .5, p[1], p[2] - d * .85];
  const top = (x: number, z: number) => q.find('top', z, Math.abs(x))?.p[1] ?? 1, clear = (o: Kit) => on(o, Z.chrome, 0xd9dcdf, .16, .35);
  // --- painted skin and its returns
  paint(k); s.put(k, ['top', 'band', 'nose', 'side', 'tail']).put(k, 'cup2', { to: inn(.006) }).wall(k, 'cup2', inn(.006), { bevel }).wall(k, 'hole', inn(low ? .03 : .045), { bevel: low ? 0 : .005 }); s.put(k, 'fuel', { side: 'r' });
  BLACK(k, .85); s.put(k, 'fuel', { side: 'l', to: sink(.004) }).put(k, 'gap', { to: sink(.0012) }).wall(k, 'door', inn(.09), { bevel: 0 });
  BLACK(k, .6); s.put(k, 'cowl', { to: sink(.014) }).wall(k, 'cowl', sink(.014), { bevel }); GLOSS(k); s.put(k, ['dlo', 'frit', 'rearfrit']);
  STEEL(k, .3, 0xb8bbbf); for (const m of [1, -1] as const) handle(k, s, m, .905, 1.115, .872, .006, ['side', 'cup2']);
  wipers(k, top, [[[-.50, -1.05], [-.60, -1.00], [.02, -1.045]], [[.10, -1.10], [.06, -1.06], [.50, -.995]]]);
  // --- nose: one big gloss black mask with a slot under the bar, a mesh low down and a fog lamp in each corner
  GLOSS(k); s.put(k, 'mask', { to: back(.012) }).wall(k, 'mask', back(.012), { bevel: low ? 0 : .003 }); s.put(k, 'wing', { to: back(.002) }).wall(k, 'wing', back(.012), { bevel: 0, out: true }); BLACK(k, .8); s.wall(k, 'intake', back(.07), { bevel }).put(k, 'intake', { to: back(.07) }).wall(k, 'mesh', back(.075), { bevel }); if (low) { MESH(k); s.put(k, 'mesh', { to: back(.04) }); } else { BLACK(k, .95); s.put(k, 'mesh', { to: back(.075) }); GLOSS(k); comb(k, MESHED, (x, y) => (s.find('front', x, y, ['mesh', 'mask'], [-3, -1.9])?.p[2] ?? -2.08) + .022, .074, .046, .0065, .022); }
  STEEL(k, .25, 0xc9ccd0).tube([...EDGE.map(([x, y]): V3 => [-x, y, 0]), ...[...EDGE].reverse().map(([x, y]): V3 => [x, y, 0])].map(([x, y]): V3 => [x, y, (s.find('front', Math.abs(x), y, undefined, [-3, -1.9])?.p[2] ?? -2.1) - .001]), .0048, low ? 3 : 5);
  BLACK(k, .45); s.put(k, 'lip', { to: back(-.006) }); if (!low) k.box(.70, .012, .02, 0, .592, -2.095, { b: .003 });
  BLACK(k, .9); s.put(k, 'slit', { to: back(.02) }).wall(k, 'slit', back(.02), { bevel }); BLACK(k, .5); s.put(k, 'fog', { to: into(.04) }).wall(k, 'fog', into(.04), { bevel });
  { const kd = k.detail; k.detail = 1; const f = s.find('front', FOG[0], FOG[1], ['fog'], [-2.3, -1.6]); if (f) for (const m of [-1, 1]) { const c = into(.030)(f.p); k.push(m * c[0], c[1], c[2], m * -.35, -Math.PI / 2); STEEL(k, .2, 0xaeb2b6).lathe([[.034, -.01], [.035, .012], [.030, .013]], low ? 12 : 24); on(k, Z.head, 0xe9eef2, .1).lathe([[.030, .010], [.016, .016], [.0005, .018]], low ? 10 : 20); k.pop(); } k.detail = kd; }
  // plate on the mask
  on(k, Z.plain, 0xf1f0ea, .45).box(.47, .110, .008, 0, .485, -2.168, { b: .002 }); BLACK(k, .5).box(.49, .125, .03, 0, .485, -2.155, { b: .003 });
  // --- lamps
  on(k, Z.plain, 0x26282c, .16, .3); s.put(k, 'lamp', { to: into(.030) }).wall(k, 'lamp', into(.030), { bevel }); clear(k); s.put(k, 'blink', { to: into(.012) }); on(k, Z.chrome, 0xb4b9be, .22, .5); s.put(k, 'trace', { to: into(.012) }); on(k, Z.turn, 0xe07a22, .2); s.put(k, 'amb', { to: into(.012) }); on(k, Z.head, 0xf4f7ff, .12); s.put(k, 'drl', { to: into(.010) }); BLACK(k, .3); if (!low) s.wall(k, 'drl', into(.030), { bevel: 0, out: true }).wall(k, 'blink', into(.030), { bevel: 0, out: true });
  { const kd = k.detail; k.detail = 1; const f = s.find('front', .640, .812, ['lamp'], [-2.2, -1.5]); if (f) for (const m of [-1, 1]) { const c = into(.022)(f.p); k.push(m * c[0], c[1], c[2], m * -.30, -Math.PI / 2 + .1); STEEL(k, .12, 0xc4c8cc).lathe([[.036, -.012], [.037, .010], [.031, .012], [.029, .004]], low ? 12 : 28); on(k, Z.head, 0xe6edf5, .06).lathe([[.029, .004], [.021, .014], [.011, .019], [.0005, .020]], low ? 10 : 24); k.pop(); } k.detail = kd; }
  // --- tail: lamps, plate in its hollow, black strip with red reflectors
  on(k, Z.plain, 0xc90f1c, .10); s.put(k, 'tl', { to: sink(-.004) }); on(k, Z.tail, 0xc8141c, .2); s.put(k, 'led', { to: sink(-.0045) }); on(k, Z.reverse, 0xd6d9db, .16); s.put(k, 'clear', { to: sink(-.002) }); on(k, Z.turn, 0xc99a74, .2); s.put(k, 'amber', { to: sink(-.002) }); on(k, Z.plain, 0x7a0b10, .3); s.wall(k, 'tl', sink(-.004), { out: true, bevel: 0 });
  paint(k); s.put(k, 'well', { to: back(-.016) }).wall(k, 'well', back(-.016), { bevel });
  on(k, Z.plain, 0xf1f0ea, .45).box(.33, .150, .008, 0, .785, 2.158, { b: .002, r: [.02, 0, 0] }); BLACK(k, .5).box(.345, .165, .02, 0, .785, 2.147, { b: .003, r: [.02, 0, 0] });
  BLACK(k, .5); s.put(k, 'strip', { to: round(.008) }).wall(k, 'strip', round(.008), { bevel }); on(k, Z.plain, 0xa81119, .18); s.put(k, 'reflector', { to: round(.010) });
  BLACK(k, .85).sheet(low ? 8 : 16, 1, (u, v) => { const x = (u * 2 - 1) * .72, z = 2.215 - Math.abs(x) ** 2.4 * .42; return [x, .327 - v * .02, z - v * .5]; }, { two: true }); STEEL(k, .3, 0x9b9ea2).cyl([-.50, .275, 1.70], [-.50, .275, 2.06], .024, .024, low ? 8 : 16, false); BLACK(k, .8).cyl([-.42, .285, 1.75], [.35, .285, 1.72], .085, .085, low ? 8 : 16);
  // --- shark fin
  paint(k).sheet(low ? 6 : 12, low ? 4 : 7, (u, v) => { const a = u * Math.PI * 2, t = v, c = Math.cos(a), z = 1.015 + t * .055 + c * lerp(.085, .012, t ** .8), x = Math.sin(a) * lerp(.026, .003, t ** .7) * (c > 0 ? 1 : .8); return [x, top(0, 1.02) - .004 - (z - 1.02) * .22 * (1 - t) + t * .062, z]; });
  on(glass, Z.plain); s.put(glass, ['screen', 'quarter', 'rear']);
  // --- arches, floor, cabin
  liners(k, ARCH, .835, .56, .215); BLACK(k, .95); k.box(1.56, .03, 1.76, 0, .222, 0, { b: 0 }).box(1.1, .03, 3.3, 0, .225, .05, { b: 0 }).box(1.36, .02, .34, 0, .245, -1.76, { b: 0 });
  cabin(k, (x, z) => q.find('top', z, x, ['top', 'band', 'frit', 'rearfrit', 'screen', 'rear', 'dlo'])?.p[1] ?? 1.4);
  if (!low) for (const [i, [x, y, z]] of VIOS.wheels.entries()) brake(k, x - Math.sign(x) * .02, y, z, i < 2 ? .128 : .115, x > 0 ? 1 : -1, i < 2 ? 1.9 : -1.9, 0x8b8e92);
  const doors = ([1, -1] as const).map(sign => {
    const d = K(), g = K(), at: V3 = [sign * .80, .6, -.87], side = sign > 0 ? 'r' as const : 'l' as const; for (const o of [d, g]) o.push(-at[0], -at[1], -at[2]); d.aoFn = (_x, y) => ao(0, y + at[1]);
    paint(d); s.put(d, 'door', { side }).put(d, 'cup', { side, to: inn(.006) }).wall(d, 'cup', inn(.006), { side, bevel }); GLOSS(d); s.put(d, 'frame', { side }); on(g, Z.plain); s.put(g, 'doorglass', { side });
    on(d, Z.plain, 0x1a1b1e, .85); if (low) d.sheet(7, 5, (u, v) => { const z = lerp(-.80, .22, u), y = lerp(.33, .96, v), o = q.find('side', z, y, ['door', 'side', 'gap', 'cup']); return [sign * ((o?.p[0] ?? .80) - .05), y, z]; }, { two: true }); else { s.put(d, ['door', 'cup'], { side, flip: true, to: inn(.055) }); s.wall(d, 'door', inn(.055), { side, bevel: 0, out: true }).put(d, 'frame', { side, flip: true, to: inn(.018) }).wall(d, 'doorglass', inn(.018), { side, bevel: 0 }); }
    BLACK(d, .6).box(.055, .05, .52, sign * .735, .70, -.30, { b: .014 }); STEEL(d, .35, 0xa4a7ab).box(.012, .018, .09, sign * .748, .84, -.52, { b: .004 });
    STEEL(d, .3, 0xb8bbbf); handle(d, s, sign, 0, .21, .835, .006, ['door', 'cup']);
    BLACK(d, .5).beam([sign * .755, .995, -.735], [sign * .83, 1.015, -.715], .06, .035, { b: .008 }); paint(d); mirror(d, sign, [-.098, .238, -.065], 1.42, true, .86);
    for (const o of [d, g]) o.pop(); return { kit: d, glass: g, at, sign };
  });
  const st = K(); steering(st, 1, .182); STEEL(st, .35, 0x9a9da1).beam([-.028, -.004, .06], [-.02, -.004, .165], .012, .008).beam([.028, -.004, .06], [.02, -.004, .165], .012, .008); const w = K(); rim(w);
  // --- badges
  const B = K(), F: P2 = [-3, -1.9], T: P2 = [1.8, 3], tail = ['tail', 'well', 'gap', 'strip', 'top'];
  badge(B, s, CELLS.front, 'front', -1, 0, .722, .160, .112, .004, ['nose', 'gap', 'slit'], F); badge(B, s, CELLS.emblem, 'front', 1, 0, .942, .128, .088, .004, tail, T); badge(B, s, CELLS.name, 'front', 1, -.445, .752, .155, .034, .002, tail, T); badge(B, s, CELLS.grade, 'front', 1, .435, .760, .036, .030, .002, tail, T);
  flat(B, CELLS.long, -1, 0, .485, -2.1735, .465, .106); flat(B, CELLS.short, 1, 0, .785, 2.1635, .325, .145, -.02); flat(B, CELLS.screen, 1, -.36, .925, -.561, .31, .105, .16); flat(B, CELLS.touch, 1, 0, .965, -.5525, .222, .128, .12);
  return { body, glass, doors, decals: [{ kit: B, draw: viosLettering }], steer: { kit: st, at: [-.36, .815, -.375], axis: unit([0, .42, .91]) }, wheel: [w, w] };
}
