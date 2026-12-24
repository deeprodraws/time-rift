// Doors into the buildings of the overworld. data/interiors/<chapter id>.json
// lists, per area, the tile in front of each building and what is inside.
// Walking up into a door opens the room (src/scenes/InteriorScene.js) on top
// of the chapter, which waits, paused, until you walk out again.
import { sfx } from './sfx.js';

// A save from before an indoor step was added has already done what follows it.
function settle(S) {
  for (const q of S.world.quests || []) for (const s of q.steps) {
    if (s.after && S.state.flags[s.after]) S.state.flags[s.done] = 1;
  }
}

const TILE = 16;
const loaded = new Map();   // chapter id -> rooms by area (or null)

function fetchRooms(id) {
  if (!loaded.has(id)) {
    loaded.set(id, null);
    fetch(`data/interiors/${id}.json`).then(r => (r.ok ? r.json() : null)).then(j => loaded.set(id, j)).catch(() => {});
  }
  return loaded.get(id);
}

function matTexture(scene) {
  if (scene.textures.exists('doormat')) return;
  const t = scene.textures.createCanvas('doormat', 14, 10), c = t.getContext();
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  R('rgba(20,10,40,0.35)', 0, 8, 14, 2);
  R('#7a4a22', 1, 3, 12, 5); R('#b9773a', 2, 4, 10, 3); R('#e8b84a', 3, 5, 8, 1);
  R('#fff3b8', 6, 0, 2, 1); R('#ffd75e', 5, 1, 4, 1); R('#ffd75e', 4, 2, 2, 1); R('#ffd75e', 8, 2, 2, 1);   // an arrow: go in
  t.refresh();
}

// Call after an area is built. Also safe to call again (the file may arrive late).
function place(S) {
  const rooms = fetchRooms(S.cfg.chapter.id);
  const key = S.state.area;
  if (!rooms || S.doorsFor === S.layer) return;
  S.doorsFor = S.layer;
  settle(S);
  matTexture(S);
  S.doors = (rooms[key] || []).map(room => {
    const x = room.at[0] * TILE + 8, top = room.at[1] * TILE;
    const mat = S.add.image(x, top + 2, 'doormat').setOrigin(0.5, 0);
    S.layer.add(mat);
    return { room, x, top, mat };
  });
}

// Call every frame, after the hero has moved.
export function updateDoors(S) {
  place(S);
  if (!S.doors || !S.doors.length || S.doorsFor !== S.layer || S.indoor) return;
  // This is not called while a popup or talk is up. If one closed since the last
  // frame, a key held through it (finishing a quest at the door) must be let go first.
  const closed = Math.max(S.dialog ? S.dialog.closedAt || 0 : 0, S.closedOverlayAt || 0);
  if (closed > (S.doorTick || 0)) S.doorArmed = false;
  S.doorTick = S.time.now;
  // A mat lies over the scenery (walls and roofs would hide it) and under whoever stands on it.
  for (const d of S.doors) {
    const on = (px, py) => Math.abs(px - d.x) < 16 && py > d.top - 4 && py < d.top + 30;
    d.mat.zy = on(S.px, S.py) || S.npcs.some(n => on(n.x, n.y)) ? d.top + 1 : 5e7;
  }
  const near = S.doors.find(d => Math.abs(S.px - d.x) <= 10 && S.py >= d.top && S.py <= d.top + 22);
  if (!near) { S.doorArmed = true; return; }
  // With someone to talk to at the door, keep that hint and add the door to it.
  if (S.hint) S.hint.setText(S.npcs.some(n => S.near(n, 24)) ? S.hint.text.split('  |  ')[0] + '  |  walk up to go in' : 'Walk up to go in: ' + near.room.name);
  // Whatever popup or talk is up, the key held then must be let go before it opens a door.
  if (S.busy() || S.leaving) { S.doorArmed = false; return; }
  const k = S.keys, p = S.input.activePointer;
  const up = k.UP.isDown || k.W.isDown || (p.primaryDown && p.worldY < S.sy(S.py - 12));
  if (!up) { S.doorArmed = true; return; }
  // On a slow computer one step is up to 8 pixels, so the hero can stop short of the wall:
  // that counts too, when a whole step no longer fits (a wall, or a person in the doorway).
  let free = 1;   // pixels the hero can still go up, one at a time, to 8
  while (free <= 8 && S.canStep(S.px, S.py - free)) free++;
  const short = S.py > near.top + 11 && (S.py > near.top + 19 || free > 8);
  if (!S.doorArmed || S.busy() || S.leaving || short) return;
  S.doorArmed = false;
  sfx.play('door');
  S.scene.launch('Interior', { room: near.room, from: S.scene.key, heroKey: S.heroKey });
  S.scene.pause();
  S.events.once('resume', () => {
    S.input.keyboard.resetKeys();
    S.closedOverlayAt = S.time.now;
  });
}
