// Chapter 27's co-op quests. Two players, two jobs, one shared result.
// Each one also works for a single player, who simply does both jobs.
//
//   c27_poster  Cuba, 1960s. The printer pulls prints at the press; the paster
//               takes them from the tray and pastes them on three walls.
//               (Cuba used cheap posters to carry its message: murals were
//               grand but costly and slow.)
//   c27_class   Cuba. The carrier brings school supplies from the truck; the
//               caller invites three farm families. (The new programs reached
//               the long-neglected countryside first.)
//   c27_water   Rio. The pumper keeps the pressure up; the fitter fits three
//               pipe joints and opens the tap at the top of the hill.
//               (In the favelas, people working together won basic services.)
//
// Spots come from the data: c27.coop = [{ id, mission, role, at, label, pic?, on?, off? }].
// The shared values live in src/core/coop.js missions, so both players see
// the same posters, supplies and pressure. Roles: when your partner is in the
// same place you each keep one job; alone, you do every job.
import { createMission } from '../../core/coop.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const MISSIONS = {
  c27_poster: { roles: ['printer', 'paster'], job: 'c27_poster_job', done: 'c27_poster_done', area: 'cuba',
                names: { printer: 'the printer', paster: 'the paster' },
                finish: ['Poster Printer', 'All three posters are up! A print costs little and goes up in a day. A mural takes months.'] },
  c27_class: { roles: ['carrier', 'caller'], job: 'c27_class_job', done: 'c27_class_done', area: 'cuba',
               names: { carrier: 'the carrier', caller: 'the caller' },
               finish: ['Volunteer Teacher', 'Supplies in, and every family is coming. The new schools reached the countryside first.'] },
  c27_water: { roles: ['pumper', 'fitter'], job: 'c27_water_job', done: 'c27_water_done', area: 'favela',
               names: { pumper: 'the pumper', fitter: 'the fitter' },
               finish: ['Community Organizer', 'Water at the top of the hill! Nobody gave us this. We built it together.'] },
};
const NEED = 3;              // posters, supplies, families, joints
const PRINT_MS = 1500;       // the press needs fresh ink between prints
const PUMP_MS = 150;         // fastest pumping counts
const PUMP_ADD = 8;
const TAP_NEED = 70;         // pressure needed at the tap
const DECAY = 3;             // pressure lost per second when sealed
const LEAK = 3;              // extra loss per second for each open joint
const USE_R = 22;            // how close to stand to use a spot
const CLICK_R = 34;

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const flags = S => S.state.flags;

// ---------------------------------------------------------------- set up (once per world scene)

export function create(S) {
  const st = S.c27co = { m: {}, spots: [], local: { holding: 0, box: 0 }, lastPrint: -1e9, lastPump: -1e9, busyAt: 0, p: 0, sendAt: 0, area: null };
  for (const [id, def] of Object.entries(MISSIONS)) {
    const m = createMission(S, id, def.roles);
    st.m[id] = m;
    m.on('done', v => { if (v) finished(S, id); });
    // any change redraws the posters, joints and counts
    for (const k of ['stock', 'w0', 'w1', 'w2', 'sup', 'f0', 'f1', 'f2', 'p', 'j0', 'j1', 'j2']) m.on(k, () => { if (st.area) draw(S); });
  }
  st.label = txt(S, 0, 0, '', { ox: 0.5, color: '#fff1c8' }).setDepth(101).setVisible(false);
  const press = () => {
    if (!st.spots.length || S.busy() || S.time.now - st.busyAt < 220) return;
    // a person close by gets the SPACE press instead (WorldScene talks to them)
    if (S.npcs.some(n => n.img.visible !== false && n.x > -900 && Math.hypot(n.x - S.px, n.y - S.py) <= 24)) return;
    const s = nearest(S, USE_R);
    if (s) use(S, s);
  };
  S.input.keyboard.on('keydown-SPACE', press);
  S.input.keyboard.on('keydown-ENTER', press);
}

