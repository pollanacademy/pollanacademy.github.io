/** A police vehicle in three draws: body with wheels and lamps, glass, foil. The wheels still roll and steer, the bar turns, the lamps flash: every part has a matrix of its own in the vertex shader. Used on phones, and everywhere from a few steps away. */
import * as THREE from 'three';
import { lighten } from '../../core/device.ts';
import { coarse } from '../../life/parked.ts';
import type { Shape } from '../../vehicles/model.ts';
import { decalMaterial, tintedGlass, vehicleMaterial, type VehicleMaterial } from '../../vehicles/paint.ts';
import type { Build } from '../../vehicles/types.ts';

type Geo = THREE.BufferGeometry;
/** Parts that move: 1 to 4 the wheels in the order of the build, 5 what steers, 6 the side stand, 7 the tailgate. 0 never moves. */
const PARTS = 8, BAR = 5, STAND = 6, GATE = 7, UP = new THREE.Vector3(0, 1, 0);
/** Kinds of surface that only the police have: the red and the blue lens. */
const LENS = 9;
interface Bit { g: Geo; m: THREE.Matrix4; part?: number; /** a lens, 0 red, 1 blue, and its colour at rest */ lens?: [number, number] }

/** Several pieces in one, every corner marked with the part it belongs to. */
function gather(bits: Bit[], names: string[]): Geo {
  const out = new THREE.BufferGeometry(), nv = bits.reduce((s, b) => s + b.g.attributes.position.count, 0), ni = bits.reduce((s, b) => s + b.g.index!.count, 0), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new THREE.Vector3(), N = new THREE.Matrix3(), c = new THREE.Color();
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), srf = new Uint8Array(nv * 4), uv = new Float32Array(nv * 2), own = new Uint8Array(nv); let o = 0, k = 0;
  for (const { g, m, part = 0, lens } of bits) {
    const P = g.attributes.position, Q = g.attributes.normal, C = g.attributes.aCol, S = g.attributes.aSurf, U = g.attributes.uv, I = g.index!, n = P.count; N.getNormalMatrix(m);
    for (let i = 0; i < n; i++) {
      const j = o + i; v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(pos, j * 3); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); for (let e = 0; e < 3; e++) nor[j * 4 + e] = Math.round(v.getComponent(e) * 127); own[j] = part; if (U) { uv[j * 2] = U.getX(i); uv[j * 2 + 1] = U.getY(i); }
      if (lens) { c.set(lens[1]); for (const [e, x] of [c.r, c.g, c.b, 1].entries()) col[j * 4 + e] = Math.sqrt(x) * 255; srf.set([LENS + lens[0], 0, 20, 0], j * 4); } else if (C) for (let e = 0; e < 4; e++) { col[j * 4 + e] = C.array[i * 4 + e]; srf[j * 4 + e] = e ? S.array[i * 4 + e] : (S.array[i * 4] & 31) + part * 32; }
    }
    for (let i = 0; i < I.count; i++) ix[k++] = I.getX(i) + o; o += n;
  }
  const all: Record<string, THREE.BufferAttribute> = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 4, true), aCol: new THREE.BufferAttribute(col, 4, true), aSurf: new THREE.BufferAttribute(srf, 4), uv: new THREE.BufferAttribute(uv, 2), aPart: new THREE.BufferAttribute(own, 1) };
  for (const n of names) out.setAttribute(n, all[n]); out.setIndex(new THREE.BufferAttribute(ix, 1)); out.computeBoundingSphere(); out.computeBoundingBox(); return out;
}
export interface Pieces { body: Geo; glass: Geo; foil: Geo; /** seen from far: nothing moves any more */ far: Geo; /** where in the index of the body the vehicle itself ends */ end: number; /** middle of the red and of the blue lens */ lens: [THREE.Vector3, THREE.Vector3]; rest: Shape['built'] }
/** `extra` is what lies in the bed; it comes last in the index. */
export function pieces(s: Shape, b: Build, lamps: readonly Geo[], off: readonly number[], extra?: Geo): Pieces {
  const one = new THREE.Matrix4(), at = (p: readonly number[], m = new THREE.Matrix4()) => m.setPosition(p[0], p[1], p[2]), bike = b.wheels.length === 2, o = s.built.steer, bar = new THREE.Matrix4(); if (o) at(o.at, bar.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...o.axis))));
  const door = (i: number) => at(s.built.doors![i].at), bits: Bit[] = [{ g: s.body, m: one }, ...s.doors.map(([g], i): Bit => ({ g, m: door(i), part: s.built.doors![i].swing ? GATE : 0 }))]; if (s.steer && o) bits.push({ g: s.steer, m: bar, part: BAR }); if (s.stand && s.built.stand) bits.push({ g: s.stand, m: at(s.built.stand.at), part: STAND });
  b.wheels.forEach((p, i) => bits.push({ g: s.wheel[i < b.wheels.length / 2 ? 0 : 1], m: at(p, !bike && p[0] < 0 ? new THREE.Matrix4().makeRotationY(Math.PI) : undefined), part: i + 1 })); lamps.forEach((g, i) => bits.push({ g, m: one, lens: [i, off[i]] }));
  const names = ['position', 'normal', 'aCol', 'aSurf'], end = bits.reduce((n, q) => n + q.g.index!.count, 0), still = gather(bits.map(q => ({ ...q, part: 0 })), names), far = coarse(still, bike ? .045 : .07); still.dispose(); far.computeBoundingSphere(); if (extra) bits.push({ g: extra, m: one });
  return { body: gather(bits, names), far, end, rest: s.built, lens: lamps.map(g => { g.computeBoundingBox(); return g.boundingBox!.getCenter(new THREE.Vector3()); }) as [THREE.Vector3, THREE.Vector3],
    glass: gather([{ g: s.glass, m: one }, ...s.doors.map(([, g], i): Bit => ({ g, m: door(i) }))], ['position', 'normal']), foil: gather(s.decals.map(d => ({ g: d.g, m: d.steer ? bar : d.door !== undefined ? door(d.door) : one, part: d.steer ? BAR : d.door !== undefined && s.built.doors![d.door].swing ? GATE : 0 })), ['position', 'normal', 'uv', 'aPart']) };
}
/** The picture of the foil, once for all vehicles of a kind. */
export function foilTexture(draw: (g: CanvasRenderingContext2D, size: number) => void, size: number) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d')!, size); const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; lighten(t); return t; }

