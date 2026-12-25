/**
 * Procedural trees. A skeleton grows toward scattered light points (space colonisation), branch
 * thickness follows the pipe model, and leaf sprays are hung on the young wood. Everything is
 * deterministic per seed.
 */
import * as THREE from 'three';
import { rng, vnoise } from '../core/noise.ts';
import type { TreeKind } from '../core/layout.ts';
import { T } from './atlas.ts';
import { CardBuilder } from './foliage.ts';

interface Spec {
  /** Trunk height before the crown takes over, and how far a central leader runs on (fractions of height). */
  fork: number; leader: number; lean: number; gnarl: number;
  /** Is this point (fractions of height) inside the crown? */
  crown: (r: number, y: number, a: number) => boolean;
  /** Crown bounds for sampling: radius, bottom, top. */
  box: [number, number, number];
  points: number; up: number; clump: number;
  cards: number; size: number; aspect: number; tiles: number[]; droop: number; flutter: number;
  tint: [number, number, number];
}
const sq = (v: number) => v * v;
const SPECS: Record<TreeKind, Spec> = {
  oak: {
    fork: 0.20, leader: 0.36, lean: 0.05, gnarl: 0.55, box: [0.50, 0.24, 1.0], points: 1100, up: 0.05, clump: 0.57,
    crown: (r, y, a) => sq(r / (0.46 + 0.04 * Math.sin(a * 3 + 1))) + sq((y - 0.60) / (y > 0.60 ? 0.40 : 0.36)) < 1 && y > 0.235 + 0.10 * (0.45 - r),
    cards: 3300, size: 0.84, aspect: 1.0, tiles: [T.oakA, T.oakB], droop: 0.12, flutter: 0.45, tint: [1, 1, 1],
  },
  apple: {
    fork: 0.26, leader: 0.30, lean: 0.09, gnarl: 0.75, box: [0.52, 0.38, 1.0], points: 620, up: 0.0, clump: 0.55,
    crown: (r, y, a) => sq(r / (0.49 + 0.03 * Math.sin(a * 2 + 2))) + sq((y - 0.66) / (y > 0.66 ? 0.34 : 0.27)) < 1 && y > 0.41,
    cards: 1500, size: 0.50, aspect: 1.0, tiles: [T.apple], droop: 0.25, flutter: 0.45, tint: [1.02, 1.0, 1.0],
  },
  birch: {
    fork: 0.24, leader: 0.93, lean: 0.03, gnarl: 0.18, box: [0.25, 0.24, 1.0], points: 760, up: 0.16, clump: 0.72,
    crown: (r, y) => y > 0.25 && r < 0.225 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow((y - 0.22) / 0.79, 0.72))), 0.8),
    cards: 1050, size: 0.68, aspect: 1.1, tiles: [T.birch], droop: 0.75, flutter: 1.0, tint: [1.03, 1.02, 0.95],
  },
  willow: {
    fork: 0.20, leader: 0.45, lean: 0.06, gnarl: 0.45, box: [0.46, 0.46, 0.98], points: 700, up: 0.10, clump: 0.35,
    crown: (r, y) => y > 0.47 && sq(r / 0.44) + sq((y - 0.56) / 0.42) < 1,
    cards: 900, size: 0.75, aspect: 1.25, tiles: [T.willow], droop: 1.0, flutter: 0.7, tint: [1, 1, 1],
  },
  lime: {
    fork: 0.17, leader: 0.86, lean: 0.02, gnarl: 0.20, box: [0.32, 0.18, 1.0], points: 1050, up: 0.12, clump: 0.5,
    crown: (r, y) => y > 0.185 && r < 0.30 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow((y - 0.10) / 0.905, 0.80))), 0.62),
    cards: 2700, size: 0.78, aspect: 1.0, tiles: [T.lime], droop: 0.35, flutter: 0.6, tint: [1, 1, 1],
  },
};

interface Node { x: number; y: number; z: number; p: number; r: number; kids: number[]; tips: number }

export interface TreeModel { bark: THREE.BufferGeometry; leaves: THREE.BufferGeometry; far: THREE.BufferGeometry; mid: THREE.BufferGeometry; height: number; kind: TreeKind }

