/** Thảo Cầm Viên, the zoo beside the palm road between the town and the city: a yellow gate, paved paths, seven yards with animals, palms and shade trees. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { TOUCH } from '../core/device.ts';
import { rng } from '../core/noise.ts';
import { at as spotOf, bananaPlant, bench, palmCrown, palmTrunk, shrub } from '../town/bits.ts';
import { Signs } from '../town/signs.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { islandHeight } from './height.ts';
import { ROADS, along, ready } from './plan.ts';
import { claim, dip, register, type Host } from './squares.ts';
import { make, type Beast, type Shape } from './zoo.beasts.ts';
import { coats } from './zoo.coats.ts';

const W = 104, D = 80, STEP = 2, flat = { b: 0 }, NAME = 'Thảo Cầm Viên Sài Gòn';
const road = ROADS.find(r => r.id === 'palm')!, P = along(road, 570, road.half ? road.half[0] + 3.4 : 7), ROT = Math.atan2(P.dz, -P.dx), C = Math.cos(ROT), N = Math.sin(ROT);
/** From the plan of the zoo (x along the road, z towards it, the gate at 0, 0) to the island. */
export const place = (x: number, z: number): [number, number] => [P.x + x * C + z * N, P.z - x * N + z * C];
const inner = (X: number, Z: number): [number, number] => { const a = X - P.x, b = Z - P.z; return [a * C - b * N, a * N + b * C]; };
const ground = (x: number, z: number) => islandHeight(...place(x, z));
export const ZOO = (() => { const [x, z] = place(0, -D / 2); return { x, z }; })();

