/** Leaf-cluster atlas (colour + alpha, normal + thinness), painted with canvas 2D. Original art, no files. */
import * as THREE from 'three';
import { lighten } from '../core/device.ts';
import { rng } from '../core/noise.ts';

export const TILES = 4;
export const T = {
  oakA: 0, oakB: 1, apple: 2, birch: 3,
  lime: 4, willow: 5, shrub: 6, box: 7,
  hydLeaf: 8, hydBloom: 9, lavender: 10, rose: 11,
  fruit: 12, bark: 13, tree: 14, litter: 15,
} as const;
/** uv rect of a tile with a small inset against bleeding: u0, v0 (bottom), size. */
export function tileUV(t: number): [number, number, number] {
  const p = 0.006 / TILES;
  return [(t % TILES) / TILES + p, 1 - (Math.floor(t / TILES) + 1) / TILES + p, 1 / TILES - 2 * p];
}

export type G = CanvasRenderingContext2D;
export type RGB = [number, number, number];
const css = (c: RGB, k = 1, a = 1) => `rgba(${c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Half-width of a leaf along its length t (0 stalk .. 1 tip), as a fraction of its width. */
type Profile = (t: number) => number;
const oval: Profile = t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.75);
export const PROFILES: Record<string, Profile> = {
  oak: t => Math.sin(Math.PI * Math.min(1, Math.pow(t, 1.35))) ** 0.55 * (0.80 + 0.24 * Math.cos(t * Math.PI * 2 * 4 + 0.6)),
  oval,
  serrate: t => oval(t) * (0.95 + 0.07 * ((t * 11) % 1)),
  birch: t => Math.min(1, t * 4.2) ** 0.8 * Math.pow(1 - t, 0.72) * 1.12 * (0.95 + 0.08 * ((t * 9) % 1)),
  heart: t => Math.min(1, t * 6 + 0.35) * Math.pow(1 - t, 0.62) * 1.02 * (0.96 + 0.06 * ((t * 12) % 1)),
  lance: t => Math.sin(Math.PI * Math.pow(t, 0.75)) ** 0.9,
};

export class Painter {
  readonly c: G; readonly n: G;
  readonly s: number; readonly r: () => number;
  constructor(c: G, n: G, s: number, r: () => number) { this.c = c; this.n = n; this.s = s; this.r = r; }

  /** Tilt (nx, ny) in canvas space becomes a tangent-space normal colour. y is flipped to point up. */
  private ncol(nx: number, ny: number, thin = 1) {
    const l = Math.hypot(nx, ny, 1);
    return `rgb(${Math.round((nx / l * 0.5 + 0.5) * 255)},${Math.round((-ny / l * 0.5 + 0.5) * 255)},${Math.round(255 * thin)})`;
  }

  leaf(x: number, y: number, ang: number, len: number, wid: number, prof: Profile, col: RGB, o: { bend?: number; veins?: number; shade?: number; rib?: number } = {}) {
    const { c, n, r } = this, N = prof === PROFILES.oak ? 34 : 18, bend = o.bend ?? (r() - 0.5) * 0.7;
    const side: [number, number][][] = [[], []], mid: [number, number][] = [];
    let px = x, py = y, a = ang - bend / 2;
    for (let i = 0; i <= N; i++) {
      const t = i / N, w = Math.max(0.0, prof(t)) * wid * 0.5;
      mid.push([px, py]);
      side[0].push([px - Math.sin(a) * w, py + Math.cos(a) * w]);
      side[1].push([px + Math.sin(a) * w, py - Math.cos(a) * w]);
      a += bend / N; px += Math.cos(a) * len / N; py += Math.sin(a) * len / N;
    }
    const path = (g: G, k: 0 | 1 | 2) => {
      g.beginPath();
      if (k < 2) { side[k].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) g.lineTo(mid[i][0], mid[i][1]); }
      else { side[0].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) g.lineTo(side[1][i][0], side[1][i][1]); }
      g.closePath();
    };
    // soft contact shade on what is already painted below
    c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(len * 0.05, len * 0.09);
    c.fillStyle = 'rgba(8,16,4,.30)'; path(c, 2); c.fill();
    c.lineWidth = len * 0.07; c.strokeStyle = 'rgba(8,16,4,.16)'; c.stroke(); c.restore();
    // body: two halves, one a touch lighter, fading to a warm tip
    const tip = mix(col, [150, 148, 60], 0.22), shade = o.shade ?? 1;
    for (const k of [0, 1] as const) {
      const g = c.createLinearGradient(x, y, px, py), b = shade * (k ? 1.07 : 0.93);
      g.addColorStop(0, css(col, 0.80 * b)); g.addColorStop(0.45, css(col, b)); g.addColorStop(1, css(tip, 1.03 * b));
      c.fillStyle = g; path(c, k); c.fill();
      c.strokeStyle = css(col, b * 0.98); c.lineWidth = Math.max(0.6, this.s * 0.0016); c.stroke();
    }
    // veins
    const nv = o.veins ?? 5;
    if (nv && len > this.s * 0.05) {
      c.lineWidth = Math.max(0.5, len * 0.011); c.strokeStyle = css(mix(col, [190, 205, 120], 0.42), 1, 0.55);
      c.beginPath();
      for (let i = 1; i <= nv; i++) {
        const t = i / (nv + 1.2), a0 = Math.round(t * N), b0 = Math.min(N, a0 + Math.round(N / 6));
        for (const s of side) { c.moveTo(mid[a0][0], mid[a0][1]); c.lineTo(mid[b0][0] + (s[b0][0] - mid[b0][0]) * 0.82, mid[b0][1] + (s[b0][1] - mid[b0][1]) * 0.82); }
      }
      c.stroke();
    }
    c.strokeStyle = css(mix(col, [200, 210, 130], 0.5), 1, 0.85); c.lineWidth = Math.max(0.7, len * (o.rib ?? 0.022));
    c.beginPath(); mid.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    // normals: random tilt, halves folded away from the midrib
    const tx = (r() - 0.5) * 1.0, ty = (r() - 0.5) * 1.0, fx = -Math.sin(ang) * 0.34, fy = Math.cos(ang) * 0.34;
    n.fillStyle = this.ncol(tx + fx, ty + fy); path(n, 0); n.fill(); n.strokeStyle = n.fillStyle; n.lineWidth = 1; n.stroke();
    n.fillStyle = this.ncol(tx - fx, ty - fy); path(n, 1); n.fill(); n.strokeStyle = n.fillStyle; n.stroke();
  }

  twig(pts: [number, number][], w0: number, w1: number, col: RGB) {
    const { c, n } = this;
    for (let i = 0; i + 1 < pts.length; i++) {
      const w = w0 + (w1 - w0) * i / Math.max(1, pts.length - 2);
      for (const g of [c, n]) {
        g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = g === c ? css(col, 0.9 + this.r() * 0.2) : this.ncol(0, 0, 0.1);
        g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); g.stroke();
      }
    }
  }

  /** A leafy spray growing up from the bottom centre and filling the tile. */
  spray(o: { prof: Profile; col: RGB; alt: RGB; len: number; wid: number; twigs: number; per: number; spread: number; twig: RGB; veins?: number; droop?: number; reach?: number; rib?: number }) {
    const { s, r } = this, list: (() => void)[] = [];
    const reach = o.reach ?? 0.62;
    // a central stem with side twigs leaving it one after another, not a fan from one point
    this.twig([[s * 0.5, s * 0.99], [s * 0.505, s * 0.82], [s * 0.5, s * 0.66]], s * 0.013, s * 0.008, o.twig);
    for (let t = 0; t < o.twigs; t++) {
      const f = o.twigs > 1 ? t / (o.twigs - 1) * 2 - 1 : 0;
      let a = -Math.PI / 2 + f * o.spread + (r() - 0.5) * 0.25, x = s * 0.5, y = s * (0.96 - 0.30 * (1 - Math.abs(f)) - r() * 0.05);
      const L = (s * reach - (s * 0.985 - y) * 0.75) * (1 - 0.22 * Math.abs(f)) * (0.88 + r() * 0.2), n = o.per, pts: [number, number][] = [[x, y]];
      const curve = f * (o.droop ?? 0.25) + (r() - 0.5) * 0.3;
      for (let i = 0; i < n; i++) {
        a += curve / n; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; pts.push([x, y]);
        if (i < n * 0.22) continue;
        const k = i === n - 1 ? 3 : 2;
        for (let j = 0; j < k; j++) {
          const la = a + (i === n - 1 ? (j - 1) * 0.75 : (j ? 1 : -1) * (0.75 + r() * 0.45)) + (r() - 0.5) * 0.35, lx = x, ly = y;
          const len = s * o.len * (0.72 + r() * 0.45), c = mix(o.col, o.alt, r() ** 1.6);
          const sh = 0.78 + 0.34 * (1 - ly / s) + (r() - 0.5) * 0.22;
          list.push(() => this.leaf(lx, ly, la, len, len * o.wid, o.prof, c, { veins: o.veins, shade: sh, rib: o.rib }));
        }
      }
      this.twig(pts, s * 0.012, s * 0.004, o.twig);
    }
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    for (const f of list) f();
  }
}

function paint(c: G, n: G, s: number) {
  const tile = (t: number, f: (p: Painter) => void) => {
    const x = (t % TILES) * s, y = Math.floor(t / TILES) * s;
    for (const g of [c, n]) { g.save(); g.beginPath(); g.rect(x + 1, y + 1, s - 2, s - 2); g.clip(); g.translate(x, y); }
    f(new Painter(c, n, s, rng(t * 17 + 5)));
    for (const g of [c, n]) g.restore();
  };
  const P = PROFILES, brown: RGB = [86, 70, 50];
  const oak: RGB = [74, 104, 44], oakAlt: RGB = [108, 126, 54];
  tile(T.oakA, p => p.spray({ prof: P.oak, col: oak, alt: oakAlt, len: 0.150, wid: 0.60, twigs: 7, per: 8, spread: 1.12, twig: brown, reach: 0.80, veins: 4 }));
  tile(T.oakB, p => p.spray({ prof: P.oak, col: [80, 110, 46], alt: [116, 130, 56], len: 0.155, wid: 0.62, twigs: 6, per: 8, spread: 0.95, twig: brown, reach: 0.82, droop: 0.7, veins: 4 }));
  tile(T.apple, p => p.spray({ prof: P.serrate, col: [80, 118, 54], alt: [118, 142, 70], len: 0.135, wid: 0.60, twigs: 7, per: 8, spread: 1.08, twig: [98, 80, 62], reach: 0.80, veins: 4 }));
  tile(T.birch, p => p.spray({ prof: P.birch, col: [96, 134, 52], alt: [146, 158, 60], len: 0.088, wid: 0.78, twigs: 6, per: 12, spread: 1.0, twig: [74, 52, 42], reach: 0.84, veins: 3, droop: 0.9 }));
  tile(T.lime, p => p.spray({ prof: P.heart, col: [82, 124, 46], alt: [120, 150, 60], len: 0.135, wid: 0.90, twigs: 7, per: 7, spread: 1.08, twig: brown, reach: 0.82, veins: 4 }));
  tile(T.willow, p => {
    // strands that run through top and bottom at the same x, so stacked cards join up
    const { s, r } = p;
    for (let k = 0; k < 6; k++) {
      const x0 = s * (0.13 + k * 0.148), ph = r() * 6, am = s * 0.022, pts: [number, number][] = [];
      const X = (y: number) => x0 + am * Math.sin(y / s * Math.PI * 2 + ph);
      for (let i = 0; i <= 14; i++) pts.push([X(i / 14 * s), i / 14 * s]);
      p.twig(pts, s * 0.008, s * 0.008, [128, 122, 58]);
    }
    for (let i = 0; i < 118; i++) {
      const k = i % 6, x0 = s * (0.13 + k * 0.148), y = (i / 118 + r() * 0.05) * s, sd = r() < 0.5 ? -1 : 1;
      const L = s * (0.13 + r() * 0.07), c = mix([84, 114, 50], [130, 144, 72], r());
      for (const yy of [y, y - s]) p.leaf(x0, yy, Math.PI / 2 - sd * (0.22 + r() * 0.4), L, L * 0.17, P.lance, c, { veins: 0, shade: 0.82 + r() * 0.36, bend: sd * 0.35, rib: 0.03 });
    }
  });
  tile(T.shrub, p => p.spray({ prof: P.oval, col: [58, 94, 44], alt: [96, 126, 54], len: 0.125, wid: 0.52, twigs: 8, per: 9, spread: 1.15, twig: brown, reach: 0.80, veins: 3 }));
  tile(T.box, p => p.spray({ prof: P.oval, col: [66, 92, 36], alt: [118, 134, 52], len: 0.085, wid: 0.62, twigs: 10, per: 12, spread: 1.2, twig: brown, reach: 0.80, veins: 0 }));
  tile(T.hydLeaf, p => p.spray({ prof: P.serrate, col: [74, 110, 46], alt: [112, 138, 58], len: 0.32, wid: 0.72, twigs: 4, per: 4, spread: 1.0, twig: [96, 116, 60], reach: 0.62, veins: 7 }));
  tile(T.hydBloom, p => {
    // mophead: many four-petalled florets on a dome, tinted per plant
    const { s, r, c, n } = p, R = s * 0.40;
    c.fillStyle = 'rgb(128,134,120)'; n.fillStyle = 'rgb(128,128,120)';
    for (const g of [c, n]) { g.beginPath(); g.arc(s / 2, s / 2, R * 0.86, 0, 7); g.fill(); }
    for (let i = 0; i < 150; i++) {
      const t = i / 150, a = i * 2.39996, d = Math.sqrt(1 - t) * R, x = s / 2 + Math.cos(a) * d + (r() - 0.5) * s * 0.02, y = s / 2 + Math.sin(a) * d + (r() - 0.5) * s * 0.02;
      const q = s * 0.043 * (0.85 + r() * 0.35), rot = r() * 6, e = d / R, b = (0.80 + r() * 0.24) * (1 - 0.30 * e * e) * (1 - 0.16 * (y / s - 0.5) * 2);
      const nx = (x - s / 2) / R, ny = (y - s / 2) / R;
      c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(40,48,60,.35)'; c.beginPath(); c.arc(x + q * 0.2, y + q * 0.35, q * 1.5, 0, 7); c.fill(); c.restore();
      for (let k = 0; k < 4; k++) {
        const pa = rot + k * Math.PI / 2, px = x + Math.cos(pa) * q * 0.72, py = y + Math.sin(pa) * q * 0.72;
        c.fillStyle = css([236, 236, 240], b * (0.93 + r() * 0.1)); c.beginPath(); c.ellipse(px, py, q * 0.78, q * 0.66, pa, 0, 7); c.fill();
        n.fillStyle = p['ncol'](nx * 1.3 + Math.cos(pa) * 0.35, ny * 1.3 + Math.sin(pa) * 0.35, 0.7); n.beginPath(); n.ellipse(px, py, q * 0.78, q * 0.66, pa, 0, 7); n.fill();
      }
      c.fillStyle = css([205, 214, 170], b); c.beginPath(); c.arc(x, y, q * 0.2, 0, 7); c.fill();
    }
  });
  tile(T.lavender, p => {
    const { s, r } = p;
    for (let i = 0; i < 46; i++) { // grey-green foliage low down
      const x = s * (0.5 + (r() - 0.5) * 0.5), a = -Math.PI / 2 + (x / s - 0.5) * 1.6 + (r() - 0.5) * 0.4;
      p.leaf(x, s * 0.99, a, s * (0.24 + r() * 0.2), s * 0.016, P.lance, mix([110, 126, 92], [140, 150, 116], r()), { veins: 0, bend: (r() - 0.5) * 0.4 });
    }
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * 2 - 1, a = -Math.PI / 2 + f * 0.62 + (r() - 0.5) * 0.14, L = s * (0.66 + r() * 0.22) * (1 - 0.12 * f * f);
      const pts: [number, number][] = []; let x = s * (0.5 + f * 0.13), y = s * 0.99, b = a;
      for (let k = 0; k <= 8; k++) { pts.push([x, y]); b += f * 0.018; x += Math.cos(b) * L / 8; y += Math.sin(b) * L / 8; }
      p.twig(pts, s * 0.006, s * 0.005, [118, 130, 88]);
      for (let k = 0; k < 24; k++) {
        const t = 0.70 + (k / 24) * 0.32, px = pts[0][0] + (x - pts[0][0]) * t, py = pts[0][1] + (y - pts[0][1]) * t, sd = k % 2 ? 1 : -1;
        p.leaf(px, py, b + sd * (0.55 + r() * 0.3), s * 0.036, s * 0.02, P.oval, mix([112, 84, 168], [158, 128, 204], r()), { veins: 0, shade: 0.85 + r() * 0.3 });
      }
    }
  });
  tile(T.rose, p => {
    p.spray({ prof: P.serrate, col: [62, 94, 44], alt: [96, 120, 56], len: 0.15, wid: 0.64, twigs: 6, per: 6, spread: 1.0, twig: [92, 100, 54], reach: 0.70, veins: 4 });
    const { s, r, c, n } = p;
    for (let i = 0; i < 6; i++) {
      const x = s * (0.18 + 0.64 * ((i * 0.618) % 1)), y = s * (0.14 + 0.5 * r()), R = s * (0.062 + r() * 0.03), col = mix([226, 142, 142], [240, 200, 186], r());
      c.fillStyle = 'rgba(12,20,6,.4)'; c.beginPath(); c.arc(x + R * 0.12, y + R * 0.25, R * 1.12, 0, 7); c.fill();
      for (let ring = 0; ring < 4; ring++) {
        const rr = R * (1 - ring * 0.24), m = 7 - ring;
        for (let k = 0; k < m; k++) {
          const a = k / m * Math.PI * 2 + ring * 0.6, d = rr * 0.52;
          c.fillStyle = css(col, 0.80 + 0.16 * r() + ring * 0.015); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 0.56, rr * 0.50, a, 0, 7); c.fill();
          c.strokeStyle = css(col, 0.62, 0.5); c.lineWidth = Math.max(0.5, s * 0.002); c.stroke();
          n.fillStyle = p['ncol'](Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.6); n.beginPath(); n.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 0.56, rr * 0.5, a, 0, 7); n.fill();
        }
      }
      c.fillStyle = css(col, 0.55); c.beginPath(); c.arc(x, y, R * 0.13, 0, 7); c.fill();
    }
  });
  tile(T.fruit, p => {
    const { s, r, c, n } = p; // apple skin: green-gold ground, red blush, fine lenticels
    const g = c.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, 'rgb(142,44,34)'); g.addColorStop(0.3, 'rgb(158,66,42)'); g.addColorStop(0.5, 'rgb(158,136,62)'); g.addColorStop(0.8, 'rgb(136,146,66)'); g.addColorStop(1, 'rgb(142,44,34)');
    c.fillStyle = g; c.fillRect(0, 0, s, s); n.fillStyle = 'rgb(128,128,30)'; n.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${130 + r() * 50},${36 + r() * 40},28,.22)`; c.lineWidth = s * 0.006; const x = r() * s * 0.8; c.beginPath(); c.moveTo(x, r() * s * 0.4); c.lineTo(x + s * 0.02, s * (0.5 + r() * 0.5)); c.stroke(); }
    c.fillStyle = 'rgba(230,214,150,.5)'; for (let i = 0; i < 220; i++) { c.beginPath(); c.arc(r() * s, r() * s, s * 0.004, 0, 7); c.fill(); }
    c.fillStyle = 'rgb(70,56,30)'; c.fillRect(0, 0, s, s * 0.05); c.fillRect(0, s * 0.96, s, s * 0.04);
  });
  tile(T.bark, p => {
    const { s, r, c, n } = p;
    c.fillStyle = 'rgb(104,92,76)'; c.fillRect(0, 0, s, s); n.fillStyle = 'rgb(128,128,0)'; n.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) { const k = 0.55 + r() * 0.8; c.fillStyle = `rgba(${100 * k},${88 * k},${72 * k},.5)`; c.fillRect(r() * s, r() * s, s * (0.01 + r() * 0.02), s * (0.05 + r() * 0.2)); }
  });
  tile(T.tree, p => {
    // whole crown for the farthest rank of trees and for dense hedge filler
    const { s, r } = p;
    // many small leaves thinning out toward a ragged rim, with holes: reads as foliage at any size
    const hole = Array.from({ length: 13 }, () => [0.5 + (r() - 0.5) * 0.8, 0.5 + (r() - 0.5) * 0.8, 0.03 + r() * 0.05]);
    for (let i = 0; i < 2300; i++) {
      const a = r() * 6.283, rim = 0.40 + 0.055 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9 + 4), t = r() ** 0.62 * (0.85 + r() * 0.3), x = 0.5 + Math.cos(a) * t * rim, y = 0.5 + Math.sin(a) * t * rim;
      if (hole.some(h => Math.hypot(x - h[0], y - h[1]) < h[2])) continue;
      const lit = Math.sin(x * 19 + 2) * Math.sin(y * 17 + 1) * 0.5 + 0.5; // soft clumps of light and shade
      p.leaf(x * s, y * s, r() * 6.283, s * (0.030 + r() * 0.018), s * 0.019, P.oval, mix([68, 98, 44], [112, 132, 58], r() * lit), { veins: 0, shade: 0.78 + 0.32 * lit + (r() - 0.5) * 0.3 });
    }
  });
  tile(T.litter, p => { // 2x2 single fallen leaves
    const { s } = p, h = s / 2;
    p.leaf(h * 0.5, h * 0.94, -Math.PI / 2, h * 0.86, h * 0.52, P.oak, [142, 98, 48], { bend: 0.3 });
    p.leaf(h * 1.5, h * 0.92, -Math.PI / 2, h * 0.80, h * 0.62, P.heart, [178, 150, 62], { bend: -0.2 });
    p.leaf(h * 0.5, h * 1.92, -Math.PI / 2, h * 0.80, h * 0.50, P.serrate, [160, 112, 52], { bend: -0.3 });
    p.leaf(h * 1.5, h * 1.92, -Math.PI / 2, h * 0.78, h * 0.58, P.birch, [190, 164, 66], { bend: 0.2 });
  });
}