function skeleton(s: Spec, H: number, trunkR: number, R: () => number): Node[] {
  const nodes: Node[] = [], step = H * 0.026;
  const add = (x: number, y: number, z: number, p: number) => { nodes.push({ x, y, z, p, r: 0, kids: [], tips: 0 }); if (p >= 0) nodes[p].kids.push(nodes.length - 1); return nodes.length - 1; };
  // trunk and leader, wandering a little
  let x = 0, z = 0, y = -0.35, last = add(x, y, z, -1);
  const la = R() * 6.28, top = Math.max(s.fork, s.leader) * H, ph = R() * 50;
  while (y < top) {
    y += step * 0.95;
    const t = y / H;
    x = Math.cos(la) * s.lean * y + (vnoise(t * 5 + ph, 1) - 0.5) * s.gnarl * H * 0.13 * Math.min(1, Math.max(0, t * 4));
    z = Math.sin(la) * s.lean * y + (vnoise(t * 5 + ph, 9) - 0.5) * s.gnarl * H * 0.13 * Math.min(1, Math.max(0, t * 4));
    last = add(x, y, z, last);
  }
  // light points, clumped so the crown has lobes and gaps
  const pts: number[] = [], [br, b0, b1] = s.box;
  for (let tries = 0; pts.length < s.points * 3 && tries < s.points * 60; tries++) {
    const px = (R() * 2 - 1) * br, pz = (R() * 2 - 1) * br, py = b0 + (b1 - b0) * R(), r = Math.hypot(px, pz);
    if (!s.crown(r, py, Math.atan2(pz, px))) continue;
    const n = vnoise(px * 6.5 + ph, py * 7.5 + pz * 5) * 0.55 + vnoise(pz * 6.5 - ph, py * 7 + 30 + px * 4) * 0.45;
    if (n < s.clump * 0.78 && R() < 0.98) continue;
    pts.push(px * H + Math.cos(la) * s.lean * py * H, py * H, pz * H + Math.sin(la) * s.lean * py * H);
  }
  const N = pts.length / 3, near = new Int32Array(N).fill(-1), nd = new Float32Array(N).fill(1e9), kill = sq(H * 0.042), reach = sq(H * 0.34);
  const start = nodes.findIndex(n => n.y >= s.fork * H);
  let from = Math.max(0, start), alive = N;
  for (let it = 0; it < 90 && alive > 0; it++) {
    const to = nodes.length;
    const dirs = new Map<number, [number, number, number]>();
    for (let i = 0; i < N; i++) {
      if (nd[i] < 0) continue;
      const ax = pts[i * 3], ay = pts[i * 3 + 1], az = pts[i * 3 + 2];
      for (let k = from; k < to; k++) { const n = nodes[k], d = sq(n.x - ax) + sq(n.y - ay) + sq(n.z - az); if (d < nd[i]) { nd[i] = d; near[i] = k; } }
      if (nd[i] < kill) { nd[i] = -1; alive--; continue; }
      if (nd[i] > reach) continue;
      const n = nodes[near[i]], l = Math.sqrt(nd[i]) || 1;
      let v = dirs.get(near[i]); if (!v) dirs.set(near[i], v = [0, 0, 0]);
      v[0] += (ax - n.x) / l; v[1] += (ay - n.y) / l; v[2] += (az - n.z) / l;
    }
    from = to;
    if (!dirs.size) break;
    for (const [k, v] of dirs) {
      const n = nodes[k];
      if (n.kids.length > 3) continue;
      const l = Math.hypot(v[0], v[1], v[2]) || 1, g = n.p >= 0 ? nodes[n.p] : n, gl = Math.hypot(n.x - g.x, n.y - g.y, n.z - g.z) || 1;
      const mom = n.kids.length ? 0.15 : 0.55, j = 0.30 + s.gnarl * 0.35;
      let dx = v[0] / l + (n.x - g.x) / gl * mom + (R() - 0.5) * j, dy = v[1] / l + (n.y - g.y) / gl * mom + s.up + (R() - 0.5) * j, dz = v[2] / l + (n.z - g.z) / gl * mom + (R() - 0.5) * j;
      const m = Math.hypot(dx, dy, dz) || 1; dx /= m; dy /= m; dz /= m;
      add(n.x + dx * step, n.y + dy * step, n.z + dz * step, k);
    }
    if (nodes.length === to || nodes.length > 5200) break;
  }
  // thickness from the tips down, then stretched so the foot matches the wanted trunk
  const e = 2.25;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    if (!n.kids.length) { n.r = 1; n.tips = 0; } else { let a = 0, t = 1e9; for (const k of n.kids) { a += nodes[k].r ** e; t = Math.min(t, nodes[k].tips); } n.r = a ** (1 / e) * 1.004; n.tips = t + 1; }
  }
  const tip = 0.011 * Math.sqrt(H / 8), pw = Math.log(trunkR / tip) / Math.log(nodes[0].r);
  for (const n of nodes) n.r = tip * n.r ** pw;
  // relax kinks
  for (let k = 0; k < 2; k++) for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i]; if (!n.kids.length) continue;
    const a = nodes[n.p]; let b = nodes[n.kids[0]]; for (const c of n.kids) if (nodes[c].r > b.r) b = nodes[c];
    n.x = n.x * 0.5 + (a.x + b.x) * 0.25; n.y = n.y * 0.5 + (a.y + b.y) * 0.25; n.z = n.z * 0.5 + (a.z + b.z) * 0.25;
  }
  return nodes;
}