// ---------------------------------------------------------------- areas

export function enter(S, id, c) {
  const st = S.c27co;
  if (!st) return;
  st.spots.forEach(s => { if (s.img) s.img.destroy(); if (s.zone) s.zone.destroy(); if (s.count) s.count.destroy(); });
  st.spots = [];
  st.local.holding = 0; st.local.box = 0;   // a poster or a box does not travel
  st.area = c ? id : null;
  st.label.setVisible(false);
  if (!c || !c.coop || !c.coop.length) { st.area = null; return; }
  for (const def of c.coop) {
    const s = { ...def, x: tx(def.at[0]), y: ty(def.at[1]) };
    if (def.pic) {
      const base = def.off || (def.id.startsWith('wall') ? 'c27_posterwall' : def.on);
      s.img = S.add.image(tx(def.pic[0]), def.pic[1] * TILE + 16, base).setOrigin(0.5, 1);
      S.layer.add(s.img);
    }
    if (def.id === 'tray') { s.count = txt(S, s.x + 9, s.y - 26, '', { color: '#fff1c8' }); S.topLayer.add(s.count); }
    s.zone = S.add.rectangle(s.x, s.y - 8, 24, 24, 0x000000, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { if (!S.busy() && Math.hypot(s.x - S.px, s.y - S.py) <= CLICK_R) use(S, s); });
    s.zone.zy = -6e7;
    S.layer.add(s.zone);
    st.spots.push(s);
  }
  // the gauge by the pump
  const pump = st.spots.find(s => s.id === 'pump');
  if (pump) {
    pump.count = txt(S, pump.x, pump.y - 40, '', { ox: 0.5, color: '#9adcff' });
    S.topLayer.add(pump.count);
  }
  draw(S);
}

// ---------------------------------------------------------------- what is where

const isDone = (S, mid) => !!flags(S)[MISSIONS[mid].done] || !!S.c27co.m[mid].get('done', false);
const active = (S, mid) => !!flags(S)[MISSIONS[mid].job] && !isDone(S, mid);
const count = (m, keys) => keys.filter(k => m.get(k, false)).length;
const W3 = ['w0', 'w1', 'w2'], F3 = ['f0', 'f1', 'f2'], J3 = ['j0', 'j1', 'j2'];
const maxP = m => 40 + 20 * count(m, J3);

// Is another player standing in this same place?
function partnerHere(S) {
  const hub = S.__coop, room = hub && hub.room;
  if (!room || room.migrating) return false;
  const seats = room.players || {};
  return Object.keys(seats).some(uid => uid !== hub.uid && seats[uid] && seats[uid].pos && seats[uid].pos.a === S.state.area);
}

// May I do this job now? Returns true, or a sentence saying why not.
function claim(S, mid, role) {
  if (!partnerHere(S)) return true;
  const m = S.c27co.m[mid], me = S.__coop.uid, h = m.holder(role);
  if (h === me) return true;
  if (h) return `Your partner is ${MISSIONS[mid].names[role]}. Take the other job.`;
  for (const r of MISSIONS[mid].roles) if (r !== role) m.releaseRole(r);
  m.claimRole(role);
  return true;
}

// What pressing SPACE at this spot would do: { text } or null when it does nothing.
function offer(S, s) {
  const st = S.c27co, m = st.m[s.mission];
  if (!active(S, s.mission)) return null;
  switch (s.id) {
    case 'press': return m.get('stock', 0) < NEED - count(m, W3) - st.local.holding ? { text: s.label } : null;
    case 'tray': return !st.local.holding && m.get('stock', 0) > 0 ? { text: s.label } : null;
    case 'wall0': case 'wall1': case 'wall2': return st.local.holding && !m.get('w' + s.id[4], false) ? { text: s.label } : null;
    case 'truck': return !st.local.box && m.get('sup', 0) < NEED ? { text: s.label } : null;
    case 'school': return st.local.box ? { text: s.label } : null;
    case 'fam0': case 'fam1': case 'fam2': return !m.get('f' + s.id[3], false) ? { text: s.label } : null;
    case 'pump': return { text: s.label };
    case 'j0': case 'j1': case 'j2': return !m.get(s.id, false) ? { text: s.label } : null;
    case 'tap': return { text: s.label };
  }
  return null;
}

