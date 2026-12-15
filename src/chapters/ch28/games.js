// Chapter 28's own minigames. The action is the history:
//   budget  sell a new nation's cocoa when the price is up, pay the state's
//           bills, and fund roads, factories, a dam and a clinic
//   dam     the Aswan High Dam: new fields, a booming population, snails in
//           the still canals and delta soil without its silt
//   crowd   Tehran, 1978: win over every group the shah has angered
// Facts from Stearns, World Civilizations, ch 28, in our own words.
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

// ---------------------------------------------------------------- 1. the budget

const PROJECTS = [
  { key: 'road', name: 'Road', cost: 22, why: 'A new road. Leaders planned roads on money from the good price years.' },
  { key: 'clinic', name: 'Clinic', cost: 26, why: 'A clinic. Health care was one of the big promises of independence.' },
  { key: 'factory', name: 'Factory', cost: 34, why: 'A factory. New nations hoped industry would carry their growing populations.' },
  { key: 'dam', name: 'Dam', cost: 40, why: 'A dam. Big projects like this were the pride of the new states.' },
];
const YEAR_MS = 5200, YEARS = 12;

function budget(E) {
  const { S } = E;
  E.intro = 'Press SPACE (or Sell) when the cocoa price is high. Click a project (or 1 to 4) to build it. Every year the state\'s bills are paid first.';
  // the planning office: a chart on the wall, the warehouse, the projects board
  E.box(MID, 106, 384, 58, 0x101418, 0.82);
  E.add(S.add.rectangle(MID, 106, 384, 58).setStrokeStyle(1, 0x6a7a8a, 0.8));
  for (let y = 84; y <= 128; y += 11) E.box(MID, y, 380, 1, 0x2a3440);
  E.t(L + 4, 78, 'Cocoa price', 10, '#e0b040');
  E.t(L + 4, 88, 'Factory goods', 10, '#9ab8d8');
  const chart = E.add(S.add.graphics());
  E.box(118, 160, 136, 34, 0x2a1e14, 0.85);
  E.t(52, 145, 'Warehouse', 10, SOFT);
  const sacks = [];
  for (let i = 0; i < 6; i++) sacks.push(E.img(66 + i * 20, 176, 'c28_g_cocoa').setVisible(false));
  const sell = E.button(196, 150, 54, 20, 'Sell', () => doSell());
  const money = E.t(R - 4, 142, '', 13, GOLD, { ox: 1 });
  const yearTxt = E.t(R - 4, 158, '', 11, SOFT, { ox: 1 });
  const billTxt = E.t(R - 4, 172, '', 10, '#e0a090', { ox: 1 });
  const cards = PROJECTS.map((p, i) => {
    const x = 92 + i * 96, y = 202;
    const bg = E.box(x, y, 88, 24, 0x1a1e26, 0.9).setStrokeStyle(1, 0x5a6470);
    E.img(x - 30, y + 11, 'c28_g_' + p.key);
    const t = E.t(x - 16, y - 9, `${i + 1}. ${p.name}`, 10, INK);
    const c = E.t(x - 16, y + 1, '', 10, GOLD);
    bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => build(i));
    return { p, bg, t, c, built: false };
  });
  let cash = 10, stock = 2, grow = 0, clock = 0, year = 1, built = 0, hist = [], made = [], said = {};
  const trend = () => 8.2 - 3.8 * (year - 1) / (YEARS - 1);          // export prices slide over time
  const goods = () => 1 + 0.06 * (year - 1);                          // what you buy costs more
  let price = trend();
  const bills = () => Math.round(9 + year * 0.6);
  const cost = p => Math.round(p.cost * goods());
  const once = (k, s, col) => { if (said[k]) return; said[k] = 1; E.say(s, col || SOFT); };
  const show = () => {
    money.setText(`Treasury ${cash}`);
    yearTxt.setText(`Year ${Math.min(year, YEARS)} of ${YEARS}`);
    billTxt.setText(`Bills each year ${bills()}`);
    sacks.forEach((s, i) => s.setVisible(i < stock));
    cards.forEach(c => {
      c.c.setText(c.built ? 'Built' : `Cost ${cost(c.p)}`).setColor(c.built ? GOOD : cash >= cost(c.p) ? GOLD : '#8a8a90');
      c.bg.setStrokeStyle(1, c.built ? 0x7ac05a : cash >= cost(c.p) ? 0xffe6a8 : 0x5a6470);
    });
  };
  const draw = () => {
    chart.clear();
    const X = i => L + 6 + i * (372 / 59), Y = v => 128 - (v - 1) * 4;
    chart.lineStyle(1, 0x9ab8d8, 0.9);
    chart.beginPath();
    made.forEach((v, i) => (i ? chart.lineTo(X(i), Y(v)) : chart.moveTo(X(i), Y(v))));
    chart.strokePath();
    chart.lineStyle(2, 0xe0b040, 1);
    chart.beginPath();
    hist.forEach((v, i) => (i ? chart.lineTo(X(i), Y(v)) : chart.moveTo(X(i), Y(v))));
    chart.strokePath();
    if (hist.length) chart.fillStyle(0xffe6a8, 1).fillCircle(X(hist.length - 1), Y(hist[hist.length - 1]), 2.5);
  };
  const doSell = () => {
    if (E.over || !stock) return;
    const got = Math.round(stock * price);
    cash += got; stock = 0;
    sfx.play('pickup');
    burst(S, 196, 150, 0xe0b040, 8, 18);
    if (price >= trend() + 1.5) E.good(`Sold high for ${got}. Planners counted on years like this one.`);
    else if (price <= trend() - 1.5) E.say(`Sold low for only ${got}. Prices of crops like cocoa swing widely.`, BAD);
    else E.say(`Sold for ${got}.`, SOFT);
    show();
  };
  const build = i => {
    const c = cards[i];
    if (E.over || !c || c.built) return;
    if (cash < cost(c.p)) { E.say('Not enough in the treasury yet. Sell when the price is high.', BAD); return; }
    cash -= cost(c.p); c.built = true; built++;
    sfx.play('phase');
    burst(S, c.bg.x, c.bg.y, 0x7ac05a, 10, 22);
    E.good(c.p.why);
    show();
    if (built >= PROJECTS.length) E.win();
  };
  E.key = code => {
    if (code === 'Space' || code === 'Enter') doSell();
    const m = /^Digit([1-4])$/.exec(code);
    if (m) build(Number(m[1]) - 1);
  };
  E.tick = dt => {
    clock += dt; grow += dt;
    // the price: a slow slide plus the swings of the world market
    const t = clock / 1000;
    price = Math.max(1.5, trend() + 2.6 * Math.sin(t * 1.15) + 1.1 * Math.sin(t * 2.7 + 1));
    if (grow > 900) {
      grow = 0;
      if (stock < 6) stock++;
      else once('full', 'The warehouse is full. Crops sitting too long earn nothing.', SOFT);
      hist.push(price); made.push(4 * goods());
      if (hist.length > 60) { hist.shift(); made.shift(); }
      draw(); show();
    }
    if (year >= 3) once('slide', 'Look at the lines. Crop prices fall over time, while factory goods cost more.');
    if (clock >= year * YEAR_MS) {
      year++;
      cash -= bills();
      floatText(R - 40, 186, `Officials, schools, public works: -${bills()}`);
      if (cash < 0) {
        cash = 0;
        show();
        if (!E.bad('A slump left too little to pay the bills. The country falls into debt.')) return;
      } else once('bills', 'Little was left once officials were paid and schools and public works were funded.');
      if (year > YEARS) {
        E.hearts = 1;
        E.bad('Twelve years are up with plans still unfinished, as in many new nations.');
        return;
      }
      show();
    }
  };
  const floatText = (x, y, s) => {
    const t = E.t(x, y, s, 9, '#e0a090', { ox: 1 });
    S.tweens.add({ targets: t, y: y - 10, alpha: 0, duration: 1400, onComplete: () => t.destroy() });
  };
  draw(); show();
  // the robot: a good sale, then the next project
  E.act = () => {
    cash += 45; show();
    const i = cards.findIndex(c => !c.built);
    if (i >= 0) build(i);
  };
}

