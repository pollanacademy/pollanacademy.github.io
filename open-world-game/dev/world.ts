// World harness. Extra options: &open (gates open) &swatch=<layer> &fake (cheap stand-in grass) &mown
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import type { Ctx, GameModule } from '../src/core/types.ts';
import { World } from '../src/world/index.ts';

const q = new URLSearchParams(location.search);
// &env and &grass bring in the real sky, trees and lawn when those modules exist
const mods = import.meta.glob(['../src/env/index.ts', '../src/grass/index.ts']) as Record<string, () => Promise<Record<string, new (c: Ctx) => GameModule & { render?(dt: number): void }>>>;
const { ctx, run, controls } = stage({ ground: false, light: !q.has('env') });
if (!q.has('env')) ctx.scene.fog = new THREE.Fog(0xb9cfe0, 60, 420);
const world = new World(ctx);
if (q.has('mown')) { const d = ctx.mask.data; for (let i = 0; i < d.length; i += 2) d[i] = d[i + 1] * 0.1; ctx.mask.texture.needsUpdate = true; }
const t0 = performance.now();
await world.init();
console.info('init ms', performance.now() - t0);
if (q.has('open')) for (const a of ['orchard', 'pond', 'estate'] as const) world.openGate(a, true);
const env = q.has('env') ? new (await mods['../src/env/index.ts']()).Environment(ctx) : null, grass = q.has('grass') ? new (await mods['../src/grass/index.ts']()).Grass(ctx) : null;
await env?.init(); await grass?.init();
const feet = q.get('feet')?.split(',').map(Number); // &feet=x,y,z stands the player there, for third-person views
let shown = false, held = false, wait: (() => void) | null = null;
// lets a script take many views from one page load
const view = (c: number[], fov = 65) => new Promise<string>(done => {
  held = false; ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix(); ctx.camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); controls.update();
  wait = () => { held = true; if (!env) { const i = ctx.renderer.info.render; console.warn('VIEW', i.calls, i.triangles); } done(ctx.renderer.domElement.toDataURL('image/png')); };
});
Object.assign(window, { __world: world, __view: view, __hold: () => { held = true; } });
run(dt => { if (held) return; { const u = ctx.uniforms.uPlayer.value; if (feet) u.set(feet[0], feet[1], feet[2]); else u.copy(ctx.camera.position).y -= 1.66; } world.update(dt); grass?.update(dt); env?.update(dt); }, dt => {
  if (held) return;
  if (env?.render) env.render(dt); else ctx.renderer.render(ctx.scene, ctx.camera);
  if (wait) { const w = wait; wait = null; w(); }
  if (!shown) {
    shown = true; const i = ctx.renderer.info.render; const by: Record<string, number> = {};
    ctx.scene.traverse(o => { if (o instanceof THREE.Mesh) by[o.name || o.type] = (by[o.name || o.type] ?? 0) + (o.geometry.index?.count ?? 0) / 3; });
    console.warn('INFO', JSON.stringify({ init: Math.round(performance.now() - t0), calls: i.calls, tris: i.triangles, by }));
  }
});
