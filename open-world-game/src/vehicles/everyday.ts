/** What the everyday cars share: cushioned seats, a flat-topped dash, cut alloy wheels, door handles, wipers and the like. */
import type { Kit, V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import type { Cell } from './carbadge.ts';
import { along } from './carparts.ts';
import { BLACK, GLOSS, on, RUBBER, STEEL, Z } from './paint.ts';
import type { P2, Skin, View } from './skin.ts';
import { carSpot } from './plates.ts';

const P = Math.PI, se = (n: number, e: number) => Math.sign(n) * Math.abs(n) ** e;
/** A cushion: sections [y, z, half width, half thickness, how far the sides rise] along its length, closed at both ends by thin ones. The side that is sat on lies to the left of the way the list runs, seen with -z on the left. */
export function pad(k: Kit, x: number, S: number[][], nu = 18, nv = 13, sharp = .62) {
  const n = S.length - 1, at = (t: number) => { const i = Math.min(n - 1, Math.floor(t)), f = t - i, q = (j: number) => S[Math.min(n, Math.max(0, j))]; return S[0].map((_, c) => { const a = q(i - 1)[c], b = q(i)[c], d = q(i + 1)[c], e = q(i + 2)[c]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); };
  k.sheet(nu, nv, (u, v) => {
    const t = v * n, [y, z, w, h, up] = at(t), a = at(Math.max(0, t - .25)), b = at(Math.min(n, t + .25)), dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz) || 1, q = u * P * 2, c = se(Math.cos(q), sharp), s = se(Math.sin(q), sharp), d = h * s + (s > 0 ? up * Math.abs(c) ** 4 * s : 0);
    return [x + w * c, y + (dz / l) * d, z - (dy / l) * d];
  }, { flip: true });
}
/** A front seat; [x, y, z] is where one sits: the top of the cushion under the hip. */
export function chair(k: Kit, [x, y, z]: V3, color = 0x1c1d20, seam = 0x3a3c40) {
  const low = k.detail < .6, up = (S: number[][]) => S.map(([a, b, ...r]) => [y + a, z + b, ...r]), nu = low ? 10 : 18, nv = low ? 7 : 11;
  on(k, Z.plain, color, .78); pad(k, x, up([[-.11, -.335, .18, .008, 0], [-.055, -.335, .225, .045, 0], [-.055, -.24, .245, .06, .015], [-.075, -.05, .255, .062, .03], [-.075, .10, .25, .055, .03], [-.05, .17, .20, .012, 0]]), nu, nv);
  pad(k, x, up([[-.02, .135, .19, .015, 0], [.05, .165, .240, .055, .03], [.20, .205, .252, .058, .045], [.40, .258, .238, .052, .035], [.54, .300, .205, .046, .012], [.605, .322, .165, .012, 0]]), nu, nv);
  pad(k, x, up([[.632, .305, .09, .008, 0], [.645, .305, .128, .036, 0], [.715, .325, .136, .047, 0], [.785, .345, .122, .034, 0], [.80, .350, .08, .006, 0]]), low ? 8 : 16, low ? 5 : 9);
  STEEL(k, .3, 0x8c8f93); for (const q of [-1, 1]) k.cyl([x + q * .055, y + .58, z + .31], [x + q * .055, y + .66, z + .315], .006, .006, 6);
  BLACK(k, .8).box(.40, .16, .42, x, y - .19, z - .06, { b: .01 }); if (low) return;
  on(k, Z.plain, seam, .7); for (const q of [-1, 1]) { k.tube([[x + q * .135, y - .004, z - .27], [x + q * .145, y - .012, z - .10], [x + q * .14, y - .015, z + .06]], .0022, 4); k.tube([[x + q * .135, y + .09, z + .118], [x + q * .145, y + .22, z + .150], [x + q * .13, y + .40, z + .205], [x + q * .11, y + .52, z + .248]], .0022, 4); }
}
/** The seat across the back, `w` half wide, with three head restraints. */
export function bench(k: Kit, y: number, z: number, w: number, color = 0x1c1d20, high = 1) {
  const low = k.detail < .6, up = (S: number[][]) => S.map(([a, b, ...r]) => [y + a * (a > 0 ? high : 1), z + b, ...r]);
  on(k, Z.plain, color, .78); pad(k, 0, up([[-.12, -.34, w * .96, .008, 0], [-.06, -.34, w, .05, 0], [-.06, -.2, w, .06, .005], [-.08, .10, w * .98, .06, .01], [-.06, .18, w * .94, .012, 0]]), low ? 10 : 22, low ? 6 : 9, .3);
  pad(k, 0, up([[-.02, .14, w * .94, .012, 0], [.05, .165, w * .97, .06, .005], [.30, .24, w * .95, .062, .008], [.52, .31, w * .88, .05, 0], [.575, .325, w * .82, .012, 0]]), low ? 10 : 22, low ? 6 : 9, .3);
  for (const x of [-.36, 0, .36]) if (!low || x) pad(k, x * w / .62, up([[.60, .315, .08, .008, 0], [.612, .315, .118, .034, 0], [.67, .33, .124, .042, 0], [.725, .345, .10, .008, 0]]), low ? 7 : 14, low ? 4 : 7);
}
/** Tyre with rim well and barrel, axle along X, outer face +X. `lip` is how far the wheel's face stands from the middle. */
export function tyre(k: Kit, r: number, w: number, rim: number, lip: number) {
  const low = k.detail < .6, h = w / 2; k.push(0, 0, 0, 0, 0, -P / 2);
  RUBBER(k).lathe(low ? [[rim - .004, -h * .86], [r * .93, -h], [r, -h * .72], [r, h * .72], [r * .965, h * .94], [r * .88, h], [rim + .004, h * .88]] : [[rim - .004, -h * .86], [rim + .012, -h * .98], [r * .9, -h], [r * .965, -h * .94], [r * .99, -h * .84], [r, -h * .66], [r, h * .66], [r * .99, h * .84], [r * .965, h * .94], [r * .93, h * .985], [r * .915, h * .985], [r * .905, h], [r * .80, h * 1.01], [rim + .016, h * .97], [rim + .006, h * .86]], low ? 22 : 46);
  if (!low) { on(k, Z.plain, 0x0c0c0d, 1); for (const y of [-.5, -.17, .17, .5]) k.lathe([[r + .0007, y * h - .004], [r + .0007, y * h + .004]], 44); }
  on(k, Z.plain, 0x26282b, .55, .4).lathe(low ? [[rim - .006, lip], [rim - .024, -h]] : [[rim - .004, lip - .002], [rim - .010, lip * .4], [rim - .022, 0], [rim - .024, -h * .8], [rim - .004, -h * .9]], low ? 14 : 40); BLACK(k, .95).lathe([[rim - .02, -h * .55], [.02, -h * .55]], low ? 8 : 16);
  k.pop();
}
/** A point of a wheel's face: how far out, and the angle in degrees, anticlockwise from three o'clock. */
export const pol = (r: number, a: number): P2 => [Math.cos(a * P / 180) * r, Math.sin(a * P / 180) * r];
const arc = (r: number, a: number, b: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => pol(r, lerp(a, b, i / n)));
export interface Alloy { /** outside of the face */ R: number; /** where the face stands */ x: number; n: number; /** see-through openings and the polished parts, for the first of the n arms, as [radius, degrees] */ hole: P2[]; hole2?: P2[]; cut: P2[][]; /** the cut faces hardly show, so leave them out far away */ plain?: boolean; dark: () => void; bright: () => void; hub?: number; bolts?: number }
/** A cast wheel's face: a dark star with openings and a cut face laid on it. */
export function alloy(k: Kit, o: Alloy) {
  const low = k.detail < .6, turn = (Q: P2[], i: number) => Q.map(([r, a]) => pol(r, a + (i * 360) / o.n)), ccw = (Q: P2[]) => (Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? Q.reverse() : Q), hub = o.hub ?? .032;
  k.push(o.x, 0, 0, P / 2);
  o.dark(); k.poly(arc(o.R - .004, 0, 360, low ? 24 : 54).slice(0, -1), .030, { b: low ? 0 : .002, back: false, holes: [o.hole, ...(o.hole2 ? [o.hole2] : [])].flatMap(h => Array.from({ length: o.n }, (_, i) => ccw(turn(h, i)).reverse())) });
  o.bright(); k.push(0, 0, .0155); if (!low || !o.plain) for (let i = 0; i < o.n; i++) for (const c of o.cut) k.poly(ccw(turn(c, i)), .003, { b: low ? 0 : .001, back: false }); k.pop();
  k.push(0, 0, .016, 0, P / 2); GLOSS(k).lathe(low ? [[hub, -.004], [hub - .003, .008], [.001, .009]] : [[hub + .002, -.004], [hub, .005], [hub - .003, .008], [.001, .009]], low ? 8 : 28); k.pop();
  if (!low) for (let i = 0; i < (o.bolts ?? 5); i++) { const [x, y] = pol(hub + .024, 60 + (i * 360) / (o.bolts ?? 5)); k.push(x, y, .015, 0, P / 2); BLACK(k, .9).lathe([[.0165, .002], [.001, .002]], 14); STEEL(k, .3, 0xb9bcc0).lathe([[.0115, -.002], [.0115, .006], [.0085, .010], [.001, .010]], 6); k.pop(); }
  k.pop();
}
/** A pull handle along the car, standing off the skin at height `y` between z0 and z1. */
export function handle(k: Kit, s: Skin, sign: 1 | -1, z0: number, z1: number, y: number, rise: number, of: string[], fat = 1) {
  const low = k.detail < .6, n = low ? 5 : 11, X = (z: number, h: number) => s.find('side', z, h, of)?.p[0] ?? .83;
  k.sheet(n, low ? 5 : 8, (u, v) => { const e = Math.abs(u * 2 - 1), off = .034 * (1 - e ** 6) - .002, z = lerp(z0, z1, u), h = y + rise * (u - .5), r = .0135 * fat * (1 - .35 * e ** 3), a = v * P * 2; return [sign * (X(z, h) + off + Math.cos(a) * r * .62), h + Math.sin(a) * r, z]; }, { flip: sign > 0 });
}
/** Wiper arms and blades lying on the glass: each from its pivot to the ends of its blade, all [x, z]. `top` gives the height. */
export function wipers(k: Kit, top: (x: number, z: number) => number, W: [P2, P2, P2][]) {
  const at = ([x, z]: P2, h: number): V3 => [x, top(x, z) + h, z]; BLACK(k, .6);
  for (const [p, a, b] of W) { const c: P2 = [lerp(a[0], b[0], .52), lerp(a[1], b[1], .52)]; k.tube([at(p, .012), at([lerp(p[0], c[0], .5), lerp(p[1], c[1], .5)], .024), at(c, .016)], .0055, 5); k.tube([0, .33, .66, 1].map(t => at([lerp(a[0], b[0], t), lerp(a[1], b[1], t)], .009)), .0045, 4); }
}
/** Dash as one bent sheet: profile [z, y] from the glass down to the knees, half width `w` at the top and `w2` lower down, a hood over the dials. */
export function dash(k: Kit, D: number[][], w: number, w2: number, hood: { x: number; w: number; h: number; at: number }, color = 0x1a1b1e) {
  const low = k.detail < .6, n = D.length - 1; on(k, Z.plain, color, .8).sheet(low ? 18 : 34, low ? 14 : 24, (u, v) => { const [z, y] = along(D, v * n), a = u * 2 - 1, x = a * lerp(w, w2, Math.min(1, v * 2.4)), q = Math.exp(-(((x - hood.x) / hood.w) ** 4)) * Math.max(0, 1 - Math.abs(v * n - hood.at) / 1.7); return [x, y + q * hood.h - Math.abs(a) ** 6 * .015, z + q * .035 - Math.abs(a) ** 4 * .03]; }, { flip: true });
}
/** Middle console along [z, y, half width], its sides going down to the floor. */
export function console(k: Kit, C: number[][], floor: number, color = 0x17181a) {
  const low = k.detail < .6, n = C.length - 1; on(k, Z.plain, color, .6).sheet(10, low ? 8 : 16, (u, v) => { const [z, y, w] = along(C, v * n), a = u * 2 - 1, q = Math.min(1, Math.abs(a) / .62); return [Math.sign(a) * (q < 1 ? w * q : w + (Math.abs(a) - .62) * .05), q < 1 ? y - .008 * q ** 6 : lerp(y - .008, floor, (Math.abs(a) - .62) / .38), z]; }, { flip: true });
}
/** Roof lining, floor, pedals and inner mirror. `roof(x, z)` gives the height of the outside. */
export function shell(k: Kit, o: { roof: (x: number, z: number) => number; z: P2; w: number; floor: number; fz: P2; fw: number; mirror: V3; light?: number }) {
  const low = k.detail < .6; on(k, Z.plain, o.light ?? 0x8f9092, .95).sheet(low ? 8 : 12, low ? 6 : 12, (u, v) => { const x = lerp(-o.w, o.w, u), z = lerp(o.z[0], o.z[1], v); return [x, o.roof(Math.abs(x), z) - .035, z]; }, {});
  on(k, Z.plain, 0x141517, .95).box(o.fw * 2, .02, o.fz[1] - o.fz[0], 0, o.floor, (o.fz[0] + o.fz[1]) / 2, { b: 0 });
  BLACK(k, .4).box(.23, .06, .028, ...o.mirror, { b: .010 }).beam([o.mirror[0], o.mirror[1] + .02, o.mirror[2] - .01], [o.mirror[0], o.mirror[1] + .07, o.mirror[2] - .03], .02, .02);
}
/** Dark linings over the wheels: [z, y, radius] of each pair, from `out` in to `inner`, ending at height `low`. */
export function liners(k: Kit, W: [number, number, number][], out: number, inner: number, low: number, N = k.detail < .6 ? 14 : 24) {
  for (const [cz, cy, r] of W) for (const q of [-1, 1]) {
    const a0 = Math.asin(Math.max(-1, (low - cy) / r)), at = (u: number): [number, number] => { const a = lerp(a0, P - a0, u); return [cy + Math.sin(a) * (r + .002), cz - Math.cos(a) * (r + .002)]; };
    BLACK(k, .95).sheet(N, 1, (u, v) => { const [y, z] = at(u); return [q * lerp(out, inner, v), y, z]; }, { two: true }); k.sheet(N, 1, (u, v) => { const [y, z] = at(u); return [q * inner, lerp(y, low, v), z]; }, { two: true });
  }
}
/** Lettering laid on the bodywork, lit as the surface under it is. `at(u, v)` gives the point and which way it faces, u to the right as one reads. */
export function stick(B: Kit, c: Cell, nu: number, nv: number, at: (u: number, v: number) => { p: V3; n: V3 } | null) {
  B.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 }); B.fresh1(); const id: number[] = []; let last: { p: V3; n: V3 } = { p: [0, 0, 0], n: [0, 1, 0] };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, o = at(u, v) ?? last; last = o; id.push(B.v(...o.p, ...o.n, lerp(c[0], c[2], u), lerp(c[1], c[3], v))); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; B.quad(id[a], id[a + nu + 1], id[a + nu + 2], id[a + 1]); }
}
/** A badge on the front (`dir` -1), the back (1) or a flank ('side', dir 1 = right): middle, width, height and how far it stands off the skin. */
export function badge(B: Kit, s: Skin, c: Cell, view: View, dir: 1 | -1, x: number, y: number, w: number, h: number, off: number, of: string[], z: P2, lean = 0) {
  stick(B, c, 8, 4, (u, v) => {
    if (view === 'side') { const Z0 = x - dir * (u - .5) * w, q = s.find('side', Z0, y + (.5 - v) * h + (u - .5) * lean, of, z); return q && { p: [dir * (q.p[0] + off), q.p[1], q.p[2]], n: [dir * q.n[0], q.n[1], q.n[2]] }; }
    const X = x + (u - .5) * w * dir, q = s.find('front', Math.abs(X), y + (.5 - v) * h, of, z); return q && { p: [X, q.p[1], q.p[2] + off * dir], n: [q.n[0] * (X < 0 ? -1 : 1), q.n[1], q.n[2]] };
  });
}
/** A flat plate or screen facing along z, leaning back by `tilt`. */
export function flat(B: Kit, c: Cell, dir: 1 | -1, x: number, y: number, z: number, w: number, h: number, tilt = 0) { if (w > .27 && Math.abs(z) > 1.5) carSpot(B, [x, y, z], w, h, dir, tilt * dir); stick(B, c, 1, 1, (u, v) => ({ p: [x + (u - .5) * w * dir, y + (.5 - v) * h, z - (.5 - v) * h * tilt], n: [0, tilt * dir, dir] })); }

