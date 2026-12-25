/** Where townspeople may walk, sit and stop, and the ring road the traffic follows. All of it is worked out from src/core/town.ts. */
import type { Collider, Collision } from '../core/collide.ts';
import { floorAt } from '../core/ground.ts';
import { ARCADE, BANDSTAND, BIG_TREE, BLOCK, BUILDINGS, FOUNTAIN, ITEMS, PIER, PLAZA, PROM, ROADS, SHOWROOM, STAIRS, STAIR_RUN, STALLS, TOWN_GATE, shoreZ } from '../core/town.ts';

/** Room kept to walls when a path is laid. */
export const CLEAR = 0.45;
/** Chairs round the tables have nothing solid of their own; people walk round the lot. */
export const CHAIRS: Collider[] = ITEMS.filter(i => i.kind === 'chairs').map(i => ({ t: 'c', x: i.x, z: i.z, r: 0.95 }));
export type StopKind = 'bench' | 'stall' | 'keeper' | 'window' | 'view' | 'talk';
/** A place to spend some time. `yaw` is the way one faces there; `seat` is where the bench itself is. */
export interface Stop { kind: StopKind; group: number; x: number; z: number; yaw: number; seat?: { x: number; z: number; yaw: number } }
/** Painted crossings, as in src/town/streets.ts: middle, and whether one walks along Z over it. */
export const CROSSINGS: { x: number; z: number; alongZ: boolean }[] = [
  { x: 0, z: -72, alongZ: true }, { x: 0, z: -133, alongZ: true }, { x: -45, z: -133, alongZ: true }, { x: PIER.x, z: -133, alongZ: true }, { x: -66, z: -92, alongZ: false }, { x: 66, z: -92, alongZ: false },
];
export const CROSS_HALF = 2.7;

const RING = ROADS.filter(r => Math.abs(r.b - r.a) > 40);
/** How far onto the asphalt of the ring road a point is; negative beside it. */
export function onRoad(x: number, z: number): number {
  let d = -1e9; for (const r of RING) { const a = r.axis === 'x' ? z : x, l = r.axis === 'x' ? x : z, e = r.axis === 'x' ? 0 : r.half; d = Math.max(d, Math.min(r.half - Math.abs(a - r.c), l - r.a + e, r.b + e - l)); } return d;
}

/** The showroom belongs to its customer. */
const indoors = (x: number, z: number) => x < SHOWROOM.x + 1 && x > SHOWROOM.x - SHOWROOM.d && Math.abs(z - SHOWROOM.z) < SHOWROOM.w / 2;

