/** Arranging a home: the room seen from above with its near walls open, and pieces that are dragged about in it. */
import * as THREE from 'three';
import type { Host } from './index.ts';
import { GRID, TURN, WALLS, buyPiece, lay, fits, freeSpot, furnishing, move, pieceOf, place, restAt, roomAt, settle, stored, takeBack, type Fit, type Home, type Placed, type Wall } from './home.ts';
import { extrasOf } from './furniture.ts';
import { modelOf, paintOf, type Standing } from './placed.ts';
import { sheetOf, type Floor } from './tiles.ts';
import { DARK, type RoomMeshes } from './room.ts';

type Area = { x: number; y: number; w: number; h: number };
type Spot = { x: number; z: number; yaw: number };
const GOOD = new THREE.Color(0x7be08a), BAD = new THREE.Color(0xff5a3c), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), P = (a: number[][]) => a.map(p => new THREE.Vector2(p[0], p[1]));

export class Decor {
  /** The piece in hand, and whether it could stay where it is shown now. */
  selected: Placed | null = null; fit: Fit = 'ok'; dragging = false;
  private host: Host; private home: Home; private standing: Standing; private walls: RoomMeshes; private paint: THREE.Material; private floor: Floor; private root = new THREE.Group();
  private yaw = 0.62; private pitch = 0.86; private zoom = 1; private seen = { yaw: 0.62, pitch: 0.86, zoom: 1, x: 0, z: 0 };
  private ghost: Spot = { x: 0, z: 0, yaw: 0 }; private drawn = { x: 0, z: 0, yaw: 0, lift: 0 }; private grab: { y: number; dx: number; dz: number } | null = null; private last: [number, number] | null = null; private moved = 0;
  private cam: THREE.PerspectiveCamera; private ray = new THREE.Raycaster(); private back: THREE.Scene['background']; private sky: THREE.Object3D | undefined;
  private fill: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private rim: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

