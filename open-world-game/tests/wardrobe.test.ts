import test from 'node:test';
import assert from 'node:assert/strict';
import { CHOICES, COLOURS, DEFAULT_LOOK, fits, parseLook, randomLook, type Choice } from '../src/people/look.ts';
import * as W from '../src/people/wardrobe.ts';

const rich = (money = 1e6): W.Dresser => ({ money, wardrobe: W.newWardrobe() });
/** A look saved before there were hats. */
const OLD = { build: 'b', skin: 0xc98f66, hair: 'long', hairColor: 0x2b1d15, top: 'hoodie', topColor: 0x112233, bottom: 'skirt', bottomColor: 0x445566, shoes: 'sandals', shoeColor: 0x778899 };
test('looks: old ones load, whole ones come back whole, damaged ones are repaired field by field', () => {
  assert.deepEqual(parseLook(OLD), { ...DEFAULT_LOOK, ...OLD }); assert.equal(parseLook(OLD).hat, 'none'); assert.equal(parseLook(OLD).bag, 'none');
  for (let i = 0; i < 300; i++) { const l = randomLook(i); assert.deepEqual(parseLook(JSON.parse(JSON.stringify(l))), l); assert.deepEqual(randomLook(i), l); assert.ok(fits(l)); }
  for (const bad of [null, undefined, 5, 'x', [], () => 1, { hat: {}, skin: '#fff', topColor: NaN }]) assert.deepEqual(parseLook(bad), DEFAULT_LOOK);
  for (const k of Object.keys(CHOICES) as Choice[]) for (const bad of ['toString', '__proto__', 0, null, ['a'], 'crown']) assert.deepEqual(parseLook({ ...OLD, [k]: bad }), { ...DEFAULT_LOOK, ...OLD, [k]: DEFAULT_LOOK[k] });
  for (const k of COLOURS) for (const bad of [-1, 0x1000000, 1.5, Infinity, '0', null]) assert.equal(parseLook({ ...OLD, [k]: bad })[k], DEFAULT_LOOK[k]);
  assert.deepEqual(parseLook(Object.create(OLD)), DEFAULT_LOOK); assert.equal(parseLook({ ...OLD, top: 'aodai' }).bottom, 'wide'); const a = parseLook(null); a.skin = 1; assert.notEqual(DEFAULT_LOOK.skin, 1);
});
test('the racks hold only known choices, each once, with names, colours and sensible prices', () => {
  for (const r of W.RACKS) {
    const ids = r.items.map(x => x.id); assert.equal(new Set(ids).size, ids.length, r.slot); for (const id of ids) assert.ok((CHOICES[r.slot] as readonly string[]).includes(id), id); /* townspeople may wear more than the shop sells */ assert.equal(r.items[0].id, DEFAULT_LOOK[r.slot]); assert.equal(r.items[0].price, 0);
    for (const x of r.items) { assert.ok(x.vi && x.en); assert.ok(x.price === 0 || x.price >= 450 && (x.price <= 12000 || x.id === 'aodai'), x.id); if (x.id !== 'none') assert.ok(x.colours.length); for (const l of [x.colours, x.trims ?? []]) { assert.equal(new Set(l.map(q => q.hex)).size, l.length, x.id); for (const q of l) assert.ok(q.vi && q.en && q.hex >= 0 && q.hex <= 0xffffff); } }
  }
  for (const k of ['skin', 'hairColor', 'topColor', 'bottomColor', 'shoeColor'] as const) { const r = W.RACKS.find(q => q.tint === k); assert.ok((r ? r.items[0].colours : W.SKINS).some(q => q.hex === DEFAULT_LOOK[k]), k); }
});
test('buying: enough money, once, only what there is', () => {
  const s = rich(1349); assert.equal(W.buy(s, 'top', 'polo'), 'money'); assert.equal(s.money, 1349); s.money = 1350; assert.equal(W.buy(s, 'top', 'polo'), 'ok'); assert.equal(s.money, 0); assert.deepEqual(s.wardrobe.owned, ['top:polo']);
  s.money = 1e5; for (const id of ['polo', 'tee']) assert.equal(W.buy(s, 'top', id), 'owned'); for (const id of ['crown', 'toString', '']) assert.equal(W.buy(s, 'top', id), 'missing'); assert.equal(s.money, 1e5); assert.equal(s.wardrobe.look.top, 'tee', 'buying does not change clothes');
});
test('wearing: only what is owned, only in its colours', () => {
  const s = rich(), w = s.wardrobe; assert.equal(W.wear(w, 'hat', 'cap'), 'missing'); W.buy(s, 'hat', 'cap'); assert.equal(W.wear(w, 'hat', 'cap', 0x123456), 'colour'); assert.equal(w.look.hat, 'none');
  assert.equal(W.wear(w, 'hat', 'cap'), 'ok'); const cap = W.itemOf('hat', 'cap')!; assert.equal(w.look.hatColor, cap.colours[0].hex); assert.equal(W.wear(w, 'hat', 'cap'), 'same'); assert.equal(W.wear(w, 'hat', 'cap', cap.colours[2].hex), 'ok'); assert.equal(w.look.hatColor, cap.colours[2].hex); assert.equal(W.wear(w, 'hat', 'none'), 'ok');
  assert.equal(W.wear(w, 'bottom', 'shorts'), 'ok'); assert.equal(W.wear(w, 'top', 'tee', undefined, 0xffffff), 'colour'); assert.equal(W.body(w, 'b', W.SKINS[4].hex), 'ok'); assert.equal(W.body(w, 'b', W.SKINS[4].hex), 'same'); assert.equal(W.body(w, 'b', 0), 'colour'); assert.equal(w.look.build, 'b');
});
test('trying on is free and changes nothing', () => { const w = W.newWardrobe(), before = JSON.stringify(w), o = W.tryOn(w.look, 'top', 'jersey', 0xb8483a, 0x2b2d31); assert.equal(o.top, 'jersey'); assert.equal(o.topColor, 0xb8483a); assert.equal(o.trim, 0x2b2d31); assert.equal(JSON.stringify(w), before); });
test('an ao dai goes over long trousers', () => {
  const s = rich(), w = s.wardrobe; W.buy(s, 'top', 'aodai'); W.wear(w, 'bottom', 'shorts'); W.wear(w, 'top', 'aodai'); assert.equal(w.look.bottom, 'wide'); assert.equal(W.owns(w, 'bottom', 'wide'), false);
  assert.deepEqual(W.parseWardrobe(JSON.parse(JSON.stringify(w))), w, 'saved and read'); assert.equal(W.wear(w, 'top', 'tee'), 'ok'); assert.equal(w.look.bottom, 'jeans', 'the trousers go back with it');
  W.wear(w, 'top', 'aodai'); assert.equal(w.look.bottom, 'jeans', 'jeans are fine'); W.wear(w, 'bottom', 'shorts'); assert.equal(w.look.top, 'shirt'); assert.ok(fits(w.look));
});
test('any order of buying and wearing leaves something decent, owned and savable', () => {
  let n = 7; const r = (k: number) => (n = (n * 48271) % 2147483647) % k; for (let g = 0; g < 40; g++) { const s = rich(r(36000)), w = s.wardrobe; for (let k = 0; k < 60; k++) { const q = W.RACKS[r(W.RACKS.length)], x = q.items[r(q.items.length)], m = s.money, own = W.owns(w, q.slot, x.id); if (r(2)) { const d = W.buy(s, q.slot, x.id); assert.equal(s.money, d === 'ok' ? m - x.price : m); } else { const d = W.wear(w, q.slot, x.id); assert.equal(d === 'missing', !own); } assert.ok(s.money >= 0 && fits(w.look)); assert.deepEqual(W.parseWardrobe(JSON.parse(JSON.stringify(w))), w); } }
});
test('saves: damaged wardrobes are repaired, nobody wears what they do not own', () => {
  for (const bad of [null, 4, 'x', [], { owned: 3, look: 4 }, { owned: [null, 4, 'top', 'top:tee', 'top:crown', 'toString:x', 'top:polo:x', 'hat:none'] }]) assert.deepEqual(W.parseWardrobe(bad), W.newWardrobe());
  const w = W.parseWardrobe({ owned: ['top:polo', 'top:polo', 'bag:backpack'], look: { ...OLD, top: 'jersey', bottom: 'jeans', hat: 'cap', bag: 'backpack' } }); assert.deepEqual(w.owned, ['top:polo', 'bag:backpack']); assert.equal(w.look.top, 'tee'); assert.equal(w.look.hat, 'none'); assert.equal(w.look.bag, 'backpack'); assert.equal(w.look.hair, 'long');
});
