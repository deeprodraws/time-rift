// Chapter 23's own minigames. The action is the history:
//   line    work one station of Ford's assembly line as the belt speeds up
//   march   steer the long column of the Long March through the mountains
//   poster  pin the right piece of evidence on each propaganda poster
// Facts from Stearns, World Civilizations, ch 23.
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

// ---------------------------------------------------------------- 1. the assembly line

const LINE_FACTS = [
  'Ford began the moving assembly line in 1913.',
  'Each worker did one small task, over and over.',
  'Semiskilled workers could learn the job fast.',
  'Experts even piped in music to keep workers going.',
  'The method spread to Europe, Japan and the Soviet Union.',
];
const TASKS = [['wheel', 'Fit a WHEEL'], ['door', 'Hang a DOOR'], ['bolt', 'Tighten a BOLT']];

function line(E) {
  const { S } = E;
  E.intro = 'Your job is one task. Press SPACE (or click) when the gold spot on a car is inside your box.';
  // the factory: a sooty wall, high windows, the belt and its rollers
  E.box(MID, 120, 384, 92, 0x3a3440);
  for (let x = L + 30; x < R; x += 64) { E.box(x, 96, 40, 26, 0x8ab0c8, 0.5); E.box(x, 96, 2, 26, 0x2a2430); E.box(x, 96, 40, 2, 0x2a2430); }
  E.box(MID, 166, 384, 12, 0x2a2a30); E.box(MID, 160, 384, 2, 0x6a6a74);
  const rollers = [];
  for (let x = L; x < R; x += 16) rollers.push(E.add(S.add.circle(x, 174, 3, 0x8a8a94)));
  E.box(MID, 190, 384, 20, 0x4a4048);
  const ZONE = 300;
  const zone = E.add(S.add.rectangle(ZONE, 140, 30, 42).setStrokeStyle(2, 0xffe6a8));
  E.img(ZONE, 196, 'c23_ford');
  E.img(ZONE - 70, 196, 'c23_clerk').setAlpha(0.8); E.img(ZONE + 70, 196, 'c23_clerk').setFlipX(true).setAlpha(0.8);
  const radio = E.t(L + 6, 86, '', 11, SOFT);
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const taskTxt = E.t(MID, 84, '', 13, GOLD, { ox: 0.5 });
  const NEED = 15;
  let cars = [], done = 0, spawn = 600, speed = 0.05, beat = 0, task = 0;
  const show = () => { status.setText(`Cars ${done}/${NEED}`); taskTxt.setText(TASKS[task][1]); };
  const newCar = () => {
    const c = S.add.container(L - 30, 148);
    c.add([S.add.image(0, 10, 'c23_chassis').setOrigin(0.5, 1)]);
    const spot = S.add.circle(TASKS[task][0] === 'wheel' ? -10 : TASKS[task][0] === 'door' ? 0 : 10, 2, 3, 0xffd75e);
    c.add(spot);
    E.add(c);
    cars.push({ c, spot, x: L - 30 + (spot.x), done: false, task });
  };
  const hit = () => {
    if (E.over) return;
    const car = cars.find(k => !k.done && Math.abs(k.c.x + k.spot.x - ZONE) < 15);
    if (!car) { E.bad('Too early or too late. On the line, timing is everything.'); return; }
    car.done = true;
    car.spot.fillColor = 0x7ad65a;
    burst(S, ZONE, 140, 0xffd75e, 6, 14);
    done++;
    if (done % 3 === 0) E.good(LINE_FACTS[(done / 3 - 1) % LINE_FACTS.length]); else E.good();
    if (done % 5 === 0) task = (task + 1) % TASKS.length;
    show();
    if (done >= NEED) E.win();
  };
  E.key = code => { if (code === 'Space' || code === 'Enter') hit(); };
  zone.setInteractive({ useHandCursor: true }).on('pointerdown', hit);
  E.add(S.add.rectangle(MID, 140, 384, 70, 0, 0).setInteractive().on('pointerdown', hit));
  E.tick = dt => {
    speed = 0.05 + done * 0.0035;
    beat += dt;
    radio.setText(['♪ la la la', '♪ da da', '♪ bop bop'][(beat / 900 | 0) % 3]);
    rollers.forEach((r, i) => r.setScale(1 + 0.3 * Math.sin(beat / 80 + i)));
    if ((spawn -= dt) <= 0) { newCar(); spawn = Math.max(950, 2300 - done * 80); }
    for (const k of cars.slice()) {
      k.c.x += dt * speed;
      if (!k.done && k.c.x + k.spot.x > ZONE + 16) {
        k.done = true; k.spot.fillColor = 0xc8564a;
        if (!E.bad('A car went past unfinished. The whole line depends on every worker.')) return;
      }
      if (k.c.x > R + 30) { k.c.destroy(); cars.splice(cars.indexOf(k), 1); }
    }
  };
  show();
  // the robot: finish the next car
  E.act = () => { const k = cars.find(c => !c.done); if (k) { k.c.x = ZONE - k.spot.x; hit(); } else newCar(); };
}

