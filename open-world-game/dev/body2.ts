// The new people, old beside new, under the game's own sky and sun. Driven by dev/body2.mjs. cell = {who:'a'|'b'|Look (the present kind), view:[camera, target], fov, m, time, level, yaw}
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Post } from '../src/env/post.ts';
import { Sky } from '../src/env/sky.ts';
import { Sun } from '../src/env/sun.ts';
import { patchChunks, SUN_DIR, SUN_COLOR, SUN_INTENSITY } from '../src/env/atmosphere.ts';
import { Human2, TRY, type Look2 } from '../src/people/body2/human2.ts';
import { people } from '../src/people/body2/data.ts';
import file from '../src/people/body2/people.bin?url';
import type { Motion } from '../src/people/types.ts';

patchChunks();
const { ctx } = stage({ ground: false, light: false }), { scene, camera, renderer: r } = ctx, q = ctx.quality; r.toneMapping = THREE.CustomToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const sky = new Sky(), sun = new Sun(scene, r), post = new Post(r, q); scene.background = null; scene.add(sky.mesh, new THREE.HemisphereLight(new THREE.Color(0.8, 0.88, 1), new THREE.Color(0.46, 0.45, 0.26), 0.35));
sky.bake(r, scene, q); scene.environmentIntensity = 0.9; sun.setQuality(q); ctx.uniforms.uSunDir.value.copy(SUN_DIR); ctx.uniforms.uSunColor.value.copy(SUN_COLOR).multiplyScalar(SUN_INTENSITY);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6b6a66, roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
interface Cell { who: 'a' | 'b'; look?: Partial<Look2>; view: number[]; fov?: number; m?: Partial<Motion>; time?: number; level?: number; yaw?: number; talk?: number; blink?: boolean; seed?: number }
const show = async (o: { w: number; h: number; cols: number; rows: number; cells: Cell[] }) => {
  const P = await people(file), out = document.createElement('canvas'), pen = out.getContext('2d')!, W = o.w / o.cols, H = o.h / o.rows; out.width = o.w; out.height = o.h; r.setPixelRatio(1); r.setSize(W, H); post.setup(q, W, H); let n = 0;
  for (const c of o.cells) {
    const h = new Human2(P, { ...TRY[c.who], ...c.look }, c.level ?? 0, c.seed ?? 1); if (!n) console.warn('triangles', h.triangles); h.talk = c.talk ?? 0; scene.add(h.root); h.root.rotation.y = c.yaw ?? 0; const m: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null, ...c.m };
    for (let i = 0; i < (c.time ?? 1) * 60; i++) { const y = h.root.rotation.y; h.root.position.x -= Math.sin(y) * m.speed / 60; h.root.position.z -= Math.cos(y) * m.speed / 60; h.mover.lid = 0; h.update(1 / 60, m); }
    const v = c.view, p = h.root.position; camera.aspect = W / H; camera.fov = c.fov ?? 30; camera.near = 0.05; camera.updateProjectionMatrix(); camera.position.set(v[0] + p.x, v[1], v[2] + p.z); camera.lookAt(v[3] + p.x, v[4], v[5] + p.z); camera.updateMatrixWorld(true); sky.update(0); sun.update(1, camera); post.exposure = 1.12; for (let i = 0; i < 2; i++) post.render(scene, camera, 0.016);
    pen.drawImage(r.domElement, n % o.cols * W, Math.floor(n / o.cols) * H); n++; h.dispose();
  }
  return out.toDataURL('image/png');
};
Object.assign(window, { __show: show });
