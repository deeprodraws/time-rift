// Chapter 30's co-op quests. Two players, two jobs, one shared result.
// Each one also works for a single player, who simply does both jobs.
//
//   c30_wall    Berlin, 1989. One player swings a hammer from the East side,
//               the other from the West. Three slabs come down. (The Wall was
//               breached from both sides: West and East Germany met.)
//   c30_burger  Moscow, 1990. The cook flips patties at the grill; the server
//               takes them from the pass and hands them down a line that goes
//               around the block. (The first McDonald's opened after 14 years
//               of talks.)
//   c30_report  Guatemala, 1998. The listener writes down three families'
//               stories; the sender wires each one abroad. (International
//               rights groups helped make the killings known.)
//
// Spots come from the data: c30.coop = [{ id, mission, role, at, label, pic? }].
// The shared values live in src/core/coop.js missions, so both players see the
// same slabs, burgers and stories. Roles: when your partner is in the same
// place you each keep one job; alone, you do every job.
import { createMission } from '../../core/coop.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const MISSIONS = {
  c30_wall: { roles: ['east', 'west'], job: 'c30_wall_job', done: 'c30_wall_done', area: 'berlin',
              names: { east: 'swinging from the East', west: 'swinging from the West' },
              finish: ['West Berliner', 'Three slabs down! East and West meet in the gap. Come and talk to me.'] },
  c30_burger: { roles: ['cook', 'server'], job: 'c30_burger_job', done: 'c30_burger_done', area: 'moscow',
                names: { cook: 'the cook', server: 'the server' },
                finish: ['Restaurant Cook', 'Everyone in the line got one! Go and tell Mr. Gorbachev how it went.'] },
  c30_report: { roles: ['listener', 'sender'], job: 'c30_report_job', done: 'c30_report_done', area: 'guatemala',
                names: { listener: 'the listener', sender: 'the sender' },
                finish: ['Rights Activist', 'All three stories went abroad. Now the world can read them. Come and talk to me.'] },
};
const SLABS = 3;          // slabs to bring down
const HITS = 6;           // hammer blows per slab
const HIT_MS = 280;       // the fastest swing
const SERVE = 5;          // people to feed in the line
const COOK_MS = 900;      // a patty needs this long on the grill
const BURN_MS = 3600;     // and is burnt after this
const STORIES = 3;
const WIRE_MS = 900;      // the telex needs a moment between stories
const USE_R = 22;         // how close to stand to use a spot
const CLICK_R = 34;

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const flags = S => S.state.flags;
const SL = [0, 1, 2], F3 = ['f0', 'f1', 'f2'];

// ---------------------------------------------------------------- set up (once per world scene)

export function create(S) {
  const st = S.c30co = { m: {}, spots: [], patty: null, lastHit: -1e9, lastWire: -1e9, busyAt: 0, area: null };
  for (const [id, def] of Object.entries(MISSIONS)) {
    const m = createMission(S, id, def.roles);
    st.m[id] = m;
    m.on('done', v => { if (v) finished(S, id); });
    for (const k of ['h0', 'h1', 'h2', 'b0', 'b1', 'b2', 'stock', 'served', 'f0', 'f1', 'f2', 'sent']) m.on(k, () => { if (st.area) draw(S); });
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
  const st = S.c30co;
  if (!st) return;
  st.spots.forEach(s => { if (s.img) s.img.destroy(); if (s.zone) s.zone.destroy(); if (s.count) s.count.destroy(); });
  st.spots = [];
  st.patty = null;   // a patty on the grill does not travel
  st.area = c ? id : null;
  st.label.setVisible(false);
  if (!c || !c.coop || !c.coop.length) { st.area = null; return; }
  for (const def of c.coop) {
    const s = { ...def, x: tx(def.at[0]), y: ty(def.at[1]) };
    if (def.pic) {
      const px = tx(def.pic[0]), py = def.pic[1] * TILE + 16;
      if (def.mission === 'c30_wall') s.img = S.add.image(px, py, 'c30_slab').setOrigin(0.5, 1).setTint(0x8289b8);   // night, as on the Wall beside it (NIGHT.berlin in world.js)
      else if (def.id === 'grill') { s.img = S.add.image(px + 1, py - 15, 'c30_patty').setOrigin(0.5, 1); s.img.zy = py + 1; }
      else if (def.id === 'pass') { s.img = S.add.image(px, py - 15, 'c30_burger').setOrigin(0.5, 1); s.img.zy = py + 1; }
      else if (def.id === 'telex') { s.img = S.add.image(px + 11, py - 14, 'c30_note').setOrigin(0.5, 1); s.img.zy = py + 1; }
      else { s.img = S.add.image(px, py - 30, 'c30_note').setOrigin(0.5, 1); s.img.zy = py + 2; }
      S.layer.add(s.img);
      if (def.id === 'pass' || def.id === 'telex') { s.count = txt(S, px + 14, py - 34, '', { color: '#fff1c8' }); S.topLayer.add(s.count); }
    }
    s.zone = S.add.rectangle(s.x, s.y - 8, 24, 24, 0x000000, 0).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { if (!S.busy() && Math.hypot(s.x - S.px, s.y - S.py) <= CLICK_R) use(S, s); });
    s.zone.zy = -6e7;
    S.layer.add(s.zone);
    st.spots.push(s);
  }
  draw(S);
}

