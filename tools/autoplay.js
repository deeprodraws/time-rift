// A robot player for testing. It plays the overworld the way a person does:
// it holds W A S D to walk (finding its own way around walls), presses Space
// to talk and to turn pages, and presses 1-3 to answer questions. Every key
// goes through the game's real keyboard input, so anything that would stop a
// player (a blocked door, an unreachable person, a stuck conversation) stops
// the robot too.
//
// Not part of the game: load it from the browser console on a local copy.
//   const bot = (await import('/tools/autoplay.js')).default;
//   bot.run([['talk', 'Grand Vizier'], ['exit', '{'], ['items'], ['shards', 1], ['gate']]);
//   bot.log      what happened so far
//   bot.done     true when the list is finished (bot.failed says if it gave up)

const CODES = { W: 87, A: 65, S: 83, D: 68, SPACE: 32, 1: 49, 2: 50, 3: 51 };
const NAMES = { W: ['w', 'KeyW'], A: ['a', 'KeyA'], S: ['s', 'KeyS'], D: ['d', 'KeyD'], SPACE: [' ', 'Space'], 1: ['1', 'Digit1'], 2: ['2', 'Digit2'], 3: ['3', 'Digit3'] };
const held = new Set();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const world = () => window.timeRift.scene.getScene('World');
const active = () => window.timeRift.scene.getScenes(true).map(s => s.scene.key);

function key(name, down) {
  if (down === held.has(name)) return;
  down ? held.add(name) : held.delete(name);
  const [k, code] = NAMES[name];
  window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k, code, keyCode: CODES[name], which: CODES[name], bubbles: true }));
}
const release = () => ['W', 'A', 'S', 'D'].forEach(n => key(n, false));
async function tap(name) { key(name, true); await sleep(60); key(name, false); await sleep(60); }

const bot = { log: [], done: true, failed: null, keys: 0 };
const say = s => bot.log.push(s);
const T = 16, cx = tx => tx * T + 8, cy = ty => ty * T + 14;
const tileOf = (x, y) => [Math.floor(x / T), Math.floor((y - 3) / T)];

// Deal with whatever is on screen (a conversation, a question) until the player is free to walk.
async function settle(max = 20000) {
  const t0 = performance.now();
  while (performance.now() - t0 < max) {
    if (!active().includes('World')) return true;
    const w = world();
    if (w.dialog.active) { release(); await tap('SPACE'); bot.keys++; }
    else if (w.quiz) { release(); if (!w.quiz.done && w.time.now - w.quiz.openedAt > 350) { await tap(String(w.quiz.q.answer + 1)); bot.keys++; } }
    else if (!w.busy()) return true;
    await sleep(90);
  }
  say('!! still busy after ' + max + 'ms');
  return false;
}

// Shortest way over the tiles from the player to any tile accepted by `goal`.
function route(w, goal, allow) {
  const rows = w.rows, H = rows.length, Wd = rows[0].length;
  const exits = w.area.exits || {};
  const bad = new Set();
  w.npcs.forEach(n => bad.add(tileOf(n.x, n.y).join()));
  if (w.gate) { const [gx, gy] = tileOf(w.gate.x, w.gate.y); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) bad.add((gx + dx) + ',' + (gy + dy)); }
  const ok = (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= Wd || ty >= H) return false;
    const k = tx + ',' + ty;
    if (allow && allow(tx, ty)) return w.free(cx(tx), cy(ty));
    if (bad.has(k) || exits[rows[ty][tx]]) return false;
    return w.free(cx(tx), cy(ty));
  };
  const start = tileOf(w.px, w.py), from = new Map([[start.join(), null]]), todo = [start];
  while (todo.length) {
    const [x, y] = todo.shift();
    if (goal(x, y)) { const path = []; for (let k = x + ',' + y; k; k = from.get(k)) path.unshift(k.split(',').map(Number)); return path; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (x + dx) + ',' + (y + dy);
      if (!from.has(k) && ok(x + dx, y + dy)) { from.set(k, x + ',' + y); todo.push([x + dx, y + dy]); }
    }
  }
  return null;
}

// Hold the keys that lead to (x, y) until we get there.
async function walkTo(x, y, stopIf) {
  let last = performance.now(), lx = -1, ly = -1;
  for (;;) {
    if (!active().includes('World')) { release(); return true; }
    const w = world();
    if (stopIf && stopIf(w)) { release(); return true; }
    if (w.busy()) { release(); if (w.leaving) { await sleep(100); last = performance.now(); continue; } if (!await settle()) return false; last = performance.now(); continue; }
    const dx = x - w.px, dy = y - w.py;
    if (Math.abs(dx) < 1.6 && Math.abs(dy) < 1.6) { release(); return true; }
    key('D', dx > 1.5); key('A', dx < -1.5); key('S', dy > 1.5); key('W', dy < -1.5);
    if (Math.abs(w.px - lx) + Math.abs(w.py - ly) > 0.5) { lx = w.px; ly = w.py; last = performance.now(); }
    if (performance.now() - last > 1500) { release(); return 'stuck'; }
    await sleep(16);
  }
}

