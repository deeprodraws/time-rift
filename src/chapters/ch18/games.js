// Chapter 18's own minigames. The action itself is the history:
//   camp     Plassey, 1757: slip through the nawab's camp at night and buy his commanders
//   border   Zululand, 1879: a territory map. March your impi to hold back two frontiers
//   steamer  the age of steam: carry passengers to the right kind of colony
//
// Use:  playGame(scene, root, kind, won => ...)   root is WorldScene.panel.
// Everything draws inside x 44-436, y 48-242 and cleans up with root.

import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { clamp, rand } from '../../core/util.js';
import { bake } from '../ch4/gamepanel.js';

const L = 48, R = 432, MID = 240;
const FX = 50, FY = 64, FW = 380, FH = 146;   // the playing field
const INK = '#f6ecd2', GOLD = '#ffd75e', GOOD = '#8ade6a', BAD = '#ff8a7a', DIM = '#9fd0c8';
const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

export function playGame(S, root, kind, onEnd) {
  const g = GAMES[kind];
  const E = { S, root, kind, over: false, layer: null, timers: [] };
  window.__learn = E;   // for the test robot

  const keyDown = e => { if (!E.over) { if (MOVE[e.code]) E.held.add(e.code); if (E.key) E.key(e.code); } else if (E.endKey) E.endKey(e.code); };
  const keyUp = e => { if (E.held) E.held.delete(e.code); };
  const upd = (time, delta) => { if (E.tick && !E.over) E.tick(Math.min(delta, 50) / 1000, time); };
  S.input.keyboard.on('keydown', keyDown);
  S.input.keyboard.on('keyup', keyUp);
  S.events.on('update', upd);
  root.once('destroy', () => {
    S.input.keyboard.off('keydown', keyDown);
    S.input.keyboard.off('keyup', keyUp);
    S.events.off('update', upd);
    E.timers.forEach(t => t.remove(false));
    if (window.__learn === E) window.__learn = null;
  });

  E.add = o => { E.layer.add(o); return o; };
  E.t = (x, y, s, size = 12, color = INK, o = {}) => E.add(txt(S, x, y, s, { size, color, ...o }));
  E.say = (s, col = INK) => {
    if (!E.feed || !E.feed.active) return;
    let size = 12;
    E.feed.setFontSize(size).setText(s).setColor(col);
    while (E.feed.height > 27 && size > 10) E.feed.setFontSize(--size);
  };
  E.pop = (x, y, s, col = GOLD) => {
    const f = E.t(x, y, s, 12, col, { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 3);
    S.tweens.add({ targets: f, y: y - 16, alpha: 0, duration: 900, onComplete: () => f.destroy() });
  };
  // where the player wants to go: the held keys, else toward a held mouse button
  E.steer = (x, y) => {
    let dx = 0, dy = 0;
    for (const k of E.held) { dx += MOVE[k][0]; dy += MOVE[k][1]; }
    const p = S.input.activePointer;
    if (!dx && !dy && p.isDown && p.worldY > FY - 4 && p.worldY < FY + FH + 4) {
      dx = p.worldX - x; dy = p.worldY - y;
      if (Math.hypot(dx, dy) < 4) return [0, 0];
    }
    const d = Math.hypot(dx, dy);
    return d ? [dx / d, dy / d] : [0, 0];
  };
  E.win = why => end(true, why);
  E.lose = why => end(false, why);

  const end = (won, why, quit) => {
    if (E.ended) return;
    E.over = true; E.ended = true; E.tick = null; E.key = null;
    if (quit) { onEnd(false); return; }
    sfx.play(won ? 'phase' : 'bad');
    const show = () => {
      if (!E.layer || !E.layer.active) return;
      E.layer.destroy(true);
      E.layer = S.add.container(0, 0); root.add(E.layer);
      E.t(MID, 58, won ? 'Done!' : 'Not yet', 16, won ? GOLD : BAD, { ox: 0.5 });
      const w = E.t(MID, 80, why || '', 12, INK, { ox: 0.5, wrap: 360, align: 'center' });
      let y = 90 + w.height;
      E.t(MID, y, 'What you just learned', 12, DIM, { ox: 0.5 });
      y += 16;
      g.learn.forEach(s => { const t = E.t(L + 14, y, '- ' + s, 12, INK, { wrap: R - L - 28 }); y += t.height + 2; });
      const go = () => { E.endKey = null; onEnd(won); };
      const again = () => { E.endKey = null; start(); };
      if (won) {
        E.add(button(S, MID - 40, 224, 80, 16, 'Continue', go));
        E.endKey = code => { if (code === 'Space' || code === 'Enter') go(); };
      } else {
        E.add(button(S, MID - 92, 224, 84, 16, 'Try again', again));
        E.add(button(S, MID + 8, 224, 84, 16, 'Leave', go));
        E.endKey = code => { if (code === 'Space' || code === 'Enter') again(); else if (code === 'Escape') go(); };
      }
      E.peek = () => ({ ended: true, won });
      E.act = () => (won ? go() : again());
    };
    E.timers.push(S.time.delayedCall(700, show));
  };

  const start = () => {
    if (E.layer) E.layer.destroy(true);
    E.layer = S.add.container(0, 0); root.add(E.layer);
    Object.assign(E, { over: false, ended: false, tick: null, key: null, endKey: null, peek: null, act: null, held: new Set() });
    E.add(S.add.image(FX, FY, backdrop(S, kind)).setOrigin(0));
    E.t(MID, 50, g.goal, 10, DIM, { ox: 0.5 });
    E.feed = E.t(MID, 212, '', 12, INK, { ox: 0.5, wrap: 384, align: 'center' });
    E.add(button(S, R - 36, 28, 40, 12, 'Quit', () => { if (!E.over) end(false, '', true); }, { size: 10 }));
    g.run(E);
  };
  start();
  return E;
}

// ---------------------------------------------------------------- painted fields

const noise = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };

