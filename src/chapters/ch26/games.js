// Chapter 26's own minigames. The action is the history:
//   tariff   work a Common Market border post in 1957: no tariff for the six
//            members, one shared tariff for everyone else. Later, new members join.
//   sputnik  fire the three stages of the rocket at the right moment, and keep
//            the years in order between stages.
// Facts from Stearns, World Civilizations, ch 26.
// playGame(S, root, kind, onEnd) draws inside S.panel. onEnd(won) closes it.
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { shuffle } from '../../core/util.js';

const L = 48, R = 432, MID = 240;
const INK = '#f3ecdc', GOLD = '#ffe6a8', SOFT = '#b8bcc8', GOOD = '#b0d890', BAD = '#ff9a8a';

export function playGame(S, root, kind, onEnd) {
  const spec = GAMES[kind];
  const E = { S, root, spec, hearts: 3, over: false, keys: {} };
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
    E.button(R - 36, 28, 40, 12, 'Stop', () => onEnd(false));
    spec.play(E);
    E.feed = E.t(MID, 221, E.intro || '', 11, INK, { ox: 0.5, wrap: 388, align: 'center' });
  };
  start();
  return E;
}

// ---------------------------------------------------------------- 1. the Common Market border

const SIX = ['West Germany', 'France', 'Italy', 'Belgium', 'Luxembourg', 'Netherlands'];
const LATER = ['Britain', 'Ireland', 'Denmark'];           // join part way through the game
const OUTSIDE = ['Greece', 'Spain', 'Portugal', 'Sweden', 'Austria', 'Finland'];
const CARGO = ['steel', 'cars', 'cheese', 'cloth', 'machines', 'wine', 'coal', 'radios'];

