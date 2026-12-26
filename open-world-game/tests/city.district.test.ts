// The whole city as the island builds it, with stand-ins for the browser: nothing may fail at the start, on any level.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
Object.assign(globalThis, { location: { search: '?island=city' } });
const THREE = await import('three'), { Squares } = await import('../src/island/squares.ts'), { QUALITY } = await import('../src/core/quality.ts'), { lots } = await import('../src/city/district.ts');
const pen: unknown = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 1 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
Object.assign(globalThis, { document: { documentElement: {}, fonts: { load: async () => [] }, createElement: () => ({ width: 1, height: 1, getContext: () => pen }) }, getComputedStyle: () => ({ getPropertyValue: () => '' }) });

for (const q of ['low', 'medium', 'high'] as const) test(`the city stands on level ${q}`, async () => {
  const wrong: string[] = [], old = console.error; console.error = (...a: unknown[]) => { wrong.push(a.map(String).join(' ')); };
  const root = new THREE.Group(), m = () => new THREE.MeshStandardMaterial(), ctx = { scene: { onBeforeRender() {} }, renderer: { capabilities: { getMaxAnisotropy: () => 1 }, initTexture() {}, getRenderTarget: () => null, setRenderTarget() {}, compileAsync: async () => {} }, uniforms: { uTime: { value: 0 } }, quality: QUALITY[q] }, host = { root, ctx, quality: q, tier: q === 'low' ? 0 : q === 'medium' ? 1 : 2, built: m(), plant: m(), glass: m(), shared: {} };
  const s = new Squares(root, q, undefined, host as never), eye = new THREE.Vector3(1034, 1.7, -39);
  try { for (let i = 0; i < 4000; i++) { s.update(eye.x, eye.z, 50, eye, .016); await new Promise(r => setTimeout(r)); if (!s.open) break; } } finally { console.error = old; }
  assert.deepEqual(wrong, []); assert.equal(s.open, 0); const names: Record<string, number> = {}; root.traverse(o => { if ((o as InstanceType<typeof THREE.Mesh>).isMesh) names[o.name] = (names[o.name] ?? 0) + 1; }); for (const n of ['city wall', 'city ground', 'traffic lamps', q === 'low' ? 'city built' : 'city street built']) assert.ok(names[n], `${n} in ${Object.keys(names)}`);
  if (process.env.SAY) console.log(q, JSON.stringify(names)); s.clear(); let left = 0; root.traverse(o => { if ((o as InstanceType<typeof THREE.Mesh>).isMesh) left++; }); assert.equal(left, 0, 'something stays behind'); assert.ok(lots.length > 100);
});
test('the ground of the city fills its batch exactly', async () => {
  const { Kit } = await import('../src/world/kit.ts'), { ground, inCity } = await import('../src/city/ground.ts'), { CITY } = await import('../src/city/grid.ts'), { SQUARES, CORNERS, INDEX } = await import('../src/city/district.ts'); let n = 0, v = 0, i = 0;
  for (let a = Math.floor(CITY.x0 / 64); a * 64 < CITY.x1; a++) for (let b = Math.floor(CITY.z0 / 64); b * 64 < CITY.z1; b++) { const q = [a * 64, b * 64, a * 64 + 64, b * 64 + 64] as const; if (!inCity(...q)) continue; const k = new Kit(() => 0, 1, 1), g = ground(k, ...q); while (!g.next().done); if (k.n) { n++; v += k.n; i += k.ni; } }
  assert.deepEqual([n, v, i], [SQUARES, CORNERS, INDEX]);
});
