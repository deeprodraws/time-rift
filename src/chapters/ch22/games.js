// Chapter 22's own minigames. The action is the history:
//   trench  run messages along a trench line between flares and shells
//   home    be the wartime censor: print it or black it out
//   raj     lead a nonviolent march: keep tempers cool, sit when police charge
// Facts from Stearns, World Civilizations, ch 22.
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

// ---------------------------------------------------------------- 1. the trench runner

const REPORTS = [
  ['Machine guns and barbed wire favor the side that defends.', 'One brave charge will break the trench line.'],
  ['The quick German plan failed at the Marne.', 'The Germans took Paris in the first month.'],
  ['Both sides lose huge numbers to gain small patches of ground.', 'The generals have found an easy way through.'],
];

function trench(E) {
  const { S } = E;
  const START = 66, END = 414, Y = 178, DUGS = [150, 240, 330];
  E.intro = 'Hold RIGHT or D (or press the mouse) to run. Freeze when a flare lights the sky. Dugouts are safe.';
  // sky, no man's land, wire, and the trench in three layers
  E.box(MID, 110, 384, 68, 0x3a4048); E.box(MID, 134, 384, 22, 0x4a4a4c);
  for (let x = L; x < R - 10; x += 26) E.add(S.add.image(x, 146 + (x % 3) * 3, 'c22_crater').setOrigin(0, 0.5).setScale(0.7));
  for (let x = L + 8; x < R - 20; x += 70) E.img(x, 148, 'c22_stump').setScale(0.8);
  for (let x = L; x < R - 20; x += 48) E.img(x + 20, 162, 'c22_wire').setScale(0.9);
  E.box(MID, 172, 384, 26, 0x3a2e24); E.box(MID, 194, 384, 20, 0x5a4634); E.box(MID, 205, 384, 4, 0x2a2018);
  for (let x = L + 4; x < R; x += 12) E.box(x, 188, 9, 3, 0x8a7050);
  DUGS.forEach(x => { E.box(x, 165, 30, 30, 0x14100c); E.box(x, 150, 34, 5, 0x8a6a44); E.box(x - 15, 166, 4, 30, 0x6a5034); E.box(x + 15, 166, 4, 30, 0x4a3824); });
  E.img(END + 4, 182, 'c22_sergeant');
  const man = E.img(START, Y + 4, 'c22_canadian');
  const flash = E.box(MID, 134, 384, 116, 0xffe6a8, 0);
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const warn = E.t(MID, 84, '', 14, GOLD, { ox: 0.5 });
  let x = START, leg = 0, flare = 2600, lit = 0, shellT = 1800, shell = null, hurt = 0, paused = false, step = 0;
  const show = () => status.setText(`Message ${leg + 1}/3`);
  const hit = why => {
    hurt = 1400;
    burst(S, x, Y - 14, 0xc8564a, 10, 24);
    if (E.bad(why)) { x = Math.max(START, ...DUGS.filter(d => d < x)); }
  };
  const clearShell = () => { if (shell) { shell.ring.destroy(); shell = null; } };
  const report = () => {
    paused = true; clearShell(); lit = 0; flash.setAlpha(0); warn.setText('');
    const order = shuffle([0, 1]), cards = [];
    const q = E.t(MID, 82, 'The officer asks: which report is true?', 12, GOLD, { ox: 0.5 });
    const choose = i => {
      if (!paused) return;
      const ok = order[i] === 0, truth = REPORTS[leg][0];
      paused = false; E.answer = null; q.destroy(); cards.forEach(c => c.destroy());
      if (ok) E.good('Delivered. ' + truth); else if (!E.bad('Wrong report. The truth: ' + truth)) return;
      if (++leg >= 3) { E.win(); return; }
      x = START; flare = 2000; shellT = 1200; show();
    };
    order.forEach((k, i) => cards.push(E.button(L + 14, 98 + i * 24, R - L - 28, 20, `${i + 1}. ${REPORTS[leg][k]}`, () => choose(i))));
    E.answer = () => choose(order.indexOf(0));
    E.key = code => { if (code === 'Digit1') choose(0); if (code === 'Digit2') choose(1); };
  };
  E.tick = dt => {
    if (paused) return;
    const k = E.keys, p = S.input.activePointer;
    let dir = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    if (!dir && p.isDown && p.y > 90 && p.y < 215) dir = p.x < x - 20 ? -1 : 1;
    hurt = Math.max(0, hurt - dt);
    x = Math.max(START, Math.min(END, x + dir * dt * 0.052));
    step += dir ? dt : 0;
    man.setPosition(Math.round(x), Y + 4).setFlipX(dir < 0).setTexture((step / 150 | 0) % 2 && dir ? 'c22_canadian_w' : 'c22_canadian');
    const safe = DUGS.some(d => Math.abs(d - x) < 13);
    man.setAlpha(safe ? 0.6 : hurt % 200 > 100 ? 0.3 : 1);
    // flares: a warning, then light. Moving in the light draws the machine guns.
    flare -= dt;
    if (lit > 0) {
      lit -= dt;
      flash.setAlpha(0.28 * Math.min(1, lit / 500));
      if (dir && !safe && !hurt && lit < 1300 + leg * 80) hit('Seen in the flare light! Machine guns cut down anyone in the open.');
      if (lit <= 0) { flare = 2400 - leg * 400 + Math.random() * 1200; warn.setText(''); flash.setAlpha(0); }
    } else if (flare <= 0) { lit = 1700; warn.setText('FLARE! Freeze!'); sfx.play('select'); }
    else if (flare < 700 - leg * 100) warn.setText('A flare hisses up...');
    // shells: a ring shows where one will land
    if (shell) {
      shell.t -= dt;
      shell.ring.setScale(0.6 + 0.4 * Math.sin(shell.t / 70));
      if (shell.t <= 0) {
        burst(S, shell.x, Y, 0xffb060, 16, 34); S.cameras.main.shake(120, 0.005);
        if (Math.abs(shell.x - x) < 22 && !safe) hit('A shell! Artillery made open ground a killing ground.');
        clearShell();
        shellT = 1500 - leg * 350 + Math.random() * 900;
      }
    } else if ((shellT -= dt) <= 0 && lit <= 0) {
      const sx = Math.min(END - 10, x + 20 + Math.random() * 60);
      shell = { x: sx, t: 1300 - leg * 130, ring: E.add(S.add.ellipse(sx, Y + 4, 42, 10).setStrokeStyle(2, 0xff6a4a)) };
      sfx.play('select');
    }
    if (x >= END) report();
  };
  show();
  // the robot: skip to the next report, or answer it
  E.act = () => { if (paused) E.answer(); else x = END; };
}