function nearest(S, r) {
  let best = null, bd = r;
  for (const s of S.c27co.spots) {
    const d = Math.hypot(s.x - S.px, s.y - S.py);
    if (d <= bd && offer(S, s)) { best = s; bd = d; }
  }
  return best;
}

// ---------------------------------------------------------------- doing the jobs

function say(S, x, y, str, col = '#fff1c8') { floatText(S, S.sx(x), S.sy(y), str, col); }

function use(S, s) {
  const st = S.c27co, m = st.m[s.mission], now = S.time.now;
  const o = offer(S, s);
  if (!o) return;
  const ok = claim(S, s.mission, s.role);
  if (ok !== true) { say(S, s.x, s.y - 30, ok, '#ffb0a0'); sfx.play('error'); return; }
  switch (s.id) {
    case 'press': {
      if (now - st.lastPrint < PRINT_MS) { say(S, s.x, s.y - 30, 'Inking the stone...', '#c8c0b0'); return; }
      st.lastPrint = now;
      m.setState('stock', m.get('stock', 0) + 1);
      sfx.play('pickup'); burst(S, S.sx(s.x), S.sy(s.y - 14), 0xd6457a, 8, 16);
      say(S, s.x, s.y - 30, 'A fresh print on the tray');
      break;
    }
    case 'tray':
      m.setState('stock', m.get('stock', 0) - 1);
      st.local.holding = 1; sfx.play('pickup');
      say(S, s.x, s.y - 30, 'Got a poster. Paste it on a wall');
      break;
    case 'wall0': case 'wall1': case 'wall2': {
      st.local.holding = 0;
      m.setState('w' + s.id[4], true);
      sfx.play('phase'); burst(S, S.sx(s.x), S.sy(s.y - 20), 0xf2b134, 12, 22);
      const n = count(m, W3);
      say(S, s.x, s.y - 34, `Posters up: ${n}/${NEED}`, '#ffd75e');
      if (n >= NEED) m.setState('done', true);
      break;
    }
    case 'truck':
      st.local.box = 1; sfx.play('pickup');
      say(S, s.x, s.y - 30, 'Books and slates. Take them to the school');
      break;
    case 'school': {
      st.local.box = 0;
      m.setState('sup', Math.min(NEED, m.get('sup', 0) + 1));
      sfx.play('phase'); burst(S, S.sx(s.x), S.sy(s.y - 14), 0x2a4fa8, 10, 20);
      say(S, s.x, s.y - 30, `Supplies: ${m.get('sup', 0)}/${NEED}`, '#ffd75e');
      checkClass(S);
      break;
    }
    case 'fam0': case 'fam1': case 'fam2':
      m.setState('f' + s.id[3], true);
      sfx.play('coin'); burst(S, S.sx(s.x), S.sy(s.y - 14), 0x2f8a5a, 10, 20);
      say(S, s.x, s.y - 30, `Families invited: ${count(m, F3)}/${NEED}`, '#ffd75e');
      checkClass(S);
      break;
    case 'pump': {
      if (now - st.lastPump < PUMP_MS) return;
      st.lastPump = now;
      st.p = Math.min(maxP(m), Math.max(st.p, m.get('p', 0)) + PUMP_ADD);
      m.setState('pby', S.__coop.uid);
      m.setState('p', Math.round(st.p));
      sfx.play('step');
      if (st.p >= maxP(m)) say(S, s.x, s.y - 34, count(m, J3) < NEED ? 'Water spurts from an open joint' : 'Full pressure!', '#9adcff');
      break;
    }
    case 'j0': case 'j1': case 'j2':
      m.setState(s.id, true);
      sfx.play('phase'); burst(S, S.sx(s.x), S.sy(s.y - 10), 0x9adcff, 10, 18);
      say(S, s.x, s.y - 30, `Joints fitted: ${count(m, J3)}/${NEED}`, '#ffd75e');
      break;
    case 'tap': {
      const p = m.get('p', 0);
      if (count(m, J3) < NEED) { say(S, s.x, s.y - 30, 'Fit all three joints first', '#ffb0a0'); sfx.play('error'); return; }
      if (p < TAP_NEED) { say(S, s.x, s.y - 30, `Only a trickle. Pressure ${p}/${TAP_NEED}`, '#ffb0a0'); sfx.play('error'); return; }
      m.setState('done', true);
      break;
    }
  }
  draw(S);
  S.refresh();
}

