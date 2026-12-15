// Chapter 30's own minigames. The action is the history:
//   square  Moscow, August 1991: crowds stand in front of the coup's tanks
//   dike    the Netherlands: close the tide gates so surges fill the basins
//   table   Paris, 2016: answer each delegate the way the climate pact did
// Facts from Stearns, World Civilizations, ch 30.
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



// ---------------------------------------------------------------- 1. hold the square

// Summer 1991: military and police elements try a coup. Massive crowds come out
// for the reforms. A tank stops when enough people stand in its way.
const LANES = [100, 128, 156, 184], CROWD_X = 318, SQUARE_X = 404, TURN = 8;
const FACES = ['c30_muscovite', 'c30_babushka', 'c30_farmer', 'c30_economist', 'c30_latvian'];

function square(E) {
  const { S } = E;
  E.intro = 'UP and DOWN (or click) pick a street. SPACE or Send puts a person in the way of the coup\'s army.';
  // the streets, the barricade line and the parliament building on the right
  LANES.forEach(y => { E.box(MID - 10, y, 372, 22, 0x3a3a42, 0.85); E.box(MID - 10, y + 10, 372, 1, 0x24242a); });
  E.box(CROWD_X + 18, 142, 2, 112, 0xffe6a8, 0.35);
  E.box(SQUARE_X + 10, 142, 30, 118, 0xe8e4dc); E.box(SQUARE_X + 10, 86, 34, 6, 0xc8c4bc);
  for (let y = 98; y < 196; y += 14) for (const x of [SQUARE_X + 2, SQUARE_X + 12]) E.box(x + 4, y, 5, 7, 0xffd98a);
  E.box(SQUARE_X + 10, 74, 1, 12, 0x3a3a44); E.box(SQUARE_X + 17, 70, 14, 4, 0xffffff); E.box(SQUARE_X + 17, 74, 14, 4, 0x3a5ab0); E.box(SQUARE_X + 17, 78, 14, 4, 0xd83a2a);
  const pick = E.box(MID - 10, LANES[0], 376, 24, 0xffe6a8, 0).setStrokeStyle(1, 0xffe6a8);
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const poolT = E.t(R - 8, 64, '', 12, INK, { ox: 1 });
  let lane = 0, pool = 3, refill = 0, turned = 0, spawnIn = 1200, waveN = 0;
  const crowd = LANES.map(() => []);
  const tanks = [];
  const show = () => {
    status.setText(`Turned back ${turned}/${TURN}`);
    poolT.setText(`People ready: ${pool}`);
    pick.y = LANES[lane];
  };
  const place = i => {
    const list = crowd[i];
    list.forEach((p, k) => { p.x = CROWD_X - k * 11; p.y = LANES[i] + 10; });
  };
  const send = () => {
    if (E.over || pool <= 0) { if (!pool) E.say('Wait for more people to come out.', SOFT); return; }
    if (crowd[lane].length >= 4) { E.say('This street is full. Help another one.', SOFT); return; }
    pool--;
    const p = E.img(CROWD_X + 60, LANES[lane] + 10, FACES[(Math.random() * FACES.length) | 0]);
    p.life = 10000 + Math.random() * 4000;   // people go home after a while
    crowd[lane].push(p);
    place(lane);
    sfx.play('select');
    show();
  };
  E.button(R - 60, 210, 56, 14, 'Send', send);
  LANES.forEach((y, i) => { const z = E.box(MID - 10, y, 372, 22, 0, 0.001).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { lane = i; show(); send(); }); });
  const spawn = () => {
    waveN++;
    const i = (Math.random() * LANES.length) | 0;
    const need = waveN > 3 && Math.random() < 0.5 ? 2 : 1;
    const img = E.img(L - 6, LANES[i] + 12, 'c30_tank').setScale(0.6);
    const tag = E.t(L - 6, LANES[i] - 22, need > 1 ? 'needs 2' : '', 11, BAD, { ox: 0.5 });
    tanks.push({ img, tag, lane: i, need, x: L - 6, state: 'roll', wait: 0, v: 22 + Math.min(18, waveN * 1.5) });
  };
  const drop = (t, i) => { t.img.destroy(); t.tag.destroy(); tanks.splice(i, 1); };
  E.key = code => {
    if (code === 'ArrowUp' || code === 'KeyW') { lane = (lane + LANES.length - 1) % LANES.length; show(); }
    else if (code === 'ArrowDown' || code === 'KeyS') { lane = (lane + 1) % LANES.length; show(); }
    else if (code === 'Space' || code === 'Enter') send();
  };
  E.tick = dt => {
    refill += dt;
    if (refill > 1250) { refill = 0; if (pool < 5) { pool++; show(); } }
    crowd.forEach((list, i) => {
      for (let k = list.length - 1; k >= 0; k--) {
        const p = list[k];
        p.life -= dt;
        if (p.life <= 0) { S.tweens.add({ targets: p, alpha: 0, x: p.x + 20, duration: 400, onComplete: () => p.destroy() }); list.splice(k, 1); place(i); }
      }
    });
    spawnIn -= dt;
    if (spawnIn <= 0 && tanks.length < 3) { spawn(); spawnIn = Math.max(2000, 4200 - waveN * 160); }
    for (let k = tanks.length - 1; k >= 0; k--) {
      const t = tanks[k], front = t.x + 18;
      if (t.state === 'roll') {
        t.x += t.v * dt / 1000;
        const list = crowd[t.lane], wall = CROWD_X - list.length * 11 - 6;
        if (list.length && front >= wall) {
          if (list.length >= t.need) { t.state = 'halt'; t.wait = 1100; E.say('It stops. The crowd holds the street.', GOOD); sfx.play('ok'); }
          else { t.state = 'push'; t.wait = 700; const p = list.pop(); if (p) S.tweens.add({ targets: p, alpha: 0, y: p.y - 10, duration: 300, onComplete: () => p.destroy() }); E.say('Too few to stop this one. It needs 2 people in its way.', BAD); }
        } else if (front >= SQUARE_X - 4) {
          drop(t, k);
          if (!E.bad('A tank reached the parliament building.')) return;
          continue;
        }
      } else if (t.state === 'push') {
        t.wait -= dt; if (t.wait <= 0) t.state = 'roll';
      } else if (t.state === 'halt') {
        t.wait -= dt;
        if (t.wait <= 0) { t.state = 'back'; turned++; burst(S, t.x, LANES[t.lane], 0xffe6a8, 10, 18); show(); if (turned >= TURN) { E.good('The coup fails. The crowds held.'); E.win(); } }
      } else {
        t.x -= 50 * dt / 1000; t.img.setAlpha(Math.max(0, t.img.alpha - dt / 1400));
        if (t.x < L - 30) { drop(t, k); continue; }
      }
      t.img.x = t.x; t.tag.x = t.x;
    }
  };
  show();
  E.peek = () => ({ lane, pool, turned, tanks: tanks.map(t => ({ lane: t.lane, x: t.x, need: t.need, state: t.state })), crowd: crowd.map(l => l.length) });
  E.act = () => { turned = TURN; show(); E.win(); };
}

