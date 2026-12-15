// Chapter 26's co-op quests. Each one is a shared job for two players, built on
// src/core/coop.js (createMission), and each one also works for one player.
//
//   bridge   ruins, 1945. One player works the crane and holds a beam over the
//            river. The other bolts it in at the gap. Three beams fix the rail
//            bridge so the food train can cross.
//            Solo: the crane holds a beam for a few seconds, so run and bolt it.
//   airlift  Berlin, 1948. One player talks each plane down from the radio hut
//            (stay by the set until it lands). The other unloads at the apron and
//            runs the crate to the depot. Three crates beat the blockade.
//   queue    East Berlin, 1961. One player checks the three shops to find which
//            one has a delivery today. The other holds a place in the line there.
//            Three things bought, after a lot of waiting.
//
// The missions only share small values (a beam is up, how many are placed).
// When a mission is done, each player gets the quest flag in their own save.
import { TILE } from '../../core/tiles.js';
import { floatText, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { createMission } from '../../core/coop.js';

const tx = x => x * TILE + 8;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const MISSIONS = {
  bridge: { id: 'c26_bridge', roles: ['crane', 'builder'], area: 'ruins', start: 'c26_ruin_met', flag: 'c26_bridge_done', count: 'placed', mirror: 'c26_spans', need: 3,
            finish: ['Rebuilding Officer', 'The last beam is in! Here comes the food train. Come and see me.'] },
  airlift: { id: 'c26_airlift', roles: ['radio', 'ground'], area: 'berlin', start: 'c26_ber_met', flag: 'c26_air_done', count: 'stored', mirror: 'c26_stored', need: 3,
             finish: ['Airlift Officer', 'Three planeloads in the depot. Berlin eats tonight. Come and report.'] },
  queue: { id: 'c26_queue', roles: ['scout', 'queue'], area: 'wall', start: 'c26_wall_met', flag: 'c26_queue_done', count: 'bought', mirror: 'c26_bought', need: 3,
           finish: ['East Berlin Teacher', 'Three things bought, and only half a day gone. Come and show me.'] },
};
// Which shop has the delivery in each round (the same for every player).
const DELIVERY = [1, 0, 2];
const ROLE_NAME = { crane: 'work the crane', builder: 'bolt the beams', radio: 'talk the planes down', ground: 'unload the planes', scout: 'find the delivery', queue: 'hold a place in line' };
const SOLO_HOLD = 9000;     // how long the crane holds a beam for one player
const LAND_MS = 3500;       // how long the radio player talks a plane down
const QUEUE_MS = 6000;      // how long you wait in line
const HOLD_R = 40;          // stay this close to the crane or radio

// ---------------------------------------------------------------- set up

export function setupMissions(S) {
  const st = S.c26;
  st.m = {};
  st.mv = {};      // this player's own part: a beam held, a plane being talked down, a wait
  for (const [key, def] of Object.entries(MISSIONS)) {
    const m = createMission(S, def.id, def.roles);
    st.m[key] = m;
    m.on(def.count, v => {
      S.state.flags[def.mirror] = Math.min(def.need, v || 0);
      if (st.id === def.area) redraw(S, key);
      S.refresh();
    });
    m.on('done', v => { if (v && st.c) finish(S, key); });
  }
  const b = st.m.bridge, a = st.m.airlift, q = st.m.queue;
  b.on('beam', () => { if (st.id === 'ruins') redraw(S, 'bridge'); });
  a.on('plane', (v) => { if (st.id === 'berlin') planeMoved(S, v); });
  q.on('found', () => { if (st.id === 'wall') redraw(S, 'queue'); });
  // a quest done earlier (in a save from before) shows as done
  for (const [key, def] of Object.entries(MISSIONS)) {
    if (S.ok(def.flag)) S.state.flags[def.mirror] = def.need;
  }
}

// Give this player the quest flag, once they have met the person in charge.
function finish(S, key) {
  const def = MISSIONS[key];
  if (S.ok(def.flag) || !S.ok(def.start)) return;
  S.state.flags[def.mirror] = def.need;
  S.apply({ set: [def.flag] });
  sfx.play('phase');
  if (key === 'bridge' && S.c26.id === 'ruins') runTrain(S);
  S.time.delayedCall(key === 'bridge' ? 1600 : 500, () => S.dialog.say([{ name: def.finish[0], text: def.finish[1] }]));
}

const placed = (S, key) => {
  const def = MISSIONS[key];
  return S.ok(def.flag) ? def.need : Math.min(def.need, S.c26.m[key].get(def.count, 0) || 0);
};
const fixture = (S, id) => S.c26.people.find(n => n.def.id === id);
const say = (S, name, text) => S.dialog.say([{ name, text }]);
const float = (S, x, y, s, col = '#ffd75e') => floatText(S, S.sx(x), S.sy(y), s, col);

// Take a role. If you hold the other role and nobody has this one, swap.
function take(S, m, role, other) {
  if (m.isSolo()) return true;
  if (m.hasRole(other) && !m.holder(role)) m.releaseRole(other);
  if (m.hasRole(other)) return false;
  return m.claimRole(role);
}
const busyLine = (m, role) => `Your friend is doing that. Your job: ${ROLE_NAME[role]}.`;

// ---------------------------------------------------------------- the world pieces

export function missionEnter(S, id) {
  const st = S.c26;
  st.mx = { id, objs: [] };
  st.mv = {};
  if (id === 'ruins') redraw(S, 'bridge');
  if (id === 'berlin') { st.mx.plane = null; planeMoved(S, st.m.airlift.get('plane', 0), true); }
  if (id === 'wall') redraw(S, 'queue');
  // done by the room while this player was away
  for (const key of Object.keys(MISSIONS)) if (st.m[key].get('done')) finish(S, key);
}

function keep(S, o) { S.c26.mx.objs.push(o); S.c26.screen.push(o); return o; }

function redraw(S, key) {
  const st = S.c26, mx = st.mx;
  if (!mx) return;
  if (key === 'bridge') {
    (mx.spans || []).forEach(o => o.destroy());
    mx.spans = [];
    const n = placed(S, 'bridge');
    const bx = 31 * TILE;   // between the two rails
    for (let k = 0; k < n; k++) {
      const img = S.add.image(bx, 18 * TILE + 22 * (k + 1), 'c26_span').setOrigin(0.5, 1);
      img.zy = -4e7 + k; S.layer.add(img); mx.spans.push(img); keep(S, img);
    }
    // the beam hanging from the crane over the next gap
    const up = !S.ok(MISSIONS.bridge.flag) && st.m.bridge.get('beam', 0) === 1 && n < 3;
    if (up && !mx.beam) {
      const y = 18 * TILE + 22 * (n + 1) - 18;
      const cable = S.add.rectangle(bx, y - 4, 1, 90, 0x2a2a30).setOrigin(0.5, 1);
      const beam = S.add.image(bx, y, 'c26_beam').setOrigin(0.5, 1);
      cable.zy = beam.zy = 2e6;
      S.layer.add([cable, beam]);
      mx.beam = [cable, beam];
      mx.beamTween = S.tweens.add({ targets: [cable, beam], x: bx + 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      keep(S, cable); keep(S, beam);
    } else if (!up && mx.beam) {
      if (mx.beamTween) mx.beamTween.remove();
      mx.beam.forEach(o => o.destroy());
      mx.beam = null;
    }
  }
  if (key === 'queue') {
    (mx.line || []).forEach(o => o.destroy());
    mx.line = [];
    const f = st.m.queue.get('found', -1);
    if (f === null || f < 0 || S.ok(MISSIONS.queue.flag)) return;
    const shop = fixture(S, 'shop' + (f + 1));
    if (!shop) return;
    // the line of people waiting, and a lamp in the window: goods are in
    for (let k = 0; k < 3; k++) {
      const key = k % 2 && S.textures.exists('c26_easterner2') ? 'c26_easterner2' : 'c26_easterner';
      const p = S.add.image(shop.x + 20 + k * 13, shop.y + 6 + (k % 2), key).setOrigin(0.5, 1);
      p.setFlipX(true); p.zy = p.y; S.layer.add(p); mx.line.push(p); keep(S, p);
    }
    const sign = S.add.image(shop.x, shop.y - 44, 'c26_mark').setOrigin(0.5, 1);
    S.topLayer.add(sign); mx.line.push(sign); keep(S, sign);
    S.tweens.add({ targets: sign, y: sign.y - 3, duration: 400, yoyo: true, repeat: -1 });
  }
}

// The food train rolls across the new bridge.
function runTrain(S) {
  const t = S.add.image(31 * TILE, 10 * TILE, 'c26_train').setOrigin(0.5, 1);
  S.layer.add(t); keep(S, t);
  t.zy = t.y;
  S.tweens.add({ targets: t, y: 27 * TILE, duration: 3600, ease: 'Sine.easeIn', onUpdate: () => { t.zy = t.y; }, onComplete: () => t.destroy() });
}

// A plane in the Berlin sky: 1 coming in, 2 on the apron, 0 gone.
function planeMoved(S, v, quiet) {
  const st = S.c26, mx = st.mx;
  if (!mx || mx.id !== 'berlin') return;
  const apron = fixture(S, 'apron');
  const px = apron ? apron.x - 4 : 32 * TILE, py = 7 * TILE + 8;
  let p = mx.plane;
  if (v === 1 || v === 2) {
    if (!p) {
      p = mx.plane = S.add.image(v === 2 || quiet ? px : -60, v === 2 || quiet ? py : py - 70, 'c26_plane').setOrigin(0.5, 1);
      S.layer.add(p); keep(S, p);
      p.zy = 3e6;
    }
    if (v === 1 && !quiet) {
      S.tweens.add({ targets: p, x: px, y: py, duration: LAND_MS - 300, ease: 'Sine.easeOut', onComplete: () => { p.zy = p.y; } });
    } else { p.setPosition(px, py); p.zy = p.y; }
  } else if (p) {
    mx.plane = null;
    p.zy = 3e6;
    S.tweens.add({ targets: p, x: 46 * TILE, y: py - 90, duration: 2200, ease: 'Sine.easeIn', onComplete: () => p.destroy() });
  }
}

// ---------------------------------------------------------------- acts

export function missionAct(S, what, arg) {
  const st = S.c26, f = S.state.flags;
  const b = st.m.bridge, a = st.m.airlift, q = st.m.queue;

  if (what === 'lift') {
    if (S.ok('c26_bridge_done') || placed(S, 'bridge') >= 3) return say(S, 'Bridge Crane', 'The bridge is whole.');
    if (!S.ok('c26_ruin>=3')) return say(S, 'Bridge Crane', 'Hear the people on the bank first. The officer will tell you when.');
    if (!take(S, b, 'crane', 'builder')) return say(S, 'Bridge Crane', busyLine(b, 'builder'));
    if (b.get('beam', 0) === 1) return say(S, 'Bridge Crane', 'A beam is already hanging over the river. Bolt it in at the gap.');
    b.setState('beam', 1);
    st.mv.hold = b.isSolo() ? SOLO_HOLD : Infinity;
    sfx.play('pickup');
    const lever = fixture(S, 'lever');
    if (lever) float(S, lever.x, lever.y - 40, 'Beam up!');
    say(S, 'Bridge Crane', b.isSolo() ? 'The beam is up, but the crane cannot hold it for long. Run to the gap and bolt it in!' : 'The beam is up. Stay by the crane to hold it while your friend bolts it in at the gap.');
    return;
  }
  if (what === 'bolt') {
    if (S.ok('c26_bridge_done') || placed(S, 'bridge') >= 3) return say(S, 'Broken Span', 'Solid steel all the way across.');
    if (!S.ok('c26_ruin>=3')) return say(S, 'Broken Span', 'The track stops dead at the water. Hear the people on the bank first.');
    if (!take(S, b, 'builder', 'crane')) return say(S, 'Broken Span', busyLine(b, 'crane'));
    if (b.get('beam', 0) !== 1) return say(S, 'Broken Span', b.isSolo() ? 'No beam is hanging. Lift one with the crane on the bank first.' : 'No beam is hanging yet. Your friend lifts one with the crane.');
    const n = placed(S, 'bridge') + 1;
    b.setState('placed', n);
    b.setState('beam', 0);
    st.mv.hold = 0;
    sfx.play('phase');
    const gap = fixture(S, 'gap');
    if (gap) { burst(S, S.sx(gap.x), S.sy(gap.y - 10), 0xe8b84a, 10, 24); float(S, gap.x, gap.y - 34, `Beam bolted (${n}/3)`); }
    if (n >= 3) b.setState('done', 1);
    return;
  }
  if (what === 'call') {
    if (S.ok('c26_air_done') || placed(S, 'airlift') >= 3) return say(S, 'Radio Hut', 'The radio hums. Planes land every few minutes.');
    if (!take(S, a, 'radio', 'ground')) return say(S, 'Radio Hut', busyLine(a, 'ground'));
    const p = a.get('plane', 0);
    if (p === 1) return say(S, 'Radio Hut', 'A plane is already coming in. Stay by the set until it lands.');
    if (p === 2) return say(S, 'Radio Hut', a.isSolo() ? 'A plane is waiting on the apron. Unload it first.' : 'A plane is on the apron. Your friend unloads it.');
    a.setState('plane', 1);
    st.mv.land = LAND_MS;
    sfx.play('select');
    say(S, 'Radio Hut', 'Plane on approach! Stay by the radio and talk it down.');
    return;
  }
  if (what === 'unload') {
    if (S.ok('c26_air_done') || placed(S, 'airlift') >= 3) return say(S, 'Unloading Crew', 'Coal, flour and milk powder, all day long.');
    if (!take(S, a, 'ground', 'radio')) return say(S, 'Unloading Crew', busyLine(a, 'radio'));
    if (f.carrying) return say(S, 'Unloading Crew', 'Take the crate you have to the depot first.');
    if (a.get('plane', 0) !== 2) return say(S, 'Unloading Crew', a.isSolo() ? 'No plane on the apron. Call one in from the radio hut.' : 'No plane on the apron yet. Your friend calls them in by radio.');
    a.setState('plane', 0);
    f.carrying = 1; f.carryItem = 'crate'; f.carryArea = 'berlin';
    if (st.carryImg) st.carryImg.setTexture('c26_crate').setVisible(true);
    sfx.play('pickup');
    float(S, S.px, S.py - 34, 'Picked up a crate of flour');
    say(S, 'Unloading Crew', 'Flour for the city. Run it to the depot by the west gate.');
    S.refresh();
    return;
  }
  if (what === 'shop') {
    const k = +arg;
    const shop = fixture(S, 'shop' + (k + 1));
    const name = shop ? shop.def.name : 'Shop';
    if (S.ok('c26_queue_done') || placed(S, 'queue') >= 3) return say(S, name, 'Empty shelves again. You were lucky earlier.');
    if (!take(S, q, 'scout', 'queue')) return say(S, name, busyLine(q, 'queue'));
    const round = placed(S, 'queue');
    const found = q.get('found', -1);
    st.checked = st.checked || {};
    st.checked[round + ':' + k] = 1;
    if (found === k) return say(S, name, q.isSolo() ? 'Goods are in! Stand in the line here and wait your turn.' : 'Goods are in! Your friend should stand in the line here.');
    if (DELIVERY[round] === k) {
      q.setState('found', k);
      sfx.play('ok');
      return say(S, name, q.isSolo() ? 'A delivery came in this morning! Get in line here, quick, before it runs out.' : 'A delivery came in this morning! Tell your friend to get in line here.');
    }
    return say(S, name, ['Nothing today. Come back next week.', 'The truck did not come. Try another shop.', 'Sold out an hour ago.'][(k + round) % 3]);
  }
}

// ---------------------------------------------------------------- each frame

export function missionUpdate(S, time, dt) {
  const st = S.c26;
  if (!st.mx || !st.m) return;
  const me = { x: S.px, y: S.py };
  const id = st.mx.id;
  // the room finished a quest before this player met the person in charge
  for (const key of Object.keys(MISSIONS)) {
    const def = MISSIONS[key];
    if (!S.ok(def.flag) && S.ok(def.start) && st.m[key].get('done')) finish(S, key);
  }

  // the crane: hold the beam
  if (id === 'ruins' && st.mv.hold) {
    const b = st.m.bridge;
    if (b.get('beam', 0) !== 1) st.mv.hold = 0;
    else {
      const lever = fixture(S, 'lever');
      if (b.isSolo()) {
        st.mv.hold -= dt;
        if (st.mv.hold <= 0) { st.mv.hold = 0; b.setState('beam', 0); sfx.play('bad'); float(S, S.px, S.py - 34, 'The beam swung back. Lift it again.', '#ff9a8a'); }
      } else if (lever && dist(lever, me) > HOLD_R) {
        st.mv.hold = 0; b.setState('beam', 0); sfx.play('bad');
        float(S, S.px, S.py - 34, 'You let go of the crane!', '#ff9a8a');
      }
    }
  }

  // the radio: talk the plane down
  if (id === 'berlin' && st.mv.land) {
    const a = st.m.airlift, radio = fixture(S, 'radio');
    if (a.get('plane', 0) !== 1) st.mv.land = 0;
    else if (radio && dist(radio, me) > HOLD_R) {
      st.mv.land = 0; a.setState('plane', 0); sfx.play('bad');
      float(S, S.px, S.py - 34, 'You left the radio. The plane went round again.', '#ff9a8a');
    } else if ((st.mv.land -= dt) <= 0) {
      st.mv.land = 0; a.setState('plane', 2); sfx.play('ok');
      if (radio) float(S, radio.x, radio.y - 50, 'Landed!');
    }
  }
  // the depot: drop the crate
  const f = S.state.flags;
  if (id === 'berlin' && f.carrying && f.carryItem === 'crate') {
    const dep = st.stations.find(s => s.id === 'depot');
    if (dep && dist(dep, me) < 26) {
      const a = st.m.airlift;
      delete f.carrying; delete f.carryItem; delete f.carryArea;
      if (st.carryImg) st.carryImg.setVisible(false);
      const n = placed(S, 'airlift') + 1;
      a.setState('stored', n);
      sfx.play('phase');
      burst(S, S.sx(dep.x), S.sy(dep.y - 8), 0xe8dcc0, 12, 26);
      float(S, dep.x, dep.y - 30, `Crates stored (${n}/3)`);
      if (n >= 3) a.setState('done', 1);
      S.refresh();
    }
  }

  // the line: wait your turn at the shop with goods
  if (id === 'wall') {
    const q = st.m.queue, found = q.get('found', -1);
    const shop = found >= 0 ? fixture(S, 'shop' + (found + 1)) : null;
    const spot = shop ? { x: shop.x + 20 + 3 * 13, y: shop.y + 4 } : null;
    const inLine = spot && dist(spot, me) < 26;
    if (inLine && !S.busy() && (q.isSolo() || take(S, q, 'queue', 'scout'))) {
      st.mv.wait = (st.mv.wait || 0) + dt;
      showWait(S, st.mv.wait / QUEUE_MS);
      if (st.mv.wait >= QUEUE_MS) {
        st.mv.wait = 0; showWait(S, null);
        const n = placed(S, 'queue') + 1;
        q.setState('found', -1);
        q.setState('bought', n);
        sfx.play('phase');
        float(S, S.px, S.py - 40, ['Bought a pair of shoes!', 'Bought nails, no plugs!', 'Bought a cabbage!'][found] + ` (${n}/3)`);
        if (n >= 3) q.setState('done', 1);
      }
    } else if (st.mv.wait) {
      st.mv.wait = 0; showWait(S, null);
      if (spot && !inLine) float(S, S.px, S.py - 34, 'You lost your place in line!', '#ff9a8a');
    }
  }
}

// A small bar over your head while you wait in line.
function showWait(S, t) {
  const st = S.c26;
  if (t === null) { if (st.waitBar) { st.waitBar.forEach(o => o.destroy()); st.waitBar = null; } return; }
  if (!st.waitBar) {
    const back = S.add.rectangle(0, 0, 30, 4, 0x1a1420).setOrigin(0, 0.5).setStrokeStyle(1, 0xf3ecdc);
    const fill = S.add.rectangle(0, 0, 1, 2, 0xffd75e).setOrigin(0, 0.5);
    S.topLayer.add([back, fill]);
    st.waitBar = [back, fill];
    st.screen.push(back, fill);
  }
  const [back, fill] = st.waitBar;
  back.setPosition(S.px - 15, S.py - 46);
  fill.setPosition(S.px - 14, S.py - 46).setSize(Math.max(1, 28 * Math.min(1, t)), 2);
}

// ---------------------------------------------------------------- the HUD and the arrow

// A line for the HUD while a mission is going on, or ''.
export function missionHud(S) {
  for (const [key, def] of Object.entries(MISSIONS)) {
    if (S.ok(def.flag) || !S.ok(def.start) || S.c26.id !== def.area) continue;
    const m = S.c26.m[key];
    const ready = key === 'bridge' ? S.ok('c26_ruin>=3') : key === 'airlift' ? S.ok('bloc_played') : S.ok('plan_played');
    if (!ready) continue;
    const label = { bridge: 'Beams bolted', airlift: 'Crates stored', queue: 'Things bought' }[key];
    let s = `${label}: ${placed(S, key)}/3`;
    if (!m.isSolo()) {
      const mine = def.roles.find(r => m.holder(r) && m.hasRole(r));
      if (mine) s += `  You: ${ROLE_NAME[mine]}`;
    }
    return s;
  }
  return '';
}

// What the gold arrow points at for a mission step: a fixture id, 'station', or null.
export function missionGoal(S, key) {
  const st = S.c26, f = S.state.flags;
  if (key === 'bridge') {
    const b = st.m.bridge;
    if (b.get('beam', 0) === 1) return b.isSolo() || b.hasRole('builder') ? 'gap' : 'lever';
    return b.isSolo() || !b.hasRole('builder') ? 'lever' : 'gap';
  }
  if (key === 'airlift') {
    const a = st.m.airlift;
    if (f.carrying) return 'station';
    const p = a.get('plane', 0);
    if (p === 2) return a.isSolo() || !a.hasRole('radio') ? 'apron' : 'radio';
    return a.isSolo() || !a.hasRole('ground') ? 'radio' : 'apron';
  }
  if (key === 'queue') {
    const q = st.m.queue, found = q.get('found', -1);
    if (found >= 0 && (q.isSolo() || !q.hasRole('scout'))) return 'line:' + found;
    const round = placed(S, 'queue');
    const left = [0, 1, 2].filter(k => !(st.checked || {})[round + ':' + k]);
    return (left.length ? left : [0, 1, 2]).map(k => 'shop' + (k + 1));
  }
  return null;
}
