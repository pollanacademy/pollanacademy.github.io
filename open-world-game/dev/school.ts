// The school on its own plot. Options: &q=low|medium|high &dusk &far (the light version) &in (the rooms inside)
import * as THREE from 'three';
import '@fontsource/be-vietnam-pro/600.css'; import '@fontsource/be-vietnam-pro/700.css'; import '@fontsource/bricolage-grotesque/700.css';
import { stage } from '../src/core/devstage.ts';
import { Environment } from '../src/env/index.ts';
import { Bakery, L } from '../src/world/bake.ts';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import { bindBakery, builtMaterial, glassMaterial, makeShared, plantMaterial } from '../src/world/materials.ts';
import { bananaPlant } from '../src/town/bits.ts';
import { pavement, School } from '../src/town/school.ts';
import { ROOM, SchoolRoom } from '../src/town/schoolroom.ts';

const q = new URLSearchParams(location.search), dusk = q.has('dusk'), { ctx, run, controls } = stage({ ground: false, light: false });
const env = new Environment(ctx), sky = ctx.scene;
if (dusk) { // this page only: the game has one afternoon sky, written into its shaders
  const late = `{ float q = max(d.y, 0.); float w = pow(max(0., dot(normalize(vec3(d.x, 0., d.z) + 1e-4), normalize(vec3(ATM_SUN.x, 0., ATM_SUN.z)))*.5 + .5), 2.); vec3 k = mix(mix(vec3(.30,.27,.42), vec3(1.05,.46,.20), w), vec3(.13,.18,.40), 1. - exp(-q*5.5)); c = mix(k, vec3(.030,.055,.19), 1. - exp(-q*q*4.))*.55; }\n  return c;`;
  const C = THREE.ShaderChunk as unknown as Record<string, string>; C.fog_pars_fragment = C.fog_pars_fragment.replace('return c;', late);
  const m = (env as unknown as { sky: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> } }).sky.mesh.material; m.fragmentShader = m.fragmentShader.replace('return c;', late).replace('+ cl.rgb', '+ cl.rgb*vec3(.20,.15,.20)').replace('* 60.;', '* 0.;');
}
await env.init();
for (const o of env.group.children) if (o.type === 'Group' || /litter|drift|bush/i.test(o.name)) o.visible = false;
if (dusk) { sky.traverse(o => { if (o instanceof THREE.DirectionalLight) { o.intensity *= 0.02; o.color.set(0xffb48a); } else if (o instanceof THREE.HemisphereLight) { o.intensity *= 0.5; o.color.set(0x7f93d6); o.groundColor.set(0x3c3a4c); } }); ctx.uniforms.uSunColor.value.multiplyScalar(0.02); env.exposure = 1.55; sky.environmentIntensity *= 0.5; sky.environmentRotation.z = Math.PI; }
const shared = makeShared(), b = new Bakery(ctx.renderer, ctx.quality.id === 'low' ? 512 : ctx.quality.id === 'medium' ? 640 : 1024); await b.bake(); bindBakery(shared, b);
const mats = { built: builtMaterial(shared), plant: plantMaterial(ctx), glass: glassMaterial() }, tier = ctx.quality.id === 'low' ? 0 : ctx.quality.id === 'medium' ? 1 : 2;
if (q.has('in')) { // the rooms alone, the way one stands in them in the game
  for (const o of env.group.children) if (o.name !== 'sky' && !(o as THREE.Light).isLight) o.visible = false;
  const t = performance.now(), room = new SchoolRoom(), { w, d } = ROOM.size; await room.build(mats, tier, 8); sky.add(room.group); env.indoors({ x: 0, z: -d / 2, half: Math.hypot(w, d) / 2 + 0.7, exposure: +(q.get('ex') ?? 1.55) }); room.shine(ctx, env);
  const count: Record<string, number> = {}; for (const o of room.group.children) count[o.name] = Math.round(((o as THREE.Mesh).geometry.index?.count ?? 0) / 3); let held = false, wait: (() => void) | null = null;
  Object.assign(window, { __info: { ms: Math.round(performance.now() - t), count }, __hold: () => { held = true; }, __view: (c: number[], fov = 60) => new Promise<string>(done => { held = false; ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix(); ctx.camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); controls.update(); wait = () => { held = true; done(ctx.renderer.domElement.toDataURL('image/png')); }; }) });
  run(dt => { if (held) return; ctx.uniforms.uPlayer.value.set(0, -99, 0); env.update(dt); }, dt => { if (held) return; env.render(dt); if (wait) { const w = wait; wait = null; w(); } }); await new Promise(() => {});
}
const k = new Kit(() => 0, [0.45, 0.8, 1][tier], 5), pl = new Plants(() => 0, [0.16, 0.55, 1][tier], 6); pavement(k, pl); for (const [x, z, s] of [[-8, 4, 1.7], [-10.5, 5.5, 2], [-13, 3.5, 1.9], [-9.5, 1, 1.8], [-15.5, 5, 1.7], [13, -20, 2], [17, -24, 2.2], [11, -29, 1.9]]) bananaPlant(pl, x, 0, z, s);
const flat = (x0: number, z0: number, x1: number, z1: number, y: number) => { const n = 12, s = k.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / n; k.v(x, y, z, 0, 1, 0, x, z); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = s + j * (n + 1) + i; k.quad(a, a + n + 1, a + n + 2, a + 1); } };
k.mat(L.turf, 0x7f9f4c, { weather: 0, vary: 0 }); flat(-90, -110, 90, 90, -0.12); k.mat(L.asphalt, 0xffffff, { weather: 1, vary: 0 }); flat(-60, 14.2, 60, 23, -0.1);
const plot: THREE.Mesh[] = []; for (const [g, m, n] of [[k.build(), mats.built, 'street'], [pl.build(), mats.plant, 'tree']] as const) { const o = new THREE.Mesh(g, m); o.name = n; o.castShadow = o.receiveShadow = true; plot.push(o); }
const t0 = performance.now(), school = new School(ctx, { x: 0, z: 0, rot: -Math.PI / 2 }); await school.build(mats, tier); school.group.add(...plot); ctx.scene.add(school.group); if (dusk) school.setLamps(1); const ms = Math.round(performance.now() - t0);
if (q.has('far')) (school as unknown as { swap: number }).swap = 0;
const count: Record<string, number> = {}; for (const o of school.group.children) count[o.name] = Math.round(((o as THREE.Mesh).geometry.index?.count ?? 0) / 3);
let held = false, wait: (() => void) | null = null;
const view = (c: number[], fov = 55) => new Promise<string>(done => { held = false; ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix(); school.group.localToWorld(ctx.camera.position.set(c[0], c[1], c[2])); school.group.localToWorld(controls.target.set(c[3], c[4], c[5])); controls.update(); wait = () => { held = true; done(ctx.renderer.domElement.toDataURL('image/png')); }; });
Object.assign(window, { __view: view, __info: { ms, count }, __hold: () => { held = true; } });
run(dt => { if (held) return; ctx.uniforms.uPlayer.value.set(0, -99, 0); school.update(); env.update(dt); }, dt => { if (held) return; env.render(dt); if (wait) { const w = wait; wait = null; w(); } });