function checkClass(S) {
  const m = S.c27co.m.c27_class;
  if (m.get('sup', 0) >= NEED && count(m, F3) >= NEED) m.setState('done', true);
}

// The mission is finished in the room. Everyone who was given the job gets it done.
function finished(S, mid) {
  const def = MISSIONS[mid], f = flags(S);
  if (!f[def.job] || f[def.done]) return;
  S.apply({ set: [def.done] });
  if (S.state.area !== def.area) return;
  sfx.play('phase');
  burst(S, S.sx(S.px), S.sy(S.py - 20), 0xf2b134, 16, 30);
  if (mid === 'c27_water') {
    const tap = S.c27co.spots.find(s => s.id === 'tap');
    if (tap) for (let i = 0; i < 4; i++) S.time.delayedCall(i * 250, () => burst(S, S.sx(tap.x), S.sy(tap.y - 12), 0x9adcff, 12, 24));
  }
  S.time.delayedCall(500, () => { if (!S.busy()) S.dialog.say([{ name: def.finish[0], text: def.finish[1] }]); });
}

// ---------------------------------------------------------------- every frame

export function update(S, time, dt) {
  const st = S.c27co;
  if (!st) return;
  if (S.busy()) st.busyAt = time;
  if (!st.area) return;
  // the pressure falls: worked out by whoever pumped last (or by you, alone)
  const w = st.m.c27_water;
  if (st.area === 'favela' && active(S, 'c27_water')) {
    const by = w.get('pby', null), hub = S.__coop, seats = hub && hub.room ? hub.room.players || {} : {};
    const mine = !by || by === hub.uid || !seats[by] || !partnerHere(S);
    if (mine) {
      st.p = Math.min(Math.max(0, Math.min(st.p, w.get('p', 0)) || w.get('p', 0)), maxP(w));
      const loss = (DECAY + LEAK * (NEED - count(w, J3))) * dt / 1000;
      if (st.p > 0) {
        st.p = Math.max(0, st.p - loss);
        if (time - st.sendAt > 250) { st.sendAt = time; w.setState('p', Math.round(st.p)); }
      }
    } else st.p = w.get('p', 0);
  }
  // the floating hint over the spot you could use
  const s = S.busy() ? null : nearest(S, USE_R + 4);
  if (s) {
    const o = offer(S, s);
    st.label.setText('SPACE: ' + o.text).setPosition(Math.round(S.sx(s.x)), Math.round(S.sy(s.y - 40))).setVisible(true);
  } else st.label.setVisible(false);
  const pump = st.spots.find(x => x.id === 'pump');
  if (pump && pump.count) pump.count.setText(active(S, 'c27_water') ? `Pressure ${w.get('p', 0)}` : '');
}

