// Chapter 16's own minigames. The action itself is the history:
//   zones   Calicut: carry goods between the three zones of trade on the monsoon
//   sail    Malacca: uproot rival spice plants to hold the Dutch price
//   harbor  Nagasaki: send each ship where Japan's closing laws say it must go
// The keys match the flags (zones_played and so on).
//
// Use:  playGame(scene, root, kind, won => ...)   root is WorldScene.panel.
// Everything draws inside x 44-436, y 48-242 and cleans up with root.

import { txt, button, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { clamp, rand } from '../../core/util.js';
import { SEA, paintSea, paintMonopolyArt } from './monoart.js';
import { paintGameArt } from './gameart.js';

const L = 48, R = 432, MID = 240, TOP = 62, BOT = 208;
const INK = '#fff4dc', GOLD = '#ffd75e', GOOD = '#8ade6a', BAD = '#ff8a7a', DIM = '#bfe4e0';

export function playGame(S, root, kind, onEnd) {
  const g = GAMES[kind];
  const E = { S, root, kind, over: false, layer: null, off: [] };
  window.__learn = E;   // for the test robot

  const keyDown = e => { if (!E.over) { if (E.key) E.key(e.code); } else if (E.endKey) E.endKey(e.code); };
  const keyUp = e => { if (E.keyUp) E.keyUp(e.code); };
  const upd = (time, delta) => { if (E.tick && !E.over) E.tick(Math.min(delta, 50) / 1000, time); };
  let timer = null;
  S.input.keyboard.on('keydown', keyDown);
  S.input.keyboard.on('keyup', keyUp);
  S.events.on('update', upd);
  root.once('destroy', () => {
    S.input.keyboard.off('keydown', keyDown);
    S.input.keyboard.off('keyup', keyUp);
    S.events.off('update', upd);
    if (timer) timer.remove(false);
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
  const fresh = () => { if (E.layer) E.layer.destroy(true); E.layer = S.add.container(0, 0); root.add(E.layer); E.feed = null; };

  const end = (won, why, quit) => {
    if (E.ended) return;
    E.over = true; E.ended = true; E.tick = null; E.key = null;
    if (quit) { onEnd(false); return; }
    sfx.play(won ? 'phase' : 'bad');
    timer = S.time.delayedCall(800, () => {
      if (!E.layer || !E.layer.active) return;
      fresh();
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
    });
  };

  const start = () => {
    fresh();
    Object.assign(E, { over: false, ended: false, tick: null, key: null, keyUp: null, endKey: null, peek: null, act: null });
    E.t(MID, 50, g.goal, 12, DIM, { ox: 0.5 });
    E.feed = E.t(MID, 212, '', 12, INK, { ox: 0.5, wrap: 388, align: 'center' });
    E.add(button(S, R - 36, 28, 40, 12, 'Quit', () => { if (!E.over) end(false, '', true); }, { size: 10 }));
    g.run(E);
  };
  start();
  return E;
}

// a little ship, painted in gameart.js: its waterline sits 8 below (x, y); `left` turns it to face left
function ship(E, x, y, kind, left) {
  const S = E.S, c = E.add(S.add.container(x, y));
  c.add(S.add.image(0, 8, 'c16_g_ship_' + kind).setOrigin(0.5, 34 / 46).setFlipX(!!left));
  return c;
}

// ---------------------------------------------------------------- 1. the monsoon

const PORTS = [
  { name: 'Arab zone', good: 'glass and carpets', x: 92, col: 0xe8a02c },
  { name: 'India', good: 'cotton', x: MID, col: 0xc4623a },
  { name: 'China', good: 'silk and porcelain', x: 380, col: 0x3c8a6a },
];

const monsoon = {
  goal: 'Sell 7 cargoes before the year ends. Dodge the storms',
  learn: [
    'Asian trade had three zones: Arab in the west, India in the middle, China in the east',
    'Sailors timed their voyages by the seasonal monsoon winds',
    'No one power ruled this trade, and it was mostly peaceful',
  ],
  run(E) {
    const S = E.S, NEED = 7, SEASONS = 16;
    paintGameArt(S);
    E.add(S.add.image(L - 4, TOP, 'c16_g_monsoon_sea').setOrigin(0));
    const swell = E.add(S.add.tileSprite(L - 4, TOP + 44, R - L + 8, BOT - TOP - 44, 'c16_g_swell').setOrigin(0).setAlpha(0.55));
    const clouds = [0, 1, 2].map(i => E.add(S.add.image(L + i * 150, TOP + 6 + i * 7, 'c16_g_cloud').setAlpha(0.5 - i * 0.08)));
    const want = i => [0, 1, 2].filter(k => k !== i)[Math.floor(Math.random() * 2)];
    let at = 1, goal = 1, x = PORTS[1].x, cargo = -1, done = 0, hull = 3, wind = 1, left = 7, season = 0, warned = false;
    const wants = [want(0), want(1), want(2)];
    const cards = PORTS.map((p, i) => {
      E.add(S.add.image(p.x, 178, ['c16_g_isle_arab', 'c16_g_isle_india', 'c16_g_isle_china'][i]).setOrigin(0.5, 46 / 64));
      E.add(S.add.image(p.x, 82, 'c16_g_bubble').setOrigin(0.5, 0));
      E.t(p.x, 184, p.name, 12, INK, { ox: 0.5 }).setStroke('#2a1a10', 3);
      E.t(p.x, 196, 'sells ' + p.good, 12, GOLD, { ox: 0.5 }).setStroke('#2a1a10', 3);
      const w = E.t(p.x, 85, '', 12, INK, { ox: 0.5, wrap: 92, align: 'center' });
      E.add(S.add.rectangle(p.x, 160, 104, 92, 0, 0).setInteractive({ useHandCursor: true })).on('pointerdown', () => press(i));
      return w;
    });
    const vane = E.t(MID, 66, '', 12, INK, { ox: 0.5 }).setStroke('#101828', 3);
    const score = E.t(L, 68, '', 12, GOLD).setStroke('#101828', 3), hp = E.t(R, 68, '', 12, '#ffb0a0', { ox: 1 }).setStroke('#101828', 3);
    const boat = ship(E, x, 144, 'trader');
    const foam = Array.from({ length: 12 }, () => E.add(S.add.image(0, 0, 'c16_g_foam').setAlpha(0))); let wakeT = 0, wi = 0, storm = 0;
    const dim = E.add(S.add.rectangle(L - 4, TOP, R - L + 8, BOT - TOP, 0x0a1a2a, 0).setOrigin(0));
    const rain = E.add(S.add.tileSprite(L - 4, TOP, R - L + 8, BOT - TOP, 'c16_rain').setOrigin(0).setAlpha(0));
    const flash = E.add(S.add.rectangle(L - 4, TOP, R - L + 8, BOT - TOP, 0xe8f4ff, 0).setOrigin(0));
    const load = E.t(x, 156, '', 12, GOLD, { ox: 0.5 }).setStroke('#101828', 3);
    const streaks = [];
    for (let i = 0; i < 14; i++) streaks.push(E.add(S.add.rectangle(L + (i * 61) % (R - L), 126 + (i * 29) % 38, 14, 1, 0xffffff, 0.32)));
    const show = () => {
      vane.setText(wind > 0 ? 'WIND >>> to China' : '<<< WIND to the west');
      score.setText(`Cargoes ${done}/${NEED}  Seasons left ${SEASONS - season}`); hp.setText('Hull ' + hull);
      cards.forEach((c, i) => c.setText('wants ' + PORTS[wants[i]].good).setColor(cargo === wants[i] ? GOOD : INK));
      load.setText(cargo < 0 ? 'empty hold' : PORTS[cargo].good);
    };
    const docked = () => at >= 0;
    // pick a port: sail to it, or load there if you are already in it
    const press = i => {
      if (E.over) return;
      if (docked() && i === at) {
        if (cargo === at) return E.say('That cargo is already aboard.');
        cargo = at; sfx.play('pickup'); E.say(`Loaded ${PORTS[at].good}. Now find a port that wants it.`, GOLD); show();
      } else { goal = i; at = -1; sfx.play('select'); }
    };
    const arrive = i => {
      at = i;
      if (cargo === wants[i]) {
        done++; cargo = -1; wants[i] = want(i); sfx.play('phase'); E.pop(PORTS[i].x + 40, 128, 'Sold!', GOOD);
        show();
        if (done >= NEED) return E.win('Seven cargoes across three zones, all without a war.');
      }
      E.say(`In port at ${PORTS[i].name}. Press Space to load ${PORTS[i].good}.`);
      show();
    };
    E.key = code => {
      if (code === 'ArrowLeft' || code === 'KeyA') press(clamp((docked() ? at : goal) - 1, 0, 2));
      else if (code === 'ArrowRight' || code === 'KeyD') press(clamp((docked() ? at : goal) + 1, 0, 2));
      else if ((code === 'Space' || code === 'ArrowUp' || code === 'KeyW') && docked()) press(at);
    };
    E.tick = dt => {
      left -= dt;
      if (left < 2 && !warned) { warned = true; sfx.play('bad'); E.say('The season is turning! Get into a port before the storm.', BAD); }
      if (left <= 0) {
        if (!docked()) {
          hull--; S.cameras.main.shake(250, 0.008); E.pop(x, 120, 'Storm hit!', BAD);
          if (hull <= 0) { show(); return E.lose('Three storms caught you at sea. Wait in port when the season turns.'); }
        }
        if (++season >= SEASONS) { show(); return E.lose('The trading year is over and your hold is still not sold.'); }
        wind = -wind; left = Math.max(4.6, 7 - season * 0.3); warned = false; show();
      }
      if (!docked()) {
        const d = Math.sign(PORTS[goal].x - x) || 1, speed = d === wind ? 105 : 26;
        x += d * speed * dt;
        boat.setScale(d < 0 ? -1 : 1, 1);
        if ((PORTS[goal].x - x) * d <= 0) { x = PORTS[goal].x; arrive(goal); }
        else if (d !== wind && !warned) E.say('Sailing against the monsoon is slow. Turn back, or wait in port.', DIM);
      }
      boat.setPosition(x, 144 + Math.sin(left * 5) * (left < 2 ? 3 : 1)).setAngle(Math.sin(left * 4) * (left < 2 ? 4 : 1.2));
      load.setPosition(x, 156);
      // a foam wake behind a moving boat, drifting clouds and swell, and the storm closing in
      if (!docked()) { wakeT -= dt; if (wakeT <= 0) { wakeT = 0.07; const f = foam[wi++ % foam.length], back = boat.scaleX < 0 ? 1 : -1; f.setPosition(x + back * 19, 152 + rand(-1, 2)).setAlpha(0.8).setScale(1); S.tweens.add({ targets: f, alpha: 0, scaleX: 2.4, duration: 650 }); } }
      for (const [i, cl] of clouds.entries()) { cl.x += wind * dt * (5 + i * 3); if (cl.x > R + 60) cl.x = L - 60; if (cl.x < L - 60) cl.x = R + 60; }
      swell.tilePositionX -= wind * dt * 12; swell.tilePositionY += dt * 2;
      storm += ((left < 2 ? 1 : 0) - storm) * Math.min(1, dt * 3);
      dim.setAlpha(storm * 0.32); rain.setAlpha(storm * 0.5); rain.tilePositionY -= 260 * dt; rain.tilePositionX += 70 * dt;
      if (storm > 0.5 && Math.random() < dt * 1.3) { flash.setAlpha(0.55); S.tweens.add({ targets: flash, alpha: 0, duration: 260 }); }
      vane.setColor(left < 2 ? BAD : INK);
      for (const s of streaks) { s.x += wind * (left < 2 ? 190 : 80) * dt; if (s.x > R - 8) s.x = L + 6; if (s.x < L + 6) s.x = R - 8; }
    };
    E.say('Left and right, or click a port, to sail. Space loads cargo.');
    show();
    E.peek = () => ({ at, goal, x, cargo, wants: wants.slice(), wind, left, done, hull });
    // the robot only ever sails with the wind, and only if it can make port in time
    E.act = () => {
      if (!docked()) return;
      const ok = i => i >= 0 && Math.sign(PORTS[i].x - x) === wind && Math.abs(PORTS[i].x - x) / 105 < left - 0.3;
      const buyer = wants.findIndex((w, i) => w === cargo && i !== at);
      if (buyer >= 0) { if (ok(buyer)) press(buyer); }
      else if (cargo !== at && wants.includes(at)) press(at);
      else press([0, 1, 2].find(i => ok(i) && wants.includes(i)) ?? at);
    };
  },
};

// ---------------------------------------------------------------- 2. the monopoly

// the first is ours
const ISLES = [[92, 127, true], [112, 180, false], [216, 134, false], [276, 182, false], [328, 114, false], [386, 164, false]];

const monopoly = {
  goal: 'Hold the Dutch spice price until the fleet sails home',
  learn: [
    'The Dutch held a monopoly on cloves, nutmeg and mace',
    'They uprooted spice plants on islands they did not control',
    'Later they relied on fees for carrying goods between Asian ports',
  ],
  run(E) {
    const S = E.S, TIME = 50;
    paintMonopolyArt(S);
    paintSea(S, ISLES);
    const img = (x, y, key) => E.add(S.add.image(x, y, key));
    img(SEA.x, SEA.y, 'c16_mono_sea').setOrigin(0);
    const glints = Array.from({ length: 9 }, () => img(0, 0, 'c16_mono_glint').setAlpha(0));
    let price = 70, time = TIME, next = 0.4, sx = 164, sy = 148, tx = sx, ty = sy, clockT = 0, wake = 0, puff = 0;
    const isles = ISLES.map(([x, y, ours], n) => {
      // foam breathing at the waterline, under the island
      const foam = E.add(S.add.ellipse(x, y + 5, 68, 25).setStrokeStyle(1, 0xd8fcf0, 0.75));
      S.tweens.add({ targets: foam, scaleX: 1.09, scaleY: 1.14, alpha: 0.1, duration: 1500, delay: n * 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      img(x, y, ours ? 'c16_mono_fort' : 'c16_mono_isle' + (n % 3)).setOrigin(0.5, ours ? 41 / 62 : 31 / 52);
      let flag = null;
      if (ours) {
        flag = img(x + 1, y - 30, 'c16_mono_flag0').setOrigin(0.1, 1);
        E.t(x - 18, y + 13, 'Ours', 12, GOLD, { ox: 0.5 }).setStroke('#101828', 3);
      }
      const plant = E.add(S.add.container(x, y + 5).setVisible(false));
      const tree = S.add.image(0, 0, 'c16_mono_tree0').setOrigin(0.5, 33 / 36);
      const gauge = S.add.rectangle(0, 7, 34, 6, 0x120a18).setStrokeStyle(1, 0xffe6a0);
      const bar = S.add.rectangle(-15, 7, 30, 3, 0xffd75e).setOrigin(0, 0.5);
      plant.add([tree, gauge, bar]);
      // the rival who will buy this tree's crop, closing in as it ripens
      const rival = img(x, y, 'c16_mono_rival').setVisible(false);
      const i = { x, y, ours, plant, tree, bar, rival, flag, grow: -1, pull: 0 };
      if (!ours) E.add(S.add.rectangle(x, y - 6, 66, 44, 0, 0).setInteractive({ useHandCursor: true })).on('pointerdown', () => { tx = x; ty = y + 12; });
      return i;
    });
    const foams = Array.from({ length: 14 }, () => img(0, 0, 'c16_mono_foam').setAlpha(0));
    const shade = E.add(S.add.ellipse(sx + 4, sy + 9, 40, 9, 0x04101c, 0.45));
    const boat = img(sx, sy, 'c16_mono_ship').setOrigin(0.5, 34 / 42);
    const bits = Array.from({ length: 18 }, () => img(0, 0, 'c16_mono_bit').setVisible(false));
    let bit = 0;
    // leaves and earth flying as a plant comes up
    const spray = (x, y) => {
      for (let k = 0; k < 9; k++) {
        const p = bits[bit++ % bits.length].setPosition(x, y - 8).setVisible(true).setAlpha(1).setTint([0x6ac050, 0x8a5a34, 0xe8343c][k % 3]);
        S.tweens.add({ targets: p, x: x + rand(-26, 26), y: y + rand(-26, 6), alpha: 0, angle: rand(-180, 180), duration: 600, ease: 'Quad.easeOut' });
      }
    };
    // the price gauge and the fleet's clock sit on the wooden shelf
    E.t(L + 4, 63, 'Price', 12, GOLD);
    E.add(S.add.rectangle(L + 38, 70, 100, 9, 0x120a18).setOrigin(0, 0.5).setStrokeStyle(1, 0xc89848));
    const meter = E.add(S.add.rectangle(L + 39, 70, 84, 7, 0x8ade6a).setOrigin(0, 0.5));
    E.add(S.add.rectangle(L + 39, 68, 98, 1, 0xffffff, 0.3).setOrigin(0));
    const coin = img(L + 148, 70, 'c16_mono_coin');
    const clock = E.t(R - 3, 63, '', 12, INK, { ox: 1 });
    const held = {};
    E.key = code => { held[code] = true; };
    E.keyUp = code => { held[code] = false; };
    const axis = (a, b) => (held[a] ? 1 : 0) - (held[b] ? 1 : 0);
    E.tick = dt => {
      time -= dt; next -= dt; clockT += dt;
      const age = 1 - time / TIME;
      if (next <= 0) {
        const free = isles.filter(i => !i.ours && i.grow < 0);
        if (free.length) { const i = free[Math.floor(Math.random() * free.length)]; i.grow = 0; i.pull = 0; i.plant.setVisible(true); }
        next = 2.5 - age * 1.5;
      }
      const kx = clamp(axis('ArrowRight', 'ArrowLeft') + axis('KeyD', 'KeyA'), -1, 1), ky = clamp(axis('ArrowDown', 'ArrowUp') + axis('KeyS', 'KeyW'), -1, 1);
      if (kx || ky) { tx = clamp(sx + kx * 14, L + 22, R - 22); ty = clamp(sy + ky * 14, TOP + 46, BOT - 8); }
      const d = Math.hypot(tx - sx, ty - sy), moving = d > 1;
      if (moving) { const m = Math.min(d, 118 * dt); boat.setFlipX(tx < sx - 0.5); sx += (tx - sx) / d * m; sy += (ty - sy) / d * m; }
      const bob = Math.round(Math.sin(clockT * 3) * 1.2);
      boat.setPosition(Math.round(sx), Math.round(sy) + bob).setAngle(Math.sin(clockT * 2.2) * 2);
      shade.setPosition(sx + 4, sy + 7);
      puff -= dt;
      if (moving && puff <= 0) {
        puff = 0.06;
        const f = foams[wake++ % foams.length].setPosition(sx + (boat.flipX ? 17 : -17) + rand(-2, 2), sy + 4 + rand(-2, 3)).setAlpha(0.9).setScale(1);
        S.tweens.add({ targets: f, alpha: 0, scale: 2, duration: 650 });
      }
      glints.forEach((g, n) => {
        const t = clockT * 0.8 + n * 0.73, beat = Math.floor(t), phase = t - beat;
        g.setPosition(SEA.x + 8 + (beat * 97 + n * 61) % (SEA.w - 16), SEA.y + 26 + (beat * 53 + n * 29) % (SEA.h - 36)).setAlpha(Math.max(0, Math.sin(phase * Math.PI) - 0.4));
      });
      for (const i of isles) {
        if (i.flag) i.flag.setTexture('c16_mono_flag' + (Math.floor(clockT * 3) % 2));
        if (i.grow < 0) continue;
        if (Math.hypot(i.x - sx, i.y + 8 - sy) < 24) {
          i.pull += dt;
          i.tree.setAngle(Math.sin(i.pull * 40) * 12);
          if (i.pull > 0.5) { i.grow = -1; i.plant.setVisible(false); i.tree.setAngle(0); i.rival.setVisible(false); spray(i.x, i.y); price = Math.min(100, price + 4); sfx.play('pickup'); E.pop(i.x, i.y - 28, 'Uprooted', GOOD); }
          continue;
        }
        i.pull = 0; i.tree.setAngle(0);
        i.grow += dt / (8.5 - age * 3);
        i.bar.width = 30 * Math.min(1, i.grow);
        i.bar.setFillStyle(i.grow > 0.7 ? 0xff6a5a : 0xffd75e);
        i.tree.setTexture('c16_mono_tree' + (i.grow > 0.7 ? 2 : i.grow > 0.3 ? 1 : 0));
        const near = clamp((i.grow - 0.5) / 0.5, 0, 1), side = i.x > MID ? 1 : -1;
        i.rival.setVisible(near > 0).setFlipX(side > 0).setAlpha(Math.min(1, near * 4))
          .setPosition(Math.round(clamp(i.x + side * (66 - near * 30), SEA.x + 18, SEA.x + SEA.w - 18)), i.y + 8 + bob);
        if (i.grow >= 1) {
          i.grow = -1; i.plant.setVisible(false); price -= 14; sfx.play('bad');
          S.tweens.add({ targets: i.rival, x: clamp(i.x + side * 80, SEA.x + 18, SEA.x + SEA.w - 18), alpha: 0, duration: 800 });
          E.pop(i.x, i.y - 28, 'Sold by a rival', BAD); E.say('More spice reached the market, so your price fell.', BAD);
        }
      }
      meter.width = Math.max(0, price * 0.98);
      meter.setFillStyle(price < 30 ? 0xff6a5a : price < 50 ? 0xffb347 : 0x8ade6a);
      coin.setScale(price < 30 ? 1 + Math.abs(Math.sin(clockT * 8)) * 0.25 : 1);
      clock.setText('Fleet sails in ' + Math.ceil(Math.max(0, time)));
      if (price <= 0) E.lose('Spice flooded the market and your price collapsed.');
      else if (time <= 0) E.win('The price held. The islanders paid for it with their plants.');
    };
    E.say('Arrows, WASD or click an island. Stay there to uproot its plant.');
    E.peek = () => ({ price, time, x: sx, y: sy, plants: isles.filter(i => i.grow >= 0).map(i => ({ x: i.x, y: i.y, grow: i.grow })) });
    E.act = () => { const i = isles.filter(p => p.grow >= 0).sort((a, b) => b.grow - a.grow)[0]; if (i) { tx = i.x; ty = i.y + 12; } };
  },
};

// ---------------------------------------------------------------- 3. the harbor gate

const FLAGS = {
  dutch: ['Dutch ship', 'to'], chinese: ['Chinese junk', 'town'], portuguese: ['Portuguese ship', 'away'],
  spanish: ['Spanish ship', 'away'], english: ['English ship', 'away'], japanese: ['Japanese ship\nheading out', 'away'],
  books: ['Dutch ship with\nWestern books', 'away'],
};
const WHY = {
  dutch: 'The Dutch may still trade, but only from Deshima.',
  chinese: 'Chinese ships may still trade at Nagasaki.',
  portuguese: 'The Portuguese are shut out of Japan.',
  spanish: 'The Spanish are shut out of Japan.',
  english: 'The English gave up this trade. They have no place here.',
  japanese: 'Japanese ships may no longer sail overseas.',
  books: 'Western books are banned, so Christian ideas stay out.',
};
// every kind comes up, and the book carriers only once you know the rules
const EARLY = ['dutch', 'chinese', 'portuguese', 'dutch', 'japanese', 'chinese'];
const LATE = ['spanish', 'books', 'english', 'dutch', 'chinese', 'japanese', 'books', 'portuguese'];
const WAYS = { to: ['1 Deshima', 92], town: ['2 Town dock', 135], away: ['3 Turn back', 178] };

const harbor = {
  goal: 'Send 14 ships where the law says. 3 mistakes and you fail',
  learn: [
    'By the 1640s only Dutch and Chinese ships traded, and only at Nagasaki',
    'The Dutch were confined to Deshima, an island in the bay',
    'Japanese ships were kept home, and Western books were banned',
  ],
  run(E) {
    const S = E.S, GATE = 190;
    paintGameArt(S);
    E.add(S.add.image(L - 4, TOP, 'c16_g_harbor_sea').setOrigin(0));
    E.add(S.add.image(GATE, TOP + 12, 'c16_g_boom').setOrigin(0.5, 0));
    for (const gy of [TOP + 21, TOP + 137]) { const glow = E.add(S.add.ellipse(GATE, gy, 18, 18, 0xffb860, 0.22)); S.tweens.add({ targets: glow, alpha: 0.05, scale: 1.25, duration: 700 + gy * 3, yoyo: true, repeat: -1 }); }
    for (const [way, [label, y]] of Object.entries(WAYS)) E.add(button(S, L, y - 9, 92, 18, label, () => send(way), { size: 10 }));
    const mix = list => list.map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    const order = mix(EARLY).concat(mix(LATE));
    const ships = [];
    let next = 0, spawned = 0, sent = 0, wrong = 0;
    const score = E.t(MID, 68, '', 12, GOLD, { ox: 0.5 }).setStroke('#101828', 3), bad = E.t(R, 68, '', 12, '#ffb0a0', { ox: 1 }).setStroke('#101828', 3);
    const show = () => { score.setText(`Ships ${sent}/${order.length}`); bad.setText('Mistakes ' + wrong + '/3'); };
    const spawn = () => {
      const kind = order[spawned++];
      const x = R - 30, c = ship(E, x, 134 + rand(-8, 8), kind === 'books' ? 'dutch' : kind, true);
      c.bob = S.tweens.add({ targets: c, y: c.y + 1.6, angle: { from: -1.4, to: 1.4 }, duration: 900 + rand(0, 400), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (kind === 'books') c.add([S.add.rectangle(2, -4, 11, 8, 0xa8743f).setStrokeStyle(1, 0x1a0c10), S.add.rectangle(2, -5, 7, 4, 0xc8262c)]);
      c.add(txt(S, 0, 13, FLAGS[kind][0], { size: 12, spacing: -2, color: INK, ox: 0.5, align: 'center' }).setStroke('#101828', 3));
      ships.push({ kind, c, x });
    };
    const judge = (s, way) => {
      const right = FLAGS[s.kind][1] === way;
      sent++;
      if (right) { sfx.play('pickup'); E.pop(s.x, 100, 'Correct', GOOD); E.say(WHY[s.kind], GOOD); }
      else { wrong++; sfx.play('bad'); E.pop(s.x, 100, 'Wrong', BAD); E.say(WHY[s.kind], BAD); }
      if (s.c.bob) s.c.bob.stop();
      S.tweens.add({ targets: s.c, x: way === 'away' ? R - 20 : 150, y: way ? WAYS[way][1] : 134, alpha: 0, duration: 800, onComplete: () => s.c.destroy() });
      show();
      if (wrong >= 3) E.lose('The shogun needs a sharper eye at this gate.');
      else if (sent >= order.length) E.win('The bay is in order. The door stays almost shut.');
    };
    const send = way => { if (E.over) return; const s = ships.shift(); if (s) judge(s, way); };
    E.key = code => {
      if (code === 'Digit1' || code === 'ArrowUp' || code === 'KeyW') send('to');
      else if (code === 'Digit2' || code === 'ArrowLeft' || code === 'KeyA') send('town');
      else if (code === 'Digit3' || code === 'ArrowDown' || code === 'KeyS') send('away');
    };
    E.tick = dt => {
      next -= dt;
      const speed = 30 + spawned * 2.2;
      if (next <= 0 && spawned < order.length && (!ships.length || ships[ships.length - 1].x < R - 120)) { spawn(); next = Math.max(1.3, 3 - spawned * 0.12); }
      for (const s of ships) { s.x -= speed * dt; s.c.x = s.x; }
      if (ships.length && ships[0].x <= GATE) judge(ships.shift(), null);
    };
    E.say('Dutch to Deshima. Chinese to the town. Turn the others back.');
    show();
    E.peek = () => ({ sent, wrong, front: ships[0] && { kind: ships[0].kind, x: ships[0].x, way: FLAGS[ships[0].kind][1] } });
    E.act = () => { if (ships[0]) send(FLAGS[ships[0].kind][1]); };
  },
};

export const GAMES = { zones: monsoon, sail: monopoly, harbor };
