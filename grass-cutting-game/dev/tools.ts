/**
 * Harness for tools, fx and audio.
 *  tool=trimmer|mower|pro  width=1.15  pitch=-20 (degrees)  yaw=0  fov=65  x= z=
 *  run  load=0..1  fill=0..1  blocked  walk=m/s  cut (drive forward and mow)  sim=seconds simulated before the first picture
 *  swap=0..1 (freeze mid change)  burst=sell|upgrade|unlock|clear  bt=seconds since the burst
 *  grass (stand-in blades)  real (real grass and environment modules when present)  orbit (free camera round the machine)  ui (audio buttons)
 */
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { STATS, TOOL_SHAPE, type ToolId } from '../src/core/config.ts';
import { heightAt } from '../src/core/ground.ts';
import { WORLD } from '../src/core/layout.ts';
import type { GameModule, Sfx, ToolState } from '../src/core/types.ts';
import { Tools } from '../src/tools/index.ts';

const q = new URLSearchParams(location.search), num = (k: string, d: number) => q.has(k) ? Number(q.get(k)) : d;
const { ctx, run, controls } = stage();
const { scene, camera, renderer } = ctx;
const mods = import.meta.glob(['../src/grass/index.ts', '../src/env/index.ts', '../src/world/index.ts', '../src/fx/index.ts', '../src/audio/index.ts']);
const load = async (name: string, cls: string) => { const f = mods[`../src/${name}/index.ts`]; return f ? new ((await f()) as Record<string, new (...a: unknown[]) => unknown>)[cls](ctx) : null; };

const tool = (q.get('tool') ?? 'mower') as ToolId, width = num('width', { trimmer: 0.75, mower: 1.15, pro: 1.9 }[tool]);
const S: ToolState = { running: q.has('run') || q.has('cut'), load: num('load', 0), speed: num('walk', 0), forward: num('walk', 0), lookDX: 0, lookDY: 0, fill: num('fill', 0.35), blocked: q.has('blocked') };
const pos = { x: num('x', 0), z: num('z', q.has('grass') || q.has('real') ? 7.5 : 13.5), yaw: num('yaw', 0) * Math.PI / 180, pitch: num('pitch', -16.6) * Math.PI / 180 };

// a simple sky to reflect
{
  const env = new THREE.Scene(), c = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { s: ctx.uniforms.uSunDir }, vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 d; uniform vec3 s; void main(){ float h = d.y; vec3 c = h > 0. ? mix(vec3(1.0, .92, .78), vec3(.28, .47, .85), pow(h, .5)) : mix(vec3(.22,.24,.12), vec3(.08,.09,.04), -h); c += vec3(9., 7.5, 5.) * pow(max(dot(d, s), 0.), 260.); c *= mix(1., .35, smoothstep(.0, .05, h) * (1. - smoothstep(.12, .22, h)) * step(.2, fract(sin(floor(atan(d.x, d.z) * 9.) * 7.1) * 43.))); gl_FragColor = vec4(c, 1.); }' }));
  env.add(c); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture; scene.environmentIntensity = 0.55;
}

const tools = new Tools(ctx);
const ta = performance.now(); { const px = new Uint8Array(4); renderer.getContext().readPixels(0, 0, 1, 1, 6408, 5121, px); } await new Promise(r => setTimeout(r, 300)); if (q.has("prof")) console.info(`init first GL sync ${(performance.now() - ta).toFixed(0)} ms`);
const t0 = performance.now(); let tp = t0; await tools.init(v => { const n = performance.now(); if (q.has('prof')) console.info(`init step ${v.toFixed(2)} ${(n - tp).toFixed(0)} ms`); tp = n; }); const initMs = performance.now() - t0;
tools.setTool(tool, width, true);
type FxLike = GameModule & { clippings(...a: number[]): void; burst(k: string, x: number, y: number, z: number): void };
const fx = await load('fx', 'Fx') as FxLike | null; const t1 = performance.now(); await fx?.init(); const fxMs = performance.now() - t1;
const extra: GameModule[] = [];
if (q.has('real')) for (const [n, c] of [['env', 'Environment'], ['world', 'World'], ['grass', 'Grass']]) { const m = await load(n, c).catch(e => { console.log('skip', n, String(e)); return null; }) as GameModule | null; if (m) { await m.init(); extra.push(m); } }

