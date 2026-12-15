// Doors into the buildings of the overworld. data/interiors/<chapter id>.json
// lists, per area, the tile in front of each building and what is inside.
// Walking up into a door opens the room (src/scenes/InteriorScene.js) on top
// of the chapter, which waits, paused, until you walk out again.
import { sfx } from './sfx.js';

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
  matTexture(S);
  S.doors = (rooms[key] || []).map(room => {
    const x = room.at[0] * TILE + 8, top = room.at[1] * TILE;
    const mat = S.add.image(x, top + 2, 'doormat').setOrigin(0.5, 0);
    S.shadows.add(mat);
    return { room, x, top };
  });
}

// Call every frame, after the hero has moved.
export function updateDoors(S) {
  place(S);
  if (!S.doors || !S.doors.length || S.doorsFor !== S.layer || S.indoor) return;
  const near = S.doors.find(d => Math.abs(S.px - d.x) <= 10 && S.py >= d.top && S.py <= d.top + 22);
  if (!near) { S.doorArmed = true; return; }
  if (S.hint && !S.npcs.some(n => S.near(n, 24))) S.hint.setText('Walk up to go in: ' + near.room.name);
  const k = S.keys, p = S.input.activePointer;
  const up = k.UP.isDown || k.W.isDown || (p.primaryDown && p.worldY < S.sy(S.py - 12));
  if (!up) { S.doorArmed = true; return; }
  if (!S.doorArmed || S.busy() || S.leaving || S.py > near.top + 11) return;
  S.doorArmed = false;
  sfx.play('select');
  S.scene.launch('Interior', { room: near.room, from: S.scene.key, heroKey: S.heroKey });
  S.scene.pause();
  S.events.once('resume', () => {
    S.input.keyboard.resetKeys();
    S.closedOverlayAt = S.time.now;
  });
}
