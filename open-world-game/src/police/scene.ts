/** What stands still: the lights and lines of the crossing, the camera on its pole, the station with its yard, and the cones and barriers of a roadblock. */
import * as THREE from 'three';
import { floorAt, heightAt } from '../core/ground.ts';
import { addFloor } from '../island/deck.ts';
import { roadAt } from '../island/plan.ts';
import { claim, dip } from '../island/squares.ts';
import type { Collider } from '../core/collide.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';
import { Signs, type Look } from '../town/signs.ts';
import { Lamps, trafficPost } from '../city/street.ts';
import { SCHOOL_ZEBRA } from '../life/ways.ts';
import { POSTS, STATION, stops, type Spot } from './place.ts';

const BLUE = 0x1d4fa8, CREAM = 0xf0dfae, WHITE = 0xf3f1e8, NAVY: Look = { bg: '#173f8a', ink: '#ffffff', sub: '#ffe08a', line: '#ffe08a' };
const sheet = (k: Kit, [x0, z0, x1, z1]: number[], y: number) => { const [a, b, c, d] = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].map(([x, z]) => k.v(x, y, z, 0, 1, 0, x, z)); k.quad(a, b, c, d); };
/** From the frame of the station into the world. */
export const there = (x: number, z: number) => { const s = Math.sin(STATION.rot), c = Math.cos(STATION.rot); return { x: STATION.x + x * c + z * s, z: STATION.z - x * s + z * c }; };
/** Concrete of the yard and its way out to the road, in the frame of the station; it follows the ground a little above it. */
const PAVED = [[4.75, -3.3, 12.45, 4.6], [6.6, 4.6, 12.2, 13.4]] as const, LIFT = 0.05;
const paved = (x: number, z: number) => { const s = Math.sin(STATION.rot), c = Math.cos(STATION.rot), dx = x - STATION.x, dz = z - STATION.z, u = dx * c - dz * s, v = dx * s + dz * c; return PAVED.some(([x0, z0, x1, z1]) => u >= x0 && u <= x1 && v >= z0 && v <= z1); };
{ // no trees, grass or land through house and yard; feet and wheels stand on the concrete
  const mid = there(8.6, 5), house = there(0, 1), angle = (-STATION.rot * 180) / Math.PI; claim({ ...mid, hx: 3.9, hz: 8.4, angle }); claim({ ...house, hx: 4.9, hz: 4.6, angle }); dip((x, z) => (paved(x, z) ? 0.2 : 0)); addFloor({ x0: mid.x - 10, z0: mid.z - 10, x1: mid.x + 10, z1: mid.z + 10 }, (x, z) => (paved(x, z) && !roadAt(x, z, 0.05) ? heightAt(x, z) + LIFT : -1e9));
}
/** Where the vehicle waits in the yard, nose to the road, and where one stands on foot. */
export const YARD: Spot = { ...there(10.6, 1.4), yaw: STATION.rot + Math.PI }, /** the lorry that fetches what is towed */ LORRY: Spot = { ...there(6.6, -0.35), yaw: STATION.rot + Math.PI }, DOOR: Spot = { ...there(0, 6.4), yaw: STATION.rot + Math.PI };
export function solids(): Collider[] {
  const b = (x: number, z: number, hx: number, hz: number, top?: number): Collider => ({ t: 'b', ...there(x, z), hx, hz, rot: STATION.rot, ...(top && { top }) }), S = STATION, X = S.w / 2, o: Collider[] = POSTS.map(p => ({ t: 'c', x: p.x, z: p.z, r: 0.2 }));
  o.push(b(0, 0, X, S.d / 2), b(-3.4, S.d / 2 + 1.9, 0.14, 0.14), b(3.4, S.d / 2 + 1.9, 0.14, 0.14), b(8.6, -3.2, 3.9, 0.06, 1), b(12.4, 0.6, 0.06, 3.8, 1)); return o;
}
function camera(k: Kit, arm: number) { k.mat(L.plain, WHITE, { rough: 0.6, weather: 1, vary: 0 }).box(0.16, 0.16, 0.42, -arm * 0.28, 6.86, 0.12, { b: 0.02 }); k.box(0.2, 0.02, 0.5, -arm * 0.28, 6.955, 0.16, { b: 0 }); k.mat(L.plain, 0x14171a, { rough: 0.2, weather: 0 }).cyl([-arm * 0.28, 6.86, 0.33], [-arm * 0.28, 6.86, 0.35], 0.06, 0.06, 14); k.mat(L.metal, 0xb9bcb8, { metal: 0.5 }).box(0.05, 0.3, 0.05, -arm * 0.28, 6.65, 0, { b: 0 }); }
function house(k: Kit, sg: Signs, fine: boolean) {
  const { w, d } = STATION, X = w / 2, Z = d / 2, H = 3.5, wall = () => k.mat(L.plaster, CREAM, { weather: 3 }), white = () => k.mat(L.plaster, WHITE, { weather: 2 }), blue = (r = 0.55) => k.mat(L.plain, BLUE, { rough: r, weather: 1, vary: 0.02 });
  k.mat(L.stone, 0xa9a296, { weather: 4 }).box(w + 0.5, 0.36, d + 0.5, 0, 0.1, 0, { b: 0.03 }); k.box(7.6, 0.26, 2.4, 0, 0.1, Z + 1.2, { b: 0.03 }); k.box(3.2, 0.14, 0.4, 0, 0.05, Z + 2.55, { b: 0.02 });
  wall().box(w, H, d, 0, 0.28 + H / 2, 0, { b: 0.02 }); k.mat(L.granite, 0x7e8893, { weather: 1 }).box(w + 0.04, 0.7, d + 0.04, 0, 0.6, 0, { b: 0.01 }); white().box(w + 0.7, 0.22, d + 0.7, 0, H + 0.35, 0, { b: 0.04 }); wall().box(w + 0.1, 0.62, 0.16, 0, H + 0.75, Z + 0.1, { b: 0.02 }); for (const s of [-1, 1]) k.box(0.16, 0.5, d, s * (X - 0.02), H + 0.7, 0, { b: 0.02 }); white().box(w + 0.3, 0.09, 0.3, 0, H + 1.1, Z + 0.1, { b: 0.02 });
  // porch on two round columns, blue board above it
  white().box(7.8, 0.2, 2.5, 0, 3.1, Z + 1.2, { b: 0.04 }); for (const s of [-3.4, 3.4]) { k.cyl([s, 0.2, Z + 1.9], [s, 3.02, Z + 1.9], 0.13, 0.12, fine ? 18 : 8); k.box(0.36, 0.16, 0.36, s, 0.28, Z + 1.9, { b: 0.02 }); k.box(0.34, 0.12, 0.34, s, 2.96, Z + 1.9, { b: 0.02 }); }
  blue().box(6.4, 0.92, 0.1, 0, 3.72, Z + 2.36, { b: 0.02 }); sg.face(k, 6.26, 0.8, 0, 3.72, Z + 2.415, 'CÔNG AN PHƯỜNG POLLAN', 'Vì bình yên của mọi nhà', NAVY);
  // double glass door, windows with blue frames and white bars, a lamp, a bench, two pots
  const glass = () => k.mat(L.plain, 0x24343c, { rough: 0.12, weather: 0, vary: 0 }), pane = (x: number, y: number, ww: number, hh: number) => { blue(0.45).box(ww + 0.16, hh + 0.16, 0.1, x, y, Z + 0.01, { b: 0.015 }); glass().box(ww, hh, 0.02, x, y, Z + 0.062, { b: 0 }); };
  pane(0, 1.42, 1.7, 2.16); blue(0.45); k.box(0.07, 2.16, 0.05, 0, 1.42, Z + 0.08, { b: 0.01 }); k.mat(L.metal, 0xc9ccca, { metal: 0.7, rough: 0.35 }); for (const s of [-0.12, 0.12]) k.cyl([s, 1.1, Z + 0.13], [s, 1.7, Z + 0.13], 0.014, 0.014, 8);
  for (const s of [-3, 3]) { pane(s, 1.75, 1.5, 1.3); if (fine) { k.mat(L.plain, WHITE, { rough: 0.5 }); for (let i = -3; i <= 3; i++) k.box(0.018, 1.3, 0.018, s + i * 0.21, 1.75, Z + 0.1, { b: 0 }); blue(0.45).box(0.05, 1.3, 0.04, s, 1.75, Z + 0.08, { b: 0 }); } white().box(1.8, 0.07, 0.24, s, 0.99, Z + 0.1, { b: 0.015 }); }
  sg.face(k, 0.9, 0.42, 1.55, 1.9, Z + 0.03, 'Tiếp dân', '7:00 đến 17:00', NAVY);
  k.mat(L.wood, 0x8a5a34, { weather: 1 }).box(1.7, 0.05, 0.4, -2.3, 0.72, Z + 0.55, { b: 0.015 }); k.mat(L.metal, 0x3a4046, { metal: 0.4 }); for (const s of [-0.7, 0.7]) k.box(0.05, 0.46, 0.34, -2.3 + s, 0.47, Z + 0.55, { b: 0.01 });
  for (const s of [-3.9, 3.9]) { k.mat(L.plain, 0x8f3f2c, { rough: 0.8, weather: 2 }).cyl([s, 0.2, Z + 0.7], [s, 0.68, Z + 0.7], 0.2, 0.27, 14); k.mat(L.leafy, 0x4f8a3c, { rough: 0.9 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; k.beam([s, 0.66, Z + 0.7], [s + Math.cos(a) * 0.3, 1.25 + 0.1 * (i % 3), Z + 0.7 + Math.sin(a) * 0.26], 0.1, 0.012, { b: 0 }); } }
  // the yard: slab, white bays, low fence in blue and white, a barrier that stands open, its board
  const base = floorAt(STATION.x, STATION.z), up = (x: number, z: number, more = 0) => { const p = there(x, z); return heightAt(p.x, p.z) - base + (roadAt(p.x, p.z, 0.05) ? -0.04 : LIFT + more); }, lay = (x0: number, z0: number, x1: number, z1: number, more: number) => { const n = Math.max(1, Math.round((x1 - x0) / 0.8)), m = Math.max(1, Math.round((z1 - z0) / 0.8)), at = (i: number, j: number) => { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / m; return k.v(x, up(x, z, more), z, 0, 1, 0, x, z); }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j + 1), d = at(i + 1, j); k.quad(a, b, c, d); } };
  k.mat(L.concrete, 0xb4b0a6, { weather: 3 }); for (const [a, b, c, d] of PAVED) lay(a, b, c, d, 0); k.mat(L.paint, WHITE, { weather: 1 }); for (let i = 0; i <= 3; i++) lay(5.6 + i * 2 - 0.04, -2.9, 5.6 + i * 2 + 0.04, 2.6, 0.012);
  const rail = (x0: number, z0: number, x1: number, z1: number) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.3)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n, y = up(x, z); (i % 2 ? blue() : k.mat(L.plain, WHITE, { rough: 0.6, weather: 2 })).cyl([x, y - 0.1, z], [x, y + 0.95, z], 0.045, 0.045, 8); } k.mat(L.plain, WHITE, { rough: 0.6, weather: 2 }); for (const y of [0.45, 0.9]) k.beam([x0, y + up(x0, z0), z0], [x1, y + up(x1, z1), z1], 0.05, 0.05, { b: 0 }); }; rail(4.8, -3.25, 12.4, -3.25); rail(12.4, -3.25, 12.4, 4.4);
  const g = up(12.1, 4.7); k.mat(L.plain, 0xd8a32a, { rough: 0.6 }).box(0.3, 1, 0.3, 12.1, g + 0.45, 4.7, { b: 0.03 }); k.beam([12.1, g + 0.9, 4.7], [11.6, g + 4.35, 4.7], 0.07, 0.07, { b: 0 }); sg.face(k, 1.7, 0.5, 8.6, up(8.6, -3.17) + 0.66, -3.17, 'Bãi giữ xe', 'Nộp phạt xong nhận xe liền', NAVY);
}
export function cone(k: Kit) { k.mat(L.plain, 0x26282b, { rough: 0.9 }).box(0.36, 0.035, 0.36, 0, 0.018, 0, { b: 0.01 }); k.mat(L.plain, 0xf0561c, { rough: 0.6 }).cyl([0, 0.03, 0], [0, 0.7, 0], 0.135, 0.03, 16); k.mat(L.plain, 0xf6f6f2, { rough: 0.4 }).cyl([0, 0.3, 0], [0, 0.46, 0], 0.1, 0.076, 16, false); }
export function barrier(k: Kit) { for (const s of [-0.8, 0.8]) { k.mat(L.metal, 0x9a9d9a, { metal: 0.4 }).beam([s, 0, 0.3], [s, 1.02, 0], 0.05, 0.05, { b: 0 }); k.beam([s, 0, -0.3], [s, 1.02, 0], 0.05, 0.05, { b: 0 }); } for (const y of [0.52, 0.9]) for (let i = 0; i < 8; i++) k.mat(L.plain, i % 2 ? 0xf4f3ee : 0xcf2f24, { rough: 0.5 }).box(0.25, 0.2, 0.035, -0.875 + i * 0.25, y, 0, { b: 0 }); }

