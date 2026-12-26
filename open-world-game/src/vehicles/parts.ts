/** What every scooter is made with: panel returns, beams, moulded covers, tyres, lettering and badges. */
import * as THREE from 'three';
import type { Kit, V3 } from '../world/kit.ts';
import { lerp, mix3, Net, type NetOpts, ribbon } from './body.ts';
import { BLACK, on, RUBBER, STEEL, Z } from './paint.ts';
import type { Built } from './types.ts';

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => add(a, b, -1);
/** Every column turns a corner: flat facets instead of curves. */
export const EDGY = (c: number): [number, number][] => Array.from({ length: c }, (_, i) => [i + 1, 99]);
export const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const pw = (n: number, p: number) => Math.sign(n) * Math.pow(Math.abs(n), p);

export const MATT = (k: Kit) => on(k, Z.plain, 0x1f2124, 0.62), SATIN = (k: Kit) => on(k, Z.plain, 0x17181b, 0.34), SILVER = (k: Kit) => on(k, Z.plain, 0xa2a7ae, 0.36, 0.5), PAINT = (k: Kit) => on(k, Z.paint, 0xffffff, 0.3, 0.2), DARK = (k: Kit) => on(k, Z.plain, 0x0b0b0d, 0.9);

/** Kit.sheet thins its grid on low detail; ask for the count that comes out as n. */
export const whole = (k: Kit, n: number) => (k.detail < 0.6 ? Math.floor(n / 0.6 + 1e-6) : n);
/** Points along a smooth curve. */
export const curve = (p: V3[], k?: Kit): V3[] => { const per = k && k.detail < 0.6 ? 2 : 3, n = new Net([p]); return Array.from({ length: (p.length - 1) * per + 1 }, (_, i) => n.at(0, i / per)); };
/** Draw for +x, then again for -x. */
export function pair(k: Kit, fn: () => void) {
  fn(); const n = k.ni; k.pushM(new THREE.Matrix4().makeScale(-1, 1, 1)); fn(); k.pop();
  const I = k['idx']; for (let i = n; i < k.ni; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
}
/** Rounded return along the edges of a panel, so that it reads as a moulded part and not as paper. Edges: t and b are the first and last row, f and r the first and last column. */
export function lip(k: Kit, n: Net, edges: string, depth = 0.014, rad = 0.0028) {
  const flat = k.detail < 0.6, step = flat ? 1 : 4, J = flat ? 1 : 3;
  for (const e of edges) {
    const row = e === 't' || e === 'b', len = row ? n.C : n.R, end = e === 't' || e === 'f' ? 0 : row ? n.R : n.C, inn = end ? end - 0.05 : 0.05, m = Math.max(1, len * step), P: V3[][] = [[], [], [], []];
    for (let i = 0; i <= m; i++) {
      const t = (i / m) * len, a = row ? n.at(end, t) : n.at(t, end), b = row ? n.at(inn, t) : n.at(t, inn), q = row ? n.normal(inn, t) : n.normal(t, inn), o = unit(sub(a, b));
      P[0].push(a); P[1].push(add(add(a, o, rad * 0.7), q, -rad * 0.3)); P[2].push(add(add(a, o, rad), q, -rad)); P[3].push(add(add(a, o, rad * 0.6), q, -depth));
    }
    const at = (u: number, v: number): V3 => { const j = flat ? (v > .5 ? 3 : 0) : Math.round(v * 3), x = u * m, i = Math.min(m - 1, Math.floor(x)); return mix3(P[j][i], P[j][i + 1], x - i); };
    for (const s of n.o.side === 'l' ? [-1] : n.o.side === 'r' ? [1] : [1, -1]) k.sheet(whole(k, m), J, (u, v) => { const p = at(u, v); return [p[0] * s, p[1], p[2]]; });
  }
}
export const low = (k: Kit) => k.detail < 0.6;
export const draw = (k: Kit, n: Net, over: NetOpts = {}) => n.draw(k, low(k) ? { rs: (n.o.rs ?? 4) * 0.6, cs: (n.o.cs ?? 4) * 0.6, ...over } : over);
/** Panel with its returns. */
export const panel = (k: Kit, n: Net, edges = '', depth = 0.014, over: NetOpts = {}) => { draw(k, n, over); if (edges) lip(k, n, edges, depth); };
export const line = (k: Kit, n: Net, path: [number, number][], w: number, off: number, side: 'both' | 'r' | 'l' = 'both') => n.strip(k, path, w, off, side, low(k) ? 2 : 5);
export const lay = (k: Kit, n: Net, q: [number, number][], off: number, g: [number, number], side: 'both' | 'r' | 'l' = 'both', bow = 0) => n.patch(k, q, off, low(k) ? [Math.ceil(g[0] / 2.4), Math.ceil(g[1] / 2.4)] : g, side, bow);
export const bolt = (k: Kit, p: V3, d: V3, r = 0.006, h = 0.005) => k.cyl(p, add(p, d, h), r, r * 0.86, 6);
export type Q = [number, number, number?];
/** Tools for points read off a side view: `S` turns the two numbers read there, and a half width, into a place on the vehicle. */
export function side(S: (a: number, b: number, x?: number) => V3) {
  const net = (rows: Q[][], o: NetOpts = {}) => new Net(rows.map(r => r.map(q => S(q[0], q[1], q[2]))), o);
  /** Row and column of the spot that lies at a given place seen from the side, or null if the panel does not reach there. */
  const rc = (n: Net, px: number, py: number): [number, number] | null => {
    const [, y, z] = S(px, py); let b: [number, number] = [0, 0], best = 1e9;
    for (let i = 0; i <= n.R * 3; i++) for (let j = 0; j <= n.C * 3; j++) { const p = n.at(i / 3, j / 3), d = (p[1] - y) ** 2 + (p[2] - z) ** 2; if (d < best) { best = d; b = [i / 3, j / 3]; } }
    const cl = (v: number, m: number) => Math.min(m, Math.max(0, v));
    for (let it = 0; it < 14; it++) {
      const h = 1e-3, p = n.at(b[0], b[1]), r1 = b[0] + h > n.R ? -h : h, c1 = b[1] + h > n.C ? -h : h, a = n.at(b[0] + r1, b[1]), c = n.at(b[0], b[1] + c1), ay = (a[1] - p[1]) / r1, az = (a[2] - p[2]) / r1, cy = (c[1] - p[1]) / c1, cz = (c[2] - p[2]) / c1, ey = y - p[1], ez = z - p[2], D = ay * cz - az * cy;
      if (Math.abs(D) < 1e-9) break; b = [cl(b[0] + 0.8 * (ey * cz - ez * cy) / D, n.R), cl(b[1] + 0.8 * (ay * ez - az * ey) / D, n.C)];
    }
    const p = n.at(b[0], b[1]); return Math.hypot(p[1] - y, p[2] - z) < 0.0015 ? b : null;
  }
  /** Beam of rounded-square section through [a, b, x, half width, half height]. Ends are closed and rounded. */
  const bar = (k: Kit, sec: number[][], seg = 14, pow = 0.5, per = 1) => {
    const flat = k.detail < 0.6; if (flat) { per = 1; seg = Math.ceil(Math.max(8, seg * 0.6) / 0.6 - 0.5); }
    const n0 = sec.length, C = sec.map(s => S(s[0], s[1], s[2])), T = C.map((_, i) => unit(sub(C[Math.min(n0 - 1, i + 1)], C[Math.max(0, i - 1)]))), rings: { c: V3; t: V3; w: number; h: number }[] = [];
    const mid = (t: number) => { const i = Math.min(n0 - 2, Math.floor(t)), u = t - i; return { c: per > 1 ? new Net([C]).at(0, t) : mix3(C[i], C[i + 1], u), t: unit(mix3(T[i], T[i + 1], u)), w: lerp(sec[i][3], sec[i + 1][3], u), h: lerp(sec[i][4], sec[i + 1][4], u) }; };
    for (let i = 0; i <= (n0 - 1) * per; i++) rings.push(mid(i / per));
    const cap = (r: (typeof rings)[0], s: number) => { const e = Math.min(r.w, r.h) * 0.22; return [{ ...r, c: add(r.c, r.t, s * e * 0.7), w: r.w - e * 0.3, h: r.h - e * 0.3 }, { ...r, c: add(r.c, r.t, s * e), w: r.w - e, h: r.h - e }, { ...r, c: add(r.c, r.t, s * e), w: 1e-4, h: 1e-4 }].slice(flat ? 1 : 0); };
    const all = [...cap(rings[0], -1).reverse(), ...rings, ...cap(rings[rings.length - 1], 1)], n = all.length - 1;
    k.sheet(seg, whole(k, n), (u, v) => {
      const x = Math.min(n, v * n), i = Math.min(n - 1, Math.floor(x + 1e-6)), f = x - i, a = all[i], b = all[i + 1], c = mix3(a.c, b.c, f), t = a.t, up = unit(cross(t, [1, 0, 0])), side = unit(cross(up, t)), an = u * Math.PI * 2 + Math.PI / 4;
      const p = add(c, side, pw(Math.cos(an), pow) * lerp(a.w, b.w, f)); return add(p, up, pw(Math.sin(an), pow) * lerp(a.h, b.h, f));
    });
  }
  /** Moulded cover: an outline seen from the side, from x0 to x1, with a soft edge. */
  const pod = (k: Kit, pts: [number, number][], x0: number, x1: number, b = 0.012) => {
    let P = pts.map(([px, py]): [number, number] => { const p = S(px, py); return [-p[2], p[1]]; }), A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) P = P.reverse();
    k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition((x0 + x1) / 2, 0, 0)); k.poly(P, Math.abs(x1 - x0), { b }); k.pop();
  }
  return { net, rc, bar, pod };
}

