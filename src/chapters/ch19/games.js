// Chapter 19's own minigames. The action itself is the history:
//   sparks   Mexico, 1810: swing the church bell in time and fill the square
//   riders   the Andes, 1817: lead the column over the pass, food and morale
//   exports  Buenos Aires, 1890: crane cargo into the holds while prices move
// The keys match the flags and quest steps (la_sparks_played and so on).
//
// Use:  playGame(scene, root, kind, won => ...)   root is WorldScene.panel.
// Everything draws inside x 44-436, y 48-242 and cleans up with root.

import { txt, button, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { clamp, rand } from '../../core/util.js';
import { bake } from '../ch4/gamepanel.js';

const L = 48, R = 432, MID = 240;
const INK = '#fff4dc', GOLD = '#ffd75e', GOOD = '#8ade6a', BAD = '#ff8a7a', DIM = '#ffc89a';

export function playGame(S, root, kind, onEnd) {
  const g = GAMES[kind];
  const E = { S, root, kind, over: false, layer: null, timers: [] };
  window.__learn = E;   // for the test robot

  const keyDown = e => { if (!E.over) { if (E.key) E.key(e.code); } else if (E.endKey) E.endKey(e.code); };
  const upd = (time, delta) => { if (E.tick && !E.over) E.tick(Math.min(delta, 50) / 1000, time); };
  S.input.keyboard.on('keydown', keyDown);
  S.events.on('update', upd);
  root.once('destroy', () => {
    S.input.keyboard.off('keydown', keyDown);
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
    E.timers.push(S.time.delayedCall(800, () => {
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
    }));
  };

  const start = () => {
    if (E.layer) E.layer.destroy(true);
    E.layer = S.add.container(0, 0); root.add(E.layer);
    Object.assign(E, { over: false, ended: false, tick: null, key: null, endKey: null, peek: null, act: null });
    E.add(S.add.image(L - 4, 64, backdrop(S, kind)).setOrigin(0));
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
const BW = 392, BH = 150;
// the height of the pass, 0 to 1 along the march, as a y inside the backdrop
const PEAKS = [[0, 126], [0.12, 112], [0.26, 82], [0.34, 92], [0.52, 46], [0.6, 60], [0.72, 52], [0.86, 98], [1, 124]];
function ridge(k) {
  for (let i = 1; i < PEAKS.length; i++) if (k <= PEAKS[i][0]) {
    const [a, ya] = PEAKS[i - 1], [b, yb] = PEAKS[i];
    return ya + (yb - ya) * (k - a) / (b - a);
  }
  return PEAKS[PEAKS.length - 1][1];
}
const REFUGES = [0.17, 0.34, 0.6, 0.82];

function backdrop(S, kind) {
  return bake(S, 'c19_gbg_' + kind, BW, BH, ({ R: P, E, grad, w, h }) => {
    if (kind === 'riders') {
      grad(0, 0, w, h, ['#2f6a9a', '#7ab0c8', '#f4d8a0']);
      for (let x = 0; x < w; x++) {   // far range
        const y = 56 + Math.sin(x / 31) * 18 + Math.sin(x / 11) * 6;
        P('#8a7aa0', x, y, 1, h - y); P('#f4f1f0', x, y, 1, 5);
      }
      for (let x = 0; x < w; x++) {   // the pass itself
        const y = ridge(x / w);
        P('#7a5a4a', x, y, 1, h - y); P(y < 70 ? '#f4f1f0' : '#c9a878', x, y, 1, 4);
        if (noise(x) > 0.7) P('#5a3e36', x, y + 8 + noise(x + 50) * 40, 3, 2);
      }
      for (const k of REFUGES) {      // stone shelters
        const x = k * w, y = ridge(k);
        P('#3a2a2a', x - 9, y - 11, 18, 11); P('#c4623a', x - 11, y - 15, 22, 5); P('#ffb050', x - 3, y - 7, 6, 7);
      }
      P('#3a2a22', w - 8, ridge(1) - 24, 1, 24); P('#8fd0f0', w - 24, ridge(1) - 24, 16, 5); P('#f4f1e8', w - 24, ridge(1) - 19, 16, 5);
    } else if (kind === 'sparks') {
      grad(0, 0, w, h, ['#3a2a5a', '#c8586a', '#f4b060']);
      P('#e6c99a', 126, 14, 140, h - 14); P('#c4a87a', 250, 14, 16, h - 14);
      E('#e6c99a', 196, 18, 60, 16);
      P('#2a1a22', 166, 24, 60, 52); E('#2a1a22', 196, 26, 30, 14);
      P('#c4623a', 120, 8, 152, 6);
      P('#a8603c', 0, 106, w, h - 106);
      for (let x = 0; x < w; x += 16) for (let y = 106; y < h; y += 11) { P('#c07a4a', x + (y % 2) * 8, y, 15, 10); P('#e6c99a', x + (y % 2) * 8, y, 15, 1, 0.5); }
      for (const x of [8, 300]) { P('#e8a83c', x, 50, 84, 56); P('#c4623a', x - 4, 42, 92, 10); for (const dx of [12, 52]) { P('#2f8aa8', x + dx, 66, 18, 24); P('#f4f1e8', x + dx + 8, 66, 2, 24); } }
      for (let i = 0; i < w; i += 14) P(['#d8306a', '#2f8aa8', '#e8a83c', '#63a04c'][(i / 14) % 4 | 0], i, 3 + Math.sin(i / 40) * 3, 10, 9);
    } else {
      grad(0, 0, w, 100, ['#5aa0c8', '#a8d0d8', '#f4dca0']);
      for (let i = 0; i < 9; i++) {
        const x = i * 46 - 8, t = Math.round(40 + noise(i) * 24);
        P(['#d88a5a', '#e8b04a', '#c8586a'][i % 3], x, t, 40, 100 - t);
        P('#2a1210', x + 36, t, 4, 100 - t, 0.18);                        // shaded side
        P('#8a4a3a', x - 2, t - 2, 44, 5); P('#f4e8d0', x, t + 3, 40, 2);   // roof and cornice
        for (let y = t + 9; y < 78; y += 14) for (const dx of [5, 17, 29]) { P('#f4e8d0', x + dx - 1, y - 1, 8, 11); P('#3a4a6a', x + dx, y, 6, 9); P('#8ab0d0', x + dx, y, 6, 2); }
        P('#5a3622', x + 15, 86, 10, 14);                                    // door
      }
      grad(0, 96, w, h - 96, ['#3a8a9a', '#1f5a70']);
      P('#6a4a32', 0, 96, w, 5); P('#e6c99a', 0, 96, w, 1);                   // the quay
      for (let i = 0; i < 90; i++) P('#a8e0e8', noise(i) * w, 100 + noise(i + 7) * 48, 7, 1, 0.5);
    }
  });
}

// ---------------------------------------------------------------- 1. the bell

const NEWS = [
  'News: the American Revolution showed that colonies could break away.',
  'News: France cried liberty, equality, fraternity in 1789.',
  'News: slaves rose on St. Domingue, and Haiti was born in 1804.',
  'News: Napoleon put his own brother on the throne of Spain.',
  'The crowd: Indians and mestizos answer Hidalgo by the thousand.',
];

const sparks = {
  goal: 'Ring at each end of the swing. Fill the square: 34',
  learn: [
    'The American, French and Haitian revolutions stirred Latin America',
    'In 1810 Father Hidalgo called Indians and mestizos to rise',
    'Many Creoles feared a rising of the poor and turned away',
  ],
  run(E) {
    const S = E.S;
    const PX = MID, PY = 94, LEN = 34, NEED = 34;
    E.add(S.add.rectangle(PX, PY - 2, 54, 6, 0x6a4a32).setStrokeStyle(1, 0x2a1210));
    const bell = E.add(S.add.container(PX, PY));
    bell.add([S.add.rectangle(0, 8, 2, 16, 0x3a2a22), S.add.ellipse(0, 22, 22, 24, 0xe8a83c).setStrokeStyle(1, 0x2a1210),
      S.add.rectangle(0, LEN, 32, 7, 0xc9862a).setStrokeStyle(1, 0x2a1210), S.add.ellipse(-5, 18, 4, 12, 0xfff0b0),
      S.add.circle(0, LEN + 7, 3, 0x3a2a22)]);
    const lamps = [-1, 1].map(d => {
      const x = PX + d * 62, c = E.add(S.add.circle(x, 122, 13, 0x2a1210, 0.8).setStrokeStyle(2, 0xfff4dc));
      E.t(x, 122, d < 0 ? '<' : '>', 16, INK, { ox: 0.5, oy: 0.5 });
      const zone = E.add(S.add.rectangle(d < 0 ? L : MID, 68, 192, 142, 0, 0).setOrigin(0).setInteractive());
      zone.on('pointerdown', () => ring(d));
      return c;
    });
    const crowdText = E.t(L + 4, 68, '', 12, GOLD).setStroke('#2a1210', 3);
    const lifeText = E.t(R - 4, 68, '', 12, BAD, { ox: 1 }).setStroke('#2a1210', 3);
    let phase = 0, crowd = 0, lives = 5, streak = 0, done = -1, news = 0;
    const show = () => { crowdText.setText(`In the square: ${Math.min(crowd, NEED)}/${NEED}`); lifeText.setText('Chances: ' + lives); };
    const folk = () => {
      const i = crowd - 1, x = L + 16 + noise(i * 3) * 360, y = 176 + noise(i * 7) * 32;
      const p = E.add(S.add.container(x, y + 24).setAlpha(0));
      p.add([S.add.ellipse(0, 8, 14, 5, 0x2a1210, 0.4), S.add.rectangle(0, 2, 9, 11, [0xf4f1e8, 0xc4623a, 0x2f8aa8, 0x3f7a4a][i % 4]).setStrokeStyle(1, 0x2a1210),
        S.add.circle(0, -7, 4, 0xb87850), S.add.ellipse(0, -10, 15, 4, 0xe8c860).setStrokeStyle(1, 0x2a1210)]);
      S.tweens.add({ targets: p, y, alpha: 1, duration: 300 });
    };
    const miss = why => {
      lives--; streak = 0; sfx.play('bad'); E.say(why, BAD); show();
      if (lives <= 0) E.lose('The bell fell out of rhythm and the square never filled.');
    };
    // phase counts half swings: each whole number is one end of the swing
    const side = n => (n % 2 ? -1 : 1);
    const ring = d => {
      if (E.over) return;
      const n = Math.round(phase + 0.0), off = Math.abs(phase - n);
      if (n < 1 || n === done) return;
      if (off > 0.24) return miss('Too soon. Wait for the bell to reach the end.');
      if (d !== side(n)) return miss('Wrong side. Ring where the bell is.');
      done = n; streak++;
      const add = off < 0.1 && streak % 4 === 0 ? 2 : 1;
      for (let i = 0; i < add && crowd < NEED; i++) { crowd++; folk(); }
      sfx.play('pickup');
      E.pop(PX + d * 62, 100, add > 1 ? 'DONG! +2' : 'DONG!', GOOD);
      if (crowd >= (news + 1) * 6 && news < NEWS.length) E.say(NEWS[news++], GOLD);
      show();
      if (crowd >= NEED) E.win('The square is full. The revolt of 1810 has begun.');
    };
    E.key = code => {
      if (code === 'ArrowLeft' || code === 'KeyA') ring(-1);
      else if (code === 'ArrowRight' || code === 'KeyD') ring(1);
    };
    E.tick = dt => {
      const before = Math.floor(phase - 0.26);
      phase += dt / Math.max(0.62, 1.15 - crowd * 0.016);   // the bell swings faster as the crowd grows
      const now = Math.floor(phase - 0.26);
      if (now > before && now >= 1 && done !== now) miss('A silent swing. The people hesitate.');
      const a = -Math.cos(phase * Math.PI) * 0.95;   // +1 right end, -1 left end
      bell.setRotation(-a);
      lamps.forEach((c, i) => {
        const n = Math.round(phase), lit = n >= 1 && Math.abs(phase - n) < 0.24 && side(n) === (i ? 1 : -1) && n !== done;
        c.setFillStyle(lit ? 0xffb040 : 0x2a1210, lit ? 1 : 0.8).setScale(lit ? 1.25 : 1);
      });
    };
    E.say('Left and right arrows, or click a side, as the lamp lights.');
    show();
    E.peek = () => ({ phase, side: side(Math.round(phase)), crowd, lives });
    E.act = () => { if (Math.abs(phase - Math.round(phase)) < 0.1) ring(side(Math.round(phase))); };
  },
};

// ---------------------------------------------------------------- 2. the march

const riders = {
  goal: 'Lead the column into Chile before the snows close',
  learn: [
    "San Martin's army crossed the Andes from Argentina into Chile",
    'His victory at Maipu in 1818 sealed the independence of Chile',
    'Bolivar freed the north, and Pedro made Brazil independent in 1822',
  ],
  run(E) {
    const S = E.S;
    const X0 = L - 4, Y0 = 64;
    const PACE = [{ name: '1 Camp', v: 0 }, { name: '2 March', v: 0.021 }, { name: '3 Force', v: 0.036 }];
    let k = 0, pace = 1, food = 100, men = 100, spirit = 80, days = 68, storm = 0, warn = 0, next = 6, cool = 0;
    const depots = [0.26, 0.46, 0.72].map(at => ({ at, img: null }));
    for (const d of depots) {
      d.img = E.add(S.add.container(X0 + d.at * BW, Y0 + ridge(d.at) - 7));
      d.img.add([S.add.rectangle(0, 0, 11, 9, 0xa8743f).setStrokeStyle(1, 0x2a1210), S.add.rectangle(0, -5, 13, 3, 0xe6c99a)]);
    }
    const column = [];
    for (let i = 0; i < 7; i++) {
      const c = E.add(S.add.container(0, 0)), mule = i === 3 || i === 5;
      c.add(mule ? [S.add.rectangle(0, -5, 11, 6, 0x8a6a4a).setStrokeStyle(1, 0x2a1210), S.add.rectangle(6, -9, 4, 6, 0x8a6a4a), S.add.rectangle(-1, -10, 7, 5, 0xc4623a)]
        : [S.add.rectangle(0, -5, 5, 8, 0x2f4a9a).setStrokeStyle(1, 0x2a1210), S.add.circle(0, -11, 3, 0xd8a878), S.add.rectangle(0, -14, 7, 3, 0x1c1420)]);
      if (!i) c.add([S.add.rectangle(4, -14, 1, 16, 0x3a2a22), S.add.rectangle(9, -19, 9, 6, 0x8fd0f0)]);
      column.push(c);
    }
    const snow = E.add(S.add.container(0, 0));
    for (let i = 0; i < 60; i++) snow.add(S.add.rectangle(L + noise(i) * BW, Y0 + noise(i + 9) * BH, 2, 2, 0xffffff));
    snow.setVisible(false);
    const bars = ['Food', 'Men', 'Spirit'].map((name, i) => {
      const x = L + 4 + i * 104;
      E.add(S.add.rectangle(x - 2, 66, 100, 14, 0x1a1020, 0.8).setOrigin(0));
      E.t(x + 1, 67, name, 10, INK);
      E.add(S.add.rectangle(x + 40, 70, 54, 6, 0x3a2a3a).setOrigin(0));
      return E.add(S.add.rectangle(x + 40, 70, 54, 6, 0x8ade6a).setOrigin(0));
    });
    const dayText = E.t(R - 2, 67, '', 12, GOLD, { ox: 1 }).setStroke('#2a1210', 3);
    const alert = E.t(MID, 82, '', 12, BAD, { ox: 0.5 }).setStroke('#2a1210', 3);
    const sheltered = () => REFUGES.some(r => Math.abs(r - k) < 0.035);
    const setPace = i => {
      if (E.over) return;
      pace = i;
      btns.forEach((b, j) => b.setAlpha(j === i ? 1 : 0.55));
      E.say(['Camp: the men rest and eat. Days still pass.', 'March: steady going.', 'Force: fast, but men fall sick and drop.'][i]);
    };
    const rally = () => {
      if (E.over || cool > 0) return;
      if (food < 15) { E.say('No food to spare for a feast.', BAD); return; }
      food -= 12; spirit = Math.min(100, spirit + 18); cool = 5;
      sfx.play('pickup'); E.pop(X0 + k * BW, Y0 + ridge(k) - 30, 'Extra rations!', GOOD);
    };
    const btns = PACE.map((p, i) => E.add(button(S, L + 4 + i * 80, 192, 76, 16, p.name, () => setPace(i), { size: 12 })));
    const feast = E.add(button(S, R - 130, 192, 128, 16, 'Space: rations', rally, { size: 12 }));
    E.key = code => {
      const i = { Digit1: 0, Digit2: 1, Digit3: 2 }[code];
      if (i !== undefined) setPace(i);
      else if (code === 'ArrowLeft' || code === 'KeyA') setPace(Math.max(0, pace - 1));
      else if (code === 'ArrowRight' || code === 'KeyD') setPace(Math.min(2, pace + 1));
      else if (code === 'Space') rally();
    };
    E.tick = (dt, time) => {
      const high = ridge(k) < 75, safe = sheltered();
      cool = Math.max(0, cool - dt);
      feast.setAlpha(cool > 0 ? 0.4 : 1);
      days -= dt * 0.8;
      // storms: a warning first, then the snow. They come closer together higher up.
      if (storm > 0) { storm -= dt; if (storm <= 0) { snow.setVisible(false); next = rand(7, 10) - k * 2; alert.setText(''); } }
      else if (warn > 0) { warn -= dt; if (warn <= 0) { storm = 3.5 + k * 1.5; snow.setVisible(true); alert.setText('SNOWSTORM! Camp in a shelter.'); sfx.play('bad'); } }
      else { next -= dt; if (next <= 0) { warn = 2.6; alert.setText('Clouds are building. A storm is coming.'); } }
      const bad = storm > 0;
      k = Math.min(1, k + PACE[pace].v * (high ? 0.75 : 1) * (bad ? 0.5 : 1) * dt);
      food -= dt * [1.7, 2.1, 3.2][pace];
      men += dt * [safe ? 3 : 1.2, high ? -1 : -0.3, high ? -5 : -3][pace];
      spirit += dt * [safe ? 1.5 : -3, 0.3, -2.4][pace];
      if (bad) {
        const cover = pace === 0 && safe;
        if (!cover) { men -= dt * (pace === 0 ? 4 : pace === 1 ? 5 : 9); spirit -= dt * 3; }
      }
      men = Math.min(100, men); spirit = clamp(spirit, 0, 100); food = Math.max(0, food);
      if (food <= 0) men -= dt * 6;
      for (const d of depots) if (d.img && k >= d.at) {
        if (pace === 2) E.pop(d.img.x, d.img.y - 14, 'Missed the food!', BAD);
        else { food = Math.min(100, food + 34); sfx.play('pickup'); E.pop(d.img.x, d.img.y - 14, '+ food', GOOD); }
        d.img.destroy(); d.img = null;
      }
      column.forEach((c, i) => {
        const at = Math.max(0, k - i * 0.026);
        c.setPosition(X0 + at * BW, Y0 + ridge(at) + (pace ? Math.sin(time / (pace === 2 ? 60 : 110) + i) * 1.5 : 0));
        c.setVisible(i < Math.max(2, Math.ceil(men / 100 * 7)));
      });
      if (bad) snow.list.forEach((f, i) => { f.x -= dt * (90 + i); f.y += dt * 60; if (f.x < L) f.x += BW; if (f.y > Y0 + BH) f.y -= BH; });
      [food, men, spirit].forEach((v, i) => { bars[i].width = Math.max(0, v) * 0.54; bars[i].setFillStyle(v > 50 ? 0x8ade6a : v > 25 ? 0xffc040 : 0xff5a4a); });
      dayText.setText('Days: ' + Math.max(0, Math.ceil(days)));
      if (k >= 1) E.win(`You came down into Chile with ${Math.round(men)} in every 100 still marching.`);
      else if (men <= 0) E.lose('Cold, hunger and hard marching broke the army.');
      else if (spirit <= 0) E.lose('The men lost heart and turned for home.');
      else if (days <= 0) E.lose('Winter closed the pass before you were through.');
    };
    setPace(1);
    E.say('Keys 1 2 3 set the pace. Shelters are the huts. Space feeds the men.');
    E.peek = () => ({ k, pace, food, men, spirit, storm, warn, safe: sheltered() });
    E.act = a => (a === 'rally' ? rally() : setPace(a ?? 1));
  },
};

// ---------------------------------------------------------------- 3. the docks

const GOODS = [
  { name: 'Beef', col: 0xc8343f, hold: 'Cold hold' },
  { name: 'Wool', col: 0xf4f1e8, hold: 'Dry hold' },
  { name: 'Wheat', col: 0xe8b83c, hold: 'Grain hold' },
];

const exportsGame = {
  goal: 'Earn 150 pesos before the ship sails',
  learn: [
    'Argentina sold beef, wool and wheat to the world',
    'Refrigerated ships let fresh beef cross the ocean',
    'Prices were set far away, so export economies were vulnerable',
  ],
  run(E) {
    const S = E.S;
    const HX = [152, 240, 328], HOOKY = 112;
    let time = 70, money = 0, breaks = 4, phase = 0, falling = null, good = 0, fresh = 9, turn = 3;
    const price = [14, 9, 8];
    E.add(S.add.rectangle(MID, 190, 300, 34, 0x3a2a30).setStrokeStyle(2, 0x1a1020));
    E.add(S.add.rectangle(MID, 207, 270, 6, 0xc4623a));
    const tags = HX.map((x, i) => {
      E.add(S.add.rectangle(x, 188, 70, 26, i ? 0x6a4a32 : 0x2f6a8a).setStrokeStyle(2, GOODS[i].col));
      E.t(x, 184, GOODS[i].hold, 10, INK, { ox: 0.5, oy: 0.5 });
      return E.t(x, 195, '', 12, GOLD, { ox: 0.5, oy: 0.5 });
    });
    E.add(S.add.rectangle(MID, HOOKY - 30, 340, 5, 0x3a2a30));
    const rope = E.add(S.add.rectangle(MID, HOOKY - 30, 2, 24, 0x2a1210).setOrigin(0.5, 0));
    const crate = E.add(S.add.container(MID, HOOKY));
    const box = S.add.rectangle(0, 0, 38, 20, GOODS[0].col).setStrokeStyle(2, 0x2a1210), label = txt(S, 0, 0, '', { size: 10, color: '#2a1210', ox: 0.5, oy: 0.5 });
    crate.add([box, label]);
    const head = E.t(L + 4, 66, '', 12, GOLD).setStroke('#2a1210', 3);
    const info = E.t(R - 4, 66, '', 12, INK, { ox: 1 }).setStroke('#2a1210', 3);
    const prices = () => price.forEach((p, i) => tags[i].setText(p + ' pesos'));
    const nextCrate = () => {
      good = (good + 1 + (Math.random() * 2 | 0)) % 3; fresh = 9;
      box.setFillStyle(GOODS[good].col); label.setText(GOODS[good].name); crate.setVisible(true); rope.setVisible(true);
    };
    const lost = why => {
      breaks--; sfx.play('bad'); E.say(why, BAD);
      if (breaks <= 0) E.lose('Too much cargo was ruined. The buyers went elsewhere.');
    };
    const drop = () => { if (!E.over && !falling) { falling = { x: crate.x, y: crate.y, v: 40 }; rope.setVisible(false); } };
    const toss = () => {
      if (E.over || falling) return;
      E.say(`You leave the ${GOODS[good].name.toLowerCase()} on the quay and wait for the next load.`);
      time -= 2; nextCrate();
    };
    E.add(button(S, L + 4, 68 + 16, 92, 14, 'Down: skip', toss, { size: 10 }));
    const zone = E.add(S.add.rectangle(L, 104, R - L, 104, 0, 0).setOrigin(0).setInteractive());
    zone.on('pointerdown', drop);
    E.key = code => {
      if (code === 'Space' || code === 'Enter') drop();
      else if (code === 'ArrowDown' || code === 'KeyS') toss();
    };
    E.tick = dt => {
      time -= dt; turn -= dt;
      phase += dt * (1.5 + money / 80);   // the crane swings harder as the cargo grows
      if (turn <= 0) {   // news from buyers across the ocean
        turn = 7;
        const i = Math.random() * 3 | 0, up = price[i] < 8 || (price[i] < 16 && Math.random() < 0.5);
        price[i] = clamp(price[i] + (up ? 8 : -8), 3, 22);
        sfx.play('pickup'); E.say(`News from Britain: ${GOODS[i].name.toLowerCase()} ${up ? 'is dear. Ship it!' : 'has crashed.'}`, up ? GOOD : BAD);
        prices();
      }
      if (falling) {
        falling.v += 380 * dt; falling.y += falling.v * dt;
        crate.y = falling.y;
        if (falling.y >= 178) {
          const i = HX.findIndex(x => Math.abs(falling.x - x) < 30);
          falling = null; crate.y = HOOKY;
          if (i === good) {
            money += price[i]; sfx.play('pickup');
            E.pop(HX[i], 158, '+' + price[i], GOOD);
          } else lost(i < 0 ? 'Splash! The crate went into the river.' : `${GOODS[good].name} does not belong in the ${GOODS[i].hold.toLowerCase()}.`);
          nextCrate();
        }
      } else {
        crate.x = rope.x = MID + Math.sin(phase) * 140;
        if (good === 0) {   // beef will not wait
          fresh -= dt;
          label.setText('Beef ' + Math.max(0, Math.ceil(fresh)));
          if (fresh <= 0) { lost('The beef spoiled on the hook. Get it cold fast.'); nextCrate(); }
        }
      }
      head.setText(`Pesos: ${money}/150`);
      info.setText(`Sails in ${Math.max(0, Math.ceil(time))}   Spare: ${breaks}`);
      if (money >= 150) E.win('The ship sails full. A good year, as long as the buyers keep paying.');
      else if (time <= 0) E.lose('The ship sailed before the cargo paid. Watch the prices.');
    };
    good = 2; nextCrate(); prices();
    E.say('Space or click drops the crate into its own hold.');
    E.peek = () => ({ x: crate.x, hold: HX[good], good, price: price.slice(), money, falling: !!falling });
    E.act = a => (a === 'skip' ? toss() : drop());
  },
};

export const GAMES = { sparks, riders, exports: exportsGame };
