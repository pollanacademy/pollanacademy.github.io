import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ISLAND } from '../src/core/config.ts';
import { Collision } from '../src/core/collide.ts';
import { SEA_Y, townColliders } from '../src/core/town.ts';
import { railings } from '../src/island/deck.ts';
import { heightAt } from '../src/core/ground.ts';
import { Squares, claim, claimed, register, type Square } from '../src/island/squares.ts';

ISLAND.on = true;
test('squares come, go and take their colliders along', () => {
  const root = new THREE.Group(), col = new Collision([]), gone: string[] = [], made: string[] = [];
  const box = (q: Square) => [{ t: 'c' as const, x: q.x, z: q.z, r: 1 }];
  register({ id: 'a', radius: 100, make: q => { made.push(`${q.i},${q.j}`); return { group: new THREE.Group(), colliders: box(q), dispose: () => { gone.push(`${q.i},${q.j}`); } }; } });
  register({ id: 'b', radius: 10, *make(q) { yield; yield; return { group: new THREE.Group(), colliders: q.i === 3 ? [] : undefined }; } });
  register({ id: 'broken', radius: 1, make() { throw new Error('on purpose'); } });
  const say = console.error; console.error = () => {}; const s = new Squares(root, 'high', col);
  s.update(980, 130, 1e3); assert.equal(s.open, 0); assert.ok(root.children.length > 10); assert.equal(new Set(made).size, made.length);
  const p = { x: 992.2, z: 160 }; col.resolve(p, 0.3); assert.ok(Math.hypot(p.x - 992, p.z - 160) > 1.29, 'solid');
  s.update(1700, -900, 1e3); const q = { x: 992.2, z: 160 }; col.resolve(q, 0.3); assert.equal(q.x, 992.2); assert.equal(gone.length > 10, true); s.clear(); assert.equal(root.children.length, 0); console.error = say;
  for (let i = 0; i < 3000 && !(s.open === 0 && i > 5); i++) s.update(980, 130, 0); assert.equal(s.open, 0, 'also with no time at all it gets done');
});
test('claimed ground', () => { claim({ x: 1000, z: 100, hx: 50, hz: 10, angle: 90 }); assert.ok(claimed(1000, 145) && !claimed(1040, 100) && claimed(1012, 100, 5)); });
test('the sea stops people on every side', () => {
  const col = new Collision([...railings(), ...townColliders()]); let far = 0;
  for (let a = 0; a < 6.28; a += 0.05) { const p = { x: 0, z: 200 }; for (let i = 0; i < 9000; i++) { p.x += Math.cos(a) * 0.5; p.z += Math.sin(a) * 0.5; col.resolve(p, 0.32); } far = Math.max(far, SEA_Y - heightAt(p.x, p.z)); }
  assert.ok(far < 1.6, `deepest ${far}`);
});
test('a builder with one batch for all: start, wait, update, stop', async () => {
  const log: string[] = []; let go = () => {}; let on = true;
  register({ id: 'batch', radius: 70, start: () => { log.push('start'); return new Promise<void>(r => { go = r; }); }, make: sq => { if (!on) return null; log.push('make'); return { dispose: () => { log.push('gone'); } }; }, update: () => { log.push('update'); }, stop: () => { log.push('stop'); } });
  const root = new THREE.Group(), s = new Squares(root, 'high', undefined, { root } as never), eye = new THREE.Vector3(0, 2, 1500);
  s.update(0, 1500, 50, eye, 0.016); assert.deepEqual(log, ['start']); assert.ok(s.open > 0);
  go(); await new Promise(r => setTimeout(r)); s.update(0, 1500, 500, eye, 0.016); assert.equal(log[1], 'update'); assert.ok(log.filter(l => l === 'make').length > 4); assert.equal(s.open, 0);
  s.clear(); assert.equal(log.at(-1), 'stop'); assert.equal(log.filter(l => l === 'gone').length, log.filter(l => l === 'make').length); on = false;
});
test('the quality level changes while a builder is still starting: never two starts at once, never a stop before its start is over', async () => {
  let made = 0, live = 0, begun = 0, on = true; const go: (() => void)[] = [], wait = () => new Promise(r => setTimeout(r));
  register({ id: 'slow start', radius: 70, start: () => { if (!on) return; assert.equal(live, 0, 'one at a time'); live++; begun++; return new Promise<void>(r => go.push(r)); }, make: () => { if (on) { assert.equal(live, 1); made++; } return null; }, stop: () => { if (!on) return; assert.equal(go.length, 0, 'stopped too early'); live--; } });
  const root = new THREE.Group(), host = { root } as never, a = new Squares(root, 'low', undefined, host); a.update(0, 1500, 50); assert.equal(begun, 1); a.clear();
  const b = new Squares(root, 'medium', undefined, host); b.update(0, 1500, 50); assert.equal(begun, 1); b.clear(); const c = new Squares(root, 'low', undefined, host); c.update(0, 1500, 50); assert.equal(begun, 1);
  go.pop()!(); await wait(); assert.equal(live, 0); c.update(0, 1500, 50); assert.equal(begun, 2); assert.equal(made, 0); go.pop()!(); await wait(); c.update(0, 1500, 500); assert.ok(made > 4); c.clear(); assert.equal(live, 0); on = false;
});
test('a builder that says where it has something starts on the way there, not at the other end of the island', () => {
  const log: string[] = []; register({ id: 'far off', radius: 100, has: sq => sq.holds(1500, 1500), start: () => { log.push('start'); }, make: sq => { log.push(`make ${sq.holds(1500, 1500)}`); return {}; }, stop: () => { log.push('stop'); } });
  const root = new THREE.Group(), s = new Squares(root, 'medium', undefined, { root } as never); s.update(-1500, 0, 500); assert.deepEqual(log, []);
  s.update(1150, 1500, 500); assert.deepEqual(log, ['start'], 'ahead of time'); s.update(1420, 1500, 500); assert.deepEqual(log, ['start', 'make true']); s.clear(); assert.deepEqual(log, ['start', 'make true', 'stop']);
});
test('on a phone it goes again long after, and comes back', () => {
  const log: string[] = [], real = performance.now; let t = real.call(performance); register({ id: 'comes back', radius: 100, has: sq => sq.holds(-1500, 1500), start: () => { log.push('start'); }, make: () => { log.push('make'); return { dispose: () => { log.push('gone'); } }; }, stop: () => { log.push('stop'); } });
  const root = new THREE.Group(), s = new Squares(root, 'medium', undefined, { root } as never, true); performance.now = () => t;
  try {
    const wait = (x: number, sec: number) => { for (let i = 0; i < sec; i++) { t += 1000; s.update(x, 1500, 500); } };
    wait(-1450, 3); assert.deepEqual(log, ['start', 'make']); wait(-1150, 200); assert.deepEqual(log, ['start', 'make', 'gone'], 'still close by'); wait(0, 30); assert.equal(log.at(-1), 'gone'); wait(0, 60); assert.equal(log.at(-1), 'stop'); wait(0, 90); assert.equal(log.length, 4); wait(-1450, 2); assert.deepEqual(log.slice(4), ['start', 'make']);
  } finally { performance.now = real; }
});