interface Yard { vi: string; en: string; beast: Beast; x: number; z: number; w: number; d: number; soil: 'grass' | 'sand'; /** pool: x, z, half sizes */ pool?: [number, number, number, number]; who: [x: number, z: number, turn: number, size: number, kind?: Beast][] }
export const YARDS: readonly Yard[] = [
  { vi: 'Voi châu Á', en: 'Asian elephant', beast: 'elephant', x: -28, z: -20, w: 34, d: 22, soil: 'sand', pool: [-10, -4, 5, 4], who: [[3, 2, .5, 1], [-3.5, 4.5, 2.6, .95], [9.5, 4, 2.2, .55]] },
  { vi: 'Hổ Đông Dương', en: 'Indochinese tiger', beast: 'tiger', x: 28, z: -18, w: 28, d: 18, soil: 'grass', pool: [8, -3, 4, 3], who: [[-3, 4, -.4, 1], [4, 4.6, 2.9, 1], [-8, -1, 1.2, .95]] },
  { vi: 'Hươu cao cổ', en: 'Giraffe', beast: 'giraffe', x: -28, z: -56, w: 34, d: 24, soil: 'grass', who: [[-5, 4, -.6, 1], [4, 6, -2.4, .92], [9, -2, .9, 1.04], [0, -5, 2.2, .66]] },
  { vi: 'Hà mã', en: 'Hippopotamus', beast: 'hippo', x: 28, z: -40, w: 28, d: 14, soil: 'sand', pool: [-5, 0, 7, 4.6], who: [[5.5, 2.5, 2.8, 1], [9.5, 1, -1.9, .95], [-5, 1.5, .3, .9]] },
  { vi: 'Sư tử', en: 'Lion', beast: 'lion', x: 38, z: -62, w: 24, d: 18, soil: 'sand', who: [[-3, 4, -.7, 1.08], [4, 3, -2, 1.05]] },
  { vi: 'Ngựa vằn', en: 'Zebra', beast: 'zebra', x: 11, z: -62, w: 24, d: 18, soil: 'grass', who: [[-4, 4, -.3, 1], [3, 5, 2.9, .97], [6, -2, -1.2, 1], [-1, -3, 1.9, .72]] },
  { vi: 'Hồng hạc · Hươu sao', en: 'Flamingo · Sika deer', beast: 'flamingo', x: 1, z: -38.5, w: 13, d: 12, soil: 'grass', pool: [0, 1, 4.6, 3.4], who: [[-2.4, 2.6, -.5, 1], [-1, 1.4, .4, .95], [.6, 2.8, 2.8, 1.05], [2.2, 1, -1.9, 1], [3, 2.7, 3.4, .92], [-3.4, .4, 1.2, 1], [4.6, -4, 2.4, 1, 'deer'], [-4, -4.4, -.4, .95, 'deer']] },
];
/** Ways of the visitors: middle, half sizes. */
const WAYS: [number, number, number, number][] = [[0, -15, 3.4, 16], [0, -33, 12.6, 1.8 - .4], [-8.6, -40, 2.4, 11], [10.4, -40, 2.4, 11], [0, -48.6, 13, 2.4], [-4.4, -62, 2.6, 14], [24.5, -62, 1.6, 12], [0, -76, 48, 1.8], [27, -30, 19, 1.8], [-27, -38, 21, 3], [46, -50, 1.8, 26], [-48, -50, 1.8, 27]];
const onWay = (x: number, z: number) => WAYS.some(([a, b, w, d]) => Math.abs(x - a) <= w && Math.abs(z - b) <= d);
/** Floor of a yard: level, a little above the highest ground under it. */
const floors = new Map<Yard, number>(); const floorOf = (y: Yard) => { let f = floors.get(y); if (f === undefined) { f = -1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) f = Math.max(f, ground(y.x + i * y.w / 4, y.z + j * y.d / 4)); floors.set(y, f += .1); } return f; };
const TREES: [number, number, number][] = [[-10.5, -6, 1], [10.5, -7, 1.05], [-47, -7, 1.1], [45, -5, 1], [-9.8, -29, .95], [11, -29.6, .9], [-47, -38, 1], [15.4, -50, .95], [47, -76, 1.1], [-46, -77, 1], [-4.4, -78.6, 1.05]], PALMS: [number, number, number][] = [[-5.6, -4.5, 5.6], [5.6, -4.5, 5.9], [-5.6, -14, 5.2], [5.6, -14, 5.5], [-5.6, -24, 5.8], [5.6, -24, 5.3]];
const angle = -ROT * 180 / Math.PI, turned = (x: number, z: number, hx: number, hz: number): Collider => { const [X, Z] = place(x, z); return { t: 'b', x: X, z: Z, hx, hz, rot: ROT, no: true }; };
export const zooColliders = (): Collider[] => [...YARDS.map(y => turned(y.x, y.z, y.w / 2 + .15, y.d / 2 + .15)), ...[-1, 1].flatMap(s => [turned(s * 4.6, -1, 1.1, 1.1), turned(s * 28.8, -1, 23.2, .25), turned(s * W / 2, -D / 2, .3, D / 2)]), turned(0, -D, W / 2, .3), ...[...TREES, ...PALMS].map(([x, z]): Collider => { const [X, Z] = place(x, z); return { t: 'c', x: X, z: Z, r: .35 }; })];
{ const c = place(0, -D / 2); claim({ x: c[0], z: c[1], hx: W / 2 + 1, hz: D / 2 + 3, angle }); ready('zoo'); dip((X, Z) => { const [x, z] = inner(X, Z), e = Math.min(W / 2 - Math.abs(x), z + D, 3 - z); return e > 0 ? Math.min(.7, e * .5) : 0; }); }

