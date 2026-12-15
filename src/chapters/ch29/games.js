// Chapter 29's own minigames. The action is the history:
//   estate   Japan under the occupation: break a landlord's estate up into
//            plots for the families who farm it
//   launch   a Hyundai yard: load a fleet of cars for export and keep the
//            ship level
//   harvest  a commune in the Great Leap Forward: split the brigades between
//            the fields and the backyard furnaces through a year of drought
// Facts from Stearns, World Civilizations, ch 29.
// playGame(S, root, kind, onEnd) draws inside S.panel. onEnd(won) closes it.
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { shuffle } from '../../core/util.js';

const L = 48, R = 432, MID = 240;
const INK = '#f3ecdc', GOLD = '#ffe6a8', SOFT = '#b8bcc8', GOOD = '#b0d890', BAD = '#ff9a8a';

export function playGame(S, root, kind, onEnd) {
  const spec = GAMES[kind];
  const E = { S, root, spec, hearts: 3, over: false, keys: {}, pointer: null };
  window.__learn = E;   // for a test robot
  const down = ev => { E.keys[ev.code] = true; if (!E.over && E.key) E.key(ev.code); else if (E.endKey) E.endKey(ev.code); };
  const up = ev => { E.keys[ev.code] = false; };
  const upd = (t, d) => { if (E.tick && !E.over) E.tick(Math.min(d, 50)); };
  S.input.keyboard.on('keydown', down);
  S.input.keyboard.on('keyup', up);
  S.events.on('update', upd);
  const timers = [];
  root.once('destroy', () => {
    S.input.keyboard.off('keydown', down); S.input.keyboard.off('keyup', up); S.events.off('update', upd);
    timers.forEach(t => t.remove(false));
    if (window.__learn === E) window.__learn = null;
  });

  E.add = o => { E.layer.add(o); return o; };
  E.t = (x, y, s, size = 12, color = INK, o = {}) => E.add(txt(S, x, y, s, { size, color, ...o }));
  E.box = (x, y, w, h, col, a = 1) => E.add(S.add.rectangle(x, y, w, h, col, a));
  E.img = (x, y, key) => E.add(S.add.image(x, y, key).setOrigin(0.5, 1));
  E.button = (x, y, w, h, label, fn) => E.add(button(S, x, y, w, h, label, fn, { size: 12 }));
  E.later = (ms, fn) => { const layer = E.layer; const t = S.time.delayedCall(ms, () => { if (layer === E.layer && layer.active) fn(); }); timers.push(t); return t; };
  E.say = (s, col = INK) => E.feed.setText(s).setColor(col);
  E.good = why => { sfx.play('ok'); if (why) E.say(why, GOOD); };
  E.bad = why => {
    if (E.over) return false;
    E.hearts--;
    sfx.play('bad'); S.cameras.main.shake(160, 0.006);
    const h = E.icons[E.hearts];
    if (h) S.tweens.add({ targets: h, scale: 0, duration: 250 });
    if (why) E.say(why, BAD);
    if (E.hearts <= 0) { E.over = true; E.later(1800, () => end(false)); return false; }
    return true;
  };
  E.win = () => { if (E.over) return; E.over = true; E.later(900, () => end(true)); };

  const fresh = () => {
    if (E.layer) E.layer.destroy(true);
    E.layer = S.add.container(0, 0);
    root.add(E.layer);
  };
  const end = won => {
    E.over = true; E.tick = null; E.key = null;
    fresh();
    sfx.play(won ? 'phase' : 'bad');
    E.t(MID, 54, won ? 'Done!' : 'You did not make it', 16, won ? GOLD : BAD, { ox: 0.5 });
    if (won) for (let i = 0; i < 3; i++) E.add(S.add.star(MID - 24 + i * 24, 84, 5, 4, 9, i < E.hearts ? 0xffe6a8 : 0x3a3a44).setStrokeStyle(1, 0x6a5a30));
    E.t(MID, 108, 'What you just learned', 12, SOFT, { ox: 0.5 });
    let y = 124;
    spec.learn.forEach(s => { y += E.t(L + 14, y, '- ' + s, 12, INK, { wrap: R - L - 28 }).height + 4; });
    const go = () => { E.endKey = null; onEnd(won); };
    const again = () => { E.endKey = null; start(); };
    if (won) E.button(MID - 40, 222, 80, 16, 'Continue', go);
    else { E.button(MID - 92, 222, 84, 16, 'Try again', again); E.button(MID + 8, 222, 84, 16, 'Leave', go); }
    E.endKey = code => { if (code === 'Space' || code === 'Enter') (won ? go : again)(); else if (code === 'Escape') go(); };
    E.act = () => (won ? go() : again());
  };
  const start = () => {
    fresh();
    Object.assign(E, { hearts: 3, over: false, tick: null, key: null, endKey: null, act: null, keys: {} });
    E.t(MID, 50, spec.goal, 12, SOFT, { ox: 0.5, wrap: 300, align: 'center' });
    E.icons = [0, 1, 2].map(i => E.add(S.add.star(L + 6 + i * 13, 70, 4, 2, 5.5, 0xc8564a).setStrokeStyle(1, 0x401410)));
    E.button(R - 36, 28, 40, 12, 'Quit', () => onEnd(false));
    spec.play(E);
    E.feed = E.t(MID, 221, E.intro || '', 11, INK, { ox: 0.5, wrap: 388, align: 'center' });
  };
  start();
  return E;
}

