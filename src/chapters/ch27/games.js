// Chapter 27's own minigames. The action is the history:
//   market    run a coffee stall in Guatemala while prices set abroad swing
//   radio     tune in the morning bulletin in Santiago, 1973, and judge who it alarms
//   pendulum  steer the political pendulum between reform and order
//   mural     choose what each movement stood for, then paint it on the wall
// Facts from Stearns, World Civilizations, ch 27.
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


// ---------------------------------------------------------------- 1. the coffee market

// Price per sack in cents. The family needs NEED a sack on average to eat.
const NEED = 10, SACKS = 6, SEASON = 12000;
const NEWS = {
  up: ['Buyers abroad want more coffee this week.', 'Foreign buyers raise their orders.', 'Coffee is in demand far away.'],
  down: ['Buyers abroad cut their orders.', 'Too much coffee on the world market.', 'Far away, coffee is not selling.'],
};

function market(E) {
  const { S } = E;
  const GX = 64, GY = 84, GW = 352, GH = 70;
  E.intro = 'Press SPACE or click Sell to sell a sack. Sell above the red line, before the season ends.';
  // the stall: an awning, the scale, the sacks and the coffee seller
  E.box(MID, 182, 384, 52, 0x6a4a2e); E.box(MID, 158, 384, 6, 0xc4572e);
  for (let x = L; x < R; x += 24) E.box(x + 12, 158, 12, 6, 0xf0d8a0);
  E.box(MID, 207, 384, 4, 0x3a2414);
  E.img(L + 30, 206, 'c27_coffee_woman');
  const sacks = [];
  for (let i = 0; i < SACKS; i++) {
    const x = 126 + i * 26;
    const s = E.add(S.add.container(x, 192));
    s.add(S.add.rectangle(0, 0, 20, 22, 0xb89868).setStrokeStyle(1, 0x5a4024));
    s.add(S.add.rectangle(0, -9, 14, 4, 0x8a6a3a));
    s.add(S.add.circle(0, 2, 3, 0x5a3418));
    sacks.push(s);
  }
  E.button(300, 172, 112, 26, 'Sell a sack', () => sell());
  // the price chart: what buyers far away will pay today
  E.box(MID, GY + GH / 2, GW + 8, GH + 8, 0x14100c); E.box(MID, GY + GH / 2, GW, GH, 0x221c18);
  const lineY = p => GY + GH - Math.max(0, Math.min(GH, (p - 2) / 18 * GH));
  E.box(MID, lineY(NEED), GW, 1, 0xd84a3a);
  E.t(GX + 2, lineY(NEED) - 11, 'what the family needs', 11, BAD);
  const g = E.add(S.add.graphics());
  const price = E.t(GX + GW - 4, GY + 3, '', 12, GOLD, { ox: 1 });
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const news = E.t(MID, 162, '', 11, INK, { ox: 0.5 });
  const bar = E.box(L, 214, 1, 3, 0xffe6a8).setOrigin(0, 0.5);
  let season = 0, t = 0, left = SACKS, earned = 0, p = NEED, hist = [], shock = 0, newsAt = 4000, pause = 0, phase = 0;
  const show = () => status.setText(`Season ${season + 1}/4   Earned ${earned} of ${SACKS * NEED} needed`);
  const draw = () => {
    g.clear();
    g.lineStyle(2, p >= NEED ? 0xb0d890 : 0xffb060, 1);
    g.beginPath();
    hist.forEach((v, i) => { const x = GX + GW - (hist.length - 1 - i) * 3, y = lineY(v); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.strokePath();
    price.setText(`Buyers pay ${Math.round(p)} cents a sack`).setColor(p >= NEED ? GOOD : BAD);
  };
  const newSeason = () => {
    t = 0; left = SACKS; earned = 0; shock = 0; newsAt = 2500 + Math.random() * 2500;
    phase = Math.random() * 6;
    sacks.forEach(s => { s.y = 192; s.setVisible(true).setAlpha(1); });
    show();
  };
  const endSeason = () => {
    pause = 2200;
    const spoiled = left;
    sacks.forEach(s => s.setVisible(false));
    if (earned >= SACKS * NEED) E.good(spoiled ? 'Enough, even with a sack spoiled. The family eats this year.' : 'A good season. The family eats this year.');
    else if (!E.bad(spoiled ? `${spoiled} sacks spoiled unsold, and the family goes hungry.` : 'Prices fell far away, and the family goes hungry.')) return;
    if (++season >= 4) { E.win(); return; }
    E.later(2200, newSeason);
  };
  let carry = 0;   // a sack takes a moment to weigh
  const sell = () => {
    if (E.over || pause > 0 || left <= 0 || carry > 0) return;
    carry = 650;
    const s = sacks[SACKS - left];
    left--;
    const got = Math.round(p);
    earned += got;
    sfx.play(got >= NEED ? 'ok' : 'select');
    S.tweens.add({ targets: s, y: s.y - 30, alpha: 0, duration: 300 });
    const tag = E.t(s.x, s.y - 26, `+${got}`, 11, got >= NEED ? GOOD : BAD, { ox: 0.5 });
    S.tweens.add({ targets: tag, y: tag.y - 12, alpha: 0, duration: 900 });
    show();
    if (!left) endSeason();
  };
  E.key = code => { if (code === 'Space' || code === 'Enter') sell(); };
  E.tick = dt => {
    // the price rides waves made far away; each season the swings grow
    const amp = 3 + season * 1.4, spd = 1 + season * 0.35;
    carry -= dt;
    if (pause > 0) { pause -= dt; }
    else {
      t += dt;
      bar.width = Math.max(1, 384 * (1 - t / SEASON));
      newsAt -= dt;
      if (newsAt <= 0) {
        const up = Math.random() < 0.5;
        news.setText(NEWS[up ? 'up' : 'down'][Math.random() * 3 | 0]).setColor(up ? GOOD : BAD);
        shock = (up ? 1 : -1) * (3 + season);
        newsAt = 3500 + Math.random() * 2000;
      }
      if (t >= SEASON) endSeason();
    }
    shock *= Math.pow(0.9994, dt);
    const s = (t / 1000) * spd + phase;
    p = Math.max(3, Math.min(19, NEED + amp * Math.sin(s * 1.3) + amp * 0.5 * Math.sin(s * 3.1 + 1) + shock));
    hist.push(p); if (hist.length > GW / 3) hist.shift();
    draw();
  };
  newSeason();
  E.peek = () => ({ p, left, t, pause, earned, season });
  // the robot: a perfect season
  E.act = () => { if (pause <= 0 && !E.over) { earned = SACKS * NEED; left = 0; show(); endSeason(); } };
}

// ---------------------------------------------------------------- 2. the morning radio

// a: alarms conservatives and the middle class. b: angers radicals who want revolution now.
const BULLETINS = [
  ['Land is being handed over to the people who farm it.', 'a'],
  ['Workers have taken control of another factory.', 'a'],
  ['Fidel Castro sends the government his encouragement.', 'a'],
  ['The president repeats that change will stay within the constitution.', 'b'],
  ['The president rejects a socialist revolution led from above.', 'b'],
  ['The government promises that every change will be peaceful.', 'b'],
];
const SIDES = { a: 'Worries conservatives and the middle class', b: 'Angers radicals who want revolution now' };

function radio(E) {
  const { S } = E;
  const DX = 110, DW = 260, MORNING = 10000;
  E.intro = 'Hold LEFT and RIGHT (or drag on the dial) to tune in. Hold the station clear to hear the news.';
  // a wooden set with a lit dial and a cloth speaker
  E.box(MID, 136, 320, 120, 0x4a2c18); E.box(MID, 136, 312, 112, 0x6a4024);
  E.box(MID, 104, 276, 28, 0xe8c888); E.box(MID, 104, 270, 22, 0xf8e0a8);
  for (let i = 0; i <= 26; i++) E.box(DX + i * 10, 98 + (i % 2) * 2, 1, i % 2 ? 4 : 8, 0x6a4a2a);
  E.t(DX, 108, '530', 11, '#6a4a2a'); E.t(DX + DW, 108, '1600', 11, '#6a4a2a', { ox: 1 });
  E.box(MID, 150, 190, 46, 0x2a1c12);
  const grille = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 15; x++) grille.push(E.box(152 + x * 12.5, 132 + y * 9, 8, 4, 0x8a7a5a));
  E.box(MID - 120, 150, 26, 26, 0x2a1c12).setStrokeStyle(1, 0xc8a060);
  E.box(MID + 120, 150, 26, 26, 0x2a1c12).setStrokeStyle(1, 0xc8a060);
  const needle = E.box(DX + 40, 104, 2, 24, 0xd83a2a);
  const meter = E.box(MID + 108, 178, 1, 5, 0xb0d890).setOrigin(0, 0.5);
  E.t(MID + 104, 172, 'signal', 11, SOFT, { ox: 1 });
  const sun = E.box(L, 217, 1, 2, 0xffb060).setOrigin(0, 0.5);
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const order = shuffle([...shuffle(BULLETINS.filter(b => b[1] === 'a')).slice(0, 3), ...shuffle(BULLETINS.filter(b => b[1] === 'b')).slice(0, 2)]);
  let day = 0, n = DX + 40, st = 0, drift = 0, clear = 0, t = 0, mode = 'tune', cards = [], card = null;
  const days = order.length;
  const newDay = () => {
    mode = 'tune'; t = 0; clear = 0;
    st = DX + 20 + Math.random() * (DW - 40);
    if (Math.abs(st - n) < 60) st = n < MID ? Math.min(DX + DW - 20, n + 90) : Math.max(DX + 20, n - 90);
    drift = (Math.random() < 0.5 ? -1 : 1) * (0.004 + day * 0.004);
    status.setText(day < days ? `Morning ${day + 1}/${days + 1}, September 1973` : 'Morning of September 11, 1973');
  };
  const heard = () => {
    E.say('');
    if (day >= days) {
      mode = 'end';
      card = E.t(MID, 132, 'The military has seized the presidential palace.', 12, BAD, { ox: 0.5, wrap: 180, align: 'center' });
      E.img(R - 20, 208, 'c27_tank').setScale(0.6);
      sfx.play('bad');
      E.later(2600, () => E.win());
      return;
    }
    mode = 'judge';
    const [news, side] = order[day];
    card = E.t(MID, 132, `"${news}"`, 12, GOLD, { ox: 0.5, wrap: 180, align: 'center' });
    const sides = shuffle(['a', 'b']);
    const choose = i => {
      if (mode !== 'judge') return;
      mode = 'wait'; E.answer = null; E.key = keys;
      cards.forEach(c => c.destroy()); cards = [];
      const ok = sides[i] === side;
      if (ok) E.good(side === 'a' ? 'Right. Reforms like this alarmed conservatives and the middle class.' : 'Right. Keeping to the constitution frustrated impatient radicals.');
      else if (!E.bad(side === 'a' ? 'No. This alarmed conservatives and the middle class.' : 'No. This frustrated radicals who wanted a revolution now.')) return;
      E.later(1700, () => { if (card) card.destroy(); card = null; day++; newDay(); });
    };
    sides.forEach((k, i) => cards.push(E.button(L + 14, 183 + i * 16, R - L - 28, 15, `${i + 1}. ${SIDES[k]}`, () => choose(i))));
    E.answer = () => choose(sides.indexOf(side));
    E.key = code => { if (code === 'Digit1') choose(0); else if (code === 'Digit2') choose(1); else keys(code); };
  };
  const keys = () => {};
  E.key = keys;
  E.tick = dt => {
    const k = E.keys, ptr = S.input.activePointer;
    let dir = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    if (mode === 'tune') {
      if (dir) n += dir * dt * 0.09;
      else if (ptr.isDown && ptr.y > 88 && ptr.y < 120) n += Math.sign(ptr.x - n) * Math.min(Math.abs(ptr.x - n), dt * 0.12);
      n = Math.max(DX, Math.min(DX + DW, n));
      st += drift * dt;
      if (st < DX + 12 || st > DX + DW - 12) drift = -drift;
      if (Math.random() < dt * (0.00004 + day * 0.00003)) st = Math.max(DX + 12, Math.min(DX + DW - 12, st + (Math.random() - 0.5) * 70));
      t += dt;
      sun.width = Math.max(1, 384 * Math.min(1, t / MORNING));
      if (t >= MORNING) {
        if (!E.bad('The bulletin ended. Every morning, people waited to hear if a coup had come.')) return;
        newDay();
      }
    }
    needle.x = Math.round(n);
    const sig = mode === 'tune' ? Math.max(0, 1 - Math.abs(n - st) / 36) : 1;
    meter.width = Math.max(1, 60 * sig);
    meter.fillColor = sig > 0.8 ? 0xb0d890 : 0xffb060;
    grille.forEach(b => b.setAlpha(mode !== 'tune' ? 0.2 : Math.random() < 1 - sig ? 0.25 + Math.random() * 0.75 : 1).setFillStyle(sig > 0.8 ? 0xc8a868 : 0x8a7a5a));
    if (mode !== 'tune') return;
    if (sig > 0.8) {
      clear += dt;
      E.say(clear > 300 ? 'A voice comes through... hold it there.' : '', GOOD);
      if (clear > 1100 + day * 120) heard();
    } else { clear = Math.max(0, clear - dt * 2); if (sig < 0.3) E.say('Only static.', SOFT); }
  };
  newDay();
  E.peek = () => ({ mode, n, st, side: mode === 'judge' && order[day] ? order[day][1] : null, day });
  // the robot: tune in at once, or answer
  E.act = () => { if (mode === 'judge') E.answer(); else if (mode === 'tune') { n = st; clear = 5000; } };
}

// ---------------------------------------------------------------- 3. the pendulum

// The swing the textbook describes: growth under conservative rule, then crisis
// and calls for social justice, then back again. 'L' is reform, 'R' is order.
const SWINGS = [
  ['Export prices are high. Conservative governments keep things as they are.', 'R'],
  ['Prices crash. Workers and peasants demand social justice.', 'L'],
  ['Generals seize power in Brazil, and then in Argentina and Peru.', 'R'],
  ['Chile elects a socialist who gives land to the people who farm it.', 'L'],
  ['Chile\'s military takes the palace and rules by force.', 'R'],
  ['Priests preach liberation theology: faith that works for the poor.', 'L'],
];

function pendulum(E) {
  const { S } = E;
  const PX = MID, PY = 110, LEN = 84, STOP = 1.18, HOLD = 1000, CARD = 9000;
  E.intro = 'Hold LEFT or RIGHT (or press the mouse on a side) to push. Hold the weight in the right zone. Do not swing too far.';
  // the frame, two zones, two hard walls
  E.box(PX, PY - 4, 120, 6, 0x6a4a2a); E.box(PX, PY, 6, 6, 0xc8a060);
  const zones = {};
  const zone = (side, col, label) => {
    const s = side === 'L' ? -1 : 1;
    const g = E.add(S.add.graphics());
    zones[side] = { g, col, label: E.t(PX + s * 112, 180, label, 12, SOFT, { ox: 0.5 }) };
  };
  zone('L', 0x6aa850, 'REFORM'); zone('R', 0x5a7ac8, 'ORDER');
  E.t(PX - 112, 194, 'social justice', 11, SOFT, { ox: 0.5 }); E.t(PX + 112, 194, 'keep the status quo', 11, SOFT, { ox: 0.5 });
  [-1, 1].forEach(s => { const a = s * STOP; E.box(PX + Math.sin(a) * (LEN + 10), PY + Math.cos(a) * (LEN + 10), 10, 10, 0x8a2a2a).setRotation(-a); });
  const rod = E.add(S.add.graphics());
  const bob = E.add(S.add.circle(PX, PY + LEN, 9, 0xe8c070).setStrokeStyle(2, 0x6a4a2a));
  const card = E.t(MID, 78, '', 12, GOLD, { ox: 0.5, wrap: 300, align: 'center' });
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const fill = E.box(L, 214, 1, 3, 0xffe6a8).setOrigin(0, 0.5);
  let i = 0, a = 0, v = 0, inZone = 0, tc = 0, wait = 0, bump = 3000;
  const lo = () => 0.5 + i * 0.03, hi = () => 0.92 - i * 0.02;
  const paint = () => {
    for (const side of ['L', 'R']) {
      const z = zones[side], s = side === 'L' ? -1 : 1, hot = wait <= 0 && SWINGS[i] && inZone > 0 && Math.sign(a) === s;
      z.g.clear();
      z.g.fillStyle(z.col, hot ? 0.55 : 0.25);
      const a0 = s > 0 ? Math.PI / 2 - hi() : Math.PI / 2 + lo(), a1 = s > 0 ? Math.PI / 2 - lo() : Math.PI / 2 + hi();
      z.g.slice(PX, PY, LEN + 14, a0, a1, false);
      z.g.fillPath();
    }
    rod.clear(); rod.lineStyle(2, 0xc8a060, 1);
    rod.lineBetween(PX, PY, PX + Math.sin(a) * LEN, PY + Math.cos(a) * LEN);
    bob.setPosition(PX + Math.sin(a) * LEN, PY + Math.cos(a) * LEN);
  };
  const next = () => {
    if (i >= SWINGS.length) { E.win(); return; }
    card.setText(SWINGS[i][0]); tc = 0; inZone = 0;
    status.setText(`Era ${i + 1}/${SWINGS.length}`);
  };
  const lock = side => {
    const want = SWINGS[i][1];
    wait = 1600;
    if (side === want) E.good(want === 'L' ? 'Yes. Crisis brought calls for justice and reform.' : 'Yes. This swung the country toward order and the old ways.');
    else if (!E.bad(want === 'L' ? 'No. This pushed toward reform and social justice.' : 'No. This pushed toward order and the status quo.')) return;
    i++;
    E.later(1600, next);
  };
  E.tick = dt => {
    const k = E.keys, p = S.input.activePointer;
    let push = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    if (!push && p.isDown && p.y > 100 && p.y < 215) push = p.x < MID ? -1 : 1;
    const s = dt / 1000;
    // gravity pulls it back to the middle; the past keeps nudging it
    v += (-(5 + i * 0.6) * Math.sin(a) + push * 7.2) * s;
    if ((bump -= dt) <= 0) { v += (Math.random() - 0.5) * (0.6 + i * 0.25); bump = 2200 + Math.random() * 1800; }
    v *= Math.pow(0.55, s);
    a += v * s;
    if (Math.abs(a) > STOP) {
      a = Math.sign(a) * STOP; v = -v * 0.4;
      burst(S, PX + Math.sin(a) * LEN, PY + Math.cos(a) * LEN, 0xd84a3a, 10, 20); S.cameras.main.shake(120, 0.005);
      if (!E.bad('Swung too far. Extremes turned to violence and repression.')) return;
    }
    if (wait > 0) { wait -= dt; paint(); return; }
    if (i >= SWINGS.length) return;
    tc += dt;
    fill.width = Math.max(1, 384 * Math.min(1, tc / CARD));
    const side = Math.abs(a) >= lo() && Math.abs(a) <= hi() ? (a < 0 ? 'L' : 'R') : null;
    if (side) { inZone += dt; if (inZone >= HOLD) { lock(side); paint(); return; } }
    else inZone = 0;
    if (tc >= CARD) {
      wait = 1600;
      tc = 0; inZone = 0;
      if (!E.bad('Too slow. The country could not stay in the middle.')) return;
    }
    paint();
  };
  next(); paint();
  E.peek = () => ({ i, a, v, wait, want: SWINGS[i] && SWINGS[i][1], lo: lo(), hi: hi() });
  // the robot: lock the right side now
  E.act = () => { if (wait <= 0 && i < SWINGS.length) { a = SWINGS[i][1] === 'L' ? -0.7 : 0.7; v = 0; lock(SWINGS[i][1]); } };
}

// ---------------------------------------------------------------- 4. the mural

// Each movement and what it stood for. A wrong pick is another movement's cause.
const MOVES = [
  { who: 'Mexico\'s revolution of 1910', ok: 'Land and justice for the peasants', col: 0xd8a03a,
    shape: ['....####....', '...######...', '...######...', '############', '.##########.', '............'] },
  { who: 'Guatemala under Arbenz', ok: 'Unused land for landless farmers', col: 0x6aa850,
    shape: ['############', '............', '############', '............', '###..##..###', '###..##..###'] },
  { who: 'Cuba\'s revolution', ok: 'Schools, clinics and homes for all', col: 0x5a8ad8,
    shape: ['.####..####.', '##..####..##', '##..####..##', '##..####..##', '############', '............'] },
  { who: 'Chile\'s Popular Unity', ok: 'A people united will never be defeated', col: 0xd8503a,
    shape: ['.##..##..##.', '.##..##..##.', '############', '############', '.##..##..##.', '.##..##..##.'] },
  { who: 'Liberation theology', ok: 'Faith working for justice for the poor', col: 0xa868c8,
    shape: ['.....##.....', '##..####..##', '..########..', '##..####..##', '.....##.....', '.....##.....'] },
];

function mural(E) {
  const { S } = E;
  const COLS = 12, ROWS = 6, CELL = 12, X0 = MID - COLS * CELL / 2, Y0 = 94, PANELS = 4, POT = 10;
  E.intro = 'Pick what the movement stood for. Then hold SPACE (or the mouse) to paint only over the sketch.';
  // the plaza wall, its frame and the scaffold
  const CY = Y0 + ROWS * CELL / 2;
  E.box(MID, 146, 384, 136, 0xc8b49a);
  for (let y = 86; y < 214; y += 8) E.box(MID, y, 384, 1, 0xb8a48a);
  E.box(MID, CY, COLS * CELL + 12, ROWS * CELL + 12, 0x5a3a24);
  E.box(MID, CY, COLS * CELL + 4, ROWS * CELL + 4, 0xe8dcc4);
  E.box(MID - COLS * CELL / 2 - 20, CY + 10, 14, 16, 0xd8503a); E.box(MID + COLS * CELL / 2 + 20, CY + 10, 14, 16, 0x5a8ad8);
  E.img(L + 26, 206, 'c27_muralist');
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const potTxt = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const title = E.t(MID, 78, '', 12, INK, { ox: 0.5 });
  const cells = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    cells.push(E.box(X0 + c * CELL + CELL / 2, Y0 + r * CELL + CELL / 2, CELL - 1, CELL - 1, 0xe8dcc4));
  }
  const brush = E.add(S.add.rectangle(0, 0, CELL + 2, CELL + 2).setStrokeStyle(2, 0x2a1c12)).setVisible(false);
  const pick = shuffle(MOVES.slice()).slice(0, PANELS);
  let panel = 0, mode = 'choose', pos = 0, painted = [], sketch = [], pot = POT, cards = [], wasted = -1, lastCell = -1, slop = 0;
  const mv = () => pick[panel];
  const showPot = () => potTxt.setText(mode === 'paint' ? `Paint ${pot}` : '');
  const reset = () => {
    const m = mv();
    sketch = []; painted = [];
    cells.forEach((b, k) => {
      const on = m.shape[k / COLS | 0][k % COLS] === '#';
      sketch[k] = on; painted[k] = false;
      b.setFillStyle(on ? 0xc8b89c : 0xe8dcc4);
    });
  };
  const choose = () => {
    mode = 'choose'; brush.setVisible(false);
    const m = mv();
    status.setText(`Panel ${panel + 1}/${PANELS}`);
    title.setText(`What did ${m.who} stand for?`);
    reset(); showPot();
    let others;
    do others = shuffle(MOVES.filter(o => o !== m)).slice(0, 2);
    while (Math.max(...others.map(o => o.ok.length)) < m.ok.length);
    const opts = shuffle([m, ...others]);
    const answer = i => {
      if (mode !== 'choose') return;
      const o = opts[i];
      if (o !== m) { E.bad(`That was the cause of ${o.who}.`); return; }
      cards.forEach(c => c.destroy()); cards = []; E.answer = null;
      E.good(`Yes. ${m.who}: ${m.ok.toLowerCase()}.`);
      title.setText(m.ok);
      mode = 'paint'; pos = 0; pot = POT; wasted = -1; lastCell = -1; brush.setVisible(true); showPot();
    };
    opts.forEach((o, i) => cards.push(E.button(L + 60, 173 + i * 15, R - L - 74, 14, `${i + 1}. ${o.ok}`, () => answer(i))));
    E.answer = () => answer(opts.indexOf(m));
    E.key = code => { const d = /^Digit([1-3])$/.exec(code); if (d) answer(Number(d[1]) - 1); };
  };
  const finishPass = () => {
    const need = sketch.filter(Boolean).length;
    const done = sketch.filter((s, k) => s && painted[k]).length;
    if (done / need >= 0.75) {
      cells.forEach((b, k) => { if (sketch[k] && !painted[k]) b.setFillStyle(mv().col); });
      burst(S, MID, CY, mv().col, 16, 50);
      E.good('The panel is finished. Murals were grand, but slow and costly to make.');
      mode = 'wait'; brush.setVisible(false);
      if (++panel >= PANELS) { E.later(1200, () => E.win()); return; }
      E.later(1800, choose);
    } else {
      if (!E.bad(`Only ${done} of ${need} parts painted. Go over it again.`)) return;
      pos = 0; lastCell = -1;
    }
  };
  E.tick = dt => {
    if (mode !== 'paint') return;
    const speed = 4.5 + panel * 1.2;   // cells a second
    pos += dt / 1000 * speed;
    if (pos >= COLS * ROWS) { finishPass(); return; }
    const k0 = pos | 0, r = k0 / COLS | 0, c0 = k0 % COLS, c = r % 2 ? COLS - 1 - c0 : c0, k = r * COLS + c;
    brush.setPosition(X0 + c * CELL + CELL / 2, Y0 + r * CELL + CELL / 2);
    const p = S.input.activePointer;
    const held = E.keys.Space || E.keys.Enter || (p.isDown && p.y > 70);
    if (k !== lastCell) { lastCell = k; wasted = -1; slop = 0; }
    if (!held) return;
    if (sketch[k]) { if (!painted[k]) { painted[k] = true; cells[k].setFillStyle(mv().col); sfx.play('select'); } }
    else if (wasted !== k && (slop += dt) > 380 / speed) {   // a brush that only grazes a gap is forgiven
      wasted = k; pot--;
      cells[k].setFillStyle(0x9a8a7a);
      showPot();
      if (pot <= 0) {
        pot = POT; showPot();
        if (!E.bad('Out of paint. Paint off the sketch is wasted, and murals cost a lot.')) return;
      } else E.say('Paint wasted off the sketch!', BAD);
    }
  };
  choose();
  E.peek = () => ({ mode, panel, next: (() => { const k0 = (pos + 0.25) | 0, r = k0 / COLS | 0, c0 = k0 % COLS; return sketch[r * COLS + (r % 2 ? COLS - 1 - c0 : c0)]; })() });
  // the robot: answer, or finish the panel
  E.act = () => {
    if (mode === 'choose') E.answer();
    else if (mode === 'paint') { sketch.forEach((s, k) => { if (s) painted[k] = true; }); finishPass(); }
  };
}

