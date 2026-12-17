// Chapter 29's co-op quests. Each one is a job for two people who see
// different things, built on the shared co-op module (src/core/coop.js):
//   supply  Quemoy, 1958: the shore watcher sees where the shells fall and
//           calls the one quiet beach, the boat pilot brings the supply boat
//           in there against the current
//   crane   A Hyundai yard on Korea's southeast coast: the shipwright reads
//           the plan and calls the empty slot, the crane operator swings the
//           hull block over it and drops it in
//   water   A people's commune, 1958: the terrace watcher calls the paddy
//           that is going dry, the sluice keeper opens its gate
// The reader sees the truth but cannot act. The doer can act but only sees
// the call. Four good rounds win, three misses start the job again. Alone, or
// with nobody in the other seat, you do both jobs in one panel.
// Facts from Stearns, World Civilizations, ch 29.
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { createMission } from '../../core/coop.js';

const L = 48, R = 432, MID = 240;
const INK = '#f3ecdc', GOLD = '#ffe6a8', SOFT = '#b8bcc8', GOOD = '#b0d890', BAD = '#ff9a8a';
export const NEED = 4, HEARTS = 3, ROUND_MS = 9000;

export const COOP = {
  supply: {
    id: 'c29_supply', flag: 'c29_supply_done', reader: 'watch', doer: 'steer', n: 5,
    title: 'Supplies for Quemoy', readName: 'Shore watcher', doName: 'Boat pilot',
    readHelp: 'Shells burst on the beaches. One beach stays quiet the whole time. Click it to call it.',
    doHelp: 'Steer to the called beach with LEFT/RIGHT or a click, then press SPACE or Land. The current pushes the boat.',
    go: 'Land', drift: 1300,
    miss: ['Too slow. The shelling started again.', 'Wrong beach. The boat had to turn back.'],
    reset: 'Three runs failed. The supply job starts again.',
    facts: [
      'In 1955 and 1958 the communists shelled Quemoy and Matsu, two small islands held by the nationalists.',
      'The United States backed its ally, and a wider war looked possible.',
      'Communist China agreed to fire only on alternate days, and U.S. ships supplied the islands on the off days.',
    ],
    learn: [
      'The United States backed Chiang Kai-shek\'s regime on Taiwan',
      'Firing on alternate days let both sides save face, and the fight eased into leaflet bombardments',
    ],
  },
  crane: {
    id: 'c29_crane', flag: 'c29_crane_done', reader: 'plan', doer: 'lift', n: 6,
    title: 'Building the tanker', readName: 'Shipwright', doName: 'Crane operator',
    readHelp: 'Welders flash on the finished blocks. One slot on the plan stays empty the whole time. Click it to call it.',
    doHelp: 'Move the hook over the called slot with LEFT/RIGHT or a click, then press SPACE or Drop. The block swings.',
    go: 'Drop', drift: 2500, round: 14000,   // the reader needs time to find the slot first
    miss: ['Too slow. The block swung away.', 'Wrong slot. The block has to come back up.'],
    reset: 'Three bad drops. The shipwright starts the plan again.',
    facts: [
      'Hyundai was the creation of Chung Ju-yung, who walked 150 miles to Seoul for his first job at 16.',
      'Hyundai built ships, including petroleum supertankers, along Korea\'s southeastern coast.',
      'Workers held almost worshipful ceremonies when a new tanker was launched.',
    ],
    learn: [
      'Government aid and big firms like Hyundai drove South Korea\'s growth',
      'By the 1970s Korea competed with Japan in steel, ships and cars',
    ],
  },
  water: {
    id: 'c29_water', flag: 'c29_water_done', reader: 'watch', doer: 'gate', n: 5,
    title: 'Water for the terraces', readName: 'Terrace watcher', doName: 'Sluice keeper',
    readHelp: 'Water glints on the wet paddies. The dry one never shines. Click it to call it.',
    doHelp: 'Walk to the called gate with LEFT/RIGHT or a click, then press SPACE or Open.',
    go: 'Open', drift: 0,
    miss: ['Too slow. That paddy dried out.', 'Wrong gate. A wet paddy flooded.'],
    reset: 'Three paddies lost. The watering starts again.',
    facts: [
      'The Great Leap Forward set the communes to make cement for irrigation projects.',
      'Commune leaders and labor brigade heads ran every part of their members\' lives.',
      'Drought joined the communes\' failures and turned the Leap into a giant step backward.',
    ],
    learn: [
      'Mao\'s Great Leap Forward pushed industry into the peasant communes',
      'Drought and failed plans brought the worst famine of the communist era',
    ],
  },
};

