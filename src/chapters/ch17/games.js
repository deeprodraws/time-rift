// Chapter 17's own minigames. The action itself is the history:
//   crowd     Paris 1789: lead a growing crowd through the streets to the Bastille
//   factory   a British mill: run four looms before they jam or the hands strike
//   alliance  Bismarck's Germany: keep three friends and leave France alone
//
// Use:  playGame(scene, root, kind, won => ...)   root is WorldScene.panel.
// Everything draws inside x 44-436, y 48-242 and cleans up with root.

import { txt, button, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { clamp, rand } from '../../core/util.js';
import { bake } from '../ch4/gamepanel.js';

const L = 48, R = 432, MID = 240, TOP = 78, BOT = 212;
const INK = '#f3ecdc', GOLD = '#ffd75e', GOOD = '#8ade6a', BAD = '#ff8a7a', DIM = '#c9b8ff';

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
  E.pop = (x, y, s, col = GOLD) => floatText(S, x, y, s, col, { into: E.layer });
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
      let y = 92 + w.height;
      E.t(MID, y, 'What you just learned', 12, DIM, { ox: 0.5 });
      y += 16;
      g.learn.forEach(s => { const t = E.t(L + 14, y, '- ' + s, 12, INK, { wrap: R - L - 28 }); y += t.height + 3; });
      const go = () => { E.endKey = null; onEnd(won); };
      const again = () => { E.endKey = null; start(); };
      if (won) {
        E.add(button(S, MID - 40, 222, 80, 16, 'Continue', go));
        E.endKey = code => { if (code === 'Space' || code === 'Enter') go(); };
      } else {
        E.add(button(S, MID - 92, 222, 84, 16, 'Try again', again));
        E.add(button(S, MID + 8, 222, 84, 16, 'Leave', go));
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
    E.add(S.add.image(L - 4, TOP - 14, backdrop(S, kind)).setOrigin(0));
    E.t(MID, 50, g.goal, 12, DIM, { ox: 0.5 });
    E.feed = E.t(MID, 214, '', 12, INK, { ox: 0.5, wrap: 388, align: 'center' });
    E.add(button(S, R - 36, 28, 40, 12, 'Quit', () => { if (!E.over) end(false, '', true); }, { size: 10 }));
    g.run(E);
  };
  start();
  return E;
}

// ---------------------------------------------------------------- painted backdrops

const noise = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };

function backdrop(S, kind) {
  return bake(S, 'c17_gbg_' + kind, 392, 150, ({ R: P, E, grad, w, h }) => {
    if (kind === 'crowd') {
      grad(0, 0, w, h, ['#3b3448', '#4a3a42', '#3b3448']);
      for (let y = 0; y < h; y += 5) for (let x = (y / 5 % 2) * 4; x < w; x += 8) {
        P(noise(x * 7 + y) > 0.5 ? '#514a5e' : '#463f52', x, y, 6, 3); P('#665c6e', x, y, 6, 1);
      }
      for (let i = 0; i < 12; i++) E('#ffb454', noise(i) * w, noise(i + 40) * h, 12, 4, 0.12);
    } else if (kind === 'factory') {
      grad(0, 0, w, 96, ['#231c24', '#3a2628', '#4a2c28']);
      for (let y = 0; y < 96; y += 6) for (let x = (y / 6 % 2) * 7; x < w; x += 14) {
        P(noise(x + y * 3) > 0.6 ? '#8e3b2c' : '#773226', x, y, 13, 5); P('#a8503a', x, y, 13, 1);
      }
      for (let x = 24; x < w; x += 92) {   // tall windows onto a smoky dusk
        P('#120a18', x - 2, 6, 34, 48); grad(x, 8, 30, 44, ['#6a4a5a', '#c87848', '#ffb454']);
        P('#231c24', x + 14, 8, 2, 44); P('#231c24', x, 28, 30, 2); P('#120a18', x + 4, 34, 6, 18); P('#120a18', x + 20, 26, 4, 26);
      }
      P('#3a2a24', 0, 96, w, h - 96);
      for (let x = 0; x < w; x += 24) { P('#2a1c18', x, 96, 1, h - 96); P('#4c382c', x + 1, 96, 1, h - 96); }
      P('#120a18', 0, 96, w, 4, 0.6);
      P('#4f6b63', 0, 2, w, 5); P('#7a9a8e', 0, 2, w, 1);
      for (let x = 10; x < w; x += 40) P('#231c24', x, 1, 4, 7);
    } else {
      grad(0, 0, w, h, ['#c8b48e', '#b9a27a', '#a88f68']);
      for (let i = 0; i < 500; i++) P(i % 2 ? '#d8c6a0' : '#98805c', noise(i) * w, noise(i + 900) * h, 2, 1, 0.6);
      paintMap(P, w, h);
      P('#3a2a20', 0, 0, w, 2); P('#3a2a20', 0, h - 2, w, 2);
    }
    P('#120a18', 0, 0, w, 3, 0.5); P('#120a18', 0, 0, 3, h, 0.4);
  });
}

