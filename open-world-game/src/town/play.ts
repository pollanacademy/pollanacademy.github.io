/** What moves in town: pins over places to go, the parcel in your arms, the rod and float, and the golden starfish. */
import * as THREE from 'three';
import type { Ctx, TownScene } from '../core/types.ts';
import { floorAt } from '../core/ground.ts';
import { STARS } from '../core/jobs.ts';
import { SEA_Y } from '../core/town.ts';
import { Kit } from '../world/kit.ts';
import { L } from '../world/bake.ts';

type V3 = [number, number, number];
const N = 14;

export class Play {
  private root = new THREE.Group(); private held = new THREE.Group();
  private ctx: Ctx; private built: THREE.Material;
  private stars: THREE.Mesh[] = []; private pins: THREE.Group[] = [];
  private parcel: THREE.Mesh; private rod: THREE.Mesh; private bob: THREE.Mesh; private ring: THREE.Mesh; private line: THREE.Line;
  /** The rod is drawn slanting up from the eye; in a hand it lies along -Z from the grip. */
  private grip = new THREE.Vector3(); private slant = new THREE.Quaternion();
  private view: TownScene | null = null; private t = 0; private lift = 0; private swing = 0; private was = 'off'; private splash = 9; private tip = new THREE.Vector3();

  constructor(ctx: Ctx, built: THREE.Material) {
    this.ctx = ctx; this.built = built; this.root.name = 'town-play'; this.held.userData.town = true;
    const kit = () => new Kit(() => -5, 1, 77), mesh = (k: Kit, cast = false) => { const m = new THREE.Mesh(k.build(), this.built); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = cast; return m; };
    // starfish: five soft arms, plump in the middle
    const s = kit(); s.mat(L.plain, 0xf0a030, { weather: 0, vary: 0.02, rough: 0.55, glow: 0.38 });
    const arm = (a: number) => 0.09 + 0.17 * Math.pow(Math.abs(Math.cos(a * 2.5)), 1.7);
    s.sheet(60, 6, (u, v): V3 => { const a = u * Math.PI * 2, r = arm(a) * v; return [Math.sin(a) * r, 0.075 * Math.sqrt(Math.max(0, 1 - v * v)) + 0.01, Math.cos(a) * r]; }, { two: true });
    s.mat(L.plain, 0xffd98a, { weather: 0, vary: 0, glow: 0.5 }); for (let i = 0; i < 5; i++) for (let j = 1; j < 5; j++) { const a = (i / 5) * Math.PI * 2, r = j * 0.045; s.rock(0.011, 0.009, 0.011, Math.sin(a) * r, 0.082 - j * 0.0095, Math.cos(a) * r, { det: 1, rough: 0, sq: 0 }); }
    const star = mesh(s, true); STARS.forEach(([x, z]) => { const m = new THREE.Mesh(star.geometry, built); m.castShadow = !ctx.quality.beat; m.receiveShadow = true; m.position.set(x, floorAt(x, z), z); this.stars.push(m); this.root.add(m); });
    // pins
    const pm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.78, 0.16), fog: false }), beam = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(vec3(1.0, 0.72, 0.28) * pow(1.0 - h, 2.2) * 0.55, 1.0); }',
    });
    const drop = new THREE.LatheGeometry([[0, -0.34], [0.05, -0.26], [0.15, -0.06], [0.2, 0.08], [0.19, 0.18], [0.12, 0.27], [0, 0.3]].map(p => new THREE.Vector2(p[0], p[1])), 24), tube = new THREE.CylinderGeometry(0.75, 0.75, 1.9, 40, 1, true).translate(0, 0.95, 0);
    for (let i = 0; i < 3; i++) { const g = new THREE.Group(), d = new THREE.Mesh(drop, pm), b = new THREE.Mesh(tube, beam); d.name = 'drop'; b.renderOrder = 4; g.add(d, b); g.visible = false; this.pins.push(g); this.root.add(g); }
    // parcel, seen from the arms that hold it
    const p = kit(); p.mat(L.plain, 0xc08d55, { weather: 0, vary: 0.02 }).box(0.44, 0.27, 0.32, 0, 0, 0, { b: 0.012 }); p.mat(L.plain, 0xe9dcc0, { weather: 0, vary: 0 }).box(0.062, 0.274, 0.325, 0, 0, 0, { b: 0.004 });
    p.mat(L.plain, 0xb23a30, { weather: 0, vary: 0 }); p.box(0.445, 0.275, 0.014, 0, 0, 0.05, { b: 0.003 }); for (const q of [-1, 1]) { p.tube(Array.from({ length: 15 }, (_, i): V3 => { const a = (i / 14) * 6.283, l = 0.5 - 0.5 * Math.cos(a); return [q * 0.062 * l, 0.143 + 0.022 * Math.sin(Math.PI * l), 0.05 + 0.021 * Math.sin(a)]; }), 0.0042, 6); p.tube([[0, 0.142, 0.05], [q * 0.02, 0.146, 0.075], [q * 0.035, 0.141, 0.105]], 0.0036, 6, true); } p.rock(0.009, 0.008, 0.009, 0, 0.146, 0.05, { det: 1, rough: 0, sq: 0 });
    p.mat(L.plain, 0xfaf6ea, { weather: 0, vary: 0 }).box(0.12, 0.002, 0.08, 0.13, 0.137, 0.09, { b: 0 }); p.mat(L.plain, 0x3a4a58, { weather: 0, vary: 0 }); for (let i = 0; i < 3; i++) p.box(0.08 - i * 0.015, 0.0025, 0.006, 0.125, 0.138, 0.07 + i * 0.018, { b: 0 });
    this.parcel = mesh(p); this.parcel.scale.setScalar(0.86); this.held.add(this.parcel);
    // rod
    const r = kit(), at = (u: number): V3 => [0.3 - 0.2 * u, -0.36 + 0.82 * u + 0.1 * u * u, -0.42 - 1.75 * u];
    r.mat(L.plain, 0x3b2a20, { weather: 0, rough: 0.35, vary: 0 }).tube(Array.from({ length: 14 }, (_, i) => at(i / 13)), u => 0.0095 - 0.0075 * u, 8, true);
    r.mat(L.plain, 0xb98a5a, { weather: 0, vary: 0.02 }).tube([at(-0.12), at(0.02), at(0.13)], u => 0.018 - 0.004 * u, 12, true);
    r.mat(L.plain, 0x3a4448, { metal: 0.5, rough: 0.4, weather: 0, vary: 0 }); const w = at(0.17); r.cyl([w[0] - 0.016, w[1] - 0.04, w[2]], [w[0] + 0.016, w[1] - 0.04, w[2]], 0.026, 0.026, 24); r.cyl([w[0] + 0.016, w[1] - 0.04, w[2]], [w[0] + 0.05, w[1] - 0.075, w[2] + 0.02], 0.004); r.rock(0.01, 0.01, 0.01, w[0] + 0.056, w[1] - 0.078, w[2] + 0.02, { det: 1, rough: 0, sq: 0 });
    for (const u of [0.35, 0.55, 0.75, 0.92]) { const q = at(u); r.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8) * 6.283; return [q[0] + Math.cos(a) * 0.009, q[1] - 0.012 + Math.sin(a) * 0.009, q[2]]; }), 0.0015, 4); }
    this.rod = mesh(r); this.rod.userData.tip = at(1); this.held.add(this.rod);
    this.grip.set(...at(0.03)); this.slant.setFromUnitVectors(new THREE.Vector3(...at(0.4)).sub(this.grip).normalize(), new THREE.Vector3(0, 0, -1));
    const b = kit(); b.mat(L.plain, 0xe23b2a, { weather: 0, vary: 0, glow: 0.12 }).lathe([[0.066, 0], [0.05, 0.05], [0.001, 0.08]], 16); b.mat(L.plain, 0xf7f3e8, { weather: 0, vary: 0 }).lathe([[0.001, -0.08], [0.05, -0.05], [0.066, 0]], 16); b.mat(L.plain, 0x2a2420, { weather: 0 }).cyl([0, 0.07, 0], [0, 0.2, 0], 0.007);
    this.bob = mesh(b); this.bob.scale.setScalar(2.4); /* larger than life, so a bite is easy to see */ this.root.add(this.bob);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); this.ring.renderOrder = 5; this.root.add(this.ring);
    this.line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)), new THREE.LineBasicMaterial({ color: 0xf4f1e6, transparent: true, opacity: 0.75 })); this.line.frustumCulled = false; this.root.add(this.line);
    ctx.scene.add(this.root); ctx.camera.add(this.held); this.root.visible = this.held.visible = false;
  }
  /** Null hides everything: menus, and home in the gardens. */
  set(v: TownScene | null) { this.view = v; }

  update(dt: number) {
    const v = this.view, cam = this.ctx.camera, hands = v?.hands ?? null, inArms = hands?.parcel ?? this.held, inHand = hands?.rod ?? this.held;
    if (this.parcel.parent !== inArms) inArms.add(this.parcel); if (this.rod.parent !== inHand) inHand.add(this.rod); if (!v) this.parcel.visible = this.rod.visible = false;
    this.root.visible = cam.position.z < -12; this.held.visible = !!v; if (!this.root.visible) return;
    this.t += dt; const t = this.t;
    this.stars.forEach((m, i) => { m.visible = !v?.stars.includes(i) && Math.abs(m.position.z - cam.position.z) < 60 && Math.abs(m.position.x - cam.position.x) < 250; if (!m.visible) return; m.rotation.set(0.35, t * 0.9 + i, 0); m.position.y = floorAt(m.position.x, m.position.z) + 0.24 + Math.sin(t * 1.7 + i) * 0.05; });
    this.pins.forEach((g, i) => { const p = v?.pins[i], d = p ? Math.hypot(p.x - cam.position.x, p.z - cam.position.z) : 0; g.visible = !!p && d > 2.4; if (!p) return; g.position.set(p.x, floorAt(p.x, p.z) + 0.03, p.z); const o = g.children[0]; o.position.y = 2.55 + Math.sin(t * 2.2 + i) * 0.09; o.rotation.y = t; o.scale.setScalar(Math.min(3.2, Math.max(1, d / 20))); });
    this.lift += ((v?.carrying ? 1 : 0) - this.lift) * (1 - Math.exp(-dt * 9)); const walk = v ? Math.sin(v.step) * Math.min(1, v.speed / 3) : 0;
    this.parcel.visible = this.lift > 0.02; this.parcel.position.set(walk * 0.006, -0.43 - 0.45 * (1 - this.lift) + Math.abs(walk) * 0.012, -0.68); this.parcel.rotation.set(0.24, walk * 0.02, 0);
    if (hands) { this.parcel.position.set(0, 0, 0); this.parcel.rotation.set(0, 0, 0); this.parcel.visible = !!v?.carrying; }
    const f = v?.fish ?? null, ph = f?.phase ?? 'off';
    if (ph !== this.was) { if (this.was === 'off') { this.swing = 1; this.splash = -0.45; } else if (ph === 'bite') this.splash = 0; else if (ph === 'off') this.swing = -0.8; this.was = ph; }
    this.swing *= Math.exp(-dt * 5); this.splash += dt;
    this.rod.visible = !!v?.rod; this.rod.rotation.set(this.swing * 0.75 + (ph === 'bite' ? -0.09 + Math.sin(t * 34) * 0.02 : 0) + walk * 0.008, 0, 0); this.rod.position.set(0, 0, 0);
    if (hands) { this.rod.quaternion.multiply(this.slant); this.rod.position.copy(this.grip).negate().applyQuaternion(this.rod.quaternion); }
    const out = !!f && ph !== 'off' && this.splash > 0; this.bob.visible = this.line.visible = out; this.ring.visible = !!f && this.splash > 0 && this.splash < 1.2;
    if (f) { this.ring.position.set(f.x, SEA_Y + 0.05, f.z); this.ring.scale.setScalar(0.15 + this.splash * 1.1); (this.ring.material as THREE.MeshBasicMaterial).opacity = 0.7 * Math.max(0, 1 - this.splash / 1.2); if (ph === 'bite' && this.splash > 0.5) this.splash = 0; }
    if (!out || !f) return;
    const dip = ph === 'bite' ? -0.2 + Math.sin(t * 19) * 0.09 : Math.sin(t * 1.8) * 0.025; this.bob.position.set(f.x, SEA_Y + 0.05 + dip, f.z); this.bob.rotation.set(Math.sin(t * 1.3) * 0.12, 0, Math.cos(t * 1.1) * 0.12);
    this.rod.updateWorldMatrix(true, false); const tip = this.tip.set(...(this.rod.userData.tip as V3)).applyMatrix4(this.rod.matrixWorld), a = this.line.geometry.attributes.position as THREE.BufferAttribute, sag = ph === 'bite' ? 0.05 : 0.7;
    for (let i = 0; i < N; i++) { const u = i / (N - 1); a.setXYZ(i, tip.x + (f.x - tip.x) * u, tip.y + (this.bob.position.y + 0.58 - tip.y) * u - sag * 4 * u * (1 - u) * 0.5, tip.z + (f.z - tip.z) * u); } a.needsUpdate = true;
  }
}
