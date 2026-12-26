import * as THREE from 'three';
import { ISLAND } from '../core/config.ts';
import { INDOORS } from '../core/town.ts';
import { Woods } from '../island/woods.ts';
import { TREES } from '../core/layout.ts';
import { lightenAll, TOUCH } from '../core/device.ts';
import type { Ctx, EnvironmentModule, Quality } from '../core/types.ts';
import { air, SUN_DIR, setAir, setPlain, uAir, uNight } from './air.ts';
import { FOG_DENSITY, HAZE, patchChunks } from './atmosphere.ts';
import { NightLights } from './lights.ts';
import { makeAtlas, type Atlas } from './atlas.ts';
import { Bushes, Drift, litterGeometry } from './bushes.ts';
import { foliageDepthMaterial, foliageMaterial, foliageUniforms } from './foliage.ts';
import { makeHills } from './hills.ts';
import { Post, WAYS } from './post.ts';
import { Sky } from './sky.ts';
import { PASSES, Sun } from './sun.ts';
import { nameOf } from '../core/quality.ts';
import { Trees } from './trees.ts';
import { recall, tune, type Shelf } from './tune.ts';

export { BUSH_COLLIDERS } from './bushes.ts';

patchChunks();
const pause = () => new Promise<void>(r => setTimeout(r));

/** Owns sun, sky, fog, trees, bushes and the final render. */
export class Environment implements EnvironmentModule {
  readonly group = new THREE.Group();
  /** Overall exposure, tuned for the late-afternoon sun. */
  exposure = 1.12;
  private ctx: Ctx;
  private quality: Quality;
  private sky = new Sky();
  private sun: Sun;
  private post: Post;
  private trees: Trees;
  private bushes = new Bushes();
  private drift?: Drift;
  private atlas?: Atlas;
  private leafMats: THREE.MeshLambertMaterial[] = [];
  private time = 0;
  private eye = new THREE.Vector3();
  private size = new THREE.Vector2(1, 1); private was = new THREE.Vector2();

  constructor(ctx: Ctx) {
    this.ctx = ctx; this.quality = ctx.quality;
    this.sun = new Sun(ctx.scene, ctx.renderer);
    this.post = new Post(ctx.renderer, ctx.quality);
    this.trees = new Trees(ctx);
    this.group.name = 'environment';
  }

  async init(progress: (p: number) => void = () => {}) {
    const { ctx } = this, { scene, renderer: r } = ctx, q = this.quality;
    this.tell();
    r.toneMapping = THREE.CustomToneMapping;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = q.shadowMap > 0; r.shadowMap.type = THREE.PCFShadowMap;

    scene.fog = new THREE.FogExp2(new THREE.Color(0.66, 0.70, 0.72), FOG_DENSITY);
    if (ISLAND.on) scene.fog.color.set(HAZE[q.id], 0, 0);
    scene.background = null;
    const hemi = this.hemi = new THREE.HemisphereLight(new THREE.Color(0.80, 0.88, 1.0), new THREE.Color(0.46, 0.45, 0.26), 0.35);
    this.group.add(this.sky.mesh, hemi, this.lights.group);
    scene.add(this.group);
    this.sky.bake(r, scene, q);
    scene.environmentIntensity = 0.9;
    progress(0.1); await pause();

    // an atlas of 16 tiles, so twice the usual texture edge still means small tiles
    this.atlas = makeAtlas(Math.min(2048, q.textureSize * 2), Math.min(4, r.capabilities.getMaxAnisotropy()));
    progress(0.3); await pause();

    const a2c = this.post.smooth;
    const near = foliageMaterial(ctx, this.atlas, { lod: 1, a2c }), far = foliageMaterial(ctx, this.atlas, { lod: 0, a2c });
    this.leafMats = [near, far];
    const depth = foliageDepthMaterial(ctx, this.atlas, 1), depthFar = foliageDepthMaterial(ctx, this.atlas, 0);
    await this.trees.build(near, far, depth, async p => { progress(0.3 + p * 0.5); await pause(); });
    if (!ISLAND.on) this.bushes.build(far, depthFar);
    progress(0.9); await pause();

    const litter = new THREE.Mesh(litterGeometry(), far);
    litter.receiveShadow = true; litter.name = 'litter'; litter.matrixAutoUpdate = false;
    this.drift = new Drift(far); this.drift.mesh.receiveShadow = true;
    this.group.add(this.trees.group, this.bushes.group, this.drift.mesh); if (!ISLAND.on) this.group.add(litter, makeHills(far));
    if (!ISLAND.on) { lightenAll(this.trees.group); lightenAll(this.bushes.group); } // the woods of the island cut their own from these again
    if (ISLAND.on) this.grow = parts => { const w = new Woods(ctx, this.trees, this.atlas!, { mid: near, far, depth }, this.leafMats[0].alphaToCoverage, parts); this.woods?.dispose(); return this.woods = w; }; if (!ISLAND.later) this.group.add(this.grow!().group);
    this.applyQuality(q);
    r.getSize(this.size); this.resize(this.size.x, this.size.y);
    progress(1);
  }