// The map behind Bismarck's alliances: countries with coastlines, borders and
// hills on a paper sea. The shapes are loose, only to say who is where.
const LANDS = [
  ['#6f86ad', [[28, 34], [70, 22], [112, 36], [136, 56], [118, 78], [124, 104], [86, 112], [48, 104], [52, 82], [20, 66], [12, 50]]],   // France
  ['#6a6874', [[124, 30], [150, 14], [196, 8], [232, 22], [238, 52], [224, 78], [190, 82], [154, 84], [132, 62], [138, 46]]],             // Germany
  ['#7f9c6c', [[232, 2], [396, 0], [396, 88], [352, 76], [312, 84], [272, 70], [238, 54], [238, 20]]],                                    // Russia
  ['#b77c5c', [[190, 82], [228, 76], [272, 70], [320, 86], [326, 108], [300, 128], [262, 122], [232, 132], [212, 106], [192, 98]]],       // Austria-Hungary
  ['#a5719c', [[140, 90], [188, 94], [196, 106], [188, 112], [206, 128], [228, 143], [214, 149], [196, 139], [186, 147], [180, 132], [164, 116], [152, 106], [138, 106]]],   // Italy
];

function paintMap(P, w, h) {
  const inside = (x, y, pts) => {
    let on = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) on = !on;
    }
    return on;
  };
  const at = new Int8Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // a small wobble turns straight edges into coast and border lines
    const wx = x + 2.2 * Math.sin(y * 0.31) + 1.3 * Math.sin(y * 0.83 + x * 0.11), wy = y + 2 * Math.sin(x * 0.27) + 1.2 * Math.sin(x * 0.71);
    for (let n = 0; n < LANDS.length; n++) if (inside(wx, wy, LANDS[n][1])) at[y * w + x] = n;
  }
  const of = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : at[y * w + x]);
  // the sea: paper blue with little waves
  for (let i = 0; i < 90; i++) { const x = noise(i) * w, y = noise(i + 300) * h; P('#8598a0', x, y, 6, 1); P('#c7d2cf', x + 2, y - 1, 3, 1); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = of(x, y);
    if (n < 0) {
      if (of(x - 3, y - 4) >= 0) P('#2a2430', x, y, 1, 1, 0.35);          // shadow of the land
      else if (of(x - 1, y) >= 0 || of(x + 1, y) >= 0 || of(x, y - 1) >= 0 || of(x, y + 1) >= 0) P('#d5ded8', x, y);
      continue;
    }
    P(LANDS[n][0], x, y);
    const speck = noise(x * 13 + y * 71);
    if (speck > 0.86) P('#ffffff', x, y, 1, 1, 0.12); else if (speck < 0.14) P('#120a18', x, y, 1, 1, 0.12);
    if (of(x - 1, y) !== n || of(x + 1, y) !== n || of(x, y - 1) !== n || of(x, y + 1) !== n) P('#3a2a20', x, y);
    else if (of(x - 3, y - 3) !== n) P('#ffffff', x, y, 1, 1, 0.22);       // lit edge
    else if (of(x + 3, y + 3) !== n) P('#120a18', x, y, 1, 1, 0.22);       // shaded edge
  }
  // hills
  for (const [x, y] of [[208, 96], [218, 93], [198, 99], [228, 99], [58, 94], [68, 98], [296, 104], [306, 100], [362, 48], [374, 54], [164, 108], [178, 122]]) {
    for (let j = 0; j < 6; j++) { P('#d8cdb0', x - j, y + j, j + 1, 1, 0.55); P('#3a2a20', x + 1, y + j, j + 1, 1, 0.45); }
    P('#f4f1e8', x, y, 2, 2);
  }
}