  constructor(host: Host, home: Home, group: THREE.Group, standing: Standing, walls: RoomMeshes, paint: THREE.Material, floor: Floor) {
    this.floor = floor; this.host = host; this.home = home; this.standing = standing; this.walls = walls; this.paint = paint; this.cam = host.ctx.camera; const m = (o: number) => new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
    this.fill = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m(0.3)); this.rim = new THREE.Mesh(new THREE.BufferGeometry(), m(0.95)); this.fill.renderOrder = this.rim.renderOrder = 3; this.root.add(this.fill, this.rim); this.root.visible = false; group.add(this.root);
    const { scene } = host.ctx; this.back = scene.background; scene.background = new THREE.Color(0x24382c); this.sky = scene.getObjectByName('sky'); if (this.sky) this.sky.visible = false; walls.glass.visible = walls.plants.visible = walls.by.out.visible = false; walls.by.top.material = walls.by.mid.material = DARK;
  }
  close() {
    this.drop(); this.root.removeFromParent(); this.fill.geometry.dispose(); this.rim.geometry.dispose(); this.fill.material.dispose(); this.rim.material.dispose(); this.host.ctx.scene.background = this.back; if (this.sky) this.sky.visible = true; this.selected = null; this.sync(); this.cam.clearViewOffset();
    const w = this.walls; w.glass.visible = w.plants.visible = w.by.out.visible = true; for (const o of Object.values(w.by)) o.material = this.paint;
  }
  private get state() { return this.host.state().home; }
  private sync() { this.standing.sync(furnishing(this.state, this.home.id), this.selected && { t: this.selected, ...this.drawn }); }
  private select(t: Placed | null) {
    this.selected = t; this.fit = 'ok'; this.root.visible = !!t; if (!t) return this.sync(); const q = pieceOf(t.id)!; this.ghost = { x: t.x, z: t.z, yaw: t.yaw }; this.drawn = { ...this.ghost, lift: 0.05 };
    const w = q.w / 2 + 0.03, h = (q.on === 'wall' ? q.h : q.d) / 2 + 0.03, e = 0.022, s = new THREE.Shape(P([[-w, -h], [w, -h], [w, h], [-w, h]])); s.holes.push(new THREE.Path(P([[-w + e, -h + e], [-w + e, h - e], [w - e, h - e], [w - e, -h + e]]))); this.rim.geometry.dispose(); this.rim.geometry = new THREE.ShapeGeometry(s); this.fill.scale.set((w - e) * 2, (h - e) * 2, 1); this.sync();
  }

  /** Buy one more. It goes to the store first. */
  buy(id: string): boolean {
    const r = buyPiece(this.host.state(), id); if (r !== 'ok') { this.host.play('denied'); if (r === 'money') this.host.short(); return false; }
    this.host.play('buy'); this.host.save(); return true;
  }
  /** Take one from the store and put it where there is room, near the middle. */
  add(id: string): boolean {
    this.drop(); const s = this.state; if (pieceOf(id)?.on === 'tile') { const ok = lay(s, this.home.id, s.floors[this.home.id] === id ? null : id); this.floor.set(s.floors[this.home.id]); this.select(null); this.host.play(ok ? 'stand' : 'denied'); if (ok) this.host.save(); return ok; }
    const at = stored(s, id) > 0 && freeSpot(s, this.home, id, { x: 0, z: -this.home.d / 2, yaw: Math.PI }); if (!at || place(s, this.home.id, id, at) !== 'ok') { this.host.play('denied'); return false; }
    this.select(s.pieces[s.pieces.length - 1]); this.drawn.lift = 0.35; this.host.play('stand'); this.host.save(); return true;
  }
  /** Can this one be turned? Pictures and the rice cooker face the way their place does. */
  get turns() { const o = this.selected && pieceOf(this.selected.id)!.on; return o === 'floor' || o === 'rug' || o === 'table' || o === 'ceiling'; }
  turn(d: number): boolean {
    const t = this.selected; if (!t || !this.turns) return false; const yaw = wrap(t.yaw + d * TURN), s = this.state;
    for (const r of [0, 1, 2, 3, 4, 5, 6]) for (let i = 0; i < (r ? 8 : 1); i++) { const a = (i * Math.PI) / 4, at = settle(this.home, t.id, { x: t.x + Math.cos(a) * r * GRID, z: t.z + Math.sin(a) * r * GRID, yaw }); if (fits(s, this.home, t.id, at, t) === 'ok') { move(s, t, at); this.ghost = { ...at }; this.host.save(); return true; } }
    this.host.play('denied'); return false;
  }
  putAway(): void { const t = this.selected; if (!t) return; this.select(null); takeBack(this.state, t); this.sync(); this.host.play('open'); this.host.save(); }
  /** One step on the grid as seen on the screen, for the keyboard. */
  nudge(right: number, away: number): void {
    const t = this.selected; if (!t) return; const c = Math.cos(this.yaw), s = Math.sin(this.yaw), ax = c * right - s * away, az = -s * right - c * away, x = Math.abs(ax) >= Math.abs(az), at = settle(this.home, t.id, { x: t.x + (x ? Math.sign(ax) * GRID * 2 : 0), z: t.z + (x ? 0 : Math.sign(az) * GRID * 2), yaw: t.yaw });
    if (move(this.state, t, at) === 'ok') { this.ghost = { ...at }; this.host.save(); } else this.host.play('denied');
  }
  orbit(dx: number, dy: number): void { this.yaw = wrap(this.yaw - dx * 0.007); this.pitch = Math.min(1.35, Math.max(0.5, this.pitch + dy * 0.005)); }
  scale(f: number): void { this.zoom = Math.min(1.1, Math.max(0.45, this.zoom * f)); }

  private aim(px: number, py: number) { this.ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam); const r = this.ray.ray, o = roomAt(this.home); r.origin.x -= o.x; r.origin.z -= o.z; return r; }
  /** What is under a finger: the boxes around the pieces, a little larger than they are, rugs last. */
  private under(r: THREE.Ray): { t: Placed; y: number } | null {
    let best: { t: Placed; y: number } | null = null, near = 1e9; const inv = new THREE.Matrix4(), box = new THREE.Box3(), hit = new THREE.Vector3(), q = new THREE.Ray();
    const list = furnishing(this.state, this.home.id); for (const t of list) {
      const p = pieceOf(t.id); if (!p) continue; const wall = p.on === 'wall', top = p.on === 'ceiling', y = restAt(this.home, p, list, t), pad = p.on === 'table' ? 0.07 : 0.04; if (wall && !this.shown(t)) continue;
      box.min.set(-p.w / 2 - pad, wall ? y - p.h / 2 - pad : top ? y - p.h : y, -p.d / 2 - pad); box.max.set(p.w / 2 + pad, y + (wall ? p.h / 2 : top ? 0 : p.h), p.d / 2 + pad); inv.makeRotationY(t.yaw).setPosition(t.x, 0, t.z).invert(); q.copy(r).applyMatrix4(inv); if (!q.intersectBox(box, hit)) continue;
      const d = hit.distanceTo(q.origin) + (p.on === 'rug' ? 50 : 0); if (d < near) { near = d; best = { t, y: hit.y }; }
    }
    return best;
  }
  /** Does the wall this hangs on face the camera? */
  private shown(s: Spot) { const o = roomAt(this.home), c = this.cam.position; return (c.x - o.x - s.x) * -Math.sin(s.yaw) + (c.z - o.z - s.z) * -Math.cos(s.yaw) > 0; }
  /** Where the ray meets a wall that faces the camera, or the level y. */
  private point(r: THREE.Ray, id: string, y: number): { x: number; z: number } | null {
    const h = this.home; if (pieceOf(id)!.on !== 'wall') { const t = (y - r.origin.y) / r.direction.y; return t > 0 ? { x: r.origin.x + r.direction.x * t, z: r.origin.z + r.direction.z * t } : null; }
    let best: { x: number; z: number } | null = null, near = 1e9;
    for (const w of Object.values(WALLS(h))) { const nx = -Math.sin(w.yaw), nz = -Math.cos(w.yaw), k = r.direction.x * nx + r.direction.z * nz; if (k > -0.02) continue; const t = ((w.x - r.origin.x) * nx + (w.z - r.origin.z) * nz) / k; if (t < 0) continue; const x = r.origin.x + r.direction.x * t, z = r.origin.z + r.direction.z * t, off = Math.max(0, Math.abs(x) - h.w / 2) + Math.max(0, z, -h.d - z); if (off < near) { near = off; best = { x: Math.min(h.w / 2, Math.max(-h.w / 2, x)), z: Math.min(0, Math.max(-h.d, z)) }; } }
    return best;
  }
  /** Pointer pressed at window pixels. */
  down(px: number, py: number): void {
    const r = this.aim(px, py), hit = this.under(r); this.last = [px, py]; this.moved = 0; this.grab = null; if (!hit) return; if (hit.t !== this.selected) { this.select(hit.t); this.host.play('open'); }
    const at = this.point(r, hit.t.id, hit.y); this.grab = at && { y: hit.y, dx: hit.t.x - at.x, dz: hit.t.z - at.z };
  }
  moveTo(px: number, py: number): void {
    if (!this.last) return; const dx = px - this.last[0], dy = py - this.last[1], t = this.selected;
    if (!this.grab || !t) { this.moved += Math.hypot(dx, dy); this.last = [px, py]; this.orbit(dx, dy); return; }
    if (!this.dragging && Math.hypot(dx, dy) < 5) return; this.moved = 9; this.dragging = true;
    const at = this.point(this.aim(px, py), t.id, this.grab.y); if (!at) return; const wall = pieceOf(t.id)!.on === 'wall', to = settle(this.home, t.id, { x: at.x + (wall ? 0 : this.grab.dx), z: at.z + (wall ? 0 : this.grab.dz), yaw: t.yaw });
    this.ghost = to; this.fit = fits(this.state, this.home, t.id, to, t);
  }
  /** Let go: it stays if it can, or slides back to where it stood. `cancel` when a second finger takes over. */
  drop(cancel = false): void {
    const t = this.selected; if (this.dragging && t) { if (this.fit === 'ok' && !cancel && move(this.state, t, this.ghost) === 'ok') { this.host.play('stand'); this.host.save(); } else { if (!cancel) this.host.play('denied'); this.ghost = { x: t.x, z: t.z, yaw: t.yaw }; this.fit = 'ok'; } }
    else if (this.last && this.moved < 5 && !this.grab && !cancel) this.select(null);
    this.dragging = false; this.grab = null; this.last = null;
  }

  update(dt: number): void {
    const t = this.selected; if (!t) return; const d = this.drawn, g = this.ghost, k = 1 - Math.exp(-dt * 22), wall = pieceOf(t.id)!.on === 'wall', up = this.dragging && !wall ? 0.07 : 0; let turn = wrap(g.yaw - d.yaw); if (wall && Math.abs(turn) > 0.1) { d.x = g.x; d.z = g.z; d.yaw = g.yaw; turn = 0; }
    d.x += (g.x - d.x) * k; d.z += (g.z - d.z) * k; d.yaw += turn * k; d.lift += (up - d.lift) * k * 0.7; this.sync();
    const q = pieceOf(t.id)!, c = this.fit === 'ok' ? GOOD : BAD; this.fill.material.color.copy(c); this.rim.material.color.copy(c); this.root.position.set(g.x, restAt(this.home, q, furnishing(this.state, this.home.id), g) + (wall ? 0 : q.on === 'ceiling' ? -q.h : 0.02), g.z); this.root.rotation.set(wall ? 0 : -Math.PI / 2, wall ? g.yaw : 0, wall ? 0 : g.yaw); if (wall) { this.root.position.x += Math.sin(g.yaw) * (q.d / 2 - 0.006); this.root.position.z += Math.cos(g.yaw) * (q.d / 2 - 0.006); }
  }
  /** The camera over the open room, filling the free part of the window. */
  view(a: Area | null, dt: number): void {
    const c = this.cam, w = innerWidth, h = innerHeight, q0 = a ?? { x: 0, y: 0, w, h }, bar = Math.min(62, q0.h * 0.2), r = { ...q0, h: q0.h - bar }, H = this.home, o = roomAt(H), s = this.seen, k = dt > 0 ? 1 - Math.exp(-dt * 12) : 1, z0 = this.zoom < 1 ? (1 - this.zoom) / 0.55 : 0, f = this.selected && !this.dragging ? this.ghost : null;
    s.yaw += wrap(this.yaw - s.yaw) * k; s.pitch += (this.pitch - s.pitch) * k; s.zoom += (this.zoom - s.zoom) * k; if (!this.dragging) { s.x += ((f ? f.x * z0 : 0) - s.x) * k; s.z += ((f ? (f.z + H.d / 2) * z0 : 0) - s.z) * k; }
    const tan = Math.tan(0.3), sy = Math.sin(s.yaw), cy = Math.cos(s.yaw), sp = Math.sin(s.pitch), cp = Math.cos(s.pitch), T = 0.75; let D = 0;
    for (const x of [-H.w / 2, H.w / 2]) for (const y of [-T, H.h * 0.86 - T]) for (const z of [-H.d / 2, H.d / 2]) { const f0 = x * sy + z * cy, u = x * cy - z * sy, depth = f0 * cp + y * sp, v = y * cp - f0 * sp; D = Math.max(D, depth + Math.abs(u) / (tan * (r.w / r.h)), depth + Math.abs(v) / tan); }
    D *= 1.03 * s.zoom; c.fov = Math.min(125, (2 * Math.atan(tan * (h / r.h)) * 180) / Math.PI); c.setViewOffset(w, h, w / 2 - (r.x + r.w / 2), h / 2 - (r.y + r.h / 2), w, h); c.position.set(o.x + s.x + sy * cp * D, T + sp * D, o.z - H.d / 2 + s.z + cy * cp * D); c.rotation.set(-s.pitch, s.yaw, 0, 'YXZ'); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    // walls between the camera and the room step aside, but still keep the sun out
    const W = WALLS(H); for (const id of Object.keys(W) as Wall[]) { const q = W[id]; this.walls.by[id].material = (c.position.x - o.x - q.x) * -Math.sin(q.yaw) + (c.position.z - o.z - q.z) * -Math.cos(q.yaw) > 0 ? this.paint : DARK; }
  }
}

