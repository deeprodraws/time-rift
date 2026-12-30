// Learning minigames. One engine, six kinds of game, and every one of them is
// won by knowing the chapter, not by fast fingers alone:
//
//   sort    cards fall toward 2 or 3 bins. Send each one to the right bin.
//   lanes   a runner. Items rush at you down 3 lanes. Catch the ones that fit
//           the order at the top and dodge the rest. Letting a right one go by
//           costs a heart too. The order changes each wave.
//   order   rebuild a chain of events or a process, step by step.
//   match   link each thing on the left to its partner on the right.
//   spot    four cards, one does not belong. Find it before time runs out.
//   decide  make the choices a ruler or a merchant faced. Each choice moves
//           the meters the way the textbook says it did. Keep them all alive.
//
// Every game has 3 hearts, a streak multiplier, a score, a star rating and a
// one-line "why" after every mistake. The end card lists what you learned.
//
// Use:  playLearn(scene, root, spec, won => ...)
//   root is a container that already has the dim layer, the frame and a title
//   (WorldScene.panel or the chapter 1 panel). The game draws inside
//   x 44-436, y 48-242 and cleans itself up when root is destroyed.
// The spec format for each kind is at the top of each game function below.

import { W, H } from '../config.js';
import { txt, button, burst } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { shuffle, clamp } from '../core/util.js';
import { laneScene, SCENE_LANES, SCENE_LANE_H } from '../fight/lanescene.js';
import { progressHook } from '../progress/hooks.js';
import { partyFor, playParty } from './party/index.js';

const C = {
  ink: '#f3ecdc', gold: '#ffd75e', soft: '#c9b8ff', good: '#7ad65a', bad: '#ff8a8a', dim: '#9c96c8',
  card: 0x2a2038, cardEdge: 0xe8b84a, goodN: 0x5aa84a, badN: 0xc84a4a, line: 0x8a84b8,
};
const BIN_COLS = [0x6fa8ff, 0xf2a65b, 0x7ad65a];

const L = 48, R = 432, MID = (L + R) / 2, TOP = 80, BOT = 214;

// time to read a reason
const readMs = s => clamp(1200 + String(s).length * 50, 3000, 7000);

