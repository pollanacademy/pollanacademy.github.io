import test from 'node:test';
import assert from 'node:assert/strict';
import { event, FRAME, fromText, Gate, mark, okSdp, pack, PHRASES, PROTO, readEvent, signal, still, tidyCode, toText, unpack, type Pose } from '../src/room/proto.ts';
import { DELAY, Scout, Track } from '../src/room/track.ts';
import { VEHICLE_IDS, VEHICLES } from '../src/vehicles/garage.ts';

const near = (a: number, b: number, e: number, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} not near ${b}`);
const drive = (o: Partial<Pose> = {}): Pose => ({ ...still(), kind: 2, x: -50.25, z: 1234.5, y: 3.5, yaw: -2.2, v: 22.5, side: -0.7, steer: 0.3, pitch: -0.1, roll: 0.25, horn: true, head: true, right: true, id: 'vario160', paint: VEHICLES.vario160.paints[1].id, ...o });

test('a frame comes back as it was sent', () => {
  const f = unpack(pack(70000, 4294967296 + 5, drive()))!; assert.equal(f.n, 70000 & 0xffff); assert.equal(f.at, 5);
  for (const k of ['kind', 'id', 'paint', 'horn', 'head', 'brake', 'right', 'left', 'air', 'emote', 'hold', 'sits'] as const) assert.equal(f.p[k], drive()[k], k);
  for (const k of ['x', 'z', 'y', 'yaw', 'v', 'side', 'steer', 'pitch', 'roll'] as const) near(f.p[k], drive()[k], 0.02, k);
  const w = { ...still(), kind: 1 as const, x: 3, z: 4, v: 5.2, side: -4.4, air: -7.25, emote: 'dance' as const, hold: 'parcel' as const, sits: true }, g = unpack(pack(1, 2, w))!.p; near(g.v, 5.2, 0.01); near(g.side, -4.4, 0.01); near(g.air!, -7.25, 0.07); assert.equal(g.emote, 'dance'); assert.equal(g.hold, 'parcel'); assert.ok(g.sits);
  assert.equal(unpack(fromText(toText(pack(9, 9, w)))!)!.n, 9); assert.equal(toText(pack(9, 9, w)).length, 48);
  assert.equal(unpack(pack(1, 1, { ...still(), kind: 3, with: 4 }))!.p.with, 4);
});
test('no two vehicles or paints share a number', () => {
  assert.equal(new Set(VEHICLE_IDS.map(mark)).size, VEHICLE_IDS.length); for (const id of VEHICLE_IDS) assert.equal(new Set(VEHICLES[id].paints.map(p => mark(p.id))).size, VEHICLES[id].paints.length, id);
});
test('damaged and made-up frames are dropped', () => {
  const bad = (f: (d: DataView) => void, p = drive()) => { const b = pack(1, 1, p); f(new DataView(b)); return unpack(b); };
  assert.ok(bad(() => {})); assert.equal(unpack(new ArrayBuffer(FRAME - 1)), null); assert.equal(unpack(new ArrayBuffer(FRAME)), null); assert.equal(unpack('x'.repeat(FRAME)), null); assert.equal(unpack(null), null);
  assert.equal(bad(d => d.setUint8(0, 0x50 + PROTO + 1)), null, 'other number'); assert.equal(bad(d => d.setFloat32(8, NaN, true)), null); assert.equal(bad(d => d.setFloat32(8, Infinity, true)), null); assert.equal(bad(d => d.setFloat32(12, 9e6, true)), null);
  assert.equal(bad(d => d.setUint16(28, 1, true)), null, 'no such vehicle'); assert.equal(bad(d => d.setUint8(33, 99)), null); assert.equal(bad(d => d.setUint8(32, 200)), null); assert.equal(bad(d => d.setUint8(1, 255)), null); assert.equal(bad(d => d.setInt16(20, 32000, true)), null, 'too fast');
  let ok = 0; for (let i = 0; i < 20000; i++) { const b = new Uint8Array(FRAME).map(() => Math.random() * 256); b[0] = 0x50 + PROTO; const f = unpack(b.buffer); if (!f) continue; ok++; assert.ok(Math.abs(f.p.x) <= 5000 && Math.abs(f.p.v) <= 130 && f.p.kind <= 3); } assert.ok(ok < 2000);
});
test('events: ready-made phrases, clean clothes and goodbye, nothing else', () => {
  assert.deepEqual(readEvent('{"t":"say","i":3}'), { t: 'say', i: 3 }); for (const x of ['{"t":"say","i":' + PHRASES + '}', '{"t":"say","i":-1}', '{"t":"say","i":1.5}', '{"t":"say","text":"hello"}', '{"t":"money","v":5}', '[]', 'null', '', '{', 'x'.repeat(5000), '{"t":"say","i":"1"}']) assert.equal(readEvent(x), null, x.slice(0, 30)); assert.equal(readEvent(new ArrayBuffer(4)), null);
  for (const [plate, want] of [['64-K5 12345', '64-K5 12345'], ['64-22 12345', undefined], ['Đồ ngốc', undefined], [{ a: 1 }, undefined], ['64-K5 12345 xx', undefined]]) { const w = event({ t: 'look', look: {}, plate }); assert.ok(w?.t === 'look' && w.plate === want, String(plate)); }
  const l = event({ t: 'look', look: { top: '<img>', topColor: 1e99, hair: 'bun', name: 'Ten Khac', __proto__: { shoes: 'boots' } } }); assert.ok(l?.t === 'look' && l.look.top === 'tee' && l.look.hair === 'bun' && l.look.shoes === 'sneakers' && !('name' in l.look));
});
test('signals: shape, size and only a data channel', () => {
  const sdp = 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n', s = 'abcdefgh12';
  assert.ok(okSdp(sdp)); assert.ok(!okSdp(sdp + 'm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n')); assert.ok(!okSdp(sdp + 'a=candidate:1\r\n'.repeat(41))); assert.ok(!okSdp('v=0' + 'x'.repeat(9000)));
  assert.deepEqual(signal({ k: 'offer', s, to: 2, n: 1, sdp, name: 'x' }), { k: 'offer', s, to: 2, n: 1, sdp }); for (const x of [null, 1, {}, { k: 'hi' }, { k: 'hi', s: 'A B' }, { k: 'yo', s, to: 7 }, { k: 'yo', s, to: '1' }, { k: 'offer', s, to: 1, n: 1, sdp: 'x' }, { k: 'at', s, f: 'x' }, { k: 'do', s, e: { t: 'pay' } }, { k: 'kick', s }]) assert.equal(signal(x), null, JSON.stringify(x));
});
test('codes: easy letters, forgiving about how they are typed', () => { assert.equal(tidyCode(' 2k7-qmd '), '2K7QMD'); for (const x of ['', '2K7QM', '2K7QMDD', '0OI1LS', 'ÁBCDEF']) assert.equal(tidyCode(x), null); });
test('a flood is cut off, a lively player is not', () => {
  const g = new Gate(30, 30, 300); for (let t = 0; t < 60; t += 1 / 20) assert.ok(g.ok(t)); assert.ok(!g.cut); let t = 60; while (!g.cut && t < 70) { g.ok(t); t += 1 / 500; } assert.ok(g.cut && t < 61.5, `${t}`);
  const b = new Gate(5, 12, 300); for (let i = 0; i < 30; i++) b.bad(); assert.ok(b.cut);
});

/** Somebody driving round a bend, sent `hz` times a second over a way that is slow, uneven and loses some. */
function ride(o: { hz: number; lag: number; jitter: number; loss: number; v: number; w: number; kind: 1 | 2; seconds?: number }) {
  let s = 7; const R = () => (s = s * 48271 % 2147483647) / 2147483647, tr = new Track(), at = (t: number) => { const a = o.w * t, r = o.v / o.w; return { x: r * Math.cos(a), z: -r * Math.sin(a), yaw: a }; };
  const air: { t: number; b: ArrayBuffer }[] = [], T = o.seconds ?? 20; let n = 65500; for (let t = 0; t < T; t += 1 / o.hz) if (R() >= o.loss) { const q = at(t); air.push({ t: t + o.lag + R() * o.jitter, b: pack(n++, (t + 4294960) * 1000, { ...still(), kind: o.kind, id: o.kind === 2 ? 'vario160' : null, ...q, v: o.v, side: o.kind === 2 ? o.w : 0 }) }); } else n++;
  air.sort((a, b) => a.t - b.t); let i = 0, px = 0, pz = 0, had = false, worst = 0, off = 0, count = 0, sum = 0; const dt = 1 / 60;
  for (let t = 0; t < T - 0.5; t += dt) {
    while (i < air.length && air[i].t <= t) tr.push(unpack(air[i++].b)!, t); const p = tr.step(t, dt); if (t < 2) { px = p.x; pz = p.z; had = true; continue; }
    if (had) worst = Math.max(worst, Math.abs(Math.hypot(p.x - px, p.z - pz) - o.v * dt)); px = p.x; pz = p.z; const q = at(t - o.lag - DELAY); const e = Math.hypot(p.x - q.x, p.z - q.z); off = Math.max(off, e); sum += e; count++;
  } return { worst, off, mean: sum / count, cuts: tr.cuts };
}
test('walking and driving stay smooth at 100 ms, uneven, with 3 in 100 lost', () => {
  const w = ride({ hz: 15, lag: 0.1, jitter: 0.02, loss: 0.03, v: 5.2, w: 0.8, kind: 1 }), c = ride({ hz: 20, lag: 0.1, jitter: 0.03, loss: 0.03, v: 25, w: 0.6, kind: 2 });
  assert.ok(w.worst < 0.03, `walk jumps ${w.worst}`); assert.ok(w.off < 0.3, `walk off ${w.off}`); assert.ok(c.worst < 0.12, `drive jumps ${c.worst}`); assert.ok(c.off < 1.3, `drive off ${c.off}`); assert.equal(w.cuts, 1); assert.equal(c.cuts, 1);
});
/** Through the server: the sender speaks only when friends would guess wrong. */
function guess(way: (t: number) => Partial<Pose>, o: { far?: number; gap?: number; T?: number } = {}) {
  let s = 11; const R = () => (s = s * 48271 % 2147483647) / 2147483647, T = o.T ?? 60, dt = 1 / 60, sc = new Scout(), tr = new Track(), air: { t: number; b: ArrayBuffer }[] = [], quick: number[] = []; let n = 0, last = -9, worst = 0, jump = 0, px = 0, pz = 0, v = 0;
  for (let t = 0; t < T; t += dt) {
    const p = { ...still(), kind: 1 as const, ...way(t) }; if (sc.due(p, t, o.gap ?? 0.5, o.far ?? 10)) { sc.sent(p, t, o.gap ?? 0.5); n++; quick.push(t - last); last = t; air.push({ t: t + 0.1 + R() * 0.05, b: pack(n, t * 1000, p) }); }
    while (air.length && air[0].t <= t) assert.ok(tr.push(unpack(air.shift()!.b)!, t, true)); if (tr.empty) continue; const q = tr.step(t, dt), a = way(Math.max(0, t - 0.16)); if (t > 1) { worst = Math.max(worst, Math.hypot(q.x - a.x!, q.z - a.z!)); jump = Math.max(jump, Math.hypot(q.x - px, q.z - pz) - Math.max(Math.abs(a.v ?? 0), v) * dt); } px = q.x; pz = q.z; v = Math.abs(a.v ?? 0);
  } return { n, perSecond: n / T, worst, jump, least: Math.min(...quick), last };
}
const bend = (v: number, w: number) => (t: number) => { const a = w * t, r = v / w; return { x: r * Math.cos(a), z: -r * Math.sin(a), yaw: a, v }; };
test('through the server: who stands still says so twice, then nothing for an hour', () => { const g = guess(() => ({ x: 5, z: 5 }), { T: 3600 }); assert.equal(g.n, 2); assert.ok(g.last < 4); assert.ok(g.worst < 0.01); });
test('through the server: straight on costs a third of a message a second', () => { const g = guess(t => ({ kind: 2, id: 'vario160', x: 0, z: -14 * t, yaw: 0, v: 14 })); assert.ok(g.perSecond < 0.36, `${g.perSecond}`); assert.ok(g.worst < 1.2, `${g.worst}`); assert.ok(g.jump < 0.1, `${g.jump}`); });
test('through the server: bends, running, stops', () => {
  const c = guess(t => ({ kind: 2, id: 'vario160', ...bend(12, 0.35)(t), side: 0.35 })), w = guess(t => (t % 6 < 4 ? { x: 0, z: -5 * (Math.floor(t / 6) * 4 + t % 6), v: 5 } : { x: 0, z: -20 * (Math.floor(t / 6) + 1), v: 0 })); assert.ok(c.perSecond < 1.5 && c.worst < 1.6 && c.jump < 0.15, JSON.stringify(c)); assert.ok(w.perSecond < 1.3 && w.worst < 1.6, JSON.stringify(w)); assert.ok(c.least >= Scout.LEAST - 1e-6 && w.least >= Scout.LEAST - 1e-6);
});
test('through the server: far friends hear little, and never more than the share allows', () => {
  const wild = (t: number) => ({ kind: 2 as const, id: 'vario160' as const, x: 20 * Math.sin(t * 1.3), z: 20 * Math.cos(t * 0.9), yaw: t * 2, v: 32 }), near = guess(wild).perSecond, seen = guess(wild, { far: 200 }).perSecond, dot = guess(t => ({ kind: 2, id: 'vario160', x: 0, z: -14 * t, v: 14 }), { far: 900 }).perSecond, tight = guess(wild, { gap: 3, T: 120 }).n;
  assert.ok(near >= seen && near <= 2.15, `${near} ${seen}`); assert.ok(dot < 0.25, `${dot}`); assert.ok(tight <= 6 + 120 / 3 + 1, `${tight}`);
});
test('a carried walker keeps their own speed', () => { const t = new Track(); t.push(unpack(pack(1, 0, { ...still(), kind: 1, v: 5 }))!, 0, true); near(t.step(1, 1 / 60).v, 5, 0.01); assert.equal(t.step(4.2, 1 / 60).v, 0); });
test('hills: a carried frame keeps to the ground', () => { const t = new Track(); t.ground = (_x, z) => -z * 0.1; t.push(unpack(pack(1, 0, { ...still(), kind: 2, id: 'vario160', x: 0, z: 0, y: 0, v: 10 }))!, 0, true); const p = t.step(2.06, 1 / 60); near(p.z, -20, 0.1); near(p.y, 2, 0.05); near(p.pitch, Math.atan(0.1), 0.01); });
test('silence: a little further, then standing still', () => {
  const t = new Track(); for (let i = 0; i < 40; i++) t.push(unpack(pack(i, i * 50, drive({ x: 0, z: -i, yaw: 0, v: 20, side: 0 })))!, i * 0.05); let p = t.step(1.95, 1 / 60); near(p.z, -1.95 * 20 + DELAY * 20, 0.6); for (let s = 2; s < 6; s += 1 / 60) p = t.step(s, 1 / 60); assert.ok(p.z > -39 - 10 && p.z < -39, `${p.z}`); assert.equal(p.v, 0);
});
test('the ferry is a cut, leaping about is ignored, old frames as well', () => {
  const t = new Track(), at = (n: number, ms: number, x: number, now: number) => t.push(unpack(pack(n, ms, { ...still(), kind: 1, x, z: 0 }))!, now);
  assert.ok(at(1, 0, 0, 0)); assert.ok(at(2, 50, 0.2, 0.05)); assert.ok(!at(2, 50, 0.2, 0.06)); assert.ok(!at(1, 0, 0, 0.07)); assert.ok(at(3, 100, 300, 3), 'one leap'); assert.equal(t.cuts, 2); near(t.step(3.2, 1 / 60).x, 300, 0.01); for (let i = 0; i < 20; i++) assert.ok(!at(4 + i, 150 + i * 50, i % 2 ? 0 : 900, 3.05 + i * 0.05)); near(t.step(4.1, 1 / 60).x, 300, 0.01);
});