export class Still {
  readonly root = new THREE.Group(); readonly lamps: Lamps; private signs?: THREE.Mesh; private own: THREE.BufferGeometry[] = []; /** cones and barriers, shown where they are needed */ readonly cones: THREE.InstancedMesh; readonly bars: THREE.InstancedMesh; private built: THREE.Material;
  constructor(time: { value: number }, built: THREE.Material, detail: number) {
    this.built = built; this.root.name = 'police'; this.lamps = new Lamps(time, POSTS.map(p => ({ ...p, y: floorAt(p.x, p.z) }))); const kit = () => new Kit(() => 0, detail, 9), mk = (f: (k: Kit) => void, n: number) => { const k = kit(); f(k); const g = k.build(); this.own.push(g); const m = new THREE.InstancedMesh(g, built, n); m.count = 0; m.castShadow = true; m.frustumCulled = false; return m; };
    this.cones = mk(cone, 8); this.bars = mk(barrier, 3); this.root.add(this.lamps.mesh, this.cones, this.bars);
  }
  async build(detail: number, aniso: number) {
    const sg = new Signs(1024, 1), k = new Kit(() => 0, detail, 9), fine = detail > 0.6;
    for (const p of POSTS) { k.push(p.x, floorAt(p.x, p.z), p.z, p.rot); trafficPost(k, p.arm, fine); camera(k, p.arm ?? 5.2); k.pop(); }
    k.mat(L.paint, 0xf4f1ea, { weather: 1, vary: 0.04 }); for (const s of stops()) if (s.town) { const e = Math.abs(s.dx) > 0.7, x = s.x + s.dx * 0.5, z = s.z + s.dz * 0.5; sheet(k, e ? [x - 0.2, z - 1.45, x + 0.2, z + 1.45] : [x - 1.45, z - 0.2, x + 1.45, z + 0.2], floorAt(x, z) + 0.014); }
    { const c = SCHOOL_ZEBRA; for (let i = 0; i < 7; i++) { const z = c.z - 3 + i, y = floorAt(c.x, z) + 0.014; sheet(k, [c.x - c.half, z - 0.25, c.x + c.half, z + 0.25], y); } for (const [s, z] of [[-1, c.z + 1.8], [1, c.z - 1.8]]) sheet(k, [c.x + s * 3.2 - 0.18, z - 1.5, c.x + s * 3.2 + 0.18, z + 1.5], floorAt(c.x, z) + 0.014); }
    k.push(STATION.x, floorAt(STATION.x, STATION.z), STATION.z, STATION.rot); house(k, sg, fine); k.pop(); const g = k.build(), m = new THREE.Mesh(g, this.built); m.name = 'police built'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.own.push(g); this.signs = await sg.build(aniso); this.root.add(m, this.signs);
  }
  dispose() { this.lamps.dispose(); for (const g of this.own) g.dispose(); this.cones.dispose(); this.bars.dispose(); if (this.signs) { const m = this.signs.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.dispose(); this.signs.geometry.dispose(); } this.root.removeFromParent(); }
}