// ---------------------------------------------------------------- 2. the Long March

const MARCH_FACTS = [
  'Chiang Kai-shek\'s armies, with German advisors, attacked the communist base.',
  'Mao led about 90,000 followers out in 1934.',
  'The march covered thousands of miles to the remote northwest.',
  'Peasant villages along the way gave food and new recruits.',
  'The march made Mao the leader of Chinese communism.',
];

function march(E) {
  const { S } = E;
  E.intro = 'LEFT and RIGHT (or the mouse) steer the head of the column. Pass through villages, avoid the patrols.';
  const TOP = 80, BOT = 212, W2 = R - L;
  E.box(MID, (TOP + BOT) / 2, W2, BOT - TOP, 0x5a6a48);
  const hills = [];
  for (let i = 0; i < 10; i++) hills.push(E.add(S.add.image(L + Math.random() * W2, TOP + Math.random() * (BOT - TOP), 'c23_peak').setOrigin(0.5, 1).setAlpha(0.6)));
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const mapBar = E.box(MID, 76, 200, 4, 0x1a1a20);
  const prog = E.add(S.add.rectangle(MID - 100, 74, 1, 4, 0xffe6a8).setOrigin(0));
  E.t(MID - 104, 72, 'South', 10, SOFT, { ox: 1 }); E.t(MID + 104, 72, 'Northwest', 10, SOFT);
  // the column: a head you steer, and a long tail that follows its path
  const hx = { v: MID }, trail = [];
  const N = 9;
  const people = [];
  for (let i = 0; i < N; i++) people.push(E.img(MID, BOT - 18 + i * 0, i === 0 ? 'c23_veteran' : 'c23_marcher'));
  let men = 90000, dist = 0, things = [], spawn = 900, factAt = 0, hurt = 0;
  const GOAL = 60000;
  const show = () => status.setText(`${(men / 1000).toFixed(0)},000 marching`);
  const add = (kind) => {
    const x = L + 20 + Math.random() * (W2 - 40);
    const key = kind === 'village' ? 'c23_village' : kind === 'river' ? 'c23_river' : 'c23_patrol';
    const img = E.add(S.add.image(x, TOP - 10, key).setOrigin(0.5, 0.5));
    things.push({ kind, img, x, w: kind === 'river' ? 120 : 22, hit: false });
  };
  E.tick = dt => {
    const k = E.keys, p = S.input.activePointer;
    let dir = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    if (!dir && p.isDown && p.y > TOP && p.y < BOT) dir = Math.abs(p.x - hx.v) < 6 ? 0 : p.x < hx.v ? -1 : 1;
    hx.v = Math.max(L + 12, Math.min(R - 12, hx.v + dir * dt * 0.16));
    dist += dt;
    hurt = Math.max(0, hurt - dt);
    prog.width = Math.max(1, 200 * dist / GOAL);
    const fall = dt * (0.05 + 0.03 * dist / GOAL);
    trail.unshift(hx.v);
    if (trail.length > 200) trail.pop();
    people.forEach((m, i) => {
      const x = trail[Math.min(trail.length - 1, i * 7)] ?? hx.v;
      m.setPosition(Math.round(x), BOT - 18 + i * 0 - ((dist / 160 + i) | 0) % 2).setAlpha(hurt % 200 > 100 && i === 0 ? 0.4 : 1);
      m.y = BOT - 30 + i * 2 + (i ? 0 : 0);
    });
    hills.forEach(h => { h.y += fall * 0.6; if (h.y > BOT + 20) { h.y = TOP; h.x = L + Math.random() * W2; } });
    if ((spawn -= dt) <= 0) {
      const r = Math.random();
      add(r < 0.3 ? 'village' : r < 0.45 ? 'river' : 'patrol');
      spawn = Math.max(520, 1200 - dist / 70);
    }
    for (const t of things.slice()) {
      t.img.y += fall * (t.kind === 'patrol' ? 1.3 : 1);
      if (t.kind === 'patrol') t.img.x += Math.sin(dist / 300 + t.x) * 0.4;
      if (!t.hit && Math.abs(t.img.y - (BOT - 40)) < 10 && Math.abs(t.img.x - hx.v) < t.w / 2 + 6) {
        t.hit = true;
        if (t.kind === 'village') { men += 1500; burst(S, t.img.x, t.img.y, 0xe8c070, 8, 18); E.good('A village shares food. Peasants join the march.'); t.img.destroy(); things.splice(things.indexOf(t), 1); show(); continue; }
        if (hurt) continue;
        hurt = 1200;
        men -= t.kind === 'river' ? 6000 : 9000;
        show();
        if (!E.bad(t.kind === 'river' ? 'A cold river crossing. Many were lost.' : 'Nationalist troops attack the column!')) return;
      }
      if (t.img.y > BOT + 20) { t.img.destroy(); things.splice(things.indexOf(t), 1); }
    }
    if (dist > factAt) { factAt += GOAL / 5; E.say(MARCH_FACTS[Math.min(4, Math.round(factAt / (GOAL / 5)) - 1)], SOFT); }
    if (dist >= GOAL) E.win();
  };
  show();
  // the robot: jump ahead on the map
  E.act = () => { dist = Math.min(GOAL, dist + GOAL / 3); };
}