// ---------------------------------------------------------------- 2. hold back the sea

// The Netherlands, 26 percent below sea level, tried new ways to control tide
// surges with protective basins. Close a channel's gate and the surge fills
// its basin instead of the land. Only two crews: two gates closed at a time.
const CH = [96, 124, 152, 180], GATE_X = 236, HOLD = 12;

function dike(E) {
  const { S } = E;
  E.intro = 'UP and DOWN (or click) pick a channel. SPACE closes its gate. Only two gates can be closed at once.';
  E.box(L + 60, 138, 120, 120, 0x1e4a7a);                      // the North Sea
  for (let i = 0; i < 18; i++) E.box(L + 10 + (i * 37) % 110, 84 + (i * 23) % 108, 8, 1, 0x8ab8e0);
  E.box(GATE_X + 50, 138, 92, 120, 0x2a5a3a);                    // protective basins beside the gates
  E.box(R - 40, 138, 72, 120, 0x5a8a3a);                         // the low land, with houses and a windmill
  for (const [x, y] of [[R - 62, 96], [R - 30, 130], [R - 58, 168], [R - 22, 186]]) { E.box(x, y, 12, 9, 0xc84a2a); E.box(x, y - 7, 14, 5, 0x6a2a1a); }
  E.box(R - 30, 92, 3, 18, 0x8a6a4a); E.box(R - 30, 82, 16, 2, 0xe8e4dc).setAngle(30); E.box(R - 30, 82, 16, 2, 0xe8e4dc).setAngle(-60);
  const basins = CH.map(y => E.box(GATE_X + 50, y, 80, 14, 0x3a7ab0, 0.15));
  CH.forEach(y => E.box((L + GATE_X) / 2 + 30, y, GATE_X - L - 60, 12, 0x2a6ab0));
  const gates = CH.map(y => E.box(GATE_X, y, 6, 20, 0x8a6a4a).setAlpha(0.35));
  const pick = E.box(MID, CH[0], R - L - 8, 24, 0, 0).setStrokeStyle(1, 0xffe6a8);
  const status = E.t(L + 50, 64, '', 12, GOLD);
  let sel = 0, held = 0, closed = [], surges = [], spawnIn = 900, n = 0;
  const fill = CH.map(() => 0);
  const show = () => { status.setText(`Surges caught in the basins ${held}/${HOLD}`); pick.y = CH[sel]; gates.forEach((g, i) => g.setAlpha(closed.includes(i) ? 1 : 0.35)); };
  const toggle = () => {
    if (E.over) return;
    const k = closed.indexOf(sel);
    if (k >= 0) closed.splice(k, 1);
    else { closed.push(sel); if (closed.length > 2) closed.shift(); }
    sfx.play('select'); show();
  };
  CH.forEach((y, i) => E.box(MID, y, R - L - 8, 24, 0, 0.001).setInteractive({ useHandCursor: true }).on('pointerdown', () => { sel = i; toggle(); }));
  E.key = code => {
    if (code === 'ArrowUp' || code === 'KeyW') { sel = (sel + CH.length - 1) % CH.length; show(); }
    else if (code === 'ArrowDown' || code === 'KeyS') { sel = (sel + 1) % CH.length; show(); }
    else if (code === 'Space' || code === 'Enter') toggle();
  };
  E.tick = dt => {
    spawnIn -= dt;
    if (spawnIn <= 0) {
      n++;
      const c = (Math.random() * CH.length) | 0;
      const img = E.add(S.add.image(L + 4, CH[c] + 5, 'c30_wave').setOrigin(0.5, 1).setScale(1.4));
      surges.push({ c, x: L + 4, img, v: 30 + Math.min(34, n * 2.2) });
      spawnIn = Math.max(1100, 2600 - n * 90);
    }
    for (let k = surges.length - 1; k >= 0; k--) {
      const s = surges[k];
      s.x += s.v * dt / 1000; s.img.x = s.x;
      s.img.setScale(1.4 + 0.2 * Math.sin(s.x / 6));
      if (s.x >= GATE_X - 6) {
        s.img.destroy(); surges.splice(k, 1);
        if (closed.includes(s.c)) {
          held++; fill[s.c] = Math.min(1, fill[s.c] + 0.34); basins[s.c].setAlpha(0.15 + fill[s.c] * 0.7);
          burst(S, GATE_X, CH[s.c], 0x9adcff, 8, 16); sfx.play('ok'); show();
          if (held >= HOLD) { E.good('Every surge went into a basin. The land stays dry.'); E.win(); return; }
        } else {
          burst(S, GATE_X + 20, CH[s.c], 0x2a6ab0, 14, 24);
          if (!E.bad('A surge got through an open gate and flooded the fields.')) return;
        }
      }
    }
  };
  show();
  E.peek = () => ({ sel, held, closed: closed.slice(), surges: surges.map(s => ({ c: s.c, x: s.x })) });
  E.act = () => { held = HOLD; show(); E.win(); };
}

