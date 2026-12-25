/** The town of Bến Nắng. Built once at the start, split by district; each district is only drawn when it can be seen. */
import * as THREE from 'three';
import { BUILDINGS, ITEMS, KERB, PALMS, type Zone } from '../core/town.ts';
import { heightAt } from '../core/ground.ts';
import type { Ctx } from '../core/types.ts';
import { rng } from '../core/noise.ts';
import { Kit } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { glassMaterial, plantMaterial } from '../world/materials.ts';
import { house, type Out } from './house.ts';
import { item, palmCrown, palmTrunk, fishingBoat } from './bits.ts';
import { beds, bougain, entrance, garden, lights, market, paving, plaza, roads, seafront, walls } from './streets.ts';
import { buildSea, islands } from './sea.ts';
import { Signs } from './signs.ts';
import { mural } from './mural.ts';
import { Lawn } from './lawn.ts';
import { pits } from './pits.ts';
import { fronts } from './fronts.ts';
import { showroom } from './showroom.ts';
import { borders, ground, shore, trade } from './wear.ts';

const ZONES: Zone[] = ['green', 'plaza', 'west', 'east', 'front'];
/** Drawn between `from` and `near` metres away. */
interface Part { mesh: THREE.Object3D; near: number; from?: number; /** too small to be missed in the far shadows */ shy?: boolean; box: THREE.Box3 }
const pause = () => new Promise<void>(r => setTimeout(r));

export class Town {
  readonly group = new THREE.Group();
  private parts: Part[] = [];
  private ctx: Ctx;
  private plant: THREE.MeshStandardMaterial;
  private glass = glassMaterial();
  private lawn?: Lawn; private floor?: Plants;
  constructor(ctx: Ctx) { this.ctx = ctx; this.group.name = 'town'; this.plant = plantMaterial(ctx); }