function tariff(E) {
  const { S } = E;
  const ROAD = 168, GATE = MID + 40, START = L + 6;
  E.intro = 'LEFT or A: wave it through. RIGHT or D: charge the tariff. Or press the buttons.';
  // the road, the line on the ground and the customs post
  E.box(MID, ROAD + 6, 384, 26, 0x4a4a50);
  E.box(MID, ROAD - 8, 384, 2, 0x6a6a70);
  for (let x = L + 8; x < R; x += 24) E.box(x, ROAD + 6, 12, 2, 0xe8e4d8);
  E.box(GATE + 18, ROAD - 22, 30, 34, 0x8a6a4a); E.box(GATE + 18, ROAD - 40, 34, 4, 0x5a3a2a);
  E.box(GATE + 18, ROAD - 26, 18, 10, 0x2a3a4a);
  E.t(GATE + 18, ROAD - 62, 'COMMON MARKET', 9, GOLD, { ox: 0.5 });
  const post = E.box(GATE, ROAD - 6, 4, 22, 0x6a6a6a);
  const bar = E.add(S.add.rectangle(GATE, ROAD - 14, 70, 4, 0xe8e4d8).setOrigin(1, 0.5).setStrokeStyle(1, 0xc8262c));
  post.setDepth(1);
  const year = E.t(L + 6, 84, '1957', 12, GOLD);
  const count = E.t(R - 4, 64, '', 12, GOLD, { ox: 1 });
  const members = E.t(MID + 20, 84, '', 10, SOFT, { ox: 0.5, wrap: 250, align: 'center' });
  const btnA = E.button(MID - 150, 196, 120, 14, 'Wave through', () => decide(true));
  const btnB = E.button(MID + 30, 196, 120, 14, 'Charge tariff', () => decide(false));
  const NEED = 14;
  let deck = [], i = 0, truck = null, done = 0, joined = false, pause = 900;
  const inside = c => SIX.includes(c) || (joined && LATER.includes(c));
  const deal = () => {
    // early trucks: members and outsiders, plus Britain and friends (still outside)
    const a = shuffle([...SIX, ...SIX.slice(0, 2)]).slice(0, 4);
    const b = shuffle([...LATER, ...OUTSIDE]).slice(0, 4);
    const c = shuffle([...LATER, ...LATER]).slice(0, 3);   // after they join
    const d = shuffle([...SIX, ...OUTSIDE]).slice(0, 3);
    deck = [...shuffle([...a, ...b]), ...shuffle([...c, ...d])];
  };
  deal();
  const show = () => {
    count.setText(`Trucks ${done}/${NEED}`);
    members.setText('Members: ' + SIX.join(', ') + (joined ? ', ' + LATER.join(', ') : ''));
  };
  show();
  const send = () => {
    if (i >= deck.length) { deal(); i = 0; }
    const from = deck[i++];
    const img = E.add(S.add.image(START, ROAD + 12, 'c26_truck').setOrigin(0.5, 1));
    const lab = E.t(START, ROAD - 46, `From ${from}\n${CARGO[(i * 3) % CARGO.length]}`, 10, INK, { ox: 0.5, align: 'center' });
    truck = { from, img, lab, x: START, gone: false };
  };
  const leave = (open) => {
    const t = truck; truck = null; t.gone = true;
    if (open) S.tweens.add({ targets: bar, angle: -70, duration: 180, yoyo: true, hold: 500 });
    S.tweens.add({ targets: [t.img, t.lab], x: open ? R + 40 : t.x - 120, alpha: 0, duration: open ? 900 : 700, onComplete: () => { t.img.destroy(); t.lab.destroy(); } });
    pause = 900;
  };
  const decide = open => {
    if (E.over || !truck || truck.gone) return;
    const ok = open === inside(truck.from);
    const from = truck.from;
    if (ok) {
      done++; sfx.play(open ? 'ok' : 'pickup');
      burst(S, truck.x, ROAD - 20, open ? 0x7ad65a : 0xffd75e, 8, 20);
      E.say(open ? `${from} is a member. No tariff between members.` : `${from} is outside, so it pays the shared outside tariff.`, GOOD);
      leave(open);
      show();
      if (done >= NEED) { E.win(); return; }
      if (done === 8 && !joined) {
        joined = true; year.setText('Later');
        E.later(400, () => { E.say('Years later: Britain, Ireland and Denmark join the Common Market!', GOLD); show(); });
        pause = 2600;
      }
    } else {
      const why = open ? `${from} is not a member${LATER.includes(from) ? ' yet' : ''}. Outsiders pay one shared tariff.` : `${from} is a member. Tariffs between members were cut.`;
      leave(!open);
      E.bad(why);
    }
  };
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') decide(true);
    if (code === 'ArrowRight' || code === 'KeyD') decide(false);
  };
  E.tick = dt => {
    if (!truck) { if ((pause -= dt) <= 0) send(); return; }
    if (truck.gone) return;
    const speed = 26 + done * 2.2;
    truck.x += speed * dt / 1000;
    truck.img.x = truck.x; truck.lab.x = truck.x;
    if (truck.x >= GATE - 36) {
      const from = truck.from;
      leave(false);
      E.bad(`Too slow. ${from} ${inside(from) ? 'is a member and goes through free' : 'pays the outside tariff'}.`);
    }
  };
  // the robot answers right at once
  E.act = () => { if (truck && !truck.gone) decide(inside(truck.from)); else pause = 0; };
  void btnA; void btnB;
}

// ---------------------------------------------------------------- 2. Sputnik

// Which-came-first checks between stages. The first one is the earlier event.
const FIRST = [
  ['Stalin dies', 'Sputnik goes up', 'Stalin died in 1953. Sputnik flew four years later.'],
  ['Sputnik goes up', 'The Berlin Wall', 'Sputnik flew in 1957. The wall went up in 1961.'],
  ['Khrushchev attacks Stalin', 'Missiles leave Cuba', 'His speech was in 1956. The Cuba crisis came in 1962.'],
  ['The Marshall Plan', 'Sputnik goes up', 'The Marshall Plan was 1947, ten years before Sputnik.'],
];
const STAGE_FACT = [
  'Stage one fires! Khrushchev wanted to beat the West at its own game.',
  'Stage two fires! Rockets were part of a steady Soviet military buildup.',
  'Sputnik is in orbit, the first satellite ever, ahead of the Americans!',
];