type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
const swap = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('shader chunk missing: ' + a); return s.replace(a, b); };
/** Lets the parts of a mesh move; `which` tells in the shader to what part a corner belongs. */
function moving(m: THREE.Material, parts: THREE.Matrix4[], which: string, decl = '') {
  const old = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { old.call(m, sh, r); sh.uniforms.uPart = { value: parts }; sh.vertexShader = swap(swap(swap(sh.vertexShader, '#include <common>', `#include <common>\n${decl} uniform mat4 uPart[${PARTS}];`), '#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n mat4 mine = uPart[int(${which})]; objectNormal = mat3(mine)*objectNormal;`), '#include <begin_vertex>', '#include <begin_vertex>\n transformed = (mine*vec4(transformed, 1.)).xyz;'); };
}
/** Colours of the two lenses while they flash, shared by all. */
export interface Flash { value: THREE.Vector3[] }
/** The materials of one vehicle. */
export class Lite {
  readonly group = new THREE.LOD(); readonly mat: VehicleMaterial; private glass: THREE.Material; private foil: THREE.MeshStandardMaterial; private parts = Array.from({ length: PARTS }, () => new THREE.Matrix4()); private lit = { value: 0 }; private roll = 0; private p: Pieces; private b: Build; private q = new THREE.Quaternion(); private m = new THREE.Matrix4(); private v = new THREE.Vector3(); readonly body: THREE.Mesh;
  /** From `near` on the plain one is shown, up to `end` metres. */
  constructor(p: Pieces, b: Build, picture: THREE.Texture, flash: Flash, rich: boolean, near: number) {
    this.p = p; this.b = b; this.mat = vehicleMaterial(rich); this.glass = tintedGlass(false); this.foil = decalMaterial(picture); this.foil.roughness = .7; this.foil.metalness = 0; const lens = (sh: Sh) => { sh.uniforms.uFlash = flash; sh.uniforms.uLit = this.lit; sh.fragmentShader = swap(swap(sh.fragmentShader, 'uniform vec3 uPaint,', `uniform vec3 uFlash[2]; uniform float uLit;\n      uniform vec3 uPaint,`), 'if (vZone == 8)', `if (vZone >= ${LENS}) totalEmissiveRadiance += uFlash[vZone - ${LENS}]*uLit;\n      if (vZone == 8)`); };
    const old = this.mat.onBeforeCompile; this.mat.onBeforeCompile = (sh, r) => { old.call(this.mat, sh, r); lens(sh); }; moving(this.mat, this.parts, '(aSurf.x + .5)/32.'); moving(this.foil, this.parts, 'aPart + .5', 'attribute float aPart;'); this.mat.customProgramCacheKey = () => 'police' + (rich ? 1 : 0); this.foil.customProgramCacheKey = () => 'police-foil';
    const mesh = (g: Geo, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.castShadow = !order; o.receiveShadow = order < 3; return o; }, full = new THREE.Group(); this.body = mesh(p.body, this.mat, 0); full.add(this.body, mesh(p.glass, this.glass, 3), mesh(p.foil, this.foil, 1)); this.group.addLevel(full, 0).addLevel(mesh(p.far, this.mat, 0), near); for (const m of this.parts) m.identity();
  }
  paint(body: number, accent: number) { this.mat.look.paint.value.set(body); this.mat.look.accent.value.set(accent); }
  siren(on: boolean) { this.lit.value = on ? 1 : 0; }
  /** Turn part `i` about a point. */
  private set(i: number, at: readonly number[], q: THREE.Quaternion) { const [x, y, z] = at; this.parts[i].makeTranslation(x, y, z).multiply(this.m.makeRotationFromQuaternion(q)).multiply(this.m.makeTranslation(-x, -y, -z)); }
  pose(steer: number, dist: number, ratio: number) {
    this.roll += dist; const w = this.b.wheels, bike = w.length === 2, o = this.p.rest.steer, e = new THREE.Euler(); if (o) this.set(BAR, o.at, this.q.setFromAxisAngle(this.v.set(o.axis[0], o.axis[1], o.axis[2]), steer * ratio));
    w.forEach((p, i) => { const front = i < w.length / 2; this.set(i + 1, p, this.q.setFromEuler(e.set(-this.roll / this.b.radius[front ? 0 : 1], front && !bike ? steer : 0, 0, 'YXZ'))); }); if (bike) this.parts[1].premultiply(this.parts[BAR]);
  }
  stand(down: number) { const o = this.p.rest.stand; if (o) this.set(STAND, o.at, this.q.setFromAxisAngle(this.v.set(o.axis[0], o.axis[1], o.axis[2]).normalize(), o.fold * (1 - down))); }
  /** The tailgate, 0 shut to 1 flat. */
  gate(open: number) { const o = this.p.rest.doors?.find(d => d.swing); if (o?.swing) this.set(GATE, o.at, this.q.setFromAxisAngle(this.v.set(o.swing.axis[0], o.swing.axis[1], o.swing.axis[2]), o.swing.turn * open)); }
  lamps(head: number, brake: number) { this.mat.look.lamps.value.set(head, .35 + .65 * brake, 0); }
  dispose() { this.mat.dispose(); this.glass.dispose(); this.foil.dispose(); this.group.removeFromParent(); }
}
