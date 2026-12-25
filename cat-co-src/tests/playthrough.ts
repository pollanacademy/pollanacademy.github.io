/** A bot plays the real rules from a fresh start: `node tests/playthrough.ts`. Shows pacing and proves no dead ends. */
import { SOLID } from './solid.ts';
import { CLEAR_AT, STATS, TOOL_SHAPE, UPGRADE_IDS } from '../src/core/config.ts';
import { Collision } from '../src/core/collide.ts';
import { CutMask } from '../src/core/cutmask.ts';
import * as eco from '../src/core/economy.ts';
import { AREAS, STATIONS, WORLD, areaAt } from '../src/core/layout.ts';
import { Player } from '../src/core/player.ts';

const m = new CutMask(), s = eco.newState(), col = new Collision(SOLID), pl = new Player(col), DT = 1 / 15;
AREAS.forEach((a, i) => (m.allowed[i] = a.price === 0));
const G = 0.5, W = Math.round((WORLD.x1 - WORLD.x0) / G), H = Math.round((WORLD.z1 - WORLD.z0) / G);
let free = new Uint8Array(W * H);
const cx = (k: number) => WORLD.x0 + ((k % W) + 0.5) * G, cz = (k: number) => WORLD.z0 + (Math.floor(k / W) + 0.5) * G;
const idx = (x: number, z: number) => Math.min(H - 1, Math.max(0, Math.floor((z - WORLD.z0) / G))) * W + Math.min(W - 1, Math.max(0, Math.floor((x - WORLD.x0) / G)));
const remap = () => { for (let k = 0; k < W * H; k++) { const p = { x: cx(k), z: cz(k) }; col.resolve(p, 0.34); free[k] = Math.hypot(p.x - cx(k), p.z - cz(k)) < 0.02 ? 1 : 0; } };
remap();
const dist = new Int32Array(W * H);
function flood(from: number) {
  dist.fill(-1); dist[from] = 0; const q = [from];
  if (!free[from]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const n = from + j * W + i; if (free[n] && dist[n] < 0) { dist[n] = 1; q.push(n); } }
  for (let h = 0; h < q.length; h++) { const k = q[h]; for (const d of [1, -1, W, -W]) { const n = k + d; if (n >= 0 && n < W * H && free[n] && dist[n] < 0) { dist[n] = dist[k] + 1; q.push(n); } } }
}
let t = 0, trips = 0;
const log = (e: string) => console.log(`${String(Math.floor(t / 60)).padStart(3)}:${String(Math.floor(t % 60)).padStart(2, '0')}  ${e.padEnd(34)} money ${s.money}  lv ${UPGRADE_IDS.map(i => s.levels[i]).join('/')}  ${AREAS.map(a => a.id + ' ' + Math.round(100 * m.progress(a.id)) + '%').join(' ')}`);
let load = 0, wasted = 0, stuck = false; // time the bot spends in small circles, which a person would not
const trail: number[] = [];
function step(tx: number, tz: number, cut: boolean) {
  const want = Math.atan2(-(tx - pl.pos.x), -(tz - pl.pos.z));
  let d = want - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  pl.yaw += Math.max(-3 * DT, Math.min(3 * DT, d)); // a relaxed human turning speed
  const b0 = { x: 0, z: 0 }; pl.bar(s, b0);
  pl.move(DT, 0, Math.abs(d) > 1.2 ? 0.15 : 1, !cut, cut, load, s);
  const b = { x: 0, z: 0 }; pl.bar(s, b); load = 0;
  if (cut) { const r = m.cut(b0.x, b0.z, b.x, b.z, pl.yaw, STATS.width[s.levels.width] / 2, TOOL_SHAPE[s.tool].depth, STATS.speed[s.levels.speed], DT, s.capacity - s.bag); eco.collect(s, r.byArea); load = r.load; }
  t += DT;
  trail.push(pl.pos.x, pl.pos.z); if (trail.length > 160) trail.splice(0, 2);
  stuck = load < 0.02 && trail.length >= 160 && Math.hypot(pl.pos.x - trail[0], pl.pos.z - trail[1]) < 1.5;
  if (stuck) wasted += DT;
}
function go(x: number, z: number, cut: boolean, near = 0.8, maxT = 60, stop = () => false) {
  flood(idx(x, z)); const end = t + maxT;
  while (Math.hypot(pl.pos.x - x, pl.pos.z - z) > near && t < end && !stop()) {
    if (cut && eco.isFull(s)) return;
    if (stuck) { // turn round and walk off a little, as a person would
      stuck = false; trail.length = 0; const a = pl.yaw + 2.2;
      for (let i = 0; i < 24; i++) step(pl.pos.x - Math.sin(a) * 3, pl.pos.z - Math.cos(a) * 3, cut);
      if (cut) return;
    }
    let k = idx(pl.pos.x, pl.pos.z), best = k;
    for (let n = 0; n < 3; n++) for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) if (dist[k + d] >= 0 && (dist[best] < 0 || dist[k + d] < dist[best])) best = k = k + d;
    if (dist[best] <= 1) step(x, z, cut); else step(cx(best), cz(best), cut);
  }
}
const bad = new Map<number, number>();
function nextTarget() {
  flood(idx(pl.pos.x, pl.pos.z)); const fx = -Math.sin(pl.yaw), fz = -Math.cos(pl.yaw); let bk = -1, bs = 1e9;
  for (let k = 0; k < W * H; k++) {
    if (dist[k] < 0 || (bad.get(k) ?? 0) > 1) continue; const a = areaAt(cx(k), cz(k)); if (!a || !s.unlocked[a.id] || m.progress(a.id) > CLEAR_AT + 0.005 || m.heightFrac(cx(k), cz(k)) < 0.2) continue;
    const dx = cx(k) - pl.pos.x, dz = cz(k) - pl.pos.z, d = Math.hypot(dx, dz) || 1, sc = dist[k] * G + (d < 1.6 ? 3 : 0) - 2.2 * ((dx * fx + dz * fz) / d) - a.value * 4;
    if (sc < bs) { bs = sc; bk = k; }
  }
  return bk;
}
const next = () => AREAS.find(a => !s.unlocked[a.id]);
let retry = 0;
let told = false;
const once = new Set<string>();
while (t < 6 * 3600) {
  for (const a of AREAS) if (m.progress(a.id) >= CLEAR_AT && !s.cleared[a.id]) { eco.clearBonus(s, a.id); once.add(a.id); log(`CLEARED ${a.id} (time ${s.rounds[a.id] + 1})`); }
  if (once.size === 4 && UPGRADE_IDS.every(i => eco.priceOf(s, i) === null)) break;
  if (AREAS.every(a => !s.unlocked[a.id] || s.cleared[a.id]) && s.bag < 0.5) { // everything open is finished: grow the best one back
    const a = [...AREAS].filter(a => s.unlocked[a.id]).sort((a, b) => b.value * (1 + s.rounds[b.id] * 0) - a.value)[0];
    eco.regrow(s, a.id); m.regrow(a.id, 0.1); for (let i = 0; i < 40; i++) m.tick(0.06); t += 9; bad.clear(); retry = 0;
  }
  if (once.size === 4 && !told) { told = true; log('ALL FOUR AREAS FINISHED'); }
  let k = eco.isFull(s) ? -1 : nextTarget();
  if (k < 0 && !eco.isFull(s) && retry++ < 400) { bad.clear(); k = nextTarget(); }
  if (k >= 0) { bad.set(k, (bad.get(k) ?? 0) + 1); go(cx(k), cz(k), true, 0.35, 8, () => m.heightFrac(cx(k), cz(k)) < 0.15); if (!eco.isFull(s)) continue; }
  if (s.bag < 0.5 && k < 0) { log('nothing left to do'); break; }
  go(STATIONS.sell.at.x, STATIONS.sell.at.z, false); eco.sell(s); trips++;
  const n = next();
  // spend like a person: upgrades up to half the next gate's price, then save for the gate
  let bought = '', cheapest: (typeof UPGRADE_IDS)[number] | undefined;
  for (;;) {
    cheapest = [...UPGRADE_IDS].filter(i => eco.priceOf(s, i) !== null).sort((a, b) => eco.priceOf(s, a)! - eco.priceOf(s, b)!)[0];
    if (!cheapest || eco.priceOf(s, cheapest)! > s.money || (n && eco.priceOf(s, cheapest)! > n.price * 0.5)) break;
    if (!bought) go(STATIONS.shop.at.x, STATIONS.shop.at.z, false);
    eco.buy(s, cheapest); bought += cheapest[0]; t += 2;
  }
  if (bought) log(`buy ${bought}`);
  if (n && s.money >= n.price) { go(n.gate!.x, n.gate!.z, false, 2.4); eco.unlock(s, n.id); col.openGate(n.id); m.allowed[AREAS.indexOf(n)] = true; remap(); bad.clear(); log(`UNLOCK ${n.id}`); }
}
log(`END after ${trips} trips`);
console.log(`about ${((t - wasted) / 60).toFixed(0)} minutes of real play, ${(wasted / 60).toFixed(0)} spent stuck`);