function sputnik(E) {
  const { S } = E;
  const GX = L + 50, GW = R - L - 100, GY = 188;
  E.intro = 'Press SPACE or click when the needle is in the green to fire the stage.';
  const pad = E.box(MID, 176, 120, 8, 0x3a3a42);
  const rocket = E.add(S.add.image(MID, 172, 'c26_rocket').setOrigin(0.5, 1).setScale(0.62));
  const flame = E.add(S.add.ellipse(MID, 174, 16, 4, 0xffb050, 0).setOrigin(0.5, 0));
  const back = E.box(GX + GW / 2, GY, GW, 8, 0x22202e); back.setStrokeStyle(1, 0x6a6a7a);
  const zone = E.box(GX, GY, 40, 8, 0x5aa84a);
  const needle = E.box(GX, GY, 3, 14, 0xffe6a8);
  const label = E.t(R - 4, 84, '', 12, GOLD, { ox: 1 });
  let stage = 0, pos = 0, dir = 1, z0 = 0, zw = 40, speed = 0.5, asking = false, cards = [];
  const setStage = () => {
    zw = [56, 42, 30][stage];
    z0 = 30 + Math.random() * (GW - zw - 60);
    zone.setPosition(GX + z0 + zw / 2, GY).setSize(zw, 8);
    speed = [0.32, 0.42, 0.54][stage];
    label.setText(`Stage ${stage + 1} of 3`);
    [zone, needle, back].forEach(o => o.setVisible(true));
  };
  setStage();
  const ask = () => {
    asking = true;
    [zone, needle, back].forEach(o => o.setVisible(false));
    const q = shuffle(FIRST.slice())[0];
    const opts = shuffle([0, 1]);
    label.setText('Which came first?');
    cards = opts.map((k, j) => {
      const b = button(S, MID - 150 + j * 160, 178, 140, 18, q[k], () => answer(k === 0, q[2]), { size: 11 });
      E.add(b); return b;
    });
    E.answer = () => answer(true, q[2]);
  };
  const answer = (ok, why) => {
    if (!asking) return;
    asking = false;
    cards.forEach(c => c.destroy()); cards = [];
    if (ok) { sfx.play('ok'); E.say(why, GOOD); } else if (!E.bad(why)) return;
    setStage();
  };
  const fire = () => {
    if (E.over || asking) return;
    const inZone = pos >= z0 && pos <= z0 + zw;
    if (!inZone) { E.bad(pos < z0 ? 'Too early. The fuel is not ready, and the stage fizzles.' : 'Too late. The stage burns out of line.'); return; }
    sfx.play('phase');
    flame.setAlpha(1);
    S.tweens.add({ targets: flame, scaleY: 6, duration: 240, yoyo: true, onComplete: () => flame.setAlpha(0) });
    burst(S, MID, 172, 0xffb050, 14, 30);
    const lift = [36, 70, 140][stage];
    S.tweens.add({ targets: [rocket, flame], y: `-=${lift}`, duration: 700 });
    if (stage === 2) {
      rocket.setScale(0.62);
      S.tweens.add({ targets: rocket, alpha: 0, delay: 500, duration: 400 });
      const sat = E.add(S.add.circle(MID + 70, 104, 4, 0xc8ccd4));
      const beep = E.t(MID + 70, 86, 'beep beep beep', 10, GOLD, { ox: 0.5 });
      S.tweens.add({ targets: [sat, beep], x: MID - 90, duration: 1600 });
      E.say(STAGE_FACT[2], GOOD);
      [zone, needle, back].forEach(o => o.setVisible(false));
      E.win();
      return;
    }
    E.say(STAGE_FACT[stage], GOOD);
    stage++;
    E.later(900, ask);
    [zone, needle, back].forEach(o => o.setVisible(false));
    asking = true;
  };
  E.key = code => { if (code === 'Space' || code === 'Enter') fire(); };
  const hit = E.add(S.add.rectangle(MID, 140, R - L, 150, 0x000000, 0.001)).setInteractive();
  hit.on('pointerdown', () => fire());
  E.tick = dt => {
    if (asking) return;
    pos += dir * speed * dt;
    if (pos > GW) { pos = GW; dir = -1; }
    if (pos < 0) { pos = 0; dir = 1; }
    needle.x = GX + pos;
  };
  // the robot: put the needle in the green and fire, or answer the question
  E.act = () => { if (asking) { if (E.answer && cards.length) E.answer(); } else { pos = z0 + zw / 2; fire(); } };
  void pad;
}

export const GAMES = {
  tariff: {
    goal: 'Run the Common Market border: no tariff for members, one tariff for outsiders',
    learn: ['In 1957 six nations formed the Common Market', 'Tariffs between members were cut, and one tariff was set for outsiders', 'Britain, Ireland, Denmark and others joined later'],
    play: tariff,
  },
  sputnik: {
    goal: 'Fire all three stages and put Sputnik in orbit',
    learn: ['Sputnik, the first satellite, went up in 1957', 'It flew ahead of its American rival', 'Soviet space success surprised and worried the West'],
    play: sputnik,
  },
};
