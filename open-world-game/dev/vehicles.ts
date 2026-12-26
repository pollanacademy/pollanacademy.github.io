// Vehicle bench: one model on plain asphalt under the game's own sky and sun. Driven by dev/vehicles.mjs.
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Post } from '../src/env/post.ts';
import { Sky } from '../src/env/sky.ts';
import { Sun } from '../src/env/sun.ts';
import { patchChunks, SUN_DIR, SUN_COLOR, SUN_INTENSITY } from '../src/env/atmosphere.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

patchChunks();
const { ctx } = stage({ ground: false, light: false }), { scene, camera, renderer: r } = ctx, q = ctx.quality;
r.toneMapping = THREE.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const sky = new Sky(), sun = new Sun(scene, r), post = new Post(r, q); scene.background = null; scene.add(sky.mesh, new THREE.HemisphereLight(new THREE.Color(0.8, 0.88, 1), new THREE.Color(0.46, 0.45, 0.26), 0.35));
sky.bake(r, scene, q); scene.environmentIntensity = 0.9; sun.setQuality(q); ctx.uniforms.uSunDir.value.copy(SUN_DIR); ctx.uniforms.uSunColor.value.copy(SUN_COLOR).multiplyScalar(SUN_INTENSITY);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6b6a66, roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
let cur: Model | null = null;
const show = (o: { id: string; w: number; h: number; view: number[]; fov?: number; paint?: number; accent?: number; steer?: number; door?: number; plate?: string }) => {
  cur?.root.removeFromParent(); const b = BUILD[o.id as VehicleId]!, s = shape(b.make(1)); cur = new Model(s, b.wheels, b.radius, true); scene.add(cur.root); if (o.plate) cur.number(o.plate);
  if (o.paint !== undefined) cur.paint(o.paint, o.accent ?? 0x2a2c30); cur.pose(o.steer ?? 0, 0.3, b.ratio); cur.door(1, o.door ?? 0);
  r.setPixelRatio(1); r.setSize(o.w, o.h); post.setup(q, o.w, o.h); camera.aspect = o.w / o.h; camera.fov = o.fov ?? 30; camera.near = 0.05; camera.updateProjectionMatrix();
  const v = o.view; camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); camera.updateMatrixWorld(true); sky.update(0); sun.update(1, camera); post.exposure = 1.12; for (let i = 0; i < 2; i++) post.render(scene, camera, 0.016);
  const tri = [s.body, s.glass, s.steer, ...s.doors.flat(), ...s.wheel, ...s.wheel].reduce((n, g) => n + (g ? g.index!.count / 3 : 0), 0); console.warn('TRIS', o.id, tri);
  return r.domElement.toDataURL('image/png');
};
Object.assign(window, { __show: show });