// ---------------------------------------------------------------- 2. the censor's desk

// ok: true = the government lets it through, false = black it out
const PAPERS = [
  { h: 'Our army is in retreat. Heavy setbacks today.', ok: false, why: 'Bad news was more and more hidden from the public.' },
  { h: 'Letter from the front: rats, lice and endless fear.', ok: false, why: 'Soldiers\' letters were censored, along with the newspapers.' },
  { h: 'Strike now! Stop this war and feed our families.', ok: false, why: 'Dissent was suppressed, often by force.' },
  { h: 'Join the protest: there is no bread and no coal.', ok: false, why: 'Governments feared protest over food and fuel shortages.' },
  { h: 'The generals have no idea how to break the stalemate.', ok: false, why: 'Attacks on the leaders were not allowed to spread.' },
  { h: 'Hundreds of thousands lost for a small patch of ground.', ok: false, why: 'The true cost was kept from the home front.' },
  { h: 'Women! The munitions works need your hands.', ok: true, why: 'Women were recruited for factories, even heavy industry.' },
  { h: 'Terrible deeds by the enemy! Read and be angry.', ok: true, why: 'Atrocity stories were a favorite kind of propaganda.' },
  { h: 'Buy war bonds and back our soldiers.', ok: true, why: 'Bonds and loans paid for the war.' },
  { h: 'Save food. Share your ration fairly.', ok: true, why: 'Governments rationed goods to keep the war going.' },
  { h: 'Workers and owners stand united for the nation.', ok: true, why: 'Leaders called for labor peace in the name of unity.' },
  { h: 'Our brave troops fight on. Victory will come!', ok: true, why: 'Cheering news kept civilians patriotic.' },
];

