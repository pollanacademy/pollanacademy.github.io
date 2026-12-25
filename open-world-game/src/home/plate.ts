/** The enamel plates by the street doors of homes: "for sale" until somebody buys the place, then its number. */
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { BUILDINGS, KERB, bays } from '../core/town.ts';
import { Signs } from '../town/signs.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';
import { HOMES, lives, type HomeState } from './home.ts';

const W = 0.4, H = 0.3, NEAR = 60;
export class Plates {
  private group = new THREE.Group(); private signs?: THREE.Mesh; private key = ''; private cam: THREE.Camera; private at: THREE.Vector3[] = [];
  constructor(ctx: Ctx, built: THREE.Material) {
    this.cam = ctx.camera; this.group.name = 'plates'; this.group.visible = false; ctx.scene.add(this.group); const k = new Kit(() => 0, 1, 51), sg = new Signs(1024);
    for (const h of HOMES) {
      // on the pillar nearest to the door, at the height of the eyes, toward the street
      const b = BUILDINGS.find(q => q.id === h.building)!, P = bays(b).slice(1, -1), door = (h.off ?? 0) * (b.face === 's' ? 1 : -1), x = b.style !== 'arcade' ? 1.1 : h.off === undefined ? P[P.length - 1] : [...P].sort((p, q) => Math.abs(Math.abs(p - door) - 0.9) - Math.abs(Math.abs(q - door) - 0.9))[0]; k.push(b.x, KERB + 1.66, b.z, b.face === 's' ? 0 : Math.PI); k.push(x, 0, 0);
      k.mat(L.plain, 0xf2ecdc, { weather: 0, rough: 0.4, vary: 0 }).box(W + 0.03, H + 0.03, 0.022, 0, 0, 0.013, { b: 0.008 }); k.mat(L.plain, 0xb9b2a2, { weather: 0, metal: 0.6, rough: 0.5 }); for (const s of [-1, 1]) for (const t of [-1, 1]) k.rock(0.008, 0.008, 0.005, s * (W / 2 - 0.018), t * (H / 2 - 0.018), 0.027, { det: 1, rough: 0, sq: 0 });
      sg.face(k, W, H, 0, 0, 0.0255, 'BÁN NHÀ', 'For sale', { bg: '#c8402c', ink: '#fff6df', line: '#fff6df' }); sg.face(k, W, H, 0, 0, 0.0255, h.plate[0], h.plate[1], { bg: '#1f4f8f', ink: '#ffffff', line: '#ffffff' });
      this.at.push(new THREE.Vector3(b.x + (h.off ?? 0), KERB, b.z)); k.pop(); k.pop();
    }
    const back = new THREE.Mesh(k.build(), built); back.name = 'plates-back'; back.receiveShadow = true; back.matrixAutoUpdate = false; this.group.add(back);
    void sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())).then(m => { m.name = 'plates-face'; this.signs = m; this.key = ''; this.group.add(m); });
  }
  update(s: HomeState, outdoors: boolean) {
    this.group.visible = outdoors && !!this.signs && this.at.some(p => p.distanceTo(this.cam.position) < NEAR); const key = HOMES.map(h => +lives(s, h.id)).join(''); if (!this.signs || key === this.key) return;
    this.key = key; this.signs.geometry.setIndex([...key].flatMap((v, i) => { const a = (i * 2 + +v) * 4; return [a, a + 1, a + 2, a, a + 2, a + 3]; }));
  }
}
