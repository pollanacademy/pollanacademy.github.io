/** Leaves and models of what grows only out on the island: flame trees, yellow mai, coconut palms, bamboo, bananas, ferns, a few pines high up. Painted and grown here, no files. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { PROFILES, Painter, TILES, atlasSteps, type Atlas, type G, type RGB } from '../env/atlas.ts';
import { CardBuilder } from '../env/foliage.ts';
import { palmCrown } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';

const W = { pine: 0, flame: 1, frond: 2, shrub: 3, bloom: 4, pine2: 5, bamboo: 6, banana: 7, mai: 8, taro: 9, trunk: 13 };

/** A bough seen from above: a stem with needles on side twigs. It grows from the foot of the tile upwards. */
function bough(p: Painter, s: number, col: RGB, alt: RGB, twig: RGB, full: number) {
  const R = p.r, c = p.c, n = p.n; p.twig([[s * 0.5, s * 0.995], [s * 0.5, s * 0.5], [s * 0.5, s * 0.06]], s * 0.02, s * 0.006, twig);
  const needles = (x: number, y: number, a: number, l: number) => {
    const k = Math.round(26 * full);
    for (let i = 0; i < k; i++) {
      const t = i / k, px = x + Math.cos(a) * l * t, py = y + Math.sin(a) * l * t, q = R() < 0.5 ? 1 : -1, b = a + q * (0.45 + R() * 0.6), L = s * (0.045 + R() * 0.03) * (1 - 0.35 * t), m = R() ** 1.4, v = (0.72 + R() * 0.5) * (0.85 + 0.3 * t);
      const f = (j: 0 | 1 | 2) => Math.min(255, Math.round((col[j] + (alt[j] - col[j]) * m) * v)); for (const g of [c, n]) { g.lineCap = 'round'; g.lineWidth = s * 0.0085; g.strokeStyle = g === c ? `rgb(${f(0)},${f(1)},${f(2)})` : `rgb(${Math.round(128 + q * 60 * Math.sin(a))},${Math.round(150 + R() * 40)},120)`; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * L, py + Math.sin(b) * L); g.stroke(); }
    }
  };
  for (let i = 0; i < 13; i++) for (const q of [-1, 1]) { const t = i / 13, y = s * (0.94 - 0.84 * t), l = s * 0.43 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) ** 0.8 * (0.85 + R() * 0.3), a = -Math.PI / 2 + q * (1.12 - 0.35 * t + (R() - 0.5) * 0.2); p.twig([[s * 0.5, y], [s * 0.5 + Math.cos(a) * l, y + Math.sin(a) * l]], s * 0.007, s * 0.003, twig); needles(s * 0.5, y, a, l); }
  needles(s * 0.5, s * 0.9, -Math.PI / 2, s * 0.8);
}
function* paintWild(c: G, n: G, s: number): Generator<void, void> {
  const tile = (t: number, f: (p: Painter) => void) => { for (const g of [c, n]) { g.save(); g.translate((t % TILES) * s, Math.floor(t / TILES) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); } f(new Painter(c, n, s, rng(40 + t))); c.restore(); n.restore(); };
  yield; tile(W.pine, p => bough(p, s, [44, 74, 40], [78, 110, 56], [92, 66, 44], 1)); tile(W.pine2, p => bough(p, s, [38, 66, 42], [70, 104, 62], [92, 66, 44], 1.15));
  yield; tile(W.frond, p => { // a palm leaf: long narrow leaflets on both sides of the rib
    const R = p.r; for (let i = 44; i >= 0; i--) for (const q of [-1, 1]) { const t = i / 45, y = s * (0.96 - 0.90 * t), l = s * 0.46 * Math.sin(Math.PI * Math.min(1, 0.13 + t * 0.84)) ** 0.7 * (0.9 + R() * 0.15); p.leaf(s * 0.5, y, -Math.PI / 2 + q * (1.02 - 0.45 * t + (R() - 0.5) * 0.12), l, s * 0.027, PROFILES.lance, R() < 0.08 ? [150, 132, 66] : [58 + R() * 24, 100 + R() * 24, 40], { veins: 0, bend: q * 0.35, shade: 0.8 + R() * 0.35 }); }
    p.twig([[s * 0.5, s], [s * 0.5, s * 0.5], [s * 0.5, s * 0.05]], s * 0.02, s * 0.006, [122, 132, 62]);
  });
  yield; tile(W.bamboo, p => p.spray({ prof: PROFILES.lance, col: [74, 112, 40], alt: [122, 146, 60], len: 0.19, wid: 0.15, twigs: 9, per: 8, spread: 1.25, twig: [110, 124, 60], veins: 0, droop: 0.55, reach: 0.9 }));
  yield; tile(W.banana, p => { // one paddle leaf, torn along its veins by the wind
    p.leaf(s * 0.5, s * 0.985, -Math.PI / 2, s * 0.95, s * 0.36, PROFILES.oval, [72, 122, 44], { veins: 22, rib: 0.024 }); const R = p.r;
    for (const g of [c, n]) { g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; } for (let i = 0; i < 17; i++) { const q = i & 1 ? 1 : -1, y = s * (0.86 - 0.72 * (i + R() * 0.8) / 17), deep = s * (0.07 + 0.2 * R()); for (const g of [c, n]) { g.lineWidth = s * (0.008 + 0.012 * (i % 3) / 2); g.beginPath(); g.moveTo(s * 0.5 + q * s * 0.46, y - s * 0.17); g.lineTo(s * 0.5 + q * deep, y); g.stroke(); } }
    for (const g of [c, n]) g.globalCompositeOperation = 'source-over';
  });
  const spray = (p: Painter, col: RGB, alt: RGB) => p.spray({ prof: PROFILES.oval, col, alt, len: 0.115, wid: 0.5, twigs: 8, per: 7, spread: 1.15, twig: [96, 80, 56], veins: 3, droop: 0.3, reach: 0.86 });
  yield; tile(W.shrub, p => spray(p, [70, 104, 40], [112, 142, 58]));
  yield; tile(W.bloom, p => { spray(p, [66, 100, 42], [104, 134, 58]); const R = p.r; for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.2, d = s * (0.25 + 0.55 * R()), x = s * 0.5 + Math.cos(a) * d * 0.72, y = s * 0.96 + Math.sin(a) * d, col: RGB = R() < 0.5 ? [232, 120, 158] : [244, 176, 196]; for (let k = 0; k < 5; k++) p.leaf(x, y, k * 1.257 + R(), s * 0.026, s * 0.02, PROFILES.oval, col, { veins: 0 }); } });
  const flowers = (p: Painter, n: number, size: number, cols: RGB[], high = 0.55) => { const R = p.r; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.3, d = s * (0.22 + high * R()), x = s * 0.5 + Math.cos(a) * d * 0.74, y = s * 0.96 + Math.sin(a) * d, col = cols[Math.floor(R() * cols.length)]; for (let k = 0; k < 5; k++) p.leaf(x, y, k * 1.257 + R(), s * size, s * size * 0.8, PROFILES.oval, col, { veins: 0 }); } };
  // phượng: feathery green under a roof of red; mai: five yellow petals on young leaves
  yield; tile(W.flame, p => { p.spray({ prof: PROFILES.oval, col: [62, 104, 40], alt: [104, 142, 54], len: 0.05, wid: 0.42, twigs: 13, per: 16, spread: 1.25, twig: [96, 84, 56], veins: 0, droop: 0.3, reach: 0.86 }); flowers(p, 74, 0.030, [[206, 44, 22], [226, 66, 28], [188, 32, 24]], 0.66); });
  yield; tile(W.mai, p => { spray(p, [88, 112, 42], [138, 146, 60]); flowers(p, 58, 0.030, [[240, 190, 34], [250, 208, 60], [232, 176, 24]], 0.62); });
  yield; tile(W.taro, p => { // the shield-shaped leaf of the taro
    const R = p.r, g2 = (g: G, f: string | CanvasGradient) => { g.fillStyle = f; g.beginPath(); g.moveTo(s * 0.5, s * 0.04); g.bezierCurveTo(s * 0.92, s * 0.30, s * 0.98, s * 0.72, s * 0.74, s * 0.94); g.bezierCurveTo(s * 0.62, s * 0.98, s * 0.53, s * 0.86, s * 0.5, s * 0.74); g.bezierCurveTo(s * 0.47, s * 0.86, s * 0.38, s * 0.98, s * 0.26, s * 0.94); g.bezierCurveTo(s * 0.02, s * 0.72, s * 0.08, s * 0.30, s * 0.5, s * 0.04); g.fill(); };
    const q = p.c.createRadialGradient(s * 0.5, s * 0.72, s * 0.05, s * 0.5, s * 0.6, s * 0.6); q.addColorStop(0, 'rgb(108,146,66)'); q.addColorStop(0.5, 'rgb(66,112,44)'); q.addColorStop(1, 'rgb(50,92,38)'); g2(p.c, q); g2(p.n, 'rgb(128,128,150)');
    p.c.strokeStyle = 'rgba(150,178,96,.8)'; p.c.lineCap = 'round'; for (let i = -5; i <= 5; i++) { const a = i / 5 * 2.3, l = s * (0.62 - 0.27 * Math.abs(i / 5)); p.c.lineWidth = s * (i ? 0.007 : 0.013); p.c.beginPath(); p.c.moveTo(s * 0.5, s * 0.72); p.c.quadraticCurveTo(s * 0.5 + Math.sin(a) * l * 0.5, s * 0.72 - Math.cos(a) * l * 0.6, s * 0.5 + Math.sin(a) * l * (0.92 + R() * 0.06), s * 0.72 - Math.cos(a) * l * 0.9); p.c.stroke(); }
  });
  yield; tile(W.trunk, p => { c.fillStyle = 'rgb(118,98,78)'; c.fillRect(0, 0, s, s); const R = p.r; for (let i = 0; i < 300; i++) { const v = 70 + R() * 80; c.fillStyle = `rgba(${v + 22},${v},${v - 18},.5)`; c.fillRect(R() * s, R() * s, s * 0.02, s * (0.03 + R() * 0.12)); } n.fillStyle = 'rgb(128,128,0)'; n.fillRect(0, 0, s, s); });
}
export const wildAtlasSteps = (size: number, aniso: number): Generator<void, Atlas> => atlasSteps(size, aniso, paintWild);