export const GAMES = {
  market: {
    goal: 'Sell the coffee harvest for 4 seasons without the family going hungry',
    learn: ['Guatemala lived mostly on coffee and banana exports, whose prices swung widely', 'Prices were set by buyers abroad, so the economy rose and fell with world markets', 'Critics called this economic dependency on foreign markets and money'],
    play: market,
  },
  radio: {
    goal: 'Tune in each morning\'s news and judge who it alarms',
    learn: ['In 1973 Chileans turned on the radio each morning to hear if a coup had come', 'Allende\'s land and factory reforms alarmed conservatives, but his respect for the constitution frustrated radicals', 'On September 11, 1973 the military seized the palace and General Pinochet took power'],
    play: radio,
  },
  pendulum: {
    goal: 'Steer the political pendulum through 6 eras',
    learn: ['Growth under conservative governments alternated with crises and calls for social justice', 'From 1964 generals took power in Brazil, Argentina and Peru', 'Liberation theology joined Catholic faith with work for the poor'],
    play: pendulum,
  },
  mural: {
    goal: 'Paint 4 mural panels showing what each movement stood for',
    learn: ['Mexico\'s revolution used great public murals to bring its ideas to everyone', 'Murals were grand but costly and slow, so Cuba\'s revolutionaries also used cheap posters', 'Movements across Latin America fought for land, schools, unity and justice'],
    play: mural,
  },
};
