/** The map on the phone: north up, drag and zoom, a tap sets the way there. Drawn from the same plan as the round map. */
import type { GameApi } from '../../core/types.ts';
import { spotsOf, type MapSpot } from '../../core/link.ts';
import { ISLAND } from '../../core/config.ts';
import { floorAt } from '../../core/ground.ts';
import { BUILDINGS, PIER, SEA_Y, TOWN, shoreZ } from '../../core/town.ts';
import { BOUNDS } from '../../island/plan.ts';
import { door } from '../../core/jobs.ts';
import { hence, SEAT } from '../hudmap.ts';
import type { MapSource } from '../hudmap.ts';
import { ISLAND_MAP } from '../islandmap.ts';
import { TOWN_MAP } from '../townmap.ts';

export const TINT: Record<MapSpot['kind'], string> = { place: '#e9efe9', food: '#f2a25c', shop: '#79b8e8', home: '#8fd49a', work: '#f0bf4c', vehicle: '#ffffff' };
const NIGHT = '#0f1614', GOLD = '#f0bf4c';
/** What the map shows, how far it reaches, and where one may go on foot. */
interface World { source: MapSource; x0: number; x1: number; z0: number; z1: number; open(x: number, z: number): boolean }
const town = (x: number, z: number) => Math.abs(x) <= 72 && z <= -57.6 && (z >= shoreZ(x) + 1 || (Math.abs(x - PIER.x) < (z < PIER.head.z0 ? PIER.head.w / 2 : PIER.w / 2) - 0.4 && z > PIER.head.z1 + 0.6));
const TOWNSIDE: World = { source: TOWN_MAP, x0: TOWN.x0 - 14, x1: TOWN.x1 + 14, z0: PIER.head.z1 - 14, z1: TOWN.z1 + 4, open: town }, ISLE: World = { source: ISLAND_MAP, ...BOUNDS, open: (x, z) => (z < -56 && Math.abs(x) < 76 && z > -215 ? town(x, z) || Math.abs(x) > 72 : floorAt(x, z) > SEA_Y + 0.4) };
let WORLD = TOWNSIDE;
/** What stands before others when names would lie on top of each other. */
const RANK: MapSpot['kind'][] = ['vehicle', 'work', 'place', 'home', 'food', 'shop'];