  private woods?: Woods; private grow?: (parts?: ReturnType<typeof Woods.parts> extends Generator<void, infer P> ? P : never) => Woods;
  /** Builds the woods while the game may already be running. */
  async begin() {
    if (!this.grow || this.woods) return; const q = this.quality.id, run = Woods.parts(this.ctx); let s = run.next(); while (!s.done) { await pause(); s = run.next(); }
    const w = this.grow(s.value); await this.adopt(w.group, this.group); if (q !== this.quality.id && this.woods === w) this.group.add(this.grow().group);
  }
  /** Makes the materials of something new ready, then lets it into the picture. */
  async adopt(o: THREE.Object3D, to: THREE.Object3D = this.ctx.scene) { await this.ready(o); to.add(o); }
  /** Waits until the woods round the camera are planted. */
  async settle() { while (this.woods && !this.woods.update(12) && this.woods.next < 700) await pause(); }
  private outside = 0; private hemi?: THREE.HemisphereLight; readonly lights = new NightLights();
  /** Hour of the day, or null for the late afternoon that pictures and measurements are made in. */ hour: number | null = null;
  private shown: number | null = null; private room: Parameters<NonNullable<EnvironmentModule['indoors']>>[0] = null; private open = 1;
  /** Sun, sky, haze and lamps for the hour. */
  private follow() {
    const h = this.hour, r = this.room, n = h === null ? -1 : h; if (r && !r.live && !r.lamps) return; if (this.shown !== null && Math.abs(n - this.shown) < 0.004) return; this.shown = n;
    if (h === null) setPlain(); else setAir(h);
    if (r?.lamps && h !== null) { // at home the rooms were lit for the afternoon: after dark the sun leaves the floor and the lamps stay on
      const k = 1 - uNight.value, a = uAir.value; air.dir.copy(SUN_DIR); air.light.setRGB(1, 0.86, 0.63); air.power = 8.6 * k * k + 0.002; a[21] = 0.62 + 0.38 * k; a[22] = 0.52 + 0.48 * k; a[23] = 0.42 + 0.58 * k; this.open = 1;
    } else this.open = air.open;
    this.tell();
  }
  private tell() {
    const u = this.ctx.uniforms, a = uAir.value; u.uSunDir.value.copy(air.dir); u.uSunColor.value.copy(air.light).multiplyScalar(air.power);
    if (this.sun.near.intensity > 0) this.sun.shine(); // the showroom has put out every light but its own
    if (this.hemi) this.hemi.color.setRGB(0.80 * a[21], 0.88 * a[22], a[23]), this.hemi.groundColor.setRGB(0.46 * a[21], 0.45 * a[22], 0.26 * a[23]);
  }
  indoors(room: Parameters<NonNullable<EnvironmentModule['indoors']>>[0]) {
    this.outside ||= this.exposure; this.exposure = room?.exposure ?? this.outside; this.room = room; this.shown = null; this.sun.indoors(room);
    if (room && !room.live) { setPlain(); this.open = 1; this.tell(); } else this.follow();
  }