// A house of the Paris streets, filling w x h with its roof above the wall.
function house(S, w, h) {
  return bake(S, `c17_crowdhouse_${w}x${h}`, w + 8, h + 12, ({ R: P }) => {
    const x = 0, y = 6, wall = Math.min(16, Math.round(h * 0.45)), roof = h - wall;
    P('#120a18', x + 5, y + 5, w + 2, h, 0.45);                              // cast shadow
    // chimneys
    for (const cx of [x + 4, x + w - 11]) { P('#8e3b2c', cx, y - 5, 6, 9); P('#b55a42', cx, y - 5, 2, 9); P('#231c24', cx - 1, y - 6, 8, 2); }
    // slate roof: lit slope above the ridge, darker below
    for (let j = 0; j < roof; j++) {
      const ridge = Math.round(roof * 0.4), col = j < ridge ? '#616c90' : '#414a66';
      P(col, x, y + j, w, 1);
      if (j % 4 === 3) P('#2a2f45', x, y + j, w, 1);
      else for (let i = (Math.floor(j / 4) % 2) * 3 + 1; i < w - 1; i += 6) P('#2a2f45', x + i, y + j);
      if (j === ridge) { P('#aab4d4', x, y + j - 1, w, 1); P('#231c24', x, y + j, w, 1); }
    }
    P('#8590b4', x, y, 1, roof); P('#231c24', x + w - 2, y, 2, roof);
    // a dormer window on wider roofs
    if (w >= 40 && roof >= 16) {
      const dx = x + Math.round(w / 2) - 5, dy = y + roof - 13;
      P('#e6dcc4', dx, dy, 10, 11); P('#2a2f45', dx - 2, dy - 2, 14, 3); P('#8590b4', dx - 2, dy - 2, 14, 1); P('#ffcf7a', dx + 3, dy + 3, 4, 6);
    }
    // the wall under the eaves
    P('#a8503a', x, y + roof, w, wall);
    for (let j = 3; j < wall; j += 4) { P('#773226', x, y + roof + j, w, 1); for (let i = (j % 8 ? 3 : 7); i < w; i += 8) P('#773226', x + i, y + roof + j - 3, 1, 3); }
    P('#120a18', x, y + roof, w, 3, 0.45); P('#120a18', x + w - 4, y + roof, 4, wall, 0.3);
    for (let wx = x + 5; wx < x + w - 8; wx += 12) { P('#e6dcc4', wx, y + h - 11, 7, 8); P('#ffb454', wx + 1, y + h - 10, 5, 6); P('#8a5a2a', wx + 3, y + h - 10, 1, 6); }
    P('#231c24', x, y + h - 1, w, 1); P('#231c24', x, y, 1, h); P('#231c24', x + w - 1, y, 1, h);
  });
}

// The Bastille: round towers and a high wall.
function prison(S) {
  return bake(S, 'c17_crowdfort', 52, 44, ({ R: P }) => {
    P('#120a18', 8, 38, 44, 6, 0.4);
    const tower = (x, y, w, h) => {
      for (let i = 0; i < w; i++) P(i < 2 ? '#e2d4b4' : i < w * 0.55 ? '#c5b494' : i < w - 2 ? '#a08f74' : '#74664f', x + i, y, 1, h);
      for (let i = 0; i < w; i += 4) { P('#c5b494', x + i, y - 3, 3, 3); P('#e2d4b4', x + i, y - 3, 3, 1); }
      for (let j = y + 6; j < y + h; j += 6) P('#120a18', x, j, w, 1, 0.18);
      P('#231c24', x + (w >> 1) - 1, y + 7, 2, 5);
    };
    P('#a89776', 6, 18, 40, 22);
    for (let j = 22; j < 40; j += 5) { P('#7c6d55', 6, j, 40, 1); for (let i = 9 + (j % 10); i < 44; i += 8) P('#7c6d55', i, j - 4, 1, 4); }
    for (let i = 7; i < 45; i += 5) P('#c5b494', i, 15, 3, 3);
    tower(1, 11, 11, 29); tower(40, 11, 11, 29); tower(19, 8, 14, 32);
    P('#231c24', 22, 28, 8, 12); P('#231c24', 23, 26, 6, 2);
    for (let i = 23; i < 30; i += 2) P('#6a6474', i, 28, 1, 12);
  });
}

// ---------------------------------------------------------------- 1. the crowd

const CAUSES = [
  ['Pamphlets', 'Enlightenment pamphlets urge limits on church, nobles and king.'],
  ['Bad harvests', 'Bad harvests in 1787 and 1788 brought a sharp slump.'],
  ['Middle class', 'Middle-class people wanted a greater political role.'],
  ['Peasants', 'Peasants wanted fuller freedom from landlords.'],
  ['Artisans', 'Artisans who liked older economic values joined the protest.'],
  ['Weak rule', 'The government was increasingly ineffective and would not reform.'],
  ['More people', 'Population pressure left many with no property to inherit.'],
  ['Tax crisis', 'Louis XVI called the old parliament about tax reform.'],
];

