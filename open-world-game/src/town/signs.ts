/** Painted signs: every text is drawn once into one shared picture, so all signs in town are one draw call. The picture is only as wide as the signs need. */
import * as THREE from 'three';
import { uNight } from '../env/air.ts';
import { lighten } from '../core/device.ts';
import type { Kit } from '../world/kit.ts';

export interface Look { bg: string; ink: string; sub?: string; line?: string; chalk?: boolean; /** Plate to pay by phone, for a face 3 wide and 4 high: a made-up pattern. */ qr?: boolean; /** Printed shop board: colour of the strip along its foot, and a cross before the name. */ band?: string; mark?: boolean; /** 0..1, bleached by the sun */ fade?: number }
interface Slot { u0: number; v0: number; u1: number; v1: number }
const COLS = 4, ROWS = 16;

export class Signs {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private idx: number[] = [];
  private jobs: { x: number; y: number; w: number; h: number; a: string; b: string; look: Look; /** how much narrower the sign is than its share of the picture */ fit: number }[] = [];
  private seen = new Map<string, Slot>();
  private used = 0; private small: [number, number][] = []; private slim: [number, number][] = []; /** Signs that found no room and show a plain board. */ missed = 0;
  private size: number; private cols: number; private pack: boolean;
  /** Cells taken, and how many there are; the last one is kept for the plain board. */ get count() { return this.used; } get room() { return this.cols * ROWS - 1; }
  get faces() { return this.pos.length / 12; }
  /** `cols`: at most so many times 16 signs; the picture grows wider with them. `pack`: signs narrower than 1.9 m share a cell, four to one, tall ones side by side. */
  constructor(size: number, cols = COLS, pack = false) { this.size = size; this.cols = cols; this.pack = pack; }
  /** The next free cell, `n` high; null when the picture is full. */
  private cell(n: number): [number, number] | null {
    let at = this.used; if (at % ROWS + n > ROWS) at += ROWS - at % ROWS; if (at + n > this.room) return null; this.used = at + n; return [Math.floor(at / ROWS) * this.size / COLS, (at % ROWS) * this.size / ROWS];
  }
  private slot(a: string, b: string, look: Look, tall: boolean, tiny: boolean, fit: number): Slot {
    const key = `${a}|${b}|${look.bg}|${tall}|${tiny}`; let s = this.seen.get(key); if (s) return s;
    let w = this.size / COLS, h = (this.size / ROWS) * (tall ? 3 : 1), at: [number, number] | null;
    if (tiny && tall) { w /= 2; if (!this.slim.length) { const c = this.cell(3); if (c) this.slim.push([c[0] + w, c[1]], c); } at = this.slim.pop() ?? null; } else if (tiny) { w /= 2; h /= 2; if (!this.small.length) { const c = this.cell(1); if (c) for (const [i, j] of [[1, 1], [0, 1], [1, 0], [0, 0]]) this.small.push([c[0] + i * w, c[1] + j * h]); } at = this.small.pop() ?? null; } else at = this.cell(tall ? 3 : 1);
    if (!at) { // full: a plain board instead, never a game that stops
      if (!this.missed++ && typeof location !== 'undefined' && location.search.includes('debug')) console.warn(`signs: no room for "${a}"`); const full = this.seen.get(''); if (full) return full;
      w = this.size / COLS; h = this.size / ROWS; at = [(this.cols - 1) * w, (ROWS - 1) * h]; this.used = this.cols * ROWS; a = b = ''; look = { bg: '#e9dfc8', ink: '#e9dfc8' };
    }
    const [x, y] = at; this.jobs.push({ x, y, w, h, a, b, look, fit }); s = { u0: (x + 3) / this.size, u1: (x + w - 3) / this.size, v1: 1 - (y + 3) / this.size, v0: 1 - (y + h - 3) / this.size };
    this.seen.set(a ? key : '', s); return s;
  }
  /** Flat sign in the kit's current frame, centred on x,y and facing +Z. */
  face(k: Kit, w: number, h: number, x: number, y: number, z: number, a: string, b: string, look: Look) {
    const tall = h > w * 0.6, s = this.slot(a, b, look, tall, this.pack && w < 1.9, !tall && this.pack && w < 1.9 ? Math.min(2.6, Math.max(1, (4 * h) / w)) : 1), v = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1).transformDirection(k.m), i = this.pos.length / 3;
    for (const [q, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x + (q * w) / 2, y + (t * h) / 2, z).applyMatrix4(k.m); this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.uv.push(q < 0 ? s.u0 : s.u1, t < 0 ? s.v0 : s.v1); }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  async build(aniso: number): Promise<THREE.Mesh> {
    const c = document.createElement('canvas'); const wide = Math.ceil(Math.max(1, this.used) / ROWS) * this.size / COLS, k = this.size / wide; c.width = wide; c.height = this.size; const g = c.getContext('2d')!;
    await Promise.all([document.fonts.load('700 40px "Bricolage Grotesque Variable"', 'Đèn Lồng Phở'), document.fonts.load('600 20px "Be Vietnam Pro"', 'Đèn')]).catch(() => {});
    const F1 = getComputedStyle(document.documentElement).getPropertyValue('--display') || '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif', F2 = '"Be Vietnam Pro", sans-serif';
    let t0 = performance.now(); for (const { x, y, w, h, a, b, look, fit } of this.jobs) {
      if (performance.now() - t0 > 5) { await new Promise(r => setTimeout(r)); t0 = performance.now(); }
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = look.bg; g.fillRect(x, y, w, h);
      if (look.qr) {
        g.translate(x, y); g.scale(w / 90, h / 120); g.fillStyle = '#16a08a'; g.fillRect(0, 0, 90, 24); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 13px ${F2}`; g.fillText('QUÉT MÃ', 45, 13); g.fillStyle = look.ink;
        for (let i = 0; i < 169; i++) if ((i * i * 31 + i * 17 + (i >> 3) * 7) % 5 < 2) g.fillRect(12 + (i % 13) * 5.1, 32 + Math.floor(i / 13) * 5.1, 5.2, 5.2); g.fillStyle = '#ffffff'; g.fillRect(34, 54, 22, 22); g.fillStyle = '#16a08a'; g.beginPath(); g.arc(45, 65, 8, 0, 7); g.fill(); g.fillRect(12, 105, 66, 6); g.restore(); continue;
      }
      const m = h > w * 0.5 ? 0.07 * w : 0.10 * h;
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${0.012 + 0.02 * ((i * 37) % 7) / 7})`; g.fillRect(x, y + ((i * 53) % 97) / 97 * h, w, h * 0.02 + (i % 5)); }
      if (look.line) { g.strokeStyle = look.line; g.lineWidth = Math.max(1.5, h * (h > w * 0.5 ? 0.008 : 0.03)); g.strokeRect(x + m, y + m, w - 2 * m, h - 2 * m); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = look.ink;
      if (look.band) {
        const y1 = h * 0.7, mk = look.mark ? h * 0.62 : 0; g.fillStyle = look.band; g.fillRect(x, y + y1, w, h - y1); if (mk) { g.fillRect(x + h * 0.32, y + h * 0.08, h * 0.19, h * 0.55); g.fillRect(x + h * 0.14, y + h * 0.26, h * 0.55, h * 0.19); }
        let s = h * 0.56; g.fillStyle = look.ink; do { g.font = `800 ${s}px ${F1}`; s *= 0.97; } while (g.measureText(a).width > (w - mk) * 0.93); g.fillText(a, x + (w + mk) / 2, y + h * 0.385);
        s = h * 0.2; g.fillStyle = look.sub ?? look.ink; do { g.font = `600 ${s}px ${F2}`; s *= 0.96; } while (g.measureText(b).width > w * 0.95); g.fillText(b, x + w / 2, y + h * 0.855); if (look.fade) { g.fillStyle = `rgba(232,224,206,${look.fade * 0.62})`; g.fillRect(x, y, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(120,100,78,${0.05 + 0.05 * (i % 3)})`; g.fillRect(x + ((i * 61) % 97) / 97 * w, y, 1 + (i % 4), h * (0.25 + ((i * 29) % 50) / 80)); } } g.restore(); continue;
      }
      if (look.chalk) {
        const L = a.split('\n'); L.forEach((t, i) => { let s = i ? h * 0.075 : h * 0.12; g.font = `${i ? 600 : 700} ${s}px ${i ? F2 : F1}`; while (g.measureText(t).width > w * 0.78) { s *= 0.94; g.font = `${i ? 600 : 700} ${s}px ${i ? F2 : F1}`; } g.fillText(t, x + w / 2, y + h * (0.22 + i * 0.17)); });
      } else if (h > w && !b && a.includes('\n')) { // cloth banner, 0.8 by 2.3 m, read from the foot up
        const t = a.replace('\n', ' '); g.translate(x + w / 2, y + h / 2); g.scale(w / 80, h / 230); g.rotate(-Math.PI / 2); let s = 54; do { g.font = `800 ${s}px ${F1}`; s *= 0.96; } while (g.measureText(t).width > 200); g.fillText(t, 0, 2); g.fillRect(-106, -34, 212, 2.5); g.fillRect(-106, 31.5, 212, 2.5);
      } else {
        g.translate(x + w / 2, 0); g.scale(fit, 1); g.translate(-x - w / 2, 0); let s = b ? h * 0.44 : h * (fit > 1.6 ? 0.66 : 0.54); g.font = `700 ${s}px ${F1}`; while (g.measureText(a).width > (w / fit) * 0.84) { s *= 0.95; g.font = `700 ${s}px ${F1}`; }
        g.fillText(a, x + w / 2, y + h * (b ? 0.43 : 0.53));
        if (b) { g.fillStyle = look.sub ?? look.ink; let q = h * 0.18; g.font = `600 ${q}px ${F2}`; while (g.measureText(b).width > (w / fit) * 0.8) { q *= 0.95; g.font = `600 ${q}px ${F2}`; } g.fillText(b, x + w / 2, y + h * 0.765); }
      }
      g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; lighten(t);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv.map((v, i) => (i % 2 ? v : v * k)), 2)); geo.setIndex(this.idx); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, board(t)); mesh.name = 'signs'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; return mesh;
  }
}
/** Painted boards that are lit after dark. */
function board(map: THREE.Texture): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.62, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }); m.onBeforeRender = () => { m.emissiveIntensity = 0.55 * uNight.value; }; return m;
}
export const css = (h: number) => '#' + h.toString(16).padStart(6, '0');
