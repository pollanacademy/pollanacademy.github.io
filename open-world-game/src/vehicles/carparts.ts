/** What the sports cars share: seats, wheel arches, mirrors, the steering wheel and badges that follow the bodywork. */
import type { Kit, V3 } from '../world/kit.ts';
import { lerp } from './body.ts';
import type { Cell } from './carbadge.ts';
import { BLACK, on, STEEL, Z } from './paint.ts';
import type { P2, Skin } from './skin.ts';
import { carSpot } from './plates.ts';

export const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** The value at a place along a list of points. */
export const along = (P: number[][], t: number) => { const i = Math.min(P.length - 2, Math.floor(t)), f = t - i; return P[0].map((_, c) => lerp(P[i][c], P[i + 1][c], f)); };

/** One-piece sports seat: shell, a channel to sit in, raised bolsters, an angular headrest and hexagon stitching. */
export function seat(k: Kit, [x, y, z]: V3) {
  const L: [number, number, number, number, number][] = [ // y, z, half width, bolster height, thickness
    [.045, -.35, .20, .01, .05], [.075, -.32, .225, .025, .08], [.055, -.15, .235, .05, .09], [.035, .04, .235, .065, .09], [.075, .15, .225, .07, .09], [.20, .215, .225, .085, .08], [.38, .275, .235, .085, .075], [.52, .325, .215, .06, .07], [.60, .355, .15, .03, .065], [.67, .385, .125, .022, .06], [.755, .415, .115, .012, .05], [.785, .43, .09, 0, .02]];
  const at = (t: number, u: number, back = 0): V3 => {
    const i = Math.min(L.length - 2, Math.floor(t)), f = t - i, c = (n: number) => { const p = (j: number) => L[Math.min(L.length - 1, Math.max(0, j))][n], a = p(i - 1), b = p(i), d = p(i + 1), e = p(i + 2); return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); };
    const j = Math.min(L.length - 2, Math.max(1, Math.round(t))), dy = L[j + 1][0] - L[j - 1][0], dz = L[j + 1][1] - L[j - 1][1], l = Math.hypot(dy, dz), up = Math.abs(u), r = up < .55 ? 0 : Math.sin(Math.min(1, (up - .55) / .3) * Math.PI / 2) - Math.max(0, up - .88) / .12 * .55, h = c(3) * r - back * c(4);
    return [x + u * c(2), y + c(0) + (dz / l) * h, z + c(1) - (dy / l) * h];
  }, n = L.length - 1;
  on(k, Z.plain, 0x1a1b1e, .75).sheet(k.detail < .6 ? 12 : 16, k.detail < .6 ? 14 : 33, (u, v) => at(v * n, u * 2 - 1), { flip: true }); on(k, Z.plain, 0x0f1012, .4).sheet(k.detail < .6 ? 5 : 16, k.detail < .6 ? 10 : 22, (u, v) => { const p = at(v * n, u * 2 - 1, 1); return p; });
  for (const s of [-1, 1]) k.sheet(2, k.detail < .6 ? 10 : 33, (u, v) => { const a = at(v * n, s), b = at(v * n, s, 1); return [lerp(a[0], b[0], u) + s * .008 * Math.sin(u * Math.PI), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }, { flip: s < 0 });
  k.box(.36, .10, .40, x, y - .06, z - .05, { b: .01 });
  if (k.detail < .6) return; on(k, Z.accent, 0xffffff, .6); // piping along the bolsters, hexagon seams down the middle
  for (const s of [-1, 1]) k.tube(Array.from({ length: 19 }, (_, i): V3 => { const p = at(1 + i * .42, s * .56); return [p[0], p[1] + .002, p[2] - .002]; }), .0028, 4);
  const seam = (a: V3, b: V3) => k.tube([a, b], .0016, 3); for (let r = 0; r < 9; r++) for (let q = -1; q <= 1; q++) { const t = 1.3 + r * .66, o = (r % 2) * .22, c = q * .44 + o - .11; if (Math.abs(c) > .5) continue; const g = (du: number, dt: number) => { const p = at(t + dt, Math.max(-.54, Math.min(.54, c + du))); return [p[0], p[1] + .0015, p[2] - .0015] as V3; }; seam(g(0, -.44), g(.22, -.22)); seam(g(.22, -.22), g(.22, .22)); seam(g(0, -.44), g(-.22, -.22)); }
}
/** Dark linings over the wheels: [z, y, radius] of each pair, from `out` in toward the middle. */
export function arches(k: Kit, W: [number, number, number][], out: number) {
  for (const [cz, cy, R] of W) for (const q of [-1, 1]) {
    BLACK(k, .95); const at = (u: number): [number, number] => { const a = lerp(-.5, Math.PI + .5, u); return [Math.max(.17, cy + Math.sin(a) * (R + .003)), cz - Math.cos(a) * (R + .003)]; };
    k.sheet(28, 1, (u, v) => { const [y, z] = at(u); return [q * lerp(out, .56, v), y, z]; }); k.sheet(28, 1, (u, v) => { const [y, z] = at(u); return [q * .56, lerp(y, .17, v), z]; });
  }
}
/** A mirror on the shape of a flat drop, in whatever material is set; `o` moves it, `tall` stretches it. The lower part can be black. */
export function mirror(d: Kit, sign: 1 | -1, o: V3 = [0, 0, 0], tall = 1, half = false, wide = 1) {
  const low = d.detail < .6, X = (x: number) => sign * (1.112 + (x - 1.112) * wide + o[0]), Y = (y: number) => .822 + (y - .822) * tall + o[1], shell = (v: number) => { const x = lerp(.872, 1.112, v), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 5)), .4); return { x, f: lerp(-.70, -.60, v) - .105 * e * (1 - v * .55) + o[2], b: lerp(-.60, -.565, v) + o[2], t: .826 + .043 * e * (1 - v * .12), l: .822 - .046 * e * (1 - v * .55) }; };
  const skin = (a0: number, a1: number, nu: number) => d.sheet(nu, low ? 7 : 12, (u, v) => { const q = shell(v), a = lerp(a0, a1, u) * Math.PI, c = Math.pow(Math.max(0, Math.cos(a)), .7), n = Math.sign(a) * Math.pow(Math.abs(Math.sin(a)), .85); return [X(q.x), Y(lerp((q.t + q.l) / 2, n > 0 ? q.t : q.l, Math.abs(n))), lerp(q.b, q.f, c)]; }, { flip: sign < 0 });
  if (half) { skin(-.06, .5, low ? 8 : 14); BLACK(d, .45); skin(-.5, -.06, low ? 7 : 10); } else skin(-.5, .5, low ? 12 : 22);
  BLACK(d, .5); d.sheet(2, 12, (u, v) => { const q = shell(v); return [X(q.x), Y(lerp(q.l, q.t, u)), q.b]; }); STEEL(d, .05, 0xa8b4bc); d.sheet(4, 8, (u, v) => { const q = shell(lerp(.09, .90, v)); return [X(q.x), Y(lerp(q.l + .008, q.t - .008, u)), q.b + .003]; });
}
/** Steering wheel, drawn lying down with its top toward -z. `cut` is where the bottom is flattened, 1 = round. */
export function steering(st: Kit, cut = .775, r = .178) {
  const low = st.detail < .6; on(st, Z.plain, 0x151618, .75).tube(Array.from({ length: low ? 19 : 41 }, (_, i): V3 => { const a = (i / (low ? 18 : 40)) * Math.PI * 2; return [Math.cos(a) * r, 0, Math.min(r * cut, Math.sin(a) * r)]; }), .0155, low ? 5 : 9);
  BLACK(st, .35).lathe([[.062, -.03], [.066, -.004], [.052, .012], [.001, .018]], cut < 1 ? 6 : 20); st.sheet(8, 1, (u, v) => [lerp(-.165, .165, u), .002 - Math.abs(u - .5) * .006, lerp(-.022, .026, v)], { two: true, thick: .012 }).sheet(1, 3, (u, v) => [(u - .5) * .07, 0, lerp(.04, r * cut - .002, v)], { two: true, thick: .012 }); STEEL(st, .3, 0x8d9095); for (const m of [-1, 1]) st.box(.03, .004, .10, m * .125, -.03, -.03, { b: .001 });
}
/** Badges laid on the paint: sampled off the skin so they follow it. */
export function stickers(B: Kit, s: Skin) {
  B.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: .4 });
  const lay = (c: Cell, n: P2, f: (u: number, v: number) => V3 | null) => { const last: V3 = [0, 0, 0]; const id: number[] = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1], p = f(u, v) ?? last; id.push(B.v(p[0], p[1], p[2], 0, .3, 1, lerp(c[0], c[2], u), lerp(c[1], c[3], v))); } return id; };
  const quads = (id: number[], n: P2) => { for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i; B.quad(id[a], id[a + n[0] + 1], id[a + n[0] + 2], id[a + 1]); } };
  /** across the nose (`dir` -1) or the tail (1), between two heights */
  const face = (c: Cell, w: number, y0: number, y1: number, z: P2, dir: 1 | -1, of: string[], off = .0012) => { const n: P2 = [10, 5]; quads(lay(c, n, (u, v) => { const x = (u - .5) * w * dir, q = s.find('front', Math.abs(x), lerp(y1, y0, v), of, z); return q && [q.p[0] * Math.sign(x) + 0, q.p[1] + q.n[1] * off, q.p[2] + q.n[2] * off]; }), n); };
  /** a flat plate standing at z, y */
  const flat = (c: Cell, z: number, y: number, dir: 1 | -1, w: number, h: number, x = 0, tilt = .05) => { const n: P2 = [1, 1]; if (w > .27 && Math.abs(z) > 1.5) carSpot(B, [x, y, z], w, h, dir, tilt * dir); quads(lay(c, n, (u, v) => [x + (u - .5) * w * dir, y + (.5 - v) * h, z + (.5 - v) * h * tilt * -1]), n); };
  return { lay, quads, face, flat };
}
