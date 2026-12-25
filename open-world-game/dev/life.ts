// Townspeople and traffic in the real town. Driven by dev/life.mjs. &q=low|medium|high
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Collision } from '../src/core/collide.ts';
import { townColliders } from '../src/core/town.ts';
import { Environment } from '../src/env/index.ts';
import { World } from '../src/world/index.ts';
import { Life } from '../src/life/index.ts';

const { ctx } = stage({ ground: false, light: false }), t0 = performance.now(), world = new World(ctx), env = new Environment(ctx), col = new Collision(townColliders()), life = new Life(ctx, col);
await world.init(); const t1 = performance.now(); await env.init(); const t2 = performance.now(); await life.init(); const t3 = performance.now(); console.warn('INIT', JSON.stringify({ world: t1 - t0 | 0, env: t2 - t1 | 0, life: t3 - t2 | 0 }));
const player = { x: 0, z: -80, y: 0.14, vx: 0, vz: 0 }, c = ctx.camera;
/** `run` seconds go by first; `near` = a person, `car` = a vehicle to look at, with `view` measured from it. */
const show = (o: { run?: number; w: number; h: number; view: number[]; fov?: number; person?: number; mode?: string; car?: number; you?: [number, number] }) => {
  if (o.you) { player.x = o.you[0]; player.z = o.you[1]; } const step = (n: number) => { for (let i = 0; i < n; i++) life.update(1 / 30, player); }; step(Math.round((o.run ?? 0) * 30));
  ctx.renderer.setPixelRatio(1); env.resize(o.w, o.h); c.fov = o.fov ?? 60; c.aspect = o.w / o.h; c.updateProjectionMatrix(); const v = [...o.view], w = life.crowd!; let who = o.person === undefined ? undefined : w.people[o.person]; if (o.mode) for (let k = 0; k < 9000; k++) { who = w.people.slice(0, w.count).find(p => p.mode === o.mode || (o.mode === 'seated' && p.seat === 1) || (o.mode === 'talk' && p.mode === 'stay' && w.paths.stops[p.stop].kind === 'talk')); if (who) break; step(1); }
  const at = o.car !== undefined ? w.traffic[o.car] : who;
  if (at) { const sn = Math.sin(at.yaw), cs = Math.cos(at.yaw), turn = (i: number) => { const x = v[i], z = v[i + 2]; v[i] = at.x + cs * x + sn * z; v[i + 1] += at.y; v[i + 2] = at.z - sn * x + cs * z; }; turn(0); turn(3); }
  c.position.set(v[0], v[1], v[2]); c.lookAt(v[3], v[4], v[5]); c.updateMatrixWorld(true); ctx.uniforms.uPlayer.value.copy(c.position); world.setTown(null); life.update(1e-3, player); world.update(0); env.update(0); life.root.updateMatrixWorld(true); let meshes = 0, tris = 0, cast = 0; life.root.traverseVisible(m => { if (m instanceof THREE.Mesh) { const n = m.geometry.index!.count / 3; meshes++; tris += n; if (m.castShadow) cast += n; } }); console.warn('LIFE', o.w, JSON.stringify({ meshes, tris, cast }));
  env.render(0.016);
  return ctx.renderer.domElement.toDataURL('image/png');
};
Object.assign(window, { __show: show, __life: life, THREE });