// ---------------------------------------------------------------- what is where

const isDone = (S, mid) => !!flags(S)[MISSIONS[mid].done] || !!S.c30co.m[mid].get('done', false);
const active = (S, mid) => !!flags(S)[MISSIONS[mid].job] && !isDone(S, mid);
const broken = m => SL.filter(i => m.get('b' + i, false)).length;
const heard = m => F3.filter(k => m.get(k, false)).length;
const slabOf = s => +s.id[1];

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
  const m = S.c30co.m[mid], me = S.__coop.uid, h = m.holder(role);
  if (h === me) return true;
  if (h) return `Your partner is ${MISSIONS[mid].names[role]}. Take the other job.`;
  for (const r of MISSIONS[mid].roles) if (r !== role) m.releaseRole(r);
  m.claimRole(role);
  return true;
}

// What pressing SPACE at this spot would do: { text } or null when it does nothing.
function offer(S, s) {
  const st = S.c30co, m = st.m[s.mission];
  if (!active(S, s.mission)) return null;
  if (s.mission === 'c30_wall') return m.get('b' + slabOf(s), false) ? null : { text: s.label };
  switch (s.id) {
    case 'grill': return { text: st.patty === null ? 'put a patty on' : s.label };
    case 'pass': return m.get('stock', 0) > 0 ? { text: s.label } : null;
    case 'telex': return heard(m) > m.get('sent', 0) ? { text: s.label } : null;
    case 'f0': case 'f1': case 'f2': return !m.get(s.id, false) ? { text: s.label } : null;
  }
  return null;
}

function nearest(S, r) {
  let best = null, bd = r;
  for (const s of S.c30co.spots) {
    const d = Math.hypot(s.x - S.px, s.y - S.py);
    if (d <= bd && offer(S, s)) { best = s; bd = d; }
  }
  return best;
}

// ---------------------------------------------------------------- doing the jobs

function say(S, x, y, str, col = '#fff1c8') { floatText(S, S.sx(x), S.sy(y), str, col); }