const place = () => {
  camera.position.set(pos.x, heightAt(pos.x, pos.z) + 1.66, pos.z);
  camera.rotation.set(pos.pitch, pos.yaw, 0, 'YXZ'); camera.fov = num('fov', innerWidth < innerHeight ? 80 : 68); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
};
const shape = TOOL_SHAPE[tool], bar = { x: 0, z: 0 };
const barAt = () => { bar.x = pos.x - Math.sin(pos.yaw) * shape.reach; bar.z = pos.z - Math.cos(pos.yaw) * shape.reach; return bar; };
const step = (dt: number) => {
  const a = { ...barAt() };
  if (q.has('cut')) {
    const v = num('walk', 1.6); S.speed = v; S.forward = v; pos.x -= Math.sin(pos.yaw) * v * dt; pos.z -= Math.cos(pos.yaw) * v * dt;
    const b = barAt(), r = ctx.mask.cut(a.x, a.z, b.x, b.z, pos.yaw, width / 2, shape.depth, STATS.speed[4], dt, 1e9);
    if (r.total > 0) fx?.clippings(b.x, heightAt(b.x, b.z), b.z, pos.yaw, width / 2, r.total);
    S.load = r.load; S.fill = Math.min(1, S.fill + r.total / 900);
  }
  place(); ctx.uniforms.uPlayer.value.set(pos.x, heightAt(pos.x, pos.z), pos.z); ctx.uniforms.uBlade.value.set(bar.x, bar.z, S.running ? 1 : 0);
  tools.setState(S); tools.update(dt); fx?.update(dt);
};
if (q.has('swap')) { tools.setTool(tool === 'pro' ? 'mower' : 'pro', 1.9); for (let i = 0, n = num('swap', 0.5) * 0.87 * 60; i < n; i++) step(1 / 60); }
for (let i = 0, n = num('sim', 0.8) * 60; i < n; i++) step(1 / 60);
if (q.has('burst')) { const bx = num('bx', 0) + pos.x, bz = pos.z - num('bd', 3); fx?.burst(q.get('burst')!, bx, heightAt(bx, bz) + num('by', 1), bz); for (let i = 0, n = num('bt', 0.5) * 60; i < n; i++) step(1 / 60); }

if (q.has('grass')) { // stand-in turf so scale and occlusion can be judged
  const blade = new THREE.PlaneGeometry(0.011, 1, 1, 4).translate(0, 0.5, 0), p = blade.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * 0.85)); p.setZ(i, y * y * 0.35); }
  blade.computeVertexNormals();
  const n = 90000, im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), n), m = new THREE.Matrix4(), e = new THREE.Euler(), c = new THREE.Color(); let k = 0;
  for (let i = 0; i < n * 2 && k < n; i++) {
    const x = pos.x + (Math.random() - 0.5) * 11, z = pos.z + 1 - Math.random() * 10, h = ctx.mask.heightFrac(x, z) * 0.62; if (h < 0.01 || x < WORLD.x0) continue;
    m.compose(new THREE.Vector3(x, heightAt(x, z), z), new THREE.Quaternion().setFromEuler(e.set((Math.random() - 0.5) * 0.4, Math.random() * 6.3, (Math.random() - 0.5) * 0.4)), new THREE.Vector3(1, h * (0.75 + Math.random() * 0.4), h)); im.setMatrixAt(k, m); im.setColorAt(k++, c.setRGB(0.07 + Math.random() * 0.05, 0.15 + Math.random() * 0.06, 0.025));
  }
  im.count = k; im.castShadow = im.receiveShadow = true; scene.add(im);
}
if (q.has('orbit')) { // detach the machine and look at it from outside
  const a = (q.get('orbit') || '1.6,1.3,-0.2,0,0.4,-1.1').split(',').map(Number), root = camera.children[0] as THREE.Object3D;
  const w = new THREE.Matrix4().multiplyMatrices(camera.matrixWorld, root.matrix); root.removeFromParent(); root.matrix.copy(w); scene.add(root);
  if (q.has('noarms')) root.children.forEach(o => { if ((o as THREE.InstancedMesh).isInstancedMesh) o.visible = false; });
  camera.position.set(pos.x + a[0], a[1], pos.z + a[2]); controls.target.set(pos.x + a[3], a[4], pos.z + a[5]); camera.fov = num('fov', 40); camera.updateProjectionMatrix(); controls.update();
}

