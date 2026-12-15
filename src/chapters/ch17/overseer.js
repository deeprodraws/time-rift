// Chapter 17's boss, the Iron Overseer. A factory runs on people, and it stops
// when they act together.
//  1 Speed up: the belt carries you and speeds up on its own. Steam vents fire in
//    a pattern. Break his three pressure valves and the belt slows.
//  2 The crowd: workers walk the belt to the gate. His arm sweeps them away unless
//    you jam its gear. Each worker who gets out is a blow to him.
//  3 Walk out together: five levers keep the factory running. The workers hold four,
//    you hold one. Hold all five at once and the furnace dies. His arm knocks
//    workers off their levers, so you jam it.
// Nothing explains this: each phase shows its trick first. (Stearns ch17: machines
// set the pace of work, factories needed crowds of workers, work was dangerous,
// and unions and reform were won by people acting together.)
// Design: docs/iron-overseer-design.md and docs/boss-designs/ch17.md.
// 1 to 4 players (src/fight/team.js): valve hits and workers saved add up across
// the team (each valve needs 3 hits per hero), every hero can hold a lever, and with more heroes fewer workers are
// needed on the levers (two players: three workers, three or more: two).

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const FLOOR = { top: 166, bottom: 250 };
const VENTS = [96, 192, 288, 384];
const LANES = [196, 216, 236];
const LEVERS = [60, 150, 240, 330, 420], LEVER_Y = 214;
const GATE_X = 462;
const SAVE_GOAL = 5, HOLD_MS = 6000;
const VALVE_HITS = 3;   // per hero: two heroes need 6 hits on each valve, four need 12
const STEEL = { base: '#56649a', dark: '#2c3262', deep: '#1c2048', light: '#8c9cd0', hi: '#c8d4f6' };
const RAIL_Y = 30, ARM_REST = 42;   // the arm's cart rolls on the roof girder, and the arm rests folded up under it
const VALVE_AT = [{ x: 118, y: 100 }, { x: 240, y: 150 }, { x: 362, y: 100 }];

// ---------------------------------------------------------------- painting

function paintHall(c) {
  wash(c, ['#180820', '#3e1230', '#7e2634', '#c85a2c', '#f0983c'], 0, 168);
  const r = rnd(4), q = rnd(9);
  for (let y = 2; y < 160; y += 3) for (let x = -20; x < W; x += 20 + q() * 50) if (q() < 0.4) rect(c, '#2a0c24', x, y, 14 + q() * 50, 1);
  // the back wall: tall arched windows with the furnace light coming through
  for (let x = 24; x < W; x += 76) {
    poly(c, '#240c1e', [[x - 22, 150], [x - 22, 64], [x + 22, 64], [x + 22, 150]]);
    oval(c, '#240c1e', x, 64, 22, 22);
    poly(c, '#d86a30', [[x - 16, 150], [x - 16, 66], [x + 16, 66], [x + 16, 150]]);
    oval(c, '#d86a30', x, 66, 16, 17);
    poly(c, '#ffb464', [[x - 16, 150], [x - 16, 110], [x + 16, 110], [x + 16, 150]]);
    for (const dx of [-8, 0, 8]) rect(c, '#240c1e', x + dx - 1, 50, 2, 100);
    for (const y of [78, 102, 126]) rect(c, '#240c1e', x - 18, y, 36, 2);
  }
  // smokestacks and the black smoke they make
  for (const x of [26, 454]) { poly(c, '#1c0a1a', [[x - 12, 168], [x - 8, 20], [x + 8, 20], [x + 12, 168]]); rect(c, '#3a1a2a', x - 9, 18, 18, 4); }
  cloud(c, 40, 22, 1.2, ['#1a0a1c', '#40203a', '#6a3040'], 5);
  cloud(c, 440, 18, 1.1, ['#1a0a1c', '#40203a', '#6a3040'], 8);
  // girders and pipes across the hall
  for (const y of [14, 30]) { rect(c, '#2a1228', 0, y, W, 5); rect(c, '#5a3048', 0, y, W, 1); }
  for (let x = 0; x < W; x += 24) { stroke(c, '#2a1228', [[x, 19], [x + 12, 30], [x + 24, 19]], 1); }
  for (const [y, col] of [[132, '#4a2a3e'], [142, '#3a1c30']]) { rect(c, col, 0, y, W, 7); rect(c, '#7a4a5a', 0, y, W, 1); for (let x = 12; x < W; x += 60) rect(c, '#24101e', x, y - 1, 3, 9); }
  // the furnace glow
  for (let i = 12; i >= 1; i--) { c.globalAlpha = 0.05; oval(c, '#ff9a40', 240, 118, 40 + i * 16, 34 + i * 10); }
  c.globalAlpha = 1;
  // the floor and the belt on it
  rect(c, '#1c0a18', 0, 160, W, 110);
  rect(c, '#341624', 0, FLOOR.top - 6, W, FLOOR.bottom - FLOOR.top + 12);
  for (let y = FLOOR.top - 6; y < 256; y += 2) rect(c, y % 4 ? '#3c1a2a' : '#44202e', 0, y, W, 1);
  for (let x = 0; x < W; x += 24) { stroke(c, '#241020', [[x, FLOOR.top - 6], [x, 256]], 1); }
  for (const y of [160, 256]) { for (let x = 0; x < W; x += 16) { poly(c, '#e0a020', [[x, y], [x + 8, y], [x + 4, y + 6], [x - 4, y + 6]]); rect(c, '#1c0a18', x + 4, y, 4, 6); } }
  // the gate: workers get out here
  poly(c, '#0e0612', [[GATE_X - 4, 176], [W, 168], [W, 256], [GATE_X - 4, 252]]);
  poly(c, '#ffe0a0', [[GATE_X + 2, 182], [W, 176], [W, 250], [GATE_X + 2, 248]]);
  poly(c, '#fff4d0', [[GATE_X + 14, 188], [W, 186], [W, 240], [GATE_X + 14, 238]]);
  for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.07; oval(c, '#ffd890', GATE_X, 214, 6 + i * 10, 14 + i * 9); }
  c.globalAlpha = 1;
  // the dark way in on the left
  poly(c, '#0e0612', [[0, 172], [10, 176], [10, 252], [0, 256]]);
  // vent grates along the back of the floor
  for (const x of VENTS) { rect(c, '#14080e', x - 15, FLOOR.top - 4, 30, 8); for (let k = 0; k < 6; k++) rect(c, '#4a2a3a', x - 13 + k * 5, FLOOR.top - 3, 3, 6); rect(c, '#e0a020', x - 15, FLOOR.top - 5, 30, 1); }
}

