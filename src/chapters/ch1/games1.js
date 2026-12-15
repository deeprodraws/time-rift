// Chapter 1 mini-games. Each one opens a panel over the overworld, takes the
// keyboard (or taps) until it is finished, then calls done(ok).
//
//   fireDrill   the yucca fire-starter kit from the chapter opener
//   migration   the route out of East Africa to the rest of the world (Map 1.1)
//   canals      sharing irrigation water between villages (section 1.3)
//   cuneiform   copying wedge marks at a strict scribe school (section 1.3)
//
// They use plain shapes and text only, so they cost almost nothing to draw.

import { skipButton } from '../../core/testmode.js';
import { W, H } from '../../config.js';
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { shuffle, rand } from '../../core/util.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch1.js';

// The learning version of a game (src/minigames/learn/ch1.js) replaces the old one when it exists.
function learnGame(scene, title, key, done) {
  const g = open(scene, title, '');
  g.done = done;
  playLearn(scene, g.root, LEARN[key], ok => g.close(ok, done));
}

// A panel, a title and a way to close it. Returns helpers shared by every game.
function open(scene, title, sub) {
  const root = scene.add.container(0, 0).setDepth(300);
  root.add(scene.add.rectangle(0, 0, W, H, 0x000000, 0.62).setOrigin(0).setInteractive());
  root.add(scene.add.rectangle(24, 18, W - 48, H - 36, 0x140f1c).setOrigin(0).setStrokeStyle(2, 0xe8b84a));
  root.add(scene.add.rectangle(26, 20, W - 52, 2, 0x3a2a1e).setOrigin(0));
  root.add(txt(scene, W / 2, 30, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e' }));
  const subText = txt(scene, W / 2, 46, sub || '', { ox: 0.5, oy: 0.5, color: '#c9b8ff', wrap: W - 80, align: 'center' });
  root.add(subText);
  scene.mini = root;
  const keys = [];
  const timers = [];
  const g = {
    root, subText,
    add: o => { root.add(o); return o; },
    onKey: fn => { scene.input.keyboard.on('keydown', fn); keys.push(fn); },
    later: (ms, fn) => { const t = scene.time.delayedCall(ms, fn); timers.push(t); return t; },
    // On a slow frame Phaser can fire a looping timer again after remove(), so guard it.
    every: (ms, fn) => {
      let dead = false;
      const t = scene.time.addEvent({ delay: ms, loop: true, callback: () => { if (!dead) fn(); } });
      const stop = t.remove.bind(t);
      t.remove = d => { dead = true; return stop(d); };
      timers.push(t);
      return t;
    },
    close: (ok, done) => {
      keys.forEach(fn => scene.input.keyboard.off('keydown', fn));
      timers.forEach(t => t.remove(false));
      root.destroy(true);
      scene.mini = null;
      scene.closedOverlayAt = scene.time.now;
      done(ok);
    }
  };
  skipButton(scene, root, () => g.close(true, g.done), 'SKIP >>', 30, 24);
  return g;
}

// ------------------------------------------------------------------ fire drill

export function fireDrill(scene, done) {
  if (LEARN.firedrill) return learnGame(scene, 'THE FIRE AND THE FIELDS', 'firedrill', done);
  const g = open(scene, 'THE YUCCA FIRE KIT', 'Twirl the stalk: press LEFT and RIGHT (or A and D) one after the other. Or tap the two hands.');
  g.done = done;
  const cx = W / 2, by = 176;
  // the scene: a rock floor, the fire-starting stick, the leaves, the stalk and two hands
  g.add(scene.add.rectangle(40, 120, W - 80, 86, 0x3a2a22).setOrigin(0));
  g.add(scene.add.rectangle(40, 120, W - 80, 3, 0x5a4232).setOrigin(0));
  g.add(scene.add.rectangle(cx - 70, by, 140, 10, 0x8a6a46).setOrigin(0, 0.5));
  g.add(scene.add.rectangle(cx - 70, by - 4, 140, 2, 0xa8845a).setOrigin(0));
  [-46, 14, 44].forEach(dx => g.add(scene.add.ellipse(cx + dx, by - 3, 6, 3, 0x2a1c14)));
  const leaves = [];
  for (let i = 0; i < 9; i++) leaves.push(g.add(scene.add.rectangle(cx + 92 + rand(-14, 14), by + 2 - rand(0, 9), 9, 2, [0x8a8a3a, 0xa8a04a, 0x6e7a32][i % 3]).setAngle(rand(-30, 30))));
  const stalkX = cx - 16;
  const stalk = g.add(scene.add.rectangle(stalkX, by - 8, 4, 62, 0xc8b070).setOrigin(0.5, 1));
  const stripe = g.add(scene.add.rectangle(stalkX, by - 40, 4, 3, 0x8a7440));
  const handL = g.add(scene.add.rectangle(stalkX - 9, by - 40, 12, 18, 0xb07a52).setStrokeStyle(1, 0x5a3424));
  const handR = g.add(scene.add.rectangle(stalkX + 9, by - 40, 12, 18, 0xb07a52).setStrokeStyle(1, 0x5a3424));
  const glow = g.add(scene.add.ellipse(stalkX, by - 3, 30, 12, 0xff8a3a, 0).setBlendMode(Phaser.BlendModes.ADD));
  // heat meter
  g.add(scene.add.rectangle(60, 70, W - 120, 12, 0x2a1e2a).setOrigin(0).setStrokeStyle(1, 0x8a84b8));
  const bar = g.add(scene.add.rectangle(61, 71, 0, 10, 0xf39a48).setOrigin(0));
  [0.3, 0.65].forEach(f => g.add(scene.add.rectangle(61 + (W - 122) * f, 70, 1, 12, 0x8a84b8).setOrigin(0)));
  g.add(txt(scene, 60 + (W - 120) * 0.15, 90, 'smoke', { ox: 0.5, color: '#9c96c8' }));
  g.add(txt(scene, 60 + (W - 120) * 0.47, 90, 'sparks', { ox: 0.5, color: '#9c96c8' }));
  g.add(txt(scene, 60 + (W - 120) * 0.83, 90, 'embers', { ox: 0.5, color: '#9c96c8' }));
  const status = g.add(txt(scene, cx, 108, 'Spin it!', { ox: 0.5, oy: 0.5, color: '#f3ecdc' }));
  const bits = [];
  const puff = (x, y, col, vy, life, size) => {
    const r = g.add(scene.add.rectangle(x, y, size, size, col, 0.8));
    bits.push({ r, vx: rand(-8, 8), vy, life, t: 0 });
  };

  let heat = 0, last = 0, ember = 0, won = false, spin = 0, finished = false;
  const twirl = side => {
    if (won || finished) return;
    if (ember > 0) return;
    if (side === last) { status.setText('Other hand!'); return; }
    last = side;
    heat = Math.min(100, heat + 6.5);
    spin++;
    stripe.y = by - 40 + ((spin % 4) - 1.5) * 8;
    handL.y = by - 40 + (side === 1 ? -3 : 3); handR.y = by - 40 + (side === 1 ? 3 : -3);
    sfx.play('select');
    if (heat >= 100) { ember = 3200; status.setText('Glowing embers! Press SPACE (or tap the leaves) to tip them in!').setColor('#ffd75e'); sfx.play('pulse'); }
  };
  const tip = () => {
    if (finished) return;
    if (ember <= 0) { if (!won) status.setText('No embers yet. Keep twirling!'); return; }
    won = true; ember = 0;
    status.setText('The leaves catch! Fire!').setColor('#ffd75e');
    sfx.play('super');
    leaves.forEach(l => l.setFillStyle(0xf39a48));
    for (let i = 0; i < 12; i++) puff(cx + 92 + rand(-12, 12), by - rand(0, 8), [0xffd75e, 0xf39a48, 0xd9532b][i % 3], rand(-50, -25), 900, 3);
    burst(scene, cx + 92, by - 6, 0xf39a48, 16, 30);
    g.later(1700, () => { finished = true; g.close(true, done); });
  };
  g.onKey(ev => {
    const k = ev.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') twirl(1);
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') twirl(2);
    else if (k === ' ' || k === 'Enter') tip();
    else if (k === 'Escape') { finished = true; g.close(false, done); }
  });
  handL.setInteractive({ useHandCursor: true }).on('pointerdown', () => twirl(1));
  handR.setInteractive({ useHandCursor: true }).on('pointerdown', () => twirl(2));
  g.add(button(scene, 46, by - 34, 52, 18, 'LEFT', () => twirl(1)));
  g.add(button(scene, 104, by - 34, 52, 18, 'RIGHT', () => twirl(2)));
  leaves.forEach(l => l.setInteractive({ useHandCursor: true }).on('pointerdown', tip));
  g.add(button(scene, W - 92, 160, 56, 16, 'Tip in', tip));
  g.add(button(scene, W - 92, 182, 56, 14, 'Stop', () => { if (!finished) { finished = true; g.close(false, done); } }));

  g.every(50, () => {
    if (finished) return;
    const dt = 0.05;
    if (!won) {
      if (ember > 0) {
        ember -= 50;
        if (ember <= 0) { heat = 60; status.setText('The embers died out. Keep twirling!').setColor('#ff8a8a'); }
      } else heat = Math.max(0, heat - 15 * dt);
    }
    bar.width = (W - 122) * heat / 100;
    bar.setFillStyle(heat >= 100 ? 0xffd75e : heat >= 65 ? 0xf39a48 : heat >= 30 ? 0xc87a4a : 0x8a6a5a);
    glow.setFillStyle(0xff8a3a, won ? 0.5 : heat >= 65 ? 0.18 + (ember > 0 ? 0.2 * Math.abs(Math.sin(scene.time.now / 120)) : 0) : 0);
    if (heat >= 30 && Math.random() < heat / 140) puff(stalkX + rand(-3, 3), by - 6, 0xb8b0b8, -28, 1400, 2 + (Math.random() < 0.3 ? 1 : 0));
    if ((heat >= 65 || won) && Math.random() < 0.45) puff(stalkX + rand(-4, 4), by - 4, [0xffd75e, 0xf39a48][Math.random() < 0.5 ? 0 : 1], rand(-40, -20), 400, 1);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.t += 50; b.r.x += b.vx * dt; b.r.y += b.vy * dt; b.r.setAlpha(Math.max(0, 0.8 * (1 - b.t / b.life)));
      if (b.t >= b.life) { b.r.destroy(); bits.splice(i, 1); }
    }
    if (!won && ember <= 0 && heat < 30 && spin > 0) status.setText('Faster! Keep both hands going.').setColor('#f3ecdc');
    else if (!won && ember <= 0 && heat >= 30 && heat < 65) status.setText('Wisps of smoke...').setColor('#f3ecdc');
    else if (!won && ember <= 0 && heat >= 65) status.setText('Sparks! Almost there!').setColor('#ffd75e');
  });
}

// ------------------------------------------------------------------ migration map

// Land, as rough blobs on a 400 x 150 map (Pacific Ocean on the right, so the
// route from Asia to the Americas does not wrap around the edge).
const LAND = [
  [70, 30, 26, 16], [62, 22, 12, 8],                     // Europe
  [86, 82, 26, 36], [96, 60, 22, 14], [104, 108, 14, 16], // Africa
  [128, 56, 14, 9],                                        // Middle East
  [170, 30, 62, 22], [214, 26, 40, 16], [150, 46, 30, 12], // Asia
  [178, 66, 12, 14], [218, 70, 16, 10], [232, 84, 8, 6],    // India, South-East Asia
  [250, 116, 26, 16],                                       // Australia
  [292, 26, 14, 8],                                         // Alaska
  [318, 42, 30, 22], [340, 30, 22, 12],                     // North America
  [338, 74, 10, 10], [350, 84, 6, 6],                       // Central America
  [356, 112, 16, 26], [350, 100, 12, 10]                    // South America
];
const PLACES = {
  africa: [100, 76, 'East Africa'], mideast: [128, 56, 'Middle East'], europe: [72, 28, 'Europe'],
  central: [160, 36, 'Central Asia'], east: [222, 44, 'East Asia'], australia: [250, 114, 'Australia'],
  alaska: [292, 24, 'Alaska'], chile: [352, 132, 'Chile']
};
const STEPS = [
  { q: 'Early humans first evolved in East Africa. Where did people move first?',
    options: ['Into the Middle East', 'Across to Australia', 'Over to Alaska'], answer: 0,
    routes: [['africa', 'mideast']] },
  { q: 'From the Middle East, two main groups moved on. Where did they go?',
    options: ['To East Asia, and to Central Asia and Europe', 'To Australia, and to Alaska', 'To Alaska, and down the Pacific Coast'], answer: 0,
    routes: [['mideast', 'europe'], ['mideast', 'central'], ['central', 'east']] },
  { q: 'How did people from Asia reach Australia?',
    options: ['Across the Indian Ocean', 'Across a land bridge', 'Along the Pacific Coast'], answer: 0,
    routes: [['east', 'australia']] },
  { q: 'About 25,000 years ago, how did people get from Asia to Alaska?',
    options: ['Across a land bridge', 'Across the Indian Ocean', 'Along the Pacific Coast'], answer: 0,
    routes: [['east', 'alaska']] },
  { q: 'From Alaska, how did people spread through the Americas?',
    options: ['Overland and by boat along the Pacific Coast, to Chile', 'Across the Indian Ocean, to Australia', 'Back across the land bridge, to East Asia'], answer: 0,
    routes: [['alaska', 'chile']] }
];

export function migration(scene, done) {
  const g = open(scene, 'THE GREAT MIGRATION', 'Trace the route your ancestors took. Map 1.1 in your chapter shows it.');
  g.done = done;
  const sc = 0.8, mx = 80, my = 58, mw = 400 * sc, mh = 150 * sc;
  const X = x => mx + x * sc, Y = y => my + y * sc;
  g.add(scene.add.rectangle(mx, my, mw, mh, 0x1f3a52).setOrigin(0).setStrokeStyle(1, 0x3a5a7a));
  // a soft lighter shelf around each land blob, then the land, then a lit top: cheap depth
  LAND.forEach(([x, y, rx, ry]) => g.add(scene.add.ellipse(X(x), Y(y), (rx * 2 + 6) * sc, (ry * 2 + 6) * sc, 0x2f5a74)));
  LAND.forEach(([x, y, rx, ry]) => g.add(scene.add.ellipse(X(x), Y(y) + 1, rx * 2 * sc, ry * 2 * sc, 0x6e7a46)));
  LAND.forEach(([x, y, rx, ry]) => g.add(scene.add.ellipse(X(x), Y(y), rx * 2 * sc, ry * 2 * sc, 0xa8a060)));
  LAND.forEach(([x, y, rx, ry]) => g.add(scene.add.ellipse(X(x - rx * 0.2), Y(y - ry * 0.3), rx * 1.1 * sc, ry * 0.8 * sc, 0xc4b878)));
  g.add(txt(scene, X(180), Y(124), 'Indian Ocean', { ox: 0.5, size: 12, color: '#7fb6d2' }));
  g.add(txt(scene, X(300), Y(104), 'Pacific', { ox: 0.5, size: 12, color: '#7fb6d2' }));
  const dots = {};
  Object.entries(PLACES).forEach(([id, [x, y, name]]) => {
    const d = g.add(scene.add.circle(X(x), Y(y), 3, 0x2a1c14).setStrokeStyle(1, 0xf3ecdc));
    const label = g.add(txt(scene, X(x), Y(y) - 11, name, { ox: 0.5, size: 12, color: '#f3ecdc' }).setAlpha(id === 'africa' ? 1 : 0.35));
    dots[id] = { d, label };
  });
  dots.africa.d.setFillStyle(0xffd75e);
  const line = scene.add.graphics();
  g.add(line);
  const drawn = [];
  function dash([x0, y0], [x1, y1], t) {
    const len = Math.hypot(x1 - x0, y1 - y0) * sc, n = Math.max(2, Math.floor(len / 4));
    line.lineStyle(2, 0xffd75e, 1);
    for (let i = 0; i < n * t; i += 2) {
      const f0 = i / n, f1 = Math.min(1, (i + 1) / n);
      line.lineBetween(X(x0 + (x1 - x0) * f0), Y(y0 + (y1 - y0) * f0), X(x0 + (x1 - x0) * f1), Y(y0 + (y1 - y0) * f1));
    }
  }
  const animate = (routes, then) => {
    let k = 0;
    const next = () => {
      if (k >= routes.length) { then(); return; }
      const [a, b] = routes[k++];
      const p0 = PLACES[a], p1 = PLACES[b];
      let t = 0;
      const step = g.every(30, () => {
        t = Math.min(1, t + 0.07);
        line.clear();
        drawn.forEach(([p, q]) => dash(p, q, 1));
        dash(p0, p1, t);
        if (t >= 1) {
          step.remove(false);
          drawn.push([p0, p1]);
          dots[b].d.setFillStyle(0xffd75e);
          dots[b].label.setAlpha(1);
          sfx.play('pickup');
          next();
        }
      });
    };
    next();
  };

  let stepNo = 0, rows = [], locked = false;
  g.onKey(ev => {
    if (ev.key === 'Escape' && !locked) { locked = true; g.close(false, done); return; }
    if (ev.key >= '1' && ev.key <= '3' && rows[Number(ev.key) - 1] && rows[Number(ev.key) - 1].pick) rows[Number(ev.key) - 1].pick();
  });
  const ask = () => {
    rows.forEach(r => r.destroy());
    rows = [];
    if (stepNo >= STEPS.length) {
      g.subText.setText('By 10,000 BCE people had reached almost every inhabited land.').setColor('#ffd75e');
      rows.push(g.add(txt(scene, W / 2, 196, 'Only New Zealand and some other islands were still undiscovered.', { ox: 0.5, oy: 0.5, color: '#ffd75e', wrap: W - 80, align: 'center' })));
      rows.push(g.add(button(scene, W / 2 - 50, H - 46, 100, 20, 'Onward!', () => { locked = true; g.close(true, done); }, { fill: 0x1f6b3a, hover: 0x2f8f52 })));
      return;
    }
    const st = STEPS[stepNo];
    g.subText.setText(st.q).setColor('#f3ecdc');
    shuffle([0, 1, 2]).forEach((oi, i) => {
      const pickIt = () => {
        if (locked) return;
        if (oi === st.answer) {
          locked = true; sfx.play('ok');
          animate(st.routes, () => { locked = false; stepNo++; ask(); });
        } else {
          sfx.play('bad'); scene.cameras.main.shake(150, 0.004);
          g.subText.setText('Not that way. ' + st.q).setColor('#ff8a8a');
        }
      };
      const b = button(scene, 40, 182 + i * 21, W - 80, 19, `${i + 1}  ${st.options[oi]}`, pickIt);
      b.pick = pickIt;
      rows.push(g.add(b));
    });
  };
  ask();
}

// ------------------------------------------------------------------ canal gates

// Five villages share the river. Each gate sends water down to some fields,
// and two of them also run past a house. Water every field, flood no house.
const GATES = [
  { name: 'Village 1', to: ['f1', 'f2'] },
  { name: 'Village 2', to: ['f2', 'f3', 'hA'] },
  { name: 'Village 3', to: ['f3', 'f4'] },
  { name: 'Village 4', to: ['f5', 'hB'] },
  { name: 'Village 5', to: ['f4', 'f5'] }
];
const PLOTS = { f1: 60, f2: 132, hA: 168, f3: 204, f4: 276, hB: 312, f5: 348 };

export function canals(scene, done) {
  if (LEARN.canals) return learnGame(scene, 'FROM CANALS TO CITIES', 'canals', done);
  const g = open(scene, 'THE CANAL GATES', 'Click a gate to open or close it. Every field needs water. No house may flood.');
  g.done = done;
  const top = 66, gy = 82, py = 170;
  g.add(scene.add.rectangle(36, top, W - 72, 12, 0x3f88a8).setOrigin(0));
  g.add(scene.add.rectangle(36, top, W - 72, 3, 0xa8e0ee).setOrigin(0));
  g.add(txt(scene, W - 40, top - 2, 'river', { ox: 1, color: '#a8e0ee' }));
  const open_ = [false, false, false, false, false];
  const lines = scene.add.graphics();
  g.add(lines);
  const gx = i => 72 + i * 84;
  const plots = {};
  Object.entries(PLOTS).forEach(([id, x]) => {
    const house = id[0] === 'h';
    const base = g.add(scene.add.rectangle(x, py, house ? 24 : 44, house ? 20 : 26, house ? 0xb88a5a : 0xc8a46e).setStrokeStyle(1, 0x5a4232));
    if (house) g.add(scene.add.rectangle(x, py - 13, 28, 6, 0xd8b080).setStrokeStyle(1, 0x5a4232));
    const label = g.add(house
      ? txt(scene, x, py + 14, 'house', { ox: 0.5, color: '#c9b8ff' })
      : txt(scene, x, py, 'field', { ox: 0.5, oy: 0.5, color: '#5a4232' }));
    plots[id] = { base, label, house, x };
  });
  const gates = GATES.map((gt, i) => {
    const board = g.add(scene.add.rectangle(gx(i), gy, 18, 10, 0x8a6440).setStrokeStyle(1, 0x3a2a1e));
    g.add(txt(scene, gx(i), gy + 12, gt.name, { ox: 0.5, color: '#f3ecdc' }));
    board.setInteractive({ useHandCursor: true }).on('pointerdown', () => toggle(i));
    return board;
  });
  const msg = g.add(txt(scene, W / 2, 210, 'Keys 1 to 5 work too. Press CHECK when you are ready.', { ox: 0.5, oy: 0.5, color: '#9c96c8' }));
  const draw = () => {
    lines.clear();
    const wet = new Set();
    GATES.forEach((gt, i) => {
      const on = open_[i];
      gates[i].setFillStyle(on ? 0x3f88a8 : 0x8a6440);
      gt.to.forEach(id => {
        if (on) wet.add(id);
        lines.lineStyle(on ? 3 : 2, on ? 0x5fb0d0 : 0x7a5a3a, 1);
        const x1 = plots[id].x;
        lines.beginPath(); lines.moveTo(gx(i), gy + 6); lines.lineTo(gx(i), 128 + i * 4); lines.lineTo(x1, 128 + i * 4); lines.lineTo(x1, py - (plots[id].house ? 18 : 13)); lines.strokePath();
      });
    });
    Object.entries(plots).forEach(([id, p]) => {
      if (p.house) p.base.setFillStyle(wet.has(id) ? 0x5fb0d0 : 0xb88a5a);
      else p.base.setFillStyle(wet.has(id) ? 0x6aa64a : 0xc8a46e);
    });
    return wet;
  };
  let finished = false;
  const toggle = i => { if (finished) return; open_[i] = !open_[i]; sfx.play('select'); draw(); };
  const check = () => {
    if (finished) return;
    const wet = draw();
    const dry = Object.keys(PLOTS).filter(id => id[0] === 'f' && !wet.has(id)).length;
    const flooded = Object.keys(PLOTS).filter(id => id[0] === 'h' && wet.has(id)).length;
    if (!dry && !flooded) {
      finished = true;
      msg.setText('Every field is green and every house is dry. The villages agree!').setColor('#6fcf6f');
      sfx.play('super');
      g.later(1600, () => g.close(true, done));
      return;
    }
    sfx.play('bad');
    msg.setText(`${dry ? dry + ' field' + (dry > 1 ? 's are' : ' is') + ' dry' : ''}${dry && flooded ? ' and ' : ''}${flooded ? flooded + ' house' + (flooded > 1 ? 's are' : ' is') + ' flooded' : ''}. Try another set of gates.`).setColor('#ff8a8a');
  };
  g.add(button(scene, W / 2 - 40, H - 44, 80, 16, 'CHECK', check, { fill: 0x1f6b3a, hover: 0x2f8f52 }));
  g.add(button(scene, W - 92, H - 44, 56, 16, 'Leave', () => { if (!finished) { finished = true; g.close(false, done); } }));
  g.onKey(ev => {
    if (ev.key >= '1' && ev.key <= '5') toggle(Number(ev.key) - 1);
    else if (ev.key === 'Enter' || ev.key === ' ') check();
    else if (ev.key === 'Escape' && !finished) { finished = true; g.close(false, done); }
  });
  draw();
}

// ------------------------------------------------------------------ cuneiform school

// Four wedge marks, each drawn as a small triangle pressed into clay.
const WEDGES = [
  { name: 'down', pts: [[-5, -6], [5, -6], [0, 7]] },
  { name: 'right', pts: [[-6, -5], [-6, 5], [7, 0]] },
  { name: 'slant', pts: [[-6, -6], [3, -4], [-4, 3]] },
  { name: 'corner', pts: [[6, -6], [6, 6], [-6, 0]] }
];

function wedge(scene, x, y, kind, col = 0x5a3a22) {
  const gr = scene.add.graphics({ x, y });
  gr.fillStyle(col, 1);
  const p = WEDGES[kind].pts;
  gr.fillTriangle(p[0][0], p[0][1], p[1][0], p[1][1], p[2][0], p[2][1]);
  gr.fillStyle(0xe0c090, 0.5);
  gr.fillRect(p[0][0], p[0][1], 2, 1);
  return gr;
}

export function cuneiform(scene, done) {
  if (LEARN.cuneiform) return learnGame(scene, 'THE SCRIBE SCHOOL', 'cuneiform', done);
  const g = open(scene, 'SCRIBE SCHOOL', 'Watch the teacher press the wedges into the clay. Then copy them in the same order.');
  g.done = done;
  // the teacher's tablet and yours
  const tab = (x, label) => {
    g.add(scene.add.rectangle(x + 2, 74, 150, 74, 0x6e5034).setOrigin(0));
    g.add(scene.add.rectangle(x, 72, 150, 74, 0xc49a6a).setOrigin(0).setStrokeStyle(1, 0x7a5634));
    g.add(scene.add.rectangle(x, 72, 150, 2, 0xd8b080).setOrigin(0));
    g.add(txt(scene, x + 75, 150, label, { ox: 0.5, color: '#c9b8ff' }));
  };
  tab(64, "Teacher's tablet");
  tab(W - 214, 'Your tablet');
  const marks = [];
  const clear = () => { marks.forEach(m => m.destroy()); marks.length = 0; };
  const msg = g.add(txt(scene, W / 2, 190, '', { ox: 0.5, oy: 0.5, color: '#f3ecdc', wrap: W - 80, align: 'center' }));
  const buttons = WEDGES.map((w, i) => {
    const x = W / 2 - 108 + i * 72, y = H - 38;
    const b = g.add(scene.add.rectangle(x, y, 60, 24, 0x2a2238).setStrokeStyle(1, 0x8a84b8));
    g.add(wedge(scene, x - 12, y, i, 0xd8b080));
    g.add(txt(scene, x + 10, y, String(i + 1), { oy: 0.5, color: '#ffd75e' }));
    b.setInteractive({ useHandCursor: true }).on('pointerdown', () => press(i));
    return b;
  });
  let round = 0, seq = [], got = [], showing = true, finished = false, strikes = 0;
  const LEN = [3, 4, 5];
  const start = () => {
    clear();
    seq = Array.from({ length: LEN[round] }, () => Math.floor(Math.random() * 4));
    got = [];
    showing = true;
    msg.setText(`Lesson ${round + 1} of 3. Watch closely.`).setColor('#f3ecdc');
    seq.forEach((k, i) => g.later(700 + i * 650, () => {
      marks.push(g.add(wedge(scene, 84 + i * 26, 109, k)));
      sfx.play('hit');
    }));
    g.later(700 + seq.length * 650 + 500, () => {
      // the teacher's marks are wiped: copy from memory
      marks.forEach(m => m.setAlpha(0.15));
      showing = false;
      msg.setText('Now copy it. Keys 1 to 4, or click the wedges.');
    });
  };
  const press = k => {
    if (finished || showing) return;
    const i = got.length;
    got.push(k);
    marks.push(g.add(wedge(scene, W - 194 + i * 26, 109, k)));
    sfx.play('select');
    if (seq[i] !== k) {
      showing = true;
      strikes++;
      sfx.play('bad');
      msg.setText(strikes >= 2 ? 'Wrong wedge! Into the cage you... no. Fine. One more try.' : 'Wrong wedge! Lazy students get the whip. Try that lesson again.').setColor('#ff8a8a');
      g.later(1800, start);
      return;
    }
    if (got.length === seq.length) {
      showing = true;
      sfx.play('ok');
      round++;
      if (round >= LEN.length) {
        finished = true;
        msg.setText('Perfect copies. You may become a scribe. In about ten more years.').setColor('#6fcf6f');
        g.later(1800, () => g.close(true, done));
      } else {
        msg.setText('Correct. Next lesson is longer.').setColor('#6fcf6f');
        g.later(1300, start);
      }
    }
  };
  g.onKey(ev => {
    if (ev.key >= '1' && ev.key <= '4') press(Number(ev.key) - 1);
    else if (ev.key === 'Escape' && !finished) { finished = true; g.close(false, done); }
  });
  g.add(button(scene, W - 92, H - 50, 56, 16, 'Leave', () => { if (!finished) { finished = true; g.close(false, done); } }));
  start();
}