/** Row and column of the spot of a panel that shows at a, b when looked at along one axis: from the front (x, y), or from the side (z, y). */
export function seen(n: Net, A = 0): (x: number, y: number) => [number, number] {
  const G: [number, number, V3][] = []; for (let i = 0; i <= n.R * 3; i++) for (let j = 0; j <= n.C * 3; j++) G.push([i / 3, j / 3, n.at(i / 3, j / 3)]);
  return (x, y) => {
    let r = 0, c = 0, best = 1e9; for (const [i, j, p] of G) { const d = (p[A] - x) ** 2 + (p[1] - y) ** 2; if (d < best) { best = d; r = i; c = j; } }
    for (let it = 0; it < 7; it++) {
      const h = 1e-3, p = n.at(r, c), dr = r + h > n.R ? -h : h, dc = c + h > n.C ? -h : h, a = n.at(r + dr, c), b = n.at(r, c + dc), ax = (a[A] - p[A]) / dr, ay = (a[1] - p[1]) / dr, bx = (b[A] - p[A]) / dc, by = (b[1] - p[1]) / dc, D = ax * by - ay * bx, ex = x - p[A], ey = y - p[1]; if (Math.abs(D) < 1e-9) break;
      r = Math.min(n.R, Math.max(0, r + 0.9 * (ex * by - ey * bx) / D)); c = Math.min(n.C, Math.max(0, c + 0.9 * (ax * ey - ay * ex) / D));
    }
    return [r, c];
  };
}