// Most kinds are played as an arcade game now (src/minigames/party/), alone or with
// the friends in your room. The cards below stay as the slow version: it is offered
// after a loss, and `card: true` in a spec keeps a quiz on cards.
export function playLearn(S, root, spec, onEnd, o = {}) {
  if (!o.cards && partyFor(spec)) return playParty(S, root, spec, onEnd, GAMES[spec.mode] && (() => playLearn(S, root, spec, onEnd, { cards: true })));      // the newest games have no card version
  const E = {
    S, root, spec, over: false, hearts: spec.hearts || 3, score: 0, streak: 0, best: 0,
    mistakes: 0, right: 0, layer: null, keys: [], ticks: [], timers: [],
  };
  window.__learn = E;    // for the test robot

  const keyFn = e => { if (E.skip && !E.over) E.skip(); else if (!E.over && E.key) E.key(e.code, e); else if (E.endKey) E.endKey(e.code); };
  S.input.keyboard.on('keydown', keyFn);
  const clickFn = () => { if (E.skip && !E.over) E.skip(); };
  S.input.on('pointerdown', clickFn);
  const upd = (time, delta) => { if (E.tick && !E.over) E.tick(Math.min(delta, 50)); };
  S.events.on('update', upd);
  const cleanup = () => {
    S.input.keyboard.off('keydown', keyFn);
    S.input.off('pointerdown', clickFn);
    S.events.off('update', upd);
    E.timers.forEach(t => t.remove(false));
    if (window.__learn === E) window.__learn = null;
  };
  root.once('destroy', cleanup);

  E.add = o => { E.layer.add(o); return o; };
  E.t = (x, y, s, size = 14, color = C.ink, o = {}) => E.add(txt(S, x, y, s, { size, color, ...o }));
  E.later = (ms, fn) => { const t = S.time.delayedCall(ms, () => { if (E.layer && E.layer.active) fn(); }); E.timers.push(t); return t; };

  E.start = () => {
    if (E.layer) E.layer.destroy(true);
    E.layer = S.add.container(0, 0);
    root.add(E.layer);
    Object.assign(E, { over: false, ended: false, hearts: spec.hearts || 3, score: 0, streak: 0, best: 0, mistakes: 0, right: 0, holdUntil: 0, skip: null, tick: null, key: null, endKey: null, peek: null, act: null });
    E.goal = E.t(MID, 50, spec.goal || '', 12, C.soft, { ox: 0.5, wrap: 300, align: 'center' });
    E.heartIcons = [];
    for (let i = 0; i < E.hearts; i++) {
      const hx = L + 6 + i * 13;
      E.heartIcons.push(E.add(S.add.star(hx, 70, 4, 2, 5.5, 0xff5a6a).setStrokeStyle(1, 0x5a1020)));
    }
    E.scoreText = E.t(R - 2, 64, '', 12, C.gold, { ox: 1 });
    // a dark plate under the message, so it reads over any painted backdrop frame
    E.feedBg = E.add(S.add.rectangle(MID, 216, 1, 1, 0x140f1c, 0.92).setOrigin(0.5, 0).setVisible(false));
    E.feed = E.t(MID, 217, '', 12, C.ink, { ox: 0.5, wrap: 388, align: 'center' });
    const quit = button(S, R - 36, 28, 40, 12, 'Quit', () => { if (!E.over) end(false, true); }, { size: 10 });
    E.add(quit);
    showScore();
    GAMES[spec.mode](E);
  };

  const showScore = () => E.scoreText.setText(`Score ${E.score}` + (E.streak >= 2 ? `   x${mult()}` : ''));
  const mult = () => 1 + Math.min(3, Math.floor(E.streak / 2));

  // A right answer: points, streak, a little burst.
  E.good = (x, y, why) => {
    E.right++; E.streak++; E.best = Math.max(E.best, E.streak);
    const pts = 10 * mult();
    E.score += pts;
    sfx.play(E.streak > 0 && E.streak % 4 === 0 ? 'pickup' : 'ok');
    if (x != null) {
      burst(S, x, y, 0xffd75e, 8, 22);
      const f = txt(S, x, y - 6, `+${pts}`, { ox: 0.5, oy: 0.5, size: 12, color: C.gold }).setDepth(460);
      S.tweens.add({ targets: f, y: y - 22, alpha: 0, duration: 700, onComplete: () => f.destroy() });
    }
    if (why) E.say(why, C.good);
    showScore();
  };
  // A mistake: a heart, the reason, and maybe the end.
  E.bad = (why) => {
    E.mistakes++; E.streak = 0; E.hearts--;
    sfx.play('bad');
    S.cameras.main.shake(140, 0.004);
    const h = E.heartIcons[E.hearts];
    if (h) S.tweens.add({ targets: h, scale: 0, duration: 250 });
    if (why) E.say(why, C.bad);
    showScore();
    if (E.hearts <= 0) { E.over = true; E.later(why ? Math.min(4500, readMs(why)) : 3200, () => end(false)); return false; }
    return true;
  };
  // The feed line shrinks a little for a long reason so it stays inside the frame.
  E.say = (s, col = C.ink) => {
    // a quick right answer does not wipe the reason for a mistake before it is read
    if (col === C.good && S.time.now < E.holdUntil) return;
    E.holdUntil = col === C.bad ? S.time.now + readMs(s) : 0;
    let size = 12;
    E.feed.setFontSize(size).setText(s).setColor(col);
    while (E.feed.height > 27 && size > 9) E.feed.setFontSize(--size);
    E.feedBg.setSize(E.feed.width + 10, E.feed.height + 2).setOrigin(0.5, 0).setVisible(!!s);
  };
  // Time to read a reason, but never a wait you are stuck in: once it has been up
  // for a moment, any key or click goes on.
  E.readOn = (ms, fn) => {
    let went = false;
    const tip = E.t(MID, 64, '', 12, C.gold, { ox: 0.5 });
    const go = () => { if (went) return; went = true; E.skip = null; if (tip.active) tip.destroy(); fn(); };
    E.later(450, () => { if (went) return; E.skip = go; tip.setText('SPACE or click: next'); });
    E.later(ms, go);
  };
  E.win = () => E.later(500, () => end(true));

  // The end card: stars, score and what you learned. Then Continue (or Try again).
  const end = (won, quit) => {
    if (E.over && E.ended) return;
    E.over = true; E.ended = true; E.tick = null; E.key = null;
    if (quit) { onEnd(false); return; }
    E.layer.destroy(true);
    E.layer = S.add.container(0, 0);
    root.add(E.layer);
    sfx.play(won ? 'phase' : 'bad');
    progressHook('learn', S, { spec, won, stars: won ? (E.mistakes === 0 ? 3 : E.mistakes === 1 ? 2 : 1) : 0, cls: S.myCls });
    E.t(MID, 54, won ? 'Done!' : 'Out of hearts', 16, won ? C.gold : C.bad, { ox: 0.5 });
    if (won) {
      const stars = E.mistakes === 0 ? 3 : E.mistakes === 1 ? 2 : 1;
      for (let i = 0; i < 3; i++) {
        const st = E.add(S.add.star(MID - 24 + i * 24, 82, 5, 4, 9, i < stars ? 0xffd75e : 0x3a3450).setStrokeStyle(1, 0x8a6a20).setScale(0));
        S.tweens.add({ targets: st, scale: 1, delay: 150 * i, duration: 260, ease: 'Back.easeOut' });
      }
      E.t(MID, 96, `Score ${E.score}    Best streak ${E.best}`, 12, C.ink, { ox: 0.5 });
    } else {
      E.t(MID, 78, 'Every mistake showed you the reason. Have another go.', 12, C.ink, { ox: 0.5, wrap: 360, align: 'center' });
    }
    const learn = (spec.learn || []).slice(0, 3);
    if (learn.length) {
      // a lighter plate with gold bullets, so the lesson stands out from the stars
      const plate = E.add(S.add.rectangle(MID, 111, R - L - 4, 100, 0x2a2048, 0.85).setOrigin(0.5, 0).setStrokeStyle(1, 0x7a5fc0));
      E.t(MID, 116, 'What you just learned', 12, C.gold, { ox: 0.5 });
      let y = 132;
      learn.forEach(s => {
        E.add(S.add.rectangle(L + 12, y + 6, 4, 4, 0xffd75e).setAngle(45));
        const t = E.t(L + 22, y, s, 12, C.ink, { wrap: R - L - 40 }); y += t.height + 4;
      });
      plate.setSize(R - L - 4, Math.max(40, y - 108));
    }
    const go = () => { E.endKey = null; onEnd(won); };
    const again = () => { E.endKey = null; E.start(); };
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

  E.finish = end;
  E.start();
  return E;
}

// A card: a box and wrapped text, centred on (x, y).
function card(E, x, y, w, h, str, o = {}) {
  const S = E.S;
  const c = S.add.container(x, y);
  const box = S.add.rectangle(0, 0, w, h, o.fill ?? C.card).setStrokeStyle(1, o.edge ?? C.cardEdge);
  const pad = o.pad || 6;   // room left free at the sides, for a corner number
  const t = txt(S, 0, 0, str, { ox: 0.5, oy: 0.5, size: o.size || 12, color: o.color || C.ink, wrap: w - pad, align: 'center' });
  let size = o.size || 12;
  while ((t.height > h - 2 || t.width > w - pad + 2) && size > 9) t.setFontSize(--size);
  c.add([box, t]);
  c.box = box; c.label = t;
  // Change the card's shape and set the words again to suit it. Never scale a
  // card by different amounts across and down: that squashes the letters.
  c.fit = (nw, nh) => {
    box.setSize(nw, nh);
    let s = o.size || 12;
    t.setWordWrapWidth(nw - pad).setFontSize(s);
    while ((t.height > nh - 2 || t.width > nw - pad + 2) && s > 9) t.setFontSize(--s);
  };
  E.add(c);
  return c;
}
const tap = (obj, fn) => obj.setInteractive({ useHandCursor: true }).on('pointerdown', fn);
const balanced = (items, nBins, count) => {
  const per = Math.ceil(count / nBins), out = [];
  for (let b = 0; b < nBins; b++) out.push(...shuffle(items.filter(i => i.b === b)).slice(0, per));
  return shuffle(out).slice(0, count);
};

const GAMES = {
  // ------------------------------------------------------------------ sort
  // { mode:'sort', goal, bins:['A','B'(,'C')], items:[{t, b, why}], count:10, speed:14, learn:[...] }
  sort(E) {
    const { S, spec } = E;
    const n = spec.bins.length;
    const bw = (R - L - (n - 1) * 8) / n;
    // Cards drop from just under the goal all the way to the bins, slowly
    // enough to read: about 10 s for the first card, never under 7 s.
    const BIN_Y = 180, BIN_H = 34, START_Y = 84, CARD_W = 220, CARD_H = 34;
    const END_Y = BIN_Y - CARD_H / 2 - 2;
    const bins = spec.bins.map((name, i) => {
      const x = L + i * (bw + 8);
      const r = E.add(S.add.rectangle(x, BIN_Y, bw, BIN_H, BIN_COLS[i], 0.2).setOrigin(0).setStrokeStyle(1, BIN_COLS[i]));
      const keyName = n === 2 ? ['<', '>'][i] : ['1', '2', '3'][i];
      const label = E.t(x + bw / 2, BIN_Y + BIN_H / 2, name, 12, C.ink, { ox: 0.5, oy: 0.5, wrap: bw - 22, align: 'center' });
      let size = 12;
      while (label.height > BIN_H - 4 && size > 9) label.setFontSize(--size);
      E.t(x + 4, BIN_Y + 2, keyName, 10, C.gold);
      tap(r, () => choose(i));
      return { x: x + bw / 2, r };
    });
    // a faint guide from the card down to the bins
    E.add(S.add.rectangle(MID, (START_Y + END_Y) / 2, 1, END_Y - START_Y, C.line, 0.35));
    const list = balanced(spec.items, n, spec.count || 10);
    const c = card(E, MID, START_Y, CARD_W, CARD_H, '', { size: 13 });
    let i = -1, y = START_Y, busy = false, speed = 10;
    const next = () => {
      i++;
      if (i >= list.length) { E.win(); return; }
      y = START_Y; busy = false;
      c.setPosition(MID, y).setAlpha(1).setScale(0.6);
      S.tweens.add({ targets: c, scale: 1, duration: 140 });
      c.label.setText(list[i].t);
      let size = 13;
      c.label.setFontSize(size);
      while ((c.label.height > CARD_H - 2 || c.label.width > CARD_W - 6) && size > 9) c.label.setFontSize(--size);
      const secs = Math.max(7, 10 - i * 0.35) * (spec.slow || 1);
      speed = (END_Y - START_Y) / secs;
    };
    // A wrong answer: the card slides to where it belongs and the reason fills the
    // space above, until the player has read it and moves on.
    const explain = (it, lead) => {
      S.tweens.add({ targets: c, x: clamp(bins[it.b].x, L + CARD_W / 2, R - CARD_W / 2), y: BIN_Y - CARD_H / 2 - 5, duration: 260, ease: 'Cubic.easeOut' });
      S.tweens.add({ targets: bins[it.b].r, alpha: 0.4, yoyo: true, repeat: 3, duration: 180 });
      const t = E.t(MID, 0, `${lead}It goes in "${spec.bins[it.b]}". ${it.why || ''}`, 14, C.ink, { ox: 0.5, wrap: 330, align: 'center' });
      const y0 = 84, bg = E.add(S.add.rectangle(MID, y0, 360, t.height + 10, 0x2a1420, 0.96).setOrigin(0.5, 0).setStrokeStyle(1, C.badN));
      t.setY(y0 + 5); E.layer.bringToTop(t);
      E.readOn(readMs(t.text), () => { bg.destroy(); t.destroy(); next(); });
    };
    const choose = b => {
      if (E.over || busy || i < 0 || i >= list.length) return;
      busy = true;
      const it = list[i], ok = it.b === b;
      if (ok) {
        S.tweens.add({ targets: c, x: bins[b].x, y: BIN_Y + BIN_H / 2, scale: 0.6, alpha: 0.2, duration: 220 });
        E.good(bins[b].x, BIN_Y - 8, it.why ? 'Yes. ' + it.why : ''); E.later(450, next);
      } else if (E.bad('')) explain(it, '');
      else E.say(`It goes in ${spec.bins[it.b]}. ${it.why || ''}`, C.bad);
    };
    E.tick = dt => {
      if (busy || i < 0 || i >= list.length) return;
      y += speed * dt / 1000;
      c.setY(y);
      if (y > END_Y) { busy = true; if (E.bad('')) explain(list[i], 'Too slow. '); else E.say(`It goes in ${spec.bins[list[i].b]}. ${list[i].why || ''}`, C.bad); }
    };
    E.key = code => {
      if (n === 2) { if (code === 'ArrowLeft' || code === 'KeyA' || code === 'Digit1') choose(0); if (code === 'ArrowRight' || code === 'KeyD' || code === 'Digit2') choose(1); }
      else { const m = { Digit1: 0, ArrowLeft: 0, KeyA: 0, Digit2: 1, ArrowDown: 1, KeyS: 1, Digit3: 2, ArrowRight: 2, KeyD: 2 }; if (code in m) choose(m[code]); }
    };
    E.peek = () => ({ busy, item: list[i], answer: list[i] && list[i].b });
    E.act = () => { if (!busy && list[i]) choose(list[i].b); };
    E.later(500, next);
  },

  // ------------------------------------------------------------------ lanes
  // { mode:'lanes', goal, rider:'Mare', cats:[{name, items:[{t, why}]}], waves:3, perWave:6, speed:70, learn }
  // Each wave says CATCH one category. Items of that category are good, the
  // others are traps. Catch a trap and you lose a heart. Miss a good one and the streak ends.
  // spec.scene (a fight theme) swaps the plain tracks for a painted, moving
  // place and spec.sprite picks who rides (see src/fight/lanescene.js).
  lanes(E) {
    const { S, spec } = E;
    const scene = spec.scene ? laneScene(E, L, R, TOP) : null;
    const lanesY = scene ? SCENE_LANES : [104, 140, 176];
    const laneH = scene ? SCENE_LANE_H : 30;
    if (!scene) lanesY.forEach(ly => {
      E.add(S.add.rectangle(L, ly - 15, R - L, 30, 0x1c1630).setOrigin(0));
      for (let x = L + 8; x < R; x += 22) E.add(S.add.rectangle(x, ly + 14, 10, 1, 0x3a3060).setOrigin(0));
    });
    lanesY.forEach((ly, i) => tap(E.add(S.add.rectangle(L, ly - laneH / 2, R - L, laneH, 0xffffff, 0.001).setOrigin(0)), () => move(i)));
    const banner = E.t(MID, 82, '', 12, C.gold, { ox: 0.5 });
    if (scene) banner.setStroke('#120a18', 3);
    // the runner
    const rx = L + 30;
    const rider = S.add.container(rx, lanesY[1]);
    let legs = [{ y: 0 }, { y: 0 }], riderImg = null;
    if (scene) {
      riderImg = scene.makeRider();
      rider.add(S.add.ellipse(1, 12, 22, 5, 0x120a18, 0.4));
      rider.add(riderImg);
    } else {
      const body = S.add.rectangle(0, 2, 22, 10, spec.riderColor ?? 0x8a5a3a).setStrokeStyle(1, 0x2a1a10);
      const head = S.add.rectangle(10, -5, 7, 7, spec.riderColor ?? 0x8a5a3a).setStrokeStyle(1, 0x2a1a10);
      const man = S.add.rectangle(-2, -8, 6, 9, 0xe8d8b0).setStrokeStyle(1, 0x2a1a10);
      legs = [S.add.rectangle(-8, 9, 2, 5, 0x2a1a10), S.add.rectangle(7, 9, 2, 5, 0x2a1a10)];
      rider.add([body, ...legs, head, man]);
    }
    const nameT = txt(S, 0, scene ? -30 : -20, spec.rider || 'You', { ox: 0.5, oy: 0.5, size: 10, color: C.gold });
    rider.add(nameT);
    // the name only introduces the rider, so cards are not left passing over it
    S.tweens.add({ targets: nameT, alpha: 0, delay: 2500, duration: 600 });
    E.add(rider);
    let lane = 1, legT = 0;
    const move = l => { if (E.over) return; lane = clamp(l, 0, 2); S.tweens.add({ targets: rider, y: lanesY[lane], duration: 90 }); };

    const cats = spec.cats;
    const waves = spec.waves || 3, per = spec.perWave || 6;
    const order = shuffle(cats.map((_, i) => i));
    let wave = -1, items = [], spawnAt = 0, queue = [], speed = spec.speed || 64, goodMissed = 0, pause = 0;
    const startWave = () => {
      wave++;
      if (wave >= waves) { E.win(); return; }
      const target = order[wave % order.length];
      const good = shuffle(cats[target].items.slice()).slice(0, Math.ceil(per / 2));
      const others = cats.flatMap((c, ci) => ci === target ? [] : c.items.map(it => ({ ...it, cat: ci })));
      const bad = shuffle(others).slice(0, per - good.length);
      queue = shuffle([...good.map(it => ({ ...it, cat: target })), ...bad]);
      E.target = target;
      E.goal.setText('CATCH: ' + cats[target].name);
      banner.setText(`Wave ${wave + 1} of ${waves}`);
      speed = (spec.speed || 64) + wave * 12;
      pause = 1200;
      S.tweens.add({ targets: E.goal, scale: { from: 1.25, to: 1 }, duration: 300 });
    };
    E.tick = dt => {
      legT += dt;
      legs[0].y = 9 + Math.sin(legT / 70) * 1.5; legs[1].y = 9 - Math.sin(legT / 70) * 1.5;
      if (scene) scene.update(dt, pause > 0 ? speed * 0.5 : speed, riderImg);
      if (pause > 0) { pause -= dt; return; }
      spawnAt -= dt;
      if (spawnAt <= 0 && queue.length) {
        const it = queue.shift();
        const l = Math.floor(Math.random() * 3);
        const c = card(E, R - 48, lanesY[l], 96, 24, it.t, { fill: 0x2a2038 });
        c.setAlpha(0);
        items.push({ c, l, it, done: false });
        spawnAt = 1000 + 90000 / speed * 0.9;
      }
      for (const o of items) {
        if (o.done) continue;
        o.c.x -= speed * dt / 1000;
        o.c.setAlpha(clamp(Math.min((R - 44 - o.c.x) / 14, (o.c.x - L - 30) / 24), 0, 1));
        if (o.c.x < rx + 52 && o.c.x > rx - 10 && o.l === lane) {
          o.done = true;
          const good = o.it.cat === E.target;
          S.tweens.add({ targets: o.c, alpha: 0, scale: 0.4, duration: 200 });
          if (good) E.good(rx, lanesY[lane] - 10, 'Got it. ' + (o.it.why || ''));
          else {
            if (scene) { S.tweens.add({ targets: rider, x: rx - 8, duration: 80, yoyo: true }); S.cameras.main.shake(160, 0.006); }
            if (!E.bad(`Wrong one. ${o.it.why || ''}`)) return;
            pause = 900;
          }
        } else if (o.c.x < L + 30) {
          o.done = true; o.c.destroy();
          if (o.it.cat === E.target) { goodMissed++; if (!E.bad(`Missed: ${o.it.t}. ${o.it.why || ''}`)) return; }
        }
      }
      items = items.filter(o => !o.done || o.c.active);
      if (!queue.length && items.every(o => o.done)) { items.forEach(o => o.c.destroy()); items = []; startWave(); }
    };
    E.key = code => {
      if (code === 'ArrowUp' || code === 'KeyW') move(lane - 1);
      if (code === 'ArrowDown' || code === 'KeyS') move(lane + 1);
      if (code === 'Digit1') move(0); if (code === 'Digit2') move(1); if (code === 'Digit3') move(2);
    };
    // the test robot: go to the lane of the nearest good item, away from traps
    E.peek = () => ({ lane, target: E.target, items: items.filter(o => !o.done).map(o => ({ x: o.c.x, l: o.l, good: o.it.cat === E.target })) });
    E.act = () => {
      const live = items.filter(o => !o.done && o.c.x > rx - 10).sort((a, b) => a.c.x - b.c.x);
      const goodOne = live.find(o => o.it.cat === E.target);
      const near = live.filter(o => o.c.x < rx + 90 && o.it.cat !== E.target).map(o => o.l);
      let want = goodOne ? goodOne.l : lane;
      if (near.includes(want)) want = [0, 1, 2].find(l => !near.includes(l)) ?? want;
      if (want !== lane) move(want);
    };
    startWave();
  },

  // ------------------------------------------------------------------ order
  // { mode:'order', goal, chains:[{title, steps:[{t, why}]}], rounds:2, time:30, learn }
  // Tap the steps in the order they happened. A clock gives bonus points.
  order(E) {
    const { S, spec } = E;
    const chains = shuffle(spec.chains.slice()).slice(0, spec.rounds || Math.min(2, spec.chains.length));
    let ci = -1, nextStep = 0, cards = [], slots = [], timeLeft = 0, total = 0, busy = false;
    const SH = 46;   // slot height
    const title = E.t(MID, 72, '', 12, C.gold, { ox: 0.5, wrap: 380, align: 'center' });
    const clockBack = E.add(S.add.rectangle(L + 40, 210, R - L - 80, 3, 0x2a2440).setOrigin(0));
    const clock = E.add(S.add.rectangle(L + 40, 210, R - L - 80, 3, 0x7ad65a).setOrigin(0));
    let layer = null;
    const startChain = () => {
      ci++;
      if (ci >= chains.length) { E.win(); return; }
      if (layer) layer.destroy(true);
      layer = S.add.container(0, 0); E.layer.add(layer);
      const ch = chains[ci];
      title.setText(`${ch.title}   (${ci + 1}/${chains.length})`);
      nextStep = 0; cards = []; slots = [];
      const n = ch.steps.length;
      // the track at the bottom: numbered empty slots joined by arrows. The slots
      // use all the width there is, so a placed step can still be read.
      const sw = Math.min(100, (R - L - (n - 1) * 8) / n);
      const sx0 = MID - (n * sw + (n - 1) * 8) / 2;
      for (let k = 0; k < n; k++) {
        const x = sx0 + k * (sw + 8) + sw / 2;
        const s = S.add.rectangle(x, 182, sw, SH, 0x1c1630).setStrokeStyle(1, 0x3a3060);
        layer.add(s);
        layer.add(txt(S, x, 182, String(k + 1), { ox: 0.5, oy: 0.5, size: 14, color: '#3a3060' }));
        if (k < n - 1) layer.add(txt(S, x + sw / 2 + 4, 182, '>', { ox: 0.5, oy: 0.5, size: 12, color: C.dim }));
        slots.push({ x, w: sw });
      }
      // the shuffled cards on top
      const order = shuffle(ch.steps.map((s, k) => ({ ...s, k })));
      const cols = n <= 4 ? n : Math.ceil(n / 2), rows = n <= 4 ? 1 : 2;
      const cw = (R - L - (cols - 1) * 6) / cols;
      order.forEach((s, j) => {
        const r = Math.floor(j / cols), col = j % cols;
        const x = L + col * (cw + 6) + cw / 2, y = rows === 1 ? 118 : 104 + r * 34;
        const c = card(E, x, y, cw, 30, s.t, { pad: 16 });
        E.layer.remove(c); layer.add(c);
        c.step = s; c.home = { x, y };
        layer.add(txt(S, x - cw / 2 + 3, y - 14, String(j + 1), { size: 10, color: C.dim }));
        tap(c.box, () => pick(c));
        cards.push(c);
      });
      timeLeft = total = (spec.time || 7) * n * 1000;
      busy = false;
    };
    const pick = c => {
      if (E.over || busy || c.placed) return;
      if (c.step.k === nextStep) {
        c.placed = true;
        const s = slots[nextStep];
        c.fit(s.w, SH);
        S.tweens.add({ targets: c, x: s.x, y: 182, duration: 220 });
        c.box.setStrokeStyle(1, C.goodN);
        nextStep++;
        E.good(s.x, 168, c.step.why || '');
        if (nextStep >= chains[ci].steps.length) {
          busy = true;
          const bonus = Math.round(20 * timeLeft / total);
          if (bonus > 0) { E.score += bonus; E.say(`Chain complete! Time bonus +${bonus}. ` + (chains[ci].after || ''), C.good); }
          E.later(1800, startChain);
        }
      } else {
        const exp = chains[ci].steps[nextStep];
        S.tweens.add({ targets: c, x: c.home.x + 4, duration: 50, yoyo: true, repeat: 2 });
        E.bad(`Not yet. ${c.step.why || ''} Look for what comes first: step ${nextStep + 1}.`);
        void exp;
      }
    };
    E.tick = dt => {
      if (busy) return;
      timeLeft = Math.max(0, timeLeft - dt);
      clock.scaleX = total ? timeLeft / total : 0;
      clock.fillColor = timeLeft / total > 0.4 ? 0x7ad65a : timeLeft / total > 0.15 ? 0xf2a65b : 0xc84a4a;
    };
    E.key = code => { const m = /^Digit([1-9])$/.exec(code); if (m) { const c = cards.filter(Boolean)[Number(m[1]) - 1]; if (c) pick(c); } };
    E.peek = () => ({ next: nextStep, busy });
    E.act = () => { const c = cards.find(c => !c.placed && c.step.k === nextStep); if (c) pick(c); };
    void clockBack;
    startChain();
  },

  // ------------------------------------------------------------------ match
  // { mode:'match', goal, left:'Header', right:'Header', pairs:[{a, b, why}], count:5, rounds:1, learn }
  match(E) {
    const { S, spec } = E;
    const rounds = spec.rounds || 1;
    let round = -1, sel = null, done = 0, lefts = [], rights = [], layer = null, busy = false;
    const pool = shuffle(spec.pairs.slice());
    const startRound = () => {
      round++;
      if (round >= rounds) { E.win(); return; }
      if (layer) layer.destroy(true);
      layer = S.add.container(0, 0); E.layer.add(layer);
      const count = spec.count || 5;
      const set = pool.slice(round * count, round * count + count);
      if (set.length < 2) { E.win(); return; }
      done = 0; sel = null; lefts = []; rights = [];
      const rowH = Math.min(22, 110 / set.length);
      layer.add(txt(S, L + 80, 77, spec.left || '', { ox: 0.5, size: 12, color: C.soft }));
      layer.add(txt(S, R - 80, 77, spec.right || '', { ox: 0.5, size: 12, color: C.soft }));
      set.forEach((p, k) => {
        const y = 101 + k * (rowH + 2);
        const c = card(E, L + 80, y, 160, rowH, `${k + 1}. ${p.a}`);
        E.layer.remove(c); layer.add(c);
        c.pair = p; tap(c.box, () => pickL(c)); lefts.push(c);
      });
      shuffle(set.slice()).forEach((p, k) => {
        const y = 101 + k * (rowH + 2);
        const c = card(E, R - 80, y, 160, rowH, `${'ABCDEFG'[k]}. ${p.b}`, { fill: 0x20283a, edge: 0x6fa8ff });
        E.layer.remove(c); layer.add(c);
        c.pair = p; tap(c.box, () => pickR(c)); rights.push(c);
      });
      E.say(`Pick one on the left (1-${set.length}), then its partner on the right (A-${'ABCDEFG'[set.length - 1]}).`, C.dim);
      busy = false;
    };
    const pickL = c => {
      if (E.over || busy || c.done) return;
      if (sel) sel.box.setStrokeStyle(1, C.cardEdge);
      sel = c; c.box.setStrokeStyle(2, 0xffffff);
      sfx.play('select');
    };
    const pickR = c => {
      if (E.over || busy || c.done || !sel) return;
      const l = sel;
      if (c.pair === l.pair) {
        l.done = c.done = true; sel = null;
        l.box.setStrokeStyle(1, C.goodN); c.box.setStrokeStyle(1, C.goodN);
        l.box.setFillStyle(0x1e3a22); c.box.setFillStyle(0x1e3a22);
        layer.add(S.add.line(0, 0, l.x + 80, l.y, c.x - 80, c.y, 0x7ad65a).setOrigin(0).setLineWidth(1));
        E.good(c.x - 80, c.y, l.pair.why || '');
        done++;
        if (done >= lefts.length) { busy = true; E.later(1400, startRound); }
      } else {
        l.box.setStrokeStyle(1, C.cardEdge); sel = null;
        S.tweens.add({ targets: c, x: c.x + 3, duration: 50, yoyo: true, repeat: 2 });
        E.bad(`Not a match. ${l.pair.why || ''}`);
      }
    };
    E.key = code => {
      let m = /^Digit([1-9])$/.exec(code);
      if (m && lefts[Number(m[1]) - 1]) pickL(lefts[Number(m[1]) - 1]);
      m = /^Key([A-G])$/.exec(code);
      if (m && sel) { const r = rights['ABCDEFG'.indexOf(m[1])]; if (r) pickR(r); }
    };
    E.peek = () => ({ busy, sel: !!sel });
    E.act = () => {
      if (busy) return;
      const l = lefts.find(c => !c.done); if (!l) return;
      pickL(l); pickR(rights.find(r => r.pair === l.pair));
    };
    startRound();
  },

  // ------------------------------------------------------------------ spot
  // { mode:'spot', goal, rounds:[{q, opts:[a,b,c,d], odd:i, why}], count:6, time:12, learn }
  spot(E) {
    const { S, spec } = E;
    const rounds = shuffle(spec.rounds.slice()).slice(0, spec.count || 6);
    let r = -1, cards = [], left = 0, total = 0, busy = false, layer = null;
    const q = E.t(MID, 80, '', 14, C.gold, { ox: 0.5, wrap: 380, align: 'center' });
    E.add(S.add.rectangle(L + 40, 206, R - L - 80, 3, 0x2a2440).setOrigin(0));
    const bar = E.add(S.add.rectangle(L + 40, 206, R - L - 80, 3, 0x7ad65a).setOrigin(0));
    const next = () => {
      r++;
      if (r >= rounds.length) { E.win(); return; }
      if (layer) layer.destroy(true);
      layer = S.add.container(0, 0); E.layer.add(layer);
      const R0 = rounds[r];
      q.setText(`${R0.q}   (${r + 1}/${rounds.length})`);
      const idx = shuffle([0, 1, 2, 3]);
      cards = idx.map((oi, k) => {
        const x = MID + (k % 2 ? 92 : -92), y = 120 + Math.floor(k / 2) * 42;
        const c = card(E, x, y, 176, 34, `${k + 1}. ${R0.opts[oi]}`);
        E.layer.remove(c); layer.add(c);
        c.odd = oi === R0.odd;
        tap(c.box, () => choose(c));
        c.setScale(0.7); S.tweens.add({ targets: c, scale: 1, duration: 120, delay: k * 40 });
        return c;
      });
      left = total = Math.max(12, spec.time || 0) * 1000;   // same time every round, enough to read all four
      busy = false;
    };
    const choose = c => {
      if (E.over || busy) return;
      busy = true;
      const R0 = rounds[r];
      cards.forEach(k => { if (k.odd) k.box.setStrokeStyle(2, C.goodN); });
      if (c.odd) { E.good(c.x, c.y, R0.why); E.later(1700, next); }   // points come from the streak, not from speed
      else { c.box.setStrokeStyle(2, C.badN); if (E.bad(R0.why)) E.readOn(readMs(R0.why), next); }
    };
    E.tick = dt => {
      if (busy || r < 0) return;
      left -= dt;
      bar.scaleX = Math.max(0, left / total);
      if (left <= 0) { busy = true; cards.forEach(k => { if (k.odd) k.box.setStrokeStyle(2, C.goodN); }); if (E.bad('Time! ' + rounds[r].why)) E.readOn(readMs(E.feed.text), next); }
    };
    E.key = code => { const m = /^Digit([1-4])$/.exec(code); if (m && cards[Number(m[1]) - 1]) choose(cards[Number(m[1]) - 1]); };
    E.peek = () => ({ busy });
    E.act = () => { const c = cards.find(k => k.odd); if (c) choose(c); };
    next();
  },

  // ------------------------------------------------------------------ decide
  // { mode:'decide', goal, meters:[{name, start}], rounds:[{q, opts:[{t, fx:[..], why, best}]}], count:5, learn }
  // A meter that hits 0 ends the game. Meters run 0-10.
  decide(E) {
    const { S, spec } = E;
    const rounds = spec.keepOrder ? spec.rounds.slice(0, spec.count || spec.rounds.length) : shuffle(spec.rounds.slice()).slice(0, spec.count || 5);
    const m = spec.meters.map((mt, i) => {
      const x = L + 4 + i * ((R - L) / spec.meters.length);
      const w = (R - L) / spec.meters.length - 16;
      E.t(x, 76, mt.name, 12, C.soft);
      E.add(S.add.rectangle(x, 90, w, 7, 0x2a2440).setOrigin(0).setStrokeStyle(1, 0x5a5480));
      const bar = E.add(S.add.rectangle(x + 1, 91, w - 2, 5, BIN_COLS[i % 3]).setOrigin(0));
      return { v: mt.start ?? 6, bar, w };
    });
    const draw = () => m.forEach(mt => { S.tweens.add({ targets: mt.bar, scaleX: clamp(mt.v / 10, 0, 1), duration: 300 }); mt.bar.fillColor = mt.v <= 2 ? 0xc84a4a : mt.bar.fillColor; });
    draw();
    const q = E.t(MID, 104, '', 13, C.ink, { ox: 0.5, wrap: 380, align: 'center' });
    let r = -1, btns = [], busy = false;
    const next = () => {
      r++;
      btns.forEach(b => b.destroy()); btns = [];
      if (r >= rounds.length) { E.win(); return; }
      const R0 = rounds[r];
      q.setText(`${R0.q}   (${r + 1}/${rounds.length})`);
      const opts = shuffle(R0.opts.map((o, k) => ({ ...o, k })));
      opts.forEach((o, k) => {
        const y = 140 + k * 24;
        const b = button(E.S, L + 20, y, R - L - 40, 20, `${k + 1}. ${o.t}`, () => choose(o), { size: 12 });
        E.add(b); btns.push(b); b.opt = o;
      });
      busy = false;
    };
    const choose = o => {
      if (E.over || busy) return;
      busy = true;
      (o.fx || []).forEach((d, i) => { if (m[i]) m[i].v = clamp(m[i].v + d, 0, 10); });
      draw();
      btns.forEach(b => b.rect.disableInteractive());
      const dead = m.findIndex(mt => mt.v <= 0);
      if (o.best) E.good(MID, 120, o.why);
      else if (dead < 0) { E.mistakes++; E.streak = 0; sfx.play('select'); E.say(o.why, C.soft); }
      if (dead >= 0) { E.hearts = 1; E.bad(`${spec.meters[dead].name} ran out. ${o.why}`); return; }
      E.readOn(o.best ? 2200 : readMs(o.why), next);
    };
    E.key = code => { const mm = /^Digit([1-4])$/.exec(code); if (mm && btns[Number(mm[1]) - 1]) choose(btns[Number(mm[1]) - 1].opt); };
    E.peek = () => ({ busy, meters: m.map(x => x.v) });
    E.act = () => { const b = btns.find(b => b.opt.best) || btns[0]; if (b && !busy) choose(b.opt); };
    // decide has no hearts: a meter at 0 is the only way to lose
    E.heartIcons.forEach(h => h.setVisible(false));
    next();
  },
};