  /** `tier` 0 phones, 1 medium, 2 high. */
  async build(built: THREE.Material, tier: number, step: (p: number) => void) {
    const detail = [0.45, 0.8, 1][tier], dens = [0.16, 0.55, 1][tier], g = heightAt, ctx = this.ctx;
    const K = (seed: number, d = detail) => new Kit(g, d, seed), sg = new Signs(tier ? 4096 : 2048), base = K(301), gl = K(302);
    const Z = Object.fromEntries(ZONES.map((z, i) => [z, { k: K(310 + i), f: K(320 + i), pl: new Plants(g, dens, 330 + i) }])) as Record<Zone, { k: Kit; f: Kit; pl: Plants }>;
    const houses: { b: (typeof BUILDINGS)[number]; near: Kit; far: Kit; pl: Plants }[] = [];
    const jobs: (() => void)[] = [
      () => { roads(base); paving(base); pits(base); }, () => { plaza(Z.plaza.k, Z.plaza.f, Z.plaza.pl, sg); beds(Z.plaza.k, Z.plaza.pl, 'plaza'); },
      () => { market(Z.east.k, Z.east.f, Z.east.pl); beds(Z.east.k, Z.east.pl, 'east'); walls(Z.east.k, Z.east.pl, 'east'); }, () => { beds(Z.west.k, Z.west.pl, 'west'); walls(Z.west.k, Z.west.pl, 'west'); },
      () => seafront(Z.front.k, Z.front.f), () => { entrance(Z.green.k, Z.green.f, Z.green.pl, sg); },
      // every house stands on its own, with a lighter twin that takes over at a distance
      ...BUILDINGS.map((b, i) => () => {
        const near = K(400 + i), far = K(400 + i), pl = new Plants(g, dens, 440 + i); near.lean = far.lean = far.far = true;
        for (const k of [near, far]) { const o: Out = k === near ? { k, f: Z[b.zone].f, gl, pl, sg } : { k, f: K(1), gl: K(1), pl: new Plants(g, 0.01, 1), sg: new Signs(4096) }; house(o, b); if (b.zone === 'green') garden(k, o.pl, b); }
        houses.push({ b, near, far, pl });
      }),
      ...ZONES.map(z => () => { for (const i of ITEMS) if (i.zone === z) item(Z[z].k, Z[z].f, Z[z].pl, sg, i, i.z < -143.6 ? heightAt(i.x, i.z) - 0.04 : z === 'green' && !(i.kind === 'lamp') ? heightAt(i.x, i.z) : KERB); }),
      () => this.dress(Z),
      () => showroom(Z.east.k, Z.east.f, gl, Z.east.pl, sg),
      ...(tier > 1 ? [() => fronts(Z), () => ground(Z, this.floor = new Plants(g, 1, 777)), () => trade(Z), () => shore(Z), () => borders(Z)] : []),
    ];
    for (let i = 0; i < jobs.length; i++) { jobs[i](); step((i / jobs.length) * 0.85); await pause(); }
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, name: string, cast: boolean, near: number) => {
      const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; if (!geo.boundingBox) geo.computeBoundingBox(); this.group.add(m); this.parts.push({ mesh: m, near, shy: cast && tier > 1 && near < 200 && name !== 'house' && !name.startsWith('house-f'), box: geo.boundingBox! }); return m;
    };
    add(base.build(), built, 'town-ground', false, 400);
    for (const z of ZONES) { const p = Z[z]; add(p.k.build(), built, `town-${z}`, true, 400); if (p.f.n) add(p.f.build(), built, `town-${z}-small`, tier > 0, [34, 60, 75][tier]); if (p.pl.n) add(p.pl.build(), this.plant, `town-${z}-plants`, tier > 1, [46, 80, 95][tier]); await pause(); }
    if (this.floor) { add(this.floor.build(), this.plant, 'litter', false, 70); this.floor = undefined; }
    const swap = [16, 24, 34][tier];
    for (const h of houses) {
      const m = add(h.near.build(), built, 'house', true, swap), i = this.parts.length - 1; add(h.far.build(), built, 'house-far', true, 400); this.parts[i + 1].box = this.parts[i].box; this.parts[i + 1].from = swap; m.name = `house-${h.b.seed}`;
      if (h.pl.n) add(h.pl.build(), this.plant, 'house-plants', tier > 1, [46, 80, 95][tier]); await pause();
    }
    add(gl.build(), this.glass, 'town-glass', false, [60, 120, 200][tier]).renderOrder = 2;
    const s = await sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())); this.group.add(s); this.parts.push({ mesh: s, near: 160, box: (s.geometry.computeBoundingBox(), s.geometry.boundingBox!) });
    const art = mural(tier ? 1024 : 512, Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())); if (art) { this.group.add(art); this.parts.push({ mesh: art, near: 200, box: new THREE.Box3().setFromObject(art) }); }
    this.palms(tier); step(0.95); await pause();
    const sea = buildSea(ctx, tier === 0); this.group.add(sea); this.parts.push({ mesh: sea, near: 1e4, box: new THREE.Box3() });
    const far = islands(tier === 0); this.group.add(far); this.parts.push({ mesh: far, near: 1e4, box: new THREE.Box3() });
    if (tier > 1) { this.lawn = new Lawn(ctx); this.group.add(this.lawn.group); }
    ctx.scene.add(this.group); step(1);
  }

  /** Strings of lights, lanterns over the street, creepers on the fronts, boats on the water. */
  private dress(Z: Record<Zone, { k: Kit; f: Kit; pl: Plants }>) {
    const { west, plaza: pz, east, front } = Z, r = rng(88);
    for (let i = 0; i < 7; i++) { const x = -23.4 - i * 5.6, y = 5.3 + (i % 2) * 0.25; lights(west.f, [x, y, -95.5], [x - 0.9, y, -88.5], 0.55, 0.4, 5); }
    for (let i = 0; i < 6; i++) { const x = 25.6 + i * 6.2; lights(east.f, [x, 5.6, -95.5], [x + 0.6, 3.24, -89.3], 0.5, 0.42); }
    for (const [a, b] of [[[-15.6, 4.6, -107.5], [-10.6, 5.4, -94.6]], [[-8, 4.8, -107.5], [-10.4, 5.4, -94.6]], [[8, 4.8, -107.5], [11.6, 5.2, -97.6]], [[15.6, 4.6, -107.5], [11.8, 5.2, -97.6]], [[-4.4, 5.6, -107.8], [4.4, 5.6, -107.8]]] as [number, number, number][][]) lights(pz.f, a as [number, number, number], b as [number, number, number], 0.5, 0.42);
    for (const [x, y, w, h, z, nz, c, p] of [[-19, 0.2, 0.9, 5.6, -107.55, 1, 0xd9307a, 'plaza'], [19.2, 0.2, 0.9, 4.8, -107.55, 1, 0xe0559a, 'plaza'], [-30.3, 0.2, 0.8, 5.4, -95.55, 1, 0xd9307a, 'west'], [-47.7, 0.2, 0.9, 5.2, -95.55, 1, 0xe8603a, 'west'], [-41.9, 0.2, 0.8, 5.4, -88.45, -1, 0xd9307a, 'west'], [36, 0.2, 0.7, 5.0, -95.55, 1, 0xd9307a, 'east'], [-24.6, 0.2, 0.9, 5.2, -126.85, -1, 0xd9307a, 'front'], [33.8, 0.2, 0.8, 5.2, -126.85, -1, 0xe0559a, 'front']] as [number, number, number, number, number, number, number, Zone][]) { bougain(Z[p].pl, x, KERB + y, z, w, h, nz, c, Math.round(x * 3 + 200)); bougain(Z[p].pl, x + (x < 0 ? 0.5 : -0.5), KERB + y + h * 0.66, z, w * 2.4, h * 0.34, nz, c, Math.round(x * 5 + 300)); }
    for (const [x, z, a, c] of [[20, -196, 0.5, 0x2f7fa6], [47, -189, 2.5, 0xc9503a], [56, -214, 1.1, 0x3f8a5a], [4, -222, 2.9, 0xe0a33a], [-34, -206, 0.2, 0x2f7fa6]]) { front.k.push(x, -2.35, z, a); fishingBoat(front.k, c); front.k.pop(); }
    // long grass on the green and at the edge of the sand
    const pl = Z.green.pl, cols = [GREEN.mid, GREEN.fresh, GREEN.olive];
    for (let i = pl.count(620); i--;) { const x = -72 + r() * 144, z = -57 - r() * r() * 8.6; if (Math.abs(x) < 5.4 || BUILDINGS.some(b => b.zone === 'green' && Math.abs(x - b.x) < b.w / 2 + 0.5 && z < -59.9 + 0.1 && z > -64)) continue; pl.tuft(x, z, 0.12 + r() * 0.22 + (z > -57.6 ? 0.25 : 0), 14, cols, { y: heightAt(x, z), wid: 0.014, spread: 0.22, tilt: 0.55, sway: 0.2 }); }
    for (let i = front.pl.count(150); i--;) { const x = -71 + r() * 142, z = -144.3 - r() * r() * 3.2; if (Math.abs(x - 34) < 2.4 || [-48, -16, 14, 54].some(s => Math.abs(x - s) < 2.5)) continue; front.pl.tuft(x, z, 0.35 + r() * 0.5, 18, [0x9aa860, 0xb5b070, GREEN.olive], { y: heightAt(x, z), wid: 0.013, spread: 0.2, tilt: 0.6, sway: 0.35 }); }
  }

  private palms(tier: number) {
    const trunk = new Kit(heightAt, [0.5, 0.9, 1][tier], 351), rich = [0.42, 0.75, 1][tier], V = 3, tops: { m: THREE.Matrix4; v: number; north: boolean }[] = [];
    PALMS.forEach((p, i) => { const y = p.z < -143.6 ? heightAt(p.x, p.z) : p.z < -76 || p.z < -66.6 ? (Math.abs(p.x) > 62 && p.z > -137 ? KERB : p.z < -76 ? KERB : KERB) : 0, t = palmTrunk(trunk, p.x, y, p.z, p.h, p.a, tier > 0 && i % 2 === 0), s = 0.9 + ((i * 37) % 10) / 42; tops.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(...t), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(p.a) * 0.12, p.a * 3, -Math.cos(p.a) * 0.12)), new THREE.Vector3(s, s, s)), v: i % V, north: p.z < -120 }); });
    const built = (this.group.children.find(c => c.name === 'town-ground') as THREE.Mesh).material as THREE.Material, tm = new THREE.Mesh(trunk.build(), built); tm.name = 'palm-trunks'; tm.castShadow = tm.receiveShadow = true; tm.matrixAutoUpdate = false; this.group.add(tm); this.parts.push({ mesh: tm, near: 400, box: tm.geometry.boundingBox! });
    for (let v = 0; v < V; v++) { const pl = new Plants(heightAt, 1, 360 + v); palmCrown(pl, v * 1.7 + 1, rich); const geo = pl.build();
      for (const north of [false, true]) { const T = tops.filter(t => t.v === v && t.north === north); if (!T.length) continue; const im = new THREE.InstancedMesh(geo, this.plant, T.length); T.forEach((t, i) => im.setMatrixAt(i, t.m)); im.computeBoundingSphere(); im.name = 'palms'; im.castShadow = true; im.receiveShadow = tier > 0; im.matrixAutoUpdate = false; this.group.add(im); const box = new THREE.Box3().setFromPoints(T.map(t => new THREE.Vector3().setFromMatrixPosition(t.m))).expandByScalar(4); this.parts.push({ mesh: im, near: 400, box }); } }
  }

  /** Hide what is too far to matter. From inside the gardens the wood hides the whole town. */
  update() {
    const c = this.ctx.camera.position, away = c.z > -12; this.group.visible = !away; if (away) return;
    this.lawn?.update();
    for (const p of this.parts) { const d = p.near > 5000 ? 0 : p.box.distanceToPoint(c); p.mesh.visible = d < p.near && d >= (p.from ?? 0); if (p.shy) p.mesh.castShadow = d < 26; }
  }
  dispose() { this.lawn?.dispose(); this.lawn = undefined; this.group.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); if (o.name === 'signs' || o.name === 'mural') { (o.material as THREE.MeshStandardMaterial).map?.dispose(); (o.material as THREE.Material).dispose(); } if (o.name === 'sea' || o.name === 'islands') (o.material as THREE.Material).dispose(); } }); this.group.removeFromParent(); this.group.clear(); this.parts = []; }
}
