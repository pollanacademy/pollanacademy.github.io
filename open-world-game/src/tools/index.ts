import * as THREE from 'three';
import { TOOL_SHAPE, type ToolId } from '../core/config.ts';
import { heightAt } from '../core/ground.ts';
import type { Ctx, Quality, ToolState, ToolsModule } from '../core/types.ts';
import { SoftSprites } from '../fx/sprites.ts';
import { addShadowLod, bakeAO, Builder, castLod, setDetail, widen } from './build.ts';
import { decalTexture } from './decals.ts';
import { gloveGeometry, sleeveGeometry } from './hands.ts';
import { gripMatrix, type MachineParts } from './machine.ts';
import { toolMaterial, uShake } from './material.ts';
import { buildMower } from './mower.ts';
import { M } from './parts.ts';
import { buildPro } from './pro.ts';
import { buildTrimmer } from './trimmer.ts';

const IDS: ToolId[] = ['trimmer', 'mower', 'pro'];
const BUILD: Record<ToolId, () => MachineParts> = { trimmer: buildTrimmer, mower: buildMower, pro: buildPro };
/** Where each machine touches the ground, for following slopes: rear and front contact z. */
const STANCE: Record<ToolId, [rear: number, front: number]> = { trimmer: [0, -TOOL_SHAPE.trimmer.reach], mower: [0.25 - TOOL_SHAPE.mower.reach, -0.23 - TOOL_SHAPE.mower.reach], pro: [0.8 - TOOL_SHAPE.pro.reach, -0.53 - TOOL_SHAPE.pro.reach] };
/** Tessellation, glove cell and shadow cell per preset. */
const LOD: Record<Quality['id'], [detail: number, glove: number, shadow: number]> = { low: [0.34, 0.0062, 0.09], medium: [0.6, 0.0046, 0.05], phone: [0.6, 0.0046, 0.05], high: [0.7, 0.0038, 0.045], ultra: [0.85, 0.0033, 0.04] };
const damp = (a: number, b: number, k: number, dt: number) => b + (a - b) * Math.exp(-k * dt);
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const FORE = 0.275, UPPER = 0.32;

interface Rig {
  id: ToolId; p: MachineParts;
  group: THREE.Group; body: THREE.Mesh; decals: THREE.Mesh; wheels?: THREE.InstancedMesh;
  bag: THREE.Mesh; bagFill: number; head?: THREE.Group; lines?: THREE.Mesh; blur?: THREE.Mesh;
  wrist: [THREE.Vector3, THREE.Vector3]; width: number;
}

export class Tools implements ToolsModule {
  private ctx: Ctx;
  private root = new THREE.Group();   // player's feet, yaw only
  private rigs = new Map<ToolId, Rig>();
  private cur?: Rig;
  private want: { id: ToolId; width: number } = { id: 'trimmer', width: 0.75 };
  private swap = 0;                   // 0 = up, 1 = fully lowered
  private swapDir = 0;
  private fore?: THREE.InstancedMesh; private upper?: THREE.InstancedMesh; private lod = ''; private build = 0;
  private puffs?: SoftSprites;
  private decalMat!: THREE.MeshStandardMaterial;
  private s: ToolState = { running: false, load: 0, speed: 0, forward: 0, lookDX: 0, lookDY: 0, fill: 0, blocked: false };
  private t = 0; private rpm = 0; private load = 0; private roll = 0; private phase = 0; private walk = 0;
  private yawLag = 0; private yawVel = 0; private pitchLag = 0; private pitchVel = 0; private kick = 0; private puffAt = 0; private wasRunning = false;
  private tiltX = 0; private tiltZ = 0; private grounded = false;
  private m = new THREE.Matrix4(); private m2 = new THREE.Matrix4(); private q = new THREE.Quaternion(); private q2 = new THREE.Quaternion(); private e = new THREE.Euler(0, 0, 0, 'YXZ');
  private v = new THREE.Vector3(); private v2 = new THREE.Vector3(); private v3 = new THREE.Vector3(); private one = new THREE.Vector3(1, 1, 1); private pole = new THREE.Vector3(); private cam = new THREE.Vector3();

  constructor(ctx: Ctx) { this.ctx = ctx; }