const crowd = {
  goal: 'Gather 24 marchers, then storm the Bastille',
  learn: [
    'Many groups with different grievances made the French Revolution',
    'Ideas, social change, weak government and a slump came together',
    'The Bastille was stormed on July 14, 1789',
  ],
  run(E) {
    const S = E.S;
    // house blocks make the streets
    const blocks = [[104, 96, 44, 30], [196, 80, 30, 46], [272, 112, 56, 26], [104, 162, 60, 24], [208, 162, 36, 44], [356, 148, 40, 30]];
    for (const [x, y, w, h] of blocks) E.add(S.add.image(x, y - 6, house(S, w, h)).setOrigin(0));
    const hits = (x, y) => x < L + 4 || x > R - 4 || y < TOP + 2 || y > BOT - 4 || blocks.some(([bx, by, w, h]) => x > bx - 4 && x < bx + w + 4 && y > by - 4 && y < by + h + 4);
    // the goal
    const gx = 404, gy = 92;
    E.add(S.add.image(gx, gy - 2, prison(S)));
    E.t(gx, gy + 24, 'Bastille', 11, GOLD, { ox: 0.5 }).setStroke('#120a18', 3);

    let x = 66, y = 196, size = 12, time = 120, cause = 0, spawn = 0, grace = 0, target = null;
    const trail = [], followers = [], colors = [0xc84a3a, 0x4a6aa8, 0xd8c8a0, 0x6a8a5a];
    const leader = E.add(S.add.container(x, y));
    leader.add([S.add.ellipse(0, 5, 12, 5, 0x120a18, 0.45), S.add.rectangle(0, 0, 6, 8, 0x2f4a7a).setStrokeStyle(1, 0x120a18),
      S.add.circle(0, -6, 3, 0xe8c8a0).setStrokeStyle(1, 0x120a18), S.add.rectangle(6, -9, 1, 14, 0x3a2a20), S.add.rectangle(10, -13, 7, 5, 0xc84a3a)]);
    const bar = E.t(L + 2, 62, '', 12, GOLD);
    const grow = () => {
      while (followers.length < size - 1) {
        const c = colors[followers.length % 4];
        followers.push(E.add(S.add.circle(x, y, 3, c).setStrokeStyle(1, 0x120a18)));
      }
      while (followers.length > Math.max(0, size - 1)) followers.pop().destroy();
    };
    // cause tokens to gather
    let token = null;
    const nextToken = () => {
      if (token) token.destroy();
      let tx, ty;
      do { tx = rand(L + 30, R - 40); ty = rand(TOP + 14, BOT - 14); } while (hits(tx, ty) || hits(tx - 14, ty) || hits(tx + 14, ty) || Math.hypot(tx - x, ty - y) < 60 || Math.hypot(tx - gx, ty - gy) < 50);
      token = E.add(S.add.container(tx, ty));
      token.add(S.add.circle(0, 0, 8, 0xffb454, 0.35));
      token.add(S.add.star(0, 0, 5, 3, 7, 0xffd75e).setStrokeStyle(1, 0x5a3a10));
      token.add(txt(S, 0, -14, CAUSES[cause % CAUSES.length][0], { ox: 0.5, oy: 0.5, size: 11, color: INK }).setStroke('#120a18', 3));
      S.tweens.add({ targets: token, scale: 1.12, yoyo: true, repeat: -1, duration: 400 });
    };
    // royal guards pace the streets, and there are more of them as time goes on
    const guards = [];
    const addGuard = (px, py, vx, vy) => {
      const c = E.add(S.add.container(px, py));
      c.add([S.add.ellipse(0, 6, 14, 5, 0x120a18, 0.45), S.add.rectangle(0, 0, 8, 10, 0xe8e0d0).setStrokeStyle(1, 0x120a18),
        S.add.circle(0, -7, 3, 0xe8c8a0), S.add.triangle(0, -11, 0, 5, 6, 0, 12, 5, 0x22202e), S.add.rectangle(6, -3, 1, 16, 0x8a8a98)]);
      guards.push({ c, vx, vy });
    };
    addGuard(180, 146, 34, 0); addGuard(260, 96, 0, 30);
    let wave = 0;

    S.input.on('pointerdown', onDown);
    function onDown(p) { if (p.y > TOP - 8 && p.y < BOT + 2) target = { x: p.x, y: p.y }; }
    const off = () => S.input.off('pointerdown', onDown);
    E.layer.once('destroy', off);

    E.say('Arrows or WASD, or click a spot. Collect the stars, dodge the royal guards.', DIM);
    grow(); nextToken();

    let drum = 0;
    E.tick = dt => {
      time -= dt; grace -= dt;
      drum -= dt; if (drum <= 0) { drum = 0.7; sfx.play('drum'); }   // a marching drum
      let dx = 0, dy = 0;
      for (const k of E.held) { dx += MOVE[k][0]; dy += MOVE[k][1]; }
      if (dx || dy) target = null;
      else if (target) { dx = target.x - x; dy = target.y - y; if (Math.hypot(dx, dy) < 3) { target = null; dx = dy = 0; } }
      const d = Math.hypot(dx, dy);
      if (d) {
        const sp = 84 * dt, nx = x + dx / d * sp, ny = y + dy / d * sp;
        if (!hits(nx, y)) x = nx;
        if (!hits(x, ny)) y = ny;
        trail.unshift([x, y]);
        if (trail.length > 140) trail.pop();
      }
      leader.setPosition(x, y);
      followers.forEach((f, i) => {
        const p = trail[Math.min(trail.length - 1, (i + 1) * 4)] || [x, y];
        f.setPosition(p[0] + ((i % 3) - 1) * 3, p[1] + ((i % 2) * 4 - 2));
      });
      const w = Math.floor((120 - time) / 30);
      if (w > wave) {
        wave = w;
        if (w === 1) addGuard(90, 148, 36, 0);
        if (w === 2) addGuard(344, 100, 0, 36);
        if (w === 3) addGuard(300, 196, 40, 0);
        E.say('More royal troops enter the streets!', BAD);
      }
      for (const q of guards) {
        const nx = q.c.x + q.vx * dt, ny = q.c.y + q.vy * dt;
        if (hits(nx, ny)) { q.vx = -q.vx; q.vy = -q.vy; } else q.c.setPosition(nx, ny);
        // a guard breaks up whoever he touches: the leader or the tail
        if (grace <= 0 && [leader, ...followers].some(f => Math.hypot(f.x - q.c.x, f.y - q.c.y) < 8)) {
          grace = 2.2;
          const lost = Math.min(size, 3);
          size -= lost; grow(); sfx.play('bad'); S.cameras.main.shake(160, 0.006);
          E.pop(q.c.x, q.c.y - 10, `-${lost}`, BAD);
          E.say('The guards scatter part of your crowd!', BAD);
          if (size <= 0) { off(); E.lose('The crowd was scattered. Steer the whole tail clear of the guards.'); return; }
        }
      }
      if (token && Math.hypot(token.x - x, token.y - y) < 12) {
        const [name, why] = CAUSES[cause % CAUSES.length];
        cause++; size += 5; grow(); sfx.play('pickup');
        burst(S, x, y, 0xffd75e, 10, 24); E.pop(x, y - 12, '+5 ' + name);
        E.say(why, GOOD);
        nextToken();
      }
      if (Math.hypot(x - gx, y - gy - 6) < 24) {
        if (size >= 24) { off(); E.win('July 14, 1789. The crowd storms the Bastille, a political prison that became the symbol of the revolution.'); return; }
        if (spawn <= 0) { spawn = 2; E.say(`Only ${size} of you. You need 24 to break in.`, BAD); }
      }
      spawn -= dt;
      bar.setText(`Marchers ${size}/24      Time ${Math.ceil(time)}`);
      if (time <= 0) { off(); E.lose('Night fell before the crowd was big enough. Gather the causes faster.'); }
    };
    E.peek = () => ({ x, y, size, time, token: token && { x: token.x, y: token.y } });
    // the test robot jumps to what it needs next
    E.act = () => { const t = size >= 24 ? { x: gx, y: gy + 16 } : token; x = t.x; y = t.y; grace = 1; };
  },
};

