/** ?q= &cam= &t= (see devstage)  &mow=0|1|all  &az=,el= sun  &player=x,z  &fog  &anim (mow while watching) */
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Grass } from '../src/grass/index.ts';
import { heightAt } from '../src/core/ground.ts';
import { QUALITY } from '../src/core/quality.ts';
import type { EnvironmentModule, GameModule, QualityId } from '../src/core/types.ts';

const q = new URLSearchParams(location.search);
const real = q.has('real'); // with the real sun, sky, terrain and props
const { ctx, run } = stage(real ? { light: false, ground: false } : {});
let env: EnvironmentModule | null = null; let world: GameModule | null = null;
if (real) {
  env = new (await import('../src/env/index.ts')).Environment(ctx); await env.init();
  // other modules may be mid-edit: fall back to bare terrain
  try { if (!q.has('world')) throw 'not asked for'; const w0 = performance.now(); world = new (await import('../src/world/index.ts')).World(ctx); await world.init(); console.warn('stats world ms ' + (performance.now() - w0).toFixed()); }
  catch (e) {
    console.warn('no world: ' + e); world = null;
    const g = new THREE.PlaneGeometry(160, 150, 320, 300).rotateX(-Math.PI / 2).translate(0, 0, 18), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x6a6034, roughness: 1 })); m.receiveShadow = true; ctx.scene.add(m);
  }
}
if (q.has('az')) ctx.uniforms.uSunDir.value.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - Number(q.get('el') ?? 40)), THREE.MathUtils.degToRad(Number(q.get('az'))));
ctx.scene.traverse(o => { if ((o as THREE.DirectionalLight).isDirectionalLight) o.position.copy(ctx.uniforms.uSunDir.value).multiplyScalar(60); });
if (q.has('fog')) ctx.scene.fog = new THREE.FogExp2(0xc4d2dc, 0.012);
// things that throw shadows
if (!real) for (const [x, z, r] of [[-8.4, -5.2, 0.42], [9.5, 40, 0.75], [18.2, -4.6, 0.2]] as const) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, 8, 12), new THREE.MeshStandardMaterial({ color: 0x5a4a38 }));
  m.position.set(x, 3.6, z); m.castShadow = m.receiveShadow = true;
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 2), m.material); c.position.set(x, 7, z); c.castShadow = true;
  ctx.scene.add(m, c);
}
const grass = new Grass(ctx);
const t0 = performance.now();
await grass.init();
const initMs = performance.now() - t0;

const U = ctx.uniforms;
function swath(ax: number, az: number, bx: number, bz: number, half = 0.55, rate = 99) {
  const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.3), yaw = Math.atan2(-(bx - ax), -(bz - az));
  for (let i = 0; i < n; i++) {
    const p = (k: number) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n] as const;
    const [x0, z0] = p(i), [x1, z1] = p(i + 1);
    U.uBlade.value.set(x1, z1, 1);
    ctx.mask.cut(x0, z0, x1, z1, yaw, half, 0.6, rate, 0.1, 1e9);
    grass.update(0.016);
  }
}
const mow = q.get('mow') ?? '1';
if (mow === '1') {
  for (let i = 0; i < 4; i++) { const x = 3.2 + i * 1.05; if (i % 2) swath(x, -7, x, 9.8); else swath(x, 9.8, x, -7); }
  swath(-6, 9.6, -9.5, 0); swath(-9.5, 0, -4, -3);
  for (let i = 0; i < 3; i++) { const z = 7 + i * 1.05; if (i % 2) swath(38, z, 14, z); else swath(14, z, 38, z); }
  swath(-14, 13, -22, 12); swath(-22, 12, -23, 9.5); swath(-14, 14, -24, 13.2);
  for (let i = 0; i < 4; i++) { const x = -3 + i * 1.05; if (i % 2) swath(x, 48, x, 21); else swath(x, 21, x, 48); }
  swath(1, 36, 7, 40);
} else if (mow === 'all') {
  for (let i = 0; i < 28; i++) { const x = -11.6 + i * 0.86; if (i % 2) swath(x, -10, x, 10, 0.5); else swath(x, 10, x, -10, 0.5); }
}
// CutMask's partial uploads are broken for RG textures (three assumes RGBA strides): send it whole
ctx.mask.texture.clearUpdateRanges();
const pl = q.get('player')?.split(',').map(Number);
U.uPlayer.value.set(pl ? pl[0] : ctx.camera.position.x, 0, pl ? pl[1] : ctx.camera.position.z);
if (q.has('bar')) swath(ctx.camera.position.x, ctx.camera.position.z + 3, ctx.camera.position.x, ctx.camera.position.z - 1.2);
if (q.has('regrow')) { ctx.mask.regrow('garden', 1); for (let i = 0; i < 10; i++) { ctx.mask.tick(0.06); grass.update(0.06); } ctx.mask.texture.clearUpdateRanges(); }
if (q.has('save')) { const s = ctx.mask.serialize(); ctx.mask.regrow('garden', .01); ctx.mask.tick(.06); grass.update(.01); console.warn('stats restored', ctx.mask.deserialize(s)); }
U.uBlade.value.set(U.uPlayer.value.x, U.uPlayer.value.z - 1.3, q.has('anim') || q.has('bar') ? 1 : 0);
if (q.has('setq')) grass.setQuality(QUALITY[q.get('setq') as QualityId]);
let k = 0, shown = 0;
run(dt => {
  if (q.has('anim')) { const z = ctx.camera.position.z - (k += dt) * 2; swath(ctx.camera.position.x, z + 0.1, ctx.camera.position.x, z); }
  env?.update(dt); world?.update(dt); grass.update(dt);
}, dt => ++shown > Number(q.get('frames') ?? (real ? 3 : 1e9)) ? undefined : env ? env.render(dt) : ctx.renderer.render(ctx.scene, ctx.camera));
await new Promise(r => setTimeout(r, 0));
const w = window as unknown as { __stats: unknown };
w.__stats = { grass, initMs };
console.warn(`stats init ${initMs.toFixed(0)}ms tris ${(grass.stats.tris / 1000).toFixed(0)}k draws ${grass.stats.draws}`);
setTimeout(() => console.warn(`stats tris ${(grass.stats.tris / 1000).toFixed(0)}k draws ${grass.stats.draws} ${grass.describe()}`), 100);
