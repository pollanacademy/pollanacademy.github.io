/** What the automatic scooters have in common below their panels: fork, bar, mirrors, belt engine, shock, plate. All in vehicle space. */
import * as THREE from 'three';
import { Kit, type V3 } from '../world/kit.ts';
import { lerp, mix3, Net } from './body.ts';
import { BLACK, on, RUBBER, STEEL, Z } from './paint.ts';
import { add, bolt, curve, DARK, draw, loft, low, MATT, pair, polar, pw, SATIN, seen, side, sub, unit, wing } from './parts.ts';

const S = (z: number, y: number, x = 0): V3 => [x, y, z], { bar, pod } = side(S);
export const AMBER = (k: Kit) => on(k, Z.turn, 0xd98a18, .2), WHITE = (k: Kit) => on(k, Z.head, 0xf4f8ff, .2), CHROME = (k: Kit) => on(k, Z.plain, 0xc3c9ce, .14, .4);

/** Everything `fn` draws, given in vehicle space, moved into the space of the steering head. */
export function headed(k: Kit, head: V3, up: V3, fn: () => void) {
  k.pushM(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...up))).setPosition(new THREE.Vector3(...head)).invert()); fn(); k.pop();
}
/** Fork: lower legs `x` out, `a` long, bright tubes up to `b`, axle at `hub`, yoke and column to the steering head. */
export function fork(k: Kit, hub: V3, up: V3, head: V3, x: number, a: number, b: number, dark = true) {
  const at = (q: number, t: number): V3 => add([q, hub[1], hub[2]], up, t), leg = () => (dark ? BLACK(k, .38) : on(k, Z.plain, 0xa9adb1, .36, .6));
  pair(k, () => { leg().cyl(at(x, -.035), at(x, a), .02, .018, 14); k.cyl(at(x, a), at(x, a + .015), .021, .019, 14); STEEL(k, .25, 0xb4b8bc).cyl(at(x, a + .015), at(x, b), .0135, .0135, 12); STEEL(k, .3).cyl([x + .019, hub[1], hub[2]], [x + .028, hub[1], hub[2]], .012, .011, 6); });
  BLACK(k, .5); k.cyl([-x - .02, hub[1], hub[2]], [x + .02, hub[1], hub[2]], .009, .009, 8); k.tube([at(-x, b), at(x, b)], .02, 12, true); k.cyl(add(head, up, -.24), add(head, up, .08), .027, .022, 14);
}
/** Brake caliper on its bracket behind the leg, with the hose. `s` 1 on the right. */
export function caliper(k: Kit, z: number, y: number, s: 1 | -1, body: () => Kit, x = .064) {
  body(); bar(k, [[z - .008, y + .034, x * s, .018, .018], [z + .004, y, x * s, .02, .026], [z - .006, y - .034, x * s, .018, .018]], 12, .45); BLACK(k, .4); bar(k, [[z - .08, y + .012, (x + .012) * s, .012, .015], [z - .04, y + .006, (x + .014) * s, .012, .018], [z - .004, y, (x + .014) * s, .01, .016]], 10, .5);
  STEEL(k, .3); for (const d of [.018, -.018]) bolt(k, [(x + .022) * s, y + d, z], [s, 0, 0], .006); BLACK(k, .6).tube(curve([[(x + .008) * s, y + .034, z + .012], [(x + .024) * s, y + .09, z + .03], [(x + .024) * s, y + .16, z + .024], [(x + .008) * s, y + .24, z + .024], [.045 * s, y + .33, z + .06]], k), .0045, 6);
}
/** Grips, switches and levers. `G`: four points of the right half of the bar, the rubber lies between the last two; `L` the lever, `box` the middle of the switch box. */
export function controls(k: Kit, G: V3[], L: V3[], box: V3, bright = true) {
  const fine = !low(k), n = Math.round(Math.hypot(...sub(G[3], G[2])) / .0148) - 1; pair(k, () => {
    const d = unit(sub(G[3], G[2])); BLACK(k, .4).tube(G, .011, 10); RUBBER(k).cyl(G[2], G[3], .016, .016, 16); for (let i = 0; i < (fine ? n : 3); i++) { const p = add(G[2], d, .013 + i * .0145); k.cyl(p, add(p, d, .006), .0176, .0176, 14, false); } BLACK(k, .35).cyl(add(G[3], d, -.004), add(G[3], d, .014), .0185, .0155, 16);
    k.push(...box, -.28); BLACK(k, .45).box(.046, .052, .036, 0, 0, 0, { b: .01 }); on(k, Z.plain, 0x4a4d52, .5).box(.014, .012, .008, -.007, .012, .019, { b: .003 }); k.box(.012, .01, .008, .008, -.01, .019, { b: .003 }); k.pop();
    const N = new Net([L]), e = N.at(0, L.length - 1); (bright ? STEEL(k, .3, 0xc8ccd0) : BLACK(k, .4)).tube(curve(L, k), t => lerp(.008, .0045, t), 8); k.cyl(add(e, [-.004, .001, -.002]), add(e, [.004, -.001, .002]), .008, .008, 10); BLACK(k, .4).box(.03, .026, .03, L[0][0] + .006, L[0][1], L[0][2] + .004, { b: .006 });
  });
}
/** Mirrors: `P` the outline of the right one from the front, `z` how far back, `stem` the arm from the cover up; `round` 0 straight edges, 1 a smooth loop; `shell` and `arm` their paint. */
export function mirrors(k: Kit, P: [number, number][], z: number, stem: V3[], round = .25, shell = () => SATIN(k), arm = () => BLACK(k, .45)) {
  const m = P.length, c: [number, number] = [P.reduce((s, p) => s + p[0], 0) / m, P.reduce((s, p) => s + p[1], 0) / m], loop = new Net([[P[m - 1], ...P, P[0], P[1]].map(([x, y]): V3 => [x, y, 0])]);
  const at = (u: number, s: number, e: number): V3 => { const t = 1 + u * m, i = Math.min(m, Math.floor(t)), p = mix3(mix3(loop.at(0, i), loop.at(0, i + 1), t - i), loop.at(0, t), round), x = lerp(c[0], p[0], s), y = lerp(c[1], p[1], s); return [x, y, z + (x - c[0]) * -.12 + (y - c[1]) * .05 + e]; }, prof: [number, number][] = [[.94, 0], [1, -.003], [.98, -.014], [.84, -.028], [.5, -.04], [.001, -.043]];
  pair(k, () => { const a = stem[0]; BLACK(k, .45).cyl(add(a, [0, -.025, 0]), add(a, [0, .008, 0]), .012, .0095, 10); arm().tube(curve(stem, k), .006, 8); shell().sheet(24, 5, (u, v) => at(u, ...prof[Math.round(v * 5)])); STEEL(k, .04, 0xaebac2).sheet(24, 1, (u, v) => at(1 - u, lerp(.94, .001, v), -.001)); });
}
/** Shock with its spring, from the engine at `a` up to the frame at `b`. */
export function shock(k: Kit, a: V3, b: V3, turns = 7) {
  const t = (q: number) => mix3(a, b, q), n = low(k) ? 20 : 60; STEEL(k, .28, 0xb9bdc1).cyl(t(-.04), t(.45), .016, .015, 12); STEEL(k, .3).cyl(t(.4), t(1), .008, .008, 8); BLACK(k, .5); k.cyl(t(.9), t(1.02), .025, .022, 14); k.cyl(t(.3), t(.34), .027, .027, 14);
  on(k, Z.plain, 0x26272a, .3, .4).tube(new Array(n + 1).fill(0).map((_, i): V3 => { const q = i / n, p = t(lerp(.33, .92, q)), w = q * Math.PI * 2 * turns; return [p[0] + Math.cos(w) * .022, p[1], p[2] + Math.sin(w) * .022]; }), .0048, 6);
}
/** Number plate between two points of the middle line, with the wing of the maker on it or bare. */
export function plate(k: Kit, a: V3, b: V3, winged: boolean, w = .108) {
  const n = unit([0, b[2] - a[2], a[1] - b[1]]), y = unit(sub(a, b)); on(k, Z.plain, 0x111214, .6).sheet(2, 2, (u, v) => add([lerp(-w, w, u), lerp(a[1], b[1], v), lerp(a[2], b[2], v)], n, .002), { two: true, thick: .003 });
  if (winged) { k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...y), new THREE.Vector3(...n)).setPosition(...add(mix3(a, b, .42), n, .0045))); wing(k, .1, 0xdfe2e5); k.pop(); }
}
/** Mudguard that swings with the engine. */
export const hugger = (k: Kit, r: number, hub: V3, w = .078, d0 = -88, d1 = 10) => MATT(k).sheet(10, low(k) ? 7 : 14, (u, v) => { const s = u * 2 - 1, p = polar(r - .024 * Math.abs(s) ** 3, lerp(d0, d1, v), s * lerp(w, w - .01, v)); return [p[0], p[1] + hub[1], p[2] + hub[2]]; }, { two: true, thick: .004 });
/** Belt engine: on the left its long cover, the drive at the wheel, the air box above and the kick start; round the crank a dark block. `dz`, `dy` move it, `box` false leaves the air box out. */
export function belt(k: Kit, hub: V3, dz = 0, dy = 0, box = true) {
  const m = (p: [number, number][]) => p.map(([z, y]): [number, number] => [z + dz, y + dy]), dots = (x: number, p: [number, number][]) => { STEEL(k, .3); for (const [z, y] of m(p)) bolt(k, [x, y, z], [-1, 0, 0], .007, .005); };
  DARK(k); bar(k, [[.12, .24, 0, .1, .05], [.24, .28, 0, .11, .08], [.38, .3, 0, .11, .08], [.5, .31, 0, .08, .06], [.58, .31, -.02, .05, .04]].map(q => [q[0] + dz, q[1] + dy, q[2], q[3], q[4]]), 10, .5);
  STEEL(k, .42, 0x9a9da2); pod(k, m([[.5, .345], [.6, .372], [.68, .352], [.722, .31], [.718, .245], [.665, .2], [.56, .2], [.48, .24]]), -.075, -.165, .016); BLACK(k, .5); pod(k, m([[.17, .29], [.22, .355], [.32, .378], [.48, .366], [.58, .35], [.605, .29], [.56, .235], [.42, .2], [.26, .2], [.18, .235]]), -.075, -.19, .018); DARK(k); pod(k, m([[.22, .29], [.26, .33], [.33, .335], [.37, .29], [.33, .245], [.26, .245]]), -.18, -.196, .004);
  dots(-.19, [[.202, .315], [.34, .362], [.54, .345], [.54, .245], [.28, .216], [.42, .216]]); dots(-.165, [[.665, .325], [.685, .245], [.6, .218]]); STEEL(k, .3).cyl([.05, hub[1], hub[2]], [.09, hub[1], hub[2]], .013, .012, 6);
  if (box) { MATT(k); pod(k, m([[.36, .42], [.38, .49], [.45, .52], [.6, .51], [.68, .475], [.7, .42], [.64, .395], [.46, .39]]), -.095, -.24, .024); BLACK(k, .5); pod(k, m([[.42, .43], [.44, .48], [.58, .485], [.64, .455], [.62, .42], [.48, .415]]), -.23, -.249, .007); }
  const q = (x: number, y: number, z: number): V3 => [x, y + dy, z + dz]; BLACK(k, .45).tube([q(-.19, .285, .28), q(-.232, .28, .285), q(-.247, .26, .33), q(-.252, .22, .43), q(-.26, .21, .48)], .0075, 8); k.cyl(q(-.25, .21, .48), q(-.3, .21, .485), .011, .011, 10); k.cyl(q(-.18, .285, .28), q(-.234, .285, .28), .016, .015, 12);
}
/** Main stand, folded up under the engine. */
export function mainStand(k: Kit, z: number, y: number) { BLACK(k, .5); pair(k, () => { k.tube([[.06, y, z], [.08, y - .03, z + .08], [.13, y - .07, z + .19], [.145, y - .082, z + .23]], .0095, 8); k.box(.035, .01, .05, .147, y - .088, z + .24, { b: .003 }); }); k.tube([[-.1, y - .05, z + .13], [.1, y - .05, z + .13]], .008, 8); }
/** Silencer on the right from sections [back, up, out, half width, half height, lean of the front], its pipe from the cylinder, and an end cap. */
export function silencer(k: Kit, s: number[][], pipe: V3[], skin: () => Kit) {
  STEEL(k, .4, 0x55524f).tube(curve(pipe, k), .015, 10); skin(); const a = s[0], z = s[s.length - 1], cap = (q: number[], d: number): number[][] => [[q[0] + d * .5, q[1] + d * .12, q[2], q[3] * .8, q[4] * .8, q[5] * .8], [q[0] + d * .55, q[1] + d * .13, q[2], .001, .001, 0]];
  loft(k, [...cap(a, -.014).reverse(), ...s, ...cap(z, .016)], 22, .5); const e = s[s.length - 2], d = unit([0, z[1] - e[1], z[0] - e[0]]), p: V3 = [z[2], z[1] - .005, z[0] + .006]; BLACK(k, .5).cyl(p, add(p, d, .02), .024, .022, 16); DARK(k).cyl(add(p, d, .0195), add(p, d, .0206), .016, .016, 12);
}
/** A lens given by half its outline, from the middle of the top edge round to the middle of the bottom edge: returns a painter for a ring of it, from `s0` to `s1` of its size, `o` above the panel. */
export const lens = (k: Kit, n: Net, P: [number, number][], m: number, round = false) => { const f = seen(n), C = new Net([P.map(([x, y]): V3 => [x, y, 0])]), out = (u: number): [number, number] => { if (round) { const p = C.at(0, u * (P.length - 1)); return [Math.max(0, p[0]), p[1]]; } const t = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(t)), g = t - i; return [lerp(P[i][0], P[i + 1][0], g), lerp(P[i][1], P[i + 1][1], g)]; };
  return (s0: number, s1: number, o: number, nu = 2 * (P.length - 1), nv = 3, u0 = 0, u1 = 1) => pair(k, () => k.sheet(low(k) ? Math.max(P.length - 1, Math.ceil(nu / 2)) : nu, low(k) ? Math.ceil(nv / 2) : nv, (u, v) => { const e = out(lerp(u0, u1, u)), s = lerp(s0, s1, v), q = f(e[0] * s, m + (e[1] - m) * s); return add(n.at(...q), n.normal(...q), o); }, { flip: true })); };
/** Rail round the back of the seat: outer and inner edge from the seat to the middle behind it, `h` half its height. */
export const rail = (k: Kit, out: V3[], inn: V3[], h: number, p = .6) => { const O = new Net([out]), I = new Net([inn]), c = out.length - 1; pair(k, () => k.sheet(8, c * (low(k) ? 1 : 3), (u, v) => { const a = u * Math.PI * 2, o = O.at(0, v * c), m = mix3(o, I.at(0, v * c), .5); return add(add(m, sub(o, m), pw(Math.cos(a), p)), [0, 1, 0], pw(Math.sin(a), p) * h); })); };
/** A dark inside for a panel that wraps something, for example a mudguard. */
export const lined = (k: Kit, n: Net, d = .007) => { DARK(k); draw(k, n, { off: -d }); };