// ---------------------------------------------------------------- 1. breaking up the estate

const LAND = [
  'The American occupation broke up Japan\'s landed estates for the benefit of small farmers.',
  'The new small farmers quickly became politically conservative.',
  'The occupation gave women the vote and encouraged labor unions.',
  'Shinto was abolished as a state religion.',
  'Japan\'s military forces were disbanded and political prisoners were released.',
  'The occupation lasted until 1952.',
];

// Cut a W x H field into rectangles of 2 to 6 squares, by random straight cuts.
function cutPlots(W, H) {
  const out = [];
  const cut = (x, y, w, h) => {
    const a = w * h;
    if (a >= 2 && a <= 6 && (a === 2 || Math.random() < (a === 3 ? 0.55 : 0.8))) { out.push({ x, y, w, h }); return; }
    const opts = [];
    for (let k = 1; k < w; k++) if (k * h >= 2 && (w - k) * h >= 2) opts.push(['v', k]);
    for (let k = 1; k < h; k++) if (k * w >= 2 && (h - k) * w >= 2) opts.push(['h', k]);
    if (!opts.length) { out.push({ x, y, w, h }); return; }
    const [d, k] = opts[Math.random() * opts.length | 0];
    if (d === 'v') { cut(x, y, k, h); cut(x + k, y, w - k, h); } else { cut(x, y, w, k); cut(x, y + k, w, h - k); }
  };
  cut(0, 0, W, H);
  return out.every(r => r.w * r.h <= 6) ? out : cutPlots(W, H);
}