type V = { x: number; y: number; z: number };
const unit = (x: number, y: number, z: number): V => { const l = Math.hypot(x, y, z) || 1; return { x: x / l, y: y / l, z: z / l }; };

/** A pine: rings of boughs that get shorter towards the top. */
function conifer(h: number, seed: number, rich: boolean, tile: number, wide: number, airy: number): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed), rings = rich ? 15 : 8, trunk: [number, number, number] = [0.8, 0.72, 0.66];
  b.stick({ x: 0, y: -0.4, z: 0 }, { x: 0, y: h * 0.96, z: 0 }, h * 0.017 + 0.05, 0.02, trunk, rich ? 6 : 3);
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 0.4), y = h * (0.13 + 0.85 * t), l = wide * h * (1 - t) ** 0.85 * (0.9 + R() * 0.2) + 0.35, n = rich ? (t > 0.8 ? 4 : 6) : t > 0.75 ? 3 : 4, a0 = i * 2.4 + R();
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * 6.283 + (R() - 0.5) * 0.4, dy = -0.42 + 0.75 * t + (R() - 0.5) * 0.14, up = unit(Math.cos(a), dy, Math.sin(a)), s = l * (0.85 + R() * 0.3), v = 0.72 + 0.34 * t + R() * 0.14;
      b.card({ x: Math.cos(a) * s * 0.45, y: y + dy * s * 0.45, z: Math.sin(a) * s * 0.45 }, up, unit(-Math.sin(a), 0.12 * (R() - 0.5), Math.cos(a)), unit(Math.cos(a) * 0.75, 0.75, Math.sin(a) * 0.75), { tile: tile === W.pine && R() < 0.5 ? W.pine2 : tile, w: s * (rich ? 0.92 : 1.3) * airy, h: s * 1.06, anchor: 0.5, bend: 0.16, flutter: 0.25, thin: 0.35, ao: 0.42 + 0.5 * t, rank: k < n / 2 ? 0 : 0.5 * R(), flip: R() < 0.5, tint: [v, v, v] }, R());
    }
  }
  for (let k = 0; k < 2; k++) b.card({ x: 0, y: h * 0.93, z: 0 }, { x: 0, y: 1, z: 0 }, unit(Math.cos(k * 1.57), 0, Math.sin(k * 1.57)), { x: 0, y: 1, z: 0 }, { tile: tile === W.pine ? W.pine2 : tile, w: h * 0.09, h: h * 0.17, anchor: 0.4, bend: 0, flutter: 0.2, thin: 0.35, ao: 1, rank: 0 }, 0);
  return b.build();
}
/** One long leaf from `c` in direction `a`, in pieces that bend down one after the other. */
function frond(b: CardBuilder, R: () => number, c: V, a: number, lift: number, o: { tile: number; long: number; wide: number; parts: number; sag: number; ao: number; rank: number; thin: number }) {
  let p: V = { ...c }, e = lift; const side = unit(-Math.sin(a), 0, Math.cos(a)), v = 0.84 + R() * 0.26, l = o.long / o.parts;
  for (let k = 0; k < o.parts; k++) {
    const d = unit(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), m = { x: p.x + d.x * l / 2, y: p.y + d.y * l / 2, z: p.z + d.z * l / 2 };
    b.card(m, d, side, unit(-Math.cos(a) * Math.sin(e) * 0.6 + Math.cos(a) * 0.3, 0.9, -Math.sin(a) * Math.sin(e) * 0.6 + Math.sin(a) * 0.3), { tile: o.tile, w: o.wide, h: l * 1.05, vs: [k / o.parts, (k + 1) / o.parts], anchor: 0.5, bend: 0.05, flutter: 0.2 + 0.25 * k, thin: o.thin, ao: Math.min(1, o.ao + 0.13 * k), rank: o.rank, tint: [v, v, v] }, R());
    p = { x: p.x + d.x * l, y: p.y + d.y * l, z: p.z + d.z * l }; e -= o.sag * (0.85 + R() * 0.3);
  }
}
/** The coconut palm of the town: a leaning trunk under the same crown of real leaflets, for the plant material. */
function palm(h: number, seed: number, rich: boolean): THREE.BufferGeometry {
  const pl = new Plants(() => 0, 1, 360 + seed), k = new Kit(() => 0, rich ? 1 : 0.4, seed), n = rich ? 9 : 4, seg = rich ? 8 : 5, at = (t: number): [number, number, number] => [h * 0.17 * t ** 1.7, -0.3 + (h + 0.3) * t, h * 0.05 * Math.sin(t * 2.6)], top = at(1);
  palmCrown(pl, seed * 1.7 + 1, rich ? 0.8 : 0.5, rich ? 1 : 2); k.mat(L.plain, 0x8d7d68, { vary: 0 }).tube(Array.from({ length: n + 1 }, (_, i) => at(i / n)), t => 0.125 + 0.13 * (1 - t) ** 6 - 0.03 * t, seg);
  if (rich) { k.mat(L.plain, 0x7f9a3f, { vary: 0.1 }); for (let i = 0; i < 5; i++) { const a = i * 1.26, x = top[0] + Math.cos(a) * 0.24, y = top[1] - 0.26 - (i & 1) * 0.12, z = top[2] + Math.sin(a) * 0.24; k.lathe([[0.001, -0.15], [0.1, -0.08], [0.125, 0.02], [0.08, 0.12], [0.001, 0.15]], 6, x, y, z); } }
  const A = pl.build(), B = k.build(), g = new THREE.BufferGeometry(), a = A.attributes, b = B.attributes, na = a.position.count, nb = b.position.count, join = <T extends Float32Array | Int8Array | Uint8Array>(o: T, x: ArrayLike<number>, y: ArrayLike<number>): T => { o.set(x); o.set(y, x.length); return o; };
  const pos = join(new Float32Array((na + nb) * 3), a.position.array, b.position.array), col = join(new Uint8Array((na + nb) * 4), a.aCol.array, b.aCol.array), I = A.index!.array, J = B.index!.array, idx = new Uint16Array(I.length + J.length); for (let i = 0; i < na; i++) { pos[i * 3] += top[0]; pos[i * 3 + 1] += top[1]; pos[i * 3 + 2] += top[2]; }
  for (let i = 0; i < nb; i++) { const y = pos[(na + i) * 3 + 1], ring = 0.86 + 0.16 * Math.sin(y * 9), shade = y > h - 1 ? 0.8 : 1; for (let c = 0; c < 3; c++) col[(na + i) * 4 + c] *= ring * shade; }
  idx.set(I); for (let i = 0; i < J.length; i++) idx[I.length + i] = J[i] + na;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(join(new Int8Array((na + nb) * 4), a.normal.array, b.normal.array), 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aSway', new THREE.BufferAttribute(join(new Float32Array(na + nb), a.aSway.array, new Float32Array(nb)), 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); A.dispose(); B.dispose(); return g;
}
/** A tree with a few limbs that carry a dome of leaves: flat and wide like the phượng, or small and round like the mai. */
function dome(seed: number, rich: boolean, o: { h: number; r: number; high: number; limbs: number; fork: number; trunk: number; tile: number; bark: [number, number, number]; cards: number; size: number }): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed), f = o.h * o.fork, n = rich ? o.cards : Math.round(o.cards * 0.34), big = rich ? 1 : 1.62; b.stick({ x: 0, y: -0.4, z: 0 }, { x: 0.08 * o.h * 0.3, y: f, z: 0 }, o.trunk, o.trunk * 0.72, o.bark, rich ? 7 : 4);
  for (let i = 0; i < o.limbs; i++) { const a = i * 6.283 / o.limbs + R() * 0.5, q = 0.62 + R() * 0.25, m = { x: Math.cos(a) * o.r * q * 0.45, y: f + (o.h - f) * 0.62, z: Math.sin(a) * o.r * q * 0.45 }; b.stick({ x: 0.02 * o.h, y: f - 0.1, z: 0 }, m, o.trunk * 0.55, o.trunk * 0.34, o.bark, rich ? 5 : 3); if (rich) b.stick(m, { x: Math.cos(a) * o.r * q, y: o.h - o.high * 0.55, z: Math.sin(a) * o.r * q }, o.trunk * 0.34, o.trunk * 0.12, o.bark, 4); }
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + R() * 0.3, t = Math.sqrt((i + 0.4) / n), x = Math.cos(a) * t, z = Math.sin(a) * t, y = o.h - o.high * (0.15 + 0.85 * t * t) - R() * 0.35, w = o.size * big * (0.85 + R() * 0.35), v = 0.78 + R() * 0.3, out = 0.35 + 1.1 * t, N = unit(x * 0.8, 0.85, z * 0.8);
    b.card({ x: x * o.r * 0.86, y, z: z * o.r * 0.86 }, unit(x * out + (R() - 0.5) * 0.7, 0.42 - 0.35 * t, z * out + (R() - 0.5) * 0.7), unit(-Math.sin(a), 0.25 * (R() - 0.5), Math.cos(a)), N, { tile: o.tile, w, h: w, anchor: 0.4, bend: 0.18, flutter: 0.4, thin: 0.6, ao: 0.62 + 0.36 * t, rank: i % 3 ? 0 : 0.6 * R(), flip: R() < 0.5, tint: [v, v, v] }, R());
    if (rich ? i % 2 === 0 : i % 3 === 0) b.card({ x: x * o.r * 0.7, y: y - 0.25, z: z * o.r * 0.7 }, unit(x * 0.6, 1, z * 0.6), unit(-Math.sin(a), 0, Math.cos(a)), N, { tile: o.tile, w: w * 0.9, h: w * 0.8, anchor: 0.3, bend: 0.1, flutter: 0.4, thin: 0.6, ao: 0.55 + 0.35 * t, rank: 0.2, flip: R() < 0.5, tint: [v * 0.9, v * 0.9, v * 0.9] }, R());
  }
  return b.build();
}
/** What grows in the shade: a crown of fern leaves with taro beside it. */
function fern(seed: number, rich: boolean): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed), n = rich ? 10 : 5; for (let i = 0; i < n; i++) frond(b, R, { x: 0, y: -0.05, z: 0 }, i * 2.4 + R() * 0.4, 1.15 - 0.55 * (i / n), { tile: W.frond, long: 0.95 + R() * 0.4, wide: rich ? 0.42 : 0.6, parts: rich ? 3 : 1, sag: 0.55, ao: 0.55, rank: i < n * 0.6 ? 0 : 0.5 * R(), thin: 0.6 });
  for (let i = 0; i < (rich ? 7 : 3); i++) { const a = i * 2.4 + 1, d = 0.75 + 0.35 * R(), h = 0.38 + 0.45 * R(), x = 0.8 + Math.cos(a) * d * 0.45, z = 0.35 + Math.sin(a) * d * 0.45, s = 0.36 + 0.2 * R(), v = 0.82 + R() * 0.3; if (rich) b.stick({ x: 0.8, y: -0.1, z: 0.35 }, { x, y: h, z }, 0.012, 0.008, [0.6, 0.85, 0.45], 3); b.card({ x, y: h, z }, unit(Math.cos(a), -0.35, Math.sin(a)), unit(-Math.sin(a), 0, Math.cos(a)), unit(Math.cos(a) * 0.35, 0.9, Math.sin(a) * 0.35), { tile: W.taro, w: s, h: s * 1.25, anchor: 0.3, bend: 0.12, flutter: 0.3, thin: 0.75, ao: 0.8, rank: i < 3 ? 0 : 0.6 * R(), flip: false, tint: [v, v, v] }, R()); }
  return b.build();
}
/** A clump of bamboo: many green stems from one foot that lean out and hang over at the top. */
function bamboo(seed: number, rich: boolean): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed), n = rich ? 13 : 6, S = rich ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * 0.5, r = 0.65 * Math.sqrt((i + 0.3) / n), h = 7 + R() * 3.4, out = 0.8 + 2.3 * r + R() * 0.8, ca = Math.cos(a), sa = Math.sin(a), at = (t: number): V => ({ x: ca * (r + out * t * t * (0.55 + 0.75 * t)), y: h * (t - 0.17 * t ** 4) - 0.2, z: sa * (r + out * t * t * (0.55 + 0.75 * t)) }), g = 0.85 + R() * 0.3, col: [number, number, number] = [0.62 * g, 1.02 * g, 0.42 * g];
    for (let k = 0; k < S; k++) b.stick(at(k / S), at((k + 1) / S), 0.055 * (1 - 0.75 * k / S), 0.055 * (1 - 0.75 * (k + 1) / S), col, rich ? 5 : 3);
    const m = rich ? 7 : 4; for (let k = 0; k < m; k++) { const t = 0.32 + 0.68 * (k + R() * 0.6) / (m - 0.4), p = at(Math.min(1, t)), q = a + (R() - 0.5) * 3.4, w = (rich ? 1.7 : 2.7) * (1.1 - 0.35 * t), v = 0.75 + 0.35 * t; b.card(p, unit(Math.cos(q), 0.25 - 0.5 * R(), Math.sin(q)), unit(-Math.sin(q), 0.3 * (R() - 0.5), Math.cos(q)), unit(Math.cos(q) * 0.6 + ca * 0.3, 0.7, Math.sin(q) * 0.6 + sa * 0.3), { tile: W.bamboo, w, h: w, anchor: 0.12, bend: 0.14, flutter: 0.5, thin: 0.6, ao: 0.5 + 0.45 * t, rank: k < m * 0.6 ? 0 : 0.6 * R(), flip: R() < 0.5, tint: [v, v, v] }, R()); }
  }
  return b.build();
}
/** Banana plants stand together: soft stems and torn paddle leaves. */
function banana(seed: number, rich: boolean): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed);
  for (const [x, z, h] of [[0, 0, 2.6], [1.1, 0.5, 1.9], [-0.5, 1.0, 1.4], [0.3, -1.0, 2.1]]) {
    b.stick({ x, y: -0.2, z }, { x: x * 1.12, y: h, z: z * 1.12 }, 0.15, 0.09, [0.78, 0.98, 0.52], rich ? 7 : 3); const N = rich ? 9 : 6, a0 = R() * 6.28;
    for (let i = 0; i < N; i++) frond(b, R, { x: x * 1.12, y: h - 0.05, z: z * 1.12 }, a0 + i * 2.4, 1.35 - 1.05 * (i / N) + (R() - 0.5) * 0.2, { tile: W.banana, long: h * (0.85 + R() * 0.25), wide: h * 0.34, parts: rich ? 4 : 2, sag: rich ? 0.42 : 0.75, ao: 0.62, rank: i < N * 0.7 ? 0 : 0.3 * R(), thin: 0.7 });
  }
  return b.build();
}
function shrub(seed: number, rich: boolean, bloom: boolean): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed), n = rich ? 16 : 6;
  for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.62 * Math.sqrt(i / n), t = 0.35 + 0.75 * r + R() * 0.2, up = unit(Math.cos(a) * t, 1, Math.sin(a) * t), v = 0.8 + R() * 0.3; b.card({ x: Math.cos(a) * r * 0.55, y: -0.12, z: Math.sin(a) * r * 0.55 }, up, unit(-Math.sin(a), 0, Math.cos(a)), unit(Math.cos(a) * 0.7, 0.9, Math.sin(a) * 0.7), { tile: bloom && R() < 0.5 ? W.bloom : W.shrub, w: (rich ? 1.15 : 1.6) * (0.9 + R() * 0.3), h: 1.35 - r * 0.45 + R() * 0.2, anchor: 0, bend: 0.14, flutter: 0.4, thin: 0.6, ao: 0.62 + 0.3 * r, rank: i < n / 2 ? 0 : 0.6 * R(), flip: R() < 0.5, tint: [v, v, v] }, R()); }
  return b.build();
}
export interface Wild { mid: THREE.BufferGeometry; far: THREE.BufferGeometry }
export const growWild = (): Record<'pine' | 'flame' | 'mai' | 'palm' | 'bamboo' | 'banana' | 'shrub' | 'bloom' | 'fern', Wild> => {
  const two = (f: (rich: boolean) => THREE.BufferGeometry): Wild => ({ mid: f(true), far: f(false) });
  return { pine: two(r => conifer(12, 3, r, W.pine, 0.24, 1)), flame: two(r => dome(21, r, { h: 7.2, r: 4.9, high: 1.7, limbs: 5, fork: 0.34, trunk: 0.26, tile: W.flame, bark: [0.92, 0.86, 0.78], cards: 58, size: 2.0 })), mai: two(r => dome(33, r, { h: 3.5, r: 1.7, high: 1.5, limbs: 4, fork: 0.2, trunk: 0.09, tile: W.mai, bark: [0.72, 0.62, 0.52], cards: 32, size: 0.98 })), fern: two(r => fern(5, r)), palm: two(r => palm(8, 4, r)), bamboo: two(r => bamboo(7, r)), banana: two(r => banana(9, r)), shrub: two(r => shrub(2, r, false)), bloom: two(r => shrub(6, r, true)) };
};