function paintBody(c) {
  const cx = 240;
  // the base he stands in, and a boiler for a body
  poly(c, STEEL.deep, [[cx - 66, 168], [cx - 58, 134], [cx + 58, 134], [cx + 66, 168]]);
  poly(c, STEEL.dark, [[cx - 60, 166], [cx - 54, 136], [cx + 54, 136], [cx + 60, 166]]);
  for (let x = cx - 44; x <= cx + 44; x += 11) rect(c, STEEL.deep, x, 142, 5, 20);
  blob(c, STEEL.deep, [[cx - 90, 100], [cx - 70, 58], [cx - 30, 40], [cx + 30, 40], [cx + 70, 58], [cx + 90, 100], [cx + 74, 140], [cx - 74, 140]]);
  blob(c, STEEL.dark, [[cx - 84, 100], [cx - 66, 62], [cx - 28, 46], [cx + 28, 46], [cx + 66, 62], [cx + 84, 100], [cx + 70, 136], [cx - 70, 136]]);
  blob(c, STEEL.base, [[cx - 80, 100], [cx - 62, 64], [cx - 26, 50], [cx + 6, 50], [cx + 4, 134], [cx - 66, 134]]);
  onto(c, () => {
    poly(c, STEEL.light, [[cx - 70, 70], [cx - 44, 54], [cx - 36, 54], [cx - 58, 130], [cx - 72, 128]]);
    poly(c, STEEL.deep, [[cx + 40, 46], [cx + 90, 80], [cx + 90, 142], [cx + 30, 142]]);
    for (const y of [72, 100, 124]) stroke(c, STEEL.deep, [[cx - 86, y], [cx + 86, y]], 2);
    for (let y = 58; y < 134; y += 14) for (let x = cx - 78; x < cx + 80; x += 12) rect(c, STEEL.light, x, y + (y % 28 ? 4 : 0), 1, 1);
  });
  // a head: a squat dome with one lit slit for an eye, and a whistle
  poly(c, STEEL.dark, [[cx - 24, 52], [cx - 28, 28], [cx - 14, 12], [cx + 14, 12], [cx + 28, 28], [cx + 24, 52]]);
  poly(c, STEEL.base, [[cx - 22, 50], [cx - 25, 29], [cx - 13, 14], [cx, 14], [cx, 50]]);
  onto(c, () => { poly(c, STEEL.deep, [[cx + 8, 14], [cx + 26, 28], [cx + 22, 52], [cx + 8, 52]]); stroke(c, STEEL.hi, [[cx - 18, 24], [cx - 8, 16]], 1); });
  poly(c, '#0c0614', [[cx - 22, 30], [cx + 22, 30], [cx + 20, 40], [cx - 20, 40]]);
  rect(c, '#ff7a28', cx - 17, 32, 34, 5); rect(c, '#ffd070', cx - 14, 33, 28, 3);
  rect(c, STEEL.deep, cx - 5, 2, 10, 12); rect(c, STEEL.base, cx - 5, 2, 3, 12); rect(c, '#e0a020', cx - 7, 0, 14, 3);
  // chimneys on his shoulders and rivets on his plates
  for (const s of [-1, 1]) { rect(c, STEEL.deep, cx + s * 66 - 7, 28, 14, 30); rect(c, STEEL.base, cx + s * 66 - 7, 28, 4, 30); rect(c, '#e0a020', cx + s * 66 - 9, 26, 18, 3); }
}

const paintGauge = c => {
  oval(c, '#0c0614', 14, 14, 13, 13); oval(c, STEEL.dark, 14, 14, 11.5, 11.5);
  for (const [rr, col] of [[9, '#7a1620'], [7.5, '#e0402a'], [5.5, '#ff8a30'], [3.2, '#ffd070']]) oval(c, col, 14, 14, rr, rr);
  stroke(c, '#0c0614', [[14, 14], [20, 7]], 2); rect(c, '#fff4c8', 13, 13, 2, 2);
};