// --- wheels and stand
/** Tyre `r` to the crown and `h` half wide, on a rim of radius `f`; axle along X. `alloy` chooses the rim's surface. */
export function tyre(k: Kit, r: number, f: number, h: number, alloy: () => Kit, /** how far the rim reaches in from its edge */ deep = .028) {
  const fine = !low(k);
  const half: [number, number][] = [[f - .006, h * .6], [f + .004, h * .74], [f + .018, h * .93], [f + .034, h], [r - .032, h * .99], [r - .02, h * .9], [r - .011, h * .72], [r - .005, h * .5], [r - .0013, h * .25]], tyre = fine ? half : [half[0], half[2], half[4], half[6]], seg = fine ? 52 : 34;
  k.push(0, 0, 0, 0, 0, -Math.PI / 2);
  RUBBER(k).lathe([...tyre.map(([a, b]): [number, number] => [a, -b]), [r, 0], ...tyre.slice().reverse()], seg);
  if (fine) on(k, Z.plain, 0x2a2a2b, 0.8); if (fine) for (const s of [-1, 1]) k.lathe(s < 0 ? [[f + .022, -h * .965], [f + .025, -h * .985]] : [[f + .025, h * .985], [f + .022, h * .965]], 40);
  const L = h * .74, e = deep / .028; alloy().lathe(!fine ? [[f - .028 * e, -L * .35], [f, -L], [f - .02 * e, -L * .5], [f - .02 * e, L * .5], [f, L], [f - .028 * e, L * .35], [f - .028 * e, -L * .35]] : [[f - .012 * e, -L], [f, -L - .001], [f + .001, -L + .005], [f - .004 * e, -L + .01], [f - .02 * e, -L * .5], [f - .022 * e, 0], [f - .02 * e, L * .5], [f - .004 * e, L - .01], [f + .001, L - .005], [f, L + .001], [f - .012 * e, L], [f - .022 * e, L - .012], [f - .028 * e, L * .35], [f - .028 * e, -L * .35], [f - .022 * e, -L + .012], [f - .012 * e, -L]], seg);
  k.pop();
  // tread: slanted cuts, alternating sides
  if (fine) { DARK(k); const n = 26; for (let i = 0; i < n; i++) for (const s of [1, -1]) { const a0 = ((i + (s > 0 ? 0 : .5)) / n) * Math.PI * 2, A: V3[] = [], N: V3[] = []; for (let j = 0; j <= 6; j++) { const t = j / 6, b = lerp(.06, .93, t), i0 = b * h, prof = [[0, r], [h * .25, r - .0013], [h * .5, r - .005], [h * .72, r - .011], [h * .9, r - .02], [h * .99, r - .032]]; let q = 0; while (q < 4 && prof[q + 1][0] < i0) q++; const g = (i0 - prof[q][0]) / (prof[q + 1][0] - prof[q][0]), rr = lerp(prof[q][1], prof[q + 1][1], g) + .0008, a = a0 + t * .3 - .1 * t * t * (i % 2 ? 1 : -.4); A.push([s * i0, Math.cos(a) * rr, Math.sin(a) * rr]); const tilt = b * b * .9; N.push(unit([s * tilt, Math.cos(a), Math.sin(a)])); } ribbon(k, A, N, t => .0055 * Math.sin(Math.PI * (t * .8 + .15)) + .001); } }
}
/** Drilled brake disc on a dark carrier, on the side given by `disc`. */
export function rotor(k: Kit, h: number, disc: 1 | -1, discR: number) {
  const fine = !low(k); k.push(0, 0, 0, 0, 0, -Math.PI / 2);
  const y = disc * (h * .9 > .055 ? .056 : h * .9 + .008);
  STEEL(k, .3, 0xa8abb0).lathe([[discR * .62, y - .0025], [discR, y - .0025], [discR, y + .0025], [discR * .62, y + .0025], [discR * .62, y - .0025]], fine ? 48 : 30);
  BLACK(k, .45).lathe([[.022, y - .006], [discR * .5, y - .005], [discR * .5, y + .005], [.022, y + .006], [.022, y - .006]], 20);
  if (fine) for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, q = discR * [.7, .8, .9][i % 3]; DARK(k); k.lathe([[.0042, y - .0029], [.0042, y + .0029], [.0001, y + .0029]], 6, Math.sin(a) * q, 0, Math.cos(a) * q); k.lathe([[.0001, y - .0029], [.0042, y - .0029]], 6, Math.sin(a) * q, 0, Math.cos(a) * q); }
  k.pop();
  BLACK(k, .45); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + .3; k.cyl([y, Math.cos(a) * discR * .45, Math.sin(a) * discR * .45], [y, Math.cos(a + .25) * discR * .68, Math.sin(a + .25) * discR * .68], .009, .006, 6); }
}
/** A place on a wheel: distance from the axle, degrees from the top toward the back, along the axle. */
export const polar = (rad: number, deg: number, x: number): V3 => { const a = (deg * Math.PI) / 180; return [x, Math.cos(a) * rad, Math.sin(a) * rad]; };
/** Cast spoke through points, with its half width and half thickness at each. */
export function spoke(k: Kit, pts: V3[], wd: number[], th: number[]) { const fine = !low(k), n = (pts.length - 1) * (fine ? 2 : 1), path = new Net([pts]); k.sheet(fine ? 8 : 5, n, (u, v): V3 => { const t = v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), g = t - i, c = path.at(0, t), d = unit(sub(path.at(0, Math.min(pts.length - 1, t + .05)), path.at(0, Math.max(0, t - .05)))), side = unit(cross([1, 0, 0], d)), an = u * Math.PI * 2 + Math.PI / 4; const p = add(c, side, pw(Math.cos(an), .55) * lerp(wd[i], wd[i + 1], g)); p[0] += pw(Math.sin(an), .55) * lerp(th[i], th[i + 1], g); return p; }); }

