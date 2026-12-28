// Dig Buddies: who is unlocked when.  node tools/test_buddies.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BUDDIES, SHEET, frameOf, daysOf, has, buddyOf, addDay } from '../src/arena/buddies.js';

assert.equal(buddyOf({}).id, 'mole');
assert.equal(daysOf({}), 0);
assert.equal(daysOf({ day: 20261224 }), 1, 'an old save has one day');
assert.equal(buddyOf({ days: 2, buddy: 'scarab' }).id, 'mole', 'a locked buddy cannot ride');
assert.equal(buddyOf({ days: 3, buddy: 'scarab' }).id, 'scarab');
assert.equal(buddyOf({ days: 99, buddy: 'nobody' }).id, 'mole');
assert.ok(BUDDIES.every((b, i) => !i || b.days > BUDDIES[i - 1].days));

let saved = {}; const won = [];
for (let i = 0; i < 70; i++) { const r = addDay(saved); saved = { ...saved, days: r.days }; if (r.won) won.push([r.days, r.won.id]); }
assert.deepEqual(won, BUDDIES.slice(1).map(b => [b.days, b.id]));
assert.ok(BUDDIES.every(b => has(saved, b)));

const png = readFileSync(new URL('../' + SHEET.file, import.meta.url));
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [BUDDIES.length * SHEET.size, 4 * SHEET.size]);
assert.equal(frameOf(BUDDIES[7], true, true), 31);
console.log('buddies: all passed');