// ---------------------------------------------------------------- 2. the Aswan High Dam

const COLS = 7;
const DAM_MS = 60000;

function dam(E) {
  const { S } = E;
  E.intro = 'Click (or arrows and SPACE): plant new fields, harvest gold ones, and clear snails from the canals. Feed Egypt through the 1960s.';
  // the lake behind the dam, the wall, the river and the fields of the valley
  E.box(MID, 76, 384, 18, 0x2a5a7a, 0.92);
  for (let x = L + 10; x < R; x += 22) E.box(x, 72 + (x % 3), 10, 1, 0x6aa0c0, 0.7);
  E.box(MID, 88, 384, 8, 0x9a968c); E.box(MID, 85, 384, 2, 0xc8c4b8); E.box(MID, 92, 384, 2, 0x5a5850);
  for (let x = L + 30; x < R; x += 60) E.box(x, 88, 4, 8, 0x6a665e);
  E.t(MID, 70, 'Lake Nasser', 9, '#c8e0f0', { ox: 0.5 });
  E.box(MID, 100, 384, 8, 0x3a7aa0, 0.95);
  const TOPY = 116, CANY = 140, BOTY = 162;
  E.box(MID, CANY, 384, 6, 0x4a7a8a, 0.9);
  const colX = i => L + 28 + i * 54;
  const tiles = [];
  for (const y of [TOPY, BOTY]) for (let i = 0; i < COLS; i++) {
    const bg = E.box(colX(i), y, 48, 18, 0xc8a870);
    const icon = E.img(colX(i), y + 9, 'c28_g_wheat').setVisible(false).setScale(0.8);
    tiles.push({ bg, icon, x: colX(i), y, row: y === TOPY ? 0 : 2, col: i, state: 'desert', t: 0, soil: 3 });
  }
  const snails = [];
  for (let i = 0; i < COLS; i++) {
    const img = E.img(colX(i), CANY + 5, 'c28_g_snail').setVisible(false);
    snails.push({ img, x: colX(i), y: CANY, row: 1, col: i, on: false, t: 0 });
  }
  E.box(L + 4 + 90, 186, 182, 8, 0x000000, 0.45);
  const foodBar = E.add(S.add.rectangle(L + 4, 186, 1, 6, 0x7ac05a).setOrigin(0, 0.5));
  E.t(L + 4, 192, 'Food', 9, GOOD);
  const famIcon = E.img(R - 70, 196, 'c28_g_family');
  const popTxt = E.t(R - 56, 182, '', 11, INK);
  const clockTxt = E.t(R - 2, 64, '', 11, GOLD, { ox: 1 });
  const cursor = E.add(S.add.rectangle(colX(0), TOPY, 52, 22).setStrokeStyle(1, 0xffe6a8));
  let cx = 0, cy = 0, food = 14, pop = 26, clock = 0, newLand = 1200, snailT = 3500, said = {};
  const once = (k, s, col) => { if (said[k]) return; said[k] = 1; E.say(s, col || SOFT); };
  const paint = t => {
    const col = { desert: 0xc8a870, new: 0x9a8a50, grow: 0x6a9a3a, ready: 0xd8b440, tired: 0x8a6a48 }[t.state];
    t.bg.fillColor = col;
    t.bg.setStrokeStyle(t.state === 'new' || t.state === 'ready' ? 1 : 0, 0xffe6a8);
    t.icon.setVisible(t.state === 'grow' || t.state === 'ready').setAlpha(t.state === 'grow' ? 0.55 : 1);
  };
  const hit = (row, col) => {
    if (E.over) return;
    if (row === 1) {
      const s = snails[col];
      if (!s.on) return;
      s.on = false; s.img.setVisible(false);
      sfx.play('ok'); burst(S, s.x, s.y, 0x9ad0e8, 6, 12);
      once('snail', 'The dam stopped the yearly flood. Still water let snails that carry blinding parasites spread.');
      return;
    }
    const t = tiles.find(k => k.row === row && k.col === col);
    if (!t) return;
    if (t.state === 'new') {
      t.state = 'grow'; t.t = 2600; paint(t); sfx.play('pickup');
      once('new', 'The dam\'s water opened new land to farming.');
    } else if (t.state === 'ready') {
      const gain = t.soil;
      food = Math.min(20, food + gain + 1);
      t.soil = Math.max(1, t.soil - 1);
      t.state = t.soil <= 1 ? 'tired' : 'new';
      paint(t);
      sfx.play('ok'); burst(S, t.x, t.y, 0xe8c860, 8, 16);
      if (t.soil <= 2) once('silt', 'The silt the Nile once carried is stuck behind the dam. The delta soil grows poorer.');
    } else if (t.state === 'tired') {
      t.state = 'grow'; t.t = 4200; paint(t); sfx.play('pickup');
    }
  };
  tiles.forEach(t => t.bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => hit(t.row, t.col)));
  snails.forEach(s => s.img.setInteractive({ useHandCursor: true }).on('pointerdown', () => hit(1, s.col)));
  const moveCursor = () => cursor.setPosition(colX(cx), [TOPY, CANY, BOTY][cy]).setSize(52, cy === 1 ? 10 : 22);
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') cx = (cx + COLS - 1) % COLS;
    else if (code === 'ArrowRight' || code === 'KeyD') cx = (cx + 1) % COLS;
    else if (code === 'ArrowUp' || code === 'KeyW') cy = Math.max(0, cy - 1);
    else if (code === 'ArrowDown' || code === 'KeyS') cy = Math.min(2, cy + 1);
    else if (code === 'Space' || code === 'Enter') hit(cy, cx);
    moveCursor();
  };
  const show = () => {
    foodBar.width = Math.max(1, 9 * food);
    foodBar.fillColor = food < 5 ? 0xc8564a : 0x7ac05a;
    popTxt.setText(`${pop} million`);
    clockTxt.setText(`${1960 + Math.min(9, Math.floor(clock / (DAM_MS / 10)))}`);
  };
  E.tick = dt => {
    clock += dt;
    // a booming population eats more every year
    pop = 26 + Math.floor(clock / (DAM_MS / 10)) * 1;
    food -= dt * (0.00034 + (pop - 26) * 0.00004);
    if (clock > DAM_MS * 0.45) once('pop', 'Egypt\'s population kept booming. The extra people soon used up the new farmland.');
    // fields grow, new land opens
    for (const t of tiles) if (t.state === 'grow' && (t.t -= dt) <= 0) { t.state = 'ready'; paint(t); }
    if ((newLand -= dt) <= 0) {
      const free = tiles.filter(t => t.state === 'desert');
      if (free.length) { const t = free[Math.random() * free.length | 0]; t.state = 'new'; paint(t); }
      newLand = 2300;
    }
    // snails in the still canals
    if ((snailT -= dt) <= 0) {
      const free = snails.filter(s => !s.on);
      if (free.length) { const s = free[Math.random() * free.length | 0]; s.on = true; s.t = 4500; s.img.setVisible(true); }
      snailT = Math.max(1500, 3400 - clock / 30);
    }
    for (const s of snails) if (s.on) {
      s.t -= dt;
      s.img.y = CANY + 5 + Math.round(Math.sin(clock / 200 + s.col));
      if (s.t <= 0) {
        s.on = false; s.img.setVisible(false);
        if (!E.bad('Snails spread, and with them the parasites that cause blindness.')) return;
      }
    }
    if (food <= 0) {
      food = 8;
      if (!E.bad('The harvest could not keep up with the growing population.')) return;
    }
    famIcon.setScale(1 + (pop - 26) * 0.04);
    show();
    if (clock >= DAM_MS) E.win();
  };
  tiles.forEach(paint);
  moveCursor(); show();
  // the robot: jump ahead a few years
  E.act = () => { clock = Math.min(DAM_MS, clock + DAM_MS / 3); food = 20; };
}