// ---------------------------------------------------------------- 2. the factory floor

const FLOOR_NEWS = [
  [3, 'Steam power groups many workers near the engine, in one factory.'],
  [15, 'Machines cost a lot, so early owners pushed the pace and paid little.'],
  [28, 'Orders from abroad! By the 1800s Britain exported three quarters of its textiles.'],
  [41, 'Many hands here are children. By the 1830s people want legal limits.'],
  [54, 'Craftsmen fear for their futures. Some join Luddite attacks on machines.'],
  [66, 'Chartists ask for the vote, hoping government will regulate new machines.'],
];

const factory = {
  goal: 'Weave 100 bolts in 75 seconds. No strike!',
  learn: [
    'Steam engines pulled workers together into factories',
    'A faster pace made more cloth, but wore down workers, many of them children',
    'Strain led to protest, from Luddism to the Chartists',
  ],
  run(E) {
    const S = E.S;
    let cloth = 0, time = 75, coal = 80, anger = 10, speed = 2, rest = 0, news = 0, warned = 0;
    const RATE = [0, 0.3, 0.44, 0.62], JAM = [0, 0.025, 0.065, 0.13], MOOD = [0, -1.6, 1.3, 3.8], BURN = [0, 2.6, 4, 6.2];

    const looms = [0, 1, 2, 3].map(i => {
      const x = 92 + i * 68, y = 160;
      E.add(S.add.ellipse(x + 3, y + 22, 58, 9, 0x120a18, 0.5));
      E.add(S.add.rectangle(x, y + 4, 54, 34, 0x4f6b63).setStrokeStyle(1, 0x120a18));
      E.add(S.add.rectangle(x - 25, y + 4, 4, 34, 0x7a9a8e));
      E.add(S.add.rectangle(x + 25, y + 4, 4, 34, 0x32463f));
      E.add(S.add.rectangle(x, y + 8, 44, 12, 0xe8dcc0).setStrokeStyle(1, 0x8a7a5a));
      const shuttle = E.add(S.add.rectangle(x, y - 4, 10, 4, 0xc87848).setStrokeStyle(1, 0x120a18));
      const gear = E.add(S.add.star(x + 17, y + 17, 8, 4, 7, 0xb9a88a).setStrokeStyle(1, 0x120a18));
      // the hand at this loom
      E.add(S.add.rectangle(x - 14, y - 22, 8, 12, [0x8a8a7a, 0x6a5a3a, 0x8a8a7a, 0x7a3a2e][i]).setStrokeStyle(1, 0x120a18));
      E.add(S.add.circle(x - 14, y - 32, 4, 0xe8c8a0).setStrokeStyle(1, 0x120a18));
      E.add(S.add.rectangle(x - 14, y - 36, 9, 3, 0x3a3440));
      const mark = E.add(txt(S, x + 6, y - 28, `${i + 1}`, { ox: 0.5, oy: 0.5, size: 12, color: GOLD }).setStroke('#120a18', 3));
      const hit = E.add(S.add.rectangle(x, y - 8, 62, 60, 0xffffff, 0.001).setInteractive({ useHandCursor: true }));
      const loom = { x, y, shuttle, gear, mark, jam: false, phase: i * 1.7, i };
      hit.on('pointerdown', () => fix(loom));
      return loom;
    });

    const fix = l => {
      if (E.over || !l.jam) return;
      l.jam = false;
      l.mark.setText(`${l.i + 1}`).setColor(GOLD);
      sfx.play('ok'); burst(S, l.x, l.y, 0x8ade6a, 8, 20);
      E.pop(l.x, l.y - 30, 'Cleared!', GOOD);
    };
    const setSpeed = d => {
      if (E.over) return;
      speed = clamp(speed + d, 1, 3); sfx.play('select');
      E.say(['', 'Slow pace: little cloth, but tempers cool.', 'Steady pace: tempers creep up.', 'Fast pace: lots of cloth, more jams, angry hands.'][speed], DIM);
    };
    const shovel = () => {
      if (E.over) return;
      coal = Math.min(100, coal + 18); sfx.play('pickup');
      E.pop(L + 62, 96, '+coal');
    };
    const pause = () => {
      if (E.over || rest > 0) return;
      rest = 4; anger = Math.max(0, anger - 34); sfx.play('talk');
      E.say('A short rest. Tempers cool, but nothing is woven.', GOOD);
    };

    // gauges
    const gauge = (x, label, col) => {
      E.t(x, 64, label, 11, INK).setStroke('#120a18', 3);
      E.add(S.add.rectangle(x + 40, 68, 74, 8, 0x120a18).setOrigin(0).setStrokeStyle(1, 0xb9a88a));
      return E.add(S.add.rectangle(x + 41, 69, 72, 6, col).setOrigin(0));
    };
    const coalBar = gauge(L, 'Coal', 0xffb454), angerBar = gauge(L + 130, 'Anger', 0xc84a3a);
    const score = E.t(R, 64, '', 12, GOLD, { ox: 1 }).setStroke('#120a18', 3);
    // the controls
    const b1 = button(S, L + 6, 190, 76, 18, 'C  Coal', shovel, { size: 11 });
    const b2 = button(S, L + 90, 190, 76, 18, 'S  Slower', () => setSpeed(-1), { size: 11 });
    const b3 = button(S, L + 174, 190, 76, 18, 'W  Faster', () => setSpeed(1), { size: 11 });
    const b4 = button(S, L + 258, 190, 76, 18, 'R  Rest', pause, { size: 11 });
    [b1, b2, b3, b4].forEach(b => E.add(b));
    const pace = E.t(R, 193, '', 11, INK, { ox: 1 }).setStroke('#120a18', 3);
    // the history notes get their own line at the bottom that stays put,
    // so they can be read while the pace and coal messages keep changing above it
    E.add(S.add.rectangle(MID, 238, 400, 26, 0x120a18, 0.85).setStrokeStyle(1, 0x6a5a8a));
    const hist = E.t(MID, 238, 'History note: the first one is coming up.', 11, INK, { ox: 0.5, oy: 0.5, wrap: 390, align: 'center' });
    E.say('Keys 1-4 or click a jammed loom. Feed the coal. Watch their tempers.', DIM);

    let beat = 0;
    E.key = code => {
      const m = /^Digit([1-4])$/.exec(code);
      if (m) fix(looms[m[1] - 1]);
      if (code === 'KeyC') shovel();
      if (code === 'KeyW' || code === 'ArrowUp') setSpeed(1);
      if (code === 'KeyS' || code === 'ArrowDown') setSpeed(-1);
      if (code === 'KeyR') pause();
    };
    E.tick = (dt, now) => {
      beat -= dt; if (beat <= 0) { beat = 0.45; sfx.play('tick'); }   // the looms clatter
      time -= dt; rest -= dt;
      const elapsed = 75 - time, hard = 1 + elapsed / 75;   // jams double by the end
      const running = rest <= 0 && coal > 0;
      if (running) {
        coal = Math.max(0, coal - BURN[speed] * dt);
        anger = clamp(anger + MOOD[speed] * dt, 0, 100);
        if (coal <= 0) { E.say('No coal, no steam. Press C!', BAD); sfx.play('bad'); }
      }
      for (const l of looms) {
        if (l.jam) {
          anger = Math.min(100, anger + 0.5 * dt);
          l.shuttle.setFillStyle(Math.floor(now / 200) % 2 ? 0xff4a3a : 0x7a2a20);
          continue;
        }
        l.shuttle.setFillStyle(0xc87848);
        if (!running) continue;
        cloth += RATE[speed] * dt;
        l.phase += dt * speed * 5;
        l.shuttle.x = l.x + Math.sin(l.phase) * 17;
        l.gear.angle += dt * speed * 90;
        if (elapsed > 3 && Math.random() < JAM[speed] * hard * dt) {
          l.jam = true;
          l.mark.setText(`JAM! ${l.i + 1}`).setColor(BAD);
          sfx.play('rumble');
        }
      }
      if (news < FLOOR_NEWS.length && elapsed >= FLOOR_NEWS[news][0]) hist.setText(FLOOR_NEWS[news++][1]);
      if (anger > 75 && !warned) { warned = 1; E.say('The hands are muttering about a strike. Rest or slow down!', BAD); }
      if (anger < 60) warned = 0;
      coalBar.scaleX = coal / 100; angerBar.scaleX = anger / 100;
      score.setText(`Bolts ${Math.floor(cloth)}/100   ${Math.max(0, Math.ceil(time))}s`);
      pace.setText(rest > 0 ? 'Resting' : ['', 'Slow', 'Steady', 'Fast'][speed]);
      if (anger >= 100) { sfx.play('bad'); E.lose('Strike! The workers walked out. A break or a slower pace keeps tempers down.'); return; }
      if (cloth >= 100) { E.win('The order is filled. Factories made huge amounts of cloth, at a heavy cost to the people inside them.'); return; }
      if (time <= 0) E.lose(`Only ${Math.floor(cloth)} bolts. Clear jams quickly and keep the engine fed.`);
    };
    E.peek = () => ({ cloth, coal, anger, time, jams: looms.filter(l => l.jam).length });
    E.act = () => {
      looms.forEach(fix);
      if (coal < 60) shovel();
      if (anger > 70) pause();
    };
  },
};

