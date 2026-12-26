/**
 * Interface harness: a fake GameApi over a painted backdrop. URL options:
 * ?screen=loading|title|play|pause|shop|settings &from=pause &load=0..1 &lang= &money= &bag= &value= &cap= &lv=speed,width,storage,efficiency
 * &here=garden|orchard|pond|estate|none &p=0..1 &open=orchard,pond &cleared=garden &prompt=sell|shop|gate|regrow &area= &save &cut= &earned=
 * &all puts every vehicle of the price list on sale, drawn from the ones that are ready
 * &own=vario160:do,huracan:mars &out=huracan &drive=<km/h> (screen=dealer|garage, prompt=dealer|garage|ride)
 * &book=<0..1> fills the notebook that far, with &stamps= and &page=today|fish|vehicles|clothes|feats (screen=book)
 * &event=sold|full|unlock|clear|money|max|two &fatal=webgl|other &auto &dbg &sim (walking near things is simulated by keys 1-5)
 */
import { buyGear, newGear } from '../src/core/gear.ts';
import { newBank } from '../src/core/bank.ts';
import { newRecord } from '../src/police/rules.ts';
import { Book, claim, newBook, stamp } from '../src/core/book.ts';
import { goBy } from '../src/core/feats.ts';
import { FISH, STARS } from '../src/core/jobs.ts';
import { goalOf } from '../src/core/missions.ts';
import { newHomes } from '../src/home/home.ts';
import * as W from '../src/people/wardrobe.ts';
import { newWardrobe } from '../src/people/wardrobe.ts';
import { AREAS, AREA_BY_ID } from '../src/core/layout.ts';
import type { AreaId } from '../src/core/layout.ts';
import { CLEAR_BONUS, MAX_LEVEL, PRICES, STATS, UPGRADE_IDS, toolForWidth } from '../src/core/config.ts';
import type { UpgradeId } from '../src/core/config.ts';
import type { Turn } from '../src/core/route.ts';
import type { GameApi, GameState, Prompt, TownCard, Settings, UiScreen, VehicleShow } from '../src/core/types.ts';
import { Input } from '../src/input/index.ts';
import { Ui } from '../src/ui/index.ts';
import * as G from '../src/vehicles/garage.ts';
import type { VehicleId } from '../src/vehicles/types.ts';
import { BUILD } from '../src/vehicles/catalog.ts';

const q = new URLSearchParams(location.search);
if (q.has('all')) for (const { id, name, price, group } of G.LADDER) { const k = id as VehicleId, like = group === 'bike' || group === 'bicycle' ? 'vario160' : 'huracan'; G.VEHICLES[k] ??= { ...G.VEHICLES[like], id: k, name, price }; BUILD[k] ??= BUILD[like]; }
const canvas = document.getElementById('view') as HTMLCanvasElement;

function backdrop(): void {
  const W = canvas.width = innerWidth, H = canvas.height = innerHeight, c = canvas.getContext('2d')!;
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const g = c.createLinearGradient(0, 0, 0, H * 0.5);
  g.addColorStop(0, '#7fb0d8'); g.addColorStop(1, '#f4e6c0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = H * (0.36 + k * 0.03) + Math.sin(x / (90 - k * 20) + k * 2) * H * 0.04 + rnd() * H * 0.1, s = H * (0.02 + rnd() * 0.035);
    c.fillStyle = `hsl(${85 + rnd() * 35} ${28 + k * 6}% ${36 - k * 7 + rnd() * 14}%)`;
    c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
  }
  c.fillStyle = '#5d7a34'; c.fillRect(0, H * 0.47, W, H);
  for (let i = 0; i < 26000; i++) {
    const z = Math.pow(i / 26000, 1.7), x = rnd() * W, y = H * (0.47 + z * 0.62), h = H * (0.01 + z * 0.13) * (0.6 + rnd() * 0.6);
    c.strokeStyle = `hsl(${72 + rnd() * 36} ${38 + rnd() * 22}% ${22 + rnd() * 30}%)`; c.lineWidth = 0.7 + z * 2.6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rnd() - 0.5) * h * 0.3, y - h * 0.6, x + (rnd() - 0.3) * h * 0.5, y - h); c.stroke();
  }
}
backdrop(); addEventListener('resize', backdrop);