// ---------------------------------------------------------------- 3. the crowd

const GROUPS = [
  { key: 'c28_irstudent', name: 'the middle classes', g: 'His rule is harsh and he jails anyone who objects.',
    why: 'The shah\'s dictatorial rule offended the new middle classes he counted on.' },
  { key: 'c28_mullah', name: 'the mullahs', g: 'He flouts Islam and neglects the mosques.',
    why: 'The ayatollahs and the local mullahs, who guided most Iranians, were enraged.' },
  { key: 'c28_merchant', name: 'the bazaar merchants', g: 'He favors foreign investors and a few rich insiders.',
    why: 'Small bazaar merchants, long close to the mullahs, were shut out.' },
  { key: 'c28_oilman', name: 'the workers', g: 'Oil prices fell, and jobs in Tehran vanished.',
    why: 'A fall in oil prices brought a slump and unemployment to Tehran.' },
  { key: 'c28_soldier', name: 'the soldiers', g: 'He treats the officers well and forgets the ordinary soldiers.',
    why: 'When the crisis came in 1978, few soldiers would defend the shah.' },
];
const DECOY = 'His half-hearted land reform took land but helped the poor very little.';

function crowd(E) {
  const { S } = E;
  E.intro = 'Walk with LEFT and RIGHT. Next to someone, press SPACE and pick what angers them (1, 2, 3). Hide in a doorway (DOWN) when the secret police drive by.';
  const FLOOR = 196;
  E.box(MID, 186, 384, 24, 0x2e2a2a, 0.75); E.box(MID, 174, 384, 2, 0x6a6058);
  const DOORS = [L + 34, MID - 30, R - 74];
  DOORS.forEach(x => { E.box(x, 160, 20, 30, 0x141014); E.box(x, 145, 24, 4, 0x8a7a68); });
  const gateX = R - 16;
  E.box(gateX, 160, 16, 50, 0x3a3640); E.box(gateX, 134, 20, 4, 0xc8a850);
  E.t(gateX, 120, 'Palace', 9, GOLD, { ox: 0.5 });
  const xs = [L + 70, L + 128, MID + 14, MID + 74, R - 44];
  const people = GROUPS.map((g, i) => ({ ...g, x: xs[i], img: E.img(xs[i], FLOOR, g.key).setFlipX(true), joined: false, ring: E.add(S.add.ellipse(xs[i], FLOOR - 1, 16, 5).setStrokeStyle(1, 0xffe6a8, 0.8)) }));
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const me = E.img(L + 16, FLOOR, 'c28_worker');
  const car = E.add(S.add.container(R + 60, 182));
  car.add([S.add.rectangle(0, 0, 44, 14, 0x141418), S.add.rectangle(4, -9, 24, 8, 0x1e1e26), S.add.circle(-22, 1, 2, 0xfff0b0)]);
  const lamp = E.add(S.add.ellipse(R + 30, 186, 70, 26, 0xfff6c8, 0.22));
  let x = L + 16, hidden = false, asking = null, hurt = 0, step = 0, patrol = 4200, cxp = R + 60, trail = [], won = 0, said = 0;
  const show = () => status.setText(`Groups with you ${won}/${people.length}`);
  const ask = p => {
    const opts = shuffle([p.g, ...shuffle(GROUPS.filter(o => o !== p).map(o => o.g).concat(DECOY)).slice(0, 2)]);
    const box = S.add.container(0, 0); E.add(box);
    box.add(S.add.rectangle(MID, 116, 384, 80, 0x14141a, 0.94).setStrokeStyle(1, 0xffe6a8));
    box.add(txt(S, MID, 84, `Why are ${p.name} angry with the shah?`, { size: 11, color: GOLD, ox: 0.5, wrap: 370, align: 'center' }));
    opts.forEach((o, i) => box.add(button(S, L + 8, 96 + i * 19, R - L - 16, 16, `${i + 1}. ${o}`, () => choose(i), { size: 10 })));
    asking = { p, opts, box };
  };
  const choose = i => {
    if (!asking) return;
    const { p, opts, box } = asking;
    asking = null; box.destroy();
    if (opts[i] === p.g) {
      p.joined = true; won++; p.ring.setVisible(false);
      burst(S, p.x, FLOOR - 20, 0xffe6a8, 8, 18);
      E.good(p.why);
      show();
      if (won === people.length) E.later(1600, () => E.say('Everyone is with you. Khomeini, in exile in Paris, is calling for the shah to go. March to the palace!', GOLD));
    } else E.bad('That is not their grievance. ' + p.why);
  };
  E.key = code => {
    const m = /^Digit([1-3])$/.exec(code);
    if (asking && m) { choose(Number(m[1]) - 1); return; }
    if (asking) return;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      const p = people.find(q => !q.joined && Math.abs(q.x - x) < 20);
      if (p) ask(p);
    }
  };
  E.tick = dt => {
    hurt = Math.max(0, hurt - dt);
    if (asking) return;
    const k = E.keys, ptr = S.input.activePointer;
    hidden = !!(k.ArrowDown || k.KeyS) && DOORS.some(d => Math.abs(d - x) < 14);
    let dir = hidden ? 0 : (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    if (!dir && ptr.isDown && ptr.y > 150 && ptr.y < 215) dir = Math.abs(ptr.x - x) < 6 ? 0 : ptr.x < x ? -1 : 1;
    x = Math.max(L + 10, Math.min(R - 26, x + dir * dt * 0.09));
    step += dir ? dt : 0;
    me.setPosition(Math.round(x), FLOOR - ((step / 150 | 0) % 2 && dir ? 1 : 0)).setFlipX(dir < 0).setAlpha(hidden ? 0.4 : hurt % 200 > 100 ? 0.3 : 1);
    // the crowd follows in your footsteps
    trail.unshift(x); if (trail.length > 240) trail.pop();
    let n = 0;
    for (const p of people) {
      if (!p.joined) continue;
      n++;
      const px = trail[Math.min(trail.length - 1, n * 14)] ?? x;
      p.img.setPosition(Math.round(px), FLOOR - 2 + (n % 2)).setFlipX(px > x).setAlpha(hidden ? 0.5 : 1);
    }
    // the secret police car
    if (patrol > 0) { patrol -= dt; car.x = R + 60; lamp.x = R + 30; }
    else {
      cxp -= dt * (0.15 + won * 0.015);
      car.x = cxp; lamp.x = cxp - 34;
      if (Math.abs(lamp.x - x) < 26 && !hidden && !hurt) {
        hurt = 1600;
        if (!E.bad('Spotted by the shah\'s secret police! Duck into a doorway.')) return;
      }
      if (cxp < L - 80) { cxp = R + 60; patrol = 3000 + Math.random() * 2200; if (!said) { said = 1; E.say('The shah kept a huge secret police force to crush any opposition.', SOFT); } }
    }
    if (won === people.length && x >= R - 30) {
      E.say('The soldiers will not fire on the crowd. The shah flees, and Khomeini returns in 1979.', GOLD);
      sfx.play('phase');
      E.win();
    }
  };
  people.forEach(p => p.img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!asking && !p.joined && Math.abs(p.x - x) < 30) ask(p); }));
  show();
  // the robot: win over the next group, or march to the palace
  E.act = () => {
    if (asking) { choose(asking.opts.indexOf(asking.p.g)); return; }
    const p = people.find(q => !q.joined);
    if (p) { x = p.x; ask(p); } else x = R - 26;
  };
}

export const GAMES = {
  budget: {
    goal: 'Fund all four projects in twelve years. Sell your cocoa when the price is high',
    learn: ['New nations lived on two or three exports like cocoa, coffee or copper', 'Their prices swung widely and fell against factory goods', 'Plans made in good years left countries in debt when prices slumped'],
    play: budget,
  },
  dam: {
    goal: 'Feed Egypt through the 1960s with the new Aswan High Dam',
    learn: ['The Aswan Dam was the cornerstone of Nasser\'s plans', 'A booming population cancelled out the new farmland', 'Parasites spread and the delta lost its rich silt, so many called it a fiasco'],
    play: dam,
  },
  crowd: {
    goal: 'Win over the five groups the shah has angered, then march to the palace',
    learn: ['The shah, restored by a US-backed coup in 1953, ruled with a secret police', 'He angered the middle classes, the mullahs, the bazaar, the workers and the soldiers', 'In 1978 the army would not fire on the crowds, and in 1979 the shah fell'],
    play: crowd,
  },
};