function barkMesh(nodes: Node[], trunkR: number, minR: number, uvM: number, R: () => number): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const stack: [number, number][] = [[0, -1]]; // [first node, parent node]
  const tubes: { r: number; idx: number[] }[] = [];
  while (stack.length) {
    const [first, parent] = stack.pop()!;
    const chain: number[] = parent >= 0 ? [parent] : [];
    for (let i = first; i >= 0;) {
      chain.push(i);
      const kids = nodes[i].kids; let main = -1;
      for (const k of kids) if (main < 0 || nodes[k].r > nodes[main].r) main = k;
      for (const k of kids) if (k !== main && nodes[k].r >= minR) stack.push([k, i]);
      i = main >= 0 && nodes[main].r >= minR * 0.55 ? main : -1;
    }
    if (chain.length < 2 || (parent >= 0 && chain.length < 5 && nodes[parent].r > nodes[chain[1]].r * 2.5)) continue; // no stubs on thick wood
    const r0 = nodes[chain[1]].r, S = r0 > trunkR * 0.55 ? 16 : r0 > trunkR * 0.25 ? 10 : r0 > trunkR * 0.1 ? 6 : r0 > 0.02 ? 4 : 3;
    const rep = Math.max(1, Math.round(2 * Math.PI * r0 / uvM)), base = pos.length / 3, idx: number[] = [];
    tubes.push({ r: r0, idx });
    let len = R() * 5, ux = 1, uy = 0, uz = 0, prev = 1e9;
    chain.forEach((ni, c) => {
      const n = nodes[ni], a = nodes[chain[Math.max(0, c - 1)]], b = nodes[chain[Math.min(chain.length - 1, c + 1)]];
      let tx = b.x - a.x, ty = b.y - a.y, tz = b.z - a.z; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      const d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz;
      const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux;
      if (c) len += Math.hypot(n.x - a.x, n.y - a.y, n.z - a.z);
      // side shoots start inside their parent, slightly swollen at the collar
      let r = parent >= 0 && c === 0 ? Math.min(r0 * 1.05, nodes[parent].r * 0.6) : parent >= 0 && c === 1 ? r0 * 1.12 : n.r;
      if (prev < 1e8) r = Math.max(r, prev * 0.84); // where a limb splits, thin out over some length instead of at once
      prev = r;
      if (c === chain.length - 1) r *= 0.3;
      for (let i = 0; i <= S; i++) {
        const t = i / S * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t);
        let k = 1;
        if (S >= 10) {
          k += 0.13 * (vnoise(cs * 1.7 + 9 + ni * 0.05, sn * 1.7 + n.y * 1.3) - 0.5) * 2;
          if (parent < 0) { // buttress roots
            const f = Math.exp(-Math.max(0, n.y) / (trunkR * 1.25));
            k += f * (0.42 + 0.50 * Math.max(0, Math.sin(t * 5 + 1.3 * Math.sin(t * 2 + 2))) ** 1.5);
          }
        }
        const nx = ux * cs + wx * sn, ny = uy * cs + wy * sn, nz = uz * cs + wz * sn;
        pos.push(n.x + nx * r * k, n.y + ny * r * k, n.z + nz * r * k); nor.push(nx, ny, nz);
        uv.push(i / S * rep, len / uvM);
        if (c && i < S) { const p = base + c * (S + 1) + i, q = p - S - 1; idx.push(q, q + 1, p, q + 1, p + 1, p); }
      }
    });
  }
  // thickest first, so the start of the index alone is a coarser tree
  tubes.sort((a, b) => b.r - a.r);
  const idx = tubes.flatMap(t => t.idx), g = new THREE.BufferGeometry(), nv = pos.length / 3;
  let coarse = 0; for (const t of tubes) { if (t.r < trunkR * 0.13) break; coarse += t.idx.length; }
  g.userData.coarse = coarse;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(nv > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1));
  return g;
}