/** Small pictures of the furniture for the list, taken once with the room's own light. */
const shots = new Map<string, HTMLCanvasElement>();
export function thumb(id: string, host: Host, home: Home, tier: number, paint: THREE.Material): HTMLCanvasElement {
  const old = shots.get(id); if (old) return old; if (pieceOf(id)?.on === 'tile') { const cv = sheetOf(id, 96, 2); shots.set(id, cv); return cv; }
  const { renderer: r, scene } = host.ctx, n = 192, m = 96, q = pieceOf(id)!, o = roomAt(home), rt = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType }), mesh = new THREE.Mesh(modelOf(id, tier), paint), cam = new THREE.PerspectiveCamera(20, 1, 0.1, 40), flat = q.on === 'rug', wall = q.on === 'wall', mid = new THREE.Vector3(o.x, 60 + (wall ? 0 : q.on === 'ceiling' ? -q.h / 2 : q.h / 2), o.z), yaw = wall ? 0.35 : 0.6, pitch = flat ? 0.95 : wall ? 0.05 : q.on === 'ceiling' ? -0.3 : 0.36;
  for (const part of extrasOf(id)) mesh.add(new THREE.Mesh(modelOf(id, tier, part), paintOf(part, paint, tier))); mesh.position.set(o.x, 60, o.z); mesh.rotation.y = Math.PI; const D = ((Math.hypot(q.w, q.h, wall ? 0 : q.d) / 2) * (flat ? 0.95 : 1.06)) / Math.sin(Math.PI / 18); cam.position.set(mid.x + Math.sin(yaw) * Math.cos(pitch) * D, mid.y + Math.sin(pitch) * D, mid.z + Math.cos(yaw) * Math.cos(pitch) * D); cam.lookAt(mid);
  const hid = scene.children.filter(c => c.visible && !(c as THREE.Light).isLight && c.name !== 'environment'), back = scene.background, was = r.getRenderTarget(), clear = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), auto = r.shadowMap.autoUpdate, sky = scene.getObjectByName('sky'), skyOn = !!sky?.visible, seen = r.autoClear; for (const c of hid) c.visible = false; if (sky) sky.visible = false; scene.background = null; r.shadowMap.autoUpdate = false; r.autoClear = true;
  scene.add(mesh); r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.render(scene, cam); const px = new Uint16Array(n * n * 4); r.readRenderTargetPixels(rt, 0, 0, n, n, px); r.setRenderTarget(was); r.setClearColor(clear, alpha); r.autoClear = seen; r.shadowMap.autoUpdate = auto; scene.background = back; if (sky) sky.visible = skyOn; for (const c of hid) c.visible = true; mesh.removeFromParent(); rt.dispose();
  const cv = document.createElement('canvas'); cv.width = cv.height = m; const g = cv.getContext('2d')!, img = g.createImageData(m, m), F = THREE.DataUtils.fromHalfFloat, tone = (v: number) => 255 * Math.min(1, (v * 0.62) / (1 + v * 0.22)) ** (1 / 2.2);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { let a = 0; const c = [0, 0, 0]; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = ((n - 1 - y * 2 - j) * n + x * 2 + i) * 4, w = F(px[p + 3]); a += w; for (let e = 0; e < 3; e++) c[e] += Math.min(4, F(px[p + e])) * w; } const p = (y * m + x) * 4; for (let e = 0; e < 3; e++) img.data[p + e] = a ? tone(c[e] / a) : 0; img.data[p + 3] = (a / 4) * 255; }
  g.putImageData(img, 0, 0); shots.set(id, cv); return cv;
}