export interface Atlas { map: THREE.Texture; normal: THREE.Texture; size: number }

/** What a generator returns in the end, all steps at once. */
export function drain<T>(g: Generator<void, T>): T { for (;;) { const s = g.next(); if (s.done) return s.value; } }
export const makeAtlas = (size: number, aniso: number): Atlas => drain(atlasSteps(size, aniso, paint));
/** The same in small steps, for a game that is already running. */
export function* atlasSteps(size: number, aniso: number, draw: (c: G, n: G, s: number) => void | Generator<void, void>): Generator<void, Atlas> {
  const make = () => { const c = document.createElement('canvas'); c.width = c.height = size; return c.getContext('2d', { willReadFrequently: true })!; };
  const c = make(), n = make(), s = size / TILES;
  n.fillStyle = 'rgb(128,128,255)'; n.fillRect(0, 0, size, size);
  const slow = draw(c, n, s); if (slow) yield* slow; yield;
  const img = c.getImageData(0, 0, size, size), d = img.data;
  // Fill transparent pixels with each tile's mean colour: no dark fringes in the mips.
  for (let t = 0; t < TILES * TILES; t++) {
    const x0 = (t % TILES) * s, y0 = Math.floor(t / TILES) * s;
    let r = 0, g = 0, b = 0, k = 0;
    for (let y = y0; y < y0 + s; y += 3) for (let x = x0; x < x0 + s; x += 3) { const i = (y * size + x) * 4; if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; k++; } }
    if (!k) continue;
    r = r / k * 0.9; g = g / k * 0.9; b = b / k * 0.9; if (t % 4 === 3) yield;
    for (let y = y0; y < y0 + s; y++) for (let x = x0; x < x0 + s; x++) { const i = (y * size + x) * 4; if (d[i + 3] < 150) { d[i] = r; d[i + 1] = g; d[i + 2] = b; } }
  }
  const tex = (data: Uint8ClampedArray, srgb: boolean) => {
    // DataTexture rows run bottom-up; flip here so uv v=0 is the tile's foot
    const out = new Uint8Array(data.length), row = size * 4;
    for (let y = 0; y < size; y++) out.set(data.subarray(y * row, (y + 1) * row), (size - 1 - y) * row);
    const t = new THREE.DataTexture(out, size, size, THREE.RGBAFormat);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.anisotropy = aniso; t.needsUpdate = true; lighten(t);
    return t;
  };
  const map = tex(d, true); yield;
  return { map, normal: tex(n.getImageData(0, 0, size, size).data, false), size };
}
