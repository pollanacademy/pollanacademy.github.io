/** Painted signs: every text is drawn once into one shared picture, so all signs in town are one draw call. The picture is only as wide as the signs need. */
import * as THREE from 'three';
import { lighten } from '../core/device.ts';
import type { Kit } from '../world/kit.ts';

export interface Look { bg: string; ink: string; sub?: string; line?: string; chalk?: boolean }
interface Slot { u0: number; v0: number; u1: number; v1: number }
const COLS = 4, ROWS = 16;

export class Signs {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private idx: number[] = [];
  private jobs: { x: number; y: number; w: number; h: number; a: string; b: string; look: Look }[] = [];
  private seen = new Map<string, Slot>();
  private used = 0;
  private size: number;
  constructor(size: number) { this.size = size; }
  private slot(a: string, b: string, look: Look, tall: boolean): Slot {
    const key = `${a}|${b}|${look.bg}|${tall}`; let s = this.seen.get(key); if (s) return s;
    const W = this.size / COLS, H = this.size / ROWS, n = tall ? 3 : 1;
    if (this.used % ROWS + n > ROWS) this.used += ROWS - this.used % ROWS;
    const c = Math.floor(this.used / ROWS), r = this.used % ROWS; this.used += n; if (c >= COLS) throw new Error('too many signs');
    this.jobs.push({ x: c * W, y: r * H, w: W, h: H * n, a, b, look });
    s = { u0: (c * W + 3) / this.size, u1: (c * W + W - 3) / this.size, v1: 1 - (r * H + 3) / this.size, v0: 1 - ((r + n) * H - 3) / this.size };
    this.seen.set(key, s); return s;
  }
  /** Flat sign in the kit's current frame, centred on x,y and facing +Z. */
  face(k: Kit, w: number, h: number, x: number, y: number, z: number, a: string, b: string, look: Look) {
    const s = this.slot(a, b, look, h > w * 0.6), v = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1).transformDirection(k.m), i = this.pos.length / 3;
    for (const [q, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x + (q * w) / 2, y + (t * h) / 2, z).applyMatrix4(k.m); this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.uv.push(q < 0 ? s.u0 : s.u1, t < 0 ? s.v0 : s.v1); }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  async build(aniso: number): Promise<THREE.Mesh> {
    const c = document.createElement('canvas'); const wide = Math.ceil(Math.max(1, this.used) / ROWS) * this.size / COLS, k = this.size / wide; c.width = wide; c.height = this.size; const g = c.getContext('2d')!;
    await Promise.all([document.fonts.load('700 40px "Bricolage Grotesque Variable"', 'Đèn Lồng Phở'), document.fonts.load('600 20px "Be Vietnam Pro"', 'Đèn')]).catch(() => {});
    const F1 = getComputedStyle(document.documentElement).getPropertyValue('--display') || '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif', F2 = '"Be Vietnam Pro", sans-serif';
    for (const { x, y, w, h, a, b, look } of this.jobs) {
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = look.bg; g.fillRect(x, y, w, h);
      const m = h > w * 0.5 ? 0.07 * w : 0.10 * h;
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${0.012 + 0.02 * ((i * 37) % 7) / 7})`; g.fillRect(x, y + ((i * 53) % 97) / 97 * h, w, h * 0.02 + (i % 5)); }
      if (look.line) { g.strokeStyle = look.line; g.lineWidth = Math.max(1.5, h * (h > w * 0.5 ? 0.008 : 0.03)); g.strokeRect(x + m, y + m, w - 2 * m, h - 2 * m); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = look.ink;
      if (look.chalk) {
        const L = a.split('\n'); L.forEach((t, i) => { let s = i ? h * 0.075 : h * 0.12; g.font = `${i ? 600 : 700} ${s}px ${i ? F2 : F1}`; while (g.measureText(t).width > w * 0.78) { s *= 0.94; g.font = `${i ? 600 : 700} ${s}px ${i ? F2 : F1}`; } g.fillText(t, x + w / 2, y + h * (0.22 + i * 0.17)); });
      } else {
        let s = b ? h * 0.44 : h * 0.54; g.font = `700 ${s}px ${F1}`; while (g.measureText(a).width > w * 0.84) { s *= 0.95; g.font = `700 ${s}px ${F1}`; }
        g.fillText(a, x + w / 2, y + h * (b ? 0.43 : 0.53));
        if (b) { g.fillStyle = look.sub ?? look.ink; let q = h * 0.18; g.font = `600 ${q}px ${F2}`; while (g.measureText(b).width > w * 0.8) { q *= 0.95; g.font = `600 ${q}px ${F2}`; } g.fillText(b, x + w / 2, y + h * 0.765); }
      }
      g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; lighten(t);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv.map((v, i) => (i % 2 ? v : v * k)), 2)); geo.setIndex(this.idx); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 })); mesh.name = 'signs'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; return mesh;
  }
}
export const css = (h: number) => '#' + h.toString(16).padStart(6, '0');