/** Honeycomb bars filling a convex outline seen from the front (+x half, mirrored): cells `cw` by `ch`, bars `bar` wide and `deep` deep. `z(x, y)` gives where the bars' faces stand. */
export function comb(k: Kit, poly: P2[], z: (x: number, y: number) => number, cw: number, ch: number, bar: number, deep: number, dir: 1 | -1 = -1) {
  const Q = poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? [...poly].reverse() : poly, ys = Q.map(p => p[1]), xs = Q.map(p => p[0]), h = ch / 4; k.fresh1();
  const clip = (a: P2, b: P2): [P2, P2] | null => { let t0 = 0, t1 = 1; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], f = (o: P2) => (q[0] - p[0]) * (o[1] - p[1]) - (q[1] - p[1]) * (o[0] - p[0]), u = f(a), v = f(b); if (u < 0 && v < 0) return null; if (u < 0) t0 = Math.max(t0, u / (u - v)); else if (v < 0) t1 = Math.min(t1, u / (u - v)); } const m = (t: number): P2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; return t1 - t0 > .05 ? [m(t0), m(t1)] : null; };
  for (let r = 0, y = Math.min(...ys) + h * .4; y < Math.max(...ys) + ch; r++, y += ch * .75) for (let x = r % 2 ? 0 : cw / 2; x < Math.max(...xs) + cw; x += cw) for (const [a, b] of [[[x, y - 2 * h], [x - cw / 2, y - h]], [[x, y - 2 * h], [x + cw / 2, y - h]], [[x + cw / 2, y - h], [x + cw / 2, y + h]]] as [P2, P2][]) {
    const c = clip(a, b); if (!c) continue; const [p, q] = c, l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * bar / 2, ny = (q[0] - p[0]) / l * bar / 2;
    for (const m of p[0] < 1e-6 && q[0] < 1e-6 ? [1] : [1, -1]) {
      const at = (o: P2, s: number, d: number): V3 => [m * (o[0] + nx * s), o[1] + ny * s, z(o[0], o[1]) - dir * d];
      const face = (A: V3, B: V3, C: V3, D: V3, n: V3) => { const a = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], b = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], w = (a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2], I = (w > 0 ? [A, B, C, D] : [D, C, B, A]).map(o => k.v(...o, ...n, 0, 0)); k.quad(I[0], I[1], I[2], I[3]); };
      face(at(p, -1, 0), at(q, -1, 0), at(q, 1, 0), at(p, 1, 0), [0, 0, dir]); for (const s of [-1, 1]) face(at(p, s, 0), at(q, s, 0), at(q, s, deep), at(p, s, deep), [m * nx * s * 2 / bar, ny * s * 2 / bar, 0]);
    }
  }
}
/** A moulding drawn along a path seen from above, [x, z], on both sides of the car: `prof(t)` gives its section as [how far in from the path, height]. */
export function sweep(k: Kit, path: P2[], n: number, prof: (t: number) => P2[], sides: readonly (1 | -1)[] = [1, -1]) {
  const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const at = (t: number): [P2, P2] => { const d = t * L[L.length - 1]; let i = 1; while (i < path.length - 1 && L[i] < d) i++; const a = path[i - 1], b = path[i], f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), l = L[i] - L[i - 1] || 1; return [[lerp(a[0], b[0], f), lerp(a[1], b[1], f)], [(b[0] - a[0]) / l, (b[1] - a[1]) / l]]; };
  const m = prof(0).length - 1, mid = path.reduce((s, p) => s + p[1], 0) / path.length, turn = (() => { const [p, d] = at(.5); return d[1] * p[0] - d[0] * (p[1] - (Math.abs(mid) > .9 ? 0 : p[1])) > 0 ? 1 : -1; })();
  for (const q of sides) { const f = (u: number, v: number): V3 => { const [p] = at(u), a = at(Math.max(0, u - .03))[1], b = at(Math.min(1, u + .03))[1], dx = a[0] + b[0], dz = a[1] + b[1], l = Math.hypot(dx, dz) || 1, [e, y] = along(prof(u) as number[][], v * m); return [q * (p[0] - (dz / l) * e * turn), y, p[1] + (dx / l) * e * turn]; }; k.sheet(n, m, f, { flip: q * turn > 0 ? prof(.5)[0][1] < prof(.5)[m][1] : prof(.5)[0][1] > prof(.5)[m][1] }); }
}
/** Letters as thin ribbons on a surface: polylines in a box `h` tall, y up; `at` puts a point of that box in the car. */
export function strokes(k: Kit, lines: P2[][], w: number, at: (x: number, y: number) => V3 | null, n: V3) {
  k.fresh1(); for (const l of lines) for (let i = 0; i + 1 < l.length; i++) {
    const [a, b] = [l[i], l[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, e = w / 2, P = ([[a, -1, -1], [b, 1, -1], [b, 1, 1], [a, -1, 1]] as [P2, number, number][]).map(([p, s, t]) => at(p[0] + ux * e * s * .8 - uy * e * t, p[1] + uy * e * s * .8 + ux * e * t)); if (P.some(p => !p)) continue;
    const Q = P as V3[], c = [0, 1, 2].map(j => (Q[1][(j + 1) % 3] - Q[0][(j + 1) % 3]) * (Q[3][(j + 2) % 3] - Q[0][(j + 2) % 3]) - (Q[1][(j + 2) % 3] - Q[0][(j + 2) % 3]) * (Q[3][(j + 1) % 3] - Q[0][(j + 1) % 3])), I = (c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0 ? Q : [...Q].reverse()).map(p => k.v(...p, ...n, 0, 0)); k.quad(I[0], I[1], I[2], I[3]);
  }
}
/** Dark lining inside the back doors. */
export function lining(k: Kit, s: Skin, z: P2, y: P2, of: string[], color = 0x1a1b1e) { for (const q of [1, -1]) on(k, Z.plain, color, .85).sheet(5, 4, (u, v) => { const Z0 = lerp(z[0], z[1], u), h = lerp(y[0], y[1], v); return [q * ((s.find('side', Z0, h, of)?.p[0] ?? .82) - .05), h, Z0]; }, { flip: q < 0 }); }
/** The drawn honeycomb of `honey`, laid over a grille. */
export function drawn(B: Kit, c: Cell, outline: P2[], z: (x: number, y: number) => number) { const X = Math.max(...outline.map(p => p[0])), Y = outline.map(p => p[1]), a = Math.max(...Y), b = Math.min(...Y); stick(B, c, 6, 2, (u, v) => { const x = (.5 - u) * 2 * X, y = lerp(a, b, v); return { p: [x, y, z(Math.min(X * .98, Math.abs(x)), Math.min(a - .004, Math.max(b + .004, y)))], n: [0, 0, -1] }; }); }
/** Closes the gap between the front edge of the dash, [z, y], and the foot of the windscreen above it. */
export function scuttle(k: Kit, [z, y]: number[], w: number, roof: (x: number, z: number) => number) {
  BLACK(k, .9).sheet(k.detail < .6 ? 6 : 14, 1, (u, v) => { const a = u * 2 - 1, x = a * w, Z0 = z - Math.abs(a) ** 4 * .02, r = roof(Math.abs(x), Z0) - .010; return [x, lerp(y - .03, r > y + .14 || r < y ? y : r, v), Z0]; }, { two: true });
}
