// The three games made for Chapter 20 (the other three use the shared learning
// templates). Every fact in them follows the textbook chapter.
//   kettles  drill Mahmud II's secret army while the Janissary is not looking
//   reforms  keep a cracking palace standing: prop the right pillar in time
//   opium    night watch on the river at Canton: seize opium, let trade pass

import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand, shuffle } from '../../core/util.js';

const C = { ink: '#f3ecdc', gold: '#ffd75e', soft: '#e0b890', good: '#9ada6a', bad: '#ff8a7a' };
const L = 48, R = 432, MID = 240;

// Goal line, hearts, feedback line, end card and instant retry, shared by all three.
function frame(S, root, cfg, finish) {
  let g = null;
  const keyDown = e => g && g.keyDown && g.keyDown(e.code);
  const keyUp = e => g && g.keyUp && g.keyUp(e.code);
  const update = (time, delta) => { if (g && !g.over && g.tick && root.active) g.tick(Math.min(delta, 50) / 1000, time); };
  S.input.keyboard.on('keydown', keyDown);
  S.input.keyboard.on('keyup', keyUp);
  S.events.on('update', update);
  let layer = null;
  root.once('destroy', () => {
    S.input.keyboard.off('keydown', keyDown);
    S.input.keyboard.off('keyup', keyUp);
    S.events.off('update', update);
    window.__learn = null;
  });

  const fresh = () => {
    if (layer) layer.destroy(true);
    layer = S.add.container(0, 0);
    root.add(layer);
  };

  const start = () => {
    fresh();
    g = { over: false, hearts: 3 };
    const mine = layer;
    g.add = o => { mine.add(o); return o; };
    g.t = (x, y, s, size = 12, color = C.ink, o = {}) => g.add(txt(S, x, y, s, { size, color, ...o }));
    g.t(MID, 50, cfg.goal, 12, C.soft, { ox: 0.5, wrap: 310, align: 'center' });
    const hearts = [0, 1, 2].map(i => g.add(S.add.star(L + 6 + i * 13, 72, 4, 2, 5.5, 0xff5a6a).setStrokeStyle(1, 0x5a1020)));
    const feed = g.t(MID, 217, cfg.how, 11, C.ink, { ox: 0.5, wrap: 386, align: 'center' });
    g.say = (s, col = C.ink) => {
      let size = 11;
      feed.setFontSize(size).setText(s).setColor(col);
      while (feed.height > 27 && size > 8) feed.setFontSize(--size);
    };
    g.good = (x, y, why) => {
      sfx.play('ok');
      burst(S, x, y, 0xffd75e, 8, 22);
      if (why) g.say(why, C.good);
    };
    g.bad = why => {
      g.hearts--;
      sfx.play('bad');
      S.cameras.main.shake(150, 0.005);
      if (hearts[g.hearts]) hearts[g.hearts].setVisible(false);
      if (why) g.say(why, C.bad);
      if (g.hearts <= 0) g.end(false);
    };
    g.end = won => {
      if (g.over) return;
      g.over = true;
      S.time.delayedCall(won ? 1400 : 3000, () => { if (root.active) endCard(won); });
    };
    g.add(button(S, R - 36, 28, 40, 12, 'Quit', () => { if (!g.over) { g.over = true; finish(false); } }, { size: 10 }));
    window.__learn = { peek: () => ({ ended: false }), act: () => {} };
    cfg.play(g);
  };

  const endCard = won => {
    fresh();
    const add = o => { layer.add(o); return o; };
    const t = (x, y, s, size, color, o = {}) => add(txt(S, x, y, s, { size, color, ...o }));
    sfx.play(won ? 'phase' : 'bad');
    t(MID, 56, won ? 'Done!' : cfg.lost, 16, won ? C.gold : C.bad, { ox: 0.5, wrap: 370, align: 'center' });
    t(MID, 90, 'What you just learned', 12, C.soft, { ox: 0.5 });
    let y = 108;
    for (const s of cfg.learn) y += t(L + 14, y, '- ' + s, 12, C.ink, { wrap: R - L - 28 }).height + 4;
    const go = () => { g.keyDown = null; finish(won); };
    const again = () => start();
    if (won) add(button(S, MID - 40, 222, 80, 16, 'Continue', go));
    else {
      add(button(S, MID - 92, 222, 84, 16, 'Try again', again));
      add(button(S, MID + 8, 222, 84, 16, 'Leave', go));
    }
    g.keyDown = code => { if (code === 'Space' || code === 'Enter') (won ? go : again)(); else if (code === 'Escape') go(); };
    window.__learn = { peek: () => ({ ended: true, won }), act: () => (won ? go() : again()) };
  };

  start();
}

// ---------------------------------------------------------------- 1. the secret drill