// Redraw posters, joints, the tray count.
function draw(S) {
  const st = S.c27co;
  for (const s of st.spots) {
    const m = st.m[s.mission];
    if (s.img) {
      let on = false;
      if (s.id.startsWith('wall')) on = m.get('w' + s.id[4], false) || isDone(S, s.mission);
      else if (s.id === 'tray') on = m.get('stock', 0) > 0;
      else if (s.id.startsWith('j')) on = m.get(s.id, false) || isDone(S, s.mission);
      if (s.id === 'tray') s.img.setVisible(on && active(S, s.mission));
      else s.img.setTexture(on ? s.on : (s.off || 'c27_posterwall'));
    }
    if (s.id === 'tray' && s.count) { const n = m.get('stock', 0); s.count.setText(n > 1 && active(S, s.mission) ? 'x' + n : ''); }
  }
}

// ---------------------------------------------------------------- for mod.js

export function refresh(S) {
  const st = S.c27co;
  if (!st) return;
  // finished in the room before you were given the job: it counts for you too
  for (const mid of Object.keys(MISSIONS)) {
    const f = flags(S), def = MISSIONS[mid];
    if (f[def.job] && !f[def.done] && st.m[mid].get('done', false)) S.time.delayedCall(0, () => finished(S, mid));
  }
  if (st.area) draw(S);
}

export function hud(S) {
  const st = S.c27co;
  if (!st || !st.area) return '';
  const role = (mid) => {
    if (!partnerHere(S)) return '';
    const me = S.__coop.uid, r = MISSIONS[mid].roles.find(x => st.m[mid].holder(x) === me);
    return r ? '  (you: ' + r + ')' : '';
  };
  if (st.area === 'cuba' && active(S, 'c27_poster')) {
    const m = st.m.c27_poster;
    return `Posters up ${count(m, W3)}/${NEED}  Prints ${m.get('stock', 0)}${st.local.holding ? '  Holding one' : ''}${role('c27_poster')}`;
  }
  if (st.area === 'cuba' && active(S, 'c27_class')) {
    const m = st.m.c27_class;
    return `Supplies ${m.get('sup', 0)}/${NEED}  Families ${count(m, F3)}/${NEED}${st.local.box ? '  Carrying books' : ''}${role('c27_class')}`;
  }
  if (st.area === 'favela' && active(S, 'c27_water')) {
    const m = st.m.c27_water;
    return `Joints ${count(m, J3)}/${NEED}  Pressure ${m.get('p', 0)}/${TAP_NEED}${role('c27_water')}`;
  }
  return '';
}

// Where the gold arrow should point for a co-op step: the next useful spot.
export function target(S, mid) {
  const st = S.c27co;
  if (!st || st.area !== MISSIONS[mid].area) return null;
  const m = st.m[mid], at = id => { const s = st.spots.find(x => x.id === id); return s ? { x: s.x, y: s.y, h: 18 } : null; };
  const mine = role => {
    if (!partnerHere(S)) return true;
    const h = m.holder(role);
    return !h || h === S.__coop.uid;
  };
  if (mid === 'c27_poster') {
    if (st.local.holding) return at(W3.map(k => 'wall' + k[1]).find(k => !m.get('w' + k[4], false)));
    if (m.get('stock', 0) > 0 && mine('paster')) return at('tray');
    return at('press');
  }
  if (mid === 'c27_class') {
    if (st.local.box) return at('school');
    if (m.get('sup', 0) < NEED && mine('carrier')) return at('truck');
    const fam = F3.findIndex(k => !m.get(k, false));
    return fam >= 0 ? at('fam' + fam) : at('truck');
  }
  if (mid === 'c27_water') {
    const j = J3.find(k => !m.get(k, false));
    if (j && mine('fitter')) return at(j);
    if (m.get('p', 0) >= TAP_NEED && !j && mine('fitter')) return at('tap');
    return at('pump');
  }
  return null;
}

// exported for tests
export const _test = { MISSIONS, offer, use, partnerHere, maxP, TAP_NEED, NEED };