// ---------------------------------------------------------------- 3. the poster inspector

// each poster's slogan, the fact that shows it up, and why
const POSTERS = [
  { s: 'The people chose us in a free vote!', f: 'The Nazis never won a majority in a free election.', why: 'They became the largest party in 1932 and Hitler rose to power through deals in 1933.' },
  { s: 'The state protects every worker!', f: 'Hitler replaced the trade unions with bodies the government ran.', why: 'Independent unions were abolished in Nazi Germany.' },
  { s: 'Italy votes for its leader!', f: 'Mussolini suspended elections in 1926.', why: 'The king made Mussolini premier in 1922, and elections ended soon after.' },
  { s: 'The whole world cheers our win in Ethiopia!', f: 'The League of Nations condemned the attack on Ethiopia.', why: 'The League condemned it in 1935 but took no action.' },
  { s: 'Spain\'s towns sleep safely!', f: 'German and Italian planes bombed Spanish cities like Guernica.', why: 'Guernica burned for three days in 1937.' },
  { s: 'Plenty for all on the collective farms!', f: 'Forced collectivization brought a terrible famine to Ukraine.', why: 'Famine struck Ukraine and other areas in the early 1930s.' },
  { s: 'Our government guides the army!', f: 'Japan\'s army took Manchuria in 1931 without the civilian government.', why: 'Military officers acted on their own, and later ran Japan\'s politics.' },
  { s: 'Everything you need at GUM!', f: 'GUM\'s shelves often had poor supplies and slow service.', why: 'The state store in Moscow promised much more than it had.' },
];