/** Toothed wheel of the chain on the left of the rear wheel, on five arms. */
export function sprocket(k: Kit, r: number, teeth: number, x = -.074) {
  const fine = !low(k), P = polar; STEEL(k, .3, 0xc3c7cb); k.push(x, 0, 0, 0, 0, -Math.PI / 2); k.lathe([[r - .036, -.002], [r, -.002], [r, .002], [r - .036, .002], [r - .036, -.002]], fine ? 44 : 20); k.pop();
  if (fine) for (let i = 0; i < teeth; i++) { const a = (i / teeth) * 360; k.beam(P(r - .002, a, x), P(r + .0055, a, x), .0065, .0035); }
  for (let i = 0; i < 5; i++) k.beam(P(.03, i * 72, x + .008), P(r - .028, i * 72, x + .001), .018, .006); BLACK(k, .5).cyl([-.045, 0, 0], [x + .004, 0, 0], .045, .04, fine ? 20 : 10);
}
/** Chain round both sprockets, from the front one at `f` to the rear one at `b`, link by link; from far away a plain band. */
export function chain(k: Kit, f: V3, b: V3, r0: number, r1: number) {
  const d = sub(b, f), L = Math.hypot(d[1], d[2]), base = Math.atan2(d[1], d[2]), off = Math.asin((r1 - r0) / L), run = L * Math.cos(off), a0 = base + Math.PI / 2 + off, A = [Math.PI + 2 * off, Math.PI - 2 * off], per = 2 * run + A[0] * r1 + A[1] * r0;
  const at = (c: V3, r: number, a: number): V3 => [c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r], p = (q: number): V3 => {
    let s = ((q % per) + per) % per; if (s < run) return mix3(at(f, r0, a0), at(b, r1, a0), s / run); s -= run; if (s < A[0] * r1) return at(b, r1, a0 - s / r1); s -= A[0] * r1;
    const e = a0 - A[0]; if (s < run) return mix3(at(b, r1, e), at(f, r0, e), s / run); s -= run; return at(f, r0, e - s / r0);
  };
  const n = low(k) ? 14 : 96; on(k, Z.plain, 0x57554f, .45, .6); for (let i = 0; i < n; i++) k.beam(p((i / n) * per), p(((i + (low(k) ? 1 : .96)) / n) * per), i % 2 || low(k) ? .0085 : .006, i % 2 ? .009 : .013);
}
/** Skin through rounded-square sections [back, up, out, half width, half height, how far the top leans forward], `n` round, corner `p`. */
export const loft = (k: Kit, s: number[][], n: number, p: number) => k.sheet(n, (s.length - 1) * (low(k) ? 1 : 3), (u, v) => { const a = u * Math.PI * 2, t = v * (s.length - 1), i = Math.min(s.length - 2, Math.floor(t)), q = s[i].map((w, j) => lerp(w, s[i + 1][j], t - i)), y = pw(Math.sin(a), p); return [q[2] + pw(Math.cos(a), p) * q[3], q[1] + y * q[4], q[0] - y * q[5]]; });