const TENTS = [[62, 8, 38, 26], [70, 112, 40, 26], [140, 56, 44, 30], [214, 4, 40, 28], [220, 108, 42, 30], [292, 58, 34, 28]];
// the border map: 19 x 7 cells of 20 px. M = mountain (nobody crosses), U = Ulundi
const LAND = [
  '..........MM.......',
  '....M..............',
  '....MM......M......',
  '..........U........',
  '.......M...........',
  '..M....M.......M...',
  '..MM...........M...',
];
const CELL = 20;
const PORTS = [
  { n: 'Canada', s: 1, x: 26, y: 22 }, { n: 'Congo', s: 0, x: 40, y: 116 }, { n: 'India', s: 0, x: 232, y: 22 },
  { n: 'Java', s: 0, x: 352, y: 46 }, { n: 'Australia', s: 1, x: 332, y: 112 }, { n: 'New Zealand', s: 1, x: 196, y: 128 },
];
const COAL_AT = [168, 66];
const REEFS = [[96, 62, 12], [236, 88, 13], [286, 40, 10], [122, 116, 9]];

function backdrop(S, kind) {
  return bake(S, 'c18_gbg_' + kind, FW, FH, ({ R: P, E, grad, w, h }) => {
    if (kind === 'plan') {
      grad(0, 0, w, h, ['#1c2a2a', '#24302a', '#1c2624']);
      for (let i = 0; i < 700; i++) P(i % 3 ? '#33402f' : '#4a3628', noise(i) * w, noise(i + 900) * h, 2, 1);
      for (let i = 0; i < 9; i++) E('#2f5a66', noise(i + 7) * w, noise(i + 70) * h, 11, 4, 0.6);
      for (const [x, y, tw, th] of TENTS) {
        E('#000000', x + tw / 2 + 5, y + th, tw / 2 + 4, 5, 0.4);
        for (let j = 0; j < th; j++) {
          const half = Math.min(tw / 2, 6 + j * (tw / 2 - 6) / (th * 0.55));
          P('#8a5a44', x + tw / 2 - half, y + j, half, 1); P('#5e3c34', x + tw / 2, y + j, half, 1);
        }
        P('#c9973f', x + tw / 2 - 1, y - 3, 2, 5); P('#140c10', x + tw / 2 - 4, y + th - 9, 8, 9);
        for (let j = 4; j < th; j++) {                        // folds in the canvas and a lit edge
          const half = Math.min(tw / 2, 6 + j * (tw / 2 - 6) / (th * 0.55));
          P('#b47c58', x + tw / 2 - half, y + j, 2, 1); P('#6e4636', x + tw / 2 - half * 0.5, y + j, 2, 1);
          P('#3e2830', x + tw / 2 + half * 0.55, y + j, 2, 1);
        }
        P('#140c10', x, y + th - 1, tw, 1, 0.6);
        for (let j = 0; j < 7; j++) { P('#c8b490', x - j, y + th - 7 + j, 1, 1, 0.7); P('#c8b490', x + tw + j, y + th - 7 + j, 1, 1, 0.7); }
      }
      for (const [x, y] of [[108, 96], [262, 18], [330, 116]]) {   // camp fires, well clear of the gold rings
        E('#ff9a3a', x, y, 15, 9, 0.1); E('#ffb84a', x, y, 8, 5, 0.18);
        P('#4a2c1e', x - 4, y + 1, 9, 2); P('#ff7a2a', x - 2, y - 2, 5, 3); P('#ffd75e', x - 1, y - 4, 2, 4);
      }
      P('#5a3a26', 6, h / 2 - 8, 20, 14); P('#c9973f', 6, h / 2 - 8, 20, 2); P('#c9973f', 14, h / 2 - 4, 4, 5);
    } else if (kind === 'veld') {
      for (let cy = 0; cy < 7; cy++) for (let cx = 0; cx < 19; cx++) {
        const x = cx * CELL, y = cy * CELL + 3, c = LAND[cy][cx];
        P(noise(cx * 17 + cy) > 0.5 ? '#a8924a' : '#9c8a46', x, y, CELL, CELL);
        for (let i = 0; i < 7; i++) P('#c4ac5c', x + noise(cx * 31 + cy * 7 + i) * 18, y + noise(cx + cy * 53 + i) * 18, 1, 2);
        if (noise(cx * 5 + cy * 29) > 0.62) E('#c8b060', x + 8, y + 9, 9, 4, 0.55);       // sunlit rise
        if (noise(cx * 13 + cy * 3) > 0.66) E('#6e7038', x + 12, y + 13, 7, 3, 0.45);     // hollow
        P('#000000', x, y, CELL, 1, 0.1); P('#000000', x, y, 1, CELL, 0.1);
        if (c === 'M') {
          E('#000000', x + 13, y + 17, 10, 3, 0.3);
          for (let j = 0; j < 16; j++) { P('#9a7658', x + 10 - j * 0.6, y + 1 + j, j * 0.6, 1); P('#54403c', x + 10, y + 1 + j, j * 0.6, 1); }
          for (let j = 0; j < 5; j++) P('#e8d8b0', x + 10 - j * 0.6, y + 1 + j, j * 0.6 + 1, 1);   // pale summit
          P('#6e5444', x + 6, y + 11, 2, 4); P('#3a2c30', x + 13, y + 10, 2, 5);
        } else if (c === '.' && noise(cx * 7 + cy * 11) > 0.83) {                          // thorn tree
          E('#000000', x + 11, y + 15, 7, 2, 0.3); P('#5a3a22', x + 9, y + 9, 2, 6);
          E('#3e5a2a', x + 10, y + 8, 8, 3); E('#5e7a36', x + 9, y + 7, 6, 2);
        }
      }
      P('#1d6a72', 0, 0, w, 3); P('#1d6a72', 0, h - 3, w, 3);
      for (let i = 0; i < 40; i++) { P('#5fb0ac', noise(i + 20) * w, i % 2 ? 1 : h - 2, 6, 1, 0.6); }
    } else {
      grad(0, 0, w, h, ['#14505e', '#1d6a72', '#123e50']);
      for (let i = 0; i < 260; i++) P('#5fb0ac', noise(i) * w, noise(i + 300) * h, 3 + noise(i + 5) * 7, 1, 0.3);
      for (const p of PORTS) {
        E('#d8c48a', p.x, p.y, 27, 15); E('#2f7a4a', p.x, p.y - 2, 22, 11);
        P('#46515c', p.x - 2, p.y + 9, 4, 9); P('#c9973f', p.x - 2, p.y + 9, 4, 1);
      }
      for (const [x, y, r] of REEFS) { E('#8fd0c8', x, y, r + 4, r * 0.7 + 3, 0.35); E('#2c3038', x, y, r, r * 0.6); E('#6a727c', x - 3, y - 2, r * 0.5, r * 0.3); }
      const [x, y] = COAL_AT;
      E('#2c3038', x, y, 15, 9); P('#46515c', x - 10, y - 6, 20, 8); E('#14141c', x - 3, y - 6, 6, 4); E('#14141c', x + 4, y - 5, 5, 3);
    }
  });
}