function poster(E) {
  const { S } = E;
  E.intro = 'Walk with LEFT and RIGHT. At a glowing poster pick the fact that shows it up (1, 2, 3). Hide in a doorway (DOWN) when the searchlight comes.';
  const FLOOR = 196, WALLY = 132;
  E.box(MID, 112, 384, 82, 0x5a5a5e); E.box(MID, 168, 384, 12, 0x3a3a3e); E.box(MID, 186, 384, 24, 0x2e2e34);
  const DOORS = [L + 40, MID, R - 40];
  DOORS.forEach(x => { E.box(x, 150, 22, 36, 0x1a1a1e); E.box(x, 131, 26, 4, 0x6a6a70); });
  const deck = shuffle(POSTERS.slice()).slice(0, 5);
  const SPOTS = [L + 92, L + 168, MID + 48, R - 92];
  const posters = SPOTS.map(x => {
    const c = S.add.container(x, WALLY - 22);
    const bg = S.add.rectangle(0, 0, 60, 44, 0xc8423a).setStrokeStyle(1, 0x1a1a1e);
    const t = txt(S, 0, 0, '', { size: 9, color: '#f6ecd8', ox: 0.5, oy: 0.5, wrap: 54, align: 'center' });
    c.add([bg, t]); E.add(c);
    return { x, c, bg, t, item: null, glow: false };
  });
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  const me = E.img(L + 20, FLOOR, 'c23_reporter');
  const light = E.add(S.add.ellipse(R + 60, 150, 60, 90, 0xfff6c8, 0.28));
  let x = L + 20, hidden = false, beam = 3800, sweep = 0, lx = R + 60, ldir = -1, idx = 0, solved = 0, asking = null, hurt = 0, step = 0;
  const show = () => status.setText(`Posters ${solved}/${deck.length}`);
  const hang = () => {
    const free = posters.filter(p => !p.item);
    if (!free.length || idx >= deck.length) return;
    const p = free[Math.random() * free.length | 0];
    p.item = deck[idx++]; p.t.setText(p.item.s); p.glow = true;
    p.bg.setStrokeStyle(2, 0xffe6a8);
  };
  const ask = p => {
    const right = p.item.f;
    const wrong = shuffle(POSTERS.filter(o => o !== p.item).map(o => o.f)).slice(0, 2);
    const opts = shuffle([right, ...wrong]);
    const box = S.add.container(0, 0); E.add(box);
    box.add(S.add.rectangle(MID, 120, 384, 86, 0x14141a, 0.94).setStrokeStyle(1, 0xffe6a8));
    box.add(txt(S, MID, 84, `"${p.item.s}"  Which fact shows it up?`, { size: 11, color: GOLD, ox: 0.5, wrap: 370, align: 'center' }));
    opts.forEach((o, i) => box.add(button(S, L + 8, 98 + i * 20, R - L - 16, 17, `${i + 1}. ${o}`, () => choose(i), { size: 10 })));
    asking = { p, opts, box };
  };
  const choose = i => {
    if (!asking) return;
    const { p, opts, box } = asking;
    asking = null; box.destroy();
    if (opts[i] === p.item.f) {
      solved++; show();
      E.good(p.item.why);
      p.c.add(S.add.rectangle(0, 0, 62, 46, 0xf6ecd8, 0.85));
      p.c.add(txt(S, 0, 0, 'FACT\nCHECKED', { size: 9, color: '#2a5a2a', ox: 0.5, oy: 0.5, align: 'center' }));
      p.glow = false;
      if (solved >= deck.length) { E.win(); return; }
      E.later(900, () => { p.c.list.slice(2).forEach(o => o.destroy()); p.item = null; p.t.setText(''); p.bg.setStrokeStyle(1, 0x1a1a1e); hang(); });
    } else E.bad('Not that one. ' + p.item.why);
  };
  E.key = code => {
    const m = /^Digit([1-3])$/.exec(code);
    if (asking && m) { choose(Number(m[1]) - 1); return; }
    if (asking) return;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      const p = posters.find(q => q.glow && Math.abs(q.x - x) < 22);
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
    x = Math.max(L + 12, Math.min(R - 12, x + dir * dt * 0.09));
    step += dir ? dt : 0;
    me.setPosition(Math.round(x), FLOOR - ((step / 150 | 0) % 2 && dir ? 1 : 0)).setFlipX(dir < 0).setAlpha(hidden ? 0.4 : hurt % 200 > 100 ? 0.3 : 1);
    posters.forEach(p => { if (p.glow) p.bg.setAlpha(0.75 + 0.25 * Math.sin(sweep / 120)); });
    sweep += dt;
    if (beam > 0) { beam -= dt; light.x = R + 60; }
    else {
      lx += ldir * dt * (0.16 + solved * 0.02);
      light.x = lx;
      if (Math.abs(lx - x) < 26 && !hidden && !hurt) { hurt = 1500; if (!E.bad('Caught in the searchlight! Hide in a doorway.')) return; }
      if (lx < L - 60 || lx > R + 60) { ldir = -ldir; lx = ldir > 0 ? L - 60 : R + 60; beam = 2600 + Math.random() * 1800; }
    }
    // a click on a glowing poster near you works too
  };
  posters.forEach(p => p.c.setSize(60, 44).setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!asking && p.glow && Math.abs(p.x - x) < 30) ask(p); }));
  hang(); hang();
  show();
  // the robot: answer the next poster right away
  E.act = () => {
    if (asking) { choose(asking.opts.indexOf(asking.p.item.f)); return; }
    const p = posters.find(q => q.glow) || (hang(), posters.find(q => q.glow));
    if (p) { x = p.x; ask(p); }
  };
}

export const GAMES = {
  line: {
    goal: 'Do your one task on 15 cars as the belt speeds up',
    learn: ['Ford began the moving assembly line in 1913', 'Each worker repeated one small task all day', 'Mass production made cars cheap and spread worldwide'],
    play: line,
  },
  march: {
    goal: 'Lead the column to the northwest and keep it alive',
    learn: ['In 1934 Mao led about 90,000 followers on the Long March', 'They escaped Chiang Kai-shek\'s attack on their base', 'The march made Mao the leader of Chinese communism'],
    play: march,
  },
  poster: {
    goal: 'Show up 5 propaganda posters with the real facts',
    learn: ['The new dictators ruled with propaganda and secret police', 'Facts like votes, famines and bombings were hidden or twisted', 'Checking claims against evidence is how you see through propaganda'],
    play: poster,
  },
};