// ---------------------------------------------------------------- 3. the alliances

const alliance = {
  goal: 'Keep France without friends until 1890',
  learn: [
    'In the 1870s and 1880s Bismarck built alliances to protect Germany',
    'France, Germany\'s deepest enemy, was largely isolated',
    'Austrian and Russian rivalry made it hard to keep both. After 1890 France took Russia',
  ],
  run(E) {
    const S = E.S;
    const HOME = { x: 232, y: 114 }, FR = { x: 114, y: 126 };
    const friends = [
      { name: 'Russia', key: 'KeyR', x: 362, y: 102, v: 80, k: 1.15 },
      { name: 'Austria-Hungary', key: 'KeyA', x: 312, y: 168, v: 70, k: 1 },
      { name: 'Italy', key: 'KeyI', x: 222, y: 184, v: 60, k: 0.85 },
    ];
    const g = E.add(S.add.graphics());
    const person = (col) => {
      const c = E.add(S.add.container(HOME.x, HOME.y));
      c.add([S.add.rectangle(0, 0, 8, 9, col).setStrokeStyle(1, 0x120a18), S.add.circle(0, -7, 3, 0xe8c8a0), S.add.rectangle(0, -11, 7, 4, 0x22202e), S.add.rectangle(4, 1, 6, 4, 0xf4f1e8)]);
      return c.setVisible(false);
    };
    const mine = person(0x22202e), theirs = person(0x3a5ab8);
    E.add(S.add.circle(HOME.x, HOME.y - 6, 9, 0x22202e).setStrokeStyle(2, 0xffd75e));
    E.t(HOME.x, HOME.y + 4, 'Germany', 12, INK, { ox: 0.5 }).setStroke('#120a18', 3);
    E.add(S.add.circle(FR.x, FR.y - 10, 7, 0x3a5ab8).setStrokeStyle(2, 0xf4f1e8));
    const frText = E.t(FR.x, FR.y, 'F  France', 12, INK, { ox: 0.5 }).setStroke('#120a18', 3);
    for (const f of friends) {
      f.label = E.t(f.x, f.y - 30, `${f.key.slice(3)}  ${f.name}`, 12, INK, { ox: 0.5 }).setStroke('#120a18', 3);
      f.back = E.add(S.add.rectangle(f.x - 31, f.y - 14, 62, 7, 0x120a18).setOrigin(0));
      f.bar = E.add(S.add.rectangle(f.x - 30, f.y - 13, 60, 5, 0x8ade6a).setOrigin(0));
      E.add(S.add.circle(f.x, f.y, 6, 0xe8b84a).setStrokeStyle(1, 0x3a2a20));
      E.add(S.add.rectangle(f.x, f.y - 10, 72, 46, 0xffffff, 0.001).setInteractive({ useHandCursor: true })).on('pointerdown', () => send(f));
    }
    E.add(S.add.rectangle(FR.x, FR.y - 4, 70, 40, 0xffffff, 0.001).setInteractive({ useHandCursor: true })).on('pointerdown', () => distract());
    const top = E.t(L, 62, '', 12, GOLD).setStroke('#120a18', 3);
    const right = E.t(L + 176, 62, '', 12, INK, { ox: 0.5 }).setStroke('#120a18', 3);

    let t = 0, hearts = 3, trip = null, plot = null, wait = 6, away = 0, cool = 0, told = 0;
    const send = f => {
      if (E.over || trip) return;
      trip = { f, p: 0 }; sfx.play('select');
      mine.setVisible(true);
    };
    const distract = () => {
      if (E.over || cool > 0) return;
      away = 7; cool = 20; plot = null; theirs.setVisible(false); sfx.play('talk');
      E.say('France is busy building an empire in Africa and Asia. For a while.', GOOD);
    };
    E.key = code => {
      const f = friends.find(q => q.key === code);
      if (f) send(f);
      if (code === 'KeyF') distract();
    };
    E.say('R, A, I or click: send your envoy. F: turn France toward colonies.', DIM);

    E.tick = dt => {
      t += dt; away -= dt; cool -= dt;
      const hard = 1 + t / 75;
      for (const f of friends) f.v = Math.max(0, f.v - 4.6 * f.k * hard * dt);
      if (trip) {
        trip.p += dt / 0.8;
        const f = trip.f;
        mine.setPosition(HOME.x + (f.x - HOME.x) * trip.p, HOME.y + (f.y - HOME.y) * trip.p);
        if (trip.p >= 1) {
          f.v = Math.min(100, f.v + 45); trip = null; mine.setVisible(false); sfx.play('ok');
          E.pop(f.x, f.y - 36, 'Tie renewed', GOOD);
          // Austria and Russia were rivals: courting one cools the other
          const rival = f.name === 'Russia' ? friends[1] : f.name === 'Austria-Hungary' ? friends[0] : null;
          if (rival) {
            rival.v = Math.max(0, rival.v - 12);
            E.say(`${rival.name} frowns. Austria and Russia are rivals in the Balkans.`, INK);
          } else E.say('Italy is pleased.', INK);
        }
      }
      // France courts whoever is coolest toward you
      if (!plot && away <= 0) {
        wait -= dt;
        if (wait <= 0) {
          const f = friends.reduce((a, b) => (b.v < a.v ? b : a));
          plot = { f, p: 0 }; theirs.setVisible(true); sfx.play('rumble');
          E.say(`France is courting ${f.name}! Keep that tie above half.`, BAD);
        }
      }
      if (plot) {
        plot.p += dt / Math.max(2.4, 4 - t / 30);
        const f = plot.f;
        theirs.setPosition(FR.x + (f.x - FR.x) * plot.p, FR.y - 10 + (f.y - FR.y + 10) * plot.p);
        if (plot.p >= 1) {
          if (f.v < 50) {
            hearts--; f.v = 65; sfx.play('bad'); S.cameras.main.shake(180, 0.006);
            E.pop(f.x, Math.max(86, f.y - 36), 'France gains a friend!', BAD);
            E.say(`${f.name} listened to France. Bismarck wants France alone.`, BAD);
          } else { E.pop(f.x, Math.max(86, f.y - 36), 'France turned away', GOLD); sfx.play('pickup'); }
          plot = null; theirs.setVisible(false); wait = Math.max(1.5, 5 - t / 15);
        }
      }
      g.clear();
      for (const f of friends) {
        g.lineStyle(f.v > 50 ? 3 : 1, f.v > 50 ? 0x3a2a20 : 0xc84a3a, 0.9);
        g.lineBetween(HOME.x, HOME.y - 6, f.x, f.y);
        f.bar.scaleX = f.v / 100;
        f.bar.fillColor = f.v > 50 ? 0x8ade6a : f.v > 25 ? 0xf2a65b : 0xff5a4a;
      }
      if (t > 40 && !told) { told = 1; E.say('Germany is growing fast. Britain grows worried. Hold on.', INK); }
      const year = Math.min(1890, 1871 + Math.floor(t / 60 * 19));
      top.setText(`Year ${year}    Chances ${'*'.repeat(Math.max(0, hearts))}`);
      frText.setText(away > 0 ? 'France (away)' : cool > 0 ? `France (F in ${Math.ceil(cool)})` : 'F  France');
      right.setText(trip ? 'Envoy travelling' : 'Envoy ready');
      if (hearts <= 0) { E.lose('France found too many friends. Renew the weakest tie before France gets there.'); return; }
      if (t >= 60) E.win('1890. France stayed isolated. Later Germany dropped Russia, France allied with her, and Europe split in two.');
    };
    E.peek = () => ({ t, hearts, ties: friends.map(f => Math.round(f.v)) });
    E.act = () => {
      const f = plot && plot.f.v < 60 ? plot.f : friends.reduce((a, b) => (b.v < a.v ? b : a));
      if (f.v < 70) send(f);
    };
  },
};

export const GAMES = { crowd, factory, alliance };