function use(S, s) {
  const st = S.c30co, m = st.m[s.mission], now = S.time.now;
  const o = offer(S, s);
  if (!o) return;
  const ok = claim(S, s.mission, s.role);
  if (ok !== true) { say(S, s.x, s.y - 30, ok, '#ffb0a0'); sfx.play('bad'); return; }
  if (s.mission === 'c30_wall') {
    if (now - st.lastHit < HIT_MS) return;
    st.lastHit = now;
    const i = slabOf(s), h = Math.min(HITS, m.get('h' + i, 0) + 1);
    m.setState('h' + i, h);
    sfx.play('crack');
    const wy = 12 * TILE + 8;
    burst(S, S.sx(s.x), S.sy(wy), 0xd8d4cc, 6, 14);
    if (h >= HITS) {
      m.setState('b' + i, true);
      sfx.play('phase'); burst(S, S.sx(s.x), S.sy(wy), 0xffd75e, 14, 28);
      const n = broken(m);
      say(S, s.x, wy - 22, `Slabs down: ${n}/${SLABS}`, '#ffd75e');
      if (n >= SLABS) m.setState('done', true);
    } else say(S, s.x, wy - 22, `Crack! ${h}/${HITS}`, '#e8e4dc');
  } else if (s.id === 'grill') {
    if (st.patty === null) {
      st.patty = now; sfx.play('pickup');
      say(S, s.x, s.y - 34, 'Sizzle... flip it when it browns');
    } else if (now - st.patty < COOK_MS) {
      say(S, s.x, s.y - 34, 'Still raw. Wait a moment', '#c8c0b0'); return;
    } else if (now - st.patty > BURN_MS) {
      st.patty = null; sfx.play('bad');
      say(S, s.x, s.y - 34, 'Burnt! Put on a fresh one', '#ffb0a0');
    } else {
      st.patty = null;
      m.setState('stock', m.get('stock', 0) + 1);
      sfx.play('ok'); burst(S, S.sx(s.x), S.sy(s.y - 18), 0xd89a4a, 8, 16);
      say(S, s.x, s.y - 34, 'A burger on the pass');
    }
  } else if (s.id === 'pass') {
    const n = Math.min(SERVE, m.get('served', 0) + 1);
    m.setState('stock', m.get('stock', 0) - 1);
    m.setState('served', n);
    sfx.play('ok'); burst(S, S.sx(s.x + 20), S.sy(s.y - 20), 0xf2b134, 10, 20);
    say(S, s.x, s.y - 34, `Fed ${n}/${SERVE} in the line`, '#ffd75e');
    if (n >= SERVE) m.setState('done', true);
  } else if (s.id === 'telex') {
    if (now - st.lastWire < WIRE_MS) { say(S, s.x, s.y - 34, 'The telex is still clattering...', '#c8c0b0'); return; }
    st.lastWire = now;
    const n = Math.min(STORIES, m.get('sent', 0) + 1);
    m.setState('sent', n);
    sfx.play('phase'); burst(S, S.sx(s.x), S.sy(s.y - 18), 0x9adcff, 10, 20);
    say(S, s.x, s.y - 34, `Stories sent abroad: ${n}/${STORIES}`, '#ffd75e');
    if (n >= STORIES) m.setState('done', true);
  } else {
    m.setState(s.id, true);
    sfx.play('pickup'); burst(S, S.sx(s.x), S.sy(s.y - 20), 0xfff1c8, 8, 16);
    say(S, s.x, s.y - 34, `Stories written down: ${heard(m)}/${STORIES}`, '#ffd75e');
  }
  draw(S);
  S.refresh();
}

// The mission is finished in the room. Everyone who was given the job gets it done.
function finished(S, mid) {
  const def = MISSIONS[mid], f = flags(S);
  if (!f[def.job] || f[def.done]) return;
  S.apply({ set: [def.done] });
  if (S.state.area !== def.area) return;
  sfx.play('phase');
  burst(S, S.sx(S.px), S.sy(S.py - 20), 0xf2b134, 16, 30);
  S.time.delayedCall(500, () => { if (!S.busy()) S.dialog.say([{ name: def.finish[0], text: def.finish[1] }]); });
}

// ---------------------------------------------------------------- every frame

export function update(S, time) {
  const st = S.c30co;
  if (!st) return;
  if (S.busy()) st.busyAt = time;
  if (!st.area) return;
  // the patty browns and then burns
  const g = st.spots.find(x => x.id === 'grill');
  if (g && g.img) {
    const t = st.patty === null ? -1 : time - st.patty;
    g.img.setVisible(t >= 0 && active(S, 'c30_burger'));
    if (t >= 0) g.img.setTexture(t > BURN_MS ? 'c30_burnt' : 'c30_patty').setAlpha(t < COOK_MS ? 0.75 : 1);
  }
  // the floating hint over the spot you could use
  const s = S.busy() ? null : nearest(S, USE_R + 4);
  if (s) {
    const o = offer(S, s);
    st.label.setText('SPACE: ' + o.text).setPosition(Math.round(S.sx(s.x)), Math.round(S.sy(s.y - 40))).setVisible(true);
  } else st.label.setVisible(false);
}

