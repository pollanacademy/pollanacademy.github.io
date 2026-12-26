/** Reads the packed people (made offline, see NOTICE.md) and joins worn parts into one skinned geometry. */
import * as THREE from 'three';

interface Lod { n: number; t: number; lo: number[]; hi: number[]; ulo: number[]; uhi: number[]; m: boolean; at: number }
export interface Figure { /** 70 joints, x right, y up, z forward */ rest: Float64Array; parts: Record<string, Lod[]> }
export interface People { figures: Record<string, Figure>; bytes: ArrayBuffer; from: number }
let loading: Promise<People> | null = null;
/** Loaded once and shared by everybody. */
export const people = (url: string) => loading ??= fetch(url).then(r => { if (!r.ok) throw new Error('people: ' + r.status); return r.arrayBuffer(); }).then(read);
export function read(bytes: ArrayBuffer): People {
  const v = new DataView(bytes); if (v.getUint32(0, true) !== 0x31504e42) throw new Error('people: not the right file');
  const n = v.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, n))) as Record<string, { rest: number[]; parts: Record<string, Lod[]> }>;
  return { bytes, from: 8 + n, figures: Object.fromEntries(Object.entries(head).map(([k, f]) => [k, { rest: Float64Array.from(f.rest), parts: f.parts }])) };
}
const pad = (n: number) => (n + 3) & ~3;
/** The parts worn, at a level of detail (0 finest), as one mesh in game space (-z forward). */
export function assemble(p: People, fig: string, names: readonly string[], level: number): THREE.BufferGeometry {
  const L = names.map(n => { const l = p.figures[fig].parts[n]; return l[Math.min(level, l.length - 1)]; }), N = L.reduce((s, l) => s + l.n, 0), T = L.reduce((s, l) => s + l.t, 0);
  const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), nor = new Int8Array(N * 4), surf = new Uint8Array(N * 4), si = new Uint8Array(N * 4), sw = new Uint8Array(N * 4), mo = [0, 1, 2].map(() => new Int8Array(N * 4)), ix = N > 65535 ? new Uint32Array(T * 3) : new Uint16Array(T * 3); let a = 0, b = 0;
  for (const l of L) {
    let o = p.from + l.at; const n = l.n, q = new Uint16Array(p.bytes, o, n * 3); o += pad(n * 6); const u = new Uint16Array(p.bytes, o, n * 2); o += pad(n * 4); const f = new Uint16Array(p.bytes, o, l.t * 3); o += pad(l.t * 6); const g = new Int8Array(p.bytes, o, n * 3); o += pad(n * 3);
    surf.set(new Uint8Array(p.bytes, o, n * 4), a * 4); o += n * 4; si.set(new Uint8Array(p.bytes, o, n * 4), a * 4); o += n * 4; sw.set(new Uint8Array(p.bytes, o, n * 4), a * 4); o += n * 4; const m = l.m ? new Int8Array(p.bytes, o, n * 9) : null;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) { const s = k === 2 ? -1 : 1; pos[(a + i) * 3 + k] = s * (l.lo[k] + q[i * 3 + k] / 65535 * (l.hi[k] - l.lo[k])); nor[(a + i) * 4 + k] = s * g[i * 3 + k]; if (m) for (let e = 0; e < 3; e++) mo[e][(a + i) * 4 + k] = s * m[i * 9 + e * 3 + k]; }
      for (let k = 0; k < 2; k++) uv[(a + i) * 2 + k] = l.ulo[k] + u[i * 2 + k] / 65535 * (l.uhi[k] - l.ulo[k]);
    }
    for (let i = 0; i < l.t; i++) { ix[(b + i) * 3] = a + f[i * 3]; ix[(b + i) * 3 + 1] = a + f[i * 3 + 2]; ix[(b + i) * 3 + 2] = a + f[i * 3 + 1]; } // z is turned round, so the sides are too
    a += n; b += l.t;
  }
  const G = new THREE.BufferGeometry(), add = (k: string, x: THREE.TypedArray, n: number, norm = false) => G.setAttribute(k, new THREE.BufferAttribute(x, n, norm));
  add('position', pos, 3); add('normal', nor, 4, true); add('uv', uv, 2); add('aSurf', surf, 4); add('skinIndex', si, 4); add('skinWeight', sw, 4, true); ['aBlink', 'aOpen', 'aSmile'].forEach((k, e) => add(k, mo[e], 4, true)); G.setIndex(new THREE.BufferAttribute(ix, 1)); return G;
}
