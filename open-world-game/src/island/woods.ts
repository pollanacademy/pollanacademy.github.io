import * as THREE from 'three';
import { heightAt } from '../core/ground.ts';
import { streamGap } from './height.ts';
import { rng, vnoise } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import type { Collider } from '../core/collide.ts';
import type { Ctx, QualityId } from '../core/types.ts';
import { drain, type Atlas } from '../env/atlas.ts';
import { foliageDepthMaterial, foliageMaterial } from '../env/foliage.ts';
import { BARK, type Trees } from '../env/trees.ts';
import { BOUNDS, SQUARE, WILD, districtAt, roadAt, settledAt, siteAt } from './plan.ts';
import { amount } from './grid.ts';
import { plotAt } from './fields.ts';
import { HOLE } from './soil.ts';
import { claimed, register } from './squares.ts';
import { plantMaterial } from '../world/materials.ts';
import { growWild, wildAtlasSteps } from './wild.ts';

/** What can stand in the woods. The first three are the town's own trees, by their number in Trees.models: broad ones for bàng, me and sao, a tall one for dầu, a light one for tràm. Then phượng (flame) and mai. */
const KINDS = ['oak', 'lime', 'birch', 'pine', 'flame', 'mai', 'palm', 'bamboo', 'banana', 'shrub', 'bloom', 'fern'] as const;
type Kind = (typeof KINDS)[number];
const N = KINDS.length, K = Object.fromEntries(KINDS.map((k, i) => [k, i])) as Record<Kind, number>, SHRUB = K.shrub, TOWN: Partial<Record<Kind, number>> = { oak: 0, lime: 8, birch: 5 };
/** The town's trees are lit for its evening garden; out here they stand a little cooler and deeper. */
const HUE: Partial<Record<Kind, [number, number, number]>> = { oak: [0.9, 1, 0.95], lime: [0.70, 0.90, 0.95], birch: [0.76, 0.92, 1] };
const TRUNK = [0.4, 0.3, 0.17, 0.24, 0.3, 0.12, 0.2, 0.75, 0.6, 0, 0, 0], TINT = KINDS.map(k => HUE[k] ?? [1, 1, 1]);