const DRILL_FACTS = [
  'Mahmud II secretly built a small trained army, coached by European experts.',
  'In 1826 he ordered his agents to stir the Janissaries into a mutiny.',
  'The mutiny began when the Janissaries overturned their giant soup pots.',
  'They surged through Istanbul like a crowd rather than an army.',
  "The sultan's drilled new troops were waiting. The Janissaries were destroyed.",
];

function drill(S, root, finish) {
  frame(S, root, {
    goal: "Drill the sultan's secret army. Stop when the Janissary looks!",
    how: 'HOLD Space or the mouse button to drill. Let go to hide.',
    lost: 'The secret is out',
    learn: ['Mahmud II built a secret army on Western lines', 'He destroyed the Janissaries in 1826', 'Without them he could push reforms'],
    play: g => {
      g.add(S.add.rectangle(MID, 186, 384, 30, 0x6a4a3a));
      const men = [];
      for (let i = 0; i < 7; i++) men.push(g.add(S.add.image(78 + i * 32, 190, 'c20_advisor').setOrigin(0.5, 1)));
      const sheet = g.add(S.add.rectangle(174, 172, 244, 40, 0x3a2438, 0.92).setStrokeStyle(1, 0xc99a4a));
      const beam = g.add(S.add.triangle(0, 0, 380, 110, 60, 150, 60, 200, 0xffd070, 0.28).setOrigin(0).setVisible(false));
      const spy = g.add(S.add.image(392, 180, 'c20_janissary').setOrigin(0.5, 1).setScale(1.5));
      const alert = g.t(392, 98, '', 20, C.gold, { ox: 0.5 });
      g.add(S.add.rectangle(MID, 86, 242, 11, 0x1a1020).setStrokeStyle(1, 0xc99a4a));
      const bar = g.add(S.add.rectangle(120, 86, 240, 8, 0x9ada6a).setOrigin(0, 0.5)).setScale(0, 1);
      const clock = g.t(R - 2, 66, '', 12, C.gold, { ox: 1 });
      let held = false;
      const pad = g.add(S.add.rectangle(MID, 146, 384, 136, 0xffffff, 0.001).setInteractive({ useHandCursor: true }));
      pad.on('pointerdown', () => { held = true; }).on('pointerup', () => { held = false; }).on('pointerout', () => { held = false; });
      let key = false, progress = 0, time = 75, state = 'away', left = 2.4, fact = 0, caught = false, beat = 0;
      g.keyDown = c => { if (c === 'Space') key = true; };
      g.keyUp = c => { if (c === 'Space') key = false; };
      g.tick = sec => {
        time -= sec; left -= sec;
        clock.setText(Math.max(0, Math.ceil(time)) + 's');
        if (left <= 0) {
          const hard = progress / 100;
          if (state === 'away') { state = 'warn'; left = 0.8 - hard * 0.35; alert.setText('?'); sfx.play('select'); }
          else if (state === 'warn') { state = 'look'; left = rand(900, 1700) / 1000; caught = false; alert.setText('!'); }
          else { state = 'away'; left = rand(1400, 3000) / 1000 * (1 - hard * 0.45); alert.setText(''); }
          spy.setFlipX(state === 'look').setTint(state === 'look' ? 0xffb0a0 : 0xffffff);
          beam.setVisible(state === 'look');
        }
        const on = key || held;
        sheet.setVisible(!on);
        if (on) {
          beat += sec * 9;
          men.forEach((m, i) => { m.y = 190 - Math.abs(Math.sin(beat + (i % 2) * 1.57)) * 5; });
          if (state === 'look') {
            if (!caught) { caught = true; progress = Math.max(0, progress - 8); g.bad('A Janissary saw the drill! He must think your men are only porters.'); }
          } else progress = Math.min(100, progress + sec * 4.6);
          bar.scaleX = progress / 100;
        }
        if (fact < DRILL_FACTS.length && progress >= (fact + 1) * 20) g.good(120 + progress * 2.4, 86, DRILL_FACTS[fact++]);
        if (progress >= 100) g.end(true);
        else if (time <= 0) { g.say('Too slow. The new army is not ready.', C.bad); g.end(false); }
      };
    },
  }, finish);
}

// ---------------------------------------------------------------- 2. the cracking palace