function estate(E) {
  const { S } = E;
  E.intro = 'Each number is a farm family and how many squares they work. Click one corner, then the other (or arrows and SPACE), to mark a plot round each family.';
  const W = 7, H = 4, C = 28, X0 = MID - W * C / 2, Y0 = 92;
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  // the estate: paddies with lit bunds and a shadow along the bottom edge
  E.box(MID, Y0 + H * C / 2 + 3, W * C + 6, H * C + 6, 0x2a3a1a);
  E.box(MID, Y0 + H * C + 4, W * C + 6, 4, 0x1a220e);
  let plots = [], cells = [], drawn = [], first = null, cur = 0, cursor, firstMark, fact = 0;
  const at = (x, y) => cells[y * W + x];
  const board = () => {
    [...cells.flatMap(c => [c.box, c.lab, c.hut].filter(Boolean)), ...drawn.flatMap(d => d.parts)].forEach(o => o.destroy());
    drawn = []; first = null;
    plots = cutPlots(W, H);
    cells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const cx = X0 + x * C + C / 2, cy = Y0 + y * C + C / 2;
      const box = E.add(S.add.rectangle(cx, cy, C - 2, C - 2, (x + y) % 2 ? 0x4a6a2a : 0x527430).setStrokeStyle(1, 0x7a9a4a)).setInteractive({ useHandCursor: true }).on('pointerdown', () => pick(y * W + x));
      cells.push({ x, y, cx, cy, box, n: 0, owner: null });
    }
    plots.forEach(p => {
      const c = at(p.x + (Math.random() * p.w | 0), p.y + (Math.random() * p.h | 0));
      c.n = p.w * p.h;
      c.hut = E.add(S.add.rectangle(c.cx, c.cy + 4, 14, 8, 0x8a6a4a).setStrokeStyle(1, 0x3a2a1a));
      c.lab = E.t(c.cx, c.cy - 7, String(c.n), 13, GOLD, { ox: 0.5, oy: 0.5 });
    });
    if (cursor) cursor.destroy();
    cursor = E.add(S.add.rectangle(cells[cur].cx, cells[cur].cy, C, C).setStrokeStyle(2, 0xffe6a8));
    if (firstMark) firstMark.destroy();
    firstMark = E.add(S.add.rectangle(0, 0, C - 4, C - 4, 0xffe6a8, 0.35)).setVisible(false);
    status.setText(`Plots ${drawn.length}/${plots.length}`);
  };
  const COLS = [0xc8a050, 0x8ab0c8, 0xc87a6a, 0xa8c87a, 0xb89ac8, 0xd8c890, 0x7ac8b0, 0xc8906a];
  const pick = k => {
    if (E.over) return;
    const c = cells[k];
    cur = k; cursor.setPosition(c.cx, c.cy);
    if (c.owner) { const d = c.owner; d.parts.forEach(o => o.destroy()); d.cells.forEach(o => { o.owner = null; }); drawn = drawn.filter(o => o !== d); first = null; firstMark.setVisible(false); status.setText(`Plots ${drawn.length}/${plots.length}`); return; }
    if (!first) { first = c; firstMark.setPosition(c.cx, c.cy).setVisible(true); return; }
    const x0 = Math.min(first.x, c.x), x1 = Math.max(first.x, c.x), y0 = Math.min(first.y, c.y), y1 = Math.max(first.y, c.y);
    first = null; firstMark.setVisible(false);
    const inside = cells.filter(o => o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1);
    const fams = inside.filter(o => o.n);
    const area = inside.length;
    if (inside.some(o => o.owner)) { E.say('That cuts into a plot you already marked. Click a plot to clear it.', BAD); return; }
    if (fams.length !== 1) { E.bad(fams.length ? 'Two families in one plot. Each family gets its own land.' : 'No family farms that land. Every plot goes to the family that works it.'); return; }
    if (fams[0].n !== area) { E.bad(`That family works ${fams[0].n} squares, and this plot is ${area}.`); return; }
    const col = COLS[drawn.length % COLS.length];
    const parts = [E.add(S.add.rectangle(X0 + x0 * C + (x1 - x0 + 1) * C / 2, Y0 + y0 * C + (y1 - y0 + 1) * C / 2, (x1 - x0 + 1) * C - 4, (y1 - y0 + 1) * C - 4, col, 0.3).setStrokeStyle(2, col))];
    const d = { cells: inside, parts };
    inside.forEach(o => { o.owner = d; });
    drawn.push(d);
    burst(S, fams[0].cx, fams[0].cy, col, 8, 18);
    E.good(LAND[fact++ % LAND.length]);
    status.setText(`Plots ${drawn.length}/${plots.length}`);
    if (cells.every(o => o.owner)) E.win();
  };
  const move = d => { cur = Math.max(0, Math.min(W * H - 1, cur + d)); cursor.setPosition(cells[cur].cx, cells[cur].cy); };
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') move(-1);
    if (code === 'ArrowRight' || code === 'KeyD') move(1);
    if (code === 'ArrowUp' || code === 'KeyW') move(-W);
    if (code === 'ArrowDown' || code === 'KeyS') move(W);
    if (code === 'Space' || code === 'Enter') pick(cur);
  };
  board();
  E.act = () => { cells.forEach(o => { o.owner = o.owner || {}; }); E.win(); };
}

// ---------------------------------------------------------------- 2. loading the car ship

const SHIPS = [
  'Hyundai built ships, including petroleum supertankers.',
  'By the 1970s Korea was selling steel and automobiles in markets around the world.',
  'Hyundai workers put in six-day weeks with three vacation days a year.',
  'Workers held almost worshipful ceremonies when a fleet of cars was shipped abroad.',
  'Hyundai also built housing for its workers, schools and a technical college.',
  'Hyundai virtually governed Korea\'s southeastern coast.',
];

