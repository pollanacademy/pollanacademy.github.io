// The showroom in the real town, for as long as town/index.ts does not build it itself. &cars parks the finished models.
import * as THREE from 'three';
import './world.ts';
import { SHOWROOM } from '../src/core/town.ts';
import { heightAt } from '../src/core/ground.ts';
import { Signs } from '../src/town/signs.ts';
import { showroom } from '../src/town/showroom.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import type { World } from '../src/world/index.ts';
const w = window as unknown as { __world: World; __ready: boolean };
const q = new URLSearchParams(location.search), d = Number(q.get('detail') ?? 1);
let scene: THREE.Object3D | null = null; const by = new Map<string, THREE.Mesh>();
for (const v of Object.values(w.__world as unknown as Record<string, unknown>)) if (v && typeof v === 'object' && 'scene' in v) scene = (v as { scene: THREE.Scene }).scene;
scene!.traverse(o => { if (o instanceof THREE.Mesh && !by.has(o.name)) by.set(o.name, o); });
if (!by.has('showroom') && !q.has('wired')) {
  const K = (s: number) => new Kit(heightAt, d, s), k = K(1), f = K(2), gl = K(3), pl = new Plants(heightAt, d, 4), sg = new Signs(4096); const t = performance.now(); showroom(k, f, gl, pl, sg);
  console.warn('SHOWROOM', Math.round(performance.now() - t), 'ms');
  const add = (g: THREE.BufferGeometry, m: THREE.Material, cast: boolean) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; scene!.add(o); console.warn('tris', g.index!.count / 3); return o; };
  const M = (n: string) => by.get(n)!.material as THREE.Material; add(k.build(), M('town-ground'), true); add(f.build(), M('town-ground'), true); add(pl.build(), M('house-plants'), true); add(gl.build(), M('town-glass'), false).renderOrder = 2; scene!.add(await sg.build(8));
}
if (q.has('cars')) for (const [id, b] of Object.entries(BUILD)) { const m = new Model(shape(b!.make(d)), b!.wheels, b!.radius, true), at = SHOWROOM.display[id as 'huracan'], c = VEHICLES[id as 'huracan'].paints[0]; m.paint(c.body, c.accent); m.root.position.set(at.x, 0.14 + at.y, at.z); m.root.rotation.y = at.yaw; scene!.add(m.root); }
w.__ready = true;