/** One lane right round the block: a rectangle with rounded corners, measured in metres from its north-east corner. `dir` 1 runs anticlockwise on the map (the outside lane), -1 clockwise (the inside lane): both keep to the right. */
export class Lane {
  readonly length: number; readonly dir: 1 | -1; readonly r: number; private hx: number; private hz: number; private cx: number; private cz: number; private a: number; private b: number; private q: number;
  constructor(cx: number, cz: number, hx: number, hz: number, r: number, dir: 1 | -1) { this.cx = cx; this.cz = cz; this.hx = hx; this.hz = hz; this.r = r; this.dir = dir; this.a = 2 * (hx - r); this.b = 2 * (hz - r); this.q = (Math.PI / 2) * r; this.length = 2 * (this.a + this.b) + 4 * this.q; }
  /** Point `s` metres along, `left` metres toward the middle of the road, and the way it runs. */
  at(s: number, left: number, out: { x: number; z: number; yaw: number }) {
    const L = this.length; let u = (((this.dir * s) % L) + L) % L, side = 0, x = 0, z = 0, h = 0; const { a, b, q, r, hx, hz } = this;
    // anticlockwise: west along the north side, south, east, north again
    for (; side < 4; side++) { const l = side % 2 ? b : a; if (u < l + q) break; u -= l + q; }
    const l = side % 2 ? b : a, ex = side % 2 ? hz : hx, ez = side % 2 ? hx : hz; // side turned so that it runs along its own x
    if (u <= l) { x = ex - r - u; z = -ez; } else { const t = (u - l) / r; x = -(ex - r) - Math.sin(t) * r; z = -(ez - r) - Math.cos(t) * r; h = t; }
    const wx = side === 0 ? x : side === 1 ? z : side === 2 ? -x : -z, wz = side === 0 ? z : side === 1 ? -x : side === 2 ? -z : x;
    // heading west is yaw +90 degrees, and each corner turns left
    let yaw = Math.PI / 2 + (side * Math.PI) / 2 + h; if (this.dir < 0) yaw += Math.PI;
    out.x = this.cx + wx - Math.cos(yaw) * left; out.z = this.cz + wz + Math.sin(yaw) * left; out.yaw = yaw;
  }
  /** Metres to the next corner, 0 inside one. */
  bend(s: number) {
    const { a, b, q } = this, L = this.length; let u = ((s % L) + L) % L; const lead = this.dir > 0 ? 0 : q; if (u < lead) return 0; u -= lead; // clockwise starts with a corner
    for (let i = 0; i < 5; i++) { const l = (i + (this.dir > 0 ? 0 : 1)) % 2 ? b : a; if (u < l) return l - u; u -= l; if (u < q) return 0; u -= q; } return 0;
  }
  /** The other way about: how far along a point is, and how far left of the lane. */
  find(x: number, z: number, out: { s: number; left: number }) {
    const { a, b, q, r, hx, hz } = this; x -= this.cx; z -= this.cz; let best = 1e9, from = 0;
    for (let side = 0; side < 4; side++) {
      const l = side % 2 ? b : a, ex = side % 2 ? hz : hx, ez = side % 2 ? hx : hz, lx = side === 0 ? x : side === 1 ? -z : side === 2 ? -x : z, lz = side === 0 ? z : side === 1 ? x : side === 2 ? -z : -x;
      const u = Math.min(l, Math.max(0, ex - r - lx)), d = Math.abs(lz + ez) + Math.abs(ex - r - lx - u); if (d < best) { best = d; out.s = from + u; out.left = lz + ez; }
      const qx = lx + ex - r, qz = lz + ez - r; if (qx <= 0 && qz <= 0) { const c = Math.hypot(qx, qz), e = Math.abs(c - r); if (e < best) { best = e; out.s = from + l + Math.atan2(-qx, -qz) * r; out.left = r - c; } }
      from += l + q;
    }
    if (this.dir < 0) { out.s = this.length - out.s; out.left = -out.left; }
  }
}
/** The four roads round the block close into a ring, 6.4 m wide: two lanes. The inside lane turns tighter and only suits scooters. */
export const LANES: Lane[] = (() => {
  const xs = RING.filter(r => r.axis === 'z').map(r => r.c), zs = RING.filter(r => r.axis === 'x').map(r => r.c), h = RING[0].half / 2, x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  return ([[h, 6, 1], [-h, 4, -1]] as const).map(([o, r, d]) => new Lane((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + o, (z1 - z0) / 2 + o, r, d));
})();
/** Where each lane meets each crossing. */
export const CROSS_AT: number[][] = LANES.map(l => CROSSINGS.map(c => { const o = { s: 0, left: 0 }; l.find(c.x, c.z, o); return o.s; }));

export interface Edge { to: number; len: number; /** index into CROSSINGS, or -1 */ cross: number; /** how far to the right of the line there is still room; -1 until somebody asks */ room: number; /** something has been left in the way */ shut?: boolean }
export class Paths {
  /** Way points, then one more for every stop. */
  readonly x: number[] = []; readonly z: number[] = []; readonly links: Edge[][] = [];
  readonly stops: Stop[] = []; /** number of plain way points */ readonly n: number;
  /** next[stop * total + node]: the node to walk to next, 65535 when there is no way. */
  private next: Uint16Array; private far: Float32Array;
  private col: Collision; private p = { x: 0, z: 0 };

  constructor(col: Collision) {
    this.col = col; this.points(); let n = this.x.length; for (let i = 0; i < n; i++) this.links.push([]);
    const join = (i: number, j: number, cross = -1) => { const len = Math.hypot(this.x[i] - this.x[j], this.z[i] - this.z[j]); for (const [a, b] of [[i, j], [j, i]]) this.links[a].push({ to: b, len, cross, room: cross < 0 ? -1 : 0.5 }); };
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(this.x[i] - this.x[j], this.z[i] - this.z[j]); if (d < (this.z[i] < PROM.z0 ? 11 : 7.6) && this.open(this.x[i], this.z[i], this.x[j], this.z[j], CLEAR)) join(i, j); }
    CROSSINGS.forEach((c, k) => { for (const o of [-1.1, 1.1]) { const e = RING[0].half + 0.75, ends = [-e, e].map(s => { const x = c.x + (c.alongZ ? o : s), z = c.z + (c.alongZ ? s : o), i = this.near(x, z); return Math.hypot(this.x[i] - x, this.z[i] - z) < 0.3 ? i : -1; }); if (Math.min(...ends) >= 0) join(ends[0], ends[1], k); } });
    this.prune(); n = this.n = this.x.length;
    // stops hang off the network: one walks to them, never through them
    this.makeStops(); const keep = this.stops.filter(s => { const l: Edge[] = []; for (let i = 0; i < n; i++) { const d = Math.hypot(this.x[i] - s.x, this.z[i] - s.z); if (d < 7 && this.open(this.x[i], this.z[i], s.x, s.z, 0.36)) l.push({ to: i, len: d, cross: -1, room: 0 }); } if (!l.length) return false; this.x.push(s.x); this.z.push(s.z); this.links.push(l); return true; });
    this.stops.length = 0; this.stops.push(...keep);
    const T = this.x.length; this.next = new Uint16Array(this.stops.length * T).fill(65535); this.far = new Float32Array(this.stops.length * T).fill(1e9); this.solve();
  }
  /** Drop yards and corners nobody can get to. */
  private prune() {
    const id = this.x.map(() => -1), todo = [this.near(PLAZA.x0 + 12, PLAZA.z1 - 2)]; id[todo[0]] = 0; while (todo.length) for (const e of this.links[todo.pop()!]) if (id[e.to] < 0) { id[e.to] = 0; todo.push(e.to); }
    let n = 0; for (let i = 0; i < id.length; i++) if (id[i] === 0) { id[i] = n; this.x[n] = this.x[i]; this.z[n] = this.z[i]; this.links[n++] = this.links[i]; }
    this.x.length = this.z.length = this.links.length = n; for (const l of this.links) for (const e of l) e.to = id[e.to];
  }
  get total() { return this.x.length; }

  /** Is there room for a circle here, off the road and out of the water? */
  private free(x: number, z: number, r: number) { if (onRoad(x, z) > -0.3 || z > TOWN_GATE.z - 1.6 || (z > -64.3 && Math.abs(x) > 5.4) || indoors(x, z)) return false; if (z < PROM.z0 - STAIR_RUN - 0.6 && !(Math.abs(x - PIER.x) < PIER.head.w / 2) && z < shoreZ(x) + 1.5) return false; const p = this.p; p.x = x; p.z = z; this.col.resolve(p, r); return p.x === x && p.z === z; }
  /** Can one walk straight from a to b? */
  open(ax: number, az: number, bx: number, bz: number, r: number): boolean {
    const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 0.3)), steps = Math.min(az, bz) < PROM.z0 + 1 || Math.hypot((ax + bx) / 2 - BANDSTAND.x, (az + bz) / 2 - BANDSTAND.z) < l / 2 + BANDSTAND.r + 1 || Math.max(az, bz) > -69; let y = steps ? floorAt(ax, az) : 0;
    for (let i = 0; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; if (!this.free(x, z, r)) return false; if (steps) { const h = floorAt(x, z); if (Math.abs(h - y) > 0.36) return false; y = h; } }
    return true;
  }
  private near(x: number, z: number) { let b = 0, d = 1e9; for (let i = 0; i < this.x.length; i++) { const e = Math.hypot(this.x[i] - x, this.z[i] - z); if (e < d) { d = e; b = i; } } return b; }

  private points() {
    const put = (x: number, z: number, gap: number) => { if (!this.free(x, z, CLEAR)) return; for (let i = 0; i < this.x.length; i++) if (Math.hypot(this.x[i] - x, this.z[i] - z) < gap) return; this.x.push(x); this.z.push(z); };
    // both ends of every crossing first, so that they are exactly there
    const e = RING[0].half + 0.75; for (const c of CROSSINGS) for (const o of [-1.1, 1.1]) for (const s of [-1, 1]) put(c.x + (c.alongZ ? o : s * e), c.z + (c.alongZ ? s * e : o), 0.5);
    for (const s of STAIRS) for (const o of [-0.7, 0.7]) { put(s + o, PROM.z0 + 1.2, 1); put(s + o, PROM.z0 - STAIR_RUN - 0.8, 1); }
    for (let z = PROM.z0 + 1; z > PIER.z1 - 8; z -= 6) for (const o of [-0.65, 0.65]) put(PIER.x + o, z, 1); for (const o of [-3.8, -1.6, 1.6, 3.8]) for (const z of [-198, -202.6]) put(PIER.x + o, z, 1);
    // walks beside the road, just off the kerb line, then the open places on a loose grid
    const grid = (x0: number, x1: number, z0: number, z1: number, step: number, gap: number) => { for (let j = 0, z = z1; z >= z0; z -= step, j++) for (let x = x0 + (x1 - x0 > step ? (j % 2) * step * 0.5 : 0); x <= x1; x += step) put(x, z, gap); };
    for (const z of [BLOCK.z1 - 1, BLOCK.z0 + 1, BLOCK.z0 + 0.12, -68.25, PROM.z1 - 2.9, PROM.z1 - 4.6]) grid(-70, 70, z, z, 5, 3); for (const x of [BLOCK.x0 + 1.2, BLOCK.x1 - 1.2, -70.1, 70.1]) grid(x, x, -135, -69, 5, 3);
    for (const z of [-93.6, -90.4]) grid(-61, 61, z, z, 4, 2.4);
    grid(PLAZA.x0, PLAZA.x1, PLAZA.z0, PLAZA.z1, 2.9, 2.1); grid(-60, 60, -119.5, -78, 3.4, 2.9); grid(-60, 60, -129, -118, 2.4, 2.6);
    grid(-70, 70, -166, PROM.z0 - 4, 7, 5);
  }

  private makeStops() {
    let g = 0; const S = this.stops, add = (kind: StopKind, x: number, z: number, yaw: number, seat?: Stop['seat']) => S.push({ kind, group: g, x, z, yaw, seat });
    // a bench faces its own +Z, a person looks along -Z
    for (const i of ITEMS) if (i.kind === 'bench') { const sn = Math.sin(i.rot), cs = Math.cos(i.rot), yaw = i.rot + Math.PI; for (const o of [-0.44, 0.44]) { const x = i.x + cs * o, z = i.z - sn * o; add('bench', x + sn * 0.8, z + cs * 0.8, yaw, { x, z, yaw }); } g++; }
    for (const s of STALLS) { const f = s.z < -84 ? -1 : 1; for (const o of [-0.7, 0.7]) add('stall', s.x + o, s.z + f * 1.25, f > 0 ? 0 : Math.PI); g++; add('keeper', s.x + 0.2, s.z - f * 1.3, f > 0 ? Math.PI : 0); g++; }
    for (const i of ITEMS) if (i.kind === 'cart') { const sn = Math.sin(i.rot), cs = Math.cos(i.rot); add('stall', i.x + sn * 1.2, i.z + cs * 1.2, i.rot); g++; add('keeper', i.x - sn * 1.2, i.z - cs * 1.2, i.rot + Math.PI); g++; }
    for (const b of BUILDINGS) if (b.sign?.[0]) { // before the counter, which stands under the arch, and clear of the pots; the tea shop has stools there
      const s = b.face === 's' ? 1 : -1, arch = b.style === 'arcade', z = b.z + s * (arch ? 1.18 - ARCADE : 1.0), x = [0.16, -0.16, 0, 0.3, -0.3].map(k => b.x + b.w * k).find(x => this.reach(x, z) >= 0 && !ITEMS.some(i => i.kind === 'pots' && Math.hypot(i.x - x, i.z - z) < 1.3)); if (x === undefined || (arch && b.trade === 'tea')) continue; add('window', x, z, s > 0 ? 0 : Math.PI); g++; }
    for (let x = -62; x <= 62; x += 15.5) { add('view', x, PROM.z0 + 0.62, 0); g++; }
    for (const [x, z, yaw] of [[PIER.x - 3, -204.2, 0.1], [PIER.x + 3.2, -204.2, -0.1], [PIER.x + 4.7, -200, -Math.PI / 2], [PIER.x - 4.7, -199.4, Math.PI / 2], [PIER.x + 1.05, -180, -Math.PI / 2], [PIER.x - 1.05, -164, Math.PI / 2]]) { add('view', x, z, yaw); g++; }
    for (const x of [-52, -24, -9, 19, 41]) { add('view', x, shoreZ(x) + 2.2, 0); g++; }
    for (const a of [0.4, 2.2, 3.7, 5.4]) { const r = FOUNTAIN.r + 0.75; add('view', FOUNTAIN.x + Math.sin(a) * r, FOUNTAIN.z + Math.cos(a) * r, a); g++; }
    add('view', BIG_TREE.x + 2.9, BIG_TREE.z + 1, Math.PI / 2); g++;
    // little groups talking, three to a spot, wherever there is room for them
    const spots: [number, number][] = []; for (let k = 0; k < 4; k++) for (let i = 0; i < this.n; i++) {
      const x = this.x[i] + (k % 2) * 1.3, z = this.z[i] + (k > 1 ? 1.3 : 0); if (z < PROM.z0 - 14 || CROSSINGS.some(c => Math.hypot(c.x - x, c.z - z) < 7) || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 17) || !this.free(x, z, 1.2)) continue;
      if (S.some(s => Math.hypot(s.x - x, s.z - z) < 1.7)) continue; spots.push([x, z]); const t = i * 1.7; for (let j = 0; j < 3; j++) { const a = t + j * 2.0944; add('talk', x + Math.sin(a) * 0.62, z + Math.cos(a) * 0.62, a); } g++;
    }
  }

  /** Shortest way to every stop from everywhere. Crossing a road counts a little extra. */
  private solve() {
    const T = this.total, done = new Uint8Array(T), heap: number[] = [], key: number[] = [];
    const push = (v: number, k: number) => { let i = heap.length; heap.push(v); key.push(k); while (i) { const p = (i - 1) >> 1; if (key[p] <= k) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = v; key[i] = k; };
    const pop = () => { const v = heap[0], l = heap.pop()!, k = key.pop()!; if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && key[c + 1] < key[c]) c++; if (key[c] >= k) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } heap[i] = l; key[i] = k; } return v; };
    for (let s = 0; s < this.stops.length; s++) {
      const o = s * T, me = this.n + s; done.fill(0); this.far[o + me] = 0; push(me, 0);
      while (heap.length) { const v = pop(); if (done[v]) continue; done[v] = 1; const d = this.far[o + v]; for (const e of this.links[v]) { const c = d + e.len + (e.cross < 0 ? 0 : 4); if (c < this.far[o + e.to]) { this.far[o + e.to] = c; this.next[o + e.to] = v; push(e.to, c); } } }
    }
    // from a stop one first steps back onto the network
    for (let a = 0; a < this.stops.length; a++) for (let s = 0; s < this.stops.length; s++) if (a !== s) for (const e of this.links[this.n + a]) { const c = e.len + this.far[s * T + e.to]; if (c < this.far[s * T + this.n + a]) { this.far[s * T + this.n + a] = c; this.next[s * T + this.n + a] = e.to; } }
  }
  /** Next node on the way from `node` to stop `s`; -1 when there is none. */
  step(node: number, s: number) { const v = this.next[s * this.total + node]; return v === 65535 ? -1 : v; }
  dist(node: number, s: number) { return this.far[s * this.total + node]; }
  /** The link from a to b. Links to a stop are kept with the stop. */
  private link(a: number, b: number): Edge { const stop = b >= this.n, l = this.links[stop ? b : a], t = stop ? a : b; for (let i = 0; i < l.length; i++) if (l[i].to === t) return l[i]; return l[0]; }
  edge(a: number, b: number): Edge {
    const e = this.link(a, b); if (e.room < 0) { const ax = this.x[a], az = this.z[a], bx = this.x[b], bz = this.z[b], rx = -(bz - az) / e.len, rz = (bx - ax) / e.len; e.room = 0; for (let i = 1; i <= 3; i++) { const o = i * 0.35; if (!this.open(ax + rx * o, az + rz * o, bx + rx * o, bz + rz * o, 0.34)) break; e.room = o; } }
    return e;
  }
  /** How many links are shut by things left about, such as a parked car. */ shut = 0;
  /** Look again at every link close to one of these. */
  close(things: readonly { x: number; z: number }[]) {
    this.shut = 0; for (let i = 0; i < this.total; i++) for (const e of this.links[i]) {
      let hit = false; const ax = this.x[i], az = this.z[i], dx = this.x[e.to] - ax, dz = this.z[e.to] - az; for (const t of things) { const u = Math.min(1, Math.max(0, ((t.x - ax) * dx + (t.z - az) * dz) / (e.len * e.len))); if (Math.hypot(t.x - ax - dx * u, t.z - az - dz * u) > 3.2) continue; for (let k = 0; k <= e.len / 0.3 && !hit; k++) { const p = this.p, q = (k * 0.3) / e.len, x = ax + dx * q, z = az + dz * q; p.x = x; p.z = z; this.col.resolve(p, 0.26); hit = p.x !== x || p.z !== z; } }
      e.shut = hit; if (hit) this.shut++;
    }
  }
  /** Is the usual way from a node to a stop free of such things? */
  usable(node: number, s: number) { if (!this.shut) return true; const goal = this.n + s; for (let v = node, k = 0; v !== goal && k < 400; k++) { const t = this.step(v, s); if (t < 0 || this.link(v, t).shut) return false; v = t; } return true; }
  /** Closest way point one can walk straight to. */
  reach(x: number, z: number) { let b = -1, d = 1e9; for (let i = 0; i < this.n; i++) { const e = Math.hypot(this.x[i] - x, this.z[i] - z); if (e < d && e < 9 && this.open(x, z, this.x[i], this.z[i], 0.2)) { d = e; b = i; } } return b; }
}
/** Push a point off the ring road, to the side it came from. */
export function offRoad(p: { x: number; z: number }, room: number) {
  for (const r of RING) {
    const w = r.axis === 'x', a = w ? p.z : p.x, l = w ? p.x : p.z, e = w ? 0 : r.half, side = r.half - Math.abs(a - r.c), m = Math.min(l - r.a, r.b - l) + e; if (Math.min(side, m) <= -room) continue;
    if (side <= m) { const v = r.c + (a < r.c ? -1 : 1) * (r.half + room); if (w) p.z = v; else p.x = v; } else { const v = l - r.a < r.b - l ? r.a - e - room : r.b + e + room; if (w) p.x = v; else p.z = v; }
  }
}
