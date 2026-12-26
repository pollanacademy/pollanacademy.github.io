/** The town. Built once at the start, split by district; each district is only drawn when it can be seen. */
import * as THREE from 'three';
import { BUILDINGS, ITEMS, KERB, PALMS, type Zone, shoreZ } from '../core/town.ts';
import { lens, lightenAll, TOUCH } from '../core/device.ts';
import { heightAt } from '../core/ground.ts';
import { ISLAND } from '../core/config.ts';
import type { Ctx } from '../core/types.ts';
import { rng } from '../core/noise.ts';
import { Kit } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { glassMaterial, plantMaterial } from '../world/materials.ts';
import { house, type Out } from './house.ts';
import { tackle } from './tackle.ts';
import { item, palmCrown, palmTrunk, fishingBoat, sampan, waterCoconut } from './bits.ts';
import { beds, bougain, entrance, garden, lights, market, paving, plaza, roads, seafront, walls } from './streets.ts';
import { buildSea, fountainWater, islands } from './sea.ts';
import { Signs } from './signs.ts';
import { mural } from './mural.ts';
import { Lawn } from './lawn.ts';
import { pits } from './pits.ts';
import { paved } from '../home/plot.ts';
import { square } from './square.ts';
import { fronts } from './fronts.ts';
import { showroom } from './showroom.ts';
import { borders, ground, shore, trade } from './wear.ts';
import { viet } from './viet.ts';
import { flags, powerLines } from './power.ts';
import { distant } from './distant.ts';
import { shade, share, slice, Strip, upTo, type Slice } from './bands.ts';
import { PASSES, type Pass } from '../env/sun.ts';