if (q.has('flycam')) { // close-up of a butterfly
  const f = (fx as unknown as { life: { flies: { x: number; y: number; z: number }[] } }).life.flies[num('flycam', 0)];
  scene.remove(...scene.children.filter(o => (o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).count > 1000 && !q.has('grass')));
  camera.children[0].visible = false; const d = num('fd', 0.25);
  camera.position.set(f.x + d * 0.6, f.y + d * 0.7, f.z + d); controls.target.set(f.x, f.y, f.z); camera.fov = 35; camera.updateProjectionMatrix(); controls.update();
}

if (q.has('ui')) {
  const audio = await load('audio', 'GameAudio') as { unlock(): void; play(s: Sfx): void; update(dt: number, s: ToolState): void; setTool(t: ToolId): void; footstep(s: string): void; setPaused(p: boolean): void } | null;
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:8px;top:8px;display:flex;flex-wrap:wrap;gap:4px;max-width:420px'; document.body.append(box);
  const btn = (t: string, f: () => void) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { audio?.unlock(); f(); }; box.append(b); };
  for (const s of ['coin', 'sell', 'buy', 'denied', 'gate', 'full', 'click', 'clear', 'open', 'close'] as Sfx[]) btn(s, () => audio?.play(s));
  btn('engine', () => { S.running = !S.running; }); btn('load', () => { S.load = S.load ? 0 : 0.8; }); btn('blocked', () => { S.blocked = !S.blocked; });
  for (const t of ['trimmer', 'mower', 'pro'] as ToolId[]) btn(t, () => { tools.setTool(t, { trimmer: 0.75, mower: 1.15, pro: 1.9 }[t]); audio?.setTool(t); });
  for (const s of ['grass', 'gravel', 'mown']) btn('step ' + s, () => audio?.footstep(s));
  let paused = false; btn('pause', () => { paused = !paused; audio?.setPaused(paused); });
  addEventListener('mousemove', e => { if (e.buttons & 2) { S.lookDX = -e.movementX * 0.003; S.lookDY = -e.movementY * 0.003; pos.yaw += S.lookDX; pos.pitch += S.lookDY; } });
  extra.push({ init() {}, update: dt => { audio?.update(dt, S); S.lookDX = S.lookDY = 0; } });
}

