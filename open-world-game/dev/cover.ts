// Takes the layers of the loading screen's picture from the game itself. Driven by dev/cover.mjs.
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { World } from '../src/world/index.ts';
import { Environment } from '../src/env/index.ts';
import { Plants } from '../src/world/plants.ts';
import { plantMaterial } from '../src/world/materials.ts';
import { palmCrown } from '../src/town/bits.ts';
import { floorAt } from '../src/core/ground.ts';
import { type Item, ITEMS, KERB, PROM, STAIR_RUN, STAIR_W, STAIRS } from '../src/core/town.ts';
import { L } from '../src/world/bake.ts';
import { Kit } from '../src/world/kit.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

const { ctx } = stage({ ground: false, light: false });
(ITEMS as Item[]).splice(ITEMS.findIndex(i => i.kind === 'bench' && i.x === -56 && i.z < -141), 1); // stands right under the lens
const { scene, camera, renderer } = ctx, world = new World(ctx), env = new Environment(ctx);
await world.init(); await env.init();
const sky = env.group.children.find(o => o.name === 'sky') as THREE.Mesh;
const flat = (v: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.BackSide, depthWrite: false, fog: false });
const plain = { black: flat(0), grey: flat(0.45) };
const wall = new THREE.Mesh(new THREE.SphereGeometry(550, 32, 16), plain.black); wall.name = 'wall'; wall.frustumCulled = false; wall.renderOrder = 1000; scene.add(wall);
const pl = new Plants(() => 0, 1, 371); palmCrown(pl, 2.7, 1);
const frond = new THREE.Mesh(pl.build(), plantMaterial(ctx)); frond.visible = false; frond.receiveShadow = false; scene.add(frond);

// The vehicles of the picture, standing as the game leaves them. One the game has not got is left out.
interface Thing { id: string; x: number; z: number; yaw: number; body: number; accent: number; steer?: number; lamps?: number }
const cast: THREE.Object3D[] = [];
const park = (list: Thing[]) => {
  for (const o of cast.splice(0)) o.removeFromParent();
  for (const t of list) {
    const b = BUILD[t.id as VehicleId]; if (!b) { console.error('no such vehicle', t.id); continue; }
    const m = new Model(shape(b.make(1)), b.wheels, b.radius, true), bike = b.wheels.length === 2; m.paint(t.body, t.accent); m.tilt.rotation.set(0, 0, bike ? 0.13 : 0, 'YXZ'); m.stand(1);
    if (t.lamps) m.lamps({ head: t.lamps }); m.root.position.set(t.x, floorAt(t.x, t.z), t.z); m.root.rotation.y = t.yaw; m.pose(t.steer ?? (bike ? 0.35 : 0), 0.4, b.ratio); m.root.traverse(o => { if (o instanceof THREE.LOD) o.autoUpdate = false; }); scene.add(m.root); cast.push(m.root);
  }
};
// Close to the lens the sea wall shows how few corners it has: finely turned balusters over the plain ones, and bowls of flowers over the balls.
{
  const k = new Kit(() => 0, 1, 77), pots = new Plants(() => 0, 4, 78), z = PROM.z0; k.mat(L.stone, 0xeee3d0, { weather: 5 });
  const turned: [number, number][] = [[0.088, 0.12], [0.088, 0.145], [0.078, 0.152], [0.084, 0.165], [0.078, 0.18], [0.062, 0.2], [0.064, 0.225], [0.078, 0.27], [0.095, 0.32], [0.103, 0.375], [0.1, 0.42], [0.088, 0.48], [0.072, 0.55], [0.058, 0.61], [0.054, 0.635], [0.066, 0.645], [0.07, 0.66], [0.064, 0.675], [0.066, 0.7], [0.078, 0.73], [0.088, 0.76], [0.088, 0.86]];
  let x0 = PROM.x0; for (const s of STAIRS.slice(0, 2)) { const a = s - STAIR_W / 2, l = a - x0, n = Math.round(l / 0.3); for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) / n) * l; if (x < -57 || x > -36) continue; if (i % 12) k.lathe(turned, 24, x, KERB, z); else { k.box(0.38, 0.09, 0.4, x, KERB + 0.16, z, { b: 0.02 }); k.box(0.38, 0.05, 0.4, x, KERB + 0.83, z, { b: 0.018 }); } } k.box(l - 0.02, 0.035, 0.4, x0 + l / 2, KERB + 0.992, z, { b: 0.015 }); x0 = s + STAIR_W / 2; }
  for (const s of STAIRS.slice(0, 2)) for (const q of [-1, 1]) {
    const x = s + q * (STAIR_W / 2 + 0.12), w = z - STAIR_RUN - 0.1, y = -0.17; k.box(0.5, 0.07, 0.5, x, y + 0.01, w, { b: 0.02 });
    k.lathe([[0.001, 0.02], [0.17, 0.02], [0.17, 0.045], [0.152, 0.055], [0.158, 0.072], [0.188, 0.1], [0.212, 0.14], [0.236, 0.2], [0.249, 0.27], [0.251, 0.35], [0.243, 0.41], [0.262, 0.425], [0.268, 0.445], [0.26, 0.465], [0.225, 0.465], [0.215, 0.44], [0.001, 0.43]], 36, x, y, w);
    pots.geranium(x, y + 0.43, w, 0.25, q > 0 ? 0xd0356a : 0xe85a4a, 0.2); pots.geranium(x + 0.06, y + 0.5, w - 0.04, 0.2, 0xf3ebe4, 0);
  }
  for (const [x, c] of [[-55.2, 0xd0356a], [-51.6, 0xe85a4a]]) pots.geranium(x, KERB + 1.12, z, 0.18, c);
  const g = new THREE.Mesh(k.build(), world.built), f = new THREE.Mesh(pots.build(), plantMaterial(ctx)); g.castShadow = g.receiveShadow = f.castShadow = f.receiveShadow = true; scene.add(g, f);
}

interface Shot { w: number; h: number; pos: number[]; at: number[]; fov: number; show: 'all' | 'sky' | 'frond'; back: 'sky' | 'black' | 'grey'; frond?: number[]; things?: Thing[] }
const shoot = (s: Shot) => {
  if (s.things) park(s.things);
  env.resize(s.w, s.h); camera.fov = s.fov; camera.position.set(s.pos[0], s.pos[1], s.pos[2]); camera.lookAt(s.at[0], s.at[1], s.at[2]); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  ctx.uniforms.uTime.value = 12; ctx.uniforms.uPlayer.value.set(0, -50, 0); world.update(0); env.update(0);
  // the game's own sky, or a flat wall behind everything to tell what is see-through
  sky.visible = s.back === 'sky'; wall.visible = !sky.visible; if (s.back !== 'sky') wall.material = plain[s.back]; wall.position.copy(camera.position); wall.updateMatrixWorld(true);
  const all = s.show === 'all'; for (const o of scene.children) if (o !== env.group && o !== frond && o !== wall && !(o as THREE.Light).isLight && !(o as THREE.Camera).isCamera && !o.children.some(c => (c as THREE.Light).isLight)) o.visible = all;
  for (const o of env.group.children) if (o !== sky && !(o as THREE.Light).isLight) o.visible = all && o.name !== 'drifting-leaves';
  frond.visible = s.show === 'frond'; if (s.frond) { const [x, y, z, rx, ry, rz, k] = s.frond; frond.position.set(x, y, z); frond.rotation.set(rx, ry, rz); frond.scale.setScalar(k); frond.updateMatrixWorld(true); }
  env.render(0.016); return renderer.domElement.toDataURL('image/png');
};
Object.assign(window, { __shoot: shoot });