  private applyQuality(q: Quality) {
    foliageUniforms.uKeep.value = q.foliage;
    this.sun.setQuality(q); this.trees.setQuality(q); this.bushes.setQuality(q); this.drift?.setQuality(q);
  }

  setQuality(q: Quality) {
    const same = nameOf(q) === nameOf(this.quality); this.quality = q;
    if (same) return this.resize(this.size.x, this.size.y); // only the number of pixels: no new shadows or leaves for that
    this.ctx.renderer.shadowMap.enabled = q.shadowMap > 0;
    if (ISLAND.on) this.ctx.scene.fog!.color.r = HAZE[q.id];
    this.applyQuality(q);
    this.resize(this.size.x, this.size.y);
    const a2c = this.post.smooth;
    // switching between the MSAA target and the bare canvas changes how leaf edges are resolved
    for (const m of this.leafMats) if (m.alphaToCoverage !== a2c) { m.alphaToCoverage = a2c; m.needsUpdate = true; }
    if (this.woods?.group.parent && this.woods.made !== q.id && this.grow) this.group.add(this.grow().group);
  }

  private buffer(): [number, number] { const v = this.ctx.renderer.getDrawingBufferSize(new THREE.Vector2()); return [Math.max(1, v.x), Math.max(1, v.y)]; }

  resize(w: number, h: number) {
    const { renderer: r, camera } = this.ctx;
    this.size.set(w, h);
    const pr = Math.min(window.devicePixelRatio || 1, this.quality.pixelRatio), was = r.getSize(this.was);
    if (pr !== r.getPixelRatio() || was.x !== w || was.y !== h) { r.setPixelRatio(pr); r.setSize(w, h); } // giving the canvas its size again empties it
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
    this.post.setup(this.quality, ...this.buffer());
  }

