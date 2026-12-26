/** Polished marble and looped wool, drawn here once. Marble mirrors the room where the room really is: the light map is taken in one spot, and seen from elsewhere it is bent to the walls. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import type { Kit } from '../world/kit.ts';

export const STUFF = ['white', 'dark', 'nut', 'loop'] as const;
export type Stuff = (typeof STUFF)[number];
export const isStuff = (s: string): s is Stuff => (STUFF as readonly string[]).includes(s);
/** Metres one picture covers. */
const SPAN: Record<Stuff, number> = { white: 4.8, dark: 4.2, nut: 2.4, loop: 0.26 }, ROUGH: Record<Stuff, number> = { white: 0.1, dark: 0.08, nut: 0.4, loop: 1 };
type Pen = CanvasRenderingContext2D;

function veins(g: Pen, n: number, seed: number, dir: number, many: number, ink: string[], wide: number) {
  const r = rng(seed); g.lineCap = 'round';
  const run = (x: number, y: number, a: number, len: number, w: number, c: string, deep: number) => {
    const P: [number, number, number][] = []; let b = a, q = r() * 9; for (let s = 0; s < len; s++) { b += (r() - 0.5) * 0.62 + (a - b) * 0.13; q += 0.35; P.push([x, y, w * (0.35 + 0.65 * Math.abs(Math.sin(q) * Math.sin(q * 0.37 + 1))) * (1 - (s / len) * 0.6)]); x += Math.cos(b) * n * 0.014; y += Math.sin(b) * n * 0.014; if (deep && r() < 0.07) run(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * (0.2 + r() * 0.35), w * 0.5, c, deep - 1); }
    for (const [m, o] of [[9, 0.045], [4, 0.09], [1.6, 0.22], [0.6, 0.5]]) { g.globalAlpha = o; g.strokeStyle = c; for (let i = 1; i < P.length; i++) { g.lineWidth = Math.max(0.6, P[i][2] * m); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); } }
  };
  for (let i = 0; i < many; i++) { const big = i < many * 0.3; run((r() * 1.4 - 0.4) * n, (r() * 1.4 - 0.4) * n, dir + (r() - 0.5) * 0.5, 34 + r() * 60, n * wide * (big ? 1 : 0.36) * (0.6 + r() * 0.8), ink[i % ink.length], big ? 2 : 1); }
  g.globalAlpha = 1;
}
function clouds(g: Pen, n: number, seed: number, many: number, c: string[], a: number) { const r = rng(seed); for (let i = 0; i < many; i++) { const x = r() * n, y = r() * n, w = n * (0.06 + r() * 0.2), q = g.createRadialGradient(0, 0, 0, 0, 0, w), k = c[i % c.length]; q.addColorStop(0, `rgba(${k},${a})`); q.addColorStop(1, `rgba(${k},0)`); g.save(); g.translate(x, y); g.rotate(0.7 + (r() - 0.5) * 0.6); g.scale(1.9, 0.6); g.fillStyle = q; g.fillRect(-w, -w, 2 * w, 2 * w); g.restore(); } }
function draw(s: Stuff, n: number): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = c.height = n;
  if (s === 'white') { g.fillStyle = '#f1ece3'; g.fillRect(0, 0, n, n); clouds(g, n, 3, 70, ['255,253,248', '214,206,194', '228,217,198'], 0.3); veins(g, n, 11, 0.72, 15, ['#8f8a84', '#a08a68', '#9d9790', '#b59a70'], 0.0042); veins(g, n, 23, 0.95, 26, ['#b9b0a2', '#c2ad88'], 0.0015); }
  else if (s === 'dark') { g.fillStyle = '#1b2421'; g.fillRect(0, 0, n, n); clouds(g, n, 5, 90, ['44,62,54', '10,14,13', '58,70,58'], 0.4); veins(g, n, 31, 0.9, 15, ['#d8c49a', '#8fa596', '#c9a55c', '#e6dcc4'], 0.0034); veins(g, n, 47, 1.25, 34, ['#7f8f80', '#a08a58'], 0.0012); }
  else if (s === 'nut') { // veneer cut straight: long fine lines, a few that run together in points
    const r = rng(77); g.fillStyle = '#80573a'; g.fillRect(0, 0, n, n); for (let i = 0; i < 60; i++) { const y = r() * n, h = n * (0.01 + r() * 0.05), q = g.createLinearGradient(0, y - h, 0, y + h), c = ['62,38,22', '158,112,74', '104,68,44'][i % 3]; q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.5, `rgba(${c},${0.12 + r() * 0.2})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, y - h, n, 2 * h); }
    for (let i = 0; i < 1500; i++) { const y = r() * n, a = r() * 6, f = 1 + r() * 2, w = n * 0.0016 * r(), x0 = r() < 0.5 ? 0 : r() * n, x1 = x0 + n * (0.15 + r()); g.strokeStyle = r() < 0.66 ? `rgba(46,27,16,${0.08 + r() * 0.26})` : `rgba(190,142,98,${0.06 + r() * 0.16})`; g.lineWidth = (0.4 + r() * 1.3) * (n / 1024); g.beginPath(); for (let j = 0; j <= 14; j++) { const x = x0 + ((x1 - x0) * j) / 14; g.lineTo(x, y + Math.sin((x / n) * f * 6.283 + a) * w * 3); } g.stroke(); }
    for (let i = 0; i < 5; i++) { const x = r() * n, y = r() * n, L = n * (0.3 + r() * 0.3); for (let j = 1; j < 9; j++) { g.strokeStyle = `rgba(48,28,16,${0.3 - j * 0.025})`; g.lineWidth = (n / 1024) * 1.4; g.beginPath(); g.moveTo(x + L * (0.2 + j * 0.02), y - j * n * 0.0052); g.quadraticCurveTo(x - L * (0.5 - j * 0.05), y, x + L * (0.2 + j * 0.02), y + j * n * 0.0052); g.stroke(); } }
  } else { // loops of wool: a light curl over the dark between them
    const r = rng(9); g.fillStyle = '#c9c4bb'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; const u = n / 512;
    for (let i = 0; i < 5200; i++) { const x = r() * n, y = r() * n, q = (3.4 + r() * 4.6) * u, a = r() * 6.283, l = 2.2 + r() * 2.6, v = 214 + Math.round(r() * 41); for (const [w, k, o] of [[4.6, '120,112,102', 0.14], [2.7, `${v},${v - 1},${v - 4}`, 0.95]] as const) { g.strokeStyle = `rgba(${k},${o})`; g.lineWidth = w * u; for (const X of x < 14 * u ? [x, x + n] : x > n - 14 * u ? [x, x - n] : [x]) for (const Y of y < 14 * u ? [y, y + n] : y > n - 14 * u ? [y, y - n] : [y]) { g.beginPath(); g.arc(X, Y + (w > 4 ? 1.6 * u : 0), q, a, a + l); g.stroke(); } } }
  }
  return c;
}

const lo = { value: new THREE.Vector3(-1e4, -1e4, -1e4) }, hi = { value: new THREE.Vector3(1e4, 1e4, 1e4) }, eye = { value: new THREE.Vector3() };
/** The room that is mirrored, in the world, and where its light map was taken. */
export function mirrored(x: number, z: number, w: number, d: number, h: number, at: THREE.Vector3) { lo.value.set(x - w / 2, 0, z - d); hi.value.set(x + w / 2, h, z); eye.value.copy(at); }
const BEND = 'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );', mats = new Map<string, THREE.MeshStandardMaterial>();
export function stuff(s: Stuff, tier: number): THREE.MeshStandardMaterial {
  const key = s + (tier ? 1 : 0); let m = mats.get(key); if (m) return m; const t = new THREE.CanvasTexture(draw(s, s === 'loop' ? 512 : tier ? 2048 : 1024)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = s === 'loop' ? THREE.RepeatWrapping : THREE.MirroredRepeatWrapping; t.repeat.setScalar(1 / SPAN[s]); t.anisotropy = tier ? 8 : 2;
  mats.set(key, m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: ROUGH[s] })); m.name = `polish-${s}`; m.customProgramCacheKey = () => 'polish';
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, { uLo: lo, uHi: hi, uEye: eye }); const chunk = THREE.ShaderChunk.envmap_physical_pars_fragment, bent = chunk.replace(BEND, `${BEND}\n{ vec3 m = max((uHi - vWp) / reflectVec, (uLo - vWp) / reflectVec); reflectVec = normalize(vWp + reflectVec * min(min(m.x, m.y), m.z) - uEye); }`);
    q.vertexShader = `varying vec3 vWp;\n${q.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n{ vec4 p = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\nvWp = (modelMatrix * p).xyz; }')}`;
    q.fragmentShader = `varying vec3 vWp; uniform vec3 uLo, uHi, uEye;\n${q.fragmentShader.replace('#include <envmap_physical_pars_fragment>', bent)}`;
  }; return m;
}
/** What a kit has built, for these materials: its colour, the light of its place and its lamps become the colour of each corner. */
export function dress(k: Kit): THREE.BufferGeometry {
  const g = k.build(), a = g.getAttribute('aCol').array, b = g.getAttribute('aSurf').array, n = g.getAttribute('position').count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const d = a[i * 4 + 3] / 255, w = b[i * 4 + 3] / 255; for (let e = 0; e < 3; e++) c[i * 3 + e] = (a[i * 4 + e] / 255) ** 2 * (d + w * [0.42, 0.31, 0.17][e]); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); for (const e of ['aCol', 'aSurf', 'aH']) g.deleteAttribute(e); return g;
}
