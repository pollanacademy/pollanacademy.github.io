/** A person on screen: one skinned body, one skinned head of hair (one mesh for both far away), a helmet when riding. */
import * as THREE from 'three';
import { bottom, legs, surface, top } from './clothes.ts';
import { snorkel } from '../water/mask.ts';
import { backpack, glasses, hat, mask, phone, scarf } from './extras.ts';
import { hair, helmet, tucked } from './hair.ts';
import { hands } from './hands.ts';
import { head, type Neck } from './head.ts';
import { Mover } from './motion.ts';
import { CHIN, COUNT, EYE, J, shapeFor } from './rig.ts';
import { Kit, type Hat, type Held } from './real/kit.ts';
import { dress, newDye, paint, type Dye } from './real/paint.ts';
import { shoes } from './shoes.ts';
import { BOTTOMS, Pack, personMaterial, TOPS, Z, type Tones } from './skin.ts';
import type { Seat } from '../vehicles/types.ts';
import type { Cut, Emote, Look, Motion } from './types.ts';
import { artOf, NUMBER, sheet } from './street.ts';
import { hoodDown, joinWaist, plait } from './real/wear.ts';

import { DEFAULT_LOOK, PRINTS, stature } from './look.ts';
export { DEFAULT_LOOK, parseLook, randomLook } from './look.ts';

/** The town's benches, seen from the one who sits, for `seat.kind: 'bench'`: the root stands on the ground under the middle of the seat, and one comes from 0.8 m in front of it. */
export const BENCH: Seat = { hip: [0, 0.575, 0.075], hands: [[0.112, 0.668, -0.235], [-0.112, 0.668, -0.235]], feet: [[0.096, 0, -0.375], [-0.096, 0, -0.375]], lean: -0.17, door: [0, 0, -0.8] };

/** Joint matrices are worked out in motion.ts, so the scene graph never sees seventy bones. */
class Frame extends THREE.Skeleton {
  constructor() { super(Array.from({ length: COUNT }, () => new THREE.Bone()), Array.from({ length: COUNT }, () => new THREE.Matrix4())); this.computeBoneTexture(); }
  update() { this.boneTexture!.needsUpdate = true; }
}
interface Suit { body: THREE.BufferGeometry; hair: THREE.BufferGeometry | null; users: number }
/** People of the same shape share meshes; the last one to leave frees them. Pieces already sculpted are kept, so a new mix of clothes is quick. */
const made = new Map<string, Pack>(), suits = new Map<string, Suit>(), hats = new Map<string, THREE.BufferGeometry>();
const hooded = (l: Look) => l.top === 'hoodie' || l.top === 'sunjacket';
const keyOf = (l: Look, d: number, flat: boolean) => [flat, l.build, l.age === 'child', l.hair, l.top, l.bottom, l.shoes, l.hat ?? 'none', l.glasses ?? 'none', l.bag ?? 'none', l.neck ?? 'none', l.mask ?? 'none', d].join(), LOOSE = { bob: 1, long: 1, ponytail: 1, braid: 1 } as Partial<Record<Look['hair'], 1>>, NECK: Record<Cut, Neck> = { tee: 0, hoodie: 0, shirt: 1, linen: 1, polo: 1, jersey: 1, aodai: 2, baba: 1, dobo: 1, office: 1, star: 1, nguthan: 2, sunjacket: 0 };
/** `flat`: hair pressed down for a helmet, where hair and body are one mesh. */
function borrow(l: Look, d: number, flat: boolean): Suit {
  const key = keyOf(l, d, flat); let s = suits.get(key);
  if (!s) {
    const sh = shapeFor(l), of = (name: string, by: string, f: () => Pack) => { const k = [name, by, sh.id, d].join(); let p = made.get(k); if (!p) made.set(k, p = f()); return p; }, on = <T extends string>(x: T | undefined) => (x === 'none' ? undefined : x) as Exclude<T, 'none'> | undefined, H = on(l.hat), G = on(l.glasses), N = on(l.neck), rain = l.shoes === 'rainboots';
    const parts = [head(sh, d, NECK[l.top as Cut]), of('hands', '', () => hands(sh, d)), of('top', l.top + (l.bottom === 'skirt'), () => top(sh, l, d)), of('bottom', l.bottom + l.top + rain, () => bottom(sh, l, d)), of('legs', l.bottom + l.shoes, () => legs(sh, l, d)), of('shoes', l.shoes, () => shoes(sh, l, d))], hairs = [of('hair', l.hair + (flat ? 'cap' : H ?? '') + hooded(l), () => hair(sh, flat ? { ...l, hat: 'cap' } : l, d))], one = d < 0.35;
    if (G) parts.push(of('glasses', G, () => glasses(G, d, sh))); if (on(l.bag)) parts.push(of('bag', l.top, () => backpack(sh, surface.get(sh.id + l.top)!, d))); if (N) parts.push(of('neck', N + l.top, () => scarf(sh, surface.get(sh.id + l.top)!, N, d))); if (on(l.mask)) parts.push(of('mask', '', () => mask(sh, d))); if (H) hairs.push(of('hat', H, () => hat(H, d)));
    s = { body: Pack.join(one ? [...parts, ...hairs] : parts), hair: one ? null : Pack.join(hairs), users: 0 }; suits.set(key, s);
  }
  s.users++; return s;
}
function giveBack(key: string) { const s = suits.get(key); if (s && --s.users <= 0) { s.body.dispose(); s.hair?.dispose(); suits.delete(key); } }