const PILLARS = ['Learning', 'Rails and wires', 'Army', 'Law'];
const CRISES = [
  [1, 'Orders take weeks to reach the provinces.', 'A state post and telegraph were Tanzimat reforms.'],
  [3, 'Religious minorities ask for protection.', 'Tanzimat new laws did much to help religious minorities.'],
  [0, 'Officials know little of Western science.', 'In the Tanzimat years universities were rebuilt on a Western model.'],
  [1, 'Goods and troops crawl along cart tracks.', 'Railways were built in the 1860s, during the Tanzimat.'],
  [2, 'European armies outmatch the sultan.', 'The army learned European methods, more and more from Germans.'],
  [3, 'Reformers want the rules of rule in writing.', 'A constitution on European models came in 1876.'],
  [0, 'The towns live on rumors.', 'Newspapers were set up in the major towns.'],
  [3, 'Abdul Hamid has cancelled the constitution!', 'The Young Turks restored it in the coup of 1908.'],
  [1, 'Baghdad is far beyond the capital\'s reach.', 'The Berlin to Baghdad line was built under Abdul Hamid.'],
  [2, 'An old corps blocks every modern soldier.', 'Janissaries toppled Selim III. Mahmud II destroyed them in 1826.'],
];

function palace(S, root, finish) {
  frame(S, root, {
    goal: 'Keep the cracking palace standing. Prop the right pillar for each trouble!',
    how: 'Click a pillar, or press 1 to 4.',
    lost: 'The palace fell',
    learn: ['Tanzimat reforms (1839-1876): schools, post, telegraph, railways, a constitution', 'Abdul Hamid cancelled the constitution but kept the railways and army growing', 'The Young Turks restored the constitution in 1908'],
    play: g => {
      const deck = shuffle(CRISES.slice()).slice(0, 8);
      const xs = [96, 192, 288, 384], hp = [70, 70, 70, 70];
      const roof = g.add(S.add.container(MID, 122, [
        S.add.rectangle(0, 0, 370, 9, 0xc99a4a).setStrokeStyle(1, 0x24162a),
        S.add.triangle(0, -12, 0, 16, 90, 0, 180, 16, 0x2f6b6a).setStrokeStyle(1, 0x24162a),
      ]));
      const art = g.add(S.add.graphics());
      const card = g.t(MID, 82, '', 12, C.ink, { ox: 0.5, wrap: 370, align: 'center' });
      const bar = g.add(S.add.rectangle(MID - 100, 101, 200, 4, 0xffd75e).setOrigin(0, 0.5));
      const count = g.t(R - 2, 64, '', 12, C.gold, { ox: 1 });
      let round = -1, left = 0, full = 1, wait = 0;
      const draw = () => {
        art.clear();
        xs.forEach((x, i) => {
          art.fillStyle(hp[i] < 35 ? 0xa86a5a : 0xd8c49a).fillRect(x - 14, 128, 28, 58);
          art.fillStyle(0x8a7258).fillRect(x + 6, 128, 8, 58).fillRect(x - 18, 184, 36, 6);
          art.lineStyle(1.5, 0x24162a);
          for (let k = 0; k < Math.floor((100 - hp[i]) / 14); k++) {
            const y = 132 + ((k * 23 + i * 11) % 46), cx = x - 10 + ((k * 13) % 18);
            art.lineBetween(cx, y, cx + 4, y + 5).lineBetween(cx + 4, y + 5, cx + 1, y + 11);
          }
          art.fillStyle(0x1a1020).fillRect(x - 18, 193, 36, 4);
          art.fillStyle(hp[i] < 35 ? 0xff6a5a : 0x9ada6a).fillRect(x - 18, 193, 36 * Math.max(0, hp[i]) / 100, 4);
        });
        roof.setAngle(((hp[0] + hp[1]) - (hp[2] + hp[3])) / 45);
      };
      const next = () => {
        if (++round >= deck.length) { g.say('The palace still stands.', C.good); card.setText(''); g.end(true); return; }
        count.setText(`${round + 1}/${deck.length}`);
        card.setText(deck[round][1]);
        left = full = 11 - round * 0.6;
      };
      const pick = i => {
        if (g.over || wait > 0) return;
        const [need, , why] = deck[round];
        const right = i === need;
        if (right) { hp[need] = Math.min(100, hp[need] + 30); g.good(xs[need], 150, why); }
        else { hp[need] = Math.max(0, hp[need] - 30); g.bad((i < 0 ? 'Too late. ' : 'That prop does not help. ') + why); }
        draw();
        if (hp.some(v => v <= 0)) { g.say('A pillar gave way. ' + why, C.bad); g.end(false); }
        wait = right ? 1.6 : 2.6;
      };
      xs.forEach((x, i) => {
        g.t(x, 200, `${i + 1} ${PILLARS[i]}`, 10, C.gold, { ox: 0.5 });
        const hit = g.add(S.add.rectangle(x, 170, 88, 78, 0xffffff, 0.001).setInteractive({ useHandCursor: true }));
        hit.on('pointerdown', () => pick(i));
      });
      g.keyDown = c => { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if (i >= 0) pick(i); };
      g.tick = sec => {
        if (wait > 0) { wait -= sec; if (wait <= 0) next(); return; }
        left -= sec;
        bar.scaleX = Math.max(0, left / full);
        for (let i = 0; i < 4; i++) hp[i] -= sec * (0.5 + round * 0.12);   // age wears every pillar
        draw();
        if (left <= 0 || hp.some(v => v <= 0)) pick(-1);
      };
      draw();
      next();
    },
  }, finish);
}