function launch(E) {
  const { S } = E;
  E.intro = 'Each car tips the ship toward its side. LEFT/RIGHT (or click a bay) to pick a bay, SPACE (or click again) to park. Keep her level.';
  const BAYS = 8, BW = 34, SX = MID, DECK = [170, 140], LIMIT = 7, NEED = 14;
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  E.box(MID, 206, 384, 26, 0x1a3a5a);   // the harbour
  for (let i = 0; i < 14; i++) E.box(L + 14 + i * 28, 198 + (i % 3) * 6, 12, 1, 0xa8c8e0, 0.5);
  const ship = [];   // [obj, dx, dy] parts that tilt with the deck
  const part = (o, dx, dy) => { ship.push([o, dx, dy]); return o; };
  part(E.box(SX, 190, BAYS * BW + 24, 22, 0x2a3a4a), 0, 190);   // hull, dark navy
  part(E.box(SX, 181, BAYS * BW + 24, 3, 0x5a6a7a), 0, 181);   // its lit rail
  part(E.box(SX, 198, BAYS * BW + 20, 4, 0x8a2e24), 0, 198);   // red boot topping at the waterline
  part(E.box(SX, 186, BAYS * BW + 24, 8, 0x223040), 0, 186);   // the hull's shaded lower side
  part(E.box(SX, 171, BAYS * BW + 8, 3, 0x6a7a8a), 0, 171);   // lower car deck
  part(E.box(SX, 141, BAYS * BW + 8, 3, 0x6a7a8a), 0, 141);   // upper car deck
  part(E.box(SX, 143, BAYS * BW + 8, 2, 0x1a2430, 0.8), 0, 143);   // its shadow on the cars below
  for (let k = 0; k <= BAYS; k++) part(E.box(SX + (k - BAYS / 2) * BW, 156, 2, 28, 0x4a5a6a), (k - BAYS / 2) * BW, 156);   // deck pillars
  part(E.box(SX + BAYS * BW / 2 + 4, 122, 20, 36, 0xd8d8d0), BAYS * BW / 2 + 4, 122);
  part(E.box(SX + BAYS * BW / 2 + 9, 122, 6, 36, 0xa8a8a0), BAYS * BW / 2 + 9, 122);   // bridge house
  part(E.box(SX + BAYS * BW / 2 + 4, 112, 16, 3, 0x2a3a4a), BAYS * BW / 2 + 4, 112);
  const bx = i => (i - (BAYS - 1) / 2) * BW;
  const slots = [];
  for (let d = 0; d < 2; d++) for (let i = 0; i < BAYS; i++) {
    const z = part(E.add(S.add.rectangle(SX + bx(i), DECK[d] - 6, BW - 4, 14, 0xffffff, 0.06).setStrokeStyle(1, 0x5a6a7a)), bx(i), DECK[d] - 6);
    z.setInteractive({ useHandCursor: true }).on('pointerdown', () => tap(i));
    slots.push({ d, i, car: null, z });
  }
  const lean = E.t(MID, 92, '', 11, SOFT, { ox: 0.5 });
  const level = E.box(MID, 104, 120, 3, 0x5a6a7a); const bubble = E.box(MID, 104, 6, 6, 0xb0d890);
  const nextCar = E.t(L + 4, 80, '', 11, INK);
  const CARCOL = [0xc8564a, 0xd8d8d0, 0x4a6a9a, 0xe8b84a, 0x3a3a44];
  let cur = 3, torque = 0, loaded = 0, angle = 0, queue = [], fact = 0;
  const cursor = E.box(SX + bx(cur), 120, 8, 6, 0xffe6a8);
  const newCar = () => (Math.random() < 0.35 ? 2 : 1);
  queue = [newCar(), newCar()];
  const park = i => {
    if (E.over) return;
    const slot = slots.find(s => s.i === i && !s.car && s.d === 0) || slots.find(s => s.i === i && !s.car);
    if (!slot) { E.say('That bay is full on both decks. Pick another.', SOFT); return; }
    const w = queue.shift(); queue.push(newCar());
    const col = CARCOL[(loaded * 3) % CARCOL.length];
    const car = [part(E.box(SX + bx(i), DECK[slot.d] - 5, w === 2 ? 26 : 18, 8, col), bx(i), DECK[slot.d] - 5),
      part(E.box(SX + bx(i), DECK[slot.d] - 10, w === 2 ? 16 : 10, 4, col), bx(i), DECK[slot.d] - 10),
      part(E.box(SX + bx(i), DECK[slot.d] - 1, w === 2 ? 26 : 18, 1, 0x0a0a10, 0.6), bx(i), DECK[slot.d] - 1)];
    slot.car = { w, car };
    torque += w * (i - (BAYS - 1) / 2);
    loaded++;
    sfx.play('select');
    if (Math.abs(torque) > LIMIT) {
      if (!E.bad('She lists too far! Cars could roll. That car comes back off.')) return;
      torque -= w * (i - (BAYS - 1) / 2); loaded--;
      car.forEach(o => { o.destroy(); const k = ship.findIndex(p => p[0] === o); if (k >= 0) ship.splice(k, 1); });
      slot.car = null;
      return;
    }
    if (loaded % 3 === 0) E.good(SHIPS[fact++ % SHIPS.length]);
    if (loaded >= NEED) { burst(S, MID, 130, 0xffe6a8, 20, 40); E.say('Fully loaded and level. The fleet ships out to the world.', GOOD); E.win(); }
  };
  const tap = i => { if (i === cur) park(i); else cur = i; };
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') cur = Math.max(0, cur - 1);
    if (code === 'ArrowRight' || code === 'KeyD') cur = Math.min(BAYS - 1, cur + 1);
    if (code === 'Space' || code === 'Enter') park(cur);
  };
  let time = 0;
  E.tick = dt => {
    time += dt;
    angle += (torque * 0.012 - angle) * Math.min(1, dt / 200);
    const sway = Math.sin(time / 700) * 0.004;
    ship.forEach(([o, dx, dy]) => o.setPosition(SX + dx, dy + Math.round(dx * (angle + sway))));
    cursor.setPosition(SX + bx(cur), 120 + Math.round(bx(cur) * angle));
    bubble.setPosition(MID + Math.max(-58, Math.min(58, torque * 8)), 104).setFillStyle(Math.abs(torque) > LIMIT - 2 ? 0xff9a8a : 0xb0d890);
    lean.setText(torque === 0 ? 'Level' : `Leaning ${torque < 0 ? 'left' : 'right'} ${Math.abs(torque * 2)}`);
    nextCar.setText(`Next: ${queue[0] === 2 ? 'big car' : 'small car'}, then ${queue[1] === 2 ? 'big' : 'small'}`);
    status.setText(`Cars ${loaded}/${NEED}`);
  };
  E.act = () => { loaded = NEED; E.win(); };
}