// ---------------------------------------------------------------- 3. the summit table

// Paris, 2016: 196 nations sign. Answer each delegate the way the pact did.
const DELEGATES = [
  { who: 'c30_islanddel', name: 'Island delegate', q: 'Melting ice is raising the sea. Our islands could go under.',
    opts: [['Aim to limit warming to 1.5 degrees', 1], ['Wait until the islands flood first', 0, 'Sea rise already threatened islands and shores, so the pact acted now.'], ['Leave it to the big oil producers to decide', 0, 'Big oil producers were the ones who objected to sweeping measures.']] },
  { who: 'c30_saudidel', name: 'Saudi delegate', q: 'We object to sweeping measures against carbon fuels.',
    opts: [['A world police force will make you cut', 0, 'No enforcement was set up. That was one of the huge open questions.'], ['Each nation sets its own targets', 1], ['Then every oil well shuts down next year', 0, 'Each nation pledged its own targets. There was no rule from above.']] },
  { who: 'c30_chinadel', name: 'Chinese delegate', q: 'Old industrial nations polluted first. Why should new ones sign?',
    opts: [['Only the old industrial nations will sign', 0, 'New and old industrial nations agreed together, which had never happened before.'], ['Old and new nations agree together', 1], ['New nations pay for everything', 0, 'Disagreement between old and new industrial nations had blocked deals. Paris bridged it.']] },
  { who: 'c30_germandel', name: 'German delegate', q: 'We lead on climate, but our own coal is hard to give up.',
    opts: [['Build more coal plants to be safe', 0, 'China, France and others committed to rely less on coal.'], ['Pledge to rely less on coal', 1], ['Pretend the coal is not there at all', 0, 'Germany openly had trouble restricting its coal. That was the real challenge.']] },
  { who: 'c30_dutchdel', name: 'Dutch delegate', q: 'A quarter of our country lies below the sea. What can others learn from us?',
    opts: [['Basins that control tide surges', 1], ['Moving every single family far inland', 0, 'The Netherlands tried new protective basins to control tide surges.'], ['Nothing, the sea cannot be held back', 0, 'Adapting was part of the answer, like Dutch basins and new sea walls in Miami.']] },
  { who: 'c30_scientist', name: 'Climate scientist', q: 'The Himalayan glaciers are melting fast.',
    opts: [['Water for India and China is at risk', 1], ['That only matters to mountain climbers', 0, 'Those glaciers feed the water supplies of India and China.'], ['Melting ice will lower the seas', 0, 'Melting ice raises sea levels.']] },
  { who: 'c30_usdel', name: 'U.S. delegate', q: 'Will anyone check that each nation keeps its word?',
    opts: [['A UN army will inspect every single factory', 0, 'No enforcement was set up at all.'], ['No. There is no enforcement', 1], ['Yes, the oil producers will check', 0, 'No enforcement was set up, and the oil producers were the doubters.']] },
  { who: 'c30_reporter', name: 'Reporter', q: 'How many nations are signing today?',
    opts: [['A dozen rich nations in all', 0, 'It was a truly global pact.'], ['196 nations', 1], ['Only the European Union countries', 0, 'It was a truly global pact, far beyond Europe.']] },
];
const SIGN = 6;