/** Side stand on the left, let down: `foot` is where it stands while the bike leans `lean` toward it, `up` the way it points when folded. */
export function sideStand(k: Kit, hinge: V3, foot: number, z: number, up: V3, lean = 0.13): NonNullable<Built['stand']> {
  const f: V3 = [foot, -foot * Math.tan(lean), z], d = sub(f, hinge), a = unit(d), b = unit(up), c = cross(a, b), n = unit(cross(a, [0, 0, 1]));
  BLACK(k, .5).tube([[0, 0, 0], add(mix3([0, 0, 0], d, .35), n, .006), add(mix3([0, 0, 0], d, .75), n, .004), add(d, [0, .008, 0])], .0085, 8); k.cyl([-.012, 0, 0], [.012, 0, 0], .014, .014, 12);
  k.box(.04, .008, .05, d[0], d[1] + .0035, d[2], { b: .003, r: [0, 0, -lean] }); k.tube([add(mix3([0, 0, 0], d, .55), n, -.004), add(mix3([0, 0, 0], d, .62), [-.03, .006, .012])], .004, 6);
  return { kit: k, at: hinge, axis: unit(c), fold: Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) };
}

// --- lettering
export type Box = [number, number, number, number];
/** A badge on any surface: f gives the spot for 0..1 across (reading direction) and down. */
export const badge = (k: Kit, c: Box, f: (u: number, v: number) => V3, nu = 6, nv = 2) => k.sheet(nu, nv, (u, v) => f(u, v), { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
/** Strokes of the letters we need, in a unit square, y down. */
/** A four-cornered piece of a panel given as it shows from the front: corners as [half width, height]. */
export const front = (k: Kit, n: Net, f: ReturnType<typeof seen>, c: [number, number][], o: number, nu: number, nv: number) => pair(k, () => k.sheet(low(k) ? Math.ceil(nu / 2) : nu, low(k) ? Math.ceil(nv / 2) : nv, (u, v) => { const q = f(lerp(lerp(c[0][0], c[1][0], u), lerp(c[3][0], c[2][0], u), v), lerp(lerp(c[0][1], c[1][1], u), lerp(c[3][1], c[2][1], u), v)); return add(n.at(...q), n.normal(...q), o); }, { flip: true }));
/** The spot of a side panel that shows at a given distance back and height, `o` above it. */
export const surface = (n: Net) => { const f = seen(n, 2); return (z: number, y: number, o: number): V3 => { const q = f(z, y); return add(n.at(...q), n.normal(...q), o); }; };
/** A line of words lying on a side panel from a to b (seen with the nose on the left), `h` high, on both sides and the right way round on each. */
export function label(k: Kit, f: ReturnType<typeof surface>, c: Box, a: [number, number], b: [number, number], h: number, nu = 10, off = .0019) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
  for (const s of [-1, 1]) k.sheet(low(k) ? Math.ceil(nu / 3) : nu, low(k) ? 1 : 3, (u, v) => { const t = s < 0 ? u : 1 - u, p = f(lerp(a[0], b[0], t) - uy * h * (.5 - v), lerp(a[1], b[1], t) + ux * h * (.5 - v), off); return [p[0] * s, p[1], p[2]]; }, { flip: true, uv: (u, v) => [lerp(c[0], c[2], u), lerp(c[1], c[3], v)] });
}
export const GLYPH: Record<string, number[][][]> = {
  V: [[[0, 0], [.36, 1], [1, 0]]], A: [[[0, 1], [.58, 0], [1, 1]], [[.3, .68], [.86, .68]]], R: [[[0, 1], [0, 0], [.84, 0], [1, .15], [1, .4], [.84, .55], [.1, .55]], [[.5, .55], [1, 1]]], I: [[[.5, 0], [.5, 1]]],
  O: [[[.16, 0], [.84, 0], [1, .18], [1, .82], [.84, 1], [.16, 1], [0, .82], [0, .18], [.16, 0], [.5, 0]]], 1: [[[.1, .16], [.5, 0], [.5, 1]]], 6: [[[.95, 0], [.18, 0], [0, .18], [0, .82], [.16, 1], [.84, 1], [1, .84], [1, .6], [.84, .44], [0, .44]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]], N: [[[0, 1], [0, 0], [1, 1], [1, 0]]], D: [[[0, 0], [.7, 0], [1, .25], [1, .75], [.7, 1], [0, 1], [0, 0]]],
};
Object.assign(GLYPH, { S: [[[1, 0], [.16, 0], [0, .16], [0, .36], [.16, .5], [.84, .5], [1, .64], [1, .84], [.84, 1], [0, 1]]], P: [[[0, 1], [0, 0], [.84, 0], [1, .15], [1, .4], [.84, .55], [.1, .55]]], T: [[[0, 0], [1, 0]], [[.5, 0], [.5, 1]]], W: [[[0, 0], [.24, 1], [.5, .2], [.76, 1], [1, 0]]], E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, .5], [.86, .5]]] });
Object.assign(GLYPH, { Y: [[[0, 0], [.5, .52], [1, 0]], [[.5, .52], [.5, 1]]], M: [[[0, 1], [0, 0], [.5, .62], [1, 0], [1, 1]]], C: [[[1, 0], [.16, 0], [0, .16], [0, .84], [.16, 1], [1, 1]]], X: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]], B: [[[0, .5], [.86, .5], [1, .38], [1, .12], [.84, 0], [0, 0], [0, 1], [.84, 1], [1, .86], [1, .62], [.86, .5]]], L: [[[0, 0], [0, 1], [1, 1]]], U: [[[0, 0], [0, .84], [.16, 1], [.84, 1], [1, .84], [1, 0]]], G: [[[1, 0], [.16, 0], [0, .16], [0, .84], [.16, 1], [1, 1], [1, .5], [.5, .5]]], K: [[[0, 0], [0, 1]], [[1, 0], [0, .58]], [[.32, .4], [1, 1]]], '-': [[[.1, .5], [.9, .5]]], F: [[[1, 0], [0, 0], [0, 1]], [[0, .5], [.86, .5]]], J: [[[1, 0], [1, .84], [.84, 1], [.16, 1], [0, .84], [0, .66]]] });
/** `s` is a five with square corners. */
GLYPH.s = [[[1, 0], [0, 0], [0, .44], [.84, .44], [1, .58], [1, .84], [.84, 1], [0, 1]]];
GLYPH.i = [[[.5, .34], [.5, 1]], [[.5, 0], [.5, .18]]]; GLYPH[5] = GLYPH.s; GLYPH[0] = GLYPH.O;
/** Lettering drawn with a pen, so it looks the same whatever fonts the phone has. */
export function word(g: CanvasRenderingContext2D, t: string, x: number, y: number, h: number, w: number, pen: number, slant = 0, serif = 0) {
  g.save(); g.transform(1, 0, -slant, 1, x + slant * h, y); g.lineWidth = pen; g.lineJoin = 'miter'; g.miterLimit = 3; g.lineCap = 'butt'; let q = 0;
  for (const ch of t) {
    const n = ch === 'I' || ch === 'i' || ch === '1' ? .34 : 1, b = w * n, i0 = pen / 2; if (ch === ' ') { q += w * .6; continue; }
    g.beginPath(); for (const s of GLYPH[ch]) s.forEach(([a, c], i) => { const X = q + i0 + a * (b - pen), Y = i0 * (c === 0 ? 1 : c === 1 ? 1 : 0) + c * (h - pen) + (c > 0 && c < 1 ? i0 : 0); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke();
    if (serif) { g.save(); g.lineWidth = pen * .5; g.beginPath(); const at = ch === 'H' || ch === 'N' ? [[0, 0], [1, 0], [0, 1], [1, 1]] : ch === 'A' ? [[0, 1], [1, 1]] : ch === 'D' ? [[0, 0], [0, 1]] : []; for (const [a, c] of at) { const X = q + i0 + a * (b - pen), Y = c ? h - pen * .25 : pen * .25; g.moveTo(X - serif, Y); g.lineTo(X + serif, Y); } g.stroke(); g.restore(); }
    q += b + w * .2;
  }
  g.restore();
}
export const poly = (g: CanvasRenderingContext2D, p: number[][], c: string) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const FLOWER = [50, 0], WING = [[58, 6, 62, 14, 63, 23], [68, 14, 74, 9, 81, 6], [83, 17, 82, 26, 78, 34], [85, 30, 92, 28, 99, 28], [95, 50, 78, 66, 50, 68], [22, 66, 5, 50, 1, 28], [8, 28, 15, 30, 22, 34], [18, 26, 17, 17, 19, 6], [26, 9, 32, 14, 37, 23], [38, 14, 42, 6, 50, 0]];
/** A lotus flower, the mark of Lasen, with its name, drawn in a picture. */
export function wingOn(g: CanvasRenderingContext2D, x: number, y: number, w: number, c: string) {
  g.save(); g.translate(x, y); g.scale(w / 100, w / 100); g.fillStyle = g.strokeStyle = c; g.beginPath(); g.moveTo(FLOWER[0], FLOWER[1]); for (const p of WING) if (p.length < 3) g.lineTo(p[0], p[1]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 2.6; for (const [a, b, c, d] of [[63, 23, 53, 66], [37, 23, 47, 66], [78, 34, 56, 66], [22, 34, 44, 66]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + 3, c, d); g.stroke(); } g.globalCompositeOperation = 'source-over'; word(g, 'LASEN', 8, 76, 15, 15.6, 4, 0, 1.4); g.restore();
}
/** The flower and the name under it as thin plates, x to the right and y up, `w` wide, in one plain red so that low sun does not bleach them. */
export function wing(k: Kit, w: number, color = 0x860710) {
  const o: [number, number][] = [[FLOWER[0], FLOWER[1]]], q = w / 100, n = low(k) ? 3 : 7, X = (x: number) => (x - 50) * q, Y = (y: number) => (48 - y) * q; let [a, b] = o[0];
  for (const c of WING) {
    const [x1, y1, x2, y2, x, y] = c; if (c.length < 3) o.push([a = x1, b = y1]); else { for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t; o.push([m ** 3 * a + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t ** 3 * x, m ** 3 * b + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t ** 3 * y]); } a = x; b = y; }
  }
  o.pop(); o.reverse(); on(k, Z.plain, color, 1); k.poly(o.map(([x, y]): [number, number] => [X(x), Y(y)]), .0016, { b: .0004, back: false });
  [...'LASEN'].forEach((ch, i) => { for (const s of GLYPH[ch]) for (let j = 1; j < s.length; j++) {
    const P = s.slice(j - 1, j + 1).map(([u, v]) => [X(15 + i * 15 + u * 10.4), Y(77 + v * 9)]), d = [P[1][0] - P[0][0], P[1][1] - P[0][1]], l = Math.hypot(d[0], d[1]), e = 1.4 * q, dx = (d[0] / l) * e, dy = (d[1] / l) * e, V = (p: number[], f: number, g: number) => k.v(p[0] + dx * f - dy * g, p[1] + dy * f + dx * g, .0006, 0, 0, 1, 0, 0);
    k.quad(V(P[0], -1, -1), V(P[1], 1, -1), V(P[1], 1, 1), V(P[0], -1, 1));
  } });
}