type P3 = { x: number; y: number; z: number };
interface Leaf { c: P3; up: P3; s: number; tile: number; rank: number; ph: number }

export function growTree(kind: TreeKind, H: number, trunkR: number, seed: number): TreeModel {
  const s = SPECS[kind], R = rng(seed * 131 + 7), nodes = skeleton(s, H, trunkR, R);
  const bark = barkMesh(nodes, trunkR, kind === 'birch' ? 0.0125 : 0.0145, kind === 'birch' ? 0.75 : kind === 'oak' ? 0.8 : 0.7, R);

  // hang sprays on young wood
  const young: number[] = [];
  nodes.forEach((n, i) => { if (n.p >= 0 && n.tips <= 3 && n.y > s.box[1] * H * 0.9 && (n.y > (s.box[1] + 0.2) * H || Math.hypot(n.x, n.z) > H * 0.1)) young.push(i); });
  const leaves: Leaf[] = [], scale = Math.sqrt(H / 10), want = kind === 'willow' ? s.cards * 0.5 : s.cards;
  for (let i = 0; i < want; i++) {
    const n = nodes[young[Math.floor((i + R()) / want * young.length) % young.length]], p = nodes[n.p];
    const f = R(), l = Math.hypot(n.x - p.x, n.y - p.y, n.z - p.z) || 1;
    let ux = (n.x - p.x) / l + (R() - 0.5) * 1.7, uy = (n.y - p.y) / l + (R() - 0.5) * 1.4 + 0.12 - s.droop, uz = (n.z - p.z) / l + (R() - 0.5) * 1.7;
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const fly = R() < 0.12 ? 1.05 + R() * 0.07 : 1; // strays break up the outline
    leaves.push({ c: { x: (p.x + (n.x - p.x) * f) * fly, y: p.y + (n.y - p.y) * f, z: (p.z + (n.z - p.z) * f) * fly }, up: { x: ux, y: uy, z: uz }, s: s.size * scale * (0.78 + R() * 0.45), tile: s.tiles[Math.floor(R() * s.tiles.length)], rank: 0, ph: R() });
  }
  // shading normals point out of the local leaf mass; how lopsided the surroundings are gives occlusion
  const cell = H * 0.13, grid = new Map<number, number[]>(), key = (a: number, b: number, c: number) => (a + 64) * 16384 + (b + 64) * 128 + (c + 64);
  const mid = (l: Leaf) => ({ x: l.c.x + l.up.x * l.s * 0.5, y: l.c.y + l.up.y * l.s * 0.5, z: l.c.z + l.up.z * l.s * 0.5 });
  const mids = leaves.map(mid);
  mids.forEach((m, i) => { const k = key(Math.floor(m.x / cell), Math.floor(m.y / cell), Math.floor(m.z / cell)); const a = grid.get(k); if (a) a.push(i); else grid.set(k, [i]); });
  const cy = (s.box[1] + s.box[2]) * 0.5 * H;
  const shade = (m: P3): { n: P3; ao: number } => {
    let ax = 0, ay = 0, az = 0, k = 0; const a = Math.floor(m.x / cell), b = Math.floor(m.y / cell), c = Math.floor(m.z / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let q = -1; q <= 1; q++) {
      const l = grid.get(key(a + i, b + j, c + q)); if (!l) continue;
      for (let e = 0; e < l.length; e += 2) { const o = mids[l[e]], d = sq(o.x - m.x) + sq(o.y - m.y) + sq(o.z - m.z); if (d < cell * cell) { ax += o.x; ay += o.y; az += o.z; k++; } }
    }
    const gx = k ? (m.x - ax / k) / cell : 0, gy = k ? (m.y - ay / k) / cell : 0, gz = k ? (m.z - az / k) / cell : 0;
    const rx = m.x, ry = (m.y - cy) * 1.1, rz = m.z, rl = Math.hypot(rx, ry, rz) || 1;
    let nx = gx * 2.4 + rx / rl * 0.75, ny = gy * 2.4 + ry / rl * 0.75 + 0.12, nz = gz * 2.4 + rz / rl * 0.75; const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    return { n: { x: nx, y: ny, z: nz }, ao: Math.min(1, 0.40 + Math.min(1, Math.hypot(gx, gy, gz) * 2.3) * 0.5 + 0.22 * Math.max(0, (m.y - s.box[1] * H) / (H * (1 - s.box[1])))) };
  };
  for (let i = leaves.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [leaves[i], leaves[j]] = [leaves[j], leaves[i]]; }
  leaves.forEach((l, i) => { l.rank = i / leaves.length; });

  const full = new CardBuilder(), farB = new CardBuilder(), midB = new CardBuilder();
  const emit = (b: CardBuilder, l: Leaf, k: number, rank: number, tile = l.tile) => {
    const m = mid(l), sh = shade(m);
    let sx = l.up.y * sh.n.z - l.up.z * sh.n.y, sy = l.up.z * sh.n.x - l.up.x * sh.n.z, sz = l.up.x * sh.n.y - l.up.y * sh.n.x;
    // roll each card at random round its stem so the crown is not a shell of parallel plates
    const roll = (l.ph - 0.5) * 2.6, q = Math.hypot(sx, sy, sz) || 1; sx /= q; sy /= q; sz /= q;
    const ox = sy * l.up.z - sz * l.up.y, oy = sz * l.up.x - sx * l.up.z, oz = sx * l.up.y - sy * l.up.x, cr = Math.cos(roll), sr = Math.sin(roll);
    const side = { x: sx * cr + ox * sr, y: sy * cr + oy * sr, z: sz * cr + oz * sr };
    const hue = vnoise(l.c.x * 0.8 + seed, l.c.y * 0.8 + l.c.z * 0.7), v = 0.86 + 0.26 * hue + (l.ph * 7 % 1 - 0.5) * 0.16;
    const w = l.s * k;
    b.card(l.c, l.up, side, sh.n, { tile, w, h: w * s.aspect, anchor: tile === T.tree ? 0.3 : 0.04, bend: 0.13, flutter: s.flutter, thin: 1, ao: sh.ao, rank, flip: l.ph > 0.5, tint: [v * s.tint[0] * (0.95 + hue * 0.14), v * s.tint[1], v * s.tint[2] * (1.04 - hue * 0.2)] }, l.ph);
  };
  const FAR = kind === 'birch' ? 100 : 130, MID = kind === 'apple' ? 260 : 420;
  leaves.forEach((l, i) => {
    emit(full, l, 1, l.rank);
    if (i < MID) emit(midB, l, Math.sqrt(leaves.length / MID) * 0.80, i / MID, T.tree);
    if (i < FAR) emit(farB, l, Math.sqrt(leaves.length / FAR) * 0.70, i / FAR, T.tree);
  });

  if (kind === 'willow') curtains(full, midB, farB, nodes, H, R, shade);
  if (kind === 'apple') {
    const spots = leaves.filter(l => l.c.y < H * 0.86);
    for (let i = 0; i < 46; i++) {
      const l = spots[Math.floor(R() * spots.length)], sh = shade(mid(l)), r = 0.033 + R() * 0.010;
      const red = R(), tint: [number, number, number] = [0.72 + red * 0.36, 1.15 - red * 0.45, 0.9];
      full.ball({ x: l.c.x + sh.n.x * 0.16, y: l.c.y - 0.05 - R() * 0.12, z: l.c.z + sh.n.z * 0.16 }, r, T.fruit, i / 46 * 0.9, R(), tint, 0.5 + sh.ao * 0.5);
    }
  }
  // far trees carry their own simple trunk and main limbs
  const wood: [number, number, number] = kind === 'birch' ? [2, 2, 2] : [1, 1, 1];
  for (const b of [farB, midB]) {
    let i = 0, hop = b === farB ? 6 : 4;
    const walk = (a: number, depth: number) => {
      let c = a;
      for (let k = 0; k < hop && nodes[c].kids.length; k++) c = nodes[c].kids.reduce((m, q) => nodes[q].r > nodes[m].r ? q : m);
      if (c === a || nodes[c].r < trunkR * 0.16) return;
      b.stick(nodes[a], nodes[c], nodes[a].r * (nodes[a].y < 0.3 ? 1.3 : 1), nodes[c].r, wood, depth ? 4 : 5); i++;
      walk(c, depth);
      if (b === midB && i < 26) for (const k of nodes[c].kids) if (nodes[k].r > trunkR * 0.24 && nodes[k].r < nodes[c].r * 0.8) walk(k, depth + 1);
    };
    walk(0, 0);
  }
  return { bark, leaves: full.build(), far: farB.build(), mid: midB.build(), height: H, kind };
}