/** Brightness of the trees made of real leaves. */
const REAL = 1.12;
export type Put = (x: number, z: number, y: number, size: number, kind: Kind) => void;
/** More trees for a square, on ground of your own such as a rock: give x, z, the height of the foot, a size round 1 and a kind. Add yours when the module loads; the same square must always give the same trees. */
export const EXTRA: ((i: number, j: number, put: Put) => void)[] = [];
/** Says where nothing may grow because it would hide a road sign. Set by signplaces.ts. */
export const VIEW: { hides?: (x: number, z: number, tall: boolean) => boolean } = {};
/** Trees of one square, seven numbers each: x, y, z, size, turn, kind, tone (whole part warm 0..9, rest brightness). */
const STEP = 7, cells = new Map<number, Float32Array>(), key = (i: number, j: number) => (i + 256) * 512 + j + 256;
export function growthAt(i: number, j: number): Float32Array {
  const k = key(i, j), old = cells.get(k); if (old) return old;
  const o: number[] = [], x0 = i * SQUARE, z0 = j * SQUARE, R = rng((i + 512) * 7919 + (j + 512) * 104729), G = 9, c = SQUARE / G;
  const put = (x: number, z: number, y: number, s: number, kind: number) => { const turn = R() * 6.283, tone = Math.floor(R() ** 3 * 9.99) + 0.72 + R() * 0.27; if (!VIEW.hides?.(x, z, kind !== K.fern && kind !== K.shrub && kind !== K.bloom)) o.push(x, y, z, s, turn, kind, tone); };
  if (x0 < BOUNDS.x1 && x0 + SQUARE > BOUNDS.x0 && z0 < BOUNDS.z1 && z0 + SQUARE > BOUNDS.z0) for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) {
    const x = x0 + (a + 0.5 + (R() - 0.5) * 0.9) * c, z = z0 + (b + 0.5 + (R() - 0.5) * 0.9) * c, w = R(), u = R(), s = 0.74 + R() * 0.5; // always the same draws
    if (x > HOLE.x0 - 3 && x < HOLE.x1 + 3 && z > HOLE.z0 && z < HOLE.z1 + 3) continue;
    const forest = amount('forest', x, z), sand = amount('sand', x, z), farm = amount('farm', x, z), clump = vnoise(x * 0.021 + 7, z * 0.021), fine = vnoise(x * 0.09, z * 0.09 + 5), home = settledAt(x, z), built = !!home && !WILD.has(home.id), field = !built && !!(districtAt(x, z) ?? siteAt(x, z));
    let dens = forest > 0.35 ? 0.62 + 0.38 * forest - (fine < 0.24 ? 0.5 : 0) : clump > 0.7 ? 0.42 * fine : 0.035 + 0.10 * Math.max(0, clump - 0.45) * 4; if (built) dens *= 0.45; else if (field) dens = Math.max(dens, clump > 0.5 ? 0.5 * fine : 0.09);
    const plot = farm > 0.45 ? plotAt(x, z) : undefined, grove = plot?.crop === 'grove' && plot.edge > 1.2; if (plot) dens = grove ? 0.86 : plot.edge > -0.3 || plot.track || plot.canal > -0.6 ? 0 : 0.10;
    let floor = false; const palms = (sand > 0.25 && sand < 0.85) || amount('wet', x, z) > 0.3; if (sand > 0.6 || amount('red', x, z) > 0.45) dens *= 0.16; else if (palms) dens = Math.min(dens, 0.075) + 0.03 * clump;
    const bush = w > dens && u < (forest > 0.2 && forest < 0.75 ? 0.42 : forest >= 0.75 ? 0.62 : built ? 0.02 : 0.05); if (w > dens && !bush) continue;
    const y = heightAt(x, z); if (y < SEA_Y + 1.0 || amount('terr', x, z) > 0.4 || amount('tea', x, z) > 0.4) continue;
    const tall = !bush, wet = streamGap(x, z); if (wet < (tall ? 3.5 : 0.8) || roadAt(x, z, tall ? 5.2 : 3) || claimed(x, z, tall ? 3 : 1)) continue;
    const slope = Math.hypot(heightAt(x + 1.5, z) - y, heightAt(x, z + 1.5) - y) / 1.5; if (slope > 1.15) continue; floor = forest > 0.55 && u > 0.14;
    if (bush) { put(x, z, y, (0.8 + R() * 0.9) * (forest > 0.7 ? 1.1 : 1), floor ? K.fern : R() < 0.16 && y < 60 ? K.bloom : SHRUB); continue; }
    if (grove) { put(x, z, y - 0.12, s * (plot!.own < 0.45 ? 0.95 : 0.9), plot!.own < 0.45 ? K.palm : plot!.own < 0.75 ? K.banana : u < 0.2 ? K.banana : K.lime); continue; } // a small orchard: coconuts, bananas or fruit trees
    const pine = amount('pines', x, z), larch = amount('larch', x, z); let kind: number;
    if (palms || (sand > 0.1 && u < 0.5) || (farm > 0.3 && forest < 0.35 && u < 0.28)) { // coconut palms stand in groups
      const n = farm > 0.45 ? 2 : 3 + Math.floor(R() * 5), a0 = R() * 6.283; for (let q = 0; q < n; q++) { const d = q ? 2.1 + 0.55 * q + R() * 0.8 : 0, a = a0 + q * 2.4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, s2 = 0.72 + R() * 0.55, py = heightAt(px, pz); if (px < x0 || px >= x0 + SQUARE || pz < z0 || pz >= z0 + SQUARE || q && (py < SEA_Y + 1 || roadAt(px, pz, 5.2) || claimed(px, pz, 3) || amount('sand', px, pz) > 0.9)) continue; put(px, pz, py - 0.12, s2, K.palm); }
      continue;
    }
    if (larch > 0.35 && u < 0.5) kind = u < 0.3 ? K.mai : K.flame; else if (y > 60 && (pine > 0.35 || y > 95) && u < 0.45) kind = K.pine;
    else if (forest < 0.35 && farm > 0.3) kind = u < 0.34 ? K.flame : u < 0.52 ? K.bamboo : u < 0.76 ? K.banana : u < 0.92 ? K.lime : K.birch; else if (forest < 0.45 && u > 0.74) kind = u > 0.92 ? K.mai : K.flame; else kind = clump > 0.62 ? (u < 0.25 ? K.birch : u < 0.85 ? K.lime : K.bamboo) : clump < 0.36 ? (u < 0.6 ? K.oak : u < 0.85 ? K.bamboo : K.banana) : u < 0.42 ? K.lime : u < 0.74 ? K.oak : u < 0.86 ? K.bamboo : u < 0.94 ? K.banana : K.birch;
    put(x, z, y - 0.12 - slope * 0.35, s * (forest > 0.6 ? 1.1 : 0.98) * (y > 100 ? 0.8 : 1) * (kind === K.mai ? 1.15 : 1), kind);
  }
  // the shade under the trees: ferns and taro
  if (o.length) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
    const x = x0 + (a + R()) * 8, z = z0 + (b + R()) * 8, w = R(), s = 0.75 + R() * 0.75; if (amount('forest', x, z) < 0.5 || w > 0.35 + vnoise(x * 0.06 + 3, z * 0.06) * 0.9) continue; if (x > HOLE.x0 - 3 && x < HOLE.x1 + 3 && z > HOLE.z0 && z < HOLE.z1 + 3) continue;
    const y = heightAt(x, z); if (y < SEA_Y + 1.2 || amount('sand', x, z) > 0.4 || streamGap(x, z) < 0.6 || settledAt(x, z) || roadAt(x, z, 2.2) || claimed(x, z, 1)) continue; put(x, z, y - 0.05, s, K.fern);
  }
  for (const g of EXTRA) g(i, j, (x, z, y, s, kind) => put(x, z, y, s, K[kind]));
  const f = new Float32Array(o); if (cells.size > 2600) cells.delete(cells.keys().next().value!); cells.set(k, f); return f;
}
/** Trunks are solid; the squares near the player hold them. */
register({ id: 'trunks', radius: 40, make: sq => { const f = growthAt(sq.i, sq.j), o: Collider[] = []; for (let k = 0; k < f.length; k += STEP) { const r = TRUNK[f[k + 5]] * f[k + 3]; if (r > 0) o.push({ t: 'c', x: f[k], z: f[k + 2], r }); } return o.length ? { colliders: o } : null; } });