const ZONES: Zone[] = ['green', 'plaza', 'west', 'east', 'front'];
/** How small a thing may look before it is left out, per metre of distance; the smallest thing that throws a shadow close by, and across town; how leaves thin out from `a` to `b` metres. One entry per tier. */
const SEE = [0.0072, 0.0058, 0.0024], NEAR = [0.15, 0.12, 0.04], FAR = [1, 1, 0.45], THIN = [{ a: 6, b: 34, to: 0.35 }, { a: 9, b: 50, to: 0.32 }, { a: 12, b: 58, to: 0.28 }];
/** Shown between `from` and `near` metres away. `s`: its pieces by size; `leaf`: thinned with distance instead. `cast`: 0 no shadow, 1 only close by, 2 only across town, 3 both. */
interface Part { mesh: THREE.Mesh; near: number; from: number; cast: number; s?: Slice; leaf: boolean; box: THREE.Box3; d: number; n: number }
/** Ground height, worked out once for each half metre: the kits ask for it at every vertex. */
function sampled(): (x: number, z: number) => number {
  const X = -84, Z = -170, W = 337, H = 233, G = new Float32Array(W * H).fill(NaN), at = (i: number, j: number) => { const k = j * W + i, v = G[k]; return v === v ? v : (G[k] = heightAt(X + i / 2, Z + j / 2)); };
  return (x, z) => { const u = (x - X) * 2, v = (z - Z) * 2, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return heightAt(x, z); const a = u - i, b = v - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
}
/** On a phone the picture is small: things are left out a little sooner, and what throws a shadow close by has to be larger. */
const LEAN = { see: 1.3, near: 0.36, far: 2 };
/** And from 18 m on the more so the farther it stands; houses less, their windows must hold across the plaza. */
const thin = (d: number, most: number) => Math.min(most, 1 + Math.max(0, d - 18) / 25);
/** What the windows of a home borrow. */
const LENT = /^(town-front(-plants)?|town-ground|palm-trunks|house-far)$/;
const MIDDLE = new THREE.Vector3(0, 0, -110);
const pause = () => new Promise<void>(r => setTimeout(r));

const _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere();

export class Town {
  readonly group = new THREE.Group();
  private parts: Part[] = [];
  private ctx: Ctx;
  private plant: THREE.MeshStandardMaterial;
  private glass = glassMaterial();
  private lawn?: Lawn; private floor?: Plants; private tier = 0; private crowns: { m: THREE.Matrix4; at: THREE.Vector3; v: number; l: number }[] = []; private tops: { main: THREE.InstancedMesh; near: THREE.InstancedMesh }[] = [];
  constructor(ctx: Ctx) { this.ctx = ctx; this.group.name = 'town'; this.plant = plantMaterial(ctx); PASSES.add(this.pass); }

  /** Everything that is drawn into the kits, as a list of small jobs. `tier` 0 phones, 1 medium, 2 high. */
  plan(tier: number) {
    const detail = [0.45, 0.8, 1][tier], dens = [0.16, 0.55, 1][tier], g = sampled();
    const K = (seed: number, d = detail) => new Kit(g, d, seed), sg = new Signs(tier ? (TOUCH ? 3072 : 4096) : 2048, 4, true), base = K(301), gl = K(302);
    const Z = Object.fromEntries(ZONES.map((z, i) => [z, { k: K(310 + i), f: K(320 + i), pl: new Plants(g, dens, 330 + i) }])) as Record<Zone, { k: Kit; f: Kit; pl: Plants }>;
    const houses: { b: (typeof BUILDINGS)[number]; near: Kit; far: Kit; box: Kit; pl: Plants }[] = [];
    const jobs: (() => void)[] = [
      () => { roads(base); paving(base); pits(base); }, () => { plaza(Z.plaza.k, Z.plaza.f, Z.plaza.pl, sg); tackle(Z.front.f, sg); beds(Z.plaza.k, Z.plaza.pl, 'plaza'); },
      () => { market(Z.east.k, Z.east.f, Z.east.pl); beds(Z.east.k, Z.east.pl, 'east'); walls(Z.east.k, Z.east.pl, 'east'); }, () => { beds(Z.west.k, Z.west.pl, 'west'); walls(Z.west.k, Z.west.pl, 'west'); },
      () => seafront(Z.front.k, Z.front.f), () => { entrance(Z.green.k, Z.green.f, Z.green.pl, sg); },
      // every house stands on its own, with a lighter twin that takes over at a distance
      ...BUILDINGS.map((b, i) => () => {
        const near = K(400 + i), far = K(400 + i), pl = new Plants(g, dens, 440 + i); near.lean = far.lean = far.far = true;
        for (const k of [near, far]) { const o: Out = k === near ? { k, f: Z[b.zone].f, gl, pl, sg } : { k, f: K(1), gl: K(1), pl: new Plants(g, 0.01, 1), sg: new Signs(4096) }; house(o, b); if (b.zone === 'green') garden(k, o.pl, b); }
        const box = K(400 + i, 0.45); box.lean = true; distant(box, b); houses.push({ b, near, far, box, pl });
      }),
      ...ZONES.map(z => () => { for (const i of ITEMS) if (i.zone === z) item(Z[z].k, Z[z].f, Z[z].pl, sg, i, i.z < -143.6 ? heightAt(i.x, i.z) - 0.04 : z === 'green' && !(i.kind === 'lamp') ? heightAt(i.x, i.z) : KERB); }),
      () => this.dress(Z), () => square(Z, sg), () => viet(Z, sg, tier),
      () => showroom(Z.east.k, Z.east.f, gl, Z.east.pl, sg),
      ...(tier > 1 ? [() => fronts(Z), () => ground(Z, this.floor = new Plants(g, 1, 777)), () => trade(Z), () => shore(Z), () => borders(Z)] : []),
    ];
    return { base, gl, sg, Z, houses, jobs };
  }
  async build(built: THREE.Material, tier: number, step: (p: number) => void) {
    this.tier = tier; const ctx = this.ctx, { base, gl, sg, Z, houses, jobs } = this.plan(tier);
    for (let i = 0; i < jobs.length; i++) { jobs[i](); step((i / jobs.length) * 0.85); await pause(); }
    const CELL = ctx.quality.beat ? 16 : [64, 32, 36][tier], big: { geo: THREE.BufferGeometry; marks: number[] }[] = [], leafNear = [46, 80, 95][tier];
    for (const s of slice(base.build(), base.marks, 40)) this.add(s, built, 'town-ground', 0, 400);
    for (const z of ZONES) {
      const p = Z[z], solid = p.k.join(p.f), g = solid.build(); for (const s of slice(g, solid.marks, CELL)) this.add(s, built, `town-${z}`, 1, 400);
      big.push({ geo: g, marks: solid.marks });
      await pause(); if (p.pl.n) { const g = p.pl.build(); for (const s of slice(g, p.pl.marks, CELL, 0.7)) this.add(s, this.plant, `town-${z}-plants`, tier > 1 ? 1 : 0, leafNear, 0, true); if (tier > 1) for (const s of slice(g, p.pl.marks, 0, 0.7, 0.16)) this.add(s, this.plant, `town-${z}-plants-shade`, 2, 1e4, 0, true); }
      await pause();
    }
    if (this.floor) { for (const s of slice(this.floor.build(), this.floor.marks, 20, 0.7)) this.add(s, this.plant, 'litter', 0, 55, 0, true); this.floor = undefined; }
    const swap = ctx.quality.beat ? 17 : [15, 20, 30][tier], boxed = ctx.quality.beat ? 38 : [40, 50, 75][tier];
    for (const h of houses) {
      const far = h.far.build(), [a] = slice(h.near.build(), h.near.marks, 0), [b] = slice(far, h.far.marks, 0); big.push({ geo: far, marks: h.far.marks });
      this.add(a, built, `house-${h.b.seed}`, 1, swap); this.add(b, built, 'house-far', 1, boxed, swap).box = a.box; this.add(slice(h.box.build(), h.box.marks, 0)[0], built, 'house-box', 1, 400, boxed).box = a.box;
      if (h.pl.n) for (const s of slice(h.pl.build(), h.pl.marks, 0, 0.7)) this.add(s, this.plant, 'house-plants', tier > 1 ? 1 : 0, leafNear, 0, true); await pause();
    }
    for (const s of slice(gl.build(), gl.marks, 40)) this.add(s, this.glass, 'town-glass', 0, [60, 120, 200][tier]).mesh.renderOrder = 2;
    const s = await sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())); this.group.add(s); this.keep(s, 160, (s.geometry.computeBoundingBox(), s.geometry.boundingBox!));
    const art = mural(tier ? 1024 : 512, Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())); if (art) { this.group.add(art); this.keep(art, 200, new THREE.Box3().setFromObject(art)); }
    big.push(this.palms(tier)); step(0.95); await pause();
    if (tier) this.wide(new THREE.Mesh(shade(big, ctx.quality.beat ? LEAN.far : FAR[tier]), built), 'town-shade');
    const sea = buildSea(ctx, tier === 0); sea.visible = !ISLAND.on; this.group.add(sea);
    this.group.add(...islands(tier)); const jet = fountainWater(ctx, tier); this.group.add(jet); this.keep(jet, [50, 90, 140][tier], new THREE.Box3().setFromCenterAndSize(jet.position, new THREE.Vector3(5, 5, 5)));
    if (tier > 1) { this.lawn = new Lawn(ctx); this.group.add(this.lawn.group); }
    if (TOUCH || ctx.quality.beat) this.gather();
    lightenAll(this.group); this.update(); ctx.scene.add(this.group); step(1);
  }

  /** On phones all walls are one draw call, and all leaves another. */
  private gather() {
    const by = new Map<THREE.Material, THREE.Mesh[]>(); for (const p of this.parts) { const m = p.mesh.material as THREE.Material; if (!p.s || m.transparent) continue; const l = by.get(m); if (l) l.push(p.mesh); else by.set(m, [p.mesh]); }
    for (const [m, l] of by) if (l.length > 1) { for (const o of l) { o.castShadow = this.parts.some(p => p.mesh === o && p.cast > 0); o.removeFromParent(); } this.group.add(new Strip(l, m === this.plant ? 'town-leaves' : 'town-walls', o => LENT.test(o.name))); }
  }

  private keep(mesh: THREE.Mesh, near: number, box: THREE.Box3) { this.parts.push({ mesh, near, from: 0, cast: 0, leaf: false, box, d: 0, n: Infinity }); }
  private add(s: Slice, mat: THREE.Material, name: string, cast: number, near: number, from = 0, leaf = false): Part {
    const mesh = new THREE.Mesh(s.geo, mat), p: Part = { mesh, near, from, cast, leaf, s, box: s.box, d: 0, n: 0 }; mesh.name = name; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
    mesh.onBeforeRender = () => { s.geo.drawRange.count = p.n; }; // the shadow maps drew another length of it just before
    this.group.add(mesh); this.parts.push(p); return p;
  }

  /** Strings of lights, lanterns over the street, creepers on the fronts, boats on the water. */
  private dress(Z: Record<Zone, { k: Kit; f: Kit; pl: Plants }>) {
    const { west, plaza: pz, east, front } = Z, r = rng(88); powerLines(east.f); flags(east.f);
    for (let i = 0; i < 7; i++) { const x = -23.4 - i * 5.6, y = 5.3 + (i % 2) * 0.25; lights(west.f, [x, y, -95.5], [x - 0.9, y, -88.5], 0.55, 0.4, 5); }
    for (let i = 0; i < 6; i++) { const x = 25.6 + i * 6.2; lights(east.f, [x, 5.6, -95.5], [x + 0.6, 3.24, -89.3], 0.5, 0.42); }
    for (const [a, b] of [[[-15.6, 4.6, -107.5], [-10.6, 5.4, -94.6]], [[-8, 4.8, -107.5], [-10.4, 5.4, -94.6]], [[8, 4.8, -107.5], [11.6, 5.2, -97.6]], [[15.6, 4.6, -107.5], [11.8, 5.2, -97.6]], [[-4.4, 5.6, -107.8], [4.4, 5.6, -107.8]]] as [number, number, number][][]) lights(pz.f, a as [number, number, number], b as [number, number, number], 0.5, 0.42);
    for (const [x, y, w, h, z, nz, c, p] of [[-19, 0.2, 0.9, 5.6, -107.55, 1, 0xd9307a, 'plaza'], [19.2, 0.2, 0.9, 4.8, -107.55, 1, 0xe0559a, 'plaza'], [-30.3, 0.2, 0.8, 5.4, -95.55, 1, 0xd9307a, 'west'], [-47.7, 0.2, 0.9, 5.2, -95.55, 1, 0xe8603a, 'west'], [-41.9, 0.2, 0.8, 5.4, -88.45, -1, 0xd9307a, 'west'], [36, 0.2, 0.7, 5.0, -95.55, 1, 0xd9307a, 'east'], [-24.6, 0.2, 0.9, 5.2, -126.85, -1, 0xd9307a, 'front'], [33.8, 0.2, 0.8, 5.2, -126.85, -1, 0xe0559a, 'front']] as [number, number, number, number, number, number, number, Zone][]) { bougain(Z[p].pl, x, KERB + y, z, w, h, nz, c, Math.round(x * 3 + 200)); bougain(Z[p].pl, x + (x < 0 ? 0.5 : -0.5), KERB + y + h * 0.66, z, w * 2.4, h * 0.34, nz, c, Math.round(x * 5 + 300)); }
    for (const [x, z, a, c] of [[47, -189, 2.5, 0xc9503a], [56, -214, 1.1, 0x3f8a5a], [4, -222, 2.9, 0xe0a33a], [-34, -206, 0.2, 0x2f7fa6]]) { front.k.push(x, -2.35, z, a); fishingBoat(front.k, c); front.k.pop(); }
    for (const [x, z, a] of [[29.9, -183, 1.35], [22, -192, 0.4]]) { front.k.push(x, -2.02, z, a); sampan(front.k); front.k.pop(); } for (const [x, d, s] of [[-66, 0.4, 1], [-69.2, 1.5, 1.15], [-71.5, -0.6, 0.9], [66.5, 0.8, 1.1], [70.5, -0.2, 0.95]]) { const z = shoreZ(x) - d; waterCoconut(front.pl, x, heightAt(x, z) - 0.05, z, s, Math.round(x * 7) + 900); }
    // long grass on the green and at the edge of the sand
    const pl = Z.green.pl, cols = [GREEN.mid, GREEN.fresh, GREEN.olive];
    for (let i = pl.count(620); i--;) { const x = -72 + r() * 144, z = -57 - r() * r() * 8.6; if (Math.abs(x) < 5.4 || paved(x, z, 0.2) || BUILDINGS.some(b => b.zone === 'green' && Math.abs(x - b.x) < b.w / 2 + 0.5 && z < -59.9 + 0.1 && z > -64)) continue; pl.tuft(x, z, 0.12 + r() * 0.22 + (z > -57.6 ? 0.25 : 0), 14, cols, { y: heightAt(x, z), wid: 0.014, spread: 0.22, tilt: 0.55, sway: 0.2 }); }
    for (let i = front.pl.count(150); i--;) { const x = -71 + r() * 142, z = -144.3 - r() * r() * 3.2; if (Math.abs(x - 34) < 2.4 || [-48, -16, 14, 54].some(s => Math.abs(x - s) < 2.5)) continue; front.pl.tuft(x, z, 0.35 + r() * 0.5, 18, [0x9aa860, 0xb5b070, GREEN.olive], { y: heightAt(x, z), wid: 0.013, spread: 0.2, tilt: 0.6, sway: 0.35 }); }
  }

  /** Seen by the wide shadow map alone. */
  private wide(mesh: THREE.Mesh, name: string) { mesh.name = name; mesh.matrixAutoUpdate = false; this.group.add(mesh); this.parts.push({ mesh, near: 1e4, from: 0, cast: 2, leaf: false, box: new THREE.Box3(), d: 0, n: 1 }); }
  private palms(tier: number) {
    const trunk = new Kit(heightAt, [0.5, 0.9, 1][tier], 351), rich = [0.42, 0.75, 1][tier], /** shapes of crown; a phone turns and scales one */ V = tier === 1 ? 1 : 3, tops: { m: THREE.Matrix4; v: number }[] = [];
    PALMS.forEach((p, i) => { const y = p.z < -143.6 ? heightAt(p.x, p.z) : p.z < -76 || p.z < -66.6 ? (Math.abs(p.x) > 62 && p.z > -137 ? KERB : p.z < -76 ? KERB : KERB) : 0, t = palmTrunk(trunk, p.x, y, p.z, p.h, p.a, tier > 0 && i % 2 === 0), s = 0.9 + ((i * 37) % 10) / 42; tops.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(...t), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(p.a) * 0.12, p.a * 3, -Math.cos(p.a) * 0.12)), new THREE.Vector3(s, s, s)), v: i % V }); });
    const built = (this.group.children.find(c => c.name === 'town-ground') as THREE.Mesh).material as THREE.Material, g = trunk.build();
    for (const s of slice(g, trunk.marks, 40)) this.add(s, built, 'palm-trunks', 1, 400);
    for (let v = 0; v < V; v++) {
      const geo = [0, 1, 2].map(l => { const pl = new Plants(heightAt, 1, 360 + v); palmCrown(pl, v * 1.7 + 1, rich, l); return pl.build(); }), T = tops.filter(t => t.v === v);
      for (const t of T) this.crowns.push({ m: t.m, at: new THREE.Vector3().setFromMatrixPosition(t.m), v, l: 0 });
      for (const l of geo) { const make = (name: string) => { const m = new THREE.InstancedMesh(l, this.plant, T.length); m.name = name; m.frustumCulled = m.matrixAutoUpdate = m.castShadow = false; m.receiveShadow = tier > 0; m.count = 0; this.group.add(m); return m; }; this.tops.push({ main: make('palm'), near: make('palm-near') }); }
      if (tier) { const im = new THREE.InstancedMesh(geo[2], this.plant, T.length); T.forEach((t, i) => im.setMatrixAt(i, t.m)); im.computeBoundingSphere(); this.wide(im, 'palms-shade'); }
    }
    return { geo: g, marks: trunk.marks };
  }

  /** What each picture needs: the near shadows want small things close by, the far ones only what is big. */
  private pass = (w: Pass) => {
    if (!this.group.visible) return; const t = this.tier, lean = !!this.ctx.quality.beat, see = SEE[t] * (lean ? LEAN.see : 1) * Math.sqrt(lens.k), least = lean ? LEAN.near : NEAR[t];
    for (const p of this.parts) {
      const m = p.mesh, s = p.s;
      if (w === 'main') { m.visible = !(p.cast === 2) && p.n > 0; continue; }
      if (!(p.cast & (w === 'near' ? 1 : 2)) || (w === 'near' && p.n === 0)) { m.castShadow = false; continue; }
      const n = !s ? 1 : p.leaf ? (w === 'far' ? share(s, 0.3) : p.d * lens.k > 24 ? 0 : share(s, 0.6)) : upTo(s, w === 'far' ? FAR[t] : Math.max(least, p.d * see * (lean ? 2 : 1)));
      m.visible = m.castShadow = n > 0; if (s) s.geo.drawRange.count = n;
    }
    if (w === 'main') {
      // one batch for the palms in the picture, one for those whose shadow falls near the player
      const cam = this.ctx.camera, F = _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), S = _s; for (const q of this.tops) q.main.count = q.near.count = 0;
      for (const c of this.crowns) { const q = this.tops[c.v * 3 + c.l], d = c.at.distanceTo(cam.position); S.center.copy(c.at); S.radius = 5; if (F.intersectsSphere(S)) q.main.setMatrixAt(q.main.count++, c.m); if (d < [40, 38, 38][t]) q.near.setMatrixAt(q.near.count++, c.m); }
      for (const q of this.tops) { q.main.visible = q.main.count > 0; q.near.visible = false; if (q.main.count) q.main.instanceMatrix.needsUpdate = true; if (q.near.count) q.near.instanceMatrix.needsUpdate = true; }
    } else for (const q of this.tops) q.near.visible = q.near.castShadow = w === 'near' && q.near.count > 0;
  };

  /** The seafront once more, for the windows of a home whose room stands elsewhere: the same meshes in their own places, at the detail they need from x, y, z. Borrowed: leaves its parent when this town goes. */
  outlook(x: number, y: number, z: number, /** seen from a roof: the streets behind as well */ roof = false): THREE.Group {
    const g = new THREE.Group(), eye = new THREE.Vector3(x, y, z), t = this.tier; g.name = 'outlook'; this.lent.push(g);
    const put = (m: THREE.Mesh, order = 0) => { m.matrixAutoUpdate = false; m.receiveShadow = true; m.renderOrder = order; g.add(m); return m; };
    for (const p of this.parts) {
      const s = p.s, d = p.box.distanceToPoint(eye); if (!s || !roof && p.box.min.z > z - 0.5 && p.mesh.name !== 'house-far' || d > 90 || !LENT.test(p.mesh.name)) continue;
      if (p.mesh.name === 'house-far' && (d < 0.5 || d > (roof ? 75 : 45) || !roof && (p.box.min.z > z || p.box.max.z < z - 12))) continue;
      const n = p.leaf ? share(s, 0.6) : upTo(s, Math.max(0.02, d * SEE[t])); if (!n) continue; const strip = p.mesh.userData.strip as Strip | undefined; if (strip) { put(new THREE.Mesh(strip.piece(p.mesh, n), p.mesh.material)); continue; } put(new THREE.Mesh(s.geo, p.mesh.material)).onBeforeRender = () => { s.geo.drawRange.count = n; };
    }
    for (const c of this.group.children) if (c instanceof THREE.Mesh && (c.name === 'sea' || c.name === 'islands')) put(new THREE.Mesh(c.geometry, c.material), c.renderOrder);
    this.tops.forEach((q, i) => { const l = i % 3, list = this.crowns.filter(c => c.v === (i - l) / 3 && l === (c.at.distanceTo(eye) < 34 ? 1 : 2) && (roof || c.at.z < z) && c.at.distanceTo(eye) < 90); if (!list.length) return; const m = new THREE.InstancedMesh(q.main.geometry, this.plant, list.length); list.forEach((c, j) => m.setMatrixAt(j, c.m)); m.computeBoundingSphere(); put(m); });
    return g;
  }
  private lent: THREE.Group[] = [];

  /** Hide what is too far to matter. From inside the gardens the wood hides the whole town. */
  update() {
    const c = this.ctx.camera.position, away = ISLAND.on ? c.distanceTo(MIDDLE) > 900 : c.z > -12; this.group.visible = !away; if (away) return;
    this.lawn?.update();
    const t = this.tier, th = THIN[t], lean = !!this.ctx.quality.beat, see = SEE[t] * (lean ? LEAN.see : 1) * Math.sqrt(lens.k);
    for (const p of this.parts) { if (p.cast === 2) continue; p.d = p.box.distanceToPoint(c); const D = p.d * lens.k; p.n = (p.s && p.near < 300 ? D : p.d) >= p.near || D < p.from ? 0 : !p.s ? 1 : p.leaf ? share(p.s, 1 - (1 - th.to) * Math.min(1, Math.max(0, (D - th.a) / (th.b - th.a)))) : upTo(p.s, p.d * see * (p.mesh.name.startsWith('house') ? 0.72 * (lean ? thin(p.d, 1.4) : 1) : lean ? thin(p.d, 1.9) : 1)); } // window bars must hold across the plaza
    const near = [9, 20, 34][t], mid = [22, 40, 64][t]; for (const p of this.crowns) { const d = p.at.distanceTo(c); p.l = d < near ? 0 : d < mid ? 1 : 2; }
    this.pass('main');
  }
  dispose() { for (const g of this.lent) g.removeFromParent(); PASSES.delete(this.pass); this.lawn?.dispose(); this.lawn = undefined; this.group.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); if (o.name === 'signs' || o.name === 'mural') { (o.material as THREE.MeshStandardMaterial).map?.dispose(); (o.material as THREE.Material).dispose(); } if (o.name === 'sea' || o.name === 'fountain' || o.name === 'islands') (o.material as THREE.Material).dispose(); } }); this.group.removeFromParent(); this.group.clear(); this.parts = []; this.crowns = []; this.tops = []; }
}
