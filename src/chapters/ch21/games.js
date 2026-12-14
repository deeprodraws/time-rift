// The three games made for Chapter 21 (the others use the shared learning
// templates). Every fact in them follows the textbook chapter.
//   rail   lay track against the clock: first across snow, then across Japan
//   ships  row among Perry's black ships without being caught in the lantern light
//   reel   reel silk thread at the right tension so that it can buy machines

import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand, shuffle } from '../../core/util.js';

const C = { ink: '#f3ecdc', gold: '#ffd75e', soft: '#c8d6f4', good: '#9ada6a', bad: '#ff8a7a' };
const L = 48, R = 432, MID = 240;

// Goal line, hearts, feedback line, end card and instant retry, shared by all three.
function frame(S, root, cfg, finish) {
  let g = null;
  const keyDown = e => { if (!g) return; g.keys.add(e.code); if (g.keyDown) g.keyDown(e.code); };
  const keyUp = e => g && g.keys.delete(e.code);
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
    g = { over: false, hearts: 3, keys: new Set() };
    const mine = layer;
    g.add = o => { mine.add(o); return o; };
    g.t = (x, y, s, size = 12, color = C.ink, o = {}) => g.add(txt(S, x, y, s, { size, color, ...o }));
    g.t(MID, 50, cfg.goal, 12, C.soft, { ox: 0.5, wrap: 320, align: 'center' });
    const hearts = [0, 1, 2].map(i => g.add(S.add.star(L + 6 + i * 13, 72, 4, 2, 5.5, 0xff5a6a).setStrokeStyle(1, 0x5a1020)));
    const feed = g.t(MID, 217, cfg.how, 11, C.ink, { ox: 0.5, wrap: 386, align: 'center' });
    g.say = (s, col = C.ink) => {
      let size = 11;
      feed.setFontSize(size).setText(s).setColor(col);
      while (feed.height > 27 && size > 8) feed.setFontSize(--size);
    };
    g.good = (x, y, why) => { sfx.play('ok'); burst(S, x, y, 0xffd75e, 8, 22); if (why) g.say(why, C.good); };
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
      S.time.delayedCall(1400, () => { if (root.active) endCard(won); });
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

// ---------------------------------------------------------------- 1. lay the line

const LEGS = [
  { name: 'Siberia', ground: 0xdce6f4, streak: 0xa8bcd8, block: 0x2c5348, cap: 0xffffff, slow: 0x9cc0e0, slowName: 'A deep drift',
    facts: ['Russia built a large railroad network from the 1870s.', 'The railway boom fed the iron and coal industries.', 'Trains carried grain west, which paid for Western machines.', 'The trans-Siberian line reached the Pacific.'] },
  { name: 'Japan', ground: 0x8ab070, streak: 0xf2a7bf, block: 0x6a6478, cap: 0xf2a7bf, slow: 0x4a7aa8, slowName: 'A flooded rice field',
    facts: ['The Meiji state built railroads and bought steamships.', 'Japan was poor in coal and other raw materials.', 'Silk exports helped pay for imported machines.', 'The state led the way, and private firms joined in.'] },
];

function rail(S, root, finish) {
  frame(S, root, {
    goal: 'Lay the line before the clock runs out. Grab iron, dodge the rocks!',
    how: 'Up and Down (or W and S, or click above and below) to steer the track.',
    lost: 'The line stopped short',
    learn: ['Russia linked Europe to the Pacific with the trans-Siberian line', 'Railways stimulated iron, coal and exports', 'Japan also built its railroads with the state in the lead'],
    play: g => {
      const ys = [104, 126, 148, 170, 192], HEAD = 130, LEN = 2400;
      const sky = g.add(S.add.rectangle(MID, 148, 384, 112, 0xdce6f4));
      const streaks = [];
      for (let i = 0; i < 34; i++) streaks.push(g.add(S.add.rectangle(rand(L, R), rand(96, 202), rand(6, 18), 2, 0xa8bcd8)));
      const art = g.add(S.add.graphics());
      const iron = g.t(R - 2, 66, '', 12, C.gold, { ox: 1 });
      const clock = g.t(R - 2, 80, '', 12, C.ink, { ox: 1 });
      const where = g.t(MID, 66, '', 12, C.gold, { ox: 0.5 });
      g.add(S.add.rectangle(MID - 80, 86, 160, 4, 0x4a4458).setOrigin(0, 0.5));
      const bar = g.add(S.add.rectangle(MID - 80, 86, 160, 4, 0xffd75e).setOrigin(0, 0.5));
      let leg, dist, time, rails, lane = 2, y = ys[2], things, next, fact, slow, trail, safe;
      const begin = n => {
        leg = n; dist = 0; time = 36; rails = 60; things = []; next = 200; fact = 0; slow = 0; trail = []; safe = 1;
        const G = LEGS[leg];
        sky.setFillStyle(G.ground);
        streaks.forEach(s => s.setFillStyle(G.streak));
        where.setText(`Leg ${n + 1} of 2: ${G.name}`);
      };
      const spawn = () => {
        const free = shuffle([0, 1, 2, 3, 4]);
        const count = 2 + (dist > LEN * 0.5 ? 1 : 0) + leg;          // fuller as you go
        for (let i = 0; i < Math.min(count, 4); i++) things.push({ x: 460, lane: free[i], type: i === 2 ? 'slow' : 'block' });
        things.push({ x: 460 + rand(0, 40), lane: free[4], type: 'iron' });
      };
      const steer = d => { if (!g.over) { lane = Math.max(0, Math.min(4, lane + d)); sfx.play('select'); } };
      g.keyDown = c => { if (c === 'ArrowUp' || c === 'KeyW') steer(-1); if (c === 'ArrowDown' || c === 'KeyS') steer(1); };
      const pad = g.add(S.add.rectangle(MID, 148, 384, 112, 0xffffff, 0.001).setInteractive({ useHandCursor: true }));
      pad.on('pointerdown', p => steer(p.worldY < y ? -1 : 1));
      const draw = () => {
        const G = LEGS[leg];
        art.clear();
        // sleepers and rails along where you have been
        for (const p of trail) art.fillStyle(0x5a3a28).fillRect(p.x, p.y - 7, 4, 14).fillStyle(0x2b333f).fillRect(p.x - 3, p.y - 5, 11, 2).fillRect(p.x - 3, p.y + 3, 11, 2);
        for (const o of things) {
          const oy = ys[o.lane];
          if (o.type === 'iron') art.fillStyle(0x2b333f).fillRect(o.x - 9, oy - 5, 18, 11).fillStyle(0xaab4c8).fillRect(o.x - 8, oy - 4, 16, 2).fillRect(o.x - 8, oy, 16, 2).fillStyle(0xffd75e).fillRect(o.x - 1, oy - 8, 3, 3);
          else if (o.type === 'slow') art.fillStyle(G.slow).fillEllipse(o.x, oy + 2, 34, 15).fillStyle(0xffffff, 0.6).fillRect(o.x - 10, oy - 1, 12, 2);
          else art.fillStyle(0x14101c, 0.3).fillEllipse(o.x + 6, oy + 8, 24, 8).fillStyle(G.block).fillTriangle(o.x - 12, oy + 9, o.x, oy - 12, o.x + 12, oy + 9).fillStyle(G.cap).fillTriangle(o.x - 5, oy - 3, o.x, oy - 12, o.x + 5, oy - 3);
        }
        // the engine at the railhead
        art.fillStyle(0x14101c, 0.3).fillEllipse(HEAD - 8, y + 9, 36, 7);
        art.fillStyle(safe > 0 && Math.floor(safe * 10) % 2 ? 0xffffff : 0x22202e).fillRect(HEAD - 24, y - 7, 26, 13).fillRect(HEAD - 26, y - 13, 10, 8).fillRect(HEAD - 6, y - 12, 4, 6);
        art.fillStyle(0xa4462f).fillTriangle(HEAD + 2, y - 5, HEAD + 10, y + 7, HEAD + 2, y + 7);
        art.fillStyle(0x14101c).fillCircle(HEAD - 19, y + 7, 4).fillCircle(HEAD - 5, y + 7, 4);
        for (let i = 0; i < 3; i++) art.fillStyle(0x8a8c9e, 0.6 - i * 0.16).fillCircle(HEAD - 8 - i * 11, y - 17 - i * 3 + Math.sin(dist / 20 + i) * 2, 4 + i);
      };
      g.tick = sec => {
        time -= sec; slow -= sec; safe -= sec;
        y += (ys[lane] - y) * Math.min(1, sec * 14);
        const speed = (94 + dist * 0.015 + leg * 14) * (slow > 0 || rails <= 0 ? 0.55 : 1);
        const step = speed * sec;
        dist += step;
        rails = Math.max(0, rails - step * 0.085);
        for (const s of streaks) { s.x -= step; if (s.x < L + 6) { s.x = R - 10; s.y = rand(96, 202); } }
        for (const o of things) o.x -= step;
        for (const p of trail) p.x -= step;
        trail = trail.filter(p => p.x > L + 4);
        if (!trail.length || trail[trail.length - 1].x < HEAD - 30) trail.push({ x: HEAD - 24, y });
        next -= step;
        if (next <= 0 && dist < LEN - 340) { spawn(); next = 130 - leg * 12; }
        for (const o of things.slice()) {
          if (o.x < L + 14) { things.splice(things.indexOf(o), 1); continue; }
          if (Math.abs(o.x - HEAD + 6) > 17 || Math.abs(ys[o.lane] - y) > 12) continue;
          things.splice(things.indexOf(o), 1);
          if (o.type === 'iron') { rails = Math.min(100, rails + 24); g.good(HEAD, y - 10); }
          else if (o.type === 'slow') { slow = 1.6; sfx.play('select'); g.say(LEGS[leg].slowName + ' slows the crew.', C.soft); }
          else if (safe <= 0) { safe = 1.2; g.bad('The track hit a rock. Steer around it!'); }
        }
        const G = LEGS[leg];
        if (fact < G.facts.length && dist >= LEN * (fact + 1) / 4.05) g.good(MID, 86, G.facts[fact++]);
        iron.setText(rails <= 0 ? 'NO IRON: get more!' : `Iron ${Math.ceil(rails)}`).setColor(rails < 20 ? C.bad : C.gold);
        clock.setText(Math.max(0, Math.ceil(time)) + 's');
        bar.scaleX = Math.min(1, dist / LEN);
        draw();
        if (g.over) return;
        if (dist >= LEN) { if (leg === 0) { begin(1); sfx.play('phase'); g.say('Siberia is crossed! Now lay rail through Japan.', C.good); } else g.end(true); }
        else if (time <= 0) { g.say('Out of time. The rails did not arrive.', C.bad); g.end(false); }
      };
      begin(0);
      draw();
    },
  }, finish);
}

// ---------------------------------------------------------------- 2. among the black ships

const NOTES = [
  'Commodore Matthew Perry brought this squadron into Edo Bay in 1853.',
  'He used the threat of bombardment to insist on trade.',
  'Japan had no navy strong enough to stop these ships.',
  'In 1854 the United States won the right to station a consul.',
  'In 1856 two ports opened, and other Western powers soon gained rights too.',
];

function ships(S, root, finish) {
  frame(S, root, {
    goal: 'Row to each gold mark and take notes. Stay out of the lantern light!',
    how: 'Arrows or WASD to row, or hold the mouse where you want to go.',
    lost: 'The boat was turned back',
    learn: ['Perry forced Japan to open in 1853 and 1854', 'Western warships outmatched Japan', 'The shogunate saw no choice but to open ports'],
    play: g => {
      g.add(S.add.rectangle(MID, 146, 384, 132, 0x1e2c50));
      for (let i = 0; i < 44; i++) g.add(S.add.rectangle(rand(60, 420), rand(84, 208), rand(5, 14), 1, i % 5 ? 0x4a6490 : 0xf0a890, 0.7));
      g.add(S.add.rectangle(MID, 208, 384, 9, 0xd8b890));
      g.add(S.add.rectangle(78, 203, 30, 10, 0xb8503a));
      const art = g.add(S.add.graphics());
      const home = { x: 78, y: 194 };
      const SPOTS = [[96, 104], [214, 186], [236, 98], [384, 176], [396, 96]];
      const fleet = [{ x: 156, y: 134, a: 0, s: 0.8 }, { x: 312, y: 130, a: 2.4, s: -0.95 }];
      for (const s of fleet) g.add(S.add.image(s.x, s.y + 16, 'c21_blackship').setOrigin(0.5, 1).setScale(0.42));
      const lamps = g.add(S.add.graphics());
      const mark = g.add(S.add.star(0, 0, 5, 3, 8, 0xffd75e).setStrokeStyle(1, 0x5a3a10));
      const count = g.t(R - 2, 66, '', 12, C.gold, { ox: 1 });
      let bx = home.x, by = home.y, got = 0, time = 80, seen = 0, ptr = null;
      const place = () => { if (got < SPOTS.length) mark.setPosition(...SPOTS[got]); else mark.setPosition(home.x, home.y); count.setText(got < SPOTS.length ? `Notes ${got}/5` : 'Row home!'); };
      const pad = g.add(S.add.rectangle(MID, 146, 384, 132, 0xffffff, 0.001).setInteractive({ useHandCursor: true }));
      pad.on('pointerdown', p => { ptr = p; }).on('pointerup', () => { ptr = null; }).on('pointerout', () => { ptr = null; });
      const down = (...c) => c.some(k => g.keys.has(k));
      g.tick = (sec, now) => {
        time -= sec;
        let dx = (down('ArrowRight', 'KeyD') ? 1 : 0) - (down('ArrowLeft', 'KeyA') ? 1 : 0);
        let dy = (down('ArrowDown', 'KeyS') ? 1 : 0) - (down('ArrowUp', 'KeyW') ? 1 : 0);
        if (ptr && ptr.isDown && Math.hypot(ptr.worldX - bx, ptr.worldY - by) > 4) { dx = ptr.worldX - bx; dy = ptr.worldY - by; }
        const len = Math.hypot(dx, dy);
        if (len) { bx = Math.max(56, Math.min(424, bx + dx / len * 62 * sec)); by = Math.max(84, Math.min(200, by + dy / len * 62 * sec)); }

        lamps.clear();
        let lit = false;
        for (const s of fleet) {
          s.a += s.s * (0.75 + got * 0.13) * sec;                       // the watch grows sharper
          const R1 = 66 + got * 4, half = 0.36;
          lamps.fillStyle(0xffd070, 0.3).slice(s.x, s.y, R1, s.a - half, s.a + half).fillPath();
          lamps.fillStyle(0xfff0c0, 0.9).fillCircle(s.x + Math.cos(s.a) * 7, s.y + Math.sin(s.a) * 7, 2.5);
          const d = Math.hypot(bx - s.x, by - s.y);
          const off = Math.abs(Math.atan2(Math.sin(Math.atan2(by - s.y, bx - s.x) - s.a), Math.cos(Math.atan2(by - s.y, bx - s.x) - s.a)));
          if (d < 20 || (d < R1 && off < half)) lit = true;
        }
        seen = lit ? seen + sec : Math.max(0, seen - sec * 2);

        art.clear();
        art.fillStyle(0x0c0a14, 0.35).fillEllipse(bx + 3, by + 5, 26, 8);
        art.fillStyle(0x8a5a34).fillEllipse(bx, by, 24, 10).fillStyle(0xf1ece0).fillCircle(bx, by - 5, 3).fillStyle(0x3a5a7a).fillRect(bx - 3, by - 3, 6, 6);
        const row = len ? Math.sin(now / 110) * 4 : 0;
        art.lineStyle(2, 0xc9a26a).lineBetween(bx - 3, by, bx - 14, by + 7 + row).lineBetween(bx + 3, by, bx + 14, by + 7 - row);
        if (seen > 0) { art.fillStyle(0x14101c).fillRect(bx - 11, by - 17, 22, 4); art.fillStyle(0xff6a5a).fillRect(bx - 10, by - 16, 20 * Math.min(1, seen / 0.6), 2); }

        mark.angle += 90 * sec;
        if (seen >= 0.6) { seen = 0; bx = home.x; by = home.y; ptr = null; g.bad('A lookout spotted you! Back to the pier. Wait for the light to pass.'); }
        const [tx, ty] = got < SPOTS.length ? SPOTS[got] : [home.x, home.y];
        if (!g.over && Math.hypot(bx - tx, by - ty) < 13) {
          if (got < SPOTS.length) {
            g.good(tx, ty, NOTES[got]);
            got++;
            if (got === 3) { fleet.push({ x: 262, y: 160, a: 4, s: 0.7 }); g.add(S.add.image(262, 176, 'c21_blackship').setOrigin(0.5, 1).setScale(0.3)); }
            place();
          } else { g.say('Back safe, with five pages of notes.', C.good); g.end(true); }
        }
        if (!g.over && time <= 0) { g.say('Dawn has come. Too slow.', C.bad); g.end(false); }
      };
      place();
    },
  }, finish);
}

// ---------------------------------------------------------------- 3. the silk reel

const BALES = [
  ['Mines', 'Japan was poor in coal, so it had to export to pay for imports.'],
  ['A railroad', 'Silk was the great export. Its earnings helped buy machines.'],
  ['A shipyard', 'The Ministry of Industry ran mines, shipyards and metal plants.'],
  ['A spinning mill', 'Poorly paid women made most of the silk. Protests were repressed.'],
];

function reel(S, root, finish) {
  frame(S, root, {
    goal: 'Reel four bales of silk. Keep the thread in the green band!',
    how: 'HOLD Space or the mouse button to pull. Let go to slacken.',
    lost: 'The thread is ruined',
    learn: ['Silk exports paid for the machines Japan imported', 'The state built a base for industry', 'Low-paid women workers carried much of the cost'],
    play: g => {
      g.add(S.add.rectangle(MID, 148, 384, 112, 0x4a2a3a));
      for (let x = 66; x < 430; x += 36) g.add(S.add.rectangle(x, 148, 2, 112, 0x6a3a44));
      const art = g.add(S.add.graphics());
      const worker = g.add(S.add.image(96, 204, 'c21_silkgirl').setOrigin(0.5, 1).setScale(2));
      const label = g.t(R - 2, 66, '', 12, C.gold, { ox: 1 });
      const want = g.t(MID, 82, '', 12, C.ink, { ox: 0.5 });
      g.t(396, 96, 'TIGHT', 9, C.bad, { ox: 0.5 });
      g.t(396, 196, 'SLACK', 9, C.soft, { ox: 0.5 });
      let held = false, tension = 0.5, vel = 0, done = 0, fill = 0, band = 0.5, phase = 0, spin = 0, rest = 1.2;
      const pad = g.add(S.add.rectangle(MID, 148, 384, 112, 0xffffff, 0.001).setInteractive({ useHandCursor: true }));
      pad.on('pointerdown', () => { held = true; }).on('pointerup', () => { held = false; }).on('pointerout', () => { held = false; });
      const name = () => { label.setText(`Bales ${done}/4`); want.setText(done < 4 ? `This bale pays toward: ${BALES[done][0]}` : ''); };
      name();
      g.tick = (sec, now) => {
        const on = held || g.keys.has('Space');
        const size = 0.34 - done * 0.045;                                 // the band narrows
        phase += sec * (0.8 + done * 0.3);
        band = 0.5 + Math.sin(phase) * 0.2 + Math.sin(phase * 2.3) * 0.08;
        vel = Math.max(-0.6, Math.min(0.6, vel + (on ? 2.2 : -2.2) * sec));
        tension += vel * sec;
        if (tension < 0 || tension > 1) { tension = Math.max(0, Math.min(1, tension)); vel = 0; }
        rest -= sec;
        const good = Math.abs(tension - band) < size / 2;
        if (good) { fill += sec / 7; spin += sec * 9; }
        if (rest <= 0 && (tension >= 0.99 || tension <= 0.01)) {
          rest = 1.6;
          fill = Math.max(0, fill - 0.3);
          g.bad(tension > 0.5 ? 'The thread snapped. Ease off sooner.' : 'The thread tangled. Keep it moving.');
          tension = band; vel = 0;
        }
        if (fill >= 1 && !g.over) {
          g.good(250, 150, BALES[done][1]);
          done++; fill = 0; rest = 1.5;
          name();
          if (done >= 4) g.end(true);
        }
        worker.y = 204 - (on ? 2 : 0);
        art.clear();
        // the thread, from the basin of cocoons to the reel
        art.fillStyle(0x8a6a50).fillEllipse(150, 188, 46, 18).fillStyle(0x9cc0dc).fillEllipse(150, 185, 38, 10);
        for (let i = 0; i < 5; i++) art.fillStyle(0xfff4d8).fillEllipse(138 + i * 6, 184 + (i % 2) * 3, 7, 5);
        const sag = (1 - tension) * 34 + (tension > 0.85 ? Math.sin(now / 25) * 2 : 0);
        art.lineStyle(1.5, good ? 0xfff4d8 : 0xff9a7a).beginPath().moveTo(150, 184).lineTo(196, 150 + sag).lineTo(256, 122 + sag * 0.4).strokePath();
        art.lineStyle(3, 0x5a3622).strokeCircle(266, 134, 24);
        for (let i = 0; i < 6; i++) art.lineStyle(2, 0xb8844e).lineBetween(266, 134, 266 + Math.cos(spin + i * 1.047) * 24, 134 + Math.sin(spin + i * 1.047) * 24);
        art.fillStyle(0xfff4d8).fillCircle(266, 134, 4 + fill * 13);
        for (let i = 0; i < 4; i++) {
          art.fillStyle(0x2a1a22).fillRect(308, 180 - i * 22, 34, 18);
          if (i < done) art.fillStyle(0xfff4d8).fillRect(310, 182 - i * 22, 30, 14).fillStyle(0xc8402e).fillRect(318, 182 - i * 22, 3, 14).fillRect(330, 182 - i * 22, 3, 14);
        }
        // the tension gauge
        art.fillStyle(0x1a1020).fillRect(387, 106, 18, 88);
        art.fillStyle(0x6aaa5a).fillRect(388, 194 - (band + size / 2) * 88, 16, size * 88);
        art.fillStyle(good ? 0xffffff : 0xff6a5a).fillRect(382, 192 - tension * 88, 28, 4);
        art.fillStyle(0x1a1020).fillRect(236, 172, 60, 6).fillStyle(0xffd75e).fillRect(237, 173, 58 * Math.min(1, fill), 4);
      };
    },
  }, finish);
}

export const GAMES = { rail, ships, reel };
