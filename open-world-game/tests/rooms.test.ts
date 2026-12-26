// Rooms without a browser: several players, a made-up server and made-up ways between them, on one clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Link, LinkSide } from '../src/room/link.ts';
import { pack, PROTO, still, toText, type Pose } from '../src/room/proto.ts';
import { Room, WEAK_MOST, type Net, type Told, type World } from '../src/room/room.ts';
import type { WireSide } from '../src/room/wire.ts';

interface Man { name: string; room: Room; page: string; side: WireSide | null; pose: Pose }
/** A school of its own: one room, seats, a clock that is moved by hand. */
class School {
  t = 100; direct = false; gap = 500; locked = false; wire = 'w1'; open = true; down = false; billed = 0; sent: { from: number; o: Record<string, unknown> }[] = []; loss = 0; lag = 0.05; dead = false; links: [Fake, Fake][] = [];
  rows: { seat: number; name: string; host: boolean; sid: string; v: number; world: World; seen: number; man: Man }[] = []; men: Man[] = []; private todo: { at: number; f: () => void }[] = []; private s = 5;
  rnd() { return (this.s = this.s * 48271 % 2147483647) / 2147483647; }
  later(f: () => void, sec: number) { this.todo.push({ at: this.t + sec, f }); }
  async run(sec: number, each?: () => void) {
    const end = this.t + sec; let tick = this.t + 1; while (this.t < end) { this.t += 1 / 60; for (;;) { const i = this.todo.findIndex(d => d.at <= this.t); if (i < 0) break; this.todo.splice(i, 1)[0].f(); await flush(); } each?.(); for (const m of this.men) { if (m.pose.kind) m.room.move(m.pose); for (const f of m.room.mates.values()) f.track.step(this.t, 1 / 60); } if (this.t >= tick) { tick += 1; for (const m of this.men) m.room.tick(); await flush(); } }
    await flush();
  }
  out(m: Man): { ok: true } & Told { const me = this.rows.find(r => r.man === m)!; return { ok: true, wire: this.wire, seat: me.seat, host: me.host, locked: this.locked, direct: this.direct, gap: this.gap, world: 'town', code: me.host ? '2K7QMD' : null, until: me.host ? 1500 : null, members: this.rows.map(({ man, seen, ...r }) => (void man, { ...r, here: this.t - seen < 60 })) }; }
  man(name: string, page = name + 'aaaaaaaa', world: World = 'town', link = true): Man {
    const school = this, m: Man = { name, page, side: null, pose: still(), room: null as unknown as Room };
    const net: Net = {
      page, world, now: () => school.t, later: (f, ms) => school.later(f, ms / 1000), link: link ? on => new Fake(school, on) : null,
      async wire(id, seat, on) { m.side = on; let shut = false; const w = { get up() { return !shut && !school.dead; }, send(o: object) { if (!w.up) return false; school.post(seat, o as Record<string, unknown>, id); return true; }, close() { shut = true; if (m.side === on) m.side = null; } }; (on as WireSide & { id: string }).id = id; return w; },
      async call(fn, body) {
        const b = body as Record<string, never>; if (school.down) return { ok: false, why: 'offline' }; let me = school.rows.find(r => r.man.name === name);
        if (fn === 'pw_room_open' || fn === 'pw_room_join' || fn === 'pw_room_back') {
          if (!school.open) return { ok: false, why: 'closed' }; if (fn === 'pw_room_back' && !me) return { ok: false, why: 'none' }; if (school.locked && !me) return { ok: false, why: 'locked' };
          if (!me) { let seat = 1; while (school.rows.some(r => r.seat === seat)) seat++; if (seat > 6) return { ok: false, why: 'full' }; me = { seat, name, host: !school.rows.length, sid: page, v: PROTO, world, seen: school.t, man: m }; school.rows.push(me); } me.sid = page; me.man = m; me.seen = school.t; return school.out(m);
        }
        if (!me) return { ok: false, why: 'removed' }; if (me.sid !== page) return { ok: false, why: 'else' }; if (fn === 'pw_room_state') { me.seen = school.t; assert.ok(Number.isInteger(b.sent)); return school.out(m); }
        if (fn === 'pw_room_leave') { school.rows.splice(school.rows.indexOf(me), 1); if (me.host && school.rows[0]) school.rows[0].host = true; return school.out(school.rows[0]?.man ?? m); }
        if (!me.host) return { ok: false, why: 'host' }; if (fn === 'pw_room_lock') school.locked = b.shut; if (fn === 'pw_room_remove') { school.rows.splice(school.rows.findIndex(r => r.seat === b.whom), 1); school.wire += 'x'; } return school.out(m);
      },
    };
    m.room = new Room(net); this.men.push(m); return m;
  }
  post(seat: number, o: Record<string, unknown>, id = this.wire) { this.sent.push({ from: seat, o }); const all = this.men.filter(m => m.side && (m.side as WireSide & { id: string }).id === id && !this.rows.some(r => r.man === m && r.seat === seat)); this.billed += 1 + all.length; const c = JSON.parse(JSON.stringify(o)); for (const m of all) { const s = m.side!; this.later(() => { if (m.side === s) s.heard(seat, c); }, this.lag + this.rnd() * 0.03); } }
  see(a: Man, b: Man) { return a.room.mates.get(this.rows.find(r => r.man === b)!.seat)!; }
}
/** Something that takes the school's time. */
const takes = async <T>(s: School, p: Promise<T>) => { let done = false; void p.then(() => { done = true; }); while (!done) await s.run(0.1); return p; };
const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
/** The direct way, without a network. */
class Fake implements Link {
  open = false; peer: Fake | null = null; shut = false; private school: School; on: LinkSide; static offers = new Map<string, Fake>(); static n = 0;
  constructor(school: School, on: LinkSide) { this.school = school; this.on = on; }
  private text() { const id = `${++Fake.n}`; Fake.offers.set(id, this); return `v=0\r\no=- ${id} 2 IN IP4 127.0.0.1\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n`; }
  async offer() { return this.text(); }
  async answer(sdp: string) { this.peer = Fake.offers.get(/o=- (\d+)/.exec(sdp)![1])!; return this.text(); }
  async accept(sdp: string) { this.peer = Fake.offers.get(/o=- (\d+)/.exec(sdp)![1])!; if (this.school.dead) return; this.school.links.push([this, this.peer]); this.school.later(() => { for (const l of [this, this.peer!]) if (!l.shut) { l.open = true; l.on.opened(); } }, 0.1); }
  private go(f: (l: LinkSide) => void) { const p = this.peer; if (this.open && p) this.school.later(() => { if (p.open && !p.shut) f(p.on); }, this.school.lag + this.school.rnd() * 0.03); }
  move(b: ArrayBuffer) { const c = b.slice(0); if (this.school.rnd() >= this.school.loss) this.go(l => l.frame(c)); }
  tell(s: string) { this.go(l => l.told(s)); }
  close() { this.open = false; this.shut = true; }
}
const walk = (m: Man, s: School, v = 4) => () => { const t = s.t - 100; Object.assign(m.pose, { kind: 1, x: 14 * Math.cos(t * v / 14), z: -14 * Math.sin(t * v / 14), yaw: t * v / 14, v }); };
const apart = (a: Man, b: Man, s: School) => Math.hypot(s.see(a, b).track.pose.x - b.pose.x, s.see(a, b).track.pose.z - b.pose.z);