  async init(progress?: (p: number) => void) {
    const { ctx } = this, q = ctx.quality;
    const pause = () => new Promise<void>(r => setTimeout(r));
    const tex = decalTexture(q.textureSize, Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy()));
    this.decalMat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
    this.decalMat.onBeforeCompile = s => { s.uniforms.uShake = uShake; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEng; uniform vec3 uShake;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += uShake * aEng;'); };
    this.root.matrixAutoUpdate = false;
    ctx.camera.add(this.root);
    this.puffs = new SoftSprites(ctx, 28);
    progress?.(0.1); await pause();
    await this.make(q, pause, progress);
  }

  /** Build arms and machines for a preset, then swap them in for the old ones. */
  private async make(q: Quality, pause: () => Promise<void>, progress?: (p: number) => void) {
    const job = ++this.build, [dt, cell, sh] = LOD[q.id], low = q.id === 'low', made: Rig[] = [], cloth = toolMaterial(0.5);
    this.lod = q.id;
    const glove = gloveGeometry(cell); progress?.(0.25); await pause();
    const seg = (len: number, r0: number, r1: number, seed: number, cuff: boolean) => {
      const b = new Builder(); b.add(sleeveGeometry(len, r0, r1, seed, cuff, low), M.sleeve);
      const im = new THREE.InstancedMesh(b.build(), cloth, 2);
      im.receiveShadow = true; im.frustumCulled = false; // the player's own body casts no shadow, so neither do loose arms
      return im;
    };
    const fore = seg(FORE, 0.0325, 0.043, 3, true), upper = seg(UPPER, 0.0438, 0.051, 8, false);
    for (let i = 0; i < IDS.length; i++) {
      setDetail(dt); const p = BUILD[IDS[i]](); setDetail(1);
      made.push(await this.makeRig(IDS[i], p, glove, q.shadowMap < 1536 ? 0 : sh, pause)); // small shadow maps redraw only now and then, a held tool would leave a stale shadow
      progress?.(0.25 + 0.25 * (i + 1)); await pause();
    }
    glove.dispose();
    const old = [...this.rigs.values()].map(r => r.group as THREE.Object3D).concat(this.fore ?? [], this.upper ?? []);
    const drop = (o: THREE.Object3D) => { o.removeFromParent(); o.traverse(c => { const m = c as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); if (m.material !== this.decalMat) (m.material as THREE.Material).dispose(); } if ((c as THREE.InstancedMesh).isInstancedMesh) (c as THREE.InstancedMesh).dispose(); }); };
    if (job !== this.build) { for (const o of [fore, upper, ...made.map(r => r.group)]) drop(o); return; } // a newer preset overtook this one
    old.forEach(drop);
    this.fore = fore; this.upper = upper; this.root.add(fore, upper);
    const now = this.cur;
    for (const r of made) { r.group.visible = false; this.rigs.set(r.id, r); this.root.add(r.group); }
    if (now) this.show(now.id, now.width); else this.show(this.want.id, this.want.width);
  }

  private async makeRig(id: ToolId, p: MachineParts, glove: THREE.BufferGeometry, cell: number, pause: () => Promise<void>): Promise<Rig> {
    const mat = toolMaterial(p.wear);
    await pause();
    const g = new THREE.Group();
    const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => {
      const o = new THREE.Mesh(geo, m); o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o;
    };
    const hands = new Builder(), wrist = p.grips.map((gr, i) => {
      const M4 = gripMatrix(gr, i ? 1 : -1), baked = glove.clone().applyMatrix4(M4);
      if (!i) { const ix = baked.index!; for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k + 1); ix.setX(k + 1, ix.getX(k + 2)); ix.setX(k + 2, a); } }
      hands.add(baked, M.skin); baked.dispose();
      return new THREE.Vector3(0, 0.0125, 0.134).applyMatrix4(M4);
    }) as [THREE.Vector3, THREE.Vector3];
    const handGeo = hands.build();
    const seat = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(p.engineRot ?? [0, 0, 0]), 'YXZ')).setPosition(...p.engineAt);
    p.engine.applyMatrix4(seat); p.engineDecals.applyMatrix4(seat);
    bakeAO([{ g: p.body }, { g: p.engine }, { g: p.bag.empty, at: p.bag.at }, { g: handGeo }]);
    if (p.wheel) bakeAO([{ g: p.wheel, at: [0, 5, 0], low: 0.62 }]);
    if (p.head) { bakeAO([{ g: p.head.geo, at: [0, 5, 0], low: 0.7 }]); }
    await pause();
    // body, engine and gloves share one buffer; the deck part can stretch, the engine part shakes
    const whole = merge([p.body, handGeo, p.engine], 2); if (cell) addShadowLod(whole, cell);
    const body = mesh(whole, mat, g); if (cell) castLod(body);
    const decals = mesh(merge([p.decals, p.engineDecals], 1), this.decalMat, g);
    const bagGeo = p.bag.empty.clone(); if (cell) addShadowLod(bagGeo, cell);
    const bag = mesh(bagGeo, mat, g); if (cell) castLod(bag);
    bag.position.set(...p.bag.at);
    const rig: Rig = { id, p, group: g, body, decals, bag, bagFill: -1, wrist, width: p.baseWidth };
    if (p.wheel) {
      if (cell) addShadowLod(p.wheel, cell * 0.8);
      const w = new THREE.InstancedMesh(p.wheel, mat, p.wheels.length); if (cell) castLod(w); w.receiveShadow = true; w.frustumCulled = false; g.add(w); rig.wheels = w;
    }
    if (p.head) {
      const h = new THREE.Group(); h.position.set(...p.head.at); h.rotation.x = p.head.tilt; g.add(h); rig.head = h;
      mesh(p.head.geo, mat, h); rig.lines = mesh(p.head.lines, mat, h);
      const disc = new THREE.RingGeometry(0.1, 1, 72, 1).rotateX(-Math.PI / 2);
      const bm = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uA: { value: 0 }, uT: { value: 0 }, uSunColor: this.ctx.uniforms.uSunColor },
        vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 vP; uniform float uA, uT; uniform vec3 uSunColor;
          void main(){ float r = length(vP), a = atan(vP.y, vP.x);
            float st = .55 + .45 * sin(a * 2. + uT * 23.) * sin(a * 3. - uT * 17.);
            float rim = smoothstep(.80, .97, r) * smoothstep(1., .985, r);
            gl_FragColor = vec4(vec3(.42, .30, .13) * (uSunColor * .28 + .3), uA * (.015 + .085 * st * smoothstep(.2, .9, r) + .26 * rim * st) * smoothstep(1., .97, r));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
      const blur = new THREE.Mesh(disc, bm); blur.position.set(p.head.at[0], p.head.at[1] - 0.012, p.head.at[2]); blur.renderOrder = 3; blur.frustumCulled = false; g.add(blur); rig.blur = blur;
    }
    return rig;
  }

  setTool(id: ToolId, widthMetres: number, instant = false) {
    this.want = { id, width: widthMetres };
    if (!this.rigs.size) return; // init will pick it up
    if (instant) { this.swap = 0; this.swapDir = 0; this.show(id, widthMetres); }
    else if (!this.cur || this.cur.id !== id) this.swapDir = 1;
    // same machine: update() eases the width
  }
  setState(s: ToolState) { Object.assign(this.s, s); }

  private show(id: ToolId, width?: number) {
    for (const r of this.rigs.values()) r.group.visible = r.id === id;
    this.cur = this.rigs.get(id);
    if (this.cur && width !== undefined) this.setWidth(this.cur, width);
    this.grounded = false;
  }
  private setWidth(r: Rig, w: number) {
    r.width = w;
    const extra = (w - r.p.baseWidth) / 2;
    widen(r.body.geometry, extra); widen(r.decals.geometry, extra);
    if (r.lines) { r.lines.scale.set(w / 2, 1, w / 2); r.blur!.scale.set(w / 2, 1, w / 2); }
  }

  update(dt: number) {
    const r0 = this.cur; if (!r0) return;
    const s = this.s, cam = this.ctx.camera;
    dt = Math.min(dt, 0.1); this.t += dt;
    // swap: lower the old machine, raise the new one
    if (this.swapDir > 0) { this.swap += dt / 0.32; if (this.swap >= 1) { this.swap = 1; this.swapDir = -1; this.show(this.want.id, this.want.width); } }
    else if (this.swapDir < 0) { this.swap -= dt / 0.55; if (this.swap <= 0) { this.swap = 0; this.swapDir = 0; this.kick = 1; } }
    const r = this.cur!, p = r.p, wheeled = p.wheels.length > 0;
    if (this.swapDir === 0 && Math.abs(r.width - this.want.width) > 1e-4) {
      const w = damp(r.width, this.want.width, 7, dt); this.setWidth(r, Math.abs(w - this.want.width) < 0.002 ? this.want.width : w);
    }

    // engine
    const run = s.running && !s.blocked;
    let rpmT = run ? 1 - 0.2 * s.load : s.blocked && s.running ? 0.32 + 0.3 * Math.max(0, Math.sin(this.t * 17) * Math.sin(this.t * 6.1)) : 0.22;
    if (this.swap > 0.2) rpmT = 0;
    this.rpm = damp(this.rpm, rpmT, s.blocked ? 16 : 7, dt);
    this.load = damp(this.load, run ? s.load : 0, 10, dt);

    // camera pose, split into yaw and pitch
    cam.updateWorldMatrix(true, false);
    const me = cam.matrixWorld.elements;
    this.cam.setFromMatrixPosition(cam.matrixWorld);
    const yaw = Math.atan2(-me[2], me[0]), pitch = Math.asin(clamp(-me[9], -1, 1));
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    const foot = heightAt(this.cam.x, this.cam.z);

    // Looking level, a real machine is below the frame. Leaning it forward a little keeps hands and handle in sight;
    // it is back at its true place before the cutting bar enters the picture.
    const below = -pitch * 57.2958 + cam.fov / 2;
    const slide = 0.28 * (1 - ss(30, 43, below));

    // stance on the ground
    const [zr, zf] = STANCE[r.id], zRear = zr - slide * (wheeled ? 1 : 0), zFront = zf - slide;
    const hAt = (x: number, z: number) => heightAt(this.cam.x + rx * x - fx * z, this.cam.z + rz * x - fz * z);
    const hR = hAt(0, zRear), hF = hAt(0, zFront), side = r.width * 0.4, mid = wheeled ? (zRear + zFront) / 2 : zFront;
    const tx = Math.atan2(hF - hR, zRear - zFront), tz = Math.atan2(hAt(side, mid) - hAt(-side, mid), side * 2) * (wheeled ? 1 : 0.5);
    if (!this.grounded) { this.tiltX = tx; this.tiltZ = tz; this.grounded = true; }
    this.tiltX = damp(this.tiltX, tx, 16, dt); this.tiltZ = damp(this.tiltZ, tz, 16, dt);

    // sway: the machine trails behind quick turns and springs back
    const inv = dt > 0 ? 1 / dt : 0, lag = wheeled ? 0.018 : 0.034, max = wheeled ? 0.05 : 0.11;
    this.yawVel += (-this.yawLag * 90 - this.yawVel * 13 + clamp(-s.lookDX * inv, -5, 5) * lag * 90) * Math.min(dt, 0.033);
    this.yawLag = clamp(this.yawLag + this.yawVel * Math.min(dt, 0.033), -max, max);
    this.pitchVel += (-this.pitchLag * 110 - this.pitchVel * 14 + clamp(-s.lookDY * inv, -4, 4) * 0.012 * 110) * Math.min(dt, 0.033);
    this.pitchLag = clamp(this.pitchLag + this.pitchVel * Math.min(dt, 0.033), -0.03, 0.03);
    this.kick = damp(this.kick, 0, 7, dt);

    // walk
    this.walk = damp(this.walk, clamp(s.speed / 3.2, 0, 1.2), 8, dt);
    this.phase += dt * (3.2 + s.speed * 1.55);
    const bob = Math.sin(this.phase * 2) * this.walk, swing = Math.sin(this.phase) * this.walk;
    const buzz = (0.35 + 0.65 * this.rpm) * (this.rpm > 0.05 ? 1 : 0) * p.shake * (1 + 0.9 * this.load + (s.blocked && s.running ? 1.6 : 0));
    const n1 = Math.sin(this.t * 191) + Math.sin(this.t * 263.7), n2 = Math.sin(this.t * 227 + 1) + Math.sin(this.t * 151.3);
    const scrub = this.load * Math.sin(this.t * 31) * Math.sin(this.t * 13.7); // tugging in thick grass

    const lower = this.swap * this.swap * (3 - 2 * this.swap);
    const g = r.group;
    // on a tall narrow screen the hand-held machine swings about its head until both hands are in view
    const tuck = wheeled ? 0 : -0.092 * clamp((1 - cam.aspect) / 0.4, 0, 1);
    // rotate about the rear contact point
    this.e.set(this.tiltX + this.pitchLag + (wheeled ? 0.0035 * bob + 0.002 * scrub : 0.008 * bob + 0.006 * scrub - 0.12 * lower) + this.kick * (wheeled ? 0.0 : -0.03) * Math.sin(this.kick * 9), this.yawLag + tuck + (wheeled ? 0.004 : 0.02) * swing, this.tiltZ + (wheeled ? 0.003 : 0.012) * swing, 'YXZ');
    this.q.setFromEuler(this.e);
    const py = wheeled ? 0 : 0.95; // hand-held: turn about the hip
    this.v.set(0, -py, -zRear).applyQuaternion(this.q);
    g.quaternion.copy(this.q);
    g.position.set(this.v.x, hR - foot + py + this.v.y, zRear + this.v.z);
    // slide moves the model itself, not only the contact point
    this.v2.set(0, 0, wheeled ? -slide : 0).applyQuaternion(this.q); g.position.add(this.v2);
    if (!wheeled) { g.position.z -= slide * (1 - lower); g.position.y += 0.006 * bob - 0.3 * lower + slide * 0.12; g.position.z += 1.7 * lower; }
    else { g.position.z += 2.35 * lower; g.position.y += this.kick * 0.012 * Math.abs(Math.sin(this.kick * 8)); }
    g.position.x += n1 * buzz * 0.22 + Math.sin(tuck) * TOOL_SHAPE[r.id].reach; g.position.y += Math.abs(n2) * buzz * 0.25;
    uShake.value.set(n1 * buzz * 0.55, n2 * buzz * 0.45, n1 * n2 * buzz * 0.25);

    // wheels
    if (r.wheels) {
      const v = s.speed * (s.forward < 0 ? -1 : 1);
      const turn = clamp(-s.lookDX * inv, -3, 3), swapV = this.swapDir * -5 * (this.swap > 0 ? 1 : 0), extra = (r.width - p.baseWidth) / 2;
      this.roll += (v + swapV) * dt;
      p.wheels.forEach((w, i) => {
        const x = w.x + w.k * extra;
        this.spin[i] = (this.spin[i] ?? 0) + (v + swapV + turn * x) * dt / w.r;
        this.q2.setFromAxisAngle(this.v.set(1, 0, 0), -this.spin[i]);
        r.wheels!.setMatrixAt(i, this.m2.compose(this.v.set(x, w.y, w.z), this.q2, this.v2.setScalar(w.s ?? 1)));
      });
      r.wheels.instanceMatrix.needsUpdate = true;
    }
    if (r.head) {
      this.spinHead += dt * 60 * this.rpm * this.rpm;
      r.head.rotation.y = this.spinHead;
      const blur = ss(0.3, 0.7, this.rpm), mt = r.blur!.material as THREE.ShaderMaterial;
      r.lines!.visible = blur < 0.75; r.blur!.visible = blur > 0.02;
      mt.uniforms.uA.value = blur; mt.uniforms.uT.value = this.t;
    }

    // bag
    const f = clamp(s.fill, 0, 1);
    if (Math.abs(f - r.bagFill) > 0.004 || (f === 1 && r.bagFill !== 1) || (f === 0 && r.bagFill !== 0)) {
      r.bagFill = f;
      const a = p.bag.empty.attributes, b = p.bag.full.attributes, o = r.bag.geometry.attributes;
      for (const k of ['position', 'normal'] as const) {
        const A = a[k].array, B = b[k].array, O = o[k].array as Float32Array;
        for (let i = 0; i < O.length; i++) O[i] = A[i] + (B[i] - A[i]) * f;
        o[k].needsUpdate = true;
      }
    }
    const jig = 1 + 0.012 * bob * (0.4 + f) + n2 * buzz * 3 + 0.01 * this.load * Math.sin(this.t * 24);
    r.bag.scale.set(1, jig, 1);

    // place everything relative to the camera
    this.m.compose(this.v.set(this.cam.x, foot, this.cam.z), this.q2.setFromAxisAngle(this.v2.set(0, 1, 0), yaw), this.one);
    this.root.matrix.copy(this.m2.copy(cam.matrixWorld).invert()).multiply(this.m);
    this.arms(r, this.cam.y - foot, slide, lower);
    this.smoke(dt, run);
    this.puffs?.update(dt);
  }
  private spin: number[] = []; private spinHead = 0;

  /** Two-bone arms from shoulders fixed under the camera to the gloves. */
  private arms(r: Rig, eye: number, slide: number, lower: number) {
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1, W = this.v.copy(r.wrist[i]).applyQuaternion(r.group.quaternion).add(r.group.position);
      const S = this.v2.set(sd * 0.205, eye - 0.27 - 0.1 * lower, 0.03 - slide * 0.85);
      const d = this.v3.subVectors(W, S), D = d.length(); d.divideScalar(D);
      const k = Math.max(1, D / (UPPER + FORE) * 1.015), U = UPPER * k, F = FORE * k;
      const a = (U * U - F * F + D * D) / (2 * D), h = Math.sqrt(Math.max(0, U * U - a * a));
      this.pole.set(sd * 1.1, -1, 0.3); this.pole.addScaledVector(d, -this.pole.dot(d)).normalize();
      const E = this.pole.multiplyScalar(h).addScaledVector(d, a).add(S);
      this.bone(this.fore!, i, W, E, FORE); this.bone(this.upper!, i, E, S, UPPER);
    }
    this.fore!.instanceMatrix.needsUpdate = this.upper!.instanceMatrix.needsUpdate = true;
  }
  private bz = new THREE.Vector3(); private bx = new THREE.Vector3(); private by = new THREE.Vector3();
  private bone(im: THREE.InstancedMesh, i: number, a: THREE.Vector3, b: THREE.Vector3, len: number) {
    const z = this.bz.subVectors(b, a), l = z.length(); z.divideScalar(l);
    const x = this.bx.set(0, 1, 0).cross(z).normalize(), y = this.by.crossVectors(z, x);
    this.m2.makeBasis(x, y, z.multiplyScalar(l / len)); this.m2.setPosition(a);
    im.setMatrixAt(i, this.m2);
  }

  private smoke(dt: number, run: boolean) {
    const r = this.cur!, pf = this.puffs; if (!pf) return;
    const started = run && !this.wasRunning; this.wasRunning = run;
    this.puffAt -= dt * (run ? 0.8 + 2.2 * this.load : this.s.blocked && this.s.running ? 5 : 0);
    if (!started && this.puffAt > 0) return;
    this.puffAt = 0.7 + Math.random() * 0.5;
    const w = this.v.set(...r.p.exhaust).applyQuaternion(r.group.quaternion).add(r.group.position).applyMatrix4(this.m);
    const n = started ? 4 : 1, dark = this.s.blocked ? 0.16 : 0.42, a = started ? 0.2 : this.s.blocked ? 0.24 : 0.07 + 0.06 * this.load;
    for (let i = 0; i < n; i++) {
      const R = () => Math.random() - 0.5;
      pf.spawn(w.x + R() * 0.02, w.y + R() * 0.02, w.z + R() * 0.02, this.m.elements[0] * 0.7 + R() * 0.4, 0.12 + Math.random() * 0.25, this.m.elements[2] * 0.7 + R() * 0.4, 0.8 + Math.random() * 0.8, dark, dark, dark * 1.05, a, 0.025, 0.2 + Math.random() * 0.12, 2.6, 0.22);
    }
  }

  setQuality(q: Quality) {
    if (this.lod && this.lod !== q.id) void this.make(q, () => new Promise<void>(r => setTimeout(r, 30)));
  }
}

