import test from 'node:test';
import assert from 'node:assert/strict';
import { artOf, STREET, STREET_GLSL } from '../src/people/street.ts';
import { CHOICES, parseLook } from '../src/people/look.ts';
import { buy, itemOf, newWardrobe, parseWardrobe, wear } from '../src/people/wardrobe.ts';
test('every printed T-shirt is sold, has a price and a drawing of its own', () => {
  assert.equal(new Set(STREET).size, STREET.length); STREET.forEach((id, i) => { assert.equal(artOf(id), i + 1); assert.ok(itemOf('top', id)!.price > 0 && itemOf('top', id)!.colours.length > 1, id); assert.ok((CHOICES.top as readonly string[]).includes(id)); }); assert.equal(artOf('tee'), 0); assert.ok(STREET.length <= 8); assert.ok(!/undefined|NaN/.test(STREET_GLSL));
});
test('bought, worn, saved and read again; not worn without paying', () => {
  const s = { money: 1600, wardrobe: newWardrobe() }; assert.equal(wear(s.wardrobe, 'top', 'levents'), 'missing'); assert.equal(buy(s, 'top', 'levents'), 'ok'); assert.equal(s.money, 700); assert.equal(wear(s.wardrobe, 'top', 'levents'), 'ok');
  assert.equal(parseWardrobe(JSON.parse(JSON.stringify(s.wardrobe))).look.top, 'levents'); assert.equal(parseWardrobe({ owned: [], look: s.wardrobe.look }).look.top, 'tee'); assert.equal(parseLook({ top: 'supreme' }).top, 'supreme');
});
