/** The hall behind the showroom's doors: built when somebody first goes in, lit once, and the town rests meanwhile. */
import * as THREE from 'three';
import type { Ctx, EnvironmentModule, Quality } from '../core/types.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { Model, release, shape, type Shape } from '../vehicles/model.ts';
import { INSIDE } from '../vehicles/paint.ts';
import { bake, floorLight, hall } from './build.ts';
import { HALL } from './floor.ts';
import { LIFTED, PARKED, ROOM as R, WALL } from './plan.ts';
import { floorMaterial, glowMaterial, paneMaterial, shared, solidMaterial } from './skin.ts';

/** A phone gets the light room: no second picture for the floor, everything it mirrors is in the baked one. */
export const tierOf = (q: Quality) => (q.id === 'low' || q.beat ? 0 : q.id === 'medium' ? 1 : 2);

/** Letters as a picture: sharp in red, their glow in green. */
function lettering(text: string, w: number, h: number): THREE.CanvasTexture[] {
  const make = (blur: number, s: number) => { const c = document.createElement('canvas'); c.width = w * s; c.height = h * s; const g = c.getContext('2d')!; g.scale(s, s); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${h * 0.4}px "Be Vietnam Pro", sans-serif`; (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${h * 0.02}px`; if (blur) g.filter = `blur(${blur * s}px)`; for (let i = 0; i < (blur ? 2 : 1); i++) g.fillText(text, w / 2, h * 0.53); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  return [make(0, 1), make(h * 0.1, 0.25)];
}

export class Hall {
  readonly group = new THREE.Group(); readonly u = shared();
  private ctx: Ctx; private env: EnvironmentModule; private mats: THREE.ShaderMaterial[] = []; private shapes = new Map<string, Shape>(); private models: Model[] = [];
  private mirror?: THREE.WebGLRenderTarget; private seen = { value: null as THREE.Texture | null }; private view = { value: new THREE.Matrix4() }; private cam = new THREE.PerspectiveCamera(); private floor!: THREE.Mesh;
  probe?: THREE.WebGLRenderTarget; street?: THREE.WebGLRenderTarget; tier: number;
  constructor(ctx: Ctx, env: EnvironmentModule) { this.ctx = ctx; this.env = env; this.tier = tierOf(ctx.quality); this.group.name = 'hall'; this.group.position.set(HALL.x, 0, HALL.z); void this.env; }

  /** Everything that needs no graphics chip, in small steps. */
  async build(progress: (p: number) => void = () => {}) {
    const t = this.tier, { solid, glass } = hall([0.5, 0.8, 1][t]); let last = performance.now(); const rest = async (p: number) => { if (performance.now() - last > 24) { progress(p); await new Promise(r => setTimeout(r)); last = performance.now(); } };
    for (const p of bake(solid)) await rest(p * 0.5); const f = floorLight([0.3, 0.24, 0.18][t]); let q = f.next(); while (!q.done) { await rest(0.5 + q.value * 0.2); q = f.next(); }
    const sm = solidMaterial(this.u, t > 0), gm = paneMaterial(this.u); if (t > 0) { const s = this.ctx.renderer.getDrawingBufferSize(new THREE.Vector2()); this.mirror = new THREE.WebGLRenderTarget(Math.max(64, s.x >> 1), Math.max(64, s.y >> 1), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.seen.value = this.mirror.texture; }
    const fm = floorMaterial(this.u, q.value, this.seen, this.view); this.mats.push(sm, gm, fm); for (const m of this.mats) (m.uniforms.uOrigin.value as THREE.Vector3).copy(this.group.position);
    this.group.add(new THREE.Mesh(solid, sm)); const g = new THREE.Mesh(glass, gm); g.renderOrder = 4; this.group.add(g);
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(R.x1 - R.x0, R.z1 - R.z0).rotateX(-Math.PI / 2).translate((R.x0 + R.x1) / 2, 0, (R.z0 + R.z1) / 2), fm); this.floor.onBeforeRender = this.reflect; this.group.add(this.floor);
    await document.fonts.load('600 40px "Be Vietnam Pro"', 'Showroom Bến Nắng').catch(() => {});
    const W = 6.2, H = 1.2, [sharp, soft] = lettering('Showroom Bến Nắng', 2048, 396), cx = (WALL.x0 + WALL.x1) / 2 + 1.05 /* clear of the words at the top left of the shop */, put = (m: THREE.Material, z: number, o = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m); p.position.set(cx, 2.95, R.z0 + z); p.renderOrder = o; this.group.add(p); };
    put(glowMaterial(soft, 0xffd2a0, 0.85, 1, true), 0.006, 1); for (let i = 0; i < 5; i++) put(glowMaterial(sharp, i < 4 ? 0x2a2420 : 0xfff3df, i < 4 ? 0.8 : 1.9, 1), 0.05 + i * 0.008, 2);
    const c = PARKED.find(p => p.id === 'gt3')!; this.under(1, c.x, c.z, c.yaw, 0.84, 2.12);
    for (const [i, p] of [...PARKED, LIFTED].entries()) { this.model(p.id, p.paint, p.x, 'y' in p ? (p.y as number) : 0, p.z, p.yaw); await rest(0.7 + (0.3 * i) / PARKED.length); }
    this.group.updateMatrixWorld(true); progress(1);
  }
  private window(t: THREE.Texture) {
    const n = 24, g = new THREE.PlaneGeometry(1, 1, n, 1), p = g.getAttribute('position'), uv = g.getAttribute('uv'), wide = 34, high = wide * 0.42; for (let i = 0; i < p.count; i++) { const a = (uv.getX(i) - 0.5) * 1.75, y = uv.getY(i); p.setXYZ(i, -Math.sin(a) * 17, (y - 0.5) * high + 2.6, R.z1 - 4 + Math.cos(a) * 14); } g.computeVertexNormals();
    this.group.add(new THREE.Mesh(g, glowMaterial(t, 0xf2f6ff, this.gain, 0)));
  }
  /** How bright the street is through the glass. */ gain = 1.3;
  /** For the bench: some other picture in the big windows. */ outside(t: THREE.Texture) { this.window(t); }
  private model(id: keyof typeof VEHICLES, paint: number, x: number, y: number, z: number, yaw: number) {
    const b = BUILD[id]!; let s = this.shapes.get(id); if (!s) this.shapes.set(id, s = shape(b.make([0.2, 0.3, 0.45][this.tier]))); const m = new Model(s, b.wheels, b.radius, false), c = VEHICLES[id].paints[Math.min(paint, VEHICLES[id].paints.length - 1)]; m.paint(c.body, c.accent);
    if (VEHICLES[id].kind === 'bike') { m.tilt.rotation.z = 0.13; m.stand(1); } m.lamps({ head: 0.25, brake: 0 }); m.root.position.set(x, y, z); m.root.rotation.y = yaw; m.root.traverse(o => { o.castShadow = o.receiveShadow = false; }); m.mat.envMapIntensity = 0.5; m.glass.envMapIntensity = 0.5; this.group.add(m.root); this.models.push(m);
  }
  /** Take the town's picture from the doorway for the big windows: the light is the real light out there. */
  capture(scene: THREE.Scene, hide: THREE.Object3D[] = [], eye = new THREE.Vector3(52.6, 1.6, -111.9), to = new THREE.Vector3(70, 2.4, -111.9)) {
    const vis = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; });
    const r = this.ctx.renderer, w = this.tier ? 1536 : 768, t = this.street = new THREE.WebGLRenderTarget(w, w * 0.42, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: this.tier ? 4 : 0 }), c = new THREE.PerspectiveCamera(50, 1 / 0.42, 0.1, 900); c.position.copy(eye); c.lookAt(to); c.updateMatrixWorld(true);
    const old = r.getRenderTarget(); r.setRenderTarget(t); r.render(scene, c); r.setRenderTarget(old); hide.forEach((o, i) => { o.visible = vis[i]; });
    this.window(t.texture);
  }
  /** Draw the room once into a cube from the middle of the stage; vehicles and polished things mirror it from then on. */
  light(scene: THREE.Scene, hide: THREE.Object3D[] = []) {
    const r = this.ctx.renderer, at = this.u.uAt.value.set(0, 1, 0), pm = new THREE.PMREMGenerator(r), was = scene.environment, vis = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); this.u.uHas.value = 0; const sharp = this.floor.onBeforeRender; this.floor.onBeforeRender = () => {};
    const uSharp = (this.mats[2].uniforms.uSharp as { value: number }), s = uSharp.value; uSharp.value = 0; const day = this.mats[0].uniforms.uDay as { value: number }; day.value = 0.34; /* the open sky of the court would wash the colour out of every flank that faces it */ const wAt = new THREE.Vector3().addVectors(this.group.position, at); const car = this.u.uCar.value.map(v => v.w); for (const v of this.u.uCar.value) v.w = 0;
    for (let i = 0; i < 2; i++) { const p = pm.fromScene(scene, 0, 0.1, 80, { size: this.tier ? 512 : 256, position: wAt }); this.probe?.dispose(); this.probe = p; this.u.uProbe.value = p.texture; this.u.uHas.value = 1; scene.environment = p.texture; }
    pm.dispose(); this.floor.onBeforeRender = sharp; uSharp.value = s; day.value = 1; car.forEach((w, i) => { this.u.uCar.value[i].w = w; }); hide.forEach((o, i) => { o.visible = vis[i]; }); void was;
    INSIDE.lo.value.set(R.x0, 0, R.z0).add(this.group.position); INSIDE.hi.value.set(R.x1, R.h, R.z1).add(this.group.position); INSIDE.at.value.set(wAt.x, wAt.y, wAt.z, 1);
  }
  /** What stands there, for the soft shadow under it: 0 on the ring, 1 the car by the court, 2 the player. */
  under(i: number, x: number, z: number, yaw: number, hx: number, hz: number, k = 1) { this.u.uCar.value[i].set(x, z, yaw, k); this.u.uSize.value[i].set(hx, hz, Math.min(hx, hz) * 0.7, 0); }

  /** The hall once more, upside down, for the polished floor. */
  private busy = false; private plane = new THREE.Plane(); private clip = new THREE.Vector4(); private q = new THREE.Vector4();
  private reflect = (r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera) => {
    if (!this.mirror || this.busy) return; this.busy = true; const c = this.cam, e = cam as THREE.PerspectiveCamera;
    const pos = new THREE.Vector3().setFromMatrixPosition(e.matrixWorld), dir = new THREE.Vector3(0, 0, -1).transformDirection(e.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(e.matrixWorld);
    c.position.set(pos.x, -pos.y, pos.z); c.up.set(-up.x, up.y, -up.z); c.lookAt(pos.x + dir.x, -pos.y - dir.y, pos.z + dir.z); c.near = e.near; c.far = e.far; c.projectionMatrix.copy(e.projectionMatrix); c.projectionMatrix.elements[9] *= -1; /* this camera hangs upside down */ c.updateMatrixWorld(true);
    this.view.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // cut off what is below the floor
    this.plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0.002, 0)).applyMatrix4(c.matrixWorldInverse); const { clip, q, plane } = this, P = c.projectionMatrix.elements; clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    q.set((Math.sign(clip.x) + P[8]) / P[0], (Math.sign(clip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); clip.multiplyScalar(2 / clip.dot(q)); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1; P[14] = clip.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const old = r.getRenderTarget(), sh = r.shadowMap.autoUpdate, info = { ...r.info.render }; this.floor.visible = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.mirror); r.clear(); r.render(scene, c); r.setRenderTarget(old); r.shadowMap.autoUpdate = sh; this.floor.visible = true; Object.assign(r.info.render, info); this.busy = false;
  };
  /** Nobody is in here any more. */
  away() { INSIDE.at.value.w = 0; this.group.removeFromParent(); }
  dispose() { this.away(); for (const m of this.models) m.dispose(); for (const s of this.shapes.values()) release(s); this.group.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose(); }); for (const m of this.mats) m.dispose(); this.mirror?.dispose(); this.probe?.dispose(); this.street?.dispose(); this.group.removeFromParent(); }
}
export { HALL };