function table(E) {
  const { S } = E;
  E.intro = 'Pick the answer the Paris pact gave. Press 1, 2 or 3, or click it.';
  E.img(MID, 136, 'c30_table');
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const seat = E.img(L + 34, 136, 'c30_chair');
  const ink = [];
  const order = shuffle(DELEGATES.slice());
  let i = 0, signed = 0, busy = false, who = null, layer = null;
  const show = () => status.setText(`Delegates signed ${signed}/${SIGN}`);
  const ask = () => {
    if (layer) layer.destroy(true);
    layer = S.add.container(0, 0); E.layer.add(layer);
    const d = order[i % order.length];
    who = S.add.image(R - 34, 136, d.who).setOrigin(0.5, 1); layer.add(who);
    const bubble = S.add.rectangle(MID, 92, 300, 30, 0xf3ecdc).setStrokeStyle(1, 0x6a5a30); layer.add(bubble);
    layer.add(txt(S, MID, 80, d.name, { size: 11, color: '#6a4a2a', ox: 0.5 }));
    layer.add(txt(S, MID, 91, d.q, { size: 11, color: '#1c1830', ox: 0.5, wrap: 290, align: 'center' }));
    const opts = shuffle(d.opts.slice());
    opts.forEach((o, k) => {
      const b = button(S, MID - 150, 148 + k * 20, 300, 16, `${k + 1}. ${o[0]}`, () => choose(o), { size: 11 });
      layer.add(b);
    });
    E.key = code => { const k = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[code]; if (k !== undefined && opts[k]) choose(opts[k]); };
    E.answer = () => opts.findIndex(o => o[1]);
    E.choose = k => choose(opts[k]);
  };
  const choose = o => {
    if (busy || E.over) return;
    busy = true;
    if (o[1]) {
      signed++; show();
      E.good('They sign.');
      const pen = E.box(MID - 40 + ink.length * 16, 128, 10, 2, 0x1c1830); ink.push(pen);
      burst(S, R - 34, 110, 0xffe6a8, 10, 18);
      if (signed >= SIGN) { E.win(); return; }
    } else if (!E.bad(o[2])) return;
    E.later(o[1] ? 700 : 1600, () => { busy = false; i++; ask(); });
  };
  seat.setFlipX(true);
  show(); ask();
  E.peek = () => ({ signed, i, answer: E.answer() });
  E.act = () => { signed = SIGN; show(); E.win(); };
}

export const GAMES = {
  square: {
    goal: 'August 1991: stand in the way of the coup\'s army until 8 turn back',
    learn: ['In summer 1991 military and police elements tried a coup', 'Massive demonstrations showed the democratic current since 1986', 'Boris Yeltsin stood up to the coup, and Gorbachev\'s authority weakened after it'],
    play: square,
  },
  dike: {
    goal: 'Send 12 tide surges into the protective basins',
    learn: ['About 26 percent of the Netherlands lies below sea level', 'The Dutch tried protective basins to control tide surges', 'Melting ice raised sea levels, threatening islands and shorelines'],
    play: dike,
  },
  table: {
    goal: 'Paris, 2016: answer the delegates until 6 of them sign',
    learn: ['In 2016, 196 nations signed the Paris climate pact to limit warming to 1.5 degrees', 'Each country set its own targets, and there was no enforcement', 'Big oil and coal producers objected, and the U.S. said in 2017 it would pull out'],
    play: table,
  },
};