// Redraw slabs, burgers, notes.
function draw(S) {
  const st = S.c30co;
  for (const s of st.spots) {
    const m = st.m[s.mission], done = isDone(S, s.mission), on = active(S, s.mission);
    if (s.mission === 'c30_wall' && s.img) {
      const i = slabOf(s);
      if (done || m.get('b' + i, false)) s.img.setVisible(!done).setTexture('c30_slab_open');   // when done the map shows the open gap
      else s.img.setVisible(true).setTexture(['c30_slab', 'c30_slab_hit', 'c30_slab_hit2'][Math.min(2, Math.ceil(m.get('h' + i, 0) / 2.5))]);
    } else if (s.id === 'pass') {
      const n = m.get('stock', 0);
      if (s.img) s.img.setVisible(on && n > 0);
      if (s.count) s.count.setText(on && n > 1 ? 'x' + n : '');
    } else if (s.id === 'telex') {
      const n = heard(m) - m.get('sent', 0);
      if (s.img) s.img.setVisible(on && n > 0);
      if (s.count) s.count.setText(on && n > 1 ? 'x' + n : '');
    } else if (s.img && s.id[0] === 'f') s.img.setVisible(on && !m.get(s.id, false));   // a note shows who still has a story
  }
}

// ---------------------------------------------------------------- for mod.js

export function refresh(S) {
  const st = S.c30co;
  if (!st) return;
  // finished in the room before you were given the job: it counts for you too
  for (const mid of Object.keys(MISSIONS)) {
    const f = flags(S), def = MISSIONS[mid];
    if (f[def.job] && !f[def.done] && st.m[mid].get('done', false)) S.time.delayedCall(0, () => finished(S, mid));
  }
  if (st.area) draw(S);
}

export function hud(S) {
  const st = S.c30co;
  if (!st || !st.area) return '';
  const role = (mid) => {
    if (!partnerHere(S)) return '';
    const me = S.__coop.uid, r = MISSIONS[mid].roles.find(x => st.m[mid].holder(x) === me);
    return r ? '  (you: ' + r + ')' : '';
  };
  if (st.area === 'berlin' && active(S, 'c30_wall')) return `Wall slabs down ${broken(st.m.c30_wall)}/${SLABS}${role('c30_wall')}`;
  if (st.area === 'moscow' && active(S, 'c30_burger')) {
    const m = st.m.c30_burger;
    return `Fed ${m.get('served', 0)}/${SERVE}  On the pass ${m.get('stock', 0)}${role('c30_burger')}`;
  }
  if (st.area === 'guatemala' && active(S, 'c30_report')) {
    const m = st.m.c30_report;
    return `Stories heard ${heard(m)}/${STORIES}  Sent ${m.get('sent', 0)}/${STORIES}${role('c30_report')}`;
  }
  return '';
}

// Where the gold arrow should point for a co-op step: the next useful spot.
export function target(S, mid) {
  const st = S.c30co;
  if (!st || st.area !== MISSIONS[mid].area) return null;
  const m = st.m[mid], me = { x: S.px, y: S.py };
  const pt = s => s ? { x: s.x, y: s.y, h: 18 } : null;
  const at = id => pt(st.spots.find(x => x.id === id));
  const mine = role => {
    if (!partnerHere(S)) return true;
    const h = m.holder(role);
    return !h || h === S.__coop.uid;
  };
  if (mid === 'c30_wall') {
    // the nearest unbroken slab, from your side of the Wall
    const side = !partnerHere(S) ? (S.py < 12 * TILE ? 'east' : 'west') : (m.holder('east') === S.__coop.uid ? 'east' : 'west');
    const open = st.spots.filter(s => s.role === side && !m.get('b' + slabOf(s), false));
    open.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
    return pt(open[0]);
  }
  if (mid === 'c30_burger') {
    if (m.get('stock', 0) > 0 && mine('server')) return at('pass');
    return at('grill');
  }
  if (mid === 'c30_report') {
    if (heard(m) > m.get('sent', 0) && (mine('sender') || heard(m) >= STORIES)) return at('telex');
    const left = F3.filter(k => !m.get(k, false)).map(k => st.spots.find(x => x.id === k));
    left.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
    return pt(left[0]) || at('telex');
  }
  return null;
}

// exported for tests
export const _test = { MISSIONS, offer, use, partnerHere, SLABS, HITS, SERVE, STORIES, COOK_MS, BURN_MS };
