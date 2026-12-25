// What a frame costs in different spots, on a pretended phone. Rendering here is in software, so it counts calls and triangles and times the script; it never says frames a second.
//   node tests/cost.mjs <base url> [quality|auto] [out.json]
// Env: GPU="Apple GPU" name the page is told (for 'auto'), W, H, SCALE window, PLACES=plaza,market, BY=1 lists what is drawn, PROFILE=file.cpuprofile, THROTTLE=4, WALK=0 leaves the walk out, LONG=1 every place in eight directions.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium, devices } = createRequire('/')('playwright'), [base, q = 'medium', out] = process.argv.slice(2), E = process.env;
const PLACES = { garden: [2, 5, 0], yard: [0, 13.5, 0], gate: [0, -61, 0], plaza: [0, -78, 0], lanternStreet: [-22, -92, 1.57], market: [22, -91, -1.57], seafront: [0, -139, 0.6], beach: [-8, -152, 0], pier: [34, -200, 3.14] };
const names = E.PLACES ? E.PLACES.split(',') : ['gate', 'plaza', 'lanternStreet', 'market', 'seafront', 'beach', 'pier'], t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), { defaultBrowserType: _, ...phone } = devices['iPhone 15 Pro Max'];
const c = await b.newContext({ ...phone, viewport: { width: +(E.W ?? 440), height: +(E.H ?? 956) }, deviceScaleFactor: +(E.SCALE ?? 3) }), p = await c.newPage(); p.setDefaultTimeout(95000);
p.on('pageerror', e => { say('pageerror', e.stack?.slice(0, 400)); process.exitCode = 1; });
await p.addInitScript(([q, gpu]) => {
  localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q })); localStorage.setItem('pollan-world-phone', '1');
  // nothing is painted, everything is counted
  const P = WebGL2RenderingContext.prototype, N = window.__n = { calls: 0, tris: 0, gl: 0, draws: 0, programs: 0, upload: 0, textures: 0, targets: 0, buffers: 0 }, own = {}; window.__own = own;
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) P[k] = function (m, a, b, c, d) { const n = k.startsWith('drawE') ? a : b, i = k.endsWith('Instanced') ? (k.startsWith('drawE') ? d : c) : 1; N.calls++; if (m === 4) N.tris += (n / 3) * i; };
  { const o = P.getExtension; P.getExtension = function (x) { const e = o.call(this, x); if (x === 'WEBGL_multi_draw' && e) e.multiDrawElementsWEBGL = (m, c, at, t, f, o, n) => { N.calls++; N.gl++; for (let i = 0; i < n; i++) N.tris += c[at + i] / 3; }; return e; }; }
  const size = (g, f, w, h) => { const one = { 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x822F: 4, 0x822B: 2, 0x822D: 2, 0x8229: 1, 0x81A6: 4, 0x81A5: 2, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x8C3A: 4, 0x8814: 16, 0x822E: 4 }[f] ?? 4; return w * h * one; };
  const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { f.call(this, ...a); return o.apply(this, a); }; };
  wrap('linkProgram', () => { N.programs++; }); wrap('texStorage2D', function (t, l, f, w, h) { N.textures += size(this, f, w, h) * (l > 1 ? 4 / 3 : 1) * (t === 0x8513 ? 6 : 1); }); wrap('texStorage3D', function (t, l, f, w, h, d) { N.textures += size(this, f, w, h) * d * (l > 1 ? 4 / 3 : 1); });
  wrap('renderbufferStorageMultisample', function (t, s, f, w, h) { N.targets += size(this, f, w, h) * s; }); wrap('renderbufferStorage', function (t, f, w, h) { N.targets += size(this, f, w, h); });
  wrap('bufferData', (t, d) => { const n = typeof d === 'number' ? d : d?.byteLength ?? 0; N.buffers += n; N.upload += n; }); wrap('bufferSubData', (t, o, d, s, l) => { N.upload += l ? l * d.BYTES_PER_ELEMENT : d.byteLength; }); wrap('texSubImage2D', (...a) => { const d = a.at(-1); N.upload += d?.byteLength ?? 0; });
  for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value === 'function' && k !== 'constructor') { const o = own[k] = d.value; P[k] = function () { N.gl++; return o.apply(this, arguments); }; } }
  window.__quiet = () => { for (const k in own) P[k] = own[k]; };
  if (gpu) { const o = P.getParameter; P.getParameter = function (x) { return x === 0x9246 ? gpu : o.call(this, x); }; own.getParameter = P.getParameter; }
}, [q, E.GPU ?? 'Apple GPU']);
await p.goto(base + (base.includes('?') ? '&' : '?') + 'debug', { waitUntil: 'commit' });
await p.waitForFunction(() => window.__game?.ui?.screen === 'title', null, { polling: 200 });
const start = await p.evaluate(() => {
  const g = __game, r = g.ctx.renderer; r.setAnimationLoop(null); g.ui.show('play'); let now = performance.now(); g.last = now;
  window.tick = () => { now += 1000 / 60; const a = performance.now(); g.frame(now); return performance.now() - a; };
  window.settle = async (n) => { for (let i = 0; i < n; i++) { tick(); if (i % 20 === 19) await new Promise(r => setTimeout(r)); } };
  window.stand = (x, z, y) => { g.player.place(x, z, y); g.player.pitch = -0.08; g.view?.cut?.(); };
  // flat values must be the same at all corners of a triangle, or changing the provoking corner would show
  let mixed = 0, flat = 0; g.ctx.scene.traverse(o => { const a = o.geometry?.attributes?.aSurf, I = o.geometry?.index; if (!a || !I) return; for (let i = 0; i < I.count; i += 3) { flat++; if (a.getX(I.getX(i)) !== a.getX(I.getX(i + 1)) || a.getX(I.getX(i)) !== a.getX(I.getX(i + 2))) mixed++; } });
  const v = r.getDrawingBufferSize(g.ctx.camera.position.clone().set(0, 0, 0)), mb = x => Math.round(x / 1e6); return { quality: g.ctx.quality.id, id: g.ctx.quality, picture: [v.x, v.y], programs: __n.programs, texturesMB: mb(__n.textures), targetsMB: mb(__n.targets), buffersMB: mb(__n.buffers), flat, mixed, objects: (() => { let n = 0; g.ctx.scene.traverse(() => n++); return n; })() };
});
say(JSON.stringify(start)); await p.evaluate(() => settle(150)); say('settled');
const rows = await p.evaluate(async ([list, by, long]) => {
  const g = __game, r = g.ctx.renderer, sun = g.parts.env.sun, info = r.info.render, N = __n, own = r.renderBufferDirect, out = []; let now;
  const label = o => { let q = o; while (q && !q.name) q = q.parent; const n = (q?.name || o.type).replace(/^house-\d+/, 'house-near').replace(/-(\d+)$/, ''); return n; };
  r.renderBufferDirect = function (cam, scene, geo, mat, o, grp) {
    const c = N.calls, t = N.tris; own.call(r, cam, scene, geo, mat, o, grp); if (!now) return; const k = scene === null ? (cam === sun.far.shadow.camera ? 'far' : 'near') : o.type === 'Mesh' && geo.attributes.position?.count === 3 && !o.parent ? 'post' : 'main';
    const w = now[k]; w[0] += N.calls - c; w[1] += N.tris - t; if (by) { const e = (now.by[k + ' ' + label(o)] ??= [0, 0]); e[0] += N.calls - c; e[1] += N.tris - t; }
  };
  for (const [name, x, z, yaw] of list) {
    const turns = long ? [0, 1, 2, 3, 4, 5, 6, 7] : [0], views = [];
    for (const k of turns) {
      stand(x, z, yaw + k * Math.PI / 4); await settle(k ? 4 : 30); const F = 8, sum = { main: [0, 0], near: [0, 0], far: [0, 0], post: [0, 0], by: {} }; const gl = N.gl, up = N.upload, all = [N.calls, N.tris]; now = sum; for (let i = 0; i < F; i++) tick(); now = undefined;
      const f = a => [Math.round(a[0] / F), Math.round(a[1] / F / 1000)], v = { main: f(sum.main), near: f(sum.near), far: f(sum.far), post: f(sum.post), all: f([N.calls - all[0], N.tris - all[1]]), gl: Math.round((N.gl - gl) / F), uploadKB: Math.round((N.upload - up) / F / 1000) };
      const at = sun.farAge; if (sun.far.castShadow) { sun.farAge = 99; const s = { main: [0, 0], near: [0, 0], far: [0, 0], post: [0, 0], by: {} }; now = s; tick(); now = undefined; v.farOnce = [s.far[0], Math.round(s.far[1] / 1000)]; }
      if (by) v.by = Object.entries(sum.by).sort((a, b) => b[1][1] - a[1][1]).slice(0, +by > 1 ? +by : 30).map(([k, e]) => `${k} ${(e[0] / F).toFixed(1)}c ${Math.round(e[1] / F / 1000)}k`); views.push(v);
    }
    views.sort((a, b) => b.all[1] - a.all[1]); out.push({ name, ...views[0], ...(long ? { mean: [0, 1].map(i => Math.round(views.reduce((s, v) => s + v.all[i], 0) / views.length)), most: Math.max(...views.map(v => v.all[0])) } : {}) });
  }
  delete r.renderBufferDirect; r.renderBufferDirect = own; return out;
}, [names.map(n => [n, ...PLACES[n]]), E.BY ? +E.BY || 1 : 0, !!E.LONG]);
for (const r of rows) { say(q, r.name.padEnd(14), 'all', r.all[0] + ' calls', r.all[1] + 'k', '| picture', r.main.join('/') + 'k', 'near shadow', r.near.join('/') + 'k', 'far shadow', r.far.join('/') + 'k', r.farOnce ? `(once ${r.farOnce.join('/')}k)` : '', 'post', r.post[0], '| gl', r.gl, 'upload', r.uploadKB + 'kB', r.mean ? '| mean of 8 ' + r.mean.join('/') + 'k, most calls ' + r.most : ''); for (const l of r.by ?? []) console.log('     ', l); }
// script time: the frame function by itself, with the real drawing left out
await p.evaluate(() => __quiet()); const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(E.THROTTLE ?? 4) }); if (E.PROFILE) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
const ms = await p.evaluate(async list => { const o = {}; for (const [n, x, z, y] of list) { stand(x, z, y); await settle(12); const a = []; for (let i = 0; i < 40; i++) { a.push(tick()); if (i % 10 === 9) await new Promise(r => setTimeout(r)); } a.sort((x, y) => x - y); o[n] = [a[20], a[36]].map(v => +v.toFixed(1)); } return o; }, names.map(n => [n, ...PLACES[n]]));
say(`script ms a frame at ${E.THROTTLE ?? 4}x slower, median and worst tenth:`, JSON.stringify(ms));
let walk = null;
if (E.WALK !== '0') {
  walk = await p.evaluate(async () => {
    const W = [[0, -64], [0, -80], [-14, -92], [-45, -92], [-14, -92], [14, -92], [50, -92], [14, -92], [0, -108], [0, -131], [14, -139], [34, -146], [34, -190]], N = __n, a = [], t = []; let [x, z] = W[0], n = 0; const P0 = N.programs, U0 = N.upload; stand(x, z, 0); await settle(4);
    for (const [X, Z] of W.slice(1)) { const d = Math.hypot(X - x, Z - z), s = Math.ceil(d / 0.4), y = Math.atan2(x - X, z - Z); for (let i = 1; i <= s; i++) { const g = __game; g.player.place(x + (X - x) * i / s, z + (Z - z) * i / s, y); g.player.pitch = -0.08; const m = tick(); a.push(m); if (m > 60) t.push([Math.round(m), Math.round(g.player.pos.x), Math.round(g.player.pos.z)]); if (++n % 10 === 0) await new Promise(r => setTimeout(r)); } x = X; z = Z; }
    a.sort((p, q) => p - q); return { frames: n, median: +a[n >> 1].toFixed(1), worst1: +a[Math.floor(n * 0.99)].toFixed(1), worst: +a[n - 1].toFixed(1), long: t.slice(0, 12) };
  }); say('walk through town:', JSON.stringify(walk));
}
if (E.PROFILE) { const { profile } = await cdp.send('Profiler.stop'); writeFileSync(E.PROFILE, JSON.stringify(profile)); }
if (out) writeFileSync(out, JSON.stringify({ start, rows, ms, walk }, null, 1)); await b.close();