const paintValve = broken => c => {
  oval(c, STEEL.deep, 12, 14, 11, 10);
  if (broken) {
    oval(c, '#241830', 12, 12, 9, 9); stroke(c, '#0c0614', [[5, 8], [12, 13], [10, 20]], 1); rect(c, '#ff7a28', 11, 12, 2, 2);
    return;
  }
  oval(c, '#7a1620', 12, 12, 10, 10); oval(c, '#e8323c', 12, 11, 8, 8); oval(c, '#7a1620', 12, 12, 3, 3);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; stroke(c, '#7a1620', [[12 - Math.cos(a) * 9, 12 - Math.sin(a) * 9], [12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9]], 2); }
  oval(c, '#ffd878', 12, 12, 2, 2); rect(c, '#ff8a8a', 7, 6, 3, 1);
};

// The cart his arm hangs from, rolling along the roof girder.
function paintTrolley(c) {
  for (const x of [9, 31]) { oval(c, STEEL.deep, x, 5, 5, 5); oval(c, STEEL.light, x, 5, 3, 3); oval(c, STEEL.deep, x, 5, 1, 1); }
  rect(c, STEEL.dark, 3, 8, 34, 9); rect(c, STEEL.base, 3, 8, 34, 3); rect(c, STEEL.hi, 3, 8, 34, 1);
  rect(c, '#e0a020', 3, 13, 34, 2);
  for (const x of [6, 33]) rect(c, STEEL.deep, x, 10, 2, 2);
  rect(c, STEEL.deep, 12, 17, 16, 5); rect(c, STEEL.base, 12, 17, 4, 5);
}

// his arm: a piston that ends in a gear. It hangs from the cart on the roof girder.
function paintArm(c) {
  rect(c, STEEL.deep, 24, 0, 16, 40); rect(c, STEEL.base, 24, 0, 5, 40); rect(c, STEEL.light, 24, 0, 1, 40);
  for (const y of [8, 22, 34]) rect(c, '#e0a020', 22, y, 20, 2);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; poly(c, STEEL.dark, [[32 + Math.cos(a - 0.2) * 16, 54 + Math.sin(a - 0.2) * 16], [32 + Math.cos(a - 0.15) * 22, 54 + Math.sin(a - 0.15) * 22], [32 + Math.cos(a + 0.15) * 22, 54 + Math.sin(a + 0.15) * 22], [32 + Math.cos(a + 0.2) * 16, 54 + Math.sin(a + 0.2) * 16]]); }
  oval(c, STEEL.dark, 32, 54, 18, 18); oval(c, STEEL.base, 31, 53, 15, 15); oval(c, STEEL.dark, 32, 54, 9, 9);
  oval(c, '#7a1620', 32, 54, 6.5, 6.5); oval(c, '#ff8a30', 32, 54, 4.5, 4.5); oval(c, '#ffd070', 32, 54, 2, 2);
  rect(c, STEEL.hi, 24, 44, 3, 1);
}

const paintWorker = step => c => {
  rect(c, '#2a1a18', 2 - step, 12, 2, 4); rect(c, '#2a1a18', 6 + step, 12, 2, 4);
  rect(c, '#6a5444', 2, 6, 8, 7); rect(c, '#d8c8a8', 2, 6, 8, 3); rect(c, '#8a6a4a', 3, 9, 6, 4);
  oval(c, '#d8a478', 6, 4, 3, 3); rect(c, '#5a4a3a', 3, 0, 6, 2);
  rect(c, '#24100c', 5, 4, 1, 1); rect(c, '#24100c', 7, 4, 1, 1);
};

const paintLever = down => c => {
  rect(c, '#14080e', 0, 20, 18, 7); rect(c, '#5a3a4a', 1, 20, 16, 2); rect(c, '#e0a020', 0, 25, 18, 1);
  if (down) { stroke(c, '#c8c0d0', [[9, 22], [14, 15]], 2); oval(c, '#5ade6a', 15, 13, 3, 3); oval(c, '#c8ffc8', 14, 12, 1, 1); }
  else { stroke(c, '#c8c0d0', [[9, 22], [9, 6]], 2); oval(c, '#e8323c', 9, 4, 3.5, 3.5); oval(c, '#ff9a9a', 8, 3, 1.2, 1.2); }
};

const paintPlate = c => {
  poly(c, '#2a1a28', [[1, 3], [29, 3], [26, 12], [4, 12]]);
  rect(c, '#e0a020', 1, 3, 28, 2); rect(c, '#5a3a4a', 4, 8, 22, 3);
  for (let k = 0; k < 5; k++) rect(c, '#14080e', 5 + k * 5, 6, 2, 2);
};

// ---------------------------------------------------------------- the fight

let ST;
const nearX = (a, b, r) => Math.abs(a - b) < r;

function setBelt(G) {
  if (ST.phase === 1) ST.beltV = Math.max(4, Math.min(60, 14 + 6 * Math.floor(ST.t / 6000)) * (1 - 0.3 * ST.broken));
  else if (ST.phase === 2) ST.beltV = Math.min(60, 14 + 4 * ST.lost);
  else ST.beltV = 0;
}

// ---------- steam ----------