/** Willow: long hanging strands, each a stack of joined cards that swing more toward the end. */
function curtains(full: CardBuilder, midB: CardBuilder, farB: CardBuilder, nodes: Node[], H: number, R: () => number, shade: (p: P3) => { n: P3; ao: number }) {
  const from = nodes.filter(n => n.p >= 0 && n.tips <= 5 && Math.hypot(n.x, n.z) > H * 0.10);
  const N = 430;
  for (let i = 0; i < N; i++) {
    const n = from[Math.floor(R() * from.length)], rad = Math.hypot(n.x, n.z), out = rad / (H * 0.44);
    const end = H * (0.09 + 0.30 * R() ** 1.4 + 0.22 * Math.max(0, 1 - out)), L = n.y - end;
    if (L < 0.5) continue;
    const w = 0.62 + R() * 0.3, segH = 1.15, k = Math.max(1, Math.round(L / segH)), h = L / k, yaw = Math.atan2(n.z, n.x) + Math.PI / 2 + (R() - 0.5) * 1.6;
    const side = { x: Math.cos(yaw), y: 0, z: Math.sin(yaw) }, ph = R(), v = 0.82 + R() * 0.34, flip = R() < 0.5;
    const push = 0.10 + R() * 0.22, ox = n.x / (rad || 1), oz = n.z / (rad || 1), rank = i / N;
    let x = n.x, y = n.y, z = n.z;
    for (let j = 0; j < k; j++) {
      const t = j / k, bow = push * Math.max(0, 1 - t * 2.2) * h, nx = x + ox * bow, nz = z + oz * bow, ny = y - Math.sqrt(Math.max(0.01, h * h - bow * bow));
      const up = { x: (x - nx) / h, y: (y - ny) / h, z: (z - nz) / h }, sh = shade({ x, y: Math.max(y, H * 0.5), z });
      const nn = { x: ox * 0.9 + sh.n.x * 0.3, y: 0.18 + 0.35 * (1 - t), z: oz * 0.9 + sh.n.z * 0.3 }, nl = Math.hypot(nn.x, nn.y, nn.z); nn.x /= nl; nn.y /= nl; nn.z /= nl;
      const o = { tile: T.willow, w: w * (1 - 0.18 * t), h: h * 1.01, anchor: 0, bend: 0.10, flutter: 0.35 + 0.8 * t, thin: 1, ao: Math.min(1, 0.45 + 0.55 * out), rank, flip, tint: [v, v, v] as [number, number, number] };
      const c = { x: nx, y: ny, z: nz };
      full.card(c, up, side, nn, o, ph);
      if (i % 4 === 0) midB.card(c, up, side, nn, { ...o, w: o.w * 1.9 }, ph);
      if (i % 11 === 0) farB.card(c, up, side, nn, { ...o, w: o.w * 3.0 }, ph);
      x = nx; y = ny; z = nz;
    }
  }
}