// One mission object per job, made when the world scene starts. When anyone
// finishes the job, onDone runs for every player in the room.
export function makeMissions(S, onDone) {
  const out = {};
  for (const [key, spec] of Object.entries(COOP)) {
    const m = createMission(S, spec.id, [spec.reader, spec.doer]);
    m.on('done', v => { if (v) onDone(spec.flag); });
    if (m.get('done', false)) onDone(spec.flag);
    out[key] = m;
  }
  return out;
}

const pick = (n, not) => { let c; do { c = Math.floor(Math.random() * n); } while (n > 1 && c === not); return c; };

// playCoop(S, root, m, key, role, onEnd): role is the seat this player sat
// down at. onEnd(won) closes the panel.
export function playCoop(S, root, m, key, role, onEnd) {
  const spec = COOP[key];
  const other = role === spec.reader ? spec.doer : spec.reader;
  const E = { S, root, spec, m, role, over: false, cur: 0, call: null, t: 0, lastDrift: 0, roundAt: 0, resolved: 0, shuffleAt: 0 };
  const roundMs = spec.round || ROUND_MS;
  // the crane block holds still for a full swing after you move it, so it
  // doesn't jump off the slot you just aimed at
  const calm = () => { if (key === 'crane') E.lastDrift = E.t; };
  window.__coop = E;   // for a test robot
  const timers = [], offs = [];

  const add = o => { E.layer.add(o); return o; };
  const T = (x, y, s, size = 12, color = INK, o = {}) => add(txt(S, x, y, s, { size, color, ...o }));
  const box = (x, y, w, h, col, a = 1) => add(S.add.rectangle(x, y, w, h, col, a));
  const later = (ms, fn) => { const t = S.time.delayedCall(ms, () => { if (!E.closed) fn(); }); timers.push(t); return t; };
  const say = (s, col = INK) => { if (E.feed) E.feed.setText(s).setColor(col); };

  // Seats. If mine is taken, take the other one. If both are, wait.
  let mine = m.claimRole(role) ? role : (m.claimRole(other) ? other : null);
  E.role = mine;
  const both = () => m.isSolo() || !m.holder(mine === spec.reader ? spec.doer : spec.reader);
  const reads = () => mine === spec.reader || both();
  const does = () => mine === spec.doer || both();

  const close = won => {
    if (E.closed) return;
    E.closed = true;
    if (mine) m.releaseRole(mine);
    onEnd(won);
  };

  const keydown = ev => { if (!E.closed && E.key) E.key(ev.code); };
  const upd = (t, d) => { if (!E.closed && E.tick) E.tick(Math.min(d, 50)); };
  S.input.keyboard.on('keydown', keydown);
  S.events.on('update', upd);
  root.once('destroy', () => {
    E.closed = true;
    S.input.keyboard.off('keydown', keydown); S.events.off('update', upd);
    timers.forEach(t => t.remove(false));
    offs.forEach(f => f());
    if (mine) m.releaseRole(mine);
    if (window.__coop === E) window.__coop = null;
  });

  E.layer = S.add.container(0, 0);
  root.add(E.layer);
  add(button(S, R - 36, 28, 40, 12, 'Quit', () => close(false), { size: 12 }));

  if (!mine) {
    T(MID, 100, 'Two other players are already doing this job.', 12, SOFT, { ox: 0.5 });
    add(button(S, MID - 40, 140, 80, 16, 'Leave', () => close(false), { size: 12 }));
    E.key = code => { if (code === 'Escape' || code === 'Space') close(false); };
    return E;
  }

  // ---------------------------------------------------------- the two views
  const N = spec.n, step = Math.floor(364 / N), X0 = MID - (N - 1) * step / 2, X1 = MID + (N - 1) * step / 2;
  const cx = i => Math.round(X0 + i * step);
  const WIDE = Math.round(X1 - X0 + step + 4);   // both views hold every cell
  const SCOPE = 96, FIELD = 168;

  const head = T(MID, 46, '', 11, SOFT, { ox: 0.5, wrap: 360, align: 'center' });
  E.icons = [0, 1, 2].map(i => add(S.add.star(L + 6 + i * 13, 62, 4, 2, 5.5, 0xc8564a).setStrokeStyle(1, 0x401410)));
  const score = T(R - 2, 56, '', 12, GOLD, { ox: 1 });
  const clock = box(MID, 60, 1, 3, 0xffe6a8).setOrigin(0, 0.5);

  // The reader's view: one panel of N cells.
  const scope = box(MID, SCOPE, WIDE, 40, key === 'supply' ? 0x1a3a5a : key === 'crane' ? 0x0c2a4a : 0x2a4a2a, 0.92).setStrokeStyle(1, 0x8a96a8);
  const cells = [];
  for (let i = 0; i < N; i++) {
    const c = { i };
    if (key === 'supply') {
      // seen from the tower: surf, a beach with a dune behind it, a pillbox
      box(cx(i), SCOPE + 14, step - 4, 8, 0x2a5a7a, 1);
      for (let k = 0; k < 4; k++) box(cx(i) - step / 2 + 6 + k * (step - 10) / 3, SCOPE + 11, 8, 1, 0xd8ecf4, 0.7);
      c.base = box(cx(i), SCOPE + 6, step - 6, 9, 0xd8c8a0, 1);
      box(cx(i), SCOPE - 2, step - 6, 7, 0x8a7a52, 1);   // the dune, in shade
      box(cx(i), SCOPE - 5, step - 6, 2, 0xa8986a, 1);   // its lit crest
      box(cx(i) + step / 4, SCOPE - 9, 8, 5, 0x6a6a5e, 1);   // a pillbox
      box(cx(i) + step / 4, SCOPE - 9, 4, 1, 0x1a1a20, 1);
      c.crater = add(S.add.ellipse(cx(i) - 6, SCOPE + 6, 12, 4, 0x3a2e22, 0));
      c.smoke = add(S.add.ellipse(cx(i) - 6, SCOPE - 4, 14, 18, 0x9a9aa2, 0));
      c.dot = add(S.add.circle(cx(i) - 6, SCOPE + 3, 9, 0xffb050, 0).setBlendMode(1));   // shell burst
    } else if (key === 'crane') {
      // the plan: blue paper, a slot outline, and a filled block where it is built
      c.base = box(cx(i), SCOPE + 2, step - 10, 22, 0x0c2a4a, 1).setStrokeStyle(1, 0x9ac0e8);
      c.fill = box(cx(i), SCOPE + 2, step - 14, 18, 0x5a7a9a, 0);
      c.dot = add(S.add.star(cx(i), SCOPE - 4, 4, 2, 5, 0xfff4c0, 0).setBlendMode(1));   // weld spark
    } else {
      box(cx(i), SCOPE + 14, step - 4, 4, 0x3a4a22, 1);   // the bund, shaded face
      box(cx(i), SCOPE - 6, step - 4, 2, 0x9ab86a, 1);   // the bund's lit top edge
      c.base = box(cx(i), SCOPE + 4, step - 6, 18, 0x6a5a3a, 0.9);   // a paddy, dry earth
      for (let k = 0; k < 3; k++) box(cx(i) - 10 + k * 10, SCOPE + 4 + (k % 2) * 4, 6, 1, 0x4a3a22, 0.9);   // cracks
      c.water = box(cx(i), SCOPE + 4, step - 10, 14, 0x5a8aa8, 0);
      c.dot = add(S.add.rectangle(cx(i), SCOPE + 1, step - 18, 2, 0xe8f4ff, 0).setBlendMode(1));   // glint
      for (let k = -2; k <= 2; k++) add(S.add.rectangle(cx(i) + k * 7, SCOPE - 4, 1, 4, 0x8ab05a, 0.9));   // rice shoots
    }
    c.zone = add(S.add.rectangle(cx(i), SCOPE, step - 2, 40, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => callCell(i));
    cells.push(c);
  }
  const callMark = T(0, SCOPE - 30, 'v', 12, GOLD, { ox: 0.5 }).setVisible(false);
  const cover = box(MID, SCOPE, WIDE, 40, 0x000000, 0.75).setVisible(false);
  const coverText = T(MID, SCOPE - 6, '', 11, SOFT, { ox: 0.5 }).setVisible(false);

  // The doer's view: where the boat, the hook or the sluice keeper is.
  const field = box(MID, FIELD, WIDE, 56, key === 'supply' ? 0x24486e : key === 'crane' ? 0x2a2e38 : 0x3a4a30, 0.4).setStrokeStyle(1, 0x8a96a8);
  const slots = [];
  for (let i = 0; i < N; i++) {
    if (key === 'water') add(S.textures.exists('c29_sluice') ? S.add.image(cx(i), FIELD + 20, 'c29_sluice').setOrigin(0.5, 1) : S.add.rectangle(cx(i), FIELD + 10, 10, 16, 0x6a4a32));
    if (key === 'supply') { box(cx(i), FIELD + 25, step - 10, 4, 0xd8c8a0, 0.9); box(cx(i), FIELD + 27, step - 10, 2, 0x8a7a52, 0.9); for (let k = 0; k < 3; k++) box(cx(i) - 14 + k * 12, FIELD - 14 + k * 9, 10, 1, 0xc8e0f0, 0.5); }
    if (key === 'crane') {
      box(cx(i), FIELD + 19, step - 2, 12, 0x7a2e24, 1);   // the hull, red lead paint
      box(cx(i), FIELD + 13, step - 2, 1, 0xb8564a, 1);
      box(cx(i), FIELD + 15, step - 12, 7, 0x14161c, 1).setStrokeStyle(1, 0x5a6a80);   // the empty slot in it
    }
    slots.push(box(cx(i), FIELD + 22, step - 8, 3, 0x5a6a80));
    add(S.add.rectangle(cx(i), FIELD, step - 2, 56, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => tapSlot(i));
  }
  if (key === 'crane') {
    box(MID, FIELD - 26, WIDE - 8, 3, 0xe8b84a, 1);   // the gantry rail
    box(MID, FIELD - 24, WIDE - 8, 1, 0x6a5020, 1);
  }
  if (key === 'water') { box(MID, FIELD + 23, WIDE - 8, 4, 0x5a8aa8, 0.9); box(MID, FIELD + 22, WIDE - 8, 1, 0xc8e0f0, 0.6); }   // the cement channel
  const callArrow = T(0, FIELD - 34, 'v', 12, GOLD, { ox: 0.5 }).setVisible(false);
  let actor, cable = null;
  if (key === 'supply') actor = add(S.textures.exists('c29_supplyboat') ? S.add.image(cx(0), FIELD + 22, 'c29_supplyboat').setOrigin(0.5, 1).setScale(0.42) : S.add.rectangle(cx(0), FIELD + 14, 30, 12, 0x5a6a50));
  else if (key === 'crane') {
    cable = box(cx(0), FIELD - 25, 1, 22, 0x8a94a0).setOrigin(0.5, 0);
    actor = add(S.textures.exists('c29_hullblock') ? S.add.image(cx(0), FIELD + 8, 'c29_hullblock').setOrigin(0.5, 1).setScale(0.5) : S.add.rectangle(cx(0), FIELD, 26, 14, 0x8a3a2a));
  } else actor = add(S.textures.exists('c29_sluicekeeper') ? S.add.image(cx(0), FIELD + 26, 'c29_sluicekeeper').setOrigin(0.5, 1) : S.add.rectangle(cx(0), FIELD + 10, 8, 24, 0x4a5a6a));
  const goBtn = add(button(S, MID - 30, FIELD + 32, 60, 14, spec.go, () => confirm(), { size: 12 }));
  const fieldCover = box(MID, FIELD, WIDE, 56, 0x000000, 0.75).setVisible(false);
  const fieldText = T(MID, FIELD - 6, '', 11, SOFT, { ox: 0.5 }).setVisible(false);
  E.feed = T(MID, 221, '', 11, INK, { ox: 0.5, wrap: 388, align: 'center' });

  // ---------------------------------------------------------- shared state
  const r = () => m.get('r', 0);
  const truthCell = () => { const t = m.get('truth', null); return t && t[0] === r() ? t[1] : -1; };
  const callNow = () => { const c = m.get('call', null); return c && c[0] === r() ? c[1] : -1; };

  function callCell(i) {
    if (E.over || !reads() || truthCell() < 0) return;
    m.setState('call', [r(), i]);
    sfx.play('click');
  }
  function tapSlot(i) {
    if (E.over || !does()) return;
    if (E.cur === i) return confirm();
    E.cur = i;
    calm();
  }
  function confirm() {
    if (E.over || !does() || E.resolved === r()) return;
    if (callNow() < 0) { say(reads() ? 'Make the call first, up on the ' + (key === 'supply' ? 'shore.' : key === 'crane' ? 'plan.' : 'terraces.') : 'Wait for your partner to call it.', SOFT); return; }
    resolve(E.cur === truthCell() ? 'hit' : 'miss');
  }

  // Only the player at the doer's seat (or a player doing both) runs the rounds.
  function newRound() {
    if (E.closed || m.get('done', false)) return;
    const n = r() + 1, last = m.get('truth', null);
    m.setState('truth', [n, pick(N, last ? last[1] : -1)]);
    m.setState('r', n);
    E.roundAt = E.t;
  }
  function resolve(kind) {
    E.resolved = r();
    if (kind === 'hit') {
      const h = m.get('hits', 0) + 1;
      m.setState('hits', h);
      m.setState('res', [r(), kind]);
      if (h >= NEED) { m.setState('done', true); return; }
    } else {
      m.setState('res', [r(), kind]);
      const left = m.get('hearts', HEARTS) - 1;
      if (left <= 0) { m.setState('hits', 0); m.setState('hearts', HEARTS); m.setState('reset', r()); }
      else m.setState('hearts', left);
    }
    later(1100, newRound);
  }

  // What everyone sees when a round ends.
  offs.push(m.on('res', v => {
    if (!v || v[0] !== r()) return;
    const hit = v[1] === 'hit';
    sfx.play(hit ? 'ok' : 'bad');
    if (hit) {
      burst(S, MID, 150, 0xffe6a8, 10, 24);
      say(spec.facts[Math.max(0, m.get('hits', 1) - 1) % spec.facts.length], GOOD);
    } else {
      S.cameras.main.shake(160, 0.006);
      say(spec.miss[v[1] === 'time' ? 0 : 1], BAD);
    }
  }));
  offs.push(m.on('reset', () => { if (!m.get('done', false)) say(spec.reset, BAD); }));
  offs.push(m.on('done', v => { if (v) win(); }));

  function win() {
    if (E.over) return;
    E.over = true;
    E.layer.removeAll(true);
    sfx.play('phase');
    T(MID, 54, 'Done!', 16, GOLD, { ox: 0.5 });
    T(MID, 82, both() ? 'You did both jobs.' : 'You did it together.', 12, SOFT, { ox: 0.5 });
    T(MID, 108, 'What you just learned', 12, SOFT, { ox: 0.5 });
    let y = 124;
    spec.learn.forEach(s => { y += T(L + 14, y, '- ' + s, 12, INK, { wrap: R - L - 28 }).height + 4; });
    add(button(S, MID - 40, 222, 80, 16, 'Continue', () => close(true), { size: 12 }));
    E.key = code => { if (code === 'Space' || code === 'Enter' || code === 'Escape') close(true); };
    E.tick = null;
  }

  // ---------------------------------------------------------- input and frame
  E.key = code => {
    if (E.over) return;
    if (code === 'Escape') return close(false);
    if (!does()) return;
    if (code === 'ArrowLeft' || code === 'KeyA') { E.cur = Math.max(0, E.cur - 1); calm(); }
    else if (code === 'ArrowRight' || code === 'KeyD') { E.cur = Math.min(N - 1, E.cur + 1); calm(); }
    else if (code === 'Space' || code === 'Enter') confirm();
  };

  E.tick = d => {
    E.t += d;
    if (m.get('done', false)) return win();
    const amRunner = does();
    if (amRunner && (truthCell() < 0 || m.get('hearts', 0) <= 0) && E.resolved !== -2) {
      if (!m.get('hearts', 0)) { m.setState('hits', 0); m.setState('hearts', HEARTS); }
      E.resolved = -2;
      newRound();
    }
    if (amRunner && E.resolved !== r() && E.t - E.roundAt > roundMs) resolve('time');
    if (amRunner && spec.drift && E.t - E.lastDrift > spec.drift) {
      E.lastDrift = E.t;
      const push = key === 'supply' ? 1 : (Math.random() < 0.5 ? -1 : 1);
      E.cur = Math.max(0, Math.min(N - 1, E.cur + push));
    }
    draw();
  };

  function draw() {
    const R_ = reads(), D_ = does(), tc = truthCell(), cc = callNow();
    head.setText(both() ? (m.isSolo() ? 'On your own you do both jobs.' : 'Nobody is at the other seat, so you do both jobs.')
      : 'You are the ' + (mine === spec.reader ? spec.readName : spec.doName).toLowerCase() + '.');
    if (!E.helped || E.helped !== (R_ && D_ ? 'both' : R_ ? 'r' : 'd')) {
      E.helped = R_ && D_ ? 'both' : R_ ? 'r' : 'd';
      say(R_ && D_ ? spec.readHelp : R_ ? spec.readHelp : spec.doHelp, INK);
      if (R_ && D_) later(4500, () => { if (!E.over && both()) say(spec.doHelp, INK); });
    }
    const hearts = m.get('hearts', HEARTS);
    E.icons.forEach((h, i) => h.setFillStyle(i < hearts ? 0xc8564a : 0x3a3a44));
    score.setText(`${m.get('hits', 0)}/${NEED}`);
    const frac = Math.max(0, 1 - (E.t - E.roundAt) / roundMs);
    clock.setSize(Math.round(200 * (D_ ? frac : 1)), 3).setPosition(MID - 100, 60);

    // reader view
    cover.setVisible(!R_); coverText.setVisible(!R_).setText(!R_ ? spec.readName + ' (your partner) watches here' : '');
    const now = E.t;
    if (now - E.shuffleAt > (key === 'crane' ? 700 : key === 'supply' ? 560 : 620)) {
      E.shuffleAt = now;
      const quiet = pick(N, tc);
      E.lit = cells.map(c => c.i !== tc && (key === 'crane' ? c.i !== quiet : Math.random() < 0.72));
      E.litAt = now;
    }
    const age = now - (E.litAt || 0);
    cells.forEach(c => {
      const on = R_ && tc >= 0 && E.lit && E.lit[c.i];
      if (key === 'supply') {
        const a = on ? Math.max(0, 1 - age / 260) : 0;
        c.dot.setFillStyle(0xffb050, a).setRadius(4 + 9 * (1 - a));
        c.smoke.setFillStyle(0x9a9aa2, on ? 0.75 * Math.max(0, 1 - age / 700) : 0).setPosition(c.smoke.x, SCOPE - 4 - age / 90);
        c.crater.setFillStyle(0x3a2e22, on ? 0.9 : 0);
      } else if (key === 'crane') {
        c.fill.setFillStyle(0x5a7a9a, on ? 0.9 : 0);
        c.dot.setFillStyle(0xfff4c0, on && age % 200 < 120 ? 1 : 0);
      } else {
        c.water.setFillStyle(0x5a8aa8, on ? 0.75 : 0);
        c.dot.setFillStyle(0xe8f4ff, on ? 0.9 * Math.max(0, 1 - age / 500) : 0);
      }
    });
    callMark.setVisible(cc >= 0 && R_).setPosition(cx(Math.max(0, cc)), SCOPE - 30);

    // doer view
    fieldCover.setVisible(!D_); fieldText.setVisible(!D_).setText(!D_ ? spec.doName + ' (your partner) acts here' : '');
    callArrow.setVisible(cc >= 0 && D_).setPosition(cx(Math.max(0, cc)), FIELD - 34);
    actor.setPosition(Math.round(actor.x + (cx(E.cur) - actor.x) * 0.3), actor.y);
    if (cable) cable.setPosition(actor.x, FIELD - 25);
    if (key === 'crane') actor.setAngle(Math.sin(now / 260) * 4);
    goBtn.setVisible(D_);
    slots.forEach((s, i) => s.setFillStyle(i === cc && D_ ? 0xffe6a8 : 0x5a6a80));
  }

  return E;
}