// how far each level goes: models with bark, full crowns, light crowns, pictures; and how many models
const FAR: Record<QualityId, { near: number; most: number; mid: number; far: number; end: number; shade: number }> = {
  low: { near: 0, most: 0, mid: 18, far: 80, end: 520, shade: 0 }, medium: { near: 9, most: 3, mid: 36, far: 150, end: 1000, shade: 26 }, high: { near: 24, most: 9, mid: 56, far: 230, end: 1700, shade: 34 }, ultra: { near: 30, most: 14, mid: 75, far: 320, end: 2300, shade: 40 },
};
/** The dầu tree is the town's tall tree drawn out: straight and slim, its crown high up. */
const drawOut = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const o = g.clone(), off = o.attributes.aOff, uv = o.attributes.uv; o.applyMatrix4(new THREE.Matrix4().makeScale(0.86, 1.42, 0.86));
  // pieces of trunk (tile 13) hang from one point each and have to grow with it, or gaps open between them
  if (off) for (let i = 0; i < off.count; i++) if (uv.getX(i) > 0.25 && uv.getX(i) < 0.5 && uv.getY(i) < 0.25) off.setY(i, off.getY(i) * 1.42); return o;
};
const BLOCK = 256, PER = BLOCK / SQUARE;
interface Pool { mesh: THREE.InstancedMesh; n: number; close: number }
/** The trees of one square of ground: place and size, and which picture. */
interface Block { at: Float32Array; look: Uint8Array; x: number; z: number }