function censor(E) {
  const { S } = E;
  E.intro = 'LEFT or A = PRINT it. RIGHT or D = BLACK IT OUT. You work for a wartime government.';
  E.box(MID, 140, 384, 126, 0x2e2620, 0.95); E.box(MID, 200, 384, 6, 0x5a4432);
  E.add(S.add.image(L + 30, 196, 'c22_lamp'));
  E.img(R - 30, 204, 'c22_minister').setScale(1.3);
  const list = [...shuffle(PAPERS.filter(p => !p.ok)).slice(0, 6), ...shuffle(PAPERS.filter(p => p.ok)).slice(0, 5)];
  const deck = shuffle(list);
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  E.box(MID, 84, 240, 4, 0x1a1a20);
  const bar = E.add(S.add.rectangle(MID - 120, 82, 240, 4, 0xffe6a8).setOrigin(0));
  let i = -1, card = null, left = 0, total = 1, busy = true;
  const next = () => {
    if (card) card.destroy();
    if (++i >= deck.length) { E.win(); return; }
    card = S.add.container(MID - 260, 130);
    card.add([S.add.rectangle(3, 4, 232, 68, 0x000000, 0.35), S.add.rectangle(0, 0, 232, 68, 0xd8d0bc).setStrokeStyle(1, 0x6a6458),
      S.add.rectangle(0, -24, 214, 2, 0x4a4438), txt(S, 0, -28, 'THE DAILY NEWS', { size: 10, color: '#4a4438', ox: 0.5, oy: 0.5 }),
      txt(S, 0, 4, deck[i].h, { size: 13, color: '#1a1820', ox: 0.5, oy: 0.5, wrap: 210, align: 'center' })]);
    E.add(card);
    S.tweens.add({ targets: card, x: MID, duration: 180, ease: 'Quad.easeOut' });
    status.setText(`Page ${i + 1}/${deck.length}`);
    total = left = Math.max(3800, 8000 - i * 420);
    busy = false;
  };
  const judge = print => {
    if (E.over || busy) return;
    busy = true;
    const p = deck[i];
    const stamp = txt(S, 40, 10, print === null ? 'TOO LATE' : print ? 'PRINT' : 'CENSORED', { size: 18, color: print ? '#2a5a2a' : '#8a1a14', ox: 0.5, oy: 0.5 }).setAngle(-14).setScale(2);
    card.add(stamp);
    S.tweens.add({ targets: stamp, scale: 1, duration: 130 });
    if (!print && print !== null) card.add(S.add.rectangle(0, 4, 204, 9, 0x14101a));
    if (print === p.ok) E.good(p.why);
    else if (!E.bad(`${p.ok ? 'They would print that. ' : 'They would black that out. '}${p.why}`)) return;
    E.later(print === p.ok ? 1700 : 3000, next);
  };
  E.button(MID - 108, 184, 100, 18, '< PRINT', () => judge(true));
  E.button(MID + 8, 184, 100, 18, 'CENSOR >', () => judge(false));
  E.key = code => { if (code === 'ArrowLeft' || code === 'KeyA') judge(true); if (code === 'ArrowRight' || code === 'KeyD') judge(false); };
  E.tick = dt => {
    if (busy) return;
    left -= dt;
    bar.scaleX = Math.max(0, left / total);
    if (left <= 0) judge(null);
  };
  E.act = () => { if (!busy) judge(deck[i].ok); };
  E.later(100, next);
}

