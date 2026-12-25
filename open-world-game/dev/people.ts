// People bench: a sheet of small pictures of one person under the game's own sky and sun. Driven by dev/people.mjs.
// cell = {at:[x,y] in tiles, view:[camera, target], fov, look, detail, m: Motion bits, time: seconds to run first, id: vehicle, t, face: yaw}
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Post } from '../src/env/post.ts';
import { Sky } from '../src/env/sky.ts';
import { Sun } from '../src/env/sun.ts';
import { patchChunks, SUN_DIR, SUN_COLOR, SUN_INTENSITY } from '../src/env/atmosphere.ts';
import { BENCH, DEFAULT_LOOK, Human } from '../src/people/human.ts';
import type { Look, Motion } from '../src/people/types.ts';
import type { Seat } from '../src/vehicles/types.ts';

patchChunks();
const { ctx } = stage({ ground: false, light: false }), { scene, camera, renderer: r } = ctx, q = ctx.quality;
r.toneMapping = THREE.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const sky = new Sky(), sun = new Sun(scene, r), post = new Post(r, q); scene.background = null; scene.add(sky.mesh, new THREE.HemisphereLight(new THREE.Color(0.8, 0.88, 1), new THREE.Color(0.46, 0.45, 0.26), 0.35));
sky.bake(r, scene, q); scene.environmentIntensity = 0.9; sun.setQuality(q); ctx.uniforms.uSunDir.value.copy(SUN_DIR); ctx.uniforms.uSunColor.value.copy(SUN_COLOR).multiplyScalar(SUN_INTENSITY);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6b6a66, roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(40, 160, 0x55544f, 0x5c5b57); grid.position.y = 0.001; 
const crate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.3), new THREE.MeshStandardMaterial({ color: 0xa9824f, roughness: 0.9 })), stick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.011, 1.9, 8).rotateX(-Math.PI / 2).translate(0, 0, -0.75), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.5 })); crate.castShadow = stick.castShadow = true;
const yoke = new THREE.Group(), cane = new THREE.MeshStandardMaterial({ color: 0xb58a4c, roughness: 0.8 }); yoke.add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.5, 8).rotateX(Math.PI / 2), cane)); for (const z of [-0.7, 0.7]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.12, 20, 1, true), cane); b.position.set(0, -0.95, z); yoke.add(b); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78, r = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.95, 4), cane); r.position.set(Math.sin(a) * 0.10, -0.45, z + Math.cos(a) * 0.10); r.rotation.set(-Math.cos(a) * 0.21, 0, Math.sin(a) * 0.21); yoke.add(r); } } yoke.traverse(o => { o.castShadow = true; });
const plank = new THREE.MeshStandardMaterial({ color: 0xb07c4c, roughness: 0.8 }), seatOf = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.035, 0.085), plank); m.position.set(0.4, 0.455 + 0.01 * Math.abs(i - 2), -0.21 + i * 0.1); seatOf.add(m); } for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.085, 0.03), plank); m.position.set(0.4, 0.58 + i * 0.115, 0.225 + i * 0.036); m.rotation.x = 0.3; seatOf.add(m); } seatOf.traverse(o => { o.castShadow = o.receiveShadow = true; });
interface Cell { /** mouth, 0 to 1 */ talk?: number; prop?: boolean; grid?: boolean; at?: [number, number]; view: number[]; fov?: number; look?: Partial<Look>; detail?: number; m?: Partial<Motion>; time?: number; script?: [number, Partial<Motion>][]; id?: string; seat?: Seat; axisAt?: [number, number, number]; axis?: [number, number, number]; kind?: 'bike' | 'car' | 'bench'; ratio?: number; crank?: number; t?: number; steer?: number; yaw?: number; follow?: boolean; turn?: number }
const people = new Map<string, Human>(), out = document.createElement('canvas'), pen = out.getContext('2d')!;
let car: { root: THREE.Object3D; pose(s: number, d: number, k: number, v?: number, crank?: number): void; door(i: number, o: number): void } | null = null, carId = '';
const show = async (o: { w: number; h: number; cols?: number; rows?: number; cells: Cell[] }) => {
  const W = Math.floor(o.w / (o.cols ?? 1)), H = Math.floor(o.h / (o.rows ?? 1)); out.width = o.w; out.height = o.h; r.setPixelRatio(1); r.setSize(W, H); post.setup(q, W, H);
  let n = 0;
  for (const c of o.cells) {
    const look = { ...DEFAULT_LOOK, ...c.look }, key = JSON.stringify([look, c.detail]); let h = people.get(key);
    if (!h) { const t0 = performance.now(); h = new Human(look, c.detail ?? 1); people.set(key, h); console.warn('BUILT', Math.round(performance.now() - t0), 'ms', h.triangles, 'triangles'); }
    h.talk = c.talk ?? 0; scene.add(h.root); h.root.position.set(0, 0, 0); h.root.rotation.set(0, c.yaw ?? 0, 0);
    let s: Motion['seat'] = null;
    if (c.id || c.seat || c.kind === 'bench') {
      const { BUILD } = await import('../src/vehicles/catalog.ts'), { Model, shape, tread } = await import('../src/vehicles/model.ts'), b = c.id ? (BUILD as Record<string, import('../src/vehicles/types.ts').Build | undefined>)[c.id] : undefined; let at = c.axisAt ?? [0, 0.9, -0.4], axis = c.axis ?? [0, 0.9, 0.35], ratio = c.ratio ?? 1;
      if (b) { ratio = b.ratio; const made = b.make(0.6); if (made.steer) { at = made.steer.at; axis = made.steer.axis; } if (carId !== c.id) { car?.root.removeFromParent(); car = new Model(shape(made), b.wheels, b.radius, true); carId = c.id!; } scene.add(car!.root); car!.pose(c.steer ?? 0, 0, ratio, 0, c.crank); if (made.crank && b.seat) c.seat ??= tread(b.seat, made.crank, c.crank ?? 0); if (b.seat && (c.t ?? 1) < 0.999) { car!.door(0, 0); car!.door(1, c.kind === 'car' ? 1 : 0); } else car!.door(1, 0); }
      s = { kind: c.kind ?? 'bike', seat: c.seat ?? b?.seat ?? BENCH, t: c.t ?? 1, steer: (c.steer ?? 0) * ratio, axisAt: at as [number, number, number], axis: axis as [number, number, number], speed: c.m?.speed ?? 0 };
    }
    if (c.kind === 'bench') scene.add(seatOf); else seatOf.removeFromParent();
    const run = (bits: Partial<Motion>, time: number) => {
      const m: Motion = { speed: 0, side: 0, air: null, seat: s, helmet: false, hold: null, ...bits }; if (s) { m.speed = 0; } const dt = 1 / 60;
      for (let i = 0; i < Math.max(1, Math.round(time * 60)); i++) {
        if (!s) { h!.root.rotation.y += (c.turn ?? 0) * dt; const y = h!.root.rotation.y; h!.root.position.x += (-Math.sin(y) * m.speed + Math.cos(y) * m.side) * dt; h!.root.position.z += (-Math.cos(y) * m.speed - Math.sin(y) * m.side) * dt; if (m.air !== null) { h!.root.position.y += m.air * dt; m.air -= 9.8 * dt; } else h!.root.position.y = 0; }
        h!.update(dt, m);
      }
    };
    for (const [time, bits] of c.script ?? [[c.time ?? (s ? 0.4 : 0.5), c.m ?? {}] as [number, Partial<Motion>]]) run(bits, time);
    if (c.grid) scene.add(grid); else grid.removeFromParent(); if (c.prop) { h.parcelAt.add(crate); h.rodAt.add(stick); crate.visible = c.m?.hold === 'parcel'; stick.visible = c.m?.hold === 'rod'; h.poleAt.add(yoke); yoke.visible = c.m?.hold === 'pole' || !!c.script?.some(q => q[1].hold === 'pole'); } else { yoke.removeFromParent(); crate.removeFromParent(); stick.removeFromParent(); }
    const p = h.root.position, f = c.follow === false ? [0, 0] : [p.x, p.z], v = c.view; camera.aspect = W / H; camera.fov = c.fov ?? 30; camera.near = 0.05; camera.updateProjectionMatrix();
    camera.position.set(v[0] + f[0], v[1], v[2] + f[1]); camera.lookAt(v[3] + f[0], v[4], v[5] + f[1]); camera.updateMatrixWorld(true); sky.update(0); sun.update(1, camera); post.exposure = 1.12; for (let i = 0; i < 2; i++) post.render(scene, camera, 0.016);
    const [x, y] = c.at ?? [n % (o.cols ?? 1), Math.floor(n / (o.cols ?? 1))]; pen.drawImage(r.domElement, x * W, y * H); n++; h.root.removeFromParent(); if (s) car?.root.removeFromParent();
  }
  return out.toDataURL('image/png');
};
Object.assign(window, { __show: show, __people: people });