  private device() { const gl = this.ctx.renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return [navigator.userAgent, x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '', nameOf(this.quality), screen.width * screen.height, devicePixelRatio].join('|'); }
  private use(i: number) { this.post.way = WAYS[i]; this.resize(this.size.x, this.size.y); }
  /** Before anything is made ready: the way of keeping the picture that was the quickest on this phone. */
  recall(shelf: Shelf) { const w = this.quality.beat ? recall(shelf, this.device(), this.post.ways) : null; if (w) this.use(w); }
  /** Behind the loading picture, once on every phone: find that way, among those that look alike. */
  async tune(shelf: Shelf) {
    const r = this.ctx.renderer, gl = r.getContext(), dot = new Uint8Array(4), device = this.device(); if (!this.quality.beat || this.post.ways < 2 || recall(shelf, device, this.post.ways) !== null) return;
    const w = await tune({
      ways: this.post.ways, now: () => performance.now(), pause: () => new Promise(k => setTimeout(k)), use: i => this.use(i),
      draw: n => { const t = performance.now(); for (let i = 0; i < n; i++) this.render(0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return performance.now() - t; }, // reading one dot waits for all of it
    }, shelf, device);
    if (w) this.handOver(); // what is not in view has only met the first way
  }

  update(dt: number) {
    const { uniforms: u, camera } = this.ctx;
    this.time += dt; this.follow();
    // a light breeze that wanders a little and swells now and then
    const t = u.uTime.value, a = 0.42 + 0.35 * Math.sin(t * 0.043) + 0.12 * Math.sin(t * 0.17), k = 0.42 + 0.16 * Math.sin(t * 0.11) + 0.14 * Math.sin(t * 0.31 + 1.3) * Math.sin(t * 0.07);
    u.uWind.value.set(Math.cos(a) * k, -Math.sin(a) * k);
    this.drift?.update(dt, t, u.uWind.value, camera.getWorldPosition(this.eye));
  }

  render(dt: number) {
    const { scene, camera } = this.ctx;
    camera.updateMatrixWorld();
    camera.getWorldPosition(this.eye);
    foliageUniforms.uEye.value.copy(this.eye);
    this.trees.update(this.eye); if (this.eye.x < INDOORS) this.woods?.update(1.5);
    this.sky.update(this.time);
    this.sun.update(dt, camera);
    this.lights.update(this.eye, !this.room || !!this.room.live);
    for (const f of PASSES) f('main');
    this.post.exposure = this.exposure * this.open;
    this.post.render(scene, camera, dt);
    for (const f of PASSES) f('main'); // what a shadow map hid shows again, also when the next picture comes without a step of the game
  }

  /** Give the graphics chip every mesh and picture now. Left to when something first comes into view, each would hold up a frame of the game. */
  private handOver() {
    const { renderer: r, scene, camera } = this.ctx, was: { o: THREE.Object3D; seen: boolean; cull: boolean; cast: boolean; g?: THREE.BufferGeometry; n: number }[] = [], sm = r.shadowMap, auto = sm.autoUpdate, real = this.post.target, rt = real && new THREE.WebGLRenderTarget(4, 4, { format: real.texture.format as THREE.PixelFormat, type: real.texture.type, samples: real.samples }); // as many samples as the real one: chips keep a finished shader for each
    scene.traverse(o => { if ((o as THREE.Light).isLight) return; const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; was.push({ o, seen: o.visible, cull: o.frustumCulled, cast: o.castShadow, g, n: g?.drawRange.count ?? 0 }); });
    for (const w of was) { w.o.visible = true; w.o.frustumCulled = false; if (w.g) w.g.drawRange.count = Math.min(3, w.n); }
    const old = r.getRenderTarget(); sm.autoUpdate = false; r.setRenderTarget(rt);
    try {
      r.render(scene, camera); if (!sm.enabled) return;
      for (const w of was) w.o.castShadow = true; sm.autoUpdate = true; this.sun.renew(); r.render(scene, camera); // and once as shadows, which have shaders of their own
    } finally { this.sun.renew(); r.setRenderTarget(old); sm.autoUpdate = auto; rt?.dispose(); for (let i = was.length; i--;) { const w = was[i]; w.o.visible = w.seen; w.o.frustumCulled = w.cull; w.o.castShadow = w.cast; if (w.g) w.g.drawRange.count = w.n; } }
  }

  async warm(progress: (p: number) => void) { await this.ready(this.ctx.scene, progress); if (TOUCH) this.handOver(); }
  private async ready(root: THREE.Object3D, progress: (p: number) => void = () => {}) {
    const { renderer: r, scene, camera } = this.ctx, seen = new Set<string>(), list: THREE.Object3D[] = [];
    root.traverse(o => {
      const m = (o as THREE.Mesh).material; if (!m) return;
      const key = [m].flat().map(x => x.uuid).join() + (o as THREE.InstancedMesh).isInstancedMesh + (o as THREE.BatchedMesh).isBatchedMesh + o.receiveShadow;
      if (!seen.has(key)) { seen.add(key); list.push(o); }
    });
    let ready = 0, t = performance.now(); const all: Promise<unknown>[] = [];
    for (const o of list) {
      const old = r.getRenderTarget(); r.setRenderTarget(this.post.target); // materials are built for the surface they will be drawn on
      all.push(r.compileAsync(o, camera, scene).then(() => progress(++ready / list.length))); r.setRenderTarget(old);
      if (performance.now() - t > 30) { await new Promise(k => setTimeout(k)); t = performance.now(); }
    }
    await Promise.race([Promise.all(all), new Promise(k => setTimeout(k, 15000))]);
  }

  /** Triangle counts of the tree models, for the harness. */
  stats() { return { trees: this.trees.stats(), placed: TREES.length }; }
}
