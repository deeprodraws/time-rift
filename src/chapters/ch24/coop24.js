// Chapter 24's co-op quests. Each one is a job for two people who see
// different things, built on the shared co-op module (src/core/coop.js):
//   raid  London 1940: the radar operator calls the real bomber, the
//         searchlight crew swings the beam onto that sector
//   line  Eastern Front 1942: a partisan lookout calls the dark gap between
//         the patrol lamps, the other partisan runs across the tracks there
//   land  The Pacific, 1943: the beach spotter calls the gap in the reef,
//         the landing craft pilot steers through it against the current
// The reader sees the truth but cannot act. The doer can act but only sees
// the call. Four good rounds win, three misses start the job again. Alone, or
// with nobody in the other seat, you do both jobs in one panel.
// Facts from Stearns, World Civilizations, ch 24.
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { createMission } from '../../core/coop.js';

const L = 48, R = 432, MID = 240;
const INK = '#f3ecdc', GOLD = '#ffe6a8', SOFT = '#b8bcc8', GOOD = '#b0d890', BAD = '#ff9a8a';
export const NEED = 4, HEARTS = 3, ROUND_MS = 9000;

export const COOP = {
  raid: {
    id: 'c24_raid', flag: 'c24_raid_done', reader: 'radar', doer: 'light', n: 6,
    title: 'Radar and searchlight', readName: 'Radar operator', doName: 'Searchlight crew',
    readHelp: 'The real bomber shows in the same sector every sweep. Static jumps about. Click its sector to call it.',
    doHelp: 'Swing the beam to the called sector with LEFT/RIGHT or a click, then press SPACE or Light. The lamp is heavy and drifts.',
    go: 'Light', drift: 1500, beam: 'c24_beam',
    facts: [
      'Radar let the British track German planes as they came in.',
      'A smaller British air force held off the German air attack.',
      'The raids on London seemed only to raise the people\'s spirit.',
    ],
    learn: [
      'Radar helped Britain win the Battle of Britain in 1940',
      'Hitler could not knock Britain out of the war from the air',
    ],
  },
  line: {
    id: 'c24_line', flag: 'c24_line_done', reader: 'lookout', doer: 'cross', n: 5,
    title: 'Behind the lines', readName: 'Partisan lookout', doName: 'Partisan runner',
    readHelp: 'Patrol lamps light the tracks. Only one stretch stays dark the whole time. Click it to call it.',
    doHelp: 'Move to the called stretch with LEFT/RIGHT or a click, then press SPACE or Run.',
    go: 'Run', drift: 0,
    facts: [
      'Nazi cruelty to the Slavic peoples drove hundreds of thousands to join the partisans.',
      'Partisans fought behind the German lines for the rest of the war.',
      'The Soviet armies fell back east rather than surrender.',
    ],
    learn: [
      'Partisans fought the Germans from behind their own lines',
      'Soviet resistance did not collapse, even after huge losses',
    ],
  },
  land: {
    id: 'c24_land', flag: 'c24_land_done', reader: 'spot', doer: 'steer', n: 5,
    title: 'Through the reef', readName: 'Beach spotter', doName: 'Landing craft pilot',
    readHelp: 'Waves break white over the reef. The gap is the one patch that stays calm. Click it to call it.',
    doHelp: 'Steer to the called gap with LEFT/RIGHT or a click, then press SPACE or Go. The current pushes the boat.',
    go: 'Go', drift: 1100,
    facts: [
      'The Allies attacked a double ring of island fortresses around Japan.',
      'Air, sea and land forces worked together in each landing.',
      'By early 1944 the Allies were close enough to strike at Japan.',
    ],
    learn: [
      'Once the Allies ruled the air and sea, they could take the islands',
      'Amphibious landings took key islands one at a time',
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
  const scope = box(MID, SCOPE, WIDE, 40, key === 'raid' ? 0x062014 : key === 'line' ? 0x0a0e18 : 0x1a3a5a, 0.92).setStrokeStyle(1, 0x8a96a8);
  const cells = [];
  for (let i = 0; i < N; i++) {
    const c = { i };
    if (key === 'raid') {
      c.base = box(cx(i), SCOPE, step - 6, 32, 0x0c3a20, 0.6);
      c.dot = add(S.add.circle(cx(i), SCOPE, 4, 0x9aff9a, 0));
    } else if (key === 'line') {
      c.base = box(cx(i), SCOPE + 8, step - 4, 4, 0x4a4a52);   // a stretch of track
      c.dot = add(S.add.ellipse(cx(i), SCOPE + 4, 30, 18, 0xffe6a0, 0).setBlendMode(1));   // lamp light
      c.lamp = box(cx(i), SCOPE - 12, 3, 8, 0xffe6a0, 0);
    } else {
      c.base = box(cx(i), SCOPE + 6, step - 6, 10, 0x8a7a5a, 0.7);   // the reef
      c.dot = add(S.add.image(cx(i), SCOPE + 4, S.textures.exists('c24_foam') ? 'c24_foam' : '__WHITE').setAlpha(0));
    }
    c.zone = add(S.add.rectangle(cx(i), SCOPE, step - 2, 40, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => callCell(i));
    cells.push(c);
  }
  const sweep = key === 'raid' ? box(X0 - 20, SCOPE, 2, 36, 0x9aff9a, 0.8) : null;
  const callMark = T(0, SCOPE - 30, 'v', 12, GOLD, { ox: 0.5 }).setVisible(false);
  const cover = box(MID, SCOPE, WIDE, 40, 0x000000, 0.75).setVisible(false);
  const coverText = T(MID, SCOPE - 6, '', 11, SOFT, { ox: 0.5 }).setVisible(false);

  // The doer's view: where the beam, the runner or the boat is.
  const field = box(MID, FIELD, WIDE, 56, key === 'raid' ? 0x0e1428 : key === 'line' ? 0x1a2030 : 0x24486e, 0.85).setStrokeStyle(1, 0x8a96a8);
  const slots = [];
  for (let i = 0; i < N; i++) {
    slots.push(box(cx(i), FIELD + 22, step - 8, 3, 0x5a6a80));
    add(S.add.rectangle(cx(i), FIELD, step - 2, 56, 0xffffff, 0.001)).setInteractive({ useHandCursor: true }).on('pointerdown', () => tapSlot(i));
  }
  const callArrow = T(0, FIELD - 34, 'v', 12, GOLD, { ox: 0.5 }).setVisible(false);
  let actor;
  if (key === 'raid') actor = add(S.add.triangle(cx(0), FIELD + 24, 16, 52, 0, 0, 32, 0, 0xfff4c0, 0.5).setOrigin(0.5, 1).setBlendMode(1));
  else if (key === 'line') actor = add(S.textures.exists('c24_partisan2') ? S.add.image(cx(0), FIELD + 22, 'c24_partisan2').setOrigin(0.5, 1) : S.add.rectangle(cx(0), FIELD + 10, 8, 24, 0x6a5a3a));
  else actor = add(S.textures.exists('c24_landingcraft') ? S.add.image(cx(0), FIELD + 22, 'c24_landingcraft').setOrigin(0.5, 1).setScale(0.5) : S.add.rectangle(cx(0), FIELD + 14, 30, 12, 0x5a6a50));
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
  }
  function confirm() {
    if (E.over || !does() || E.resolved === r()) return;
    if (callNow() < 0) { say(reads() ? 'Make the call first, up on the ' + (key === 'raid' ? 'radar.' : key === 'line' ? 'tracks.' : 'reef.') : 'Wait for your partner to call it.', SOFT); return; }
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
      say(v[1] === 'time' ? 'Too slow. That one got through.' : 'Wrong place. That one got through.', BAD);
    }
  }));
  offs.push(m.on('reset', () => { if (!m.get('done', false)) say('Three got through. The job starts again.', BAD); }));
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
    if (code === 'ArrowLeft' || code === 'KeyA') E.cur = Math.max(0, E.cur - 1);
    else if (code === 'ArrowRight' || code === 'KeyD') E.cur = Math.min(N - 1, E.cur + 1);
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
    if (amRunner && E.resolved !== r() && E.t - E.roundAt > ROUND_MS) resolve('time');
    if (amRunner && spec.drift && E.t - E.lastDrift > spec.drift) {
      E.lastDrift = E.t;
      const push = key === 'land' ? 1 : (Math.random() < 0.5 ? -1 : 1);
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
    const frac = Math.max(0, 1 - (E.t - E.roundAt) / ROUND_MS);
    clock.setSize(Math.round(200 * (D_ ? frac : 1)), 3).setPosition(MID - 100, 60);

    // reader view
    cover.setVisible(!R_); coverText.setVisible(!R_).setText(!R_ ? spec.readName + ' (your partner) watches here' : '');
    const now = E.t;
    if (key === 'raid') {
      const period = 2200, sx = X0 - 20 + ((now % period) / period) * (X1 - X0 + 40);
      sweep.setPosition(Math.round(sx), SCOPE);
      if (now - E.shuffleAt > 650) { E.shuffleAt = now; E.noise = [pick(N, tc), pick(N, tc)]; E.noiseAt = now; }
      cells.forEach(c => {
        let a = 0;
        if (c.i === tc) { const behind = sx - cx(c.i); a = behind >= 0 && behind < 120 ? 1 - behind / 120 : 0; }
        if ((E.noise || []).includes(c.i) && now - E.noiseAt < 280) a = Math.max(a, 0.9);
        c.dot.setFillStyle(0x9aff9a, R_ ? a : 0);
      });
    } else {
      if (now - E.shuffleAt > (key === 'line' ? 700 : 520)) {
        E.shuffleAt = now;
        const quiet = pick(N, tc);
        E.lit = cells.map(c => c.i !== tc && (key === 'line' ? c.i !== quiet : Math.random() < 0.72));
      }
      cells.forEach(c => {
        const on = R_ && tc >= 0 && E.lit && E.lit[c.i];
        if (key === 'line') { c.dot.setFillStyle(0xffe6a0, on ? 0.45 : 0); c.lamp.setFillStyle(0xffe6a0, on ? 1 : 0); }
        else c.dot.setAlpha(on ? 0.95 : 0);
      });
    }
    callMark.setVisible(cc >= 0 && R_).setPosition(cx(Math.max(0, cc)), SCOPE - 30);

    // doer view
    fieldCover.setVisible(!D_); fieldText.setVisible(!D_).setText(!D_ ? spec.doName + ' (your partner) acts here' : '');
    callArrow.setVisible(cc >= 0 && D_).setPosition(cx(Math.max(0, cc)), FIELD - 34);
    actor.setPosition(Math.round(actor.x + (cx(E.cur) - actor.x) * 0.3), actor.y);
    goBtn.setVisible(D_);
    slots.forEach((s, i) => s.setFillStyle(i === cc && D_ ? 0xffe6a8 : 0x5a6a80));
  }

  return E;
}