// ---------------------------------------------------------------- 3. the river watch

const CARGO = [
  { t: 'Opium', bad: true, why: 'British merchants sold opium raised in eastern India. Lin had it destroyed.' },
  { t: 'Tea', why: 'Tea was a trade China welcomed. British merchants had long sought it.' },
  { t: 'Silk', why: 'Silk was one of China\'s great exports, paid for in silver.' },
  { t: 'Porcelain', why: 'Fine porcelain was one of the goods Britain wanted from China.' },
];

function river(S, root, finish) {
  frame(S, root, {
    goal: "Lin Zexu's river watch: seize the opium, let China's trade pass",
    how: 'Click a boat to seize it. Or Up and Down to pick a lane, Space to seize.',
    lost: 'The blockade failed',
    learn: ['Britain paid silver for tea, silk and porcelain until it sold opium', 'Lin Zexu blockaded Canton and destroyed the opium in 1839', 'Britain went to war, and its gunboats beat China'],
    play: g => {
      const ys = [112, 152, 192], TOTAL = 18, boats = [];
      g.add(S.add.rectangle(MID, 144, 384, 134, 0x23284a));
      for (let i = 0; i < 26; i++) g.add(S.add.rectangle(rand(60, 420), rand(84, 206), rand(6, 16), 1, i % 4 ? 0x5a5a8a : 0xd88a5a, 0.7));
      g.add(S.add.rectangle(60, 144, 24, 134, 0x6a5040));
      g.t(60, 88, 'CANTON', 9, C.gold, { ox: 0.5 });
      const mark = g.add(S.add.triangle(82, ys[1], 0, 0, 9, 6, 0, 12, 0xffd75e));
      const count = g.t(R - 2, 64, '', 12, C.gold, { ox: 1 });
      // an honest mix: about half the boats carry opium
      const loads = shuffle(Array.from({ length: TOTAL }, (_, i) => (i % 2 ? CARGO[0] : CARGO[1 + (i >> 1) % 3])));
      let lane = 1, sent = 0, done = 0, spawn = 0.3;
      const gone = b => {
        boats.splice(boats.indexOf(b), 1);
        b.box.destroy(true);
        count.setText(`${++done}/${TOTAL}`);
        if (done >= TOTAL && !g.over) g.end(true);
      };
      const seize = b => {
        if (g.over || !boats.includes(b)) return;
        if (b.load.bad) g.good(b.box.x, b.box.y - 8, b.load.why); else g.bad('You seized honest trade. ' + b.load.why);
        gone(b);
      };
      const launch = () => {
        const load = loads[sent], ln = (sent * 2 + Math.floor(rand(0, 2))) % 3;
        sent++;
        const box = g.add(S.add.container(446, ys[ln], [
          S.add.image(0, 8, 'c20_junk').setOrigin(0.5, 1).setScale(0.36).setFlipX(true),
          S.add.rectangle(0, 13, 60, 12, 0x14101e, 0.9).setStrokeStyle(1, 0xc99a4a),
          txt(S, 0, 13, load.t, { ox: 0.5, oy: 0.5, size: 10, color: C.ink }),
        ]));
        const b = { box, load, lane: ln, speed: 30 + sent * 2.2 };
        box.setSize(64, 40).setInteractive({ useHandCursor: true }).on('pointerdown', () => seize(b));
        box.setAlpha(0);   // sails into view from inside the frame
        boats.push(b);
      };
      g.keyDown = c => {
        if (c === 'ArrowUp' || c === 'KeyW') lane = Math.max(0, lane - 1);
        if (c === 'ArrowDown' || c === 'KeyS') lane = Math.min(2, lane + 1);
        mark.y = ys[lane];
        if (c === 'Space') {
          const b = boats.filter(o => o.lane === lane && o.box.x < 404).sort((a, z) => a.box.x - z.box.x)[0];
          if (b) seize(b);
        }
      };
      g.tick = sec => {
        spawn -= sec;
        if (spawn <= 0 && sent < TOTAL) { launch(); spawn = 3 - sent * 0.09; }
        for (const b of boats.slice()) {
          b.box.x -= b.speed * sec;
          b.box.setAlpha(Math.max(0, Math.min(1, (404 - b.box.x) / 14)));
          if (b.box.x > 88) continue;
          if (b.load.bad) g.bad('Opium slipped into Canton. Silver will flow out of China.');
          else g.good(90, b.box.y, b.load.why);
          gone(b);
          if (g.over) return;
        }
      };
    },
  }, finish);
}

export const GAMES = { kettles: drill, reforms: palace, opium: river };
