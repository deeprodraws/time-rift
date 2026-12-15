// Chapter 24's own minigames. The action is the history:
//   blackout  London under the bombs: keep the street from burning
//   rail      move the factories east across the Ural Mountains by train
//   carrier   find the enemy carrier force before your scout planes run out
// Facts from Stearns, World Civilizations, ch 24.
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

// ---------------------------------------------------------------- 1. London under the bombs

const BLITZ = [
  'The Germans bombed London and other British cities again and again.',
  'Radar let the British track German planes as they came in.',
  'A smaller British air force held off the German air offensive.',
  'The raids seemed only to raise the spirit of the people.',
  'Churchill and a strong coalition cabinet led Britain through it.',
  'The royal family\'s bravery helped Britain hold on.',
];

function blitz(E) {
  const { S } = E;
  E.intro = 'Bombs start fires. LEFT/RIGHT (or click a house) to run there, SPACE (or click again) to put the fire out.';
  const XS = [86, 148, 210, 272, 334, 396], ROOF = 120, STREET = 204;
  E.box(MID, 196, 384, 24, 0x2a2a32); E.box(MID, 185, 384, 3, 0x5a5a66);
  const houses = XS.map((x, i) => {
    const h = { x, fire: 0, lost: false, t: 0 };
    E.box(x, 152, 54, 60, 0x6a4038); E.box(x, ROOF + 2, 58, 6, 0x2e3040);
    for (const dx of [-14, 14]) for (const dy of [-10, 12]) { E.box(x + dx, 152 + dy, 10, 12, 0x1a1c28); E.box(x + dx, 152 + dy, 10, 1, 0xd8d0c0); E.box(x + dx, 152 + dy, 1, 12, 0xd8d0c0); }
    E.box(x, 172, 10, 18, 0x2a1e18);
    h.flames = E.add(S.add.image(x, 128, 'c29_fire').setOrigin(0.5, 1).setVisible(false));
    h.glow = E.add(S.add.ellipse(x, 140, 70, 50, 0xff8a3a, 0).setBlendMode(1));
    h.zone = E.add(S.add.rectangle(x, 152, 58, 70, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => tap(i));
    return h;
  });
  const man = E.img(MID, STREET + 6, 'c29_warden');
  const plane = E.add(S.add.image(-40, 92, 'c29_bomber'));
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  E.box(MID, 84, 200, 4, 0x1a1a20);
  const bar = E.add(S.add.rectangle(MID - 100, 82, 1, 4, 0xffe6a8).setOrigin(0));
  const DUR = 48000;
  let time = 0, goal = MID, dropT = 1800, bomb = null, fact = 0, cool = 0, step = 0, saved = 0;
  const near = i => Math.abs(houses[i].x - man.x) < 20;
  const douse = i => {
    const h = houses[i];
    if (E.over || h.lost || !h.fire || cool > 0) return;
    cool = 260; h.fire--; h.t = 0;
    burst(S, h.x, 120, 0xd8e8f8, 8, 18);
    if (!h.fire) { saved++; E.good(BLITZ[fact++ % BLITZ.length]); }
  };
  const tap = i => { if (near(i)) douse(i); else goal = houses[i].x; };
  E.key = code => {
    if (code === 'Space' || code === 'Enter') { const i = houses.findIndex((h, k) => near(k)); if (i >= 0) douse(i); }
  };
  E.tick = dt => {
    time += dt; cool -= dt;
    const hard = Math.min(1, time / DUR);
    bar.width = Math.max(1, 200 * hard);
    const k = E.keys;
    const dir = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    if (dir) goal = man.x + dir * 30;
    const dx = Math.max(-1, Math.min(1, (goal - man.x) / 4));
    man.x = Math.max(L + 20, Math.min(R - 20, man.x + dx * dt * 0.11));
    step += Math.abs(dx) > 0.2 ? dt : 0;
    man.setFlipX(dx < -0.2).setTexture((step / 140 | 0) % 2 && Math.abs(dx) > 0.2 ? 'c29_warden_w' : 'c29_warden');
    // a bomber crosses and drops on a house
    if (!bomb && (dropT -= dt) <= 0) {
      const open = houses.filter(h => !h.lost);
      const h = open[Math.random() * open.length | 0];
      if (h) { plane.setPosition(L - 20, 92); bomb = { h, img: E.add(S.add.image(h.x, 70, 'c29_b_bomb').setVisible(false)) }; }
    }
    if (bomb) {
      plane.x += dt * 0.25;
      if (!bomb.img.visible && plane.x >= bomb.h.x) bomb.img.setVisible(true).setPosition(bomb.h.x, 100);
      if (bomb.img.visible) bomb.img.y += dt * 0.12;
      if (bomb.img.visible && bomb.img.y >= ROOF) {
        burst(S, bomb.h.x, ROOF, 0xffb060, 14, 30); S.cameras.main.shake(100, 0.004); sfx.play('select');
        bomb.h.fire = Math.min(3, bomb.h.fire + 1); bomb.h.t = 0;
        bomb.img.destroy(); bomb = null;
        dropT = 2600 - 1500 * hard + Math.random() * 900;
      }
    } else plane.x = -60;
    // fires grow if nobody comes
    houses.forEach(h => {
      if (h.lost) return;
      if (h.fire) {
        h.t += dt;
        if (h.t > 4200 - 1200 * hard) { h.fire++; h.t = 0; }
        if (h.fire >= 4) {
          h.lost = true; h.fire = 0; h.flames.setVisible(false); h.glow.setAlpha(0);
          E.box(h.x, 152, 54, 60, 0x1e1a1c); E.box(h.x, 152, 30, 40, 0x0e0c10);
          if (!E.bad('A house burned out. Get there sooner.')) return;
        }
      }
      h.flames.setVisible(h.fire > 0).setScale(0.8 + h.fire * 0.5, (0.8 + h.fire * 0.5) * (1 + 0.1 * Math.sin(time / 90 + h.x)));
      h.glow.setAlpha(h.fire ? 0.08 + h.fire * 0.07 : 0);
    });
    status.setText(`Fires out ${saved}`);
    if (time >= DUR) E.win();
  };
  E.act = () => { houses.forEach(h => { h.fire = 0; }); time = DUR; };
}

// ---------------------------------------------------------------- 2. factories to the Urals

const EAST = [
  'Stalin ordered Soviet industry moved east across the Ural Mountains.',
  'Behind the Urals the factories were safe from capture and air attack.',
  'The Russian forces fell back east rather than surrender.',
  'Winter caught the German forces unprepared.',
  'The German drive stalled outside Moscow and Leningrad.',
];

function rail(E) {
  const { S } = E;
  E.intro = 'UP/DOWN (or click a track) to change track. Dodge craters and the red bomb rings. Pick up machine crates.';
  const LANES = [124, 160, 196], X = 110;
  LANES.forEach(y => { E.box(MID, y, 384, 4, 0x3a3030); E.box(MID, y - 4, 384, 1, 0xb8bcc4); E.box(MID, y + 4, 384, 1, 0xb8bcc4); });
  const ties = [];
  for (let x = L; x < R + 20; x += 14) LANES.forEach(y => ties.push(E.box(x, y, 3, 12, 0x4a3a2a)));
  LANES.forEach((y, i) => E.add(S.add.rectangle(MID, y, 384, 30, 0xffffff, 0.001)).setInteractive().on('pointerdown', () => { lane = i; }));
  const train = E.add(S.add.image(X, LANES[1] + 8, 'c29_train').setOrigin(0.5, 1).setScale(0.45));
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  E.box(MID, 84, 240, 4, 0x1a1a20);
  const bar = E.add(S.add.rectangle(MID - 120, 82, 1, 4, 0xffe6a8).setOrigin(0));
  E.t(MID + 124, 78, 'URALS', 10, GOLD, { ox: 0 });
  const things = [];
  const DIST = 42000;
  let lane = 1, run = 0, spawn = 900, crates = 0, fact = 0, hurt = 0;
  E.key = code => {
    if (code === 'ArrowUp' || code === 'KeyW') lane = Math.max(0, lane - 1);
    if (code === 'ArrowDown' || code === 'KeyS') lane = Math.min(2, lane + 1);
  };
  const add = (kind, l, x) => {
    const y = LANES[l];
    const img = kind === 'crater' ? E.add(S.add.image(x, y, 'c29_crater').setScale(0.6))
      : kind === 'crate' ? E.box(x, y - 6, 14, 12, 0x8a6a44)
      : E.add(S.add.ellipse(x, y, 30, 12).setStrokeStyle(2, 0xff6a4a));
    things.push({ kind, l, x, img, t: 1800 });
  };
  E.tick = dt => {
    run += dt; hurt = Math.max(0, hurt - dt);
    const speed = 0.11 + 0.05 * run / DIST;
    bar.width = Math.max(1, 240 * Math.min(1, run / DIST));
    const ty = LANES[lane] + 8;
    train.y += (ty - train.y) * Math.min(1, dt / 90);
    train.setAlpha(hurt % 200 > 100 ? 0.4 : 1);
    ties.forEach(t => { t.x -= dt * speed; if (t.x < L - 4) t.x += 14 * Math.ceil((R - L + 24) / 14); });
    if ((spawn -= dt) <= 0) {
      const l = Math.random() * 3 | 0, r = Math.random();
      add(r < 0.45 ? 'crater' : r < 0.7 ? 'crate' : 'ring', l, R + 10);
      if (r < 0.3) add('crater', (l + 1 + (Math.random() * 2 | 0)) % 3, R + 40);
      spawn = 1100 - 450 * run / DIST + Math.random() * 500;
    }
    for (let i = things.length - 1; i >= 0; i--) {
      const o = things[i];
      o.x -= dt * speed; o.img.x = o.x;
      if (o.kind === 'ring') {
        o.t -= dt; o.img.setScale(0.7 + 0.3 * Math.sin(o.t / 60));
        if (o.t <= 0) {   // the bomb lands
          burst(S, o.x, LANES[o.l], 0xffb060, 14, 28);
          if (Math.abs(o.x - X) < 30 && o.l === lane && !hurt) { hurt = 1200; E.bad('Hit from the air! German planes attacked anything moving.'); }
          o.img.destroy(); things.splice(i, 1); continue;
        }
      }
      if (o.x < L - 10) { o.img.destroy(); things.splice(i, 1); continue; }
      if (o.l === lane && Math.abs(o.x - X) < 18) {
        if (o.kind === 'crater' && !hurt) { hurt = 1200; burst(S, X, LANES[lane], 0x8a6a4a, 10, 20); if (!E.bad('Crater! A bombed track can stop a whole train.')) return; }
        if (o.kind === 'crate') { crates++; sfx.play('pickup'); E.good(EAST[fact++ % EAST.length]); o.img.destroy(); things.splice(i, 1); }
      }
    }
    status.setText(`Machine crates ${crates}`);
    if (run >= DIST) E.win();
  };
  E.act = () => { run = DIST; };
}

// ---------------------------------------------------------------- 3. find the carriers

const SEA = [
  'At Pearl Harbor the big US carriers were out at sea, so Japan missed them.',
  'In the Coral Sea the two navies fought to a standoff.',
  'Off Midway Island the US beat Admiral Yamamoto\'s carrier force.',
];

function carrier(E) {
  const { S } = E;
  E.intro = 'Click a square (or arrows + SPACE) to send a scout plane. A number tells how many carriers are next to it.';
  const COLS = 8, ROWS = 4, CW = 38, CH = 28, X0 = MID - COLS * CW / 2 + CW / 2, Y0 = 104;
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  let cells = [], scouts = 0, found = 0, cur = 0, cursor = null;
  const board = () => {
    cells.forEach(c => { c.box.destroy(); c.label.destroy(); if (c.ship) c.ship.destroy(); });
    const spots = shuffle([...Array(COLS * ROWS).keys()]);
    const ships = [];
    for (const k of spots) { if (ships.length >= 3) break; if (ships.every(s => Math.abs(s % COLS - k % COLS) > 1 || Math.abs((s / COLS | 0) - (k / COLS | 0)) > 1)) ships.push(k); }
    cells = [...Array(COLS * ROWS).keys()].map(k => {
      const x = X0 + (k % COLS) * CW, y = Y0 + (k / COLS | 0) * CH;
      const box = E.add(S.add.rectangle(x, y, CW - 2, CH - 2, 0x3a4e66).setStrokeStyle(1, 0x6a8aa8)).setInteractive({ useHandCursor: true }).on('pointerdown', () => scout(k));
      const label = E.t(x, y, '', 13, GOLD, { ox: 0.5, oy: 0.5 });
      return { k, x, y, box, label, ship: null, has: ships.includes(k), seen: false };
    });
    scouts = 11; found = 0;
    if (cursor) cursor.destroy();
    cursor = E.add(S.add.rectangle(cells[cur].x, cells[cur].y, CW, CH).setStrokeStyle(2, 0xffe6a8));
  };
  const around = k => cells.filter(c => c.k !== k && Math.abs(c.k % COLS - k % COLS) <= 1 && Math.abs((c.k / COLS | 0) - (k / COLS | 0)) <= 1);
  const scout = k => {
    const c = cells[k];
    if (E.over || !c || c.seen) return;
    c.seen = true; scouts--;
    if (c.has) {
      c.box.setFillStyle(0x2a3a4e);
      c.ship = E.add(S.add.image(c.x, c.y + 6, 'c29_plane').setScale(0.3).setTint(0xc8564a));
      burst(S, c.x, c.y, 0xffb060, 14, 26); sfx.play('phase');
      E.good(SEA[found % SEA.length]);
      if (++found >= 3) { E.win(); return; }
    } else {
      const n = around(k).filter(o => o.has).length;
      c.box.setFillStyle(0x24364a); c.label.setText(n ? String(n) : '');
      sfx.play('select');
    }
    if (scouts <= 0 && found < 3) {
      if (E.bad('Out of scout planes. The enemy carriers slipped away. New search.')) E.later(1400, board);
    }
    status.setText(`Scouts ${scouts}   Found ${found}/3`);
  };
  const move = d => { cur = Math.max(0, Math.min(COLS * ROWS - 1, cur + d)); cursor.setPosition(cells[cur].x, cells[cur].y); };
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') move(-1);
    if (code === 'ArrowRight' || code === 'KeyD') move(1);
    if (code === 'ArrowUp' || code === 'KeyW') move(-COLS);
    if (code === 'ArrowDown' || code === 'KeyS') move(COLS);
    if (code === 'Space' || code === 'Enter') scout(cur);
  };
  board();
  status.setText(`Scouts ${scouts}   Found 0/3`);
  E.act = () => { const c = cells.find(o => o.has && !o.seen); if (c) scout(c.k); };
}

export const GAMES = {
  blackout: {
    goal: 'Keep the London street from burning until the raid ends',
    learn: ['The Germans bombed London and other British cities in 1940', 'Radar and a smaller but skilled air force held them off', 'The raids raised the spirit of the British people, not broke it'],
    play: blitz,
  },
  rail: {
    goal: 'Drive the factory train east to the Ural Mountains',
    learn: ['Stalin moved Soviet industry across the Ural Mountains', 'There it was safe from capture and German air attacks', 'Winter and Russian resistance stalled the German drive'],
    play: rail,
  },
  carrier: {
    goal: 'Find the 3 enemy carriers before your scouts run out',
    learn: ['At Pearl Harbor Japan missed the US carriers, which were at sea', 'The Coral Sea was a standoff, Midway a decisive US win', 'After that the Allies held the upper hand in the air and at sea'],
    play: carrier,
  },
};
