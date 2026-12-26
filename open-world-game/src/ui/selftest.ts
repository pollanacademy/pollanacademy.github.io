import * as THREE from 'three';
import type { Ctx, EnvironmentModule, Quality } from '../core/types.ts';

/** `?speed=test` in the address: the page times itself with one thing after another left out, and shows a table for a screenshot. Nothing leaves the page and nothing is written down, the save least of all. */
const ask = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
export const TEST = ask?.get('speed') === 'test';
if (TEST) Storage.prototype.setItem = Storage.prototype.removeItem = () => {};

/** What the test needs from the game. */
export interface Bench { ctx: Ctx; env: EnvironmentModule; /** Stand there and look that way; everything takes its place. */ stand(x: number, z: number, yaw: number): void }
/** The inside of the environment: only the test reaches in here. */
interface Inside { post: { scene?: THREE.WebGLRenderTarget; setup(q: Quality, w: number, h: number): void }; sun: { near: THREE.DirectionalLight; far: THREE.DirectionalLight; update(dt: number, c: THREE.Camera): void } }
interface Row { vi: string; en: string; /** Change something; what comes back undoes it. Null: there is no such thing here. */ set(): (() => void) | null; draw?(): void }

const VIEWS: [string, number, number, number][] = [['Quảng trường', 0, -78, 0], ['Chợ', 22, -91, -1.57]];
const pause = () => new Promise<void>(k => setTimeout(k)), mid = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];

