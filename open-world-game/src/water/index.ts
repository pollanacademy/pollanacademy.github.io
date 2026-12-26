/** Everything that is only there while somebody is in the water: the light below the surface, the surface from below, rings round a swimmer, bubbles, breath, and the reef. */
import * as THREE from 'three';
import { HAZE } from '../env/atmosphere.ts';
import { Beds, BREATH, CHIN, GASP, type Shell } from '../core/swim.ts';
import { SEA_Y } from '../core/town.ts';
import type { Player } from '../core/player.ts';
import type { Ctx } from '../core/types.ts';
import { Reef } from './reef.ts';

/** One over the metres one sees under water. */
const MURK = 1 / 17;
function picture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d')!, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
/** Bright threads of light that join up at the edges. */
const threads = () => picture(256, (g, s) => { const N = 26, P = Array.from({ length: N }, (_, i) => [((i * 0.618) % 1) * s, ((i * i * 0.377 + 0.13 * i) % 1) * s]), im = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { let a = 1e9, b = 1e9; for (const p of P) { let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); dx = Math.min(dx, s - dx); dy = Math.min(dy, s - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = Math.exp(-(b - a) * 0.16), i = (y * s + x) * 4; im.data[i] = 26 + 200 * e; im.data[i + 1] = 118 + 137 * e; im.data[i + 2] = 142 + 113 * e; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
const rings = () => picture(128, (g, s) => { const q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); for (const [a, o] of [[0, 0], [0.40, 0], [0.52, 0.10], [0.60, 0.65], [0.66, 0.12], [0.78, 0.05], [0.86, 0.35], [0.92, 0.04], [1, 0]]) q.addColorStop(a, `rgba(255,255,255,${o})`); g.fillStyle = q; g.fillRect(0, 0, s, s); });

export class Water {
  readonly beds = new Beds(); /** Seconds of air left. */ breath = BREATH; /** The eye is below the surface. */ below = false; /** What lies within reach. */ reach: Shell | null = null;
  private ctx: Ctx; private reef: Reef | null = null; private reefFor = ''; private ceiling: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null; private ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = []; private bubbles: THREE.Points | null = null; private rise: { x: number; y: number; z: number; v: number }[] = []; private idle = 0; private t = 0; private puff = 0; private deep: THREE.Group | null = null; private age = [0, 0.5];
  private veil = document.createElement('div'); private air = document.createElement('div'); private shown = 0;
  constructor(ctx: Ctx) {
    this.ctx = ctx; this.veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(120% 95% at 50% 18%,rgba(40,190,210,.10),rgba(8,110,150,.22) 60%,rgba(2,48,86,.46))'; this.veil.hidden = true;
    this.air.className = 'air'; this.air.hidden = true; this.air.setAttribute('role', 'progressbar'); this.air.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="14.500" r="6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.500" cy="7" r="3.200" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6.200 13.500a3 3 0 0 1 2.300-2.300" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg><i><b></b></i>';
    const ui = document.getElementById('ui'); ui?.parentElement?.insertBefore(this.veil, ui); (ui ?? document.body).append(this.air);
  }
  private build() {
    const { scene } = this.ctx, light = threads(); light.wrapS = light.wrapT = THREE.RepeatWrapping; light.repeat.set(22, 22);
    const c = this.ceiling = new THREE.Mesh(new THREE.CircleGeometry(95, 40), new THREE.MeshBasicMaterial({ map: light, side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.name = 'under the surface'; c.visible = false; scene.add(c);
    // the sea floor is not drawn where it lies deeper than one sees from above, and beyond it there is only water
    const bed = new THREE.Mesh(new THREE.CircleGeometry(80, 40), new THREE.MeshStandardMaterial({ color: 0xb7a88a, roughness: 1 })), far = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12), new THREE.MeshBasicMaterial({ color: 0x04202c, side: THREE.BackSide })); bed.rotation.x = -Math.PI / 2; bed.position.y = SEA_Y - 6.22; this.deep = new THREE.Group(); this.deep.add(bed, far); this.deep.name = 'deep water'; this.deep.visible = false; scene.add(this.deep);
    const map = rings(); for (let i = 0; i < 2; i++) { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 2; m.name = 'ring'; m.visible = false; this.ring.push(m); scene.add(m); }
    const dot = picture(64, (g, s) => { const q = g.createRadialGradient(s * 0.5, s * 0.5, 0, s * 0.5, s * 0.5, s * 0.5); q.addColorStop(0, 'rgba(220,250,255,.10)'); q.addColorStop(0.72, 'rgba(220,250,255,.22)'); q.addColorStop(0.88, 'rgba(245,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(s * 0.36, s * 0.34, s * 0.08, 0, 7); g.fill(); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3).fill(-999), 3)); this.bubbles = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size: 0.055, transparent: true, depthWrite: false })); this.bubbles.frustumCulled = false; this.bubbles.name = 'bubbles'; scene.add(this.bubbles);
  }
  /** Before the camera is placed. True when the air has run out and the diver has to go up. */
  step(dt: number, p: Player): boolean {
    this.beds.tick(dt); this.t += dt; const deep = p.swim && p.pos.y < SEA_Y - CHIN - 0.35; this.breath = Math.min(BREATH, Math.max(0, this.breath + (deep ? -dt : dt * BREATH / GASP))); this.reach = p.dive && deep ? this.beds.near(p.pos.x, p.pos.z, 1.35)[0] ?? null : null; return p.dive && this.breath <= 0;
  }
  /** After the camera has been placed: keeps it on one side of the surface, and draws what belongs to that side. */
  update(dt: number, p: Player, quality: string, body: THREE.Object3D | undefined) {
    const { ctx } = this, cam = ctx.camera, wet = p.swim || p.pos.y < SEA_Y - 0.9 && p.pos.x < 2000; this.idle = wet ? 0 : this.idle + dt; if (!this.ceiling) { if (!wet) return; this.build(); } if (this.idle > 6 && !this.below && this.reef) { this.reef.dispose(); this.reef = null; }
    const under = p.swim && p.pos.y < SEA_Y - CHIN - 0.28; if (p.swim) cam.position.y = under ? Math.min(cam.position.y, SEA_Y - 0.28) : Math.max(cam.position.y, SEA_Y + 0.42); this.below = under;
    (ctx.scene.fog as THREE.FogExp2).color.setRGB(under ? MURK : HAZE[ctx.quality.id], under ? 1 : 0, 0); this.deep!.visible = under; this.deep!.position.set(cam.position.x, 0, cam.position.z); const c = this.ceiling!; c.visible = under; if (under) { c.position.set(cam.position.x, SEA_Y - 0.02, cam.position.z); const m = c.material.map!, k = 22 / 190; m.offset.set(cam.position.x * k + Math.sin(this.t * 0.21) * 0.10, -cam.position.z * k + this.t * 0.03); }
    this.shown += ((under ? 1 : 0) - this.shown) * (1 - Math.exp(-dt * 9)); const o = this.shown < 0.01 ? 0 : this.shown; this.veil.hidden = !o; if (o) this.veil.style.opacity = o.toFixed(2);
    const need = p.swim && this.breath < BREATH - 0.05; this.air.hidden = !need; if (need) { const f = this.breath / BREATH; (this.air.lastElementChild!.firstElementChild as HTMLElement).style.transform = `scaleX(${f.toFixed(3)})`; this.air.classList.toggle('low', f < 0.25); this.air.setAttribute('aria-valuenow', String(Math.round(f * 100))); }
    if (wet || this.reef) { if (this.reefFor !== quality) { this.reef?.dispose(); this.reef = null; } if (!this.reef) { this.reef = new Reef(ctx); this.reefFor = quality; ctx.scene.add(this.reef.group); } this.reef.update(dt, p.pos, this.beds.near(p.pos.x, p.pos.z, quality === 'low' ? 14 : 20), this.t); }
    // rings spread from a swimmer at the surface
    const top = p.swim && !under; for (let i = 0; i < 2; i++) { const r = this.ring[i]; this.age[i] += dt * (0.55 + 0.25 * Math.min(1.6, p.speed)); if (this.age[i] >= 1) { this.age[i] -= 1; r.position.set(p.pos.x - Math.sin(p.body) * 0.22 * p.speed, SEA_Y + 0.035, p.pos.z - Math.cos(p.body) * 0.22 * p.speed); r.userData.on = top; } r.visible = !!r.userData.on && this.idle < 1; r.scale.setScalar(0.7 + 1.9 * this.age[i]); r.material.opacity = 0.55 * Math.sin(Math.PI * Math.min(1, this.age[i] * 1.15 + 0.02)) * (1 - this.age[i] * 0.5); }
    if (under && (this.puff -= dt) <= 0) { this.puff = 1.9 + 1.6 * Math.random(); const h = body && body.visible ? { x: p.pos.x - Math.sin(p.body) * 0.75, y: p.pos.y + 1.25, z: p.pos.z - Math.cos(p.body) * 0.75 } : { x: p.pos.x, y: p.pos.y + 1.4, z: p.pos.z }; for (let i = 0; i < 7; i++) this.rise.push({ x: h.x + (Math.random() - 0.5) * 0.12, y: h.y + i * 0.05, z: h.z + (Math.random() - 0.5) * 0.12, v: 0.7 + 0.5 * Math.random() }); if (this.rise.length > 40) this.rise.splice(0, this.rise.length - 40); }
    const a = this.bubbles!.geometry.attributes.position as THREE.BufferAttribute; if (this.rise.length || a.getY(0) > -900) { this.rise = this.rise.filter(b => (b.y += b.v * dt) < SEA_Y - 0.05); for (let i = 0; i < 40; i++) { const b = this.rise[i]; if (b) a.setXYZ(i, b.x + 0.03 * Math.sin(b.y * 7 + i), b.y, b.z + 0.03 * Math.cos(b.y * 6 + i)); else a.setXYZ(i, 0, -999, 0); } a.needsUpdate = true; }
  }
}
