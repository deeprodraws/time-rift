// Who runs the rules. Solo: this computer. Co-op: the player with the lowest
// uid in the room is the host. The host runs courtroom/rules.js and shares the
// whole round as one small snapshot. Everyone else sends what they played
// ("req:<uid>") and draws the host's snapshot. If the host leaves, the next
// lowest uid picks up from the last snapshot, so the round never stops.
//
// The scene gives us newState(players, seed), apply(state, action, who) and step(state, dt).

import { createMission } from '../core/coop.js';

const SNAP_MS = 150;

export function courtNet(scene, cd) {
  const room = scene.cfg && scene.cfg.room;
  const solo = !room || Object.keys(room.players || {}).length < 2;
  let st = null;

  if (solo) {
    return {
      solo: true,
      start() { st = scene.newState(1, Date.now()); },
      state: () => st,
      act(a) { if (st) scene.apply(st, a, 0); },
      update(dt) { if (st) scene.step(st, dt); },
      stop() {}
    };
  }

  const m = createMission(scene, 'court_' + cd.id, []);
  const me = room.uid;
  const uids = () => Object.keys(room.players || {}).sort();
  const isHost = () => uids()[0] === me;
  const seen = {};          // uid -> last request number the host used
  const hooked = {};
  let myN = 0, lastSnap = 0, dirty = false, started = false;

  const seat = uid => Math.max(0, uids().indexOf(uid));
  const listen = () => {
    for (const uid of uids()) {
      if (hooked[uid]) continue;
      hooked[uid] = true;
      m.on('req:' + uid, req => {
        if (!isHost() || !st || !req || typeof req.n !== 'number') return;
        if (req.n <= (seen[uid] || 0)) return;
        seen[uid] = req.n;
        scene.apply(st, req.a, seat(uid));
        dirty = true;
      });
    }
  };
  m.on('snap', text => {
    if (isHost() && st) return;          // the host trusts its own copy
    try { st = JSON.parse(text); } catch (e) { /* wait for the next one */ }
  });

  return {
    solo: false,
    start() {
      started = true;
      listen();
      const old = m.get('snap', null);
      if (old) { try { st = JSON.parse(old); } catch (e) { st = null; } }
      if (!st && isHost()) { st = scene.newState(uids().length, Date.now()); dirty = true; }
    },
    state: () => st,
    act(a) {
      if (!st) return;
      if (isHost()) { scene.apply(st, a, seat(me)); dirty = true; }
      else m.setState('req:' + me, { n: ++myN, a });
    },
    update(dt) {
      if (!started) return;
      listen();
      if (!isHost() || !st) return;
      scene.step(st, dt);
      const now = scene.time.now;
      if (now - lastSnap > SNAP_MS || dirty) {
        // the clock moves every frame, so only send it a few times a second
        if (dirty || now - lastSnap > SNAP_MS) { m.setState('snap', JSON.stringify(st)); lastSnap = now; dirty = false; }
      }
    },
    stop() { m.destroy(); }
  };
}
