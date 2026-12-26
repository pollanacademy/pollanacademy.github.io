import * as THREE from 'three';
import { AREAS, COTTAGE, TREES, YARD, type TreeKind } from '../core/layout.ts';
import { ISLAND } from '../core/config.ts';
import { cleared, TOWN_TREES } from '../core/town.ts';
import { lens } from '../core/device.ts';
import { heightAt } from '../core/ground.ts';
import { fbm, rng, vnoise } from '../core/noise.ts';
import type { Ctx, Quality } from '../core/types.ts';
import { barkMaterial, makeBarkTextures, type BarkKind } from './bark.ts';
import type { Atlas } from './atlas.ts';
import { drawCount, SWAY_GLSL } from './foliage.ts';
import { PASSES, type Pass } from './sun.ts';
import { growTree, type TreeModel } from './treegen.ts';
import { SHADE } from '../town/shade.ts';

/** Grown models: kind, height they were grown at, trunk radius, seed. TREES entries pick one and scale it. */
const MODELS: [TreeKind, number, number, number][] = [
  ['oak', 10, 0.42, 11], ['oak', 14, 0.75, 13],
  ['apple', 4.6, 0.178, 1], ['apple', 4.6, 0.178, 5], ['apple', 4.6, 0.178, 8],
  ['birch', 9, 0.17, 21], ['birch', 8.4, 0.155, 23],
  ['willow', 9.5, 0.5, 31],
  ['lime', 11, 0.345, 41], ['lime', 11.4, 0.355, 44],
];
export const BARK: Record<TreeKind, BarkKind> = { oak: 'oak', willow: 'oak', lime: 'smooth', apple: 'smooth', birch: 'birch' };

const PROPERTY = [...AREAS.map(a => a.rect), YARD, { x0: COTTAGE.x - COTTAGE.w / 2 - 1, x1: COTTAGE.x + COTTAGE.w / 2 + 1, z0: COTTAGE.z - COTTAGE.d / 2 - 1, z1: -10 }];
/** Metres outside the property, 0 inside. */
export function outside(x: number, z: number): number {
  let d = 1e9;
  for (const r of PROPERTY) d = Math.min(d, Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)));
  return d;
}

interface Placed { leaves: THREE.Mesh; bark: THREE.Mesh; x: number; z: number; high: number; geos: THREE.BufferGeometry[]; coarse: THREE.BufferGeometry; model: TreeModel }
/** Street trees of one kind: drawn whole close by, as bigger and fewer leaves far off. */
interface Row { at: { m: THREE.Matrix4; x: number; z: number; h: number; c: THREE.Color; /** the same for the far form, whose cards catch more light */ f: THREE.Color }[]; leaves: THREE.InstancedMesh; bark: THREE.InstancedMesh; mid: THREE.InstancedMesh; near: number; key?: string }
interface Wood { mesh: THREE.InstancedMesh; g: THREE.BufferGeometry; mid: boolean; thin?: THREE.BufferGeometry }

export class Trees {
  readonly group = new THREE.Group();
  models: TreeModel[] = [];
  private placed: Placed[] = [];
  private woods: Wood[] = [];
  private rows: Row[] = []; private town = true;
  /** Bark by kind, for whoever plants these trees elsewhere. */
  bark?: Record<BarkKind, THREE.Material>; barkDepth?: THREE.Material;
  private barks?: ReturnType<typeof makeBarkTextures>;
  private ctx: Ctx;
  private low = false;
  constructor(ctx: Ctx) { this.ctx = ctx; this.group.name = 'trees'; PASSES.add(this.pass); }
  /** The wide shadow map of a phone gets by with fewer leaves: its dots are a hand wide. */
  private pass = (w: Pass) => {
    for (const r of this.rows) { const n = r.at.length, on = this.town, all = w === 'far'; r.mid.count = all ? n : n - r.near; r.leaves.visible = r.bark.visible = on && !all && r.near > 0; r.mid.visible = on && w !== 'near' && r.mid.count > 0; r.leaves.castShadow = r.bark.castShadow = w === 'near'; r.mid.castShadow = all; }
    if (!this.ctx.quality.beat) return;
    if (w === 'far') for (const p of this.placed) { p.leaves.geometry = p.geos[2]; p.bark.geometry = p.coarse; }
    for (const o of this.woods) if (o.thin) o.mesh.geometry = w === 'far' ? o.thin : o.g;
  };

