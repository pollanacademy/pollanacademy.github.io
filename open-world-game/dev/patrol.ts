// The vehicles of the traffic police on a bare piece of road, single pictures: dev/patrol.html?q=high, then __show({...}). Driven by dev/patrol.mjs.
import '@fontsource/be-vietnam-pro/700.css'; import '@fontsource/be-vietnam-pro/800.css';
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Post } from '../src/env/post.ts';
import { Sky } from '../src/env/sky.ts';
import { Sun } from '../src/env/sun.ts';
import { patchChunks, SUN_DIR, SUN_COLOR, SUN_INTENSITY } from '../src/env/atmosphere.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import type { VehicleId } from '../src/vehicles/types.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
import { Garage, type Kind, type Patrol } from '../src/police/vehicles/index.ts';

patchChunks();
const { ctx } = stage({ ground: false, light: false }), { scene, camera, renderer: r } = ctx, q = ctx.quality, low = q.id === 'low';
r.toneMapping = THREE.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const sky = new Sky(), sun = new Sun(scene, r), post = new Post(r, q); scene.background = null; scene.add(sky.mesh, new THREE.HemisphereLight(new THREE.Color(0.8, 0.88, 1), new THREE.Color(0.46, 0.45, 0.26), 0.35));
sky.bake(r, scene, q); scene.environmentIntensity = 0.9; sun.setQuality(q); ctx.uniforms.uSunDir.value.copy(SUN_DIR); ctx.uniforms.uSunColor.value.copy(SUN_COLOR).multiplyScalar(SUN_INTENSITY);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6b6a66, roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
await Promise.all([700, 800].map(w => document.fonts.load(`${w} 40px "Be Vietnam Pro"`, 'CẢNH SÁT')));
const garage = new Garage(!low), have: Partial<Record<Kind, Patrol>> = {}; interface Show { w: number; h: number; eye: number[]; to: number[]; fov?: number; at: Partial<Record<Kind, [number, number, number]>>; siren?: number; gate?: number; door?: number; steer?: number; load?: VehicleId[]; dark?: number }
let held: THREE.Object3D[] = [];
/** Motorbikes on the lorry, on their stands. */
const fill = (p: Patrol, ids: VehicleId[]) => { for (const h of held) h.removeFromParent(); held = ids.map((id, i) => { const b = BUILD[id]!, m = new Model(shape(b.make(.7)), b.wheels, b.radius, true), v = VEHICLES[id].paints[i % VEHICLES[id].paints.length], at = p.load[i]; m.paint(v.body, v.accent); m.stand(1); m.root.position.set(at.x, at.y, at.z); m.tilt.rotation.z = .10; m.pose(.3, 0, b.ratio, 0); m.lamps({ head: 0, brake: 0 }); p.model.tilt.add(m.root); return m.root; }); };
const show = (o: Show) => {
  const t: Record<string, number> = {}; for (const p of Object.values(have)) p.hide();
  for (const [k, a] of Object.entries(o.at) as [Kind, [number, number, number]][]) { const t0 = performance.now(), p = (have[k] ??= garage.make(k)); if (!p.model.root.parent) { t[k] = Math.round(performance.now() - t0); scene.add(p.model.root); } p.draw(a[0], 0, a[1], a[2], 0, o.steer === undefined ? null : { v: 5, steer: o.steer, rolled: 0, braking: false }); p.siren(o.siren !== undefined); p.gate(o.gate ?? 0); if (k === 'truck' && o.load) fill(p, o.load); if (k !== 'bike') { p.door(1, o.door ?? 0); p.door(0, o.door ?? 0); } }
  garage.flash(o.siren ?? 0, o.dark ?? 0); r.setPixelRatio(1); r.setSize(o.w, o.h); post.setup(q, o.w, o.h); camera.aspect = o.w / o.h; camera.fov = o.fov ?? 30; camera.near = 0.05; camera.updateProjectionMatrix(); camera.position.set(o.eye[0], o.eye[1], o.eye[2]); camera.lookAt(o.to[0], o.to[1], o.to[2]); camera.updateMatrixWorld(true); sky.update(0); sun.update(1, camera); post.exposure = 1.12; r.info.autoReset = false; for (let i = 0; i < 2; i++) { r.info.reset(); post.render(scene, camera, 0.016); }
  const count: Record<string, unknown> = {}; for (const [k, p] of Object.entries(have)) { let tri = 0, calls = 0; if (!p.model.root.visible) continue; p.model.root.traverseVisible(x => { const m = x as THREE.Mesh, n = m.geometry?.index?.count ?? 0; if (n && m.visible) { tri += n / 3; calls++; } }); const b = new THREE.Box3().setFromObject(p.model.root); count[k] = { tri, calls, box: [b.min, b.max].map(v => v.toArray().map(e => +e.toFixed(2))), ms: t[k] }; }
  console.warn('INFO', JSON.stringify(count)); return r.domElement.toDataURL('image/png');
};
Object.assign(window, { __show: show });