// ---------------------------------------------------------------- 1. the nawab's camp

function camp(E) {
  const { S } = E;
  const home = { x: FX + 16, y: FY + FH / 2 };
  const goals = [
    { x: 118, y: 24, name: 'Chief general', line: "The nawab's chief general takes the money. His men will hold back." },
    { x: 280, y: 128, name: 'Ally', line: 'A key ally is bought. He will change sides on the day.' },
    { x: 358, y: 28, name: 'Ally', line: 'Another ally is bought. The great army is split.' },
  ].map(t => ({ ...t, x: FX + t.x, y: FY + t.y, done: false }));
  const walls = TENTS.map(([x, y, w, h]) => [FX + x, FY + y + 4, w, h - 6]);
  const solid = (x, y) => walls.some(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h);
  const route = pts => ({ pts: pts.map(([x, y]) => ({ x: FX + x, y: FY + y })), i: 1, x: FX + pts[0][0], y: FY + pts[0][1], a: 0, v: 26 });
  const guards = [route([[120, 40], [120, 130]]), route([[200, 90], [200, 24], [270, 44], [270, 96]])];
  const extra = [route([[350, 130], [350, 62], [300, 30]]), route([[60, 90], [190, 100], [190, 44], [60, 48]]), route([[370, 100], [250, 74]])];

  const cones = E.add(S.add.graphics());
  for (const t of goals) {
    t.ring = E.add(S.add.circle(t.x, t.y, 9).setStrokeStyle(2, 0xffd75e));
    t.tag = E.t(t.x, t.y - 17, t.name, 10, GOLD, { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 3);
  }
  E.t(home.x + 6, home.y + 14, "Bankers' money", 10, GOLD, { ox: 0.5 }).setStroke('#120a18', 3);
  const man = c => [S.add.ellipse(0, 7, 12, 4, 0x000000, 0.45), S.add.rectangle(0, 2, 8, 9, c), S.add.circle(0, -5, 3.5, 0xc98a5a)];
  const soldier = g => { g.img = E.add(S.add.container(g.x, g.y, [...man(0x2f7a5a), S.add.rectangle(0, -8, 8, 3, 0xf1ece0), S.add.circle(6, 2, 2, 0xffd75e)])); };
  guards.forEach(soldier);
  const hero = E.add(S.add.container(home.x, home.y, man(0x6a5a8a)));
  const bag = S.add.circle(7, 1, 4, 0xe8b84a).setStrokeStyle(1, 0x5a3a12);
  hero.add(bag);
  const mark = E.t(0, 0, '!', 16, BAD, { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 3).setVisible(false);
  const hud = E.t(FX + 4, FY + FH - 13, '', 10, INK).setStroke('#120a18', 3);
  const rain = Array.from({ length: 26 }, () => E.add(S.add.rectangle(FX + rand(0, FW), FY + rand(0, FH), 1, 6, 0x9fd0e0, 0.4).setAngle(12)));

  let purses = 5, bought = 0, carrying = true, seen = 0, left = 80, safe = 1;
  const show = () => { bag.setVisible(carrying); hud.setText(`Commanders bought ${bought}/3   Purses ${purses}   Dawn in ${Math.ceil(left)}`); };
  E.say('Carry a purse to each gold ring. Keep out of the lantern light. Tents hide you.');

  const caughtSight = g => {
    const dx = hero.x - g.x, dy = hero.y - g.y, d = Math.hypot(dx, dy);
    if (d > 56) return false;
    let off = Math.abs(Math.atan2(dy, dx) - g.a);
    if (off > Math.PI) off = 2 * Math.PI - off;
    if (off > 0.55 && d > 11) return false;
    for (let s = 6; s < d; s += 6) if (solid(g.x + dx * s / d, g.y + dy * s / d)) return false;
    return true;
  };

  E.peek = () => ({ bought, purses, hero: { x: hero.x, y: hero.y }, goals: goals.filter(t => !t.done).map(t => ({ x: t.x, y: t.y })) });
  E.tick = dt => {
    left -= dt; safe -= dt;
    for (const r of rain) { r.y += 230 * dt; r.x -= 48 * dt; if (r.y > FY + FH - 4) { r.y = FY + 4; r.x = FX + rand(0, FW); } }
    const [dx, dy] = E.steer(hero.x, hero.y);
    const v = (carrying ? 56 : 68) * dt;
    const nx = clamp(hero.x + dx * v, FX + 6, FX + FW - 6), ny = clamp(hero.y + dy * v, FY + 8, FY + FH - 8);
    if (!solid(nx, hero.y)) hero.x = nx;
    if (!solid(hero.x, ny)) hero.y = ny;

    cones.clear();
    let watched = false;
    for (const g of guards) {
      const to = g.pts[g.i], gx = to.x - g.x, gy = to.y - g.y, d = Math.hypot(gx, gy);
      if (d < 2) g.i = (g.i + 1) % g.pts.length;
      else {
        const sp = (g.v + bought * 5) * dt;
        g.x += gx / d * sp; g.y += gy / d * sp;
        // the lantern swings toward where he walks, with a slow sweep
        g.a = Math.atan2(gy, gx) + Math.sin(left * 2 + g.pts[0].x) * 0.45;
      }
      g.img.setPosition(g.x, g.y);
      const sees = safe <= 0 && caughtSight(g);
      watched = watched || sees;
      cones.fillStyle(sees ? 0xff5a3a : 0xffd27a, sees ? 0.45 : 0.22);
      cones.slice(g.x, g.y, 56, g.a - 0.55, g.a + 0.55, false);
      cones.fillPath();
    }
    seen = watched ? seen + dt : Math.max(0, seen - dt);
    mark.setVisible(seen > 0).setPosition(hero.x, hero.y - 17);
    if (seen > 0.35) {
      seen = 0; safe = 1.6; sfx.play('bad'); S.cameras.main.shake(140, 0.006);
      if (carrying) purses--;
      E.pop(hero.x, hero.y - 14, carrying ? 'Seen! Purse lost' : 'Seen! Get back', BAD);
      hero.setPosition(home.x, home.y);
      carrying = false;
      if (purses < 3 - bought) return E.lose("The bankers' money is gone and the nawab's commanders are still loyal to him.");
      E.say('A patrol spotted you. Watch how the lanterns turn before you cross.', BAD);
    }
    if (!carrying && purses > 0 && Math.hypot(hero.x - home.x, hero.y - home.y) < 14) { carrying = true; sfx.play('pickup'); E.pop(home.x, home.y - 14, 'New purse'); }
    if (carrying) for (const t of goals) {
      if (t.done || Math.hypot(hero.x - t.x, hero.y - t.y) > 11) continue;
      t.done = true; carrying = false; purses--; bought++;
      t.ring.setStrokeStyle(2, 0x8ade6a); t.tag.setText('Bought').setColor(GOOD);
      sfx.play('phase'); burst(S, t.x, t.y, 0xffd75e, 14, 24);
      E.say(t.line, GOOD);
      if (bought === 3) return E.win('June 23, 1757: the bought commanders switch sides or stand still, and the better British artillery does the rest.');
      guards.push(extra[bought - 1]); soldier(extra[bought - 1]);   // the nawab grows uneasy
      break;
    }
    show();
    if (left <= 0) E.lose('Dawn came before the commanders were bought, and the huge army is still united.');
  };
  show();
}

// ---------------------------------------------------------------- 2. hold the border

function border(E) {
  const { S } = E;
  const COLS = 19, ROWS = 7, HOLD = 60, HOME = { x: 10, y: 3 };
  const at = (x, y) => (LAND[y] && LAND[y][x]) || 'M';
  const open = (x, y) => at(x, y) !== 'M';
  const px = x => FX + x * CELL + CELL / 2, py = y => FY + 3 + y * CELL + CELL / 2;
  // shortest path distance from every cell to a target
  const field = (tx, ty) => {
    const d = Array.from({ length: ROWS }, () => Array(COLS).fill(999)), q = [[tx, ty]];
    d[ty][tx] = 0;
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + ax, ny = y + ay;
        if (open(nx, ny) && d[ny][nx] === 999) { d[ny][nx] = d[y][x] + 1; q.push([nx, ny]); }
      }
    }
    return d;
  };
  const step = (d, x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b])
    .filter(([a, b]) => open(a, b)).sort((p, q) => d[p[1]][p[0]] - d[q[1]][q[0]])[0];
  const toHome = field(HOME.x, HOME.y);

  // 0 Zulu, 1 British (from the coast, east and south), 2 Boers (from inland, west)
  const own = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => (!open(x, y) ? -1 : x === 0 ? 2 : x === COLS - 1 ? 1 : 0)));
  const paint = E.add(S.add.graphics());
  const COL = [0, 0xb8242c, 0x5a3a8a];
  const redraw = () => {
    paint.clear();
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (own[y][x] > 0) {
      paint.fillStyle(COL[own[y][x]], 0.6); paint.fillRect(FX + x * CELL + 1, FY + 4 + y * CELL, CELL - 2, CELL - 2);
    }
  };
  redraw();
  E.add(S.add.circle(px(HOME.x), py(HOME.y), 8, 0x5a3a22).setStrokeStyle(2, 0xffd75e));
  E.t(px(HOME.x), py(HOME.y) - 15, 'Ulundi', 10, GOLD, { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 3);
  E.t(FX + 3, FY + FH - 13, 'Boers', 10, INK).setStroke('#120a18', 3);
  E.t(FX + FW - 3, FY + FH - 13, 'British', 10, INK, { ox: 1 }).setStroke('#120a18', 3);
  const aim = E.add(S.add.rectangle(px(HOME.x), py(HOME.y), CELL, CELL).setStrokeStyle(2, 0xffffff));
  const impi = E.add(S.add.container(px(HOME.x), py(HOME.y), [
    S.add.rectangle(6, -2, 2, 18, 0xc9ccd6), S.add.ellipse(0, 0, 11, 17, 0xf1ece0).setStrokeStyle(1, 0x3a2418),
    S.add.circle(0, -3, 2, 0x3a2418), S.add.circle(0, 4, 2, 0x3a2418),
  ]));
  const hud = E.t(FX + 3, FY + 4, '', 10, INK).setStroke('#120a18', 3);

  let me = { x: HOME.x, y: HOME.y }, goal = { ...me }, path = field(me.x, me.y);
  let strength = 6, time = 0, moveT = 0, holdT = 0, restT = 0, spawnT = 2, creepT = 3, halt = 0, split = 0;
  const cols = [];

  const march = (x, y) => {
    x = clamp(x, 0, COLS - 1); y = clamp(y, 0, ROWS - 1);
    if (!open(x, y)) return;
    goal = { x, y }; path = field(x, y); aim.setPosition(px(x), py(y));
  };
  E.add(S.add.rectangle(FX, FY + 3, COLS * CELL, ROWS * CELL, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true }))
    .on('pointerdown', p => march(Math.floor((p.worldX - FX) / CELL), Math.floor((p.worldY - FY - 3) / CELL)));
  E.key = code => {
    const m = MOVE[code];
    if (!m) return;
    let x = goal.x + m[0], y = goal.y + m[1];
    if (!open(x, y)) { x += m[0]; y += m[1]; }   // hop over a mountain
    march(x, y);
  };

  const spawn = (side, x, y, hp, small) => {
    const img = E.add(S.add.container(px(x), py(y), side === 1
      ? [S.add.rectangle(0, 2, 13, 10, 0xb8242c).setStrokeStyle(1, 0xffffff), S.add.rectangle(0, -6, 9, 5, 0xf1ece0), S.add.rectangle(7, -3, 1, 15, 0xc9ccd6)]
      : [S.add.ellipse(0, -2, 15, 10, 0xe8dcc0).setStrokeStyle(1, 0x3a2418), S.add.rectangle(0, 3, 15, 5, 0x7a5232), S.add.circle(-4, 7, 3, 0x2a1c18), S.add.circle(4, 7, 3, 0x2a1c18)]));
    if (small) img.setScale(0.8);
    cols.push({ side, x, y, hp, small, img, t: 0 });
  };
  const newColumn = () => {
    const side = Math.random() < 0.65 ? 1 : 2;
    const x = side === 1 ? COLS - 1 : 0;
    let y = Math.floor(rand(0, ROWS));
    while (!open(x, y)) y = Math.floor(rand(0, ROWS));
    spawn(side, x, y, time > 40 ? 1.1 : 0.7);
  };
  E.say('Click where your impi should march. Stop a column by meeting it. Rest at Ulundi.');
  E.peek = () => ({ time, strength, me, columns: cols.map(c => ({ x: c.x, y: c.y })) });
  E.act = c => { if (c) march(c.x, c.y); };

  E.tick = dt => {
    time += dt; moveT += dt; spawnT -= dt; creepT -= dt; halt -= dt;
    if (moveT > 0.16 && (me.x !== goal.x || me.y !== goal.y)) {
      moveT = 0;
      const [x, y] = step(path, me.x, me.y);
      me = { x, y };
    }
    impi.x += (px(me.x) - impi.x) * Math.min(1, dt * 16);
    impi.y += (py(me.y) - impi.y) * Math.min(1, dt * 16);

    if (!split && time > 20) {
      split = 1;
      spawn(1, COLS - 1, 0, 0.4, true); spawn(1, COLS - 2, 6, 0.4, true);
      E.say('The British commander has split his army! Crush one small column now.', GOLD);
    }
    if (spawnT <= 0 && halt <= 0) { newColumn(); spawnT = Math.max(3.8, 7.2 - time / 15); }
    // the frontier creeps forward by itself
    if (creepT <= 0 && halt <= 0) {
      creepT = Math.max(0.8, 1.7 - time / 60);
      const edge = [];
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (own[y][x] === 0 && !(x === HOME.x && y === HOME.y)) {
        const s = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (own[y + b] || [])[x + a]).find(v => v > 0);
        if (s) edge.push([x, y, s]);
      }
      if (edge.length) { const [x, y, s] = edge[Math.floor(rand(0, edge.length))]; own[y][x] = s; redraw(); }
    }

    for (let i = cols.length - 1; i >= 0; i--) {
      const c = cols[i];
      c.img.x += (px(c.x) - c.img.x) * Math.min(1, dt * 5);
      c.img.y += (py(c.y) - c.img.y) * Math.min(1, dt * 5);
      if (c.x === me.x && c.y === me.y) {          // battle
        c.hp -= dt;
        c.img.setAlpha(Math.floor(time * 14) % 2 ? 0.4 : 1);
        if (c.hp <= 0) {
          strength--; sfx.play('pickup'); burst(S, c.img.x, c.img.y, COL[c.side], 12, 22);
          c.img.destroy(); cols.splice(i, 1);
          if (c.small && split === 1) {
            split = 2; halt = 7; strength = Math.min(6, strength + 3);
            E.say('Isandlwana! The camp is overrun and the invasion halts for a while.', GOOD);
          } else E.pop(px(me.x), py(me.y) - 12, 'Column driven off', GOOD);
          if (strength <= 0) return E.lose('Your impi is worn out. Rest at Ulundi between battles.');
        }
        continue;
      }
      c.img.setAlpha(1);
      if (halt > 0) continue;
      c.t += dt;
      if (c.t > Math.max(0.75, 1.3 - time / 150)) {
        c.t = 0;
        const [x, y] = step(toHome, c.x, c.y);
        c.x = x; c.y = y; own[y][x] = c.side; redraw();
        if (x === HOME.x && y === HOME.y) return E.lose('A column reached Ulundi. Meet columns far out, before they get close.');
      }
    }

    // taking land back, and resting at home
    holdT = own[me.y][me.x] > 0 ? holdT + dt : 0;
    if (holdT > 0.25) { own[me.y][me.x] = 0; holdT = 0; redraw(); sfx.play('pickup'); }
    restT = me.x === HOME.x && me.y === HOME.y ? restT + dt : 0;
    if (restT > 1.2 && strength < 6) { restT = 0; strength++; E.pop(px(me.x), py(me.y) - 14, '+1 strength', GOOD); }

    let all = 0, mine = 0;
    for (const row of own) for (const v of row) if (v >= 0) { all++; if (v === 0) mine++; }
    const pct = Math.round(100 * mine / all);
    hud.setText(`Impi ${'|'.repeat(Math.max(0, strength))}   Land held ${pct}%   Hold ${Math.ceil(HOLD - time)}`);
    if (pct < 45) return E.lose('Too much of the land is gone. Win back ground along both frontiers.');
    if (time >= HOLD) E.win('You held the line this season. In 1879 a far larger British force then advanced on Ulundi, and the kingdom fell.');
  };
}