export class MapView {
  readonly cv = document.createElement('canvas'); private g = this.cv.getContext('2d')!;
  private x = 0; private z = -110; private k = 3; private w = 0; private h = 0; private fitted = false; private follow = true;
  private fingers = new Map<number, { x: number; y: number }>(); private moved = 0; private base: { cv: HTMLCanvasElement; x: number; z: number; w: number; h: number; k: number } | null = null; private seen = '';
  private api: GameApi; private name: (s: MapSpot) => string; private pick: (at: { x: number; z: number }, s: MapSpot | null) => void;
  filter: MapSpot['kind'] | null = null;
  constructor(api: GameApi, name: (s: MapSpot) => string, pick: (at: { x: number; z: number }, s: MapSpot | null) => void) {
    WORLD = ISLAND.on ? ISLE : TOWNSIDE; this.api = api; this.name = name; this.pick = pick; const c = this.cv; c.className = 'pmap-map'; c.tabIndex = -1;
    c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { /* already gone */ } if (!this.fingers.size) this.moved = 0; this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    c.addEventListener('pointermove', e => {
      const f = this.fingers.get(e.pointerId); if (!f) return; const other = [...this.fingers.entries()].find(([i]) => i !== e.pointerId)?.[1], q = this.k * this.shrink;
      if (other) { const was = Math.hypot(f.x - other.x, f.y - other.y), now = Math.hypot(e.clientX - other.x, e.clientY - other.y), r = c.getBoundingClientRect(); this.moved = 99; if (was > 8 && now > 8) this.zoom(now / was, (e.clientX + other.x) / 2 - r.left, (e.clientY + other.y) / 2 - r.top); }
      else { this.moved += Math.hypot(e.clientX - f.x, e.clientY - f.y); if (this.moved > 6) { this.follow = false; this.x -= (e.clientX - f.x) / q; this.z -= (e.clientY - f.y) / q; this.keep(); } }
      f.x = e.clientX; f.y = e.clientY;
    });
    const up = (e: PointerEvent, ok: boolean) => { if (!this.fingers.delete(e.pointerId)) return; if (ok && !this.fingers.size && this.moved <= 6) { const r = c.getBoundingClientRect(); this.tap((e.clientX - r.left) / this.shrink, (e.clientY - r.top) / this.shrink); } };
    c.addEventListener('pointerup', e => up(e, true)); c.addEventListener('pointercancel', e => up(e, false));
    c.addEventListener('wheel', e => { e.preventDefault(); const r = c.getBoundingClientRect(); this.zoom(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  }
  /** Drawn while the phone slides in, so the box on the screen may differ from the box in the page. */
  private get shrink() { return this.cv.offsetWidth ? this.cv.getBoundingClientRect().width / this.cv.offsetWidth || 1 : 1; }
  private keep() { const mx = this.w / 2 / this.k, mz = this.h / 2 / this.k, lim = (v: number, a: number, b: number, m: number) => (b - a < 2 * m ? (a + b) / 2 : Math.min(b - m, Math.max(a + m, v))); this.x = lim(this.x, WORLD.x0, WORLD.x1, mx); this.z = lim(this.z, WORLD.z0, WORLD.z1, mz); }
  private least() { return Math.max(this.w / (WORLD.x1 - WORLD.x0), Math.min(this.h / (WORLD.z1 - WORLD.z0), 3)); }
  zoom(f: number, px = this.w / 2, py = this.h / 2): void { const wx = this.x + (px - this.w / 2) / this.k, wz = this.z + (py - this.h / 2) / this.k; this.k = Math.min(16, Math.max(this.least(), this.k * f)); if (px !== this.w / 2 || py !== this.h / 2) this.follow = false; this.x = wx - (px - this.w / 2) / this.k; this.z = wz - (py - this.h / 2) / this.k; this.keep(); }
  centre(): void { this.follow = true; }
  pan(dx: number, dz: number): void { this.follow = false; this.x += dx * 40 / this.k; this.z += dz * 40 / this.k; this.keep(); }
  /** Brings a place into view. */
  /** The whole way at once: the player, the line and where it ends. */
  frame(p: { x: number; z: number }): void {
    const all = [this.api.link.at(), p, ...(this.api.route() ?? [])], xs = all.map(o => o.x), zs = all.map(o => o.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); if (!this.w) return this.look(p);
    this.follow = false; this.k = Math.max(this.least(), Math.min(3.1, (this.w - 124) / Math.max(1, x1 - x0), (this.h - 84) / Math.max(1, z1 - z0))); this.x = (x0 + x1) / 2 + 26 / this.k; /* clear of the buttons on the right */ this.z = (z0 + z1) / 2; this.keep();
  }
  look(p: { x: number; z: number }): void { this.follow = false; this.x = p.x; this.z = p.z; this.keep(); }
  /** Far out the town is one name; close by it is its streets and doors. */
  private spots() { const far = WORLD === ISLE && this.k < 1; return spotsOf(this.api.state).filter(s => (!this.filter || s.kind === this.filter || s.kind === 'vehicle') && (s.kind === 'vehicle' || (s.id === 'isle:town' ? far : !far || s.id.startsWith('isle:')))); }
  private tap(px: number, py: number): void {
    const x = this.x + (px - this.w / 2) / this.k, z = this.z + (py - this.h / 2) / this.k, mate = (this.api.company?.dots() ?? []).find(o => Math.hypot(o.x - x, o.z - z) * this.k < 22); if (mate) return this.api.company!.aim(mate.seat);
    const near = this.spots().filter(s => !s.bare && (this.k > 3.4 || !['shop', 'food'].includes(s.kind) || this.filter)).map(s => ({ s, d: Math.hypot(s.x - x, s.z - z) * this.k })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 20) return this.pick(near.s, near.s);
    const i = BUILDINGS.findIndex(b => Math.abs(x - b.x) < b.w / 2 && (b.face === 's' ? z < b.z && z > b.z - b.d : z > b.z && z < b.z + b.d)); if (i >= 0) { const d = door(i); return this.pick(d, this.spots().find(s => s.id === BUILDINGS[i].id) ?? null); }
    if (WORLD.open(x, z)) this.pick({ x, z }, null);
  }
  /** The ground, drawn once for a good piece round the window and again only when one has moved or zoomed out of it. */
  private sheet(dpr: number) {
    const b = this.base, hw = this.w / 2 / this.k, hh = this.h / 2 / this.k, x0 = Math.max(WORLD.x0, this.x - hw), x1 = Math.min(WORLD.x1, this.x + hw), z0 = Math.max(WORLD.z0, this.z - hh), z1 = Math.min(WORLD.z1, this.z + hh);
    if (b && b.x <= x0 + 0.01 && b.z <= z0 + 0.01 && b.x + b.w >= x1 - 0.01 && b.z + b.h >= z1 - 0.01 && this.k / b.k < 1.5 && this.k / b.k > 0.4) return b;
    const x = Math.max(WORLD.x0, x0 - hw), z = Math.max(WORLD.z0, z0 - hh), w = Math.min(WORLD.x1, x1 + hw) - x, h = Math.min(WORLD.z1, z1 + hh) - z, D = Math.min(this.k * dpr * 1.15, 2600 / Math.max(w, h)), cv = b?.cv ?? document.createElement('canvas'), q = cv.getContext('2d')!;
    cv.width = Math.ceil(w * D); cv.height = Math.ceil(h * D); q.fillStyle = WORLD.source.ground; q.fillRect(0, 0, cv.width, cv.height); q.setTransform(D, 0, 0, D, -x * D, -z * D); WORLD.source.paint(q, { x0: x, z0: z, x1: x + w, z1: z + h }); return (this.base = { cv, x, z, w: cv.width / D, h: cv.height / D, k: this.k });
  }
  draw(): void {
    const c = this.cv, dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, me = this.api.link.at(), way = this.api.route(), t = this.api.target(), friends = this.api.company?.dots() ?? []; if (!w || !h) return;
    if (w !== this.w || h !== this.h) { this.w = w; this.h = h; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); if (!this.fitted) { this.fitted = true; this.k = Math.max(this.least(), 3.1); } this.k = Math.max(this.k, this.least()); this.keep(); this.seen = ''; }
    if (this.follow) { this.x = me.x; this.z = me.z; this.keep(); }
    const now = [this.x, this.z, this.k, me.x, me.z, me.face, t?.x, t?.z, t?.left, way?.length, this.filter, ...friends.flatMap(o => [o.x, o.z, o.name])].map(v => (typeof v === 'number' ? v.toFixed(2) : v)).join(); if (now === this.seen) return; this.seen = now;
    const g = this.g, X = (x: number) => (x - this.x) * this.k + w / 2, Z = (z: number) => (z - this.z) * this.k + h / 2; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = this.sheet(dpr); g.fillStyle = WORLD.source.ground; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(b.cv, X(b.x), Z(b.z), b.w * this.k, b.h * this.k);
    if (way && way.length > 1) { // the way: solid on the road or the pavement, dotted where one leaves the vehicle
      const l = hence(way, me.x, me.z), cut = l.findIndex(p => p.foot), run = (p: typeof l, dash: boolean) => { if (p.length < 2) return; for (const [c, q] of [[NIGHT, 7.5], [GOLD, 4.2]] as const) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = g.lineJoin = 'round'; g.setLineDash(dash ? [0.1, 8] : []); g.beginPath(); p.forEach((o, i) => (i ? g.lineTo(X(o.x), Z(o.z)) : g.moveTo(X(o.x), Z(o.z)))); g.stroke(); } g.setLineDash([]); };
      if (cut < 0) run(l, false); else { run(l.slice(0, cut + 1), false); run(l.slice(cut), true); }
    }
    const list = this.spots().filter(s => Math.abs(X(s.x) - w / 2) < w / 2 + 30 && Math.abs(Z(s.z) - h / 2) < h / 2 + 30).sort((a, b) => RANK.indexOf(a.kind) - RANK.indexOf(b.kind) || Number(!!b.main) - Number(!!a.main)), taken: number[][] = [[X(me.x) - 12, Z(me.z) - 12, X(me.x) + 12, Z(me.z) + 12], [w - 60, h - 160, w, h], ...(t ? [[X(t.x) - 11, Z(t.z) - 30, X(t.x) + 11, Z(t.z)]] : [])]; // the player, the buttons in the corner, and the pin
    const small = (s: MapSpot) => this.k <= 3.4 && (s.kind === 'shop' || s.kind === 'food') && !this.filter; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const s of list) { if (small(s) || s.bare) continue; const x = X(s.x), z = Z(s.z), r = s.kind === 'vehicle' || s.kind === 'work' ? 6 : 4.5; g.beginPath(); g.arc(x, z, r + 1.8, 0, 7); g.fillStyle = NIGHT; g.fill(); g.beginPath(); g.arc(x, z, r, 0, 7); g.fillStyle = TINT[s.kind]; g.fill(); if (s.kind === 'vehicle') { g.beginPath(); g.arc(x, z, 2.4, 0, 7); g.fillStyle = NIGHT; g.fill(); } taken.push([x - r, z - r, x + r, z + r]); }
    g.lineJoin = 'round'; for (const s of list) {
      if (small(s) || (s.kind !== 'place' && s.kind !== 'work' && s.kind !== 'vehicle' && this.k < 5 && !this.filter)) continue; const dot = X(s.x), z = Z(s.z), big = s.kind === 'place'; if (dot < 2 || dot > w - 2 || z < 2 || z > h - 2) continue; g.font = `${big ? 700 : 500} ${s.main && this.k < 1 ? 13.5 : big ? 12.5 : 11.5}px 'Be Vietnam Pro', system-ui, sans-serif`; const n = this.name(s), l = g.measureText(n).width / 2 + 2, free = (x: number, y: number) => y > 9 && y < h - 9 && !taken.some(b => x + l > b[0] && x - l < b[2] && y + 7 > b[1] && y - 7 < b[3]), ys = (s.bare ? [z, z + 15, z - 15, z + 28, z - 28] : [z + 15, z - 15, z + 24, ...(big ? [z - 30, z - 40] : [])]); let x = Math.min(w - l - 3, Math.max(l + 3, dot)), y = ys.find(y => free(x, y)); if (y === undefined && s.main) { x = Math.min(x, w - 62 - l); y = ys.find(y => free(x, y)); } if (y === undefined) continue; // beside the buttons if need be
      taken.push([x - l, y - 7, x + l, y + 7]); g.strokeStyle = 'rgb(15 22 20 / .85)'; g.lineWidth = 3.4; g.strokeText(n, x, y); g.fillStyle = s.soon ? '#a9b5b0' : '#fff'; g.fillText(n, x, y);
    }
    for (const o of friends) { const x = Math.min(w - 9, Math.max(9, X(o.x))), z = Math.min(h - 9, Math.max(9, Z(o.z))); g.beginPath(); g.arc(x, z, 9, 0, 7); g.fillStyle = NIGHT; g.fill(); g.beginPath(); g.arc(x, z, 7, 0, 7); g.fillStyle = SEAT[o.seat]; g.fill(); g.font = "700 12.5px 'Be Vietnam Pro', system-ui, sans-serif"; g.strokeStyle = 'rgb(15 22 20 / .85)'; g.lineWidth = 3.4; const l = g.measureText(o.name).width / 2 + 3, a = Math.min(w - l, Math.max(l, x)), b = z < 24 ? z + 17 : z - 17; g.strokeText(o.name, a, b); g.fillStyle = '#fff'; g.fillText(o.name, a, b); }
    if (t) { const x = X(t.x), z = Z(t.z); g.beginPath(); g.moveTo(x, z); g.bezierCurveTo(x - 4, z - 8, x - 10, z - 11, x - 10, z - 19); g.arc(x, z - 19, 10, Math.PI, 0); g.bezierCurveTo(x + 10, z - 11, x + 4, z - 8, x, z); g.fillStyle = GOLD; g.strokeStyle = NIGHT; g.lineWidth = 2; g.stroke(); g.fill(); g.beginPath(); g.arc(x, z - 19, 3.6, 0, 7); g.fillStyle = NIGHT; g.fill(); }
    g.save(); g.translate(X(me.x), Z(me.z)); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fillStyle = 'rgb(255 255 255 / .2)'; g.fill(); g.rotate(-me.face); g.beginPath(); g.moveTo(0, -10); g.lineTo(7.5, 8); g.quadraticCurveTo(0, 3.6, -7.5, 8); g.closePath(); g.lineWidth = 3; g.strokeStyle = NIGHT; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore();
  }
}