const lv = (q.get('lv') ?? '0,0,0,0').split(',').map(Number);
const list = (k: string) => (q.get(k) ?? '').split(',');
const rec = <T,>(f: (id: AreaId) => T) => Object.fromEntries(AREAS.map(a => [a.id, f(a.id)])) as Record<AreaId, T>;
const here = q.get('here') === 'none' ? null : ((q.get('here') ?? 'garden') as AreaId);
const fresh = (): GameState => ({ gear: newGear(),
  money: Number(q.get('money') ?? 0), bag: Number(q.get('bag') ?? 0), bagValue: Number(q.get('value') ?? q.get('bag') ?? 0), capacity: Number(q.get('cap') ?? STATS.storage[lv[2]]),
  levels: { speed: lv[0], width: lv[1], storage: lv[2], efficiency: lv[3] },
  unlocked: rec(id => id === 'garden' || list('open').includes(id)), cleared: rec(id => list('cleared').includes(id)),
  progress: rec(id => list('cleared').includes(id) ? 0.97 : id === here ? Number(q.get('p') ?? 0) : list('open').includes(id) ? 0.35 : 0),
  rounds: rec(() => 0), here, tool: toolForWidth(lv[1]), totalEarned: Number(q.get('earned') ?? 0), totalCut: Number(q.get('cut') ?? 0), town: { runs: 0, fish: {}, stars: [], fares: 0, happy: 0 },
  wardrobe: newWardrobe(), book: newBook(), bank: newBank(), police: newRecord(),
  home: newHomes(), garage: { owned: list('own').filter(Boolean).map(o => { const [id, paint] = o.split(':'); return { id: id as VehicleId, paint }; }), out: q.has('out') ? { id: q.get('out') as VehicleId, x: 0, z: 0, yaw: 0 } : null },
});
let state = fresh();
if (q.has('book')) {
  const k = Number(q.get('book')), s = state; FISH.slice(0, Math.round(k * FISH.length)).forEach((f, i) => { s.town.fish[f.id] = Math.ceil(400 / (i + 1) ** 1.7); s.book.best[f.id] = f.kg[1] * 0.9; }); s.book.stamps = Number(q.get('stamps') ?? 34); s.town.runs = s.town.fares = Math.round(k * 200);
  s.wardrobe.owned = W.RACKS.flatMap(r => r.items.filter(i => i.price).map(i => `${r.slot}:${i.id}`)).filter((_, i) => (i * 0.618) % 1 < k); const b = new Book(() => s, () => 20815); b.open(); const m = s.book.missions; b.add(m.day[0].id, goalOf(m.day[0])); b.add(m.day[1].id, goalOf(m.day[1]) * 0.6); b.add(m.week!.id, goalOf(m.week!, true) * 0.35); m.streak = Math.round(k * 7); s.book.life = { walk: k * 4e5, ride: k * 9e5, greet: k * 1800, rest: k * 5000, small: k * 600, week: k * 40, quick: k * 1500, perfect: k * 700, kilo: k * 4000, placed: k * 30 }; if (k > 0.5) { s.town.runs = 6400; s.book.marks = ['runs1', 'runs2', 'runs3', 'runs4', 'walk1', 'fares1', 'star1', 'star2'].map(x => `feat:${x}`); s.town.stars = STARS.map((_, i) => i); s.book.title = 'runs4'; } if (q.has('due')) m.due = { coins: 260, stamps: 2 };
}
const settings: Settings = { quality: 'auto', volume: 0.8, music: 0.5, voice: 0.8, subs: true, sensitivity: 1, autoCut: q.has('auto'), invertY: false, lang: 'vi', fov: 70, view: 'third', station: 'soft' };
const area = (q.get('area') ?? 'orchard') as AreaId;
const gate = (): Prompt => ({ kind: 'gate', area, price: AREA_BY_ID[area].price, canAfford: state.money >= AREA_BY_ID[area].price });
let kind = q.get('prompt');
const prompt = (): Prompt => kind === 'gate' ? gate() : kind === 'regrow' ? { kind, area: 'garden', gain: 1.35 } : kind === 'ride' ? { kind, id: (q.get('id') ?? 'vario160') as VehicleId } : kind === 'sell' || kind === 'shop' || kind === 'dealer' || kind === 'garage' ? { kind } : null;

