/** Harness for src/env. ?grass / ?world add the real modules, ?still renders 2 frames only, ?hud prints costs. */
import * as THREE from 'three';
import { Environment } from '../src/env/index.ts';
import { stage } from '../src/core/devstage.ts';
import { heightAt } from '../src/core/ground.ts';
import { NOISE_GLSL } from '../src/core/noise.ts';
import { COTTAGE, YARD } from '../src/core/layout.ts';
import type { Ctx, GameModule } from '../src/core/types.ts';

const q = new URLSearchParams(location.search);
const { ctx, run, controls } = stage({ light: false, ground: false });
const mods = import.meta.glob(['../src/world/index.ts', '../src/grass/index.ts', '../src/fx/index.ts']) as Record<string, () => Promise<Record<string, new (c: Ctx) => GameModule>>>;

function standIn() {
  const g = new THREE.PlaneGeometry(330, 330, 330, 330).rotateX(-Math.PI / 2).translate(0, 0, 18), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${NOISE_GLSL}`)
      .replace('#include <map_fragment>', `vec3 gc = grassTint(vW.xz) * (.65 + .7 * gFbm(vW.xz * 9.)); float yd = step(abs(vW.x), ${YARD.x1}.) * step(${YARD.z0}., vW.z) * step(vW.z, ${YARD.z1}.);
        diffuseColor.rgb = mix(gc, vec3(.30, .26, .20) * (.8 + .4 * gFbm(vW.xz * 14.)), yd);`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; ctx.scene.add(mesh);
  const c = new THREE.Mesh(new THREE.BoxGeometry(COTTAGE.w, 3, COTTAGE.d), new THREE.MeshStandardMaterial({ color: 0xc9b89a, roughness: 0.9 }));
  c.position.set(COTTAGE.x, 1.5, COTTAGE.z); c.castShadow = c.receiveShadow = true;
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 16), new THREE.MeshStandardMaterial({ color: 0x808080, roughness: 0.6 })); s.position.set(3, 0.9, 9); s.castShadow = s.receiveShadow = true;
  if (!q.has('world')) ctx.scene.add(c, s);
}

const env = new Environment(ctx), extra: GameModule[] = [];
if (q.has('grass') || q.has('world')) for (const [name, on] of [['world', q.has('world')], ['grass', q.has('grass')], ['fx', q.has('fx')]] as const) {
  const load = mods[`../src/${name}/index.ts`]; if (!on || !load) continue;
  const m = await load(), K = m[name[0].toUpperCase() + name.slice(1)]; extra.push(new K(ctx));
}
if (!q.has('world')) standIn();
const t0 = performance.now(); let busy = 0, last = t0;
await env.init(() => { const n = performance.now(); busy = Math.max(busy, n - last); last = n; });
console.info('env init ms', Math.round(performance.now() - t0), 'longest step', Math.round(busy));
for (const m of extra) await m.init();
if (q.has('exp')) env.exposure = Number(q.get('exp'));
let n = 0;
ctx.renderer.info.autoReset = false;
run(dt => { env.update(dt); for (const m of extra) m.update(dt); }, dt => {
  if (++n > (Number(q.get('frames')) || 4)) return; // software rendering: stop once the picture is there
  ctx.renderer.info.reset();
  env.render(dt);
  const i = ctx.renderer.info;
  Object.assign(window, { __info: { calls: i.render.calls, tris: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs?.length, trees: env.stats() } });
});
/** Move the camera and draw two fresh frames; resolves when they are on screen. */
const view = (c: number[], noLeaves = false) => new Promise<void>(res => {
  ctx.camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); controls.update();
  ctx.scene.traverse(o => { if (/^(oak|birch|lime|willow|apple)$/.test(o.name) && (o as THREE.Mesh).geometry.attributes.aOff) o.visible = !noLeaves; });
  n = 2; const wait = () => n > 4 ? requestAnimationFrame(() => res()) : requestAnimationFrame(wait); wait();
});
Object.assign(window, { __view: view, __env: env, __three: THREE });
