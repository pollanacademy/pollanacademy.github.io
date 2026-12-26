/** Everything that stands in a room: one instanced mesh per kind of furniture, with the light of its spot and a soft shadow under it. */
import * as THREE from 'three';
import { extrasOf, pieceGeometry, type Extra } from './furniture.ts';
import { carried, pieceOf, restAt, under, type Home, type Placed } from './home.ts';
import type { Light } from './light.ts';
import { isStuff, stuff } from './polish.ts';

const cache = new Map<string, THREE.BufferGeometry>();
export const modelOf = (id: string, tier: number, part?: Extra) => { const k = id + tier + (part ?? ''); let g = cache.get(k); if (!g) cache.set(k, g = pieceGeometry(id, tier, part)); return g; };
let net: THREE.MeshStandardMaterial | null = null;
export const paintOf = (part: Extra, mat: THREE.Material, tier = 2) => (isStuff(part) ? stuff(part, tier) : part === 'gauze' ? (net ??= new THREE.MeshStandardMaterial({ color: 0xf6fbfa, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, roughness: 1 })) : mat);

/** The soft shadow below something `w` by `d` that stands on the floor. */
export function shade(w: number, d: number) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), blot ??= smudge()); m.position.y = 0.0165; m.renderOrder = 1; return m; }
/** A round-cornered smudge, for where a thing meets the floor. */
function smudge() {
  const n = 64, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = Math.abs((i + 0.5) / n - 0.5) * 2, v = Math.abs((j + 0.5) / n - 0.5) * 2, e = 0.62, q = Math.hypot(Math.max(0, u - e), Math.max(0, v - e)) / (1 - e); d[(j * n + i) * 4 + 3] = 255 * Math.max(0, 1 - q) ** 1.8; }
  const t = new THREE.DataTexture(d, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
}
let blot: THREE.MeshBasicMaterial | null = null;

/** What lies or hangs flat throws no shadow worth drawing. On a phone, of the polished and woollen parts only the broad ones do. */
const FLAT = new Set(['rug', 'wall']), BROAD = new Set(['vsofa', 'vdining', 'visland', 'vbed', 'vrobe']);

export class Standing {
  readonly group = new THREE.Group(); private kinds = new Map<string, THREE.InstancedMesh>(); private under: THREE.InstancedMesh; private home: Home;
  private more = new Map<string, { part: Extra; mesh: THREE.InstancedMesh }>(); private angle = 0; private m2 = new THREE.Matrix4();
  private mat: THREE.Material; private light: Light; private tier: number; private m = new THREE.Matrix4(); private c = new THREE.Color(); private s = new THREE.Vector3();
  constructor(home: Home, mat: THREE.Material, light: Light, tier: number) { this.home = home; this.mat = mat; this.light = light; this.tier = tier; this.under = this.mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blot ??= smudge(), 80); this.under.castShadow = this.under.receiveShadow = false; this.under.renderOrder = 1; }
  private mesh(g: THREE.BufferGeometry, m: THREE.Material, n: number, cast = true) { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = cast; o.receiveShadow = true; o.visible = !!g.index?.count; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(o); return o; }
  /** `held` is drawn where it is being moved to, a little off the floor. */
  sync(list: readonly Placed[], held?: { t: Placed; x: number; z: number; yaw: number; lift: number } | null) {
    const by = new Map<string, Placed[]>(); for (const t of list) if (pieceOf(t.id)) { const l = by.get(t.id); if (l) l.push(t); else by.set(t.id, [t]); }
    for (const [id, o] of this.kinds) if (!by.has(id)) o.count = 0; for (const [id, e] of this.more) if (!by.has(id.split('/')[0])) e.mesh.count = 0; const from = held && pieceOf(held.t.id)?.top ? held.t : null;
    let n = 0;
    for (const [id, l] of by) {
      let o = this.kinds.get(id); if (!o || o.instanceMatrix.count < l.length) { if (o) { o.removeFromParent(); o.dispose(); } o = this.mesh(modelOf(id, this.tier), this.mat, Math.max(8, l.length * 2), !FLAT.has(pieceOf(id)!.on)); this.kinds.set(id, o); } const q = pieceOf(id)!; o.count = l.length;
      l.forEach((t, i) => {
        const on = from && q.on === 'table' && under(list, q, t) === from, s = held?.t === t ? held : on ? carried(from, held!, t) : t, lift = held?.t === t || on ? held!.lift : 0, y = restAt(this.home, q, list, on ? t : s), day = this.light.day(s.x, Math.min(1.4, y || q.h * 0.6), s.z); o!.setMatrixAt(i, this.m.makeRotationY(s.yaw).setPosition(s.x, y + lift, s.z)); o!.setColorAt(i, this.c.setScalar(Math.min(1, 0.5 + 0.62 * day)));
        if (q.on === 'floor') { this.m.makeRotationY(s.yaw).scale(this.s.set(q.w + 0.2, 1, q.d + 0.2)).setPosition(s.x, 0.0165, s.z); this.under.setMatrixAt(n++, this.m); }
      });
      o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true;
      for (const part of extrasOf(id)) { const key = `${id}/${part}`; let e = this.more.get(key); if (!e || e.mesh.instanceMatrix.count < l.length) { if (e) { e.mesh.removeFromParent(); e.mesh.dispose(); } e = { part, mesh: this.mesh(modelOf(id, this.tier, part), paintOf(part, this.mat, this.tier), o.instanceMatrix.count, !FLAT.has(q.on) && (this.tier > 0 || !isStuff(part) || BROAD.has(id))) }; if (part === 'gauze') { e.mesh.castShadow = false; e.mesh.renderOrder = 2; } this.more.set(key, e); } e.mesh.count = l.length; for (let i = 0; i < l.length; i++) { o.getColorAt(i, this.c); e.mesh.setColorAt(i, this.c); } e.mesh.instanceColor!.needsUpdate = true; }
    }
    this.turn(0); this.under.count = n; this.under.instanceMatrix.needsUpdate = true;
  }
  /** Things that go round, a little further. */
  turn(dt: number) { this.angle = (this.angle + dt * 8) % (Math.PI * 2); for (const [key, { part, mesh }] of this.more) { if (!mesh.count || (part !== 'spin' && dt)) continue; const o = this.kinds.get(key.split('/')[0])!; for (let i = 0; i < mesh.count; i++) { o.getMatrixAt(i, this.m); if (part === 'spin') this.m.multiply(this.m2.makeRotationY(-this.angle)); mesh.setMatrixAt(i, this.m); } mesh.instanceMatrix.needsUpdate = true; } }
  dispose() { this.group.removeFromParent(); this.under.geometry.dispose(); this.under.dispose(); for (const o of this.kinds.values()) o.dispose(); for (const e of this.more.values()) e.mesh.dispose(); }
}