/** ?town: standing on the plaza with things to do; &busy=door|drop with one in hand */
const at = { x: 6.2, z: -80.2, yaw: -0.35 };
const WAY = [[6.2, -80.2], [6.2, -74], [-24, -74], [-24, -101], [-20, -101], [-20, -108]].map(([x, z], i): Turn => (i === 3 ? { x, z, foot: true } : { x, z }));
const card = (): TownCard => {
  const row = (id: TownCard['rows'][number]['id'], x: number, z: number) => ({ id, x, z, dist: Math.hypot(x - at.x, z - at.z), turn: 0 }), busy = q.get('busy'), job = { to: Number(q.get('to') ?? 3), pay: 95, tip: 24 };
  return { carry: busy === 'door' ? job : null, fare: busy === 'drop' ? job : null, rows: busy ? [row(busy as 'door', -20, -108), row('stars', 0, -121)] : [row('parcel', 8.6, -85.6), row('fish', 34, -203.2), row('stars', 0, -121)], stars: 3, kinds: 2, level: 4 };
};
const input = new Input(canvas, document.getElementById('touch')!);
input.setAutoCut(settings.autoCut);
const log: string[] = []; let show: VehicleShow | null = null;
const go = (s: UiScreen) => { ui.show(s); input.setActive(s === 'play'); };
const api: GameApi = {
  get state() { return state; }, settings, hasSave: q.has('save'),
  get isTouch() { return input.isTouch; },
  buy(id: UpgradeId) {
    const l = state.levels[id];
    if (l >= MAX_LEVEL) { ui.denied('max'); return false; }
    if (state.money < PRICES[id][l]) { ui.denied('money'); return false; }
    state.money -= PRICES[id][l]; state.levels[id]++; state.capacity = STATS.storage[state.levels.storage]; state.tool = toolForWidth(state.levels.width);
    log.push(`buy ${id}`);
    return true;
  },
  buyGear(id) { const d = buyGear(state, id); if (d === 'money') ui.denied('money'); return d === 'ok'; },
  buyVehicle(id, paint) { const d = G.buyVehicle(state, id, paint); if (d === 'money') ui.denied('money'); log.push(`car ${id} ${d}`); return d === 'ok'; },
  plateOf: () => '64-K5 12345', sound() {},
  repaintVehicle(id, paint) { const d = G.repaint(state, id, paint); if (d === 'money') ui.denied('money'); log.push(`paint ${paint} ${d}`); return d === 'ok'; },
  takeOutVehicle: id => (log.push(`out ${id}`), G.takeOut(state.garage, id, { x: 0, z: 0, yaw: 0 })), storeVehicle: () => (log.push('store'), !!G.store(state.garage)), showVehicle(v) { show = v; }, leaveVehicle() { log.push('leave'); },
  setSetting(k, v) { settings[k] = v; if (k === 'sensitivity') input.setSensitivity(v as number); if (k === 'autoCut') input.setAutoCut(v as boolean); log.push(`set ${k}=${v}`); },
  resume() { log.push('resume'); go('play'); },
  openCloset() { log.push('closet'); go('closet'); }, showLook(look, turn) { log.push(look ? `look ${turn.toFixed(2)}` : 'look off'); }, aim: () => {}, openPhone: () => {}, link: { at: () => ({ x: 0, z: -76, face: 0 }), riding: () => false, job: () => null, photo() {}, aim() {}, zoom() {}, selfie() {}, pose() {}, shoot: () => Promise.resolve(null), station: 'bay' }, emote(id) { log.push(`emote ${id}`); },
  openBook() { log.push('book'); go('book'); }, claim: key => claim(state, key), stamp: key => stamp(state, key) === 'ok', goBy: id => goBy(state, id),
  atClothes: () => true, buyItem(slot, id) { const d = W.buy(state, slot, id); if (d === 'money') ui.denied('money'); log.push(`item ${id} ${d}`); return d === 'ok'; }, wearItem: (slot, id, c, t) => W.wear(state.wardrobe, slot, id, c, t) === 'ok', setBody: (b, k) => W.body(state.wardrobe, b, k) === 'ok',
  interact() {
    log.push('interact');
    const p = prompt();
    if (p?.kind === 'sell' && state.bag > 0) { const v = state.bagValue; state.money += v; state.totalEarned += v; ui.sold(state.bag, v); state.bag = state.bagValue = 0; }
    else if (p?.kind === 'shop') go('shop');
    else if (p?.kind === 'gate') { if (!p.canAfford) ui.denied('money'); else { state.money -= p.price; state.unlocked[area] = true; kind = null; ui.unlockedArea(area); } }
    else if (p?.kind === 'regrow') { state.progress.garden = 0; state.cleared.garden = false; kind = null; }
  },
  indoors: () => null, decor: null, arrange() {}, picture: () => null, place: () => (q.has('town') || q.has('drive') ? 'palmRoad' : null), town: () => (q.has('town') ? card() : null), at: () => ({ x: at.x, z: at.z, yaw: at.yaw, face: at.yaw, car: { x: -12, z: -81 } }), route: () => (q.has('way') ? WAY : null), target: () => null, account: q.has('acc') ? { line: () => q.get('acc') || 'Đăng nhập', open() { log.push('account'); }, locked: () => false } : null, spot: () => (q.has('spot') ? { x: Number(q.get('spot')!.split(',')[0]), y: Number(q.get('spot')!.split(',')[1]) } : null), enter() { log.push('enter'); go('play'); }, travel() {}, resetSave() { log.push('reset'); state = { ...fresh(), money: 0, bag: 0, bagValue: 0, levels: { speed: 0, width: 0, storage: 0, efficiency: 0 }, totalEarned: 0, totalCut: 0 }; },
};
input.setSensitivity(settings.sensitivity);
input.onRelease = () => { log.push('release'); ui.show('pause'); };
const ui = new Ui(document.getElementById('ui')!, api);