/** The woods: real crowns round the player, small pictures of the same trees out to the haze. */
export class Woods {
  readonly group = new THREE.Group(); readonly made: QualityId; private q: (typeof FAR)[QualityId]; private mid: Pool[] = []; private far: Pool[] = []; private near: { bark: THREE.InstancedMesh; leaves: THREE.InstancedMesh; kind: number }[] = [];
  private blocks = new Map<number, Block>(); private pic!: THREE.MeshLambertMaterial; private quad!: THREE.InstancedBufferGeometry; private shot?: THREE.WebGLRenderTarget; private split = { value: new THREE.Vector4(0, 0, 0, 1e4) }; private own: { dispose(): void }[] = [];
  private at = new THREE.Vector3(1e9, 0, 0); private dir = new THREE.Vector3(); private ctx: Ctx; private todo: { i: number; j: number; d: number }[] = []; private bi = 1e9; private bj = 1e9; private sizes = new Float32Array(N); /** Without shadows the sun shines through every crown, so they start darker. */ private lit = 1.3; /** Far from the eye nothing throws a shadow on them either. */ private dim = 0.74;

  /** The long work before the woods can stand, in small steps. */
  static *parts(ctx: Ctx): Generator<void, [ReturnType<typeof growWild>, Atlas]> { const wild = growWild(); yield; return [wild, yield* wildAtlasSteps(Math.min(2048, ctx.quality.textureSize * 2), Math.min(4, ctx.renderer.capabilities.getMaxAnisotropy()))]; }
  constructor(ctx: Ctx, trees: Trees, atlas: Atlas, mats: { mid: THREE.Material; far: THREE.Material; depth: THREE.Material }, a2c: boolean, parts = drain(Woods.parts(ctx))) {
    this.ctx = ctx; this.group.name = 'woods'; this.made = ctx.quality.id; const q = this.q = FAR[ctx.quality.id], low = ctx.quality.id === 'low'; if (!q.shade) { this.lit = 0.86; this.dim = 1; }
    const [wild, leaf] = parts, wMid = foliageMaterial(ctx, leaf, { lod: 1, a2c }), wFar = foliageMaterial(ctx, leaf, { lod: 0, a2c }), wDepth = foliageDepthMaterial(ctx, leaf, 1);
    const plant = plantMaterial(ctx); this.own.push(wMid, wFar, wDepth, plant, leaf.map, leaf.normal);
    const pool = (g: THREE.BufferGeometry, m: THREE.Material, most: number, name: string, shade: boolean, depth: THREE.Material | undefined): Pool => {
      const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(g.index);
      const o = new THREE.InstancedMesh(c, m, most); o.setColorAt(0, new THREE.Color()); o.count = 0; o.name = name; o.frustumCulled = o.matrixAutoUpdate = false; o.castShadow = shade; o.receiveShadow = !low; if (depth) o.customDepthMaterial = depth; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor!.setUsage(THREE.DynamicDrawUsage); this.group.add(o); const p: Pool = { mesh: o, n: 0, close: 0 };
      // only the trees close by throw a shadow; the picture shows them all
      if (shade) { o.onBeforeShadow = () => { o.count = p.close; }; o.onBeforeRender = () => { o.count = p.n; }; } return p;
    };
    const src: { mid: THREE.BufferGeometry; far: THREE.BufferGeometry; town: boolean; real?: boolean }[] = KINDS.map(k => { const t = TOWN[k]; if (k === 'palm') return { ...wild.palm, town: false, real: true }; if (k === 'lime') return { mid: drawOut(trees.models[t!].mid), far: drawOut(trees.models[t!].far), town: true }; return t === undefined ? { ...wild[k as keyof typeof wild], town: false } : { mid: trees.models[t].mid, far: trees.models[t].far, town: true }; });
    src.forEach((s, k) => { this.mid.push(pool(s.mid, s.real ? plant : s.town ? mats.mid : wMid, low ? 40 : 260, `wood ${KINDS[k]}`, q.shade > 0, s.real ? undefined : s.town ? mats.depth : wDepth)); this.far.push(pool(s.far, s.real ? plant : s.town ? mats.far : wFar, low ? 260 : 2400, `wood far ${KINDS[k]}`, false, mats.depth)); });
    if (q.most) for (const k of ['oak', 'lime', 'birch'] as Kind[]) {
      const t = trees.models[TOWN[k]!], make = (g: THREE.BufferGeometry, m: THREE.Material, depth: THREE.Material) => { const p = pool(g, m, q.most, `tree ${k}`, false, depth).mesh; p.castShadow = true; return p; };
      this.near.push({ kind: K[k], bark: make(k === 'lime' ? drawOut(t.bark) : t.bark, trees.bark![BARK[t.kind]], trees.barkDepth!), leaves: make(k === 'lime' ? drawOut(t.leaves) : t.leaves, mats.mid, mats.depth) });
    }
    this.pictures(src, atlas, leaf, a2c);
  }