function* build(k: Kit, pl: Plants, sg: Signs, near: 0 | 1): Generator<void, void> {
  const r = rng(77), Y0 = P.y; // the kit stands at the gate, turned like the zoo; heights are the true ones
  const g = (x: number, z: number) => ground(x, z) - Y0;
  // lawn and paving, laid over the true ground
  for (const way of [false, true]) { k.mat(way ? L.flags : L.turf, way ? 0xe6d8bf : 0xa4dc5c, { weather: 0, vary: 0 }); for (let x = -W / 2; x < W / 2; x += STEP) for (let z = -D; z < 2; z += STEP) { if (onWay(x + 1, z + 1) !== way) continue; const c = [[x, z + STEP], [x + STEP, z + STEP], [x + STEP, z], [x, z]].map(([a, b]) => k.v(a, g(a, b) + .02, b, 0, 1, 0, a, b)); k.quad(c[0], c[1], c[2], c[3]); } yield; }
  // gate: yellow piers, a green tiled roof, the name over the way in
  const y0 = g(0, -1); k.push(0, y0, -1); k.mat(L.plaster, 0xefb63e, { weather: 2, vary: .01 }); for (const s of [-1, 1]) { k.mat(L.plaster, 0xefb63e, { weather: 2, vary: .01 }).box(2, 5.2, 2, s * 4.6, 2.6, 0, { b: .02 }); k.mat(L.plaster, 0xf7f1e0, { weather: 1 }).box(2.3, .3, 2.3, s * 4.6, 5.2, 0, flat).box(2.2, .5, 2.2, s * 4.6, .25, 0, flat); k.mat(L.plaster, 0xefb63e, { weather: 2, vary: .01 }).box(3, 3.4, 1.2, s * 7.2, 1.7, 0, flat); k.mat(L.plain, 0x2a3b34, { weather: 0 }).box(1.5, 1.2, .06, s * 7.2, 1.9, .62, flat); k.mat(L.tile, 0x2f7f5a, { weather: 3 }).push(s * 7.2, 3.4, 0).box(3.6, .8, 2, 0, .4, 0, { b: 0, top: [.7, .2] }).pop(); }
  k.mat(L.plaster, 0xefb63e, { weather: 2, vary: .01 }).box(11.4, 1.5, 1.3, 0, 5.9, 0, flat); k.mat(L.tile, 0x2f7f5a, { weather: 3 }).push(0, 6.65, 0).box(13, 1.5, 3, 0, .75, 0, { b: 0, top: [.78, .12] }).pop(); for (const s of [0, Math.PI]) { k.push(0, 0, 0, s); sg.face(k, 9.6, 1.2, 0, 5.9, .67, NAME.toUpperCase(), '', { bg: '#1f6a4a', ink: '#ffe9a0', line: '#ffe9a0' }); k.pop(); } sg.face(k, 1.4, 1, 7.2, 1.9, .67, 'BÁN VÉ', 'Mở cửa 7:00 – 17:30', { bg: '#f7f1e0', ink: '#1f6a4a' }); sg.face(k, 1.4, 1, -7.2, 1.9, .67, 'NỘI QUY', 'Không cho thú ăn · Giữ khoảng cách', { bg: '#f7f1e0', ink: '#b3321f' }); k.pop();
  // low yellow wall to the road, hedges on the other sides
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (8.9 + 3.6 + i * 7.2), y = g(x, -1); k.mat(L.plaster, 0xefb63e, { weather: 3, vary: .01 }).box(7.2, 1.3, .3, x, y + .45, -1, flat); k.mat(L.plaster, 0xf7f1e0, { weather: 1 }).box(7.3, .14, .42, x, y + 1.15, -1, flat); k.mat(L.metal, 0x2f4a3c, { metal: .4, weather: 1 }); for (let j = 0; j < (near ? 7 : 15); j++) k.box(.04, .8, .04, x - 3.4 + j * (near ? 1.1 : .48), y + 1.6, -1, flat); k.box(7.2, .05, .05, x, y + 1.95, -1, flat); }
  k.mat(L.leafy, 0x4d7f35, { weather: 0, vary: .06 }); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const z = -1 - 4 - i * 7.8; k.box(.8, 1.7, 7.9, s * W / 2, g(s * W / 2, z) + .7, z, { b: .05 }); } for (let i = 0; i < 13; i++) { const x = -W / 2 + 4 + i * 8; k.box(8.1, 1.7, .8, x, g(x, -D) + .7, -D, { b: .05 }); } yield;
  for (const y of YARDS) {
    const f = floorOf(y) - Y0; k.push(y.x, f, y.z); const hw = y.w / 2, hd = y.d / 2; k.mat(L.rubble, 0xb7ab97, { weather: 3 }); for (const s of [-1, 1]) k.box(y.w + .3, 2, .35, 0, -.75, s * hd, flat).box(.35, 2, y.d, s * hw, -.75, 0, flat); k.mat(L.stone, 0xd9cfba, { weather: 2 }); for (const s of [-1, 1]) k.box(y.w + .5, .1, .5, 0, .28, s * hd, flat).box(.5, .1, y.d, s * hw, .28, 0, flat);
    k.mat(y.soil === 'grass' ? L.turf : L.sand, y.soil === 'grass' ? 0xa0d858 : 0xe6c79a, { weather: 0, vary: 0 }).box(y.w, .04, y.d, 0, 0, 0, flat); k.mat(L.plain, 0x2f5a44, { metal: .3, rough: .45, weather: 0 }); const gap = near ? 4 : 2; for (const s of [-1, 1]) { for (let i = 0; i <= Math.round(y.w / gap); i++) k.box(.045, .95, .045, -hw + i * y.w / Math.round(y.w / gap), .78, s * hd, flat); for (let i = 1; i < Math.round(y.d / gap); i++) k.box(.045, .95, .045, s * hw, .78, -hd + i * y.d / Math.round(y.d / gap), flat); for (const h of [.6, .92, 1.24]) k.box(y.w, .04, .04, 0, h, s * hd, flat).box(.032, .032, y.d, s * hw, h, 0, flat); }
    if (y.pool) { const [x, z, a, b] = y.pool; k.mat(L.stone, 0xb9ae9a, { weather: 3 }).push(x, 0, z).lathe([[a + .5, .02], [a + .45, .16], [a, .14], [a - .1, .02]], near ? 14 : 28, 0, 0, 0, 1, b / a); k.mat(L.plain, 0x4f8f86, { weather: 0, vary: 0, rough: .08, metal: .15 }).lathe([[a, .06], [a, .07], [.001, .07]], near ? 14 : 28, 0, 0, 0, 1, b / a).pop(); }
    for (let i = 0; i < 5; i++) { const x = (r() - .5) * (y.w - 3), z = -hd + 1.4 + r() * 1.6, s = .5 + r() * .8; k.mat(L.stone, 0x9f968a, { weather: 4, vary: .05 }).rock(s, s * .7, s * .8, x, s * .25, z, { seed: i + y.x, det: near ? 1 : 2, rough: .5 }); if (i < 3 && y.beast !== 'hippo') { k.mat(L.wood, 0x7a5c3e, { weather: 3 }).cyl([x + 2, .15, z + .5], [x + 3.6, .3, z + .9], .16, .13, 7); } }
    if (y.w > 20) { const x = hw - 3.4, z = -hd + 2.6; k.mat(L.wood, 0x8a6a48, { weather: 2 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl([x + a * 2.2, 0, z + b * 1.5], [x + a * 2.2, 3.4, z + b * 1.5], .1, .1, 7); k.mat(L.thatch, 0xc9a56a, { weather: 2 }).push(x, 3.9, z).box(6, 1.2, 4.6, 0, 0, 0, { b: 0, top: [.4, .1] }).pop(); }
    k.push(hw > 10 ? -hw + 3 : 0, -.05, hd + .24); k.mat(L.wood, 0x6b4a30, { weather: 1 }).box(2.1, 1.02, .06, 0, .78, .02, flat); sg.face(k, 2, .92, 0, .78, .06, y.vi, y.en, { bg: '#1f6a4a', ink: '#ffffff', sub: '#ffe9a0' }); k.pop(); k.pop(); yield;
  }
  for (const [x, z, s] of TREES) { const y = g(x, z), h = 3.4 * s; k.mat(L.bark, 0x8a7460, { weather: 0 }).cyl([x, y - .2, z], [x + .15, y + h, z], .3 * s, .2 * s, near ? 6 : 10); for (const [a, b, c] of [[0, 0, 0], [1.3, -.5, .5], [-1.2, -.4, -.7], [.2, -.3, -1.4]]) shrub(k, pl, x + a * s, y + h - .6 + b * s, z + c * s, 1.7 * s, 2.3 * s, [GREEN.mid, GREEN.deep, GREEN.fresh], near ? .34 : .24); yield; }
  for (const [x, z, h] of PALMS) { const y = g(x, z), top = palmTrunk(k, x, y, z, h, x * 1.3 + z, false); const up = Object.create(pl) as Plants; up.blade = (p, ...q) => pl.blade([p[0] + top[0], p[1] + top[1], p[2] + top[2]], ...q); palmCrown(up, x + z, near ? .4 : .75, near); k.mat(L.stone, 0xd9cfba, { weather: 2 }).lathe([[.9, -.1], [.9, .3], [.7, .3], [.7, .18], [.001, .18]], near ? 10 : 18, x, y, z); }
  for (const [x, z] of [[-12, -3.4], [12, -3.4], [-49, -74], [48, -36]] as const) bananaPlant(pl, ...spotOf(k, x, g(x, z), z), 1); for (const [x, z, a] of [[-3, -9, Math.PI / 2], [3, -19, -Math.PI / 2], [-30, -36.2, Math.PI], [30, -29, 0]] as const) { k.push(x, g(x, z), z, a); bench(k); k.pop(); }
}

interface One { body: THREE.InstancedMesh; head: THREE.InstancedMesh; shape: Shape; list: { m: THREE.Matrix4; seed: number }[] }
/** One material for all animals: their coats are one picture. */
let coat: THREE.MeshStandardMaterial | undefined;
let host: Host | undefined, herd: One[] = [], time = 0; const T = new THREE.Matrix4(), R = new THREE.Matrix4(), E = new THREE.Euler();
const far = (eye: THREE.Vector3) => Math.hypot(eye.x - ZOO.x, eye.z - ZOO.z);
register({
  id: 'zoo', radius: { low: 130, medium: 220, high: 330, ultra: 420 }, has: sq => sq.holds(ZOO.x, ZOO.z), start(h) { host = h; }, stop() { host = undefined; herd = []; coat?.map?.dispose(); coat?.dispose(); coat = undefined; },
  *make(sq) {
    if (!host || !sq.holds(ZOO.x, ZOO.z)) return null; const h = host, near: 0 | 1 = h.tier && !TOUCH ? 0 : 1, group = new THREE.Group(), base = new THREE.Matrix4().makeRotationY(ROT).setPosition(P.x, P.y, P.z), k = new Kit(() => 0, near ? .5 : 1, 78), pl = new Plants(() => 0, near ? .3 : .9, 79), sg = new Signs(1024, 1);
    yield* build(k, pl, sg, near); const a = new THREE.Mesh(k.build(), h.built); yield; const b = new THREE.Mesh(pl.build(), h.plant); a.name = 'zoo'; b.name = 'zoo leaves'; a.castShadow = a.receiveShadow = b.receiveShadow = true; b.castShadow = !near; for (const o of [a, b]) { o.applyMatrix4(base); group.add(o); } yield;
    void sg.build(4).then(s => { s.applyMatrix4(base); s.name = 'zoo signs'; if (host) group.add(s); });
    const all = YARDS.flatMap(y => y.who.map(([x, z, turn, size, kind]) => ({ kind: kind ?? y.beast, m: new THREE.Matrix4().multiplyMatrices(base, new THREE.Matrix4().makeRotationY(turn).scale(new THREE.Vector3(size, size, size)).setPosition(y.x + x, floorOf(y) - P.y + .02 - (y.beast === 'hippo' && x < 0 ? .55 : y.beast === 'flamingo' && !kind && Math.abs(x) < 3 ? -.05 : 0), y.z + z)), seed: x * 3 + z * 7 + y.x }))), mine: One[] = [];
    for (const kind of new Set(all.map(o => o.kind))) { const shape = make(kind, near ? (TOUCH || !h.tier ? 2 : 1.7) : 1.35), list = all.filter(o => o.kind === kind), skin = coat ??= new THREE.MeshStandardMaterial({ map: coats(near ? 2048 : 4096), roughness: .82, envMapIntensity: .5 }), body = new THREE.InstancedMesh(shape.body, skin, list.length), head = new THREE.InstancedMesh(shape.head, skin, list.length); list.forEach((o, i) => body.setMatrixAt(i, o.m)); for (const o of [body, head]) { o.castShadow = o.receiveShadow = true; o.name = `zoo ${kind}`; group.add(o); } mine.push({ body, head, shape, list }); yield; }
    herd = mine; pose(0); for (const o of mine) { o.body.computeBoundingSphere(); o.head.computeBoundingSphere(); o.head.boundingSphere!.radius += 1; } return { group, colliders: zooColliders(), dispose: () => { if (herd === mine) herd = []; group.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).dispose(); } }); } };
  },
  update(eye, dt) { if (herd.length && far(eye) < 110) { time += dt; pose(time); } },
});
/** Heads look round slowly, each in its own time; now and then one looks down. */
function pose(t: number) { for (const o of herd) { const [x, y, z] = o.shape.neck; o.list.forEach((a, i) => { const s = a.seed; E.set(0, .45 * Math.sin(t * .23 + s) * Math.sin(t * .11 + s * 2), .07 * Math.sin(t * .5 + s) - .28 * Math.max(0, Math.sin(t * .13 + s * 1.7) - .6)); R.makeRotationFromEuler(E).setPosition(x, y, z); o.head.setMatrixAt(i, T.multiplyMatrices(a.m, R)); }); o.head.instanceMatrix.needsUpdate = true; } }