const sum = { yaw: 0, pitch: 0, x: 0, y: 0, cut: false, sprint: false, frames: 0 };
let last = performance.now(), dbg: HTMLElement | null = null;
if (q.has('dbg')) { dbg = document.createElement('div'); dbg.id = 'dbg'; document.body.append(dbg); }
const frame = (now: number) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const i = input.read();
  sum.yaw += i.lookX; sum.pitch += i.lookY; sum.x = i.moveX; sum.y = i.moveY; sum.cut = i.cut; sum.sprint = i.sprint; sum.frames++;
  if (i.interact) api.interact();
  if (q.has('sim') && i.cut && ui.screen === 'play') {
    const add = Math.min(state.capacity - state.bag, dt * 40);
    state.bag += add; state.bagValue += add; state.totalCut += add; if (state.here) state.progress[state.here] = Math.min(1, state.progress[state.here] + dt * 0.02);
    if (state.bag >= state.capacity) ui.bagFull();
  }
  ui.update(dt, prompt(), q.has('drive') ? { id: (q.get('id') ?? 'vario160') as VehicleId, speed: Number(q.get('drive')) / 3.6, reverse: q.has('rev') } : null);
  if (dbg) dbg.textContent = `move ${i.moveX.toFixed(2)},${i.moveY.toFixed(2)} yaw ${sum.yaw.toFixed(2)} pitch ${sum.pitch.toFixed(2)} cut ${i.cut} run ${i.sprint} touch ${input.isTouch} ${log.at(-1) ?? ''}`;
  requestAnimationFrame(frame);
};
addEventListener('keydown', e => { const k = { Digit1: 'sell', Digit2: 'shop', Digit3: 'gate', Digit4: 'regrow', Digit5: null }[e.code]; if (k !== undefined) kind = k; });

const screen = (q.get('screen') ?? 'title') as UiScreen;
if (q.has('from')) ui.show(q.get('from') as UiScreen);
ui.setLoading(Number(q.get('load') ?? 0.62));
go(screen); if (q.has('page')) (document.querySelector(`.book-tabs input[value="${q.get('page')}"]`) as HTMLElement).click();
requestAnimationFrame(frame);
setTimeout(() => {
  const ev = q.get('event');
  if (ev === 'sold') ui.sold(120, 344); if (ev === 'full') ui.bagFull(); if (ev === 'unlock' || ev === 'two') ui.unlockedArea(area);
  if (ev === 'clear' || ev === 'two') ui.clearedArea('garden', CLEAR_BONUS.garden); if (ev === 'money' || ev === 'max') ui.denied(ev);
  if (q.has('fatal')) ui.fatal(q.get('fatal') === 'webgl' ? 'WebGL2 is not available: getContext returned null' : 'TypeError: something broke');
}, 60);
document.fonts.ready.then(() => { (window as unknown as { __ready: boolean }).__ready = true; });
Object.assign(window, { __t: { ui, input, api, sum, log, get show() { return show; }, get state() { return state; }, UPGRADE_IDS } });