function vent(G, i, warn = 900, jet = 700) {
  const x = VENTS[i];
  const g = G.add.graphics().setDepth(15);
  const job = { i, x, left: warn, jet, g, on: false };
  ST.jets.push(job);
  sfx.play('alert');
}

function drawJets(G, dt) {
  ST.jets = ST.jets.filter(j => {
    j.g.clear();
    if (j.left > 0) {
      j.left -= dt;
      const blink = Math.floor(j.left / 90) % 2;
      j.g.fillStyle(0xff4a3a, blink ? 0.28 : 0.45).fillRect(j.x - 14, FLOOR.top, 28, FLOOR.bottom - FLOOR.top);
      j.g.lineStyle(1, 0xff6a50, 1).strokeRect(j.x - 14, FLOOR.top, 28, FLOOR.bottom - FLOOR.top);
      if (j.left <= 0) { j.on = true; sfx.play('whoosh'); }
      return true;
    }
    j.jet -= dt;
    const flick = 0.55 + 0.25 * Math.sin(G.clock / 40);
    j.g.fillStyle(0xf4eef8, flick).fillRect(j.x - 14, FLOOR.top, 28, FLOOR.bottom - FLOOR.top);
    j.g.fillStyle(0xffffff, 0.5).fillRect(j.x - 6, FLOOR.top, 12, FLOOR.bottom - FLOOR.top);
    if (j.on && nearX(G.hero.x, j.x, 13) && G.hero.y > FLOOR.top - 4) G.hurt();
    if (j.jet <= 0) { j.g.destroy(); return false; }
    return true;
  });
}

// ---------- the arm ----------

const gearAt = () => ({ x: ST.arm.img.x, y: ST.arm.img.y + 54 });

// The rod from the cart down to the arm, so the whole arm shows at any height.
function armDraw() {
  const a = ST && ST.arm;
  if (!a || !a.rod) return;
  const on = a.img.visible, x = Math.round(a.img.x), top = RAIL_Y + 12, end = Math.round(a.img.y) + 4;
  a.cart.setVisible(on).setPosition(x, RAIL_Y - 10);
  a.rod.clear();
  if (!on || end <= top) return;
  const mid = top + Math.round((end - top) * 0.45);
  const seg = (y0, y1, w, base, lit, dark) => {
    a.rod.fillStyle(0x24122a, 1).fillRect(x - w / 2 - 1, y0, w + 2, y1 - y0);
    a.rod.fillStyle(base, 1).fillRect(x - w / 2, y0, w, y1 - y0);
    a.rod.fillStyle(lit, 1).fillRect(x - w / 2, y0, 2, y1 - y0);
    a.rod.fillStyle(dark, 1).fillRect(x + w / 2 - 3, y0, 3, y1 - y0);
  };
  seg(top, mid, 14, 0x2c3262, 0x8c9cd0, 0x1c2048);
  seg(mid, end, 8, 0x56649a, 0xc8d4f6, 0x2c3262);
  a.rod.fillStyle(0x24122a, 1).fillRect(x - 9, mid - 3, 18, 6);
  a.rod.fillStyle(0xe0a020, 1).fillRect(x - 8, mid - 2, 16, 4);
  for (let y = top + 10; y < mid - 6; y += 14) a.rod.fillStyle(0x1c2048, 1).fillRect(x - 7, y, 14, 2);
}

// Folded up, the arm waits beside his body, not in front of it.
const restX = x => (Math.abs(x - 240) >= 110 ? x : x < 240 ? 130 : 350);

function armTo(G, x, y, ms) { G.tweens.add({ targets: ST.arm.img, x, y, duration: ms, ease: 'Sine.easeInOut' }); }

// the arm picks a spot, shows it in red, then comes down
function slam(G, x, y, onDown) {
  const a = ST.arm;
  a.state = 'warn';
  a.at = { x, y };
  armTo(G, x, y - 54 - 30, 600);
  a.zone = G.add.graphics().setDepth(14);
  a.warnLeft = 1100;
  a.onDown = onDown;
  sfx.play('alert');
}

function armUpdate(G, dt) {
  const a = ST.arm;
  if (a.state === 'jam') {
    a.jamLeft -= dt;
    if (Math.random() < 0.35) burst(G, a.img.x + (Math.random() - 0.5) * 10, a.img.y + 54, 0xffd75e, 1, 10);
    a.img.setAngle(Math.sin(G.clock / 50) * 3);
    if (a.jamLeft <= 0) { a.state = 'idle'; a.img.setAngle(0); a.wait = 900; armTo(G, restX(a.img.x), ARM_REST, 500); }
    return;
  }
  if (a.state === 'warn') {
    a.warnLeft -= dt;
    if (!a.zone) a.zone = G.add.graphics().setDepth(14);   // a phase change can clear it mid-warning
    a.zone.clear();
    const blink = Math.floor(a.warnLeft / 90) % 2;
    a.zone.fillStyle(0xff4a3a, blink ? 0.2 : 0.36).fillEllipse(a.at.x, a.at.y, 46, 26);
    a.zone.lineStyle(2, 0xff6a50, 1).strokeEllipse(a.at.x, a.at.y, 46, 26);
    if (a.warnLeft <= 0) {
      a.state = 'down';
      a.downLeft = 260;
      a.zone.destroy(); a.zone = null;
      G.tweens.add({ targets: a.img, y: a.at.y - 54, duration: 160, ease: 'Cubic.easeIn' });
    }
    return;
  }
  if (a.state === 'down') {
    a.downLeft -= dt;
    if (a.downLeft > 100) return;
    if (!a.hit) {
      a.hit = true;
      G.cameras.main.shake(220, 0.009);
      burst(G, a.at.x, a.at.y, 0xffd75e, 14, 28);
      sfx.play('boom');
      if (nearX(G.hero.x, a.at.x, 22) && Math.abs(G.hero.y - a.at.y) < 15) G.hurt();
      if (a.onDown) a.onDown(a.at);
    }
    if (a.downLeft <= 0) { a.hit = false; a.state = 'idle'; a.wait = 1500; armTo(G, restX(a.img.x), ARM_REST, 500); }
    return;
  }
  a.wait -= dt;
}