/** Join meshes that share a material. Part `eng` is flagged to shake with the engine; the first part may carry stretch data. */
function merge(parts: THREE.BufferGeometry[], eng: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(), count = parts.map(p => p.attributes.position.count), total = count.reduce((a, b) => a + b, 0);
  for (const k of Object.keys(parts[0].attributes)) {
    const size = parts[0].attributes[k].itemSize, o = new Float32Array(total * size); let at = 0;
    for (const p of parts) { o.set(p.attributes[k].array, at); at += p.attributes[k].array.length; }
    g.setAttribute(k, new THREE.BufferAttribute(o, size));
  }
  const ix: number[] = [], shake = new Float32Array(total); let base = 0;
  parts.forEach((p, i) => { const a = p.index!.array; for (let j = 0; j < a.length; j++) ix.push(a[j] + base); if (i === eng) shake.fill(1, base, base + count[i]); base += count[i]; });
  g.setAttribute('aEng', new THREE.BufferAttribute(shake, 1));
  g.setIndex(ix);
  const st = parts[0].userData.stretch as { base: Float32Array; k: Float32Array } | undefined;
  if (st) { const k = new Float32Array(total); k.set(st.k); g.userData.stretch = { base: (g.attributes.position.array as Float32Array).slice(), k }; }
  return g;
}

