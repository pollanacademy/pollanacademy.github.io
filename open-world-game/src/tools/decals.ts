import * as THREE from 'three';

/** Sticker atlas, 4 columns x 8 rows of 256 x 64 cells (at 1024). Stickers are scuffed so they do not look new. */
export type Sticker = 'brandTrim' | 'brandMow' | 'brandPro' | 'warn' | 'hazard' | 'spec' | 'choke' | 'panel' | 'model' | 'hot' | 'oil' | 'hazardWide';
const CELL: Record<Sticker, [number, number, number, number]> = { // x, y, w, h in 1024 x 512
  brandTrim: [0, 0, 512, 96], brandMow: [512, 0, 512, 96], brandPro: [0, 96, 512, 96], model: [512, 96, 256, 96],
  warn: [768, 96, 256, 128], hazard: [0, 192, 256, 64], spec: [256, 192, 256, 128], choke: [512, 192, 192, 128],
  panel: [0, 256, 256, 256], hot: [704, 224, 128, 128], oil: [832, 224, 128, 128], hazardWide: [256, 352, 768, 64],
};
const FONT = '"Bricolage Grotesque", "Be Vietnam Pro", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export function decalTexture(size: number, aniso: number): THREE.CanvasTexture {
  const S = Math.min(2, Math.max(1, size / 1024)), cv = document.createElement('canvas');
  cv.width = 1024 * S; cv.height = 512 * S;
  const c = cv.getContext('2d', { willReadFrequently: true })! /* CPU canvas: it is drawn once and uploaded */;
  c.scale(S, S);
  const cell = (id: Sticker, fn: (w: number, h: number) => void) => { const [x, y, w, h] = CELL[id]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); fn(w, h); c.restore(); };
  const text = (s: string, x: number, y: number, px: number, col: string, w = 700, al: CanvasTextAlign = 'left', maxW?: number) => { c.font = `${w} ${px}px ${FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y, maxW); };
  const rr = (x: number, y: number, w: number, h: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  // three blades of grass, the mark of the made-up maker
  const mark = (x: number, y: number, s: number, col: string) => {
    c.fillStyle = col;
    for (const [d, h] of [[-0.42, 0.72], [0, 1], [0.46, 0.62]]) { c.beginPath(); c.moveTo(x + d * s * 0.35 - s * 0.09, y + s * 0.5); c.quadraticCurveTo(x + d * s * 0.4, y, x + d * s, y + s * 0.5 - h * s); c.quadraticCurveTo(x + d * s * 0.75 + s * 0.1, y, x + d * s * 0.35 + s * 0.1, y + s * 0.5); c.fill(); }
  };
  const tri = (x: number, y: number, s: number) => { c.fillStyle = '#e8b212'; c.strokeStyle = '#17150f'; c.lineWidth = s * 0.09; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y - s * 0.5); c.lineTo(x + s * 0.55, y + s * 0.45); c.lineTo(x - s * 0.55, y + s * 0.45); c.closePath(); c.fill(); c.stroke(); text('!', x, y + s * 0.12, s * 0.6, '#17150f', 800, 'center'); };
  const brand = (bg: string, fg: string, ac: string, sub: string) => (w: number, h: number) => {
    rr(3, 3, w - 6, h - 6, 14, bg); rr(3, h - 20, w - 6, 8, 0, ac);
    mark(50, 42, 46, ac); text('ĐỒNG XANH', 88, 44, 50, fg, 800, 'left', 270); text(sub, w - 20, 46, 40, ac, 800, 'right', 128);
  };
  cell('brandTrim', brand('#eee6d0', '#17434a', '#c98a1c', 'T-26'));
  cell('brandMow', brand('#efe5cd', '#2a2623', '#a32a1d', 'M-48'));
  cell('brandPro', brand('#1a1b1c', '#f1ede2', '#eeb01a', 'PRO'));
  cell('model', (w, h) => { rr(3, 3, w - 6, h - 6, 10, '#23272a'); text('4 THÌ  5.5 HP', w / 2, 34, 32, '#e9e2cf', 800, 'center', w - 24); text('163 cc · E5 RON 92', w / 2, 68, 21, '#c9a14a', 600, 'center', w - 24); });
  cell('warn', (w, h) => {
    rr(2, 2, w - 4, h - 4, 8, '#f1ecdf'); rr(2, 2, w - 4, 32, 8, '#dd8a14'); text('CẢNH BÁO', w / 2 + 12, 19, 23, '#1a1712', 800, 'center'); tri(w / 2 - 82, 19, 24);
    c.fillStyle = '#2b2823'; ['Tắt máy trước khi vệ sinh.', 'Tránh xa lưỡi cắt đang quay.', 'Đeo kính và găng tay.'].forEach((s, i) => text(s, 14, 54 + i * 25, 16, '#2b2823', 600, 'left', w - 26));
  });
  const stripes = (w: number, h: number) => { c.fillStyle = '#e6ab14'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a19'; for (let x = -h; x < w + h; x += 52) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.lineTo(x + h + 26, 0); c.lineTo(x + 26, h); c.fill(); } };
  cell('hazard', stripes); cell('hazardWide', stripes);
  cell('spec', (w, h) => {
    rr(2, 2, w - 4, h - 4, 6, '#b9b7b0'); c.strokeStyle = '#4b4a46'; c.lineWidth = 2; c.strokeRect(8, 8, w - 16, h - 16);
    text('CƠ KHÍ ĐỒNG XANH', 16, 25, 18, '#2b2a27', 800, 'left', w - 32);
    ['Số máy  DX 0427 118', 'Công suất  4.1 kW', 'Vòng tua  3000/phút', 'Trọng lượng  34 kg'].forEach((s, i) => text(s, 16, 48 + i * 20, 14, '#35342f', 600, 'left', w - 32));
  });
  cell('choke', (w, h) => {
    rr(2, 2, w - 4, h - 4, 10, '#1a1b1c');
    c.strokeStyle = '#e9e3d2'; c.lineWidth = 5; c.beginPath(); c.arc(w / 2, 96, 62, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
    text('NHANH', 40, 22, 17, '#e9e3d2', 800, 'center'); text('CHẬM', w - 38, 22, 17, '#e9e3d2', 800, 'center'); mark(w / 2, 92, 34, '#e6ab14');
  });
  cell('panel', (w, h) => {
    rr(3, 3, w - 6, h - 6, 16, '#1c1d1f'); c.strokeStyle = '#e6ab14'; c.lineWidth = 4; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 12); c.stroke();
    rr(28, 30, 124, 52, 6, '#aab49a'); text('0427.6', 90, 57, 34, '#20251c', 700, 'center'); text('GIỜ MÁY', 90, 98, 17, '#d8d2c0', 700, 'center');
    text('KHỞI ĐỘNG', 200, 98, 15, '#d8d2c0', 700, 'center', 84);
    c.fillStyle = '#e6ab14'; c.beginPath(); c.moveTo(30, 180); c.lineTo(190, 146); c.lineTo(190, 180); c.fill(); text('GA', 214, 164, 22, '#d8d2c0', 800, 'center');
    text('ĐỒNG XANH', w / 2, 216, 30, '#f1ede2', 800, 'center');
  });
  cell('hot', (w, h) => { rr(2, 2, w - 4, h - 4, 10, '#e4ab16'); tri(w / 2, 48, 66); text('NÓNG', w / 2, 104, 28, '#1a1712', 800, 'center'); });
  cell('oil', (w, h) => { c.fillStyle = '#e9e2cf'; c.beginPath(); c.arc(w / 2, h / 2, 60, 0, 7); c.fill(); text('XĂNG', w / 2, 50, 32, '#a02419', 800, 'center'); text('KHÔNG PHA', w / 2, 82, 17, '#2a2623', 700, 'center', 100); });
  // wear: scratches, rubbed corners, grime
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 520; i++) { c.globalAlpha = 0.25 + R() * 0.75; const x = R() * 1024, y = R() * 512, r = R() ** 5 * 7 + 0.7; c.beginPath(); c.ellipse(x, y, r * (1 + R() * 2), r, R() * 3, 0, 7); c.fill(); }
  c.lineCap = 'round';
  for (let i = 0; i < 130; i++) { c.globalAlpha = 0.2 + R() * 0.5; c.lineWidth = 0.6 + R() * 1.1; const x = R() * 1024, y = R() * 512, a = R() * 0.7 - 0.2, l = 12 + R() * 70; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 260; i++) { c.globalAlpha = 0.05 + R() * 0.12; c.fillStyle = R() < 0.6 ? '#5b4a2a' : '#4b6420'; c.beginPath(); c.ellipse(R() * 1024, R() * 512, 5 + R() * 44, 3 + R() * 18, R() * 3, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export interface DecalPut { id: Sticker; p: [number, number, number]; r: [number, number, number]; w: number; h?: number; /** wrap radius: >0 bends the sticker around a vertical-ish axis */ bendR?: number; k?: number }
/** Merge stickers into one mesh. Each is a gently curved patch floating 0.4 mm above the surface. */
export function decalGeometry(list: DecalPut[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [], kk: number[] = [];
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  for (const d of list) {
    const [cx, cy, cw, ch] = CELL[d.id], h = d.h ?? d.w * ch / cw, N = d.bendR ? 10 : 1, base = pos.length / 3;
    M.compose(new THREE.Vector3(...d.p), q.setFromEuler(e.set(...d.r)), new THREE.Vector3(1, 1, 1));
    for (let i = 0; i <= N; i++) for (let j = 0; j < 2; j++) {
      const s = (i / N - 0.5) * d.w, a = d.bendR ? s / d.bendR : 0;
      v.set(d.bendR ? Math.sin(a) * d.bendR : s, (j - 0.5) * h, d.bendR ? (Math.cos(a) - 1) * d.bendR : 0).applyMatrix4(M); pos.push(v.x, v.y, v.z);
      v.set(Math.sin(a), 0, Math.cos(a)).applyQuaternion(q); nor.push(v.x, v.y, v.z);
      uv.push((cx + 1 + i / N * (cw - 2)) / 1024, 1 - (cy + 1 + (1 - j) * (ch - 2)) / 512); kk.push(d.k ?? 0);
    }
    for (let i = 0; i < N; i++) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  if (kk.some(k => k)) g.userData.stretch = { base: new Float32Array(pos), k: new Float32Array(kk) };
  return g;
}