test('relay, the usual way: two meet, see each other walk, and nothing is dialled', async () => {
  const s = new School(), a = s.man('an'), b = s.man('binh'); a.room.wear({ build: 'a', skin: 2, hair: 'bun', hairColor: 1, top: 'tee', topColor: 3, bottom: 'jeans', bottomColor: 1, shoes: 'sneakers' } as never); assert.ok(await a.room.open()); assert.ok(await b.room.join('2K7QMD')); const w = walk(a, s); Object.assign(b.pose, { kind: 1, x: 2, z: 2 }); await s.run(30, w);
  assert.equal(a.room.way(s.see(a, b)), 'weak'); assert.ok(b.room.relay && !b.room.lost); assert.ok(apart(b, a, s) < 1.6, `${apart(b, a, s)}`); assert.equal(s.see(b, a).look?.hair, 'bun'); assert.equal(s.links.length, 0); assert.ok(!s.sent.some(m => m.o.k === 'offer' || m.o.k === 'yo'));
  const at = s.sent.filter(m => m.o.k === 'at'); assert.ok(at.filter(m => m.from === 1).length < 45, `${at.length}`); assert.ok(at.filter(m => m.from === 2).length <= 4, 'who stands is quiet');
});
test('a friend sees the number plate, told once, and again when it changes', async () => {
  const s = new School(), a = s.man('an'), b = s.man('binh'), look = { top: 'tee' } as never, told = () => s.sent.filter(m => m.o.k === 'do' && m.from === 1).length; a.room.wear(look, '64-K5 12345'); await a.room.open(); await b.room.join('2K7QMD'); for (const m of [a, b]) m.pose.kind = 1;
  await s.run(20, () => a.room.wear(look, '64-K5 12345')); assert.equal(s.see(b, a).plate, '64-K5 12345'); const n = told(); await s.run(60, () => a.room.wear(look, '64-K5 12345')); assert.equal(told(), n);
  await s.run(20, () => a.room.wear(look, '64-B2 00007')); assert.equal(s.see(b, a).plate, '64-B2 00007'); assert.equal(told(), n + 1); await s.run(20, () => a.room.wear(look)); assert.equal(s.see(b, a).plate, null);
});
test('standing costs nothing, for ten minutes', async () => { const s = new School(), a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); for (const m of [a, b]) m.pose.kind = 1; await s.run(10); const n = s.billed; await s.run(600); assert.equal(s.billed, n); assert.equal(a.room.way(s.see(a, b)), 'weak'); });
test('direct: movement leaves the server alone; when the way breaks the other one helps out, and it comes back', async () => {
  const s = new School(); s.direct = true; s.loss = 0.03; const a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(4, walk(a, s)); assert.equal(a.room.way(s.see(a, b)), 'direct'); assert.equal(b.room.way(s.see(b, a)), 'direct'); const n = s.billed; await s.run(60, walk(a, s)); assert.equal(s.billed, n); assert.ok(apart(b, a, s) < 1.2);
  for (const l of s.links[0]) l.close(), l.on.lost(); await s.run(1, walk(a, s)); await s.run(12, walk(a, s)); assert.equal(a.room.way(s.see(a, b)), 'direct');
});
test('one side cannot connect directly: still together', async () => { const s = new School(); s.direct = true; const a = s.man('an'), b = s.man('binh', undefined, 'town', false); await a.room.open(); await b.room.join('2K7QMD'); await s.run(25, walk(a, s)); assert.ok(apart(b, a, s) < 1.6); assert.equal(a.room.way(s.see(a, b)), 'weak'); assert.ok(a.room.weak && !a.room.relay); });
test('phrases and purchases: arrive, are slowed down, can be muted', async () => {
  const s = new School(), a = s.man('an'), b = s.man('binh'), said: number[] = [], got: string[] = []; b.room.onSay = (_m, i) => said.push(i); b.room.onGot = (_m, w, id) => got.push(`${w} ${id}`); await a.room.open(); await b.room.join('2K7QMD'); await s.run(2);
  assert.ok(a.room.say(4)); assert.ok(!a.room.say(5), 'not twice a second'); await s.run(2); assert.ok(!a.room.say(99)); assert.deepEqual(said, [4]); a.room.got('vehicle', 'vario160'); a.room.got('vehicle', 'no-such'); await s.run(1); a.room.got('vehicle', 'vario160'); await s.run(1); assert.deepEqual(got, ['vehicle vario160']); b.room.mute(1, true); await s.run(9); a.room.say(1); a.room.got('vehicle', 'vario160'); await s.run(1); assert.equal(said.length, 1); assert.equal(got.length, 1);
});
test('reload: the new page takes the seat, the old one is told', async () => { const s = new School(), a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(3); const c = s.man('binh', 'binhbbbbbbbb'); assert.ok(await c.room.back()); Object.assign(c.pose, { kind: 1, x: 40 }); b.pose.kind = 0; await s.run(25); assert.equal(b.room.on, false); assert.equal(b.room.why, 'else'); assert.equal(s.see(a, c).row.sid, 'binhbbbbbbbb'); assert.ok(Math.abs(s.see(a, c).track.pose.x - 40) < 0.1); });
test('removed: out, on new lines, and hears nothing more', async () => { const s = new School(), a = s.man('an'), b = s.man('binh'), c = s.man('chi'); await a.room.open(); await b.room.join('2K7QMD'); await c.room.join('2K7QMD'); await s.run(3); assert.ok(!(await b.room.remove(3))); assert.equal(b.room.why, 'host'); assert.ok(await takes(s, a.room.remove(2))); await s.run(5, walk(a, s)); assert.equal(b.room.on, false); assert.equal(b.room.why, 'removed'); assert.ok(c.room.on); assert.ok(apart(c, a, s) < 1.6); assert.equal(a.room.mates.size, 1); });
test('leaving, and the network going away and coming back', async () => {
  const s = new School(), a = s.man('an'), b = s.man('binh'), c = s.man('chi'); await a.room.open(); await b.room.join('2K7QMD'); await c.room.join('2K7QMD'); await s.run(3); await takes(s, a.room.leave()); await s.run(3); assert.ok(!a.room.on); assert.equal(b.room.mates.size, 1); assert.ok(b.room.told!.host);
  s.down = s.dead = true; await s.run(40); assert.ok(b.room.lost && b.room.on); s.down = s.dead = false; await s.run(8, walk(b, s)); assert.ok(!b.room.lost && apart(c, b, s) < 1.6);
});
test('nobody can make a name, sit on another seat or be someone the server does not know', async () => {
  const s = new School(), a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(3); const n = s.t, f = (x: number) => toText(pack(9, n * 1000, { ...still(), kind: 1, x }));
  s.post(2, { k: 'hi', s: b.page, name: 'Hieu Truong', host: true }); s.post(4, { k: 'at', s: 'zzzzzzzzzz', f: f(3) }); s.post(2, { k: 'at', s: 'zzzzzzzzzz', f: f(77) }); s.post(2, { k: 'do', s: b.page, e: { t: 'say', text: 'so dien thoai?' } }); s.post(2, { k: 'do', s: b.page, e: { t: 'money', v: 1e9 } }); await s.run(5);
  assert.equal(a.room.mates.size, 1); const m = s.see(a, b); assert.equal(m.row.name, 'binh'); assert.equal(m.row.host, false); assert.equal(m.said, null); assert.notEqual(m.track.pose.x, 77);
});
test('a flood is cut off and costs the others little', async () => { const s = new School(), a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(3); let i = 0; await s.run(3, () => { for (let k = 0; k < 10; k++) s.post(2, { k: 'at', s: b.page, f: toText(pack(++i, s.t * 1000 + k, { ...still(), kind: 1, x: Math.random() * 4000 })) }); }); assert.ok(s.see(a, b).cut); assert.ok(a.room.on); const before = s.sent.filter(m => m.from === 1).length; await s.run(20); assert.ok(s.sent.filter(m => m.from === 1).length - before < 4); });
test('leaping about: once in a while, not all the time', async () => { const s = new School(), a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(3); let i = 100; const t = s.see(a, b).track, was = t.cuts; await s.run(10, () => { if (++i % 6 === 0) s.post(2, { k: 'at', s: b.page, f: toText(pack(i, s.t * 1000, { ...still(), kind: 1, x: i % 12 ? 900 : -900 })) }); }); assert.ok(t.cuts - was <= 5, `${t.cuts - was}`); });
test('the share is used up: quiet, and says so', async () => { const s = new School(); const a = s.man('an'), b = s.man('binh'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(3, walk(a, s)); s.gap = 0; await s.run(25, walk(a, s)); assert.ok(a.room.dry); assert.equal(a.room.rest, 'day'); const n = s.billed; await s.run(60, walk(a, s)); assert.equal(s.billed, n); s.gap = 500; await s.run(25, walk(a, s)); assert.ok(!a.room.dry && !a.room.rest && s.billed > n, JSON.stringify([a.room.told?.gap, a.room.spent, s.billed, n, a.room.lost])); a.room.spent.weak = WEAK_MOST; assert.ok(a.room.dry); });
test('another world, another version: not drawn, and said', async () => { const s = new School(), a = s.man('an'), b = s.man('binh', undefined, 'island'); await a.room.open(); await b.room.join('2K7QMD'); await s.run(5, walk(a, s)); assert.equal(a.room.way(s.see(a, b)), 'other'); assert.ok(s.see(b, a).track.empty); assert.ok(s.billed < 40, `${s.billed}`); });
test('six in one room, all on the move: what it costs', async () => {
  const s = new School(); s.gap = 1500; const men = ['an', 'binh', 'chi', 'dung', 'em', 'giang'].map(n => s.man(n)); await men[0].room.open(); for (const m of men.slice(1)) await m.room.join('2K7QMD'); await s.run(5); const n = s.billed, all = men.map(m => walk(m, s)); await s.run(120, () => all.forEach(f => f())); const per = (s.billed - n) / 120; assert.ok(per <= 26, `${per}`); assert.equal(men[0].room.mates.size, 5); assert.ok(!men[0].room.lost);
});