// ---------------------------------------------------------------- 3. the steamer

function steamer(E) {
  const { S } = E;
  const TRIPS = [
    { s: 1, who: 'Families going out to stay for good' },
    { s: 0, who: 'A few officials going to rule a huge local people' },
    { s: 1, who: 'Farmers and herders after land of their own' },
    { s: 0, who: 'Officers who will command locally recruited soldiers' },
    { s: 1, who: 'Settlers who expect to become the majority' },
    { s: 0, who: 'A governor who will rely on local clerks' },
    { s: 1, who: 'Migrants who mean to build permanent homes' },
    { s: 0, who: 'Agents who will set villagers production quotas' },
  ];
  const ports = PORTS.map(p => ({ ...p, x: FX + p.x, y: FY + p.y }));
  for (const p of ports) p.tag = E.t(p.x, p.y - 4, p.n, 10, INK, { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 3);
  const coalAt = { x: FX + COAL_AT[0], y: FY + COAL_AT[1] };
  E.t(coalAt.x, coalAt.y + 14, 'Coal', 10, GOLD, { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 3);
  const wake = Array.from({ length: 8 }, () => E.add(S.add.circle(0, 0, 2, 0xdff4f0, 0.5).setVisible(false)));
  const smoke = Array.from({ length: 6 }, () => E.add(S.add.circle(0, 0, 3, 0x2c3038, 0.7).setVisible(false)));
  const ship = E.add(S.add.container(FX + 110, FY + 40, [
    S.add.ellipse(0, 2, 24, 10, 0x46515c).setStrokeStyle(1, 0x120a18), S.add.rectangle(-1, 0, 12, 5, 0xe8dcc0),
    S.add.rectangle(-3, -5, 4, 7, 0x1a1a22), S.add.rectangle(-3, -8, 4, 2, 0xb8242c), S.add.rectangle(4, -3, 3, 5, 0x1a1a22),
  ]));
  const squalls = [{ x: FX + 150, y: FY + 40, vx: 17, vy: 11 }, { x: FX + 300, y: FY + 90, vx: -14, vy: -16 }, { x: FX + 80, y: FY + 100, vx: 20, vy: -10 }];
  const cloud = q => { q.img = E.add(S.add.container(q.x, q.y, [S.add.ellipse(0, 0, 36, 20, 0x2a2e40, 0.75), S.add.ellipse(-8, -5, 20, 14, 0x4a5068, 0.75), S.add.ellipse(9, -3, 18, 12, 0x3a4056, 0.75)])); return q; };
  const live = [cloud(squalls[0])];
  const hud = E.t(FX + 4, FY + FH - 13, '', 10, INK).setStroke('#120a18', 3);
  const windT = E.t(FX + FW - 4, FY + FH - 13, '', 10, DIM, { ox: 1 }).setStroke('#120a18', 3);
  const card = E.t(FX + 129, FY + 2, '', 10, GOLD, { ox: 0.5, wrap: 154, align: 'center' }).setStroke('#120a18', 3);

  let vx = 0, vy = 0, trip = 0, hull = 3, coal = 100, left = 90, time = 0, safe = 0, windA = 0, windV = 6, gust = 0, last = null, n = 0;
  const ask = () => card.setText('Aboard: ' + TRIPS[trip].who);
  ask();
  E.say('Steer to a port of the right kind of colony. Arrows, WASD or hold the mouse.');
  E.peek = () => ({ trip, hull, coal, ship: { x: ship.x, y: ship.y }, want: ports.filter(p => p.s === TRIPS[trip].s).map(p => ({ x: p.x, y: p.y })), coalAt });

  const hit = (why, x, y) => {
    hull--; safe = 1.6; sfx.play('bad'); S.cameras.main.shake(150, 0.006);
    const d = Math.hypot(ship.x - x, ship.y - y) || 1;
    vx = (ship.x - x) / d * 55; vy = (ship.y - y) / d * 55;
    E.say(why, BAD);
    if (hull <= 0) E.lose('The steamer is too battered to sail on. Go round the reefs and squalls.');
  };

  E.tick = dt => {
    time += dt; left -= dt; safe -= dt; gust -= dt;
    if (gust <= 0) {                                  // the monsoon shifts
      gust = 7; windA = rand(0, 6.28); windV = 8 + trip * 4;
      windT.setText('Monsoon ' + ['east', 'south east', 'south', 'south west', 'west', 'north west', 'north', 'north east'][Math.round(windA / 0.785) % 8]);
    }
    const [dx, dy] = E.steer(ship.x, ship.y);
    const burning = coal > 0 && (dx || dy);
    if (burning) { vx += dx * 80 * dt; vy += dy * 80 * dt; coal = Math.max(0, coal - 5.5 * dt); }
    vx += Math.cos(windA) * windV * dt; vy += Math.sin(windA) * windV * dt;
    const drag = Math.exp(-1.4 * dt); vx *= drag; vy *= drag;
    ship.x = clamp(ship.x + vx * dt, FX + 12, FX + FW - 12);
    ship.y = clamp(ship.y + vy * dt, FY + 10, FY + FH - 10);
    if (Math.abs(vx) > 6) ship.scaleX = vx < 0 ? -1 : 1;
    ship.setAlpha(safe > 0 && Math.floor(time * 12) % 2 ? 0.35 : 1);
    if (Math.floor(time * 9) !== n) {
      n = Math.floor(time * 9);
      wake[n % 8].setPosition(ship.x - vx * 0.15, ship.y + 6).setVisible(true);
      if (burning) smoke[n % 6].setPosition(ship.x - 3 * ship.scaleX, ship.y - 11).setVisible(true).setScale(0.6);
    }
    for (const s of smoke) { s.y -= 9 * dt; s.x += Math.cos(windA) * windV * dt; s.scale += dt; if (s.scale > 2) s.setVisible(false); }

    for (const q of live) {
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x < FX + 20 || q.x > FX + FW - 20) q.vx *= -1;
      if (q.y < FY + 14 || q.y > FY + FH - 14) q.vy *= -1;
      q.img.setPosition(q.x, q.y);
      if (safe <= 0 && Math.hypot((ship.x - q.x) / 1.5, ship.y - q.y) < 12) hit('A monsoon squall batters the hull!', q.x, q.y);
      if (E.over) return;
    }
    for (const [x, y, r] of REEFS) if (safe <= 0 && Math.hypot(ship.x - FX - x, (ship.y - FY - y) * 1.5) < r + 7) hit('The hull scrapes a reef!', FX + x, FY + y);
    if (E.over) return;

    if (Math.hypot(ship.x - coalAt.x, ship.y - coalAt.y) < 20 && coal < 99) {
      if (coal < 70) { sfx.play('pickup'); E.pop(coalAt.x, coalAt.y - 16, 'Coaled up', GOOD); }
      coal = 100;
    }
    const port = ports.find(p => Math.hypot((ship.x - p.x) / 1.5, ship.y - p.y) < 14);
    if (!port) last = null;
    else if (port !== last) {
      last = port;
      const kind = port.s ? 'a settlement colony' : 'a tropical dependency';
      if (port.s === TRIPS[trip].s) {
        sfx.play('phase'); burst(S, port.x, port.y, 0xffd75e, 14, 24);
        E.say(port.n + (port.s ? ' is a settlement colony: many Europeans came to stay.' : ' is a tropical dependency: a few Europeans ruled many.'), GOOD);
        trip++;
        if (trip === TRIPS.length) return E.win('Eight voyages made. Steam and iron bound both kinds of colony to Europe.');
        if (trip === 3 || trip === 5) live.push(cloud(squalls[live.length]));
        ask();
      } else {
        hull--; sfx.play('bad'); E.pop(port.x, port.y - 12, 'Wrong colony', BAD);
        E.say(port.n + ' is ' + kind + '. These passengers belong in the other kind.', BAD);
        if (hull <= 0) return E.lose('Too many wrong ports. Ask who was going out to stay, and who was going out to rule.');
      }
    }
    hud.setText(`Voyage ${trip + 1}/8   Hull ${'|'.repeat(hull)}   Coal ${Math.ceil(coal)}   Time ${Math.ceil(left)}`);
    if (coal <= 0 && Math.hypot(vx, vy) < 12) return E.lose('The coal ran out and the ship is adrift. Call at the coaling station sooner.');
    if (left <= 0) E.lose('The sailing season is over. Take straighter courses between ports.');
  };
}

export const GAMES = {
  plan: {
    goal: "Buy 3 of the nawab's commanders before dawn. Stay out of the lantern light.",
    learn: [
      'Hindu bankers, angry at the nawab, paid for Clive\'s campaign',
      'Clive bought off the chief general and key allies before the battle',
      'Defections and better artillery beat a far larger army in 1757',
    ],
    run: camp,
  },
  veld: {
    goal: 'Hold Zululand for 60 seconds. Keep every column away from Ulundi.',
    learn: [
      'Zulu impis overran a British camp at Isandlwana in 1879',
      'The British had divided their forces before that battle',
      'The victory was short-lived: a larger army soon took the kingdom',
    ],
    run: border,
  },
  kinds: {
    goal: 'Make 8 voyages. Land each passenger group in the right kind of colony.',
    learn: [
      'Tropical dependencies: a few Europeans ruled large local populations',
      'Settlement colonies: many Europeans came to stay',
      'Steam, iron hulls and the Suez Canal tightened Europe\'s hold',
    ],
    run: steamer,
  },
};