// ---------- workers ----------

function worker(G, x, y) {
  const img = G.add.image(x, y, 'anim_ov_worker0').setScale(1.4).setDepth(y);
  return { img, v: 24, lane: y, state: 'walk', stun: 0 };
}

function stepWorker(G, w, dt) {
  const moving = w.state === 'walk';
  w.img.setTexture(moving && Math.floor(G.clock / 130 + w.lane) % 2 ? 'anim_ov_worker1' : 'anim_ov_worker0');
  w.img.setDepth(w.img.y);
}

function dropWorker(G, w, burstColor = 0xc9c4d8) {
  burst(G, w.img.x, w.img.y, burstColor, 8, 20);
  w.img.destroy();
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.jets.forEach(j => j.g.destroy()); ST.jets = [];
  ST.workers.forEach(w => w.img.destroy()); ST.workers = [];
  ST.levers.forEach(l => { l.img.destroy(); if (l.w) l.w.img.destroy(); }); ST.levers = [];
  if (ST.arm.zone) { ST.arm.zone.destroy(); ST.arm.zone = null; }
  ST.counter.setText('');
}

function startPhase(G, n) {
  ST.phase = n;
  ST.t = 0; ST.broken = 0; ST.lost = 0; ST.saved = 0; ST.held = 0;
  ST.ventIn = 1500; ST.ventStep = 0; ST.spawnIn = 1800; ST.slamIn = 2400;
  ST.valves.forEach(v => { v.hits = 0; v.broken = false; v.img.setTexture('anim_ov_valve0').setVisible(n === 1).setAlpha(1); });
  ST.arm.img.setVisible(n > 1).setPosition(360, ARM_REST).setAngle(0);
  armDraw();
  ST.arm.state = 'idle'; ST.arm.wait = 1500; ST.arm.hit = false; ST.arm.jamLeft = 0;
  ST.gaugeGlow = 0.4;
  if (n === 3) {
    ST.levers = LEVERS.map((x, i) => ({ x, i, img: G.add.image(x, LEVER_Y, 'anim_ov_lever0').setOrigin(0.5, 1).setScale(1.2).setDepth(LEVER_Y - 8), w: null, stun: 0 }));
    const hands = 5 - Math.min(3, G.teamSize());   // heroes take the middle levers
    [0, 4, 1, 3].slice(0, hands).forEach((li, k) => {
      const img = G.add.image(-12 - k * 26, LEVER_Y, 'anim_ov_worker0').setScale(1.4).setDepth(LEVER_Y);
      ST.levers[li].w = { img, v: 52, lane: LEVER_Y, state: 'walk', stun: 0, to: ST.levers[li].x + 12 };
    });
  }
  setBelt(G);
  ST.counter.setText(n === 2 ? `Out: 0/${SAVE_GOAL}` : '');
}

// ---------- the exported fight ----------