async function go(goal, allow, stopIf, what) {
  for (let tries = 0; tries < 6; tries++) {
    await settle();
    const w = world();
    const path = route(w, goal, allow);
    if (!path) { say(`!! no way to ${what} from ${tileOf(w.px, w.py)} in ${w.state.area}`); return false; }
    let r = true;
    for (const [tx, ty] of path.slice(1)) { r = await walkTo(cx(tx), cy(ty), stopIf); if (r !== true) break; if (stopIf && stopIf(world())) return true; }
    if (r === true) return true;
    if (r === false) return false;
    await sleep(200);   // stuck on something that moved: look again
  }
  say(`!! kept getting stuck on the way to ${what}`);
  return false;
}

const actions = {
  async talk(name) {
    const find = () => world().npcs.find(n => n.def.name === name);
    if (!find()) { say(`!! nobody called ${name} in ${world().state.area}`); return false; }
    const next = (tx, ty) => { const n = find(), [nx, ny] = tileOf(n.x, n.y); return Math.abs(tx - nx) + Math.abs(ty - ny) === 1; };
    // People who stroll about may have moved by the time we arrive: walk up again.
    for (let i = 0; i < 5 && !world().near(find(), 22); i++) if (!await go(next, null, w => w.near(find(), 15), 'reach ' + name)) return false;
    const w = world(), n = find();
    if (!w.near(n, 24)) { say(`!! stopped too far from ${name}`); return false; }
    const before = JSON.stringify(w.state.flags) + w.state.shards;
    await sleep(300);
    await tap('SPACE');
    await sleep(150);
    if (!world().dialog.active) { say(`!! Space did not start a talk with ${name}`); return false; }
    await settle(40000);
    const s = world().state;
    say(`talked to ${name}${JSON.stringify(s.flags) + s.shards === before ? ' (nothing new)' : ''} | shards ${s.shards} | goal: ${world().goal()}`);
    return true;
  },
  async walk([px, py]) {   // to a spot in map pixels, for carry-and-drop jobs
    const [ix, iy] = tileOf(px, py);
    return go((tx, ty) => tx === ix && ty === iy, null, null, `walk to ${ix},${iy}`);
  },
  async exit(ch) {
    const w0 = world(), from = w0.state.area;
    if (!(w0.area.exits || {})[ch]) { say(`!! no exit ${ch} in ${from}`); return false; }
    const is = (tx, ty) => w0.rows[ty][tx] === ch;
    if (!await go(is, is, w => w.state.area !== from || w.leaving, 'exit ' + ch)) return false;
    for (let i = 0; i < 80 && (world().state.area === from || world().leaving); i++) { await sleep(100); if (world().dialog.active) break; }
    await sleep(500);
    if (world().state.area === from) { await settle(); say(`!! exit ${ch} of ${from} did not let me through`); return false; }
    await settle();
    say(`${from} -> ${world().state.area} (${world().area.name})`);
    return true;
  },
  async items() {
    let n = 0;
    for (;;) {
      const w = world(), it = w.items.find(i => i.img.visible);
      if (!it) break;
      const [ix, iy] = tileOf(it.x, it.y), count = w.items.length;
      if (!await go((tx, ty) => tx === ix && ty === iy, null, w2 => w2.items.length < count, 'an item')) return false;
      await settle(); n++;
    }
    say(`picked up ${n} item(s)`);
    return true;
  },
  async shards(want = 99) {
    let n = 0;
    while (n < want) {
      const w = world(), sh = w.shards[0];
      if (!sh) break;
      const [ix, iy] = tileOf(sh.x, sh.y), count = w.shards.length;
      if (!await go((tx, ty) => tx === ix && ty === iy, null, w2 => w2.shards.length < count, 'a shard')) return false;
      await settle(); n++;
    }
    say(`collected ${n} shard(s) | shards ${world().state.shards}`);
    return true;
  },
  async gate() {
    const w = world();
    if (!w.gate) { say('!! no gate here'); return false; }
    const [gx, gy] = tileOf(w.gate.x, w.gate.y), is = (tx, ty) => tx === gx && ty === gy, nearGate = (tx, ty) => Math.abs(tx - gx) <= 1 && Math.abs(ty - gy) <= 1;
    if (!await go(is, nearGate, w2 => w2.leaving || !active().includes('World'), 'the gate')) return false;
    for (let i = 0; i < 40 && active().includes('World'); i++) await sleep(100);
    say('after the gate: ' + active().join(','));
    return !active().includes('World');
  }
};

bot.run = async list => {
  bot.done = false; bot.failed = null;
  const t0 = performance.now();
  for (const [name, arg] of list) {
    let ok = false;
    try { ok = await actions[name](arg); } catch (e) { say('!! error in ' + name + ': ' + e.message); }
    release();
    if (!ok) { bot.failed = `${name} ${arg ?? ''}`; break; }
  }
  say(`${bot.failed ? 'STOPPED at ' + bot.failed : 'FINISHED'} after ${Math.round((performance.now() - t0) / 1000)}s, ${bot.keys} key presses besides walking`);
  bot.done = true;
};

window.autoplay = bot;
export default bot;
