// Takes the layers of the loading screen's picture from the game itself. Driven by dev/cover.mjs.
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { World } from '../src/world/index.ts';
import { Environment } from '../src/env/index.ts';
import { Plants } from '../src/world/plants.ts';
import { plantMaterial } from '../src/world/materials.ts';
import { palmCrown } from '../src/town/bits.ts';

const { ctx } = stage({ ground: false, light: false });
const { scene, camera, renderer } = ctx, world = new World(ctx), env = new Environment(ctx);
await world.init(); await env.init();
const sky = env.group.children.find(o => o.name === 'sky') as THREE.Mesh;
const flat = (v: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.BackSide, depthWrite: false, fog: false });
const plain = { black: flat(0), grey: flat(0.45) };
const wall = new THREE.Mesh(new THREE.SphereGeometry(550, 32, 16), plain.black); wall.name = 'wall'; wall.frustumCulled = false; wall.renderOrder = 1000; scene.add(wall);
const pl = new Plants(() => 0, 1, 371); palmCrown(pl, 2.7, 1);
const frond = new THREE.Mesh(pl.build(), plantMaterial(ctx)); frond.visible = false; frond.receiveShadow = false; scene.add(frond);

interface Shot { w: number; h: number; pos: number[]; at: number[]; fov: number; show: 'all' | 'sky' | 'frond'; back: 'sky' | 'black' | 'grey'; frond?: number[] }
const shoot = (s: Shot) => {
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
