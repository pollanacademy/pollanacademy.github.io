/** Climbing by the one jump button: over a low thing, up onto a ledge one can reach, or over a fence. Nothing smooth and tall, nothing with a bad fall behind it. */
import * as THREE from 'three';
import { inside, type Collider, type Collision } from './collide.ts';
import { INDOORS, SEA_Y } from './town.ts';

/** How high a ledge the hands reach with a hop, m; up to where one hand is enough; how far down one lets oneself drop. */
export const REACH = 2.3, LOW = 1.15, DROP = 2.7;
/** Half the width of the square that is measured, and its dots along a side. */
const HALF = 1.6, N = 80;
/** Heights as seen from above, in a square round (x, z): NaN is the inside of something that goes on above the reach. */
export type Heights = (x: number, z: number) => number;
export interface Probe {
  /** Measures everything solid to the eye up to `top`, around (x, z). */ down(x: number, z: number, top: number): Heights;
  /** How far one sees from (x, y, z) along (dx, dz), as wide as a body, at a height above y: walls stand upright and do not show from above. */ ahead(x: number, y: number, z: number, dx: number, dz: number): (up: number) => number;
}
export interface Climb { kind: 'up' | 'over' | 'vault'; /** what is climbed */ on: Collider; /** height of the ledge */ top: number; /** where the edge is */ ex: number; ez: number; /** the way over it */ dx: number; dz: number; /** where one ends */ x: number; z: number; y: number; seconds: number }

/** What can be climbed at all: not what drives or walks about, no posts, no trunks, no yard with animals. */
export const climbable = (c: Collider, col: Collision) => !c.no && (c.t === 'b' ? Math.max(c.hx, c.hz) >= 0.33 : c.r >= 0.35 && !col.loose.includes(c));

/** What the jump button does here, facing (dx, dz) with `v` m/s. Null: a plain jump. */
export function look(col: Collision, floor: (x: number, z: number) => number, probe: Probe, p: { x: number; y: number; z: number }, dx: number, dz: number, v: number, r: number): Climb | null {
  if (p.x > INDOORS - 8) return null;
  let on: Collider | null = null, s0 = 0; const far = r + 0.42 + Math.min(0.75, v * 0.16);
  for (s0 = 0.05; s0 < far && !on; s0 += 0.05) on = col.at(p.x + dx * s0, p.z + dz * s0, q => !(q.up !== undefined && q.up < p.y + 0.3));
  if (!on || !climbable(on, col)) return null; s0 -= 0.05;
  const h = probe.down(p.x + dx * 1.35, p.z + dz * 1.35, p.y + REACH + 0.15), row = (s: number, f: (a: number, b: number) => number) => { let m = NaN; for (const k of [-0.18, -0.09, 0, 0.09, 0.18]) { const y = h(p.x + dx * s - dz * k, p.z + dz * s + dx * k); if (Number.isNaN(y)) return NaN; m = Number.isNaN(m) ? y : f(m, y); } return m; };
  // the edge: the first place that is higher than a step; its height is that of the next hand's breadth
  let edge = -1; for (let s = Math.max(0.05, s0 - 0.25); s < s0 + 0.5; s += 0.04) { const y = row(s, Math.max); if (Number.isNaN(y)) return null; if (y > p.y + 0.25) { edge = s; break; } } if (edge < 0) return null;
  let top = -1e9; for (let s = edge; s < edge + 0.24; s += 0.04) { const y = row(s, Math.max); if (Number.isNaN(y)) return null; top = Math.max(top, y); } const rise = top - p.y; if (rise > REACH) return null;
  // how far it reaches: until it falls away or something rises out of it
  let deep = 0; for (let s = edge + 0.04; s < 2.85; s += 0.04) { const y = row(s, Math.max); if (Number.isNaN(y) || y > top + 0.4) { if (s - edge < 0.75) return null; break; } if (y < top - 0.45) break; deep = s - edge; }
  const base = { on, top, dx, dz, ex: p.x + dx * edge, ez: p.z + dz * edge };
  const flat = (s: number) => { for (const a of [-0.16, 0, 0.16]) for (const b of [-0.12, 0, 0.12]) { const y = h(p.x + dx * (s + b) - dz * a, p.z + dz * (s + b) + dx * a); if (!(Math.abs(y - top) < 0.32)) return false; } return true; };
  const free = (x: number, z: number) => { const q = { x, z }; col.resolve(q, r * 0.9, top); return Math.hypot(q.x - x, q.z - z) < 0.06; };
  // room for the body all the way: nothing drawn, and nothing solid that is not the thing itself or as low
  const sight = probe.ahead(p.x, p.y, p.z, dx, dz), clear = (s: number, tall: number) => { for (let y = rise + 0.16; y < rise + tall; y += 0.07) if (sight(y) < s) return false; for (let q = edge; q < s; q += 0.06) if (col.at(p.x + dx * q, p.z + dz * q, c => c !== on && !(c.up !== undefined && c.up < top + 0.2))) { const y = row(q, Math.max); if (!(y > p.y + 0.25 && y < top + 0.2)) return false; } return true; };
  if (deep >= 0.5) {
    const s = edge + Math.min(0.42, deep * 0.6); if (!flat(s) || !clear(s + 0.22, 1.7)) return null; const x = p.x + dx * s, z = p.z + dz * s; const was = on.up; on.up = top; const ok = free(x, z); on.up = was; if (!ok) return null;
    return { ...base, kind: 'up', x, z, y: h(x, z), seconds: 0.62 + rise * 0.42 };
  }
  for (let s = edge + deep + r + 0.1; s < edge + deep + r + 0.6; s += 0.1) {
    const x = p.x + dx * s, z = p.z + dz * s, y = floor(x, z), q = { x, z }; col.resolve(q, r); if (Math.hypot(q.x - x, q.z - z) > 0.03) continue;
    if (p.y - y > DROP || y > top || y < SEA_Y + 0.05 || col.stuck(q, r) || !clear(s + 0.2, 1.3)) return null;
    return { ...base, kind: rise <= LOW ? 'vault' : 'over', x, z, y, seconds: rise <= LOW ? (v > 2.5 ? 0.62 : 0.85) : 0.95 + rise * 0.38 };
  }
  return null;
}
/** Colliders that count as ground once one stands on them, with their height. */
export function rise(col: Collision, h: Heights, x: number, z: number) {
  for (const c of col.around(x, z)) { if (!climbable(c, col)) continue; let m = -1e9, n = 0, bad = 0; const co = c.t === 'b' ? Math.cos(c.rot) : 1, si = c.t === 'b' ? Math.sin(c.rot) : 0, hx = c.t === 'b' ? c.hx : c.r * 0.7, hz = c.t === 'b' ? c.hz : c.r * 0.7;
    const nx = Math.min(24, Math.ceil(hx * 2 / 0.12)), nz = Math.min(24, Math.ceil(hz * 2 / 0.12)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const a = (i / nx * 2 - 1) * hx, b = (j / nz * 2 - 1) * hz, X = c.x + a * co + b * si, Z = c.z - a * si + b * co; if (Math.abs(X - x) > HALF - 0.05 || Math.abs(Z - z) > HALF - 0.05) continue; const y = h(X, Z); n++; if (Number.isNaN(y)) bad++; else m = Math.max(m, y); }
    if (n) c.up = bad > n * 0.1 ? undefined : m; }
}

