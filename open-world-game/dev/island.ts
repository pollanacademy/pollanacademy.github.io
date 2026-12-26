// The island on its own, from any point: open with ?island&q=high. window.__shot([x, y, z, tx, ty, tz], fov) gives a picture; y and ty are metres above the ground there.
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { floorAt } from '../src/core/ground.ts';
import { SEA_Y } from '../src/core/town.ts';
import { World } from '../src/world/index.ts';
import { Environment } from '../src/env/index.ts';

const { ctx } = stage({ ground: false, light: false }), t0 = performance.now(), cam = ctx.camera; cam.near = 0.1; cam.far = 6500; cam.updateProjectionMatrix();
const world = new World(ctx), env = new Environment(ctx); await world.init(); const t1 = performance.now(); await env.init(); const up = (x: number, z: number) => Math.max(SEA_Y, floorAt(x, z));
const shot = async (c: number[], fov = 60) => {
  cam.fov = fov; cam.position.set(c[0], up(c[0], c[2]) + c[1], c[2]); cam.lookAt(c[3], up(c[3], c[5]) + c[4], c[5]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); ctx.uniforms.uTime.value = 20;
  const a = performance.now(); await world.settle(); await env.settle(); const b = performance.now(); ctx.uniforms.uPlayer.value.copy(cam.position).y -= 1.6; ctx.renderer.info.autoReset = false;
  for (let i = 0; i < 2; i++) { ctx.renderer.info.reset(); world.update(0.016); env.update(0.016); env.render(0.016); }
  const i = ctx.renderer.info; const by: Record<string, number> = {}; ctx.scene.traverse(o => { if (o instanceof THREE.Mesh && o.visible) by[o.name] = (by[o.name] ?? 0) + 1; });
  return { url: ctx.renderer.domElement.toDataURL('image/jpeg', 0.92), say: { settle: Math.round(b - a), calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries } };
};
Object.assign(window, { __shot: shot, __world: world, __ctx: ctx, __init: [Math.round(t1 - t0), Math.round(performance.now() - t1)] });