export async function selfTest({ ctx, env, stand }: Bench) {
  const { renderer: r, scene, camera } = ctx, gl = r.getContext(), q = ctx.quality, { post, sun } = env as unknown as Inside, none = () => {}, dot = new Uint8Array(4), t0 = performance.now(), most = (Number(ask!.get('t')) || 48) * 1000;
  const box = document.createElement('div'); box.id = 'selftest'; box.className = 'busy'; document.body.append(box); document.getElementById('ui')!.hidden = document.getElementById('touch')!.hidden = true;
  const key = new Map<THREE.Material, string>(); let look = '';
  const mats = (o: THREE.Object3D) => { const m = (o as THREE.Mesh).material; return m ? [m].flat() : []; };
  // every material can show one plain colour: the compiler then throws away all that only led to the colour, and keeps the shape
  scene.traverse(o => { for (const m of mats(o)) { if (key.has(m)) continue; const k = m.customProgramCacheKey(), make = m.onBeforeCompile; key.set(m, k);
    m.onBeforeCompile = (s, x) => { make.call(m, s, x); if (look) { const f = s.fragmentShader, i = f.lastIndexOf('}'); s.fragmentShader = `${f.slice(0, i)} gl_FragColor = vec4(.35, .38, .30, 1.); }`; } }; m.customProgramCacheKey = () => k + look; } });
  const all = () => { const l: THREE.Object3D[] = []; scene.traverse(o => l.push(o)); return l; };
  const hide = (is: (o: THREE.Object3D) => boolean) => { // by layer: what is visible changes with every pass
    const l = all().filter(is).map(o => ({ o, mask: o.layers.mask })); if (!l.length) return null;
    for (const { o } of l) { o.layers.mask = 0; o.layers.enable = none; } return () => { for (const { o, mask } of l) { delete (o.layers as Partial<THREE.Layers>).enable; o.layers.mask = mask; } };
  };
  const made = (o: THREE.Object3D, re: RegExp) => mats(o).some(m => re.test(key.get(m) ?? '')), under = (o: THREE.Object3D | null, name: string) => { for (; o; o = o.parent) if (o.name === name) return true; return false; };
  const size = () => { const v = r.getDrawingBufferSize(new THREE.Vector2()); return [v.x, v.y] as const; };
  const other = (p: Partial<Quality>, then?: (t: THREE.WebGLRenderTarget) => void) => { if (!post.scene) return null; post.setup({ ...q, ...p }, ...size()); if (post.scene) then?.(post.scene); return () => post.setup({ ...q }, ...size()); };
  const dots = (k: number) => { env.setQuality!({ ...q, pixelRatio: r.getPixelRatio() * k }); return () => env.setQuality!(q); };
  const still = () => { const a = sun.near.shadow.autoUpdate, f = sun.update; sun.update = none; sun.near.shadow.autoUpdate = sun.near.shadow.needsUpdate = sun.far.shadow.needsUpdate = false; return () => { sun.update = f; sun.near.shadow.autoUpdate = a; }; };
  const bare = () => { const m = camera.layers.mask, back = still(); camera.layers.mask = 0; return () => { camera.layers.mask = m; back(); }; };
  const rows: Row[] = [
    { vi: 'Đủ hết', en: 'everything', set: () => none },
    { vi: 'Bỏ quầng sáng', en: 'no glow', set: () => (q.bloom ? other({ bloom: false }) : null) },
    { vi: 'Bỏ SMAA', en: 'no SMAA', set: () => (q.antialias === 'smaa' && !q.beat ? other({ antialias: 'msaa' }) : null) },
    { vi: 'Bỏ MSAA', en: 'no MSAA', set: () => (q.antialias !== 'none' ? other({}, t => { t.samples = 0; }) : null) },
    { vi: 'Màu 32 bit', en: '32 bit colour', set: () => other({}, t => { t.texture.format = THREE.RGBFormat; t.texture.type = THREE.UnsignedInt101111Type; }) },
    { vi: 'Bỏ nhận bóng', en: 'shadows not read', set: () => { const l = all().filter(o => o.receiveShadow); for (const o of l) o.receiveShadow = false; return () => { for (const o of l) o.receiveShadow = true; }; } },
    { vi: 'Bỏ vẽ bóng', en: 'shadows not drawn', set: still },
    { vi: 'Bỏ cỏ', en: 'no grass', set: () => hide(o => made(o, /^(grass|town-lawn)/)) },
    { vi: 'Bỏ lá cây', en: 'no leaves', set: () => hide(o => made(o, /^(leaf|world-plant)/)) },
    { vi: 'Bỏ người, xe', en: 'no people, cars', set: () => hide(o => made(o, /^(person|vehicle|parked|fur)/) || under(o, 'life')) },
    { vi: 'Bỏ nước', en: 'no water', set: () => hide(o => made(o, /^(town-sea|town-fountain|world-water)/)) },
    { vi: 'Bỏ trời mây', en: 'no sky', set: () => hide(o => o.name === 'sky') },
    { vi: 'Bỏ vết cũ', en: 'no weathering', set: () => { const l = new Set<{ value: number }>(); for (const m of key.keys()) { const u = (r.properties.get(m) as { uniforms?: Record<string, { value: number }> }).uniforms?.uWear; if (u && key.get(m) !== 'tool' && u.value) l.add(u); } for (const u of l) u.value = 0; return l.size ? () => { for (const u of l) u.value = 1; } : null; } },
    { vi: 'Bỏ ánh trời', en: 'no sky light', set: () => { const e = scene.environment; scene.environment = null; return () => { scene.environment = e; }; } },
    { vi: 'Nửa số điểm', en: 'half the pixels', set: () => dots(Math.SQRT1_2) },
    { vi: 'Hình tí hon', en: '1% of the pixels', set: () => dots(0.1) },
    { vi: 'Màu trơn', en: 'plain colour', set: () => { const turn = (s: string) => { look = s; for (const m of key.keys()) m.needsUpdate = true; }; turn('-plain'); return () => turn(''); } },
    { vi: 'Chỉ hậu kỳ', en: 'screen passes only', set: () => (post.scene ? bare() : null) },
    { vi: 'Chỉ xoá màn', en: 'only clear', set: () => none, draw: () => { r.setRenderTarget(null); r.clear(); } },
  ];
  const got: (number | null)[][] = rows.map(() => []), ends: number[][] = []; let script = 0, step = 0; const steps = VIEWS.length * (rows.length + 1);
  const batch = (draw: () => void, n: number) => { const a = performance.now(); for (let i = 0; i < n; i++) draw(); script = (performance.now() - a) / n; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return (performance.now() - a) / n; }; // reading one dot waits until all of it is really drawn
  const measure = async (draw: () => void) => {
    batch(draw, 1); await pause(); const once = batch(draw, 3), n = 3 * Math.max(1, Math.min(20, Math.round(50 / once))), l: number[] = []; await pause(); // new programs are built in the first one. In threes, because the sharp shadow map takes turns
    for (let i = 0; i < (once > 250 ? 1 : 5); i++) { l.push(batch(draw, n)); await pause(); } return mid(l);
  };
  const full = () => env.render(0);
  for (const [v, [, x, z, yaw]] of VIEWS.entries()) {
    stand(x, z, yaw); for (let i = 0; i < 6; i++) full(); batch(full, 6); let own = 0;
    for (const [i, row] of [...rows, rows[0]].entries()) {
      box.textContent = `Đang đo, xin chờ… ${++step}/${steps}\nMeasuring, please wait`; await new Promise<void>(k => { requestAnimationFrame(() => setTimeout(k)); setTimeout(k, 300); });
      if (performance.now() - t0 > most && i) { if (i < rows.length) got[i][v] = null; continue; }
      const back = row.set(); if (!back) { got[i][v] = null; continue; }
      const ms = await measure(row.draw ?? full); back(); if (!i) own = script;
      if (i < rows.length) got[i][v] = ms; else { ends[v] = [got[0][v]!, ms]; got[0][v] = (got[0][v]! + ms) / 2; }
    }
    script = own; ends[v] ??= [got[0][v]!, got[0][v]!]; ends[v].push(own);
  }
  stand(VIEWS[0][1], VIEWS[0][2], VIEWS[0][3]); full();
  const x = gl.getExtension('WEBGL_debug_renderer_info'), [w, h] = size(), f = (n: number | null | undefined) => (n == null ? '–' : n.toFixed(1)), less = (n: number | null | undefined, a: number) => (n == null ? '' : a - n > 0.05 ? `−${(a - n).toFixed(1)}` : n - a > 0.05 ? `+${(n - a).toFixed(1)}` : '0');
  const cell = (tag: string, s: string, c = '') => { const e = document.createElement(tag); e.textContent = s; if (c) e.className = c; return e; }, tr = (...l: HTMLElement[]) => { const e = document.createElement('tr'); e.append(...l); return e; };
  const table = document.createElement('table'); table.append(tr(cell('th', 'ms / hình · ms per frame'), ...VIEWS.map(([n], i) => { const e = cell('th', `${n} · ${['plaza', 'market'][i]}`) as HTMLTableCellElement; e.colSpan = 2; return e; })));
  rows.forEach((row, i) => { if (got[i].every(n => n == null)) return; const n = cell('td', row.vi); n.append(cell('i', row.en)); table.append(tr(n, ...VIEWS.flatMap((_, v) => [cell('td', f(got[i][v]), 'n'), cell('td', i ? less(got[i][v], got[0][v]!) : '', 'd')]))); });
  const go = document.createElement('a'); go.href = location.pathname; go.textContent = 'Vào chơi · Play';
  box.className = 'done'; box.replaceChildren(cell('h1', 'XONG, CHỤP MÀN HÌNH NHÉ!'), cell('h2', 'Done, take a screenshot'), table,
    cell('p', `${String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 40)} · ${q.id} · ${w} x ${h} · ${r.getPixelRatio().toFixed(2)} / ${devicePixelRatio}\n${ends.map(e => `${f(e[0])} > ${f(e[1])}, script ${f(e[2])}`).join(' | ')} · ${((performance.now() - t0) / 1000).toFixed(0)} s`), go);
}