/** The square from above, drawn by the graphics chip: phones keep no copy of the shapes, and what is drawn is what one sees. */
export function eye(renderer: THREE.WebGLRenderer, scene: THREE.Scene, hide: () => (THREE.Object3D | null | undefined)[]): Probe {
  const cam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 0, 8), px = new Uint8Array(N * N * 4), rt = new THREE.WebGLRenderTarget(N, N, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float vD;\nvoid main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n p = modelViewMatrix * p; vD = -p.z / 8.0; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float vD;\nvoid main(){ float d = clamp(vD, 0.0, 0.9999) * 255.0; gl_FragColor = vec4(floor(d) / 255.0, fract(d), gl_FrontFacing ? 1.0 : 0.0, 1.0); }' }), black = new THREE.Color(), was = new THREE.Color();
  cam.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); const HIGH = REACH + 1.8, front = new THREE.OrthographicCamera(-0.22, 0.22, HIGH, 0, 0, 8);
  const shoot = (cam: THREE.OrthographicCamera) => {
    cam.updateMatrixWorld(true); const off = hide().filter((o): o is THREE.Object3D => !!o?.visible), S = renderer.shadowMap, auto = S.autoUpdate, need = S.needsUpdate, old = renderer.getRenderTarget(), bg = scene.background, om = scene.overrideMaterial, al = renderer.getClearAlpha(), ac = renderer.autoClear, tone = renderer.toneMapping; renderer.getClearColor(was);
    // nothing see-through or thrown up by the wind: glass, leaves of grass, spray and shadows on the ground are not to be stood on
    scene.traverseVisible(o => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if ((o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite || (o as THREE.Line).isLine || (o as THREE.SkinnedMesh).isSkinnedMesh || (m && !Array.isArray(m) && m.transparent)) off.push(o); });
    for (const o of off) o.visible = false; S.autoUpdate = false; S.needsUpdate = false; scene.background = null; scene.overrideMaterial = mat; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = true; renderer.setRenderTarget(rt); renderer.setClearColor(black, 0);
    try { renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); } finally { for (const o of off) o.visible = true; S.autoUpdate = auto; S.needsUpdate = need; scene.background = bg; scene.overrideMaterial = om; renderer.toneMapping = tone; renderer.autoClear = ac; renderer.setRenderTarget(old); renderer.setClearColor(was, al); }
  }, deep = (i: number) => (px[i * 4] + px[i * 4 + 1] / 255) / 255 * 8;
  return {
    down(x, z, top) {
      cam.position.set(x, top, z); shoot(cam); const g = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = !px[i * 4 + 3] ? top - 8 : px[i * 4 + 2] < 128 ? NaN : top - deep(i);
      return (X, Z) => { const i = Math.floor((X - x + HALF) / (2 * HALF) * N), j = Math.floor((z - Z + HALF) / (2 * HALF) * N); return i < 0 || j < 0 || i >= N || j >= N ? top - 8 : g[j * N + i]; };
    },
    ahead(x, y, z, dx, dz) {
      front.position.set(x, y, z); front.rotation.set(0, Math.atan2(-dx, -dz), 0); shoot(front); const g = new Float32Array(N).fill(8); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (px[(j * N + i) * 4 + 3]) g[j] = Math.min(g[j], deep(j * N + i));
      return up => { const j = Math.floor(up / HIGH * N); return j < 0 || j >= N ? 8 : Math.min(g[j], g[Math.min(N - 1, j + 1)]); };
    },
  };
}
export const EDGE = HALF - 0.75;
export { inside };