// ---------------------------------------------------------------- 3. a year of the Great Leap

const LEAP = [
  'Mao wanted industry built inside the peasant communes, not in big city plants.',
  'Backyard furnaces relied on labor, not machines, and their output was dismal.',
  'A campaign to kill sparrows let insect pests multiply and ravage the crops.',
  'Fuel for the furnaces sped the cutting of China\'s forests, and erosion followed.',
  'Drought combined with the commune failures to turn the Leap into a giant step backward.',
  'For the first time since 1949, China had to import large amounts of grain.',
];
const MONTHS = [
  { name: 'Spring', note: 'The commune leader wants steel from the backyard furnaces this year.', yield: 3 },
  { name: 'Early summer', note: 'Brigades are banging pots to drive the sparrows away.', yield: 3 },
  { name: 'Summer', note: 'With the sparrows gone, insects are eating the rice.', yield: 2, pests: true },
  { name: 'Late summer', note: 'Drought. The paddies are drying out.', yield: 1, drought: true },
  { name: 'Autumn', note: 'Harvest time, if anyone is left in the fields to bring it in.', yield: 3 },
  { name: 'Winter', note: 'The furnaces want more wood. The hills are nearly bare.', yield: 1 },
];

function harvest(E) {
  const { S } = E;
  E.intro = 'LEFT/RIGHT (or click a side) to move brigades between the rice fields and the furnaces, then SPACE (or Work) to work the season. The commune eats 6 sacks a season.';
  const N = 8, EAT = 6, MINFURN = 2;
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  // left: terraced rice fields, right: a row of backyard furnaces, a hill of trees behind
  for (let k = 0; k < 3; k++) { E.box(150, 182 - k * 16, 170 - k * 24, 12, [0x4a6a2a, 0x527430, 0x5a7a34][k]); E.box(150, 189 - k * 16, 170 - k * 24, 3, 0x2a3a1a); E.box(150, 176 - k * 16, 170 - k * 24, 1, 0x8ab05a); }
  const furnaces = [300, 344, 388].map(x => E.add(S.add.image(x, 194, 'c29_furnace').setOrigin(0.5, 1).setScale(0.7)));
  const glow = E.add(S.add.ellipse(344, 150, 160, 70, 0xff8a3a, 0).setBlendMode(1));
  const trees = [];
  for (let i = 0; i < 12; i++) trees.push(E.add(S.add.triangle(280 + i * 11, 136, 0, 14, 5, 0, 10, 14, 0x2a4a2a)));
  E.box(MID, 197, 384, 6, 0x4a3a2a);
  E.add(S.add.rectangle(150, 150, 190, 80, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => move(-1));
  E.add(S.add.rectangle(344, 150, 150, 80, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => move(1));
  const people = [];
  for (let i = 0; i < N; i++) people.push(E.add(S.add.image(0, 0, 'c29_brigade').setOrigin(0.5, 1).setScale(0.7)));
  const season = E.t(L + 4, 78, '', 12, GOLD);
  const note = E.t(L + 4, 92, '', 11, SOFT, { wrap: 250 });
  const tally = E.t(R - 4, 80, '', 11, INK, { ox: 1, align: 'right' });
  E.button(MID - 30, 202, 60, 14, 'Work', () => work());
  let furn = 3, m = 0, grain = 6, steel = 0, forest = 12, fact = 0;
  const lay = () => {
    people.forEach((p, i) => {
      const toF = i >= N - furn;
      const k = toF ? i - (N - furn) : i;
      p.setPosition(toF ? 290 + k * 16 : 88 + k * 22, toF ? 198 : 184 - (k % 3) * 16);
    });
    glow.setAlpha(0.05 + furn * 0.03);
    trees.forEach((t, i) => t.setVisible(i < forest));
    season.setText(m < MONTHS.length ? `${MONTHS[m].name}, 1958` : 'The year is over');
    note.setText(m < MONTHS.length ? MONTHS[m].note : '');
    tally.setText(`Rice ${grain} sacks\nSteel ${steel} lumps\nFields ${N - furn}, furnaces ${furn}`);
    status.setText(`Season ${Math.min(m + 1, MONTHS.length)}/${MONTHS.length}`);
  };
  const move = d => {
    if (E.over) return;
    const f = Math.max(0, Math.min(N, furn + d));
    if (f < MINFURN) { E.say('The commune leader will not allow fewer than 2 brigades at the furnaces.', BAD); return; }
    furn = f; lay();
  };
  const work = () => {
    if (E.over || m >= MONTHS.length) return;
    const mo = MONTHS[m];
    let y = mo.yield;
    if (forest < 6) y = Math.max(0, y - 1);   // bare hills wash away topsoil
    const crop = Math.round((N - furn) * y / 2);
    grain += crop - EAT;
    steel += Math.floor(furn / 2);
    forest = Math.max(0, forest - Math.ceil(furn / 2));
    burst(S, 150, 150, 0xd8c890, 8, 24);
    if (furn) burst(S, 344, 150, 0xff8a3a, 6, 20);
    m++;
    if (grain < 0) {
      grain = 0;
      if (!E.bad(`Only ${crop} sacks came in. The commune went hungry this season.`)) { lay(); return; }
    } else E.good(LEAP[fact++ % LEAP.length]);
    lay();
    if (m >= MONTHS.length) { E.say('You fed the commune through the year. Many real communes could not.', GOOD); E.win(); }
  };
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') move(-1);
    if (code === 'ArrowRight' || code === 'KeyD') move(1);
    if (code === 'Space' || code === 'Enter') work();
  };
  lay();
  E.act = () => { m = MONTHS.length; E.win(); };
}

export const GAMES = {
  estate: {
    goal: 'Break up the landlord\'s estate into a plot for each farm family',
    learn: ['The American occupation broke up big landed estates for small farmers', 'It also gave women the vote, encouraged unions and ended state Shinto', 'The new small farmers became politically conservative'],
    play: estate,
  },
  launch: {
    goal: 'Load 14 cars for export and keep the ship level',
    learn: ['Huge firms like Hyundai led South Korea\'s fast industrial growth', 'Hyundai built ships, cars, housing and schools on the southeast coast', 'By the 1970s Korea sold steel and cars around the world'],
    play: launch,
  },
  harvest: {
    goal: 'Feed the commune through a year of the Great Leap Forward',
    learn: ['The Great Leap Forward pushed small backyard industry into the communes', 'Furnaces, the sparrow campaign and drought wrecked the harvests', 'The worst famine of the communist era followed, and the Leap was ended by 1960'],
    play: harvest,
  },
};