  /** Photographs every kind once, small, from the side: that is what stands in the distance. */
  private pictures(src: { mid: THREE.BufferGeometry; town: boolean; real?: boolean }[], town: Atlas, wild: Atlas, a2c: boolean) {
    const r = this.ctx.renderer, E = 256, cols = 4, rows = 4, rt = this.shot = new THREE.WebGLRenderTarget(E * cols, E * rows, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace, depthBuffer: true });
    const mat = (a: Atlas) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uMap: { value: a.map }, uTint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: 'attribute vec3 aOff; attribute vec4 aData; varying vec2 vUv2; varying vec4 vC; varying float vY; void main(){ vUv2 = uv; vC = color; vY = normal.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position + aOff, 1.); }', vertexColors: true,
      fragmentShader: 'uniform sampler2D uMap; uniform vec3 uTint; varying vec2 vUv2; varying vec4 vC; varying float vY; void main(){ vec4 t = texture2D(uMap, vUv2); if (t.a < .5) discard; gl_FragColor = vec4(t.rgb*uTint*vC.rgb*2.*(.55 + .45*vC.a), 1.); }' });
    const real = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTint: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: 'attribute vec4 aCol; varying vec4 vC; void main(){ vC = aCol; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: `uniform vec3 uTint; varying vec4 vC; void main(){ gl_FragColor = vec4(uTint*vC.rgb*vC.rgb*${(REAL / this.lit / this.dim).toFixed(3)}*(.5 + .5*vC.a), 1.); }` });
    const M = [mat(town), mat(wild), real], scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), old = r.getRenderTarget(), auto = r.autoClear, col = new THREE.Color(), alpha = r.getClearAlpha(); r.getClearColor(col); r.setRenderTarget(rt); r.setClearColor(0x3d5226, 0); r.clear(); r.autoClear = false;
    src.forEach((s, k) => {
      s.mid.computeBoundingBox(); const b = s.mid.boundingBox!, S = Math.max(b.max.y + 1, Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 2 + 0.6); this.sizes[k] = S;
      const o = new THREE.Mesh(s.mid, M[s.real ? 2 : s.town ? 0 : 1]); o.frustumCulled = false; scene.add(o); cam.left = -S / 2; cam.right = S / 2; cam.bottom = -0.3; cam.top = S - 0.3; cam.position.set(0, 0, 40); cam.updateProjectionMatrix(); M[s.real ? 2 : s.town ? 0 : 1].uniforms.uTint.value.set(...(TINT[k] as [number, number, number])); rt.viewport.set((k % cols) * E + 2, Math.floor(k / cols) * E + 2, E - 4, E - 4); r.setRenderTarget(rt); r.render(scene, cam); scene.remove(o);
    });
    r.setRenderTarget(old); r.autoClear = auto; r.setClearColor(col, alpha); M.forEach(m => m.dispose());
    const flat = new THREE.DataTexture(new Uint8Array([128, 128, 70, 255]), 1, 1); flat.needsUpdate = true; this.own.push(flat, rt);
    const m = this.pic = foliageMaterial(this.ctx, { map: rt.texture, normal: flat, size: E * cols } as Atlas, { lod: 0, a2c }), was = m.onBeforeCompile; m.onBeforeCompile = (s, g) => {
      was.call(m, s, g); s.uniforms.uSplit = this.split; const rep = (a: string, b: string) => { if (!s.vertexShader.includes(a)) throw new Error('wood shader: ' + a); s.vertexShader = s.vertexShader.replace(a, b); };
      rep('#include <common>', '#include <common>\nattribute vec4 iAt, iLook; uniform vec4 uSplit;');
      // the crown is lit like a ball that stands on its trunk
      rep('#include <beginnormal_vertex>', 'vec2 toEye = normalize(cameraPosition.xz - iAt.xz + 1e-3); vec3 rightW = vec3(toEye.y, 0., -toEye.x); vec3 objectNormal = normalize(rightW*(uv.x - .5)*1.5 + vec3(0., .25 + uv.y*.9, 0.) + vec3(toEye.x, 0., toEye.y)*.55);');
      rep('vec4 wp = cardWorld(modelMatrix, false);', `float away = distance(iAt.xz, uSplit.xy), S = iAt.w*step(uSplit.z, away)*smoothstep(uSplit.w, uSplit.w*.86, away), flip = step(.02, iLook.x)*2. - 1., tile = floor(iLook.y*255. + .5);
        vec4 wp = vec4(iAt.xyz + rightW*(uv.x - .5)*S*flip + vec3(0., uv.y*S - .3*S/14., 0.), 1.); vMapUv = (vec2(mod(tile, 4.), floor(tile/4.)) + (uv*252. + 2.)/256.)/4.; vColor = vec4(vec3(.5)*iLook.z*${(this.lit * this.dim).toFixed(2)}*vec3(1. + iLook.w*.2, 1., 1. - iLook.w*.15), .55 + .45*uv.y);`);
    };
    m.customProgramCacheKey = () => `wood-pictures-${a2c}-${this.lit * this.dim}`; this.own.push(m);
    const g = this.quad = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('aOff', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('aData', new THREE.Float32BufferAttribute(new Float32Array(16).fill(0.3), 4)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(16).fill(0.5), 4)); g.setIndex([0, 1, 2, 2, 1, 3]);
  }
  private *block(i: number, j: number): Generator<void, Block> {
    const at: number[] = [], look: number[] = [], x = (i + 0.5) * BLOCK, z = (j + 0.5) * BLOCK; let lo = 1e9, hi = -1e9;
    for (let a = 0; a < PER; a++) for (let b = 0; b < PER; b++) { const f = growthAt(i * PER + a, j * PER + b); for (let k = 0; k < f.length; k += STEP) { const t = f[k + 5]; if (t >= SHRUB) continue; at.push(f[k], f[k + 1], f[k + 2], f[k + 3] * this.sizes[t]); look.push(f[k + 4] > 3.14 ? 20 : 0, t, (f[k + 6] % 1) * 255, Math.floor(f[k + 6]) * 28); lo = Math.min(lo, f[k + 1]); hi = Math.max(hi, f[k + 1] + 17); } if (b & 1) yield; }
    return { at: new Float32Array(at), look: new Uint8Array(look), x, z };
  }
  /** All pictures of trees are one drawing, put together again when woods were planted or given up. */
  private sheet?: THREE.Mesh; private stale = 0;
  private gather(): void {
    let n = 0; for (const b of this.blocks.values()) n += b.at.length / 4; this.stale = 0; if (!n) { if (this.sheet) this.sheet.visible = false; return; }
    let m = this.sheet; if (!m || (m.geometry.attributes.iAt as THREE.InstancedBufferAttribute).count < n) {
      const g = new THREE.InstancedBufferGeometry(), most = Math.ceil(n * 1.3), at = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4), look = new THREE.InstancedBufferAttribute(new Uint8Array(most * 4), 4, true); for (const k in this.quad.attributes) g.setAttribute(k, this.quad.attributes[k].clone()); g.setIndex(this.quad.index!.clone()); at.setUsage(THREE.DynamicDrawUsage); look.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iAt', at); g.setAttribute('iLook', look);
      if (m) { m.geometry.dispose(); m.geometry = g; } else { m = this.sheet = new THREE.Mesh(g, this.pic); m.name = 'wood pictures'; m.frustumCulled = m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; this.group.add(m); }
    }
    const g = m.geometry as THREE.InstancedBufferGeometry, at = g.attributes.iAt as THREE.InstancedBufferAttribute, look = g.attributes.iLook as THREE.InstancedBufferAttribute; let o = 0; for (const b of this.blocks.values()) { (at.array as Float32Array).set(b.at, o); (look.array as Uint8Array).set(b.look, o); o += b.at.length; }
    for (const a of [at, look]) { a.clearUpdateRanges(); a.addUpdateRange(0, o); a.needsUpdate = true; } g.instanceCount = n; m.visible = true;
  }
  private run?: { g: Generator<void, Block>; k: number };
  /** `ms`: how long it may go on planting distant woods. True when all are there. */
  update(ms: number): boolean {
    const cam = this.ctx.camera, e = cam.getWorldPosition(new THREE.Vector3()), end = performance.now() + ms, bi = Math.floor(e.x / BLOCK), bj = Math.floor(e.z / BLOCK), R = this.q.end;
    if (bi !== this.bi || bj !== this.bj) {
      this.bi = bi; this.bj = bj; this.todo.length = 0; const n = Math.ceil(R / BLOCK);
      for (let i = bi - n; i <= bi + n; i++) for (let j = bj - n; j <= bj + n; j++) { const d = Math.hypot((i + 0.5) * BLOCK - e.x, (j + 0.5) * BLOCK - e.z); if (d < R + 180 && !this.blocks.has(key(i, j))) this.todo.push({ i, j, d }); }
      this.todo.sort((a, b) => b.d - a.d); for (const [k, b] of this.blocks) if (Math.hypot(b.x - e.x, b.z - e.z) > R + 520) { this.blocks.delete(k); this.stale = 1; }
    }
    while (this.run || this.todo.length) { if (!this.run) { const t = this.todo.pop()!; if (this.blocks.has(key(t.i, t.j))) continue; this.run = { g: this.block(t.i, t.j), k: key(t.i, t.j) }; } const s = this.run.g.next(); if (s.done) { this.blocks.set(this.run.k, s.value); this.run = undefined; this.stale ||= 1; } if (performance.now() > end) break; }
    if (this.stale && (!this.run && !this.todo.length || this.stale++ > 40)) this.gather();
    const d = cam.getWorldDirection(new THREE.Vector3()); if (e.distanceToSquared(this.at) > 2.2 || d.dot(this.dir) < 0.9985) { this.at.copy(e); this.dir.copy(d); this.fill(e, d); }
    return !this.run && !this.todo.length;
  }
  /** Sorts the trees round the player into their levels. Only what may be in the picture, except close by, where shadows count. */
  private fill(e: THREE.Vector3, d: THREE.Vector3) {
    const q = this.q, cam = this.ctx.camera, tan = Math.tan(cam.fov * Math.PI / 360), half = Math.min(1.5, Math.atan(Math.hypot(tan * cam.aspect, tan)) + 0.14), cos = Math.cos(half), sin = Math.sin(half), n = Math.ceil((q.far + 20) / SQUARE), ci = Math.floor(e.x / SQUARE), cj = Math.floor(e.z / SQUARE), close: { d: number; f: Float32Array; k: number }[] = [];
    for (const p of [...this.mid, ...this.far]) p.n = p.close = 0; this.split.value.set(e.x, e.z, q.far, q.end);
    const put = (p: Pool, f: Float32Array, k: number, at = p.n++, dim = 1) => {
      if (at >= p.mesh.instanceMatrix.count) { p.n = p.mesh.instanceMatrix.count; return; } const M = p.mesh.instanceMatrix.array, C = p.mesh.instanceColor!.array, s = f[k + 3], a = f[k + 4], c = Math.cos(a) * s, o = Math.sin(a) * s, w = at * 16, warm = Math.floor(f[k + 6]) / 9, v = f[k + 6] % 1 * (f[k + 5] === K.palm ? REAL : this.lit * dim), T = TINT[f[k + 5]];
      M[w] = c; M[w + 1] = 0; M[w + 2] = -o; M[w + 3] = 0; M[w + 4] = 0; M[w + 5] = s; M[w + 6] = 0; M[w + 7] = 0; M[w + 8] = o; M[w + 9] = 0; M[w + 10] = c; M[w + 11] = 0; M[w + 12] = f[k]; M[w + 13] = f[k + 1]; M[w + 14] = f[k + 2]; M[w + 15] = 1;
      C[at * 3] = v * T[0] * (1 + warm * 0.2); C[at * 3 + 1] = v * T[1]; C[at * 3 + 2] = v * T[2] * (1 - warm * 0.15);
    };
    const later: [Pool, Float32Array, number][] = [];
    for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
      const mx = (i + 0.5) * SQUARE - e.x, mz = (j + 0.5) * SQUARE - e.z, md = Math.hypot(mx, mz); if (md - 46 > q.far) continue; const f = growthAt(i, j);
      for (let k = 0; k < f.length; k += STEP) {
        const x = f[k] - e.x, y = f[k + 1] + 5 - e.y, z = f[k + 2] - e.z, g = Math.hypot(x, z), t = f[k + 5]; if (g >= (t >= SHRUB ? q.far * 0.6 : q.far)) continue;
        const near = g < q.shade, l = Math.hypot(x, y, z), u = x * d.x + y * d.y + z * d.z, seen = u + 9 / Math.max(0.2, sin) > l * cos;
        if (!near && !seen) continue; if (g < q.near && t < 3) { close.push({ d: g, f, k }); continue; }
        if (g < q.mid) { if (near) put(this.mid[t], f, k); else later.push([this.mid[t], f, k]); } else put(this.far[t], f, k, undefined, this.dim);
      }
    }
    close.sort((a, b) => a.d - b.d); const c = this.near.map(() => 0); close.forEach(({ f, k }, i) => { const s = this.near.findIndex(o => o.kind === f[k + 5]); if (i < q.most) { const at = c[s]++; put({ mesh: this.near[s].bark, n: 0, close: 0 }, f, k, at); put({ mesh: this.near[s].leaves, n: 0, close: 0 }, f, k, at); } else put(this.mid[f[k + 5]], f, k); });
    for (const p of this.mid) p.close = p.n; for (const [p, f, k] of later) put(p, f, k);
    const send = (m: THREE.InstancedMesh, n: number) => { m.count = n; m.visible = n > 0; if (!n) return; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; m.instanceColor!.clearUpdateRanges(); m.instanceColor!.addUpdateRange(0, n * 3); m.instanceColor!.needsUpdate = true; };
    for (const p of [...this.mid, ...this.far]) send(p.mesh, p.n); this.near.forEach((o, i) => { send(o.bark, c[i]); send(o.leaves, c[i]); });
  }
  /** How far away the next woods to be planted are. */
  get next() { return this.todo.length ? this.todo[this.todo.length - 1].d : 0; }
  stats() { return { mid: this.mid.reduce((a, p) => a + p.n, 0), far: this.far.reduce((a, p) => a + p.n, 0), blocks: this.blocks.size, pictures: [...this.blocks.values()].reduce((a, b) => a + b.at.length / 4, 0) }; }
  dispose() { for (const p of [...this.mid, ...this.far]) p.mesh.dispose(); for (const o of this.near) { o.bark.dispose(); o.leaves.dispose(); } this.sheet?.geometry.dispose(); for (const o of this.own) o.dispose(); this.group.removeFromParent(); }
}