  async build(leafMat: THREE.Material, farMat: THREE.Material, leafDepth: THREE.Material, step: (p: number) => Promise<void>) {
    const { ctx } = this, size = Math.min(1024, ctx.quality.textureSize);
    this.barks = makeBarkTextures(ctx.renderer, size);
    const mats: Record<BarkKind, THREE.Material> = {
      oak: barkMaterial(ctx, this.barks.map.oak, this.barks.normal.oak, 0.75),
      smooth: barkMaterial(ctx, this.barks.map.smooth, this.barks.normal.smooth, 0.55),
      birch: barkMaterial(ctx, this.barks.map.birch, this.barks.normal.birch, 0.25),
    };
    const barkDepth = new THREE.ShaderMaterial({
      uniforms: { uTime: ctx.uniforms.uTime, uWind: ctx.uniforms.uWind },
      vertexShader: `uniform float uTime; uniform vec2 uWind; ${SWAY_GLSL}
        void main(){ vec4 wp = modelMatrix * vec4(position, 1.); wp.xyz += treeSway(wp.xyz, modelMatrix[3].xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }',
    });
    this.bark = mats; this.barkDepth = barkDepth;
    for (let i = 0; i < MODELS.length; i++) {
      this.models.push(growTree(...MODELS[i]));
      await step((i + 1) / MODELS.length * 0.8);
    }
    const lod = (g: THREE.BufferGeometry, keep: number) => {
      const c = new THREE.BufferGeometry();
      for (const k in g.attributes) c.setAttribute(k, g.attributes[k]);
      c.setIndex(g.index); c.boundingSphere = g.boundingSphere; c.boundingBox = g.boundingBox; c.userData.keep = keep; c.userData.cut = g.userData.cut;
      return c;
    };
    const geos = this.models.map(m => [lod(m.leaves, 1), lod(m.leaves, 0.72), lod(m.leaves, 0.4)]);
    const coarse = this.models.map(m => { const c = lod(m.bark, 1); c.computeBoundingSphere(); c.setDrawRange(0, m.bark.userData.coarse as number); return c; });
    const seen: Partial<Record<TreeKind, number>> = {};
    for (const t of ISLAND.on ? this.ctx.quality.beat ? [] : TOWN_TREES : [...TREES, ...TOWN_TREES]) {
      const opts = MODELS.map((m, i) => i).filter(i => MODELS[i][0] === t.kind);
      const n = seen[t.kind] = (seen[t.kind] ?? -1) + 1;
      // the estate oak is grown at its own size; the rest alternate
      const mi = t.kind === 'oak' ? (t.height > 12 ? 1 : 0) : opts[n % opts.length], m = this.models[mi], s = t.height / m.height;
      const leaves = new THREE.Mesh(geos[mi][0], leafMat), bark = new THREE.Mesh(m.bark, mats[BARK[t.kind]]);
      for (const o of [leaves, bark]) {
        o.position.set(t.x, heightAt(t.x, t.z) - 0.02 + (t.z < -76 ? 0.12 : 0), t.z); o.rotation.y = t.seed * 2.4; o.scale.setScalar(s);
        o.castShadow = o.receiveShadow = true; o.updateMatrixWorld(); o.matrixAutoUpdate = false;
        this.group.add(o);
      }
      leaves.customDepthMaterial = leafDepth; bark.customDepthMaterial = barkDepth;
      leaves.name = bark.name = t.kind;
      this.placed.push({ leaves, bark, x: t.x, z: t.z, high: t.height, geos: geos[mi], coarse: coarse[mi], model: m });
    }
    this.street(leafMat, leafDepth, mats, barkDepth, lod);
    if (!ISLAND.on) this.woodland(leafMat, farMat, leafDepth);
    this.setQuality(ctx.quality);
    await step(1);
  }

  private street(leafMat: THREE.Material, leafDepth: THREE.Material, barks: Record<BarkKind, THREE.Material>, barkDepth: THREE.Material, lod: (g: THREE.BufferGeometry, keep: number) => THREE.BufferGeometry) {
    // every shape of tree is one batch; on a phone the other trees of the town join in
    const sets = new Map<number, Row['at']>(), up = new THREE.Vector3(0, 1, 0), put = (mi: number, t: { x: number; z: number; height: number; seed: number }, wide: number, tall: number, y: number, c: THREE.Color) => {
      const s = t.height / this.models[mi].height; if (!sets.has(mi)) sets.set(mi, []); sets.get(mi)!.push({ x: t.x, z: t.z, h: t.height, c, f: c.r > 1.5 ? c : c.clone().multiply(new THREE.Color(0.80, 0.90, 0.88)), m: new THREE.Matrix4().compose(new THREE.Vector3(t.x, y, t.z), new THREE.Quaternion().setFromAxisAngle(up, t.seed * 2.4), new THREE.Vector3(s * wide, s * tall, s * wide)) });
    };
    SHADE.forEach((t, i) => { const v = 0.94 + ((i * 7) % 5) * 0.03; if (t.kind === 'phượng') put(0, t, 1.22, 0.9, 0.12, new THREE.Color(2, 1, 1)); else put(9, t, 0.74, 1, 0.12, new THREE.Color(v * 0.96, v, v * 0.96)); });
    if (ISLAND.on && this.ctx.quality.beat) for (const t of TOWN_TREES) put(t.kind === 'oak' ? (t.height > 12 ? 1 : 0) : t.kind === 'apple' ? 2 : 9, t, 1, 1, heightAt(t.x, t.z) - 0.02 + (t.z < -76 ? 0.12 : 0), t.kind === 'oak' ? new THREE.Color(0.66, 0.80, 0.74) : new THREE.Color(1, 1, 1));
    for (const [mi, at] of sets) {
      const m = this.models[mi], coarse = lod(m.bark, 1); coarse.computeBoundingSphere(); coarse.setDrawRange(0, m.bark.userData.coarse as number);
      const make = (g: THREE.BufferGeometry, mat: THREE.Material, depth: THREE.Material) => { const o = new THREE.InstancedMesh(g, mat, at.length); o.name = 'street ' + m.kind; o.frustumCulled = o.matrixAutoUpdate = false; o.receiveShadow = true; o.customDepthMaterial = depth; this.group.add(o); return o; };
      const leaves = make(lod(m.leaves, 0.78), leafMat, leafDepth), bark = make(this.ctx.quality.id === 'high' ? m.bark : coarse, barks[BARK[m.kind]], barkDepth), mid = make(lod(m.mid, 1), leafMat, leafDepth);
      at.forEach((t, i) => { leaves.setColorAt(i, t.c); mid.setColorAt(i, t.f); }); this.rows.push({ at, leaves, bark, mid, near: -1 });
    }
  }

  /** The belt of trees around the property, in angular sectors so most of it can be culled. */
  private woodland(midMat: THREE.Material, farMat: THREE.Material, depth: THREE.Material) {
    const R = rng(77), SECT = 6, cx = 0, cz = 18;
    const pick: [number, number][] = [[0, 1.12], [8, 1.0], [5, 1.08], [9, 0.94], [6, 1.1], [1, 0.82]]; // model, size factor
    const bins = new Map<string, { m: number; mid: boolean; at: THREE.Matrix4[]; col: THREE.Color[] }>();
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const put = (x: number, z: number, mid: boolean, k: number) => {
      const grove = fbm(x * 0.03 + 9, z * 0.03, 2), w = R();
      const mi = grove > 0.56 ? (w < 0.7 ? 2 : 1) : grove < 0.42 ? (w < 0.65 ? 0 : 5) : w < 0.4 ? 1 : w < 0.7 ? 3 : w < 0.9 ? 0 : 4;
      const [m, f] = pick[mid ? mi : mi === 5 ? 0 : mi === 4 ? 2 : mi === 3 ? 1 : mi], s = f * k * (0.78 + R() * 0.5), sect = Math.floor((Math.atan2(z - cz, x - cx) / 6.2832 + 0.5) * SECT) % SECT;
      const tone = 0.80 + R() * 0.34, warm = R() ** 3, turn = R() * 6.28, sx = s * (0.9 + R() * 0.25), sz = s * (0.9 + R() * 0.25);
      if (cleared(x, z, 2)) return;
      const key = `${m}|${mid}|${sect}`; let b = bins.get(key); if (!b) bins.set(key, b = { m, mid, at: [], col: [] });
      b.at.push(new THREE.Matrix4().compose(new THREE.Vector3(x, heightAt(x, z) - 0.15, z), q.setFromAxisAngle(up, turn), new THREE.Vector3(sx, s, sz)));
      const v = tone;
      b.col.push(new THREE.Color(v * (1 + warm * 0.32), v * (1 + warm * 0.05), v * (0.95 - warm * 0.2)));
    };
    for (const [cell, d0, d1, dens] of [[7.5, 6, 40, 0.52], [12.5, 40, 125, 0.60]] as const) {
      for (let x = -175; x < 172; x += cell) for (let z = -150; z < 185; z += cell) {
        const px = x + (R() - 0.5) * cell * 0.95, pz = z + (R() - 0.5) * cell * 0.95, d = outside(px, pz);
        if (d < d0 || d >= d1) continue;
        // toward the sun the wood stands back, so evening light still reaches the grass
        const sunny = (px < -46 || pz > 56) && d < 15;
        const clump = vnoise(px * 0.055 + 3, pz * 0.055 + 11), glade = d < 40 ? smooth(0.26, 0.6, clump) : smooth(0.18, 0.5, clump);
        if (sunny || R() > dens * (0.25 + glade)) continue;
        put(px, pz, d < 40, d < 40 ? 0.95 : 1.22);
      }
    }
    for (const b of bins.values()) {
      const src = b.mid ? this.models[b.m].mid : this.models[b.m].far;
      const g = new THREE.BufferGeometry();
      for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
      g.setIndex(src.index); g.boundingSphere = src.boundingSphere; g.boundingBox = src.boundingBox; g.userData.cut = src.userData.cut;
      const im = new THREE.InstancedMesh(g, b.mid ? midMat : farMat, b.at.length);
      b.at.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, b.col[i]); });
      im.castShadow = b.mid; im.receiveShadow = b.mid; im.customDepthMaterial = depth; im.matrixAutoUpdate = false; im.name = 'woodland';
      im.computeBoundingSphere();
      this.group.add(im); let thin: THREE.BufferGeometry | undefined; if (b.mid) { thin = new THREE.BufferGeometry(); for (const k in g.attributes) thin.setAttribute(k, g.attributes[k]); thin.setIndex(g.index); thin.boundingSphere = g.boundingSphere; } this.woods.push({ mesh: im, g, mid: b.mid, thin });
    }
  }

  setQuality(q: Quality) {
    for (const p of this.placed) p.leaves.visible = p.bark.visible = true;
    this.low = q.id === 'low';
    const wide = q.shadowMap >= 1536; // only the far cascade reaches the woods
    for (const w of this.woods) { w.g.setDrawRange(0, drawCount(w.g, q.foliage)); w.thin?.setDrawRange(0, drawCount(w.g, q.foliage * 0.45)); w.mesh.castShadow = wide && w.mid; w.mesh.receiveShadow = wide && w.mid; }
    for (const r of this.rows) for (const g of [r.leaves.geometry, r.mid.geometry]) g.setDrawRange(0, drawCount(g, (g.userData.keep as number) * q.foliage));
    for (const p of this.placed) for (const g of p.geos) g.setDrawRange(0, drawCount(g, (g.userData.keep as number) * q.foliage));
  }

  update(eye: THREE.Vector3) {
    const lean = !!this.ctx.quality.beat;
    this.town = Math.hypot(eye.x, eye.z + 90) < 450;
    if (this.town) for (const r of this.rows) {
      const D = (t: { x: number; z: number }) => Math.hypot(eye.x - t.x, eye.z - t.z) * lens.k, close = r.at.filter(t => D(t) - (t.h > 12 ? 10 : 0) < (this.low ? 20 : lean ? 30 : 48)), rest = r.at.filter(t => !close.includes(t)); r.near = close.length; const key = close.map(t => r.at.indexOf(t)).join(); if (key === r.key) continue; r.key = key;
      close.forEach((t, i) => { r.leaves.setMatrixAt(i, t.m); r.leaves.setColorAt(i, t.c); r.bark.setMatrixAt(i, t.m); }); [...rest, ...close].forEach((t, i) => { r.mid.setMatrixAt(i, t.m); r.mid.setColorAt(i, t.f); }); r.leaves.instanceColor!.needsUpdate = r.mid.instanceColor!.needsUpdate = true; r.leaves.count = r.bark.count = close.length;
      r.leaves.instanceMatrix.needsUpdate = r.bark.instanceMatrix.needsUpdate = r.mid.instanceMatrix.needsUpdate = true;
    }
    this.pass('main');
    for (const p of this.placed) {
      // from the plaza on, houses and the wood stand before the low trees of the gardens
      { const on = this.town && (!lean || p.z < -20 || p.high > 10.5 || eye.z > -76); p.leaves.visible = p.bark.visible = on; if (!on) continue; }
      const d = Math.hypot(eye.x - p.x, eye.z - p.z) - p.model.height * 0.5, D = d * lens.k; // nearest card, roughly
      p.leaves.geometry = p.geos[D < 40 ? 0 : D < 62 ? 1 : 2];
      p.bark.geometry = D < (this.low ? 4 : 24) ? p.model.bark : p.coarse;
    }
  }
  stats() {
    return this.models.map(m => ({ kind: m.kind, bark: m.bark.index!.count / 3, leaves: m.leaves.index!.count / 3, mid: m.mid.index!.count / 3, far: m.far.index!.count / 3 }));
  }
}
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
