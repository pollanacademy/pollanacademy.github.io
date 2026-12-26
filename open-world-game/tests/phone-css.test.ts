import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../src/', import.meta.url), own = 'ui/phone/phone.css';
/** The class names a style sheet starts a rule with: `.name {`, `.name, `, `.name:hover`; those that stand below another class are safe. */
const names = (f: string) => new Set([...readFileSync(new URL(f, root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[{},;])\s*\.([a-z][\w-]*)(?=[\s,{:[>+])/g)].map(m => m[1]));
test('the phone shares no class name with another part of the game', () => {
  const mine = names(own), bad: string[] = []; for (const n of ['is-touch', 'cc', 'on', 'shooting']) mine.delete(n); assert.ok(mine.size > 60 && mine.has('pmap'));
  for (const f of (readdirSync(root, { recursive: true }) as string[]).map(f => f.replaceAll('\\', '/'))) if (f.endsWith('.css') && f !== own) for (const n of names(f)) if (mine.has(n)) bad.push(`.${n} in ${f}`);
  assert.deepEqual(bad, []);
});