// ---------------------------------------------------------------- 3. the march

const JOIN = [
  ['c22_peasant', 'Peasants join, angry at price ceilings on their crops.'],
  ['c22_worker', 'Laborers join. Wages fell as prices rose.'],
  ['c22_merchant', 'Businessmen join. British trade rules favored British investors.'],
  ['c22_spinner', 'Spinners join, bringing homespun cloth instead of British cloth.'],
];

function march(E) {
  const { S } = E;
  E.intro = 'Calm a hot head: click it or press its number. Police charge: SIT DOWN (S). Welcome joiners: SPACE.';
  E.box(MID, 108, 384, 62, 0x5a5660); E.box(MID, 172, 384, 68, 0x6a5a4c);
  for (let x = L + 36; x < R; x += 78) { E.box(x, 116, 62, 46, 0x8a7a68); E.box(x, 91, 68, 7, 0x5a4438); for (const dx of [-18, 0, 18]) E.box(x + dx, 118, 9, 16, 0x2e2830); }
  for (let x = L + 10; x < R; x += 34) E.box(x, 190 + (x % 3) * 4, 20, 2, 0x4a3e34);
  const gandhi = E.img(336, 184, 'c22_gandhi').setScale(1.3);
  const xs = [288, 244, 200, 156, 112];
  const folk = xs.map((x, i) => ({ x, img: E.img(x, 184 + (i % 2) * 6, i ? JOIN[i - 1][0] : 'c22_lawyer'), heat: 0, hot: false }));
  folk.forEach((f, i) => {
    f.ring = E.add(S.add.circle(f.x, 134, 10, 0xc8564a).setStrokeStyle(1, 0xffe6a8).setVisible(false));
    f.num = E.t(f.x, 134, String(i + 1), 12, '#ffffff', { ox: 0.5, oy: 0.5 }).setVisible(false);
    f.ring.setInteractive({ useHandCursor: true }).on('pointerdown', () => calm(i));
  });
  const police = [0, 1, 2].map(i => E.img(470 + i * 16, 178 + i * 8, 'c22_sergeant').setFlipX(true).setVisible(false));
  E.box(MID, 84, 200, 6, 0x1a1a20);
  const bar = E.add(S.add.rectangle(MID - 100, 81, 1, 6, 0xffe6a8).setOrigin(0));
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const warn = E.t(MID, 98, '', 14, GOLD, { ox: 0.5 });
  const DUR = 55000;
  let time = 0, spawn = 2500, charge = 12000, charging = 0, sat = false, joinAt = 6000, joiner = null, joined = 1, bob = 0;
  folk.forEach((f, i) => { if (i) f.img.setVisible(false); });
  const calm = i => {
    const f = folk[i];
    if (E.over || !f || !f.hot) return;
    f.hot = false; f.heat = 0; f.ring.setVisible(false); f.num.setVisible(false);
    E.good('Calmed. Nonviolence gives the British no excuse to use their army.');
  };
  const sit = () => {
    if (E.over || sat) return;
    if (charging <= 0) { E.say('No charge now. Keep marching.', SOFT); return; }
    sat = true;
    folk.forEach(f => S.tweens.add({ targets: f.img, scaleY: 0.7, duration: 150 }));
    E.good('You sit down and do not strike back. That is satyagraha, truth-force.');
  };
  const welcome = () => {
    if (E.over || !joiner) return;
    const j = joiner; joiner = null;
    const f = folk[joined];
    f.img.setVisible(true);
    S.tweens.add({ targets: j.img, x: f.x, y: f.img.y, alpha: 0, duration: 400, onComplete: () => j.img.destroy() });
    E.good(JOIN[joined - 1][1]);
    joined++;
  };
  E.button(L + 4, 199, 90, 15, 'SIT DOWN (S)', sit);
  E.button(R - 94, 199, 90, 15, 'WELCOME', welcome);
  E.key = code => {
    const m = /^Digit([1-5])$/.exec(code);
    if (m) calm(Number(m[1]) - 1);
    else if (code === 'KeyS' || code === 'ArrowDown') sit();
    else if (code === 'Space') welcome();
  };
  E.tick = dt => {
    time += dt; bob += dt;
    const hard = time / DUR;
    bar.width = Math.max(1, 200 * Math.min(1, hard));
    status.setText(`Movement ${joined}/5`);
    if (!sat) folk.forEach((f, i) => { f.img.y = 184 + (i % 2) * 6 - ((bob / 190 + i) | 0) % 2; });
    gandhi.y = 184 - (sat ? 0 : (bob / 210 | 0) % 2);
    spawn -= dt;
    if (spawn <= 0 && charging <= 0) {
      const cool = folk.slice(0, joined).filter(f => !f.hot);
      if (cool.length) { const f = cool[Math.random() * cool.length | 0]; f.hot = true; f.heat = 0; f.ring.setVisible(true); f.num.setVisible(true); sfx.play('select'); }
      spawn = 3200 - 1900 * hard + Math.random() * 600;
    }
    folk.forEach(f => {
      if (!f.hot || charging > 0) return;
      f.heat += dt;
      f.ring.setScale(0.7 + 0.8 * f.heat / 3600);
      if (f.heat > 3600) { f.hot = false; f.ring.setVisible(false); f.num.setVisible(false); burst(S, f.x, 140, 0xc8564a, 10, 24); E.bad('A stone is thrown. Violence lets the British use their stronger force.'); }
    });
    if (charging > 0) {
      charging -= dt;
      police.forEach((p, i) => { p.x = sat ? p.x : Math.max(372 + i * 14, p.x - dt * 0.05); });
      if (charging <= 0) {
        warn.setText('');
        if (!sat) E.bad('The march fought back, and was crushed. Sit down when the police charge.');
        sat = false;
        folk.forEach(f => f.img.setScale(1));
        police.forEach((p, i) => { p.setVisible(false); p.x = 470 + i * 16; });
        charge = 11000 - 3000 * hard;
      }
    } else if ((charge -= dt) <= 0) {
      charging = 2600 - 600 * hard; warn.setText('Police charge! Sit down!'); sfx.play('bad');
      police.forEach(p => p.setVisible(true));
    }
    joinAt -= dt;
    if (joinAt <= 0 && !joiner && joined < 5) {
      const img = E.img(R - 50, 160, JOIN[joined - 1][0]);
      joiner = { img, left: 4500 };
      E.say('Someone waits by the road. Press SPACE to welcome them.', SOFT);
      joinAt = 8000;
    }
    if (joiner && (joiner.left -= dt) <= 0) { joiner.img.destroy(); joiner = null; joinAt = 2500; }
    if (time >= DUR) {
      if (joined >= 4) E.win();
      else { time = DUR - 9000; E.say('The march is too small. Welcome more people!', BAD); }
    }
  };
  E.act = () => { if (charging > 0) sit(); folk.forEach((f, i) => calm(i)); welcome(); };
}

export const GAMES = {
  trench: {
    goal: 'Carry 3 messages along the trench and report the truth',
    learn: ['Machine guns, wire and artillery favored the defender', 'The Western Front became a bloody stalemate after the Marne', 'Huge losses often won only small patches of ground'],
    play: trench,
  },
  home: {
    goal: 'Censor 11 news pages the way a wartime government would',
    learn: ['Governments censored newspapers and soldiers\' letters', 'Propaganda offices pushed patriotism and atrocity stories', 'Controlling what people knew was part of total war'],
    play: censor,
  },
  raj: {
    goal: 'March to the end without violence, with at least 4 groups',
    learn: ['Gandhi\'s satyagraha used boycotts, strikes and mass protest', 'Nonviolence limited British chances to crush the movement', 'He won over both educated leaders and ordinary people'],
    play: march,
  },
};