/** Ways to stand about, see `Mover.manner`. */ const REST = { a: [0, 2, 0, 1, 3, 0, 1], b: [4, 0, 2, 4, 3, 0], old: [1, 1, 0, 4, 1], child: [0, 0, 4, 0, 1] };
const YEARS = { child: 0, teen: 0, adult: 0, mid: 0.45, old: 1 }, IRIS = [0x5a3520, 0x4a2a18, 0x3b2114, 0x6a4326];
/** What a face number does, see `Tones.face`; 0 is the plain one. Spread evenly, so that few are ordinary all over. */
function features(n: number, f: THREE.Vector4[]) { let s = n * 2654435761 % 2147483647 || 1; const r = () => { s = s * 48271 % 2147483647; const u = s / 1073741823.5 - 1; return n ? Math.sign(u) * Math.abs(u) ** 0.8 : 0; }; for (const v of f) v.set(r(), r(), r(), r()); }
/** What the shader makes of the plain shirt, see `cut` in real/paint.ts. */
const MAKE: Partial<Record<Look['top'], number>> = { aodai: 1, nguthan: 1, hoodie: 2, sunjacket: 3, jersey: 4 };
const LONG_SLEEVE: Partial<Record<Look['top'], number>> = { hoodie: 0.515, linen: 0.40, shirt: 0.515, sunjacket: 0.53, aodai: 0.52, nguthan: 0.52, baba: 0.50 };
let born = 0;
export class Human {
  /** Once loaded, everybody new is made of the library figures instead. */ static kit: Kit | null = null; private extra: THREE.SkinnedMesh | null = null; private capped = false; private brow = 0; /** how far relaxed lids hang */ private rested = 0; private real: { dye: Dye; body: THREE.Material; head: THREE.Material; names: string } | null = null;
  private static living = new Set<Human>();
  /** Loads the player's parts, before anybody is made. `small`: for phones. */
  static async open(small: boolean) { Human.kit = await Kit.load(small); }
  /** Then the clothes and faces of the town, and everybody changes, one at a time. */
  static async town() { const k = Human.kit; if (!k || k.complete) return; await k.town(); for (const h of [...Human.living]) if (h.kit === k && Human.living.has(h)) { h.setLook(h.look); await new Promise(r => setTimeout(r, 30)); } }
  /** Everything hangs in here: smaller for children. */ private fig = new THREE.Group(); private readonly step: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null };
  /** At the feet, facing -Z. When seated: at the origin of the vehicle, turned with it. */
  readonly root = new THREE.Group();
  /** Hang the box here (its middle) and the fishing rod here (held at the origin, pointing along -Z). */
  readonly parcelAt = new THREE.Object3D(); readonly rodAt = new THREE.Object3D(); /** Middle of a carrying pole on the right shoulder, for `hold: 'pole'`: draw the pole along z, not thicker than 4 cm, and its loads on it. */ readonly poleAt = new THREE.Object3D();
  /** Turn of the head in radians, positive to the left, about -1.1 to 1.1. Eased. */
  gaze = 0;
  /** How loud they speak right now, 0 to 1: opens the mouth, moves head and hand. */
  talk = 0; private open = 0;
  look: Look; readonly detail: number; private readonly kit: Kit | null;
  private frame = new Frame(); private mat: THREE.MeshStandardMaterial & { tones: Tones }; private body: THREE.SkinnedMesh; private hair: THREE.SkinnedMesh; private hat: THREE.SkinnedMesh | null = null; private mover: Mover; private gadget: THREE.SkinnedMesh | null = null; private key = ''; private off = 0; private art = 0; private under = '';
  constructor(look: Look, detail: number, kit = Human.kit) {
    this.kit = kit; this.detail = detail; this.look = look; this.mat = personMaterial(detail > 0.7); this.mover = new Mover(shapeFor(look), this.frame.boneMatrices!, born++);
    this.body = this.skinned(); this.hair = this.skinned(); this.root.add(this.fig); this.fig.add(this.parcelAt, this.rodAt, this.poleAt); this.root.name = 'person'; this.setLook(look); Human.living.add(this);
  }
  private skinned(g = new THREE.BufferGeometry()) { const m = new THREE.SkinnedMesh(g, this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(this.frame, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.9); this.fig.add(m); return m; }
  private wear(kit: Kit, l: Look) {
    const o = kit.outfit(l), lod = this.detail > 0.7 ? 0 : this.detail >= 0.35 ? 1 : 2, names = o.body + o.head, S = kit.shape(o); if (this.key) { giveBack(this.key); this.key = ''; }
    if (this.real?.names !== names) {
      this.real?.body.dispose(); this.real?.head.dispose(); const dye = this.real?.dye ?? newDye(), f = lod < 2, eye = { value: new THREE.Vector2(S.rest[J.eyeR * 3 + 1], -S.rest[J.eyeR * 3 + 2]) }; this.real = { dye, names, body: paint(dye, kit.pic(o.body), f ? kit.fold(o.body) : null, false, eye), head: paint(dye, kit.pic(o.head), f ? kit.fold(o.head) : null, true, eye) }; this.body.material = this.real.body; this.hair.material = this.real.head; const g = this.body.geometry = kit.geo(o, 'body', lod); this.hair.geometry = kit.geo(o, 'head', lod); this.mover.fit(S); this.brow = eye.value.x; this.rested = o.fig === 'f' ? 0.06 : o.fig === 'm' ? 0.17 : 0.04;
      // the plain figure behind the body throws the shadow for body and head
      this.hair.castShadow = false; this.body.onBeforeShadow = () => { g.setDrawRange(g.userData.main, g.userData.shadow); }; this.body.onAfterShadow = () => { g.setDrawRange(0, g.userData.main); };
    }
    const bare = (l.bottom === 'shorts' || l.bottom === 'skirt') && o.fig === 'f', loose = l.bottom === 'wide';
    const D = this.real.dye, print = PRINTS[l.top === 'dobo' || l.top === 'sunjacket' ? l.topColor : l.bottom === 'bo' ? l.bottomColor : -1], n = l.face ?? 0, kid = o.fig === 'c'; dress(D, l.skin, l.hairColor, l.topColor, l.bottomColor, l.shoeColor); if (o.head === 'h-old') D.dye.value[1].setRGB(1, 0.94, 0.85); D.sleeve.value = LONG_SLEEVE[l.top] ?? 0; D.star.value = this.art ? 3 + this.art : l.top === 'jersey' ? 3 + NUMBER : l.top === 'star' ? 1 : (o.body === 'shirt-m' || l.top === 'baba') ? 2 : kid && l.neck === 'redscarf' ? 3 : 0; const F = kid || bare || l.shoes !== 'sneakers' && l.shoes !== 'boots'; D.foot.value = F ? 1 : 0;
    D.legs.value.set(kid && l.bottom !== 'shorts' && l.bottom !== 'skirt' ? 0.115 : 9, loose ? -2 : bare ? -0.55 : kid && l.bottom === 'skirt' ? -0.56 : 0); D.cut.value.set(l.girth ?? 0, l.top === 'dobo' ? print?.[0] ?? 0 : 0, l.bottom === 'bo' ? print?.[0] ?? 0 : 0, 0); if (D.star.value === 3) D.ink.value.set(l.neckColor ?? 0xc8202c); else if (print) D.ink.value.set(print[1]); features(n, [D.face2.value]);
    const make = kid ? 0 : MAKE[l.top] ?? 0; D.cut.value.w = make; if (make === 4) { sheet(); D.ink.value.set(l.trim ?? 0xffffff); } D.hair.value = l.hair === 'crew' && o.fig === 'm' && o.head !== 'h-old' ? 1 : l.hair === 'bob' && o.head === 'h-linh' ? 2 : l.hair === 'braid' && o.head === 'h-my' ? 3 : o.head === 'h-hoa' ? 4 : 0;
    const on = <T extends string>(x: T | undefined) => (x === 'none' ? undefined : x) as Exclude<T, 'none'> | undefined, H = on(l.hat), G = on(l.glasses), B = l.bag === 'backpack', N = D.star.value === 3 ? undefined : on(l.neck), M = on(l.mask), K = l.bottom === 'skirt' || loose, A = l.top === 'aodai' || l.top === 'nguthan', hooded = make === 2 || make === 3, tail = D.hair.value === 3, key = [tail, o.fig, H, G, B, N, M, K, A, hooded && make, (B || N || K || A) && l.top, F && l.shoes, (bare || loose) && l.bottom, this.detail].join(), any = !!(H || G || B || N || M || K || A || F || hooded || tail); this.capped = !!H;
    if (any) {
      let g = hats.get(key); if (!g) {
        const sh = shapeFor(l), d = this.detail, up = [...(H ? [hat(H, d)] : []), ...(G ? [glasses(G, d, sh)] : []), ...(M ? [mask(sh, d)] : [])], [y, z, k] = kit.lift(o), ey = CHIN + EYE[1]; for (const p of up) for (let i = 0; i < p.pos.length; i += 3) { p.pos[i] *= k; p.pos[i + 1] = (p.pos[i + 1] - ey) * k + ey + y; p.pos[i + 2] = p.pos[i + 2] * k - z; }
        if (B || N || A) { const t = top(sh, l, d), f = surface.get(sh.id + l.top)!; const on: Pack[] = []; if (B) on.push(backpack(sh, f, d)); if (N) on.push(scarf(sh, f, N, d)); if (kid && B) on[0].keep((_x, _y, z) => z < -0.06); if (kid) for (const p of on) for (let i = 0; i < p.pos.length; i += 3) { p.pos[i] *= 1.18; p.pos[i + 1] += 0.045; p.pos[i + 2] *= 1.2; } up.push(...on);
          if (A) { t.keep((x, y) => y < 0.99 && Math.abs(x) < 0.27); joinWaist(t, kit.geo(o, 'body', 0)); up.push(t); } } if (hooded) up.push(hoodDown(o.fig === 'f', make === 3, d)); if (tail) up.push(plait(d)); if (F) up.push(shoes(sh, l, d)); if (bare) up.push(legs(sh, l, d)); if (K) { const t = bottom(sh, l, d); if (A) for (let i = 0; i < t.pos.length; i += 3) { const k = 1 - 0.15 * Math.min(1, Math.max(0, (t.pos[i + 1] - 0.62) / 0.2)); t.pos[i] *= k; t.pos[i + 2] *= k; } up.push(t); } hats.set(key, g = Pack.join(up));
      }
      if (this.extra) this.extra.geometry = g; else this.extra = this.skinned(g);
    }
    if (this.extra) this.extra.visible = any; if (l.duty !== undefined && kit.badge) { this.capped = true; this.gear ??= this.skinned(); this.gear.material = kit.badge; this.carry(this.on, this.held); }
  }
  private mask: THREE.Group | null = null; private gear: THREE.SkinnedMesh | null = null; private on: Hat = 'cap'; private held: Held = null;
  /** An officer's cap or helmet, and what is in the hands. */
  carry(on: Hat, held: Held) { this.on = on; this.held = held; if (this.gear && this.kit && this.look.duty !== undefined) this.gear.geometry = this.kit.gear(this.look.duty, this.detail > 0.7 ? 0 : 1, on, held); }
  /** Everybody on duty gets the uniform. */
  static async police() { const k = Human.kit; if (!k) return; await k.police(); for (const h of [...Human.living]) if (h.kit === k && h.look.duty !== undefined) h.setLook(h.look); }
  /** Out of the new clothes, for somebody they do not fit yet: the old body needs its own colours again. */
  private undo() { if (!this.real) return; this.real.body.dispose(); this.real.head.dispose(); this.real = null; this.body.material = this.hair.material = this.mat; this.body.onBeforeShadow = this.body.onAfterShadow = () => {}; this.hair.castShadow = this.body.castShadow; if (this.extra) this.extra.visible = false; }
  /** Throws a shadow or not. */
  shade(on: boolean) { this.body.castShadow = on; if (!this.real) this.hair.castShadow = on; for (const m of [this.extra, this.hat, this.gadget, this.gear]) if (m) m.castShadow = on; }
  setLook(l: Look) {
    this.look = { ...l }; this.art = artOf(l.top); if (this.art) { sheet(); l = { ...l, top: 'tee' }; } if (this.off & 1) l = { ...l, hat: 'none' }; if (this.off & 2) l = { ...l, bag: 'none' };
    const flat = !!(this.off & 4), key = keyOf(l, this.detail, flat), kit = this.kit?.fits(l) ? this.kit : null; if (kit) this.wear(kit, l); else if (key !== this.key || this.real) { this.undo(); const s = borrow(l, this.detail, flat); if (this.key) giveBack(this.key); this.key = key; this.body.geometry = s.body; if (s.hair) this.hair.geometry = s.hair; this.hair.visible = !!s.hair; this.mover.fit(shapeFor(l)); } this.mover.bag = l.bag === 'backpack'; this.mover.gown = l.top === 'aodai' || l.top === 'nguthan'; this.mover.years = YEARS[l.age ?? 'adult']; this.mover.girth = l.girth ?? 0; { const n = l.face ?? 0, w = REST[l.age === 'old' ? 'old' : l.age === 'child' ? 'child' : l.build]; this.mover.manner = n ? w[n % w.length] : 0; } this.mover.headSize = l.age === 'child' ? kit ? 1.07 : 1.30 : l.age === 'teen' ? 1.04 : 1; this.mover.trunk = l.age === 'child' && !kit ? 1.09 : 1; this.mover.tall = l.hair === 'curly' ? 0.022 : l.hair === 'bun' ? 0.012 : 0;
    const p = this.mat.tones.pal.value, set = (z: number, c: number) => p[z].set(c);
    set(Z.skin, l.skin); set(Z.eye, IRIS[(l.face ?? 0) % IRIS.length]); set(Z.lash, l.hairColor); set(Z.hair, l.hairColor); set(Z.top, l.topColor); set(Z.rib, l.topColor); set(Z.trim, l.trim ?? DEFAULT_LOOK.trim); set(Z.hat, l.hatColor ?? DEFAULT_LOOK.hatColor); set(Z.leaf, l.hatColor ?? DEFAULT_LOOK.hatColor); set(Z.bag, l.bagColor ?? DEFAULT_LOOK.bagColor); set(Z.frame, l.glassesColor ?? DEFAULT_LOOK.glassesColor); set(Z.bottom, l.bottomColor); set(Z.shoe, l.shoeColor); set(Z.sole, 0xe9e5da); set(Z.lace, 0xf0eee6); set(Z.shell, l.hat === 'helmet' ? l.hatColor ?? DEFAULT_LOOK.hatColor : l.topColor); set(Z.scarf, l.neckColor ?? DEFAULT_LOOK.neckColor); set(Z.mask, l.maskColor ?? DEFAULT_LOOK.maskColor); set(Z.black, 0x18191b); set(Z.button, 0xd9d3c4); set(Z.strap, l.shoes === 'flipflops' || l.shoes === 'honeycomb' ? l.shoeColor : l.shoes === 'rainboots' ? 0x2a2b2a : 0x3a2a20); set(Z.white, 0xeeece6);
    const print = PRINTS[l.top === 'dobo' || l.top === 'sunjacket' ? l.topColor : l.bottom === 'bo' ? l.bottomColor : -1]; if (print) set(Z.trim, print[1]); if (l.top === 'star') set(Z.trim, 0xf6cf2a);
    const t = this.mat.tones; t.kind.value.set(TOPS.indexOf(l.top as Cut), BOTTOMS.indexOf(l.bottom), l.build === 'b' ? 1 : 0, print?.[0] ?? 0); t.body.value.set(YEARS[l.age ?? 'adult'], l.girth ?? 0, l.age === 'child' ? 1 : l.age === 'teen' ? 0.35 : 0, l.beard === 'moustache' ? 2 : l.beard === 'stubble' ? 1 : 0); features(l.face ?? 0, t.face.value);
  }
  /** The gesture going on, null once it is over or was cut short; then clear `Motion.emote`. */
  get emote(): Emote | null { return this.mover.emote; }
  get triangles() { return ((this.real ? this.body.geometry.userData.main as number : this.body.geometry.index!.count) + (this.hair.visible ? this.hair.geometry.index!.count : 0)) / 3; }
  update(dt: number, m: Motion) {
    // in the car hat and backpack come off; a helmet goes on in place of a hat, which matters where both are one mesh
    const car = m.seat?.kind === 'car' && m.seat.t > 0.3, flat = m.helmet && this.detail < 0.35, off = (car || flat ? 1 : 0) | (car ? 2 : 0) | (flat ? 4 : 0); if (off !== this.off) { this.off = off; if (this.detail < 0.35 || (this.look.hat ?? 'none') !== 'none' || (this.look.bag ?? 'none') !== 'none') this.setLook(this.look); }
    // a smaller body takes more steps for the same way; in a vehicle everyone fits the seat, on a bench short legs dangle
    let k = stature(this.look); if (m.seat && m.seat.kind !== 'bench') k += (1 - k) * Math.min(1, m.seat.t * 3); this.fig.scale.setScalar(k); this.fig.position.set(0, 0, 0); const s = this.step; Object.assign(s, m); s.speed = m.speed / k; s.side = m.side / k; if (m.air !== null) s.air = m.air / k; s.emote = m.emote; s.tall = m.tall;
    if (m.seat && k < 1) { const h = m.seat.seat.hip, d = m.seat.seat.door, q = m.seat.t; this.fig.position.set((d[0] + (h[0] - d[0]) * q) * (1 - k), h[1] * (1 - k) * q * q, (d[2] + (h[2] - d[2]) * q) * (1 - k)); }
    this.root.updateWorldMatrix(true, false); this.mover.gaze = this.gaze; this.mover.talk = this.talk; this.open += (this.talk - this.open) * (1 - Math.exp(-dt * 24)); this.mat.tones.talk.value = this.open; if (this.real) this.real.dye.face.value.set(this.rested + (1 - this.rested) * this.mover.lid, this.open, 0.35, m.helmet || this.capped ? this.brow : 0); this.mover.grown = m.seat && m.seat.kind !== 'bench' ? Math.min(1, m.seat.t * 3) : 0; this.mover.update(dt, s, this.root.matrixWorld);
    this.parcelAt.position.copy(this.mover.parcel.pos); this.parcelAt.quaternion.copy(this.mover.parcel.rot); this.rodAt.position.copy(this.mover.rod.pos); this.rodAt.quaternion.copy(this.mover.rod.rot); this.poleAt.position.copy(this.mover.yoke.pos); this.poleAt.quaternion.copy(this.mover.yoke.rot);
    if (m.helmet && !this.gear) { const l = this.look, loose = !this.real && LOOSE[l.hair] && this.detail >= 0.35, o = this.real ? this.kit!.outfit(l) : null, k = o ? 'real' + o.fig + this.detail : loose ? [this.detail, l.build, l.age === 'child', l.hair, hooded(l)].join() : '' + this.detail; if (k !== this.under) { let g = hats.get(k); if (!g) { const p = helmet(this.detail); if (o) { const [y, z, q] = this.kit!.lift(o), w = 1.05 * q, ey = CHIN + EYE[1]; for (let i = 0; i < p.pos.length; i += 3) { p.pos[i] *= w; p.pos[i + 1] = (p.pos[i + 1] - ey) * q + ey + y; p.pos[i + 2] = (p.pos[i + 2] + 0.01) * w - 0.01 - z; } } g = Pack.join([p, ...(this.real ? [] : [tucked(this.detail)]), ...(loose ? [hair(shapeFor(l), l, this.detail, true)] : [])]); hats.set(k, g); } if (this.hat) this.hat.geometry = g; else this.hat = this.skinned(g); this.under = k; } }
    const call = this.mover.phone > 0.3; if (call && !this.gadget) { const k = 'phone' + shapeFor(this.look).id; let g = hats.get(k); if (!g) hats.set(k, g = Pack.join([phone(shapeFor(this.look))])); this.gadget = this.skinned(g); } if (this.gadget) this.gadget.visible = call;
    if (m.snorkel && !this.mask) this.fig.add(this.mask = snorkel()); if (this.mask) { this.mask.visible = !!m.snorkel; if (m.snorkel) this.mover.eyes(this.mask); }
    if (this.hat) this.hat.visible = m.helmet && !this.gear; this.hair.visible = !!this.real || !m.helmet && this.detail >= 0.35;
  }
  dispose() { Human.living.delete(this); giveBack(this.key); this.key = ''; this.real?.body.dispose(); this.real?.head.dispose(); this.mat.dispose(); this.frame.dispose(); this.root.removeFromParent(); }
}
