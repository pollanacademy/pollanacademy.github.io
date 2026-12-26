// A street of Pollan City on its own. Options: &q=low|medium|high &dusk &lod=0|1|2 &set=a,b,c (kind:seed)
import * as THREE from 'three';
import '@fontsource/be-vietnam-pro/600.css'; import '@fontsource/be-vietnam-pro/700.css'; import '@fontsource/bricolage-grotesque/700.css';
import { stage } from '../src/core/devstage.ts';
import { Environment } from '../src/env/index.ts';
import { Bakery, L } from '../src/world/bake.ts';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import { bindBakery, builtMaterial, glassMaterial, makeShared, plantMaterial } from '../src/world/materials.ts';
import { Signs } from '../src/town/signs.ts';
import { facadeMaterial, uNight } from '../src/city/facade.ts';
import { FOOT, MAKE, type CityKind } from '../src/city/blocks.ts';
import { busStop, Lamps, namePlates, roadSign, trafficPost, type Post } from '../src/city/street.ts';
import type { Site } from '../src/city/towers.ts';

const q = new URLSearchParams(location.search), dusk = q.has('dusk'), { ctx, run, controls } = stage({ ground: false, light: false });
const env = new Environment(ctx), sky = ctx.scene;
if (dusk) { // this page only: the game has one afternoon sky, written into its shaders
  const late = `{ float q = max(d.y, 0.); float w = pow(max(0., dot(normalize(vec3(d.x, 0., d.z) + 1e-4), normalize(vec3(ATM_SUN.x, 0., ATM_SUN.z)))*.5 + .5), 2.); vec3 k = mix(mix(vec3(.30,.27,.42), vec3(1.05,.46,.20), w), vec3(.13,.18,.40), 1. - exp(-q*5.5)); c = mix(k, vec3(.030,.055,.19), 1. - exp(-q*q*4.))*.55; }\n  return c;`;
  const C = THREE.ShaderChunk as unknown as Record<string, string>; C.fog_pars_fragment = C.fog_pars_fragment.replace('return c;', late);
  const m = (env as unknown as { sky: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> } }).sky.mesh.material; m.fragmentShader = m.fragmentShader.replace('return c;', late).replace('+ cl.rgb', '+ cl.rgb*vec3(.20,.15,.20)').replace('* 60.;', '* 0.;'); uNight.value = 1;
}
await env.init();
for (const o of env.group.children) if (o.type === 'Group' || /litter|drift|bush/i.test(o.name)) o.visible = false;
if (dusk) { sky.traverse(o => { if (o instanceof THREE.DirectionalLight) { o.intensity *= 0.02; o.color.set(0xffb48a); } else if (o instanceof THREE.HemisphereLight) { o.intensity *= 0.5; o.color.set(0x7f93d6); o.groundColor.set(0x3c3a4c); } }); ctx.uniforms.uSunColor.value.multiplyScalar(0.02); env.exposure = 1.55; sky.environmentIntensity *= 0.5; sky.environmentRotation.z = Math.PI; }
const shared = makeShared(), b = new Bakery(ctx.renderer, ctx.quality.id === 'low' ? 512 : ctx.quality.id === 'medium' ? 640 : 1024); await b.bake(); bindBakery(shared, b);
const tier = ctx.quality.id === 'low' ? 0 : ctx.quality.id === 'medium' ? 1 : 2, mats = { built: builtMaterial(shared), plant: plantMaterial(ctx), glass: glassMaterial(), wall: facadeMaterial(tier) };
const lod = +(q.get('lod') ?? 0) as 0 | 1 | 2, zero = () => 0, detail = [0.45, 0.8, 1][tier], sg = new Signs(tier ? 4096 : 2048), town = new THREE.Group(), count: Record<string, number> = {}; sky.add(town);
const put = (g: THREE.BufferGeometry, m: THREE.Material, n: string, x: number, z: number, rot: number) => { const o = new THREE.Mesh(g, m); o.name = n; o.position.set(x, 0, z); o.rotation.y = rot; o.castShadow = n !== 'glass'; o.receiveShadow = true; town.add(o); count[n] = Math.round((g.index?.count ?? 0) / 3); };
const row = (list: string[], z: number, rot: number) => {
  const items = list.map(s => { const [kind, seed] = s.split(':'); return { kind: kind as CityKind, seed: +seed, ...FOOT[kind as CityKind] }; }), all = items.reduce((a, i) => a + i.w + 3, -3); let x = -all / 2;
  for (const i of items) {
    const kit = (n: number) => { const k = new Kit(zero, detail, i.seed * 9 + n); k.lean = true; k.far = lod === 2; return k; }, cx = (x + i.w / 2) * (rot ? -1 : 1), s: Site = { w: kit(1), k: kit(2), f: kit(3), gl: kit(4), pl: new Plants(zero, [0.16, 0.5, 0.8][tier], i.seed), sg, lod };
    // signs are gathered in one mesh, so the frame they are written in must be the street's
    const T = new THREE.Matrix4().makeRotationY(rot).setPosition(cx, 0, z); for (const k of [s.w, s.k, s.f, s.gl]) k.pushM(T); for (const _ of MAKE[i.kind](s, i.seed, i.w, i.d)); const id = `${i.kind} ${i.seed}`;
    put(s.w.build(), mats.wall, id + ' walls', 0, 0, 0); put(s.k.build(), mats.built, id + ' solid', 0, 0, 0); if (s.f.n) put(s.f.build(), mats.built, id + ' small', 0, 0, 0); if (s.gl.n) put(s.gl.build(), mats.glass, 'glass', 0, 0, 0); if (s.pl.n) put(s.pl.build(), mats.plant, id + ' plants', 0, 0, 0); x += i.w + 3;
  }
};
const t0 = performance.now(); row((q.get('set') ?? 'shop block:1,chung cư:0,office:1').split(','), -11.5, 0); row((q.get('over') ?? 'office:3,shop block:4,chung cư:3').split(','), 11.5, Math.PI); const ms = Math.round(performance.now() - t0);
{ // carriageway with four lanes, kerbs and tiled pavements
  const k = new Kit(zero, detail, 5), flat = (x0: number, z0: number, x1: number, z1: number, y: number, n = 12) => { const s = k.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / n; k.v(x, y, z, 0, 1, 0, x, z); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = s + j * (n + 1) + i; k.quad(a, a + n + 1, a + n + 2, a + 1); } };
  k.mat(L.asphalt, 0xffffff, { weather: 1, vary: 0 }); flat(-140, -7, 140, 7, -0.16); k.mat(L.stone, 0xb5b1a6, { weather: 3, vary: 0 }); flat(-140, -60, 140, -12.4, -0.02); flat(-140, 12.4, 140, 60, -0.02); k.mat(L.deco, 0xc9b9a2, { weather: 3, vary: 0 }); flat(-140, -12.4, 140, -7.3, 0); flat(-140, 7.3, 140, 12.4, 0);
  for (const s of [-1, 1]) for (let x = -70; x < 70; x++) k.mat(L.stone, 0xb8b4a8, { weather: 4, vary: .04 }).box(.985, .3, .3, x + .5, -.14, s * 7.15, { b: .025 });
  k.mat(L.plain, 0xf0ede2, { weather: 3, vary: 0 }); for (const z of [-.12, .12]) k.box(200, .012, .1, 0, -.155, z, { b: 0 }); for (const s of [-1, 1]) { for (let x = -90; x < 90; x += 6) k.box(2.6, .012, .12, x, -.155, s * 3.5, { b: 0 }); k.box(200, .012, .1, 0, -.155, s * 6.7, { b: 0 }); } put(k.build(), mats.built, 'street', 0, 0, 0);
}
{ // furniture: lights at a crossing on the right, a bus stop on the left
  const k = new Kit(zero, detail, 15), g = new Kit(zero, detail, 16), posts: Post[] = [{ x: 34, z: -7.9, rot: -Math.PI / 2, axis: 0 }, { x: 24, z: 7.9, rot: Math.PI / 2, axis: 0 }], at = (x: number, z: number, r: number, f: () => void) => { k.push(x, 0, z, r); g.pushM(k.m); f(); k.pop(); g.pop(); };
  for (const p of posts) at(p.x, p.z, p.rot, () => trafficPost(k, 5.2, tier > 0)); at(-4, -9.4, 0, () => busStop(k, g, sg, 'Hoa Phượng', '01 · 05 · 19', tier > 0)); at(33, -9, 0, () => { k.push(0, 2.9); namePlates(k, sg, 'Hoa Phượng'); k.pop(); }); at(-30, -7.9, -Math.PI / 2, () => roadSign(k, sg, 'speed')); at(28, -7.9, -Math.PI / 2, () => roadSign(k, sg, 'crossing'));
  put(k.build(), mats.built, 'furniture', 0, 0, 0); put(g.build(), mats.glass, 'glass', 0, 0, 0); const l = new Lamps(ctx.uniforms.uTime, posts); town.add(l.mesh);
}
const signs = await sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())), sm = signs.material as THREE.MeshStandardMaterial; sm.emissiveMap = sm.map; sm.emissive.set(0xffffff); sm.emissiveIntensity = dusk ? .9 : .06; town.add(signs);
let held = false, wait: (() => void) | null = null;
const view = (c: number[], fov = 55) => new Promise<string>(done => { held = false; ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix(); ctx.camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); controls.update(); wait = () => { held = true; done(ctx.renderer.domElement.toDataURL('image/png')); }; });
Object.assign(window, { __view: view, __info: { ms, count }, __hold: () => { held = true; } });
run(dt => { if (held) return; ctx.uniforms.uPlayer.value.set(0, -99, 0); env.update(dt); }, dt => { if (held) return; env.render(dt); if (wait) { const w = wait; wait = null; w(); } });