if (q.has('prof')) {
  const T = (n: string, f: () => THREE.BufferGeometry | object) => { const a = performance.now(), g = f(); console.info(`init ${n} ${(performance.now() - a).toFixed(0)} ms ${(g as THREE.BufferGeometry).index ? (g as THREE.BufferGeometry).index!.count / 3 : ''}`); return g; };
  const H = await import('../src/tools/hands.ts'), D = await import('../src/tools/decals.ts'), A = await import('../src/tools/build.ts');
  T('glove', () => H.gloveGeometry(0.0033)); T('decal', () => D.decalTexture(1024, 4));
  for (const [n, f] of [['trimmer', (await import('../src/tools/trimmer.ts')).buildTrimmer], ['mower', (await import('../src/tools/mower.ts')).buildMower], ['pro', (await import('../src/tools/pro.ts')).buildPro]] as const) {
    const p = T(n, f) as ReturnType<typeof f>; T(n + ' ao', () => { A.bakeAO([{ g: p.body }, { g: p.engine, at: p.engineAt }, { g: p.bag.empty, at: p.bag.at }]); return {}; });
    console.info('init', n, 'body', p.body.index!.count / 3, 'engine', p.engine.index!.count / 3, 'wheel', (p.wheel?.index!.count ?? 0) / 3, 'bag', p.bag.empty.index!.count / 3);
  }
}
{ // offline audio: await __render('engine', { tool, solo }) returns 16-bit stereo WAV as base64
  const { GameAudio } = await import('../src/audio/index.ts');
  const render = async (kind: string, o: { tool?: ToolId; sec?: number; solo?: string; sfx?: Sfx; x?: number; z?: number; vol?: number; music?: number } = {}) => {
    const sec = o.sec ?? 12, ac = new OfflineAudioContext(2, 44100 * sec, 44100), A = new GameAudio();
    const c0 = performance.now(); A.flush(); const prep = performance.now() - c0;
    A.setTool(o.tool ?? 'mower'); A.attach(ac); A.setVolume(o.vol ?? 0.8, o.music ?? 0.5); if (o.x !== undefined) A.setPosition(o.x, o.z ?? 0);
    const kit = (A as unknown as { kit: Record<string, GainNode> }).kit;
    if (o.solo) for (const b of ['music', 'sfx', 'amb', 'machine']) if (!o.solo.includes(b)) kit[b].disconnect();
    const st: ToolState = { running: false, load: 0, speed: 0, forward: 0, lookDX: 0, lookDY: 0, fill: 0, blocked: false }; let stepAt = 0.4, n = 0;
    const cb = (t: number) => {
      if (kind === 'engine') { st.running = t > 2 && t < 10; st.load = t > 4 && t < 7.5 ? 0.75 + 0.2 * Math.sin(t * 5) : 0; st.blocked = t > 8 && t < 10; st.speed = 2; }
      if (kind === 'mix') { st.running = t > 3; st.load = t > 4 ? Math.max(0, 0.7 + 0.35 * Math.sin(t * 0.9) + 0.15 * Math.sin(t * 7)) : 0; st.speed = 2.4; if (t > stepAt) { stepAt = t + 0.48; A.footstep('mown'); } if (n === 0 && t > 12) { n = 1; A.play('sell', 1); } }
      if (kind === 'steps' && t > stepAt) { stepAt = t + 0.5; A.footstep((['grass', 'gravel', 'mown'] as const)[Math.min(2, t / sec * 3 | 0)]); }
      if (kind === 'sfx' && n === 0 && t > 0.1) { n = 1; A.play(o.sfx!, 1); }
      A.update(1 / 40, st);
    };
    for (let i = 0; i < sec * 40 - 2; i++) { const t = i / 40; void ac.suspend(t).then(() => { cb(t); void ac.resume(); }); }
    const b = await ac.startRendering(), L = b.getChannelData(0), Rr = b.getChannelData(1), v = new DataView(new ArrayBuffer(44 + L.length * 4)), w = (p: number, s: string) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + L.length * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, 44100, true); v.setUint32(28, 176400, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, L.length * 4, true);
    let peak = 0; for (let i = 0; i < L.length; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i])); v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, Rr[i])) * 32767, true); }
    const u = new Uint8Array(v.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return { peak, prep, wav: btoa(s) };
  };
  Object.assign(window, { __render: render });
}

Object.assign(window, { __feel: { tools, fx, S, ctx } });
let shown = false;
const live = q.has('live') || q.has('ui');
run(dt => {
  if (!q.has('orbit') && !q.has('flycam')) { if (live) step(dt); else place(); }
  for (const m of extra) m.update(dt);
}, () => {
  renderer.info.autoReset = false; renderer.info.reset();
  renderer.render(scene, camera);
  if (!shown) { shown = true;
    let main = 0, shad = 0, calls = 0; // cost of the held tool alone, shadow pass included
    camera.traverseVisible(o => { const m = o as THREE.InstancedMesh; if (!m.isMesh) return; const k = m.isInstancedMesh ? m.count : 1, g = m.geometry, l = g.userData.lod as number[] | undefined; const ic = (g as THREE.InstancedBufferGeometry).instanceCount; main += (l ? l[0] : g.index?.count ?? 0) / 3 * k * (Number.isFinite(ic) && ic > 0 ? ic : 1); calls++; if (m.castShadow) { shad += (l ? l[1] : g.index!.count) / 3 * k; calls++; } });
    console.info(`init held tool: main ${main | 0} + shadow ${shad | 0} tris, ${calls} calls`); console.info(`init tools ${initMs.toFixed(0)} ms, fx ${fxMs.toFixed(0)} ms; calls ${renderer.info.render.calls} tris ${renderer.info.render.triangles}`); }
});
