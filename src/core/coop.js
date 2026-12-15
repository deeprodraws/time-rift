// Co-op missions: small shared jobs for two players in the open world, like
// one player holding a pulley while the other crosses a bridge.
//
//   const m = createMission(scene, 'c23_crane', ['crane', 'guide']);
//   m.claimRole('crane');            // true if it is yours now
//   m.on('beam', v => ...);          // runs when anyone in the room changes it
//   m.setState('beam', 3);
//   if (m.isSolo()) ...              // one player: they do every role in turn
//
// Every mission must also work for one player. With no room, or a room with
// only you in it, isSolo() is true, claimRole() always says yes and state stays
// on this computer.
//
// How it syncs: each player writes one short text, players/{uid}/coop, under
// their own seat (no database rule change, the same place WorldPeers uses).
// It holds every mission value this player knows, each with a counter. When a
// seat changes, the newest value of each key wins (ties go to the lower uid).
// Because everyone repeats what they know, a value stays in the room after the
// player who set it leaves. Sends are bundled and sent at most 4 times a
// second, and only when the text changed, so it stays light on Chromebooks.

const SEND_MS = 250;
const MAX_TEXT = 6000;   // keep each seat small

// One hub per world scene, shared by all its missions.
function hubFor(scene) {
  if (scene.__coop) return scene.__coop;
  const room = scene.cfg && scene.cfg.room;
  const hub = {
    room,
    uid: room ? room.uid : 'me',
    clock: 0,
    data: {},        // missionId -> key -> [value, t, uid]
    seen: {},        // uid -> last text read from them
    missions: {},
    lastSent: '',
    timer: null,
    alive: true
  };
  scene.__coop = hub;

  hub.stamp = () => ++hub.clock;

  // Put one value in. True if it is newer than what we had.
  hub.put = (mid, key, entry) => {
    const box = hub.data[mid] || (hub.data[mid] = {});
    const old = box[key];
    if (old && (old[1] > entry[1] || (old[1] === entry[1] && old[2] <= entry[2]))) return false;
    box[key] = entry;
    if (entry[1] > hub.clock) hub.clock = entry[1];
    return true;
  };

  hub.tell = (mid, key) => {
    const m = hub.missions[mid];
    if (m) m._fire(key);
  };

  hub.text = () => {
    const out = {};
    for (const mid of Object.keys(hub.data).sort()) {
      const box = hub.data[mid], o = {};
      for (const k of Object.keys(box).sort()) o[k] = box[k];
      out[mid] = o;
    }
    return JSON.stringify(out);
  };

  hub.send = () => {
    hub.timer = null;
    if (!room || !hub.alive || room.migrating) return;
    const text = hub.text();
    if (text === hub.lastSent || text.length > MAX_TEXT) return;
    hub.lastSent = text;
    room.fb.api.set(room.ref('players/' + hub.uid + '/coop'), text).catch(() => { hub.lastSent = ''; });
  };
  hub.later = () => { if (room && !hub.timer) hub.timer = setTimeout(hub.send, SEND_MS); };

  hub.read = () => {
    if (!hub.alive) return;
    const seats = room.players || {};
    let changed = false;
    for (const uid in seats) {
      if (uid === hub.uid) continue;
      const text = seats[uid] && seats[uid].coop;
      if (typeof text !== 'string' || hub.seen[uid] === text) continue;
      hub.seen[uid] = text;
      let theirs;
      try { theirs = JSON.parse(text); } catch (e) { continue; }
      for (const mid in theirs) {
        const box = theirs[mid];
        if (!box || typeof box !== 'object') continue;
        for (const key in box) {
          const e = box[key];
          if (!Array.isArray(e) || e.length < 3 || typeof e[1] !== 'number') continue;
          if (hub.put(mid, key, [e[0], e[1], String(e[2])])) { hub.tell(mid, key); changed = true; }
        }
      }
    }
    if (changed) hub.later();   // pass it on, so late joiners get it too
  };

  hub.count = () => {
    if (!room || room.migrating) return 1;
    return Math.max(1, Object.keys(room.players || {}).length);
  };

  if (room) {
    hub.onChange = () => hub.read();
    room.on('change', hub.onChange);
    hub.read();
  }
  const stop = () => {
    hub.alive = false;
    if (hub.timer) clearTimeout(hub.timer);
    if (room && hub.onChange) room.off('change', hub.onChange);
    delete scene.__coop;
  };
  if (scene.events && scene.events.once) scene.events.once('shutdown', stop);
  hub.stop = stop;
  return hub;
}

export function createMission(scene, id, roles = []) {
  const hub = hubFor(scene);
  const box = () => hub.data[id] || {};
  const listeners = {};

  const m = {
    id,
    roles: roles.slice(),

    // One player in the room (or no room): they do every role.
    isSolo() { return hub.count() < 2; },

    get(key, fallback) {
      const e = box()[key];
      return e ? e[0] : fallback;
    },

    setState(key, value) {
      const e = box()[key];
      if (e && e[0] === value) return;
      hub.put(id, key, [value, hub.stamp(), hub.uid]);
      m._fire(key);
      hub.later();
    },

    // fn(value, uid of who set it). Returns a function that stops listening.
    on(key, fn) {
      (listeners[key] || (listeners[key] = [])).push(fn);
      return () => { listeners[key] = (listeners[key] || []).filter(f => f !== fn); };
    },

    // Who holds a role: a uid, or null when free or its holder left.
    holder(role) {
      const uid = m.get('role:' + role, null);
      if (!uid) return null;
      if (uid === hub.uid) return uid;
      const seats = hub.room ? hub.room.players || {} : {};
      return seats[uid] ? uid : null;
    },

    // Take a role if it is free or already yours. Solo: always yes.
    claimRole(role) {
      if (m.isSolo()) return true;
      const h = m.holder(role);
      if (h && h !== hub.uid) return false;
      if (h !== hub.uid) m.setState('role:' + role, hub.uid);
      return true;
    },

    releaseRole(role) {
      if (m.get('role:' + role, null) === hub.uid) m.setState('role:' + role, '');
    },

    // Solo: every role. Otherwise the roles you claimed.
    hasRole(role) { return m.isSolo() || m.holder(role) === hub.uid; },

    destroy() { delete hub.missions[id]; for (const k in listeners) delete listeners[k]; },

    _fire(key) {
      const l = listeners[key];
      if (!l || !l.length) return;
      const e = box()[key];
      l.slice().forEach(fn => { try { fn(e ? e[0] : undefined, e ? e[2] : null); } catch (err) { console.error('coop', id, key, err); } });
    }
  };
  hub.missions[id] = m;
  return m;
}
