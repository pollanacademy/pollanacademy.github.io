/** For a vehicle that is not yet on the sheet (sheet.ts): a small picture for the row at the foot of the shop, drawn once, in the light of the hall, and kept while the page is in use. */
import * as THREE from 'three';
import { BUILD } from '../vehicles/catalog.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { Model, release, shape } from '../vehicles/model.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { plainly } from '../env/air.ts';
import { HALL } from './floor.ts';

const KEY = 'bennang-pictures-2', kept = new Map<VehicleId, string>();
try { for (const [k, v] of Object.entries(JSON.parse(sessionStorage.getItem(KEY) ?? '{}'))) if (typeof v === 'string' && v.startsWith('data:image/')) kept.set(k as VehicleId, v); } catch { /* drawn again */ }
export const pictureOf = (id: VehicleId): string | null => kept.get(id) ?? null;

/** `size` 1 for the page, more for the sheet that dev/pictures.mjs makes. */
export function draw(r: THREE.WebGLRenderer, light: THREE.Texture, id: VehicleId, size = 1): string {
  const was = kept.get(id); if (was && size === 1) return was; const W = 236 * size, H = 116 * size; const b = BUILD[id]!, v = VEHICLES[id], bike = v.kind === 'bike', s = shape(b.make(0.2)), m = new Model(s, b.wheels, b.radius, false), p = v.paints[0], scene = new THREE.Scene(); m.paint(p.body, p.accent); m.lamps({ head: 0.4, brake: 0 });
  if (bike) { m.stand(1); m.tilt.rotation.z = 0.1; } m.root.position.set(HALL.x, 0, HALL.z); m.root.rotation.y = bike ? Math.PI / 2 - 0.35 : Math.PI / 2 - 0.55; scene.add(m.root); scene.environment = light; scene.environmentIntensity = 1.5; m.root.updateMatrixWorld(true);
  const cam = new THREE.PerspectiveCamera(14, W / H, 0.5, 60), at = new THREE.Box3().setFromObject(m.root, true), c = at.getCenter(new THREE.Vector3()), z = at.getSize(new THREE.Vector3()), far = Math.max(z.x / 2 / (W / H), z.y / 2) * 1.03 / Math.tan((7 * Math.PI) / 180) + z.z / 2; cam.position.set(c.x, c.y + far * 0.12, c.z + far); cam.lookAt(c); cam.updateMatrixWorld(true);
  const t = new THREE.WebGLRenderTarget(W, H, { samples: 4, colorSpace: THREE.SRGBColorSpace }), old = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(), px = new Uint8Array(W * H * 4); r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); plainly(() => r.render(scene, cam)); r.readRenderTargetPixels(t, 0, 0, W, H, px); r.setRenderTarget(old); r.setClearColor(col, al); t.dispose(); m.dispose(); release(s);
  const e = document.createElement('canvas'); e.width = W; e.height = H; const g = e.getContext('2d')!, d = g.createImageData(W, H); for (let y = 0; y < H; y++) d.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  for (let i = 0; i < d.data.length; i += 4) { const a = d.data[i + 3]; if (a && a < 255) for (let j = 0; j < 3; j++) d.data[i + j] = Math.min(255, (d.data[i + j] * 255) / a); } // the edges were mixed with nothing
  g.putImageData(d, 0, 0); const url = e.toDataURL('image/webp', size > 1 ? 1 : 0.85); if (size > 1) return url; kept.set(id, url); try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept))); } catch { /* full: only for now */ } return url;
}