export const overseer = {
  name: 'The Iron Overseer',
  phases: 3,
  home: { x: 240, y: 224 },
  area: { top: FLOOR.top + 6, bottom: 246 },
  bossAt: { x: 240, y: 80 },
  teamHp: 0,   // the jobs themselves grow with the team, not his health

  // With a team, the first two phases are counted from what everyone did.
  progress(G) {
    if (ST.phase === 1) return ST.broken >= 3 ? 100 : ST.broken * 33;
    if (ST.phase === 2) return Math.min(100, teamSaved(G) * 100 / SAVE_GOAL);
    return null;
  },
  boss: null,
  winTitle: 'THE FURNACE GOES DARK',
  recap: 'The factory set the pace, spent its workers, and ran as long as they let it. Steam, coal and iron made huge production possible, but long hours, low pay and danger came with it. Workers who acted together won shorter days and safer rules.',
  lost: 'The Overseer runs the floor. Watch the belt, the steam and the arm, then try again.',
  wonLine: time => `The factory stopped: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('ov_hall', W, H, paintHall));
    const bodyKey = A.bake('ov_body', W, H, paintBody, { outline: true });
    A.bake('ov_gauge', 28, 28, paintGauge, { outline: true });
    A.bake('ov_valve0', 24, 24, paintValve(false), { outline: true });
    A.bake('ov_valve1', 24, 24, paintValve(true), { outline: true });
    A.bake('ov_arm', 64, 76, paintArm, { outline: true });
    A.bake('ov_trolley', 40, 22, paintTrolley, { outline: true });
    A.bake('ov_worker0', 12, 18, paintWorker(0), { outline: true });
    A.bake('ov_worker1', 12, 18, paintWorker(1), { outline: true });
    A.bake('ov_lever0', 18, 28, paintLever(false), { outline: true });
    A.bake('ov_lever1', 18, 28, paintLever(true), { outline: true });
    A.bake('ov_plate', 30, 14, paintPlate, { outline: true });
    A.live((c, f) => {
      const r = rnd(5), off = ST ? ST.beltOff : 0;
      // belt tread, moving with the belt
      for (let i = -1; i < 36; i++) { const x = (i * 14 + off) % (W + 14); rect(c, '#1c0a18', x, FLOOR.top - 2, 2, FLOOR.bottom - FLOOR.top + 6); }
      for (let i = 0; i < 24; i++) rect(c, i % 2 ? '#ffb050' : '#ffe8a0', (r() * W + f * 0.5) % W, 160 - ((f * (0.5 + r() * 0.6) + i * 31) % 150), 1, 1);
      // furnace haze
      c.globalAlpha = 0.12; for (let i = 0; i < 5; i++) oval(c, '#ffb060', 240 + Math.sin(f / 9 + i) * 40, 150 - i * 12, 80 - i * 8, 10);
      c.globalAlpha = 1;
    });
    const body = G.add.image(0, 0, bodyKey).setOrigin(0);
    const gauge = G.add.image(240, 104, 'anim_ov_gauge');
    const glow = G.add.ellipse(240, 104, 1, 1, 0xff8a30, 0);
    const valves = VALVE_AT.map(p => ({ ...p, img: G.add.image(p.x, p.y, 'anim_ov_valve0'), hits: 0, broken: false, ph: p.x }));
    this.boss = G.add.container(0, 0, [body, glow, gauge, ...valves.map(v => v.img)]).setDepth(10);
    const arm = { img: G.add.image(360, ARM_REST, 'anim_ov_arm').setOrigin(0.5, 0).setDepth(30).setVisible(false), rod: G.add.graphics().setDepth(29), cart: G.add.image(360, RAIL_Y - 10, 'anim_ov_trolley').setOrigin(0.5, 0).setDepth(31).setVisible(false), state: 'idle', wait: 1500, hit: false, jamLeft: 0, zone: null };
    const dark = G.add.rectangle(W / 2, H / 2, W, H, 0x04020a, 0).setDepth(440);
    const counter = txt(G, 8, 24, '', { size: 12, color: '#ffe27a' }).setDepth(421);
    this.view = { gauge, glow, valves, arm, dark, counter };
    // the rod and cart follow the arm every frame, whatever is moving it
    G.events.on('update', armDraw);
    G.events.once('shutdown', () => G.events.off('update', armDraw));
  },

  start(G) {
    ST = { ...this.view, phase: 1, t: 0, broken: 0, lost: 0, saved: 0, held: 0, beltV: 0, beltOff: 0, jets: [], workers: [], levers: [], ventIn: 0, ventStep: 0, spawnIn: 0, slamIn: 0, gaugeGlow: 0.4, clang: 0, gone: false };
    // you ride a plate on the belt, not a boat
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_ov_plate').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick with no words, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0, a, b;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const length = { 1: 5600, 2: 6400, 3: 6200 }[n];
    if (n === 2) { a = worker(G, 60, 216); b = worker(G, 10, 236); }
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.t += 30;
      if (n === 1) {   // the vents go in order, twice, while the belt carries on
        [300, 1100, 1900, 2700, 3800, 4500].forEach((ms, k) => at(ms, () => vent(G, [0, 2, 1, 3, 0, 2][k], 800, 600)));
        G.hero.x = Math.min(W - 16, G.hero.x + 18 * 0.03);
      } else if (n === 2) {   // the arm sweeps one worker away, and the next gets out
        at(400, () => slam(G, 150, 216, pt => { if (a && nearX(a.img.x, pt.x, 26)) { dropWorker(G, a); a = null; floatText(G, pt.x, pt.y - 20, 'swept away', '#ff8a7a'); } }));
        if (a) { a.img.x += 24 * 0.03; stepWorker(G, a, 30); }
        if (t > 2000 && b) { b.img.x += 30 * 0.03; stepWorker(G, b, 30); if (b.img.x > GATE_X) { dropWorker(G, b, 0xffe27a); b = null; floatText(G, GATE_X - 30, 210, 'out!', '#ffe27a'); sfx.play('ok'); } }
        if (t === 2400) { ST.arm.state = 'jam'; ST.arm.jamLeft = 1800; }
      } else {   // the workers take the levers, the arm knocks one off, then all five hold
        ST.levers.forEach(l => { if (l.w && l.w.state === 'walk') { l.w.img.x += l.w.v * 0.03; if (l.w.img.x >= l.w.to) { l.w.img.x = l.w.to; l.w.state = 'hold'; } } });
        G.hero.x = 240;
        at(3200, () => { ST.glowHold = true; ST.gaugeGlow = 1; floatText(G, 240, 130, 'all five...', '#ffd75e'); });
      }
      armUpdate(G, 30);
      drawJets(G, 30);
      leverView(G);
      if (t >= length) {
        ticking.remove();
        if (a) dropWorker(G, a);
        if (b) dropWorker(G, b);
        ST.glowHold = false;
        if (n === 3) G.hero.x = 240;
        clearPhase(G);
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    const list = [{ x: 240, y: 108, body: true, open: false }];
    if (ST.phase === 1) ST.valves.filter(v => !v.broken).forEach(v => list.push({ x: v.img.x, y: v.img.y, valve: v, open: true }));
    else list.push({ ...gearAt(), gear: true, open: ST.arm.state === 'warn' || ST.arm.state === 'down' });
    return list;
  },

  hit(G, t) {
    if (t.body) {
      burst(G, t.x + (Math.random() - 0.5) * 30, t.y + 6, 0x9c98a8, 5, 14);
      sfx.play('crack');
      if (G.clock - ST.clang > 900) { ST.clang = G.clock; floatText(G, t.x, t.y + 18, 'CLANG', '#c9c4d8', { quick: true }); }
      return;
    }
    if (t.valve) {
      const v = t.valve;
      if (v.broken) return;
      burst(G, t.x, t.y, 0xffd75e, 8, 20);
      sfx.play('crack');
      v.hits++;
      G.mine('vh', ST.valves.map(x => x.hits));
      if (valveHits(G, v) < valveNeed(G)) { v.img.setTint(0xffc0a0); G.time.delayedCall(80, () => v.img.clearTint()); return; }
      breakValve(G, v);
      G.damage(ST.broken === 3 ? 100 : 33);
      setBelt(G);
      return;
    }
    if (t.gear) {
      if (!t.open) return;
      burst(G, t.x, t.y, 0xffd75e, 14, 30);
      sfx.play('boom');
      ST.arm.state = 'jam'; ST.arm.jamLeft = 5000;
      if (ST.arm.zone) { ST.arm.zone.destroy(); ST.arm.zone = null; }
      floatText(G, t.x, t.y - 16, 'jammed!', '#ffd75e');
    }
  },

  update(G, dt) {
    ST.t += dt;
    ST.beltOff = (ST.beltOff + (ST.phase === 3 ? 10 : ST.beltV) * dt / 1000) % 14;
    ST.valves.forEach((v, i) => { if (!v.broken) v.img.y = VALVE_AT[i].y + Math.sin(G.clock / 400 + i * 2) * 3; else v.img.y = VALVE_AT[i].y + 5; v.img.x = VALVE_AT[i].x + Math.cos(G.clock / 600 + i) * 2; });
    ST.gauge.setScale(1 + Math.sin(G.clock / 160) * 0.05 * (1 + ST.gaugeGlow));
    

    if (ST.phase === 1) {
      ST.valves.forEach(v => { if (!v.broken && valveHits(G, v) >= valveNeed(G)) breakValve(G, v); });
      setBelt(G);
      G.hero.x = Phaser.Math.Clamp(G.hero.x + ST.beltV * dt / 1000, 16, W - 16);
      ST.ventIn -= dt;
      if (ST.ventIn <= 0) {
        const seq = [0, 2, 1, 3, 3, 1, 2, 0];
        vent(G, seq[ST.ventStep++ % seq.length]);
        if (ST.broken === 0 && ST.ventStep % 3 === 0) vent(G, seq[(ST.ventStep + 3) % seq.length]);
        ST.ventIn = 1700 - ST.broken * 150;
      }
    } else if (ST.phase === 2) {
      setBelt(G);
      G.hero.x = Phaser.Math.Clamp(G.hero.x + ST.beltV * dt / 1000, 16, W - 16);
      ST.spawnIn -= dt;
      ST.counter.setText(`Out: ${Math.min(SAVE_GOAL, teamSaved(G))}/${SAVE_GOAL}`);
      if (ST.spawnIn <= 0) { ST.spawnIn = 3000 * (0.5 + 0.5 * G.teamSize()); ST.workers.push(worker(G, -10, LANES[Math.floor(Math.random() * 3)])); }
      let out = 0;
      ST.workers = ST.workers.filter(w => {
        w.img.x += (w.v + ST.beltV * 0.5) * dt / 1000;
        stepWorker(G, w, dt);
        if (w.img.x < GATE_X) return true;
        ST.saved++;
        G.mine('s', ST.saved);
        floatText(G, GATE_X - 30, w.lane - 12, 'out!', '#ffe27a');
        sfx.play('ok');
        burst(G, GATE_X + 6, w.lane, 0xffe27a, 10, 22);
        w.img.destroy();
        out++;
        return false;
      });
      if (out) { G.damage(out * 100 / SAVE_GOAL); if (G.phase !== 2 || G.over) return; }
      if (ST.arm.state === 'idle' && ST.arm.wait <= 0 && ST.workers.length) {
        const prey = ST.workers.filter(w => w.img.x > 50 && w.img.x < GATE_X - 60).sort((a, b) => b.img.x - a.img.x)[0];
        if (prey) slam(G, prey.img.x + 34, prey.lane, pt => {
          ST.workers = ST.workers.filter(w => {
            if (nearX(w.img.x, pt.x, 26) && Math.abs(w.lane - pt.y) < 14) { dropWorker(G, w); ST.lost++; floatText(G, pt.x, pt.y - 18, 'swept away', '#ff8a7a'); return false; }
            return true;
          });
          setBelt(G);
        });
        else ST.arm.wait = 400;
      }
    } else {
      leverStep(G, dt);
    }
    armUpdate(G, dt);
    drawJets(G, dt);
  },

  // His furnace dies, the belt stops, and the gate stays open.
  finale(G, done) {
    clearPhase(G);
    ST.gone = true;
    sfx.play('boom');
    G.cameras.main.shake(700, 0.01);
    ST.arm.img.setVisible(false);
    G.tweens.add({ targets: ST.dark, alpha: 0.55, duration: 1800 });
    G.tweens.add({ targets: this.boss, y: 26, duration: 1600, ease: 'Bounce.easeOut' });
    G.tweens.add({ targets: ST.glow, alpha: 0, duration: 1600 });
    for (let i = 0; i < 18; i++) G.time.delayedCall(i * 160, () => {
      const puff = G.add.circle(200 + Math.random() * 80, 60 + Math.random() * 40, 5, 0xe8e4ee, 0.7).setDepth(14);
      G.tweens.add({ targets: puff, y: puff.y - 60, scale: 3, alpha: 0, duration: 1400, onComplete: () => puff.destroy() });
    });
    // the workers walk out together
    [0, 1, 2, 3, 4].forEach(k => {
      const w = worker(G, 40 + k * 26, LANES[k % 3]);
      G.tweens.add({ targets: w.img, x: W + 20, duration: 3200 + k * 160, delay: 600 });
    });
    G.time.delayedCall(4200, done);
  }
};

// ---------- the team ----------

// A valve's hits from everyone. Each player shares how often they hit each one.
function valveHits(G, v) {
  const i = ST.valves.indexOf(v);
  return v.hits + G.theirs('vh').reduce((a, list) => a + (+list[i] || 0), 0);
}

// Hits a valve needs. Grows with the team so the phase lasts about as long for
// four heroes as for one.
const valveNeed = G => VALVE_HITS * G.teamSize();

function breakValve(G, v) {
  v.broken = true; ST.broken++;
  v.img.setTexture('anim_ov_valve1');
  burst(G, v.img.x, v.img.y, 0xffd75e, 16, 34);
  sfx.play('boom');
  floatText(G, v.img.x, v.img.y + 18, 'slower...', '#ffd75e');
}

const teamSaved = G => ST.saved + G.theirs('s').reduce((a, n) => a + (+n || 0), 0);

// ---------- phase 3: the levers ----------

function leverView(G) {
  ST.levers.forEach(l => {
    const held = l.heldBy;
    l.img.setTexture(held ? 'anim_ov_lever1' : 'anim_ov_lever0');
  });
}

function leverStep(G, dt) {
  const hero = G.hero;
  // the workers walk to their levers
  ST.levers.forEach(l => {
    const w = l.w;
    if (!w) return;
    if (w.stun > 0) { w.stun -= dt; if (w.stun <= 0) { w.state = 'hold'; w.img.setAlpha(1); } }
    else if (w.state === 'walk') { w.img.x += w.v * dt / 1000; stepWorker(G, w, dt); if (w.img.x >= w.to) { w.img.x = w.to; w.state = 'hold'; } }
    w.img.setTexture(w.state === 'walk' && Math.floor(G.clock / 130) % 2 ? 'anim_ov_worker1' : 'anim_ov_worker0');
    if (w.stun > 0) w.img.setAlpha(0.45);
  });
  // who holds what
  let all = true;
  const heroes = G.heroes();
  ST.levers.forEach(l => {
    const byWorker = l.w && l.w.state === 'hold';
    l.heldBy = byWorker ? 'w' : heroes.some(h => nearX(h.x, l.x, 15) && Math.abs(h.y - 224) < 16) ? 'hero' : null;
    if (!l.heldBy) all = false;
  });
  const wasAll = ST.allHeld;
  ST.allHeld = all;
  if (all) {
    ST.held += dt;
    ST.gaugeGlow = Math.min(1.6, ST.gaugeGlow + dt / 1500);
    const ph = G.phase;
    G.damage(100 * dt / HOLD_MS / G.teamSize());   // every player's computer counts the hold
    if (G.phase !== ph || G.over) return;
    if (!wasAll) { sfx.play('ok'); floatText(G, 240, 126, 'together!', '#ffd75e'); }
    if (Math.random() < 0.3) burst(G, 60 + Math.random() * 360, 214, 0x5ade6a, 1, 14);
  } else ST.gaugeGlow = Math.max(0.4, ST.gaugeGlow - dt / 1200);
  leverView(G);
  // the arm picks a worker's lever and knocks the worker off
  const a = ST.arm;
  if (a.state === 'idle' && a.wait <= 0) {
    const busy = ST.levers.filter(x => x.w && x.w.state === 'hold');
    const l = busy[Math.floor(Math.random() * busy.length)] || null;
    if (l) slam(G, l.x, LEVER_Y + 6, pt => {
      const t = ST.levers.find(x => x.x === l.x);
      if (t && t.w) { t.w.state = 'down'; t.w.stun = 3200; burst(G, pt.x, pt.y, 0xc9c4d8, 8, 20); floatText(G, pt.x, pt.y - 20, 'knocked off', '#ff8a7a'); }
    });
    else a.wait = 400;
  }
}
