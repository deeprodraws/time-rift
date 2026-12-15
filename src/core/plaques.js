// Plaques beside the landmarks of the overworld. data/plaques/<chapter id>.json
// lists, per area, where each one stands and what it says:
//   { "<area>": [ { "at": [tileX, tileY], "name": "...", "text": ["...", "..."] } ] }
// "at" is a free tile right in front of the landmark. Read one with SPACE from
// beside it, or by clicking it from anywhere on screen.
import { sfx } from './sfx.js';

const TILE = 16, REACH = 20;
const loaded = new Map();   // chapter id -> plaques by area (or null)

function fetchPlaques(id) {
  if (!loaded.has(id)) {
    loaded.set(id, null);
    fetch(`data/plaques/${id}.json`).then(r => (r.ok ? r.json() : null)).then(j => loaded.set(id, j)).catch(() => {});
  }
  return loaded.get(id);
}

// A little brass sign on a post.
function texture(scene) {
  if (scene.textures.exists('plaque')) return;
  const t = scene.textures.createCanvas('plaque', 13, 14), c = t.getContext();
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  R('rgba(20,10,40,0.35)', 2, 12, 9, 2);
  R('#4a2e16', 5, 8, 3, 5); R('#7a4a22', 6, 8, 1, 5);
  R('#3a2410', 0, 0, 13, 9);
  R('#c9942c', 1, 1, 11, 7); R('#f0c75a', 1, 1, 11, 2);
  R('#fff3b8', 2, 2, 2, 1);
  R('#6a4514', 3, 4, 7, 1); R('#6a4514', 3, 6, 5, 1);
  t.refresh();
}

// The brass sign itself, clickable. Also used by the islands.
export function plaqueSprite(S, x, y, onRead) {
  texture(S);
  const img = S.add.image(x, y, 'plaque').setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).on('pointerdown', onRead);
  S.layer.add(img);
  return img;
}

export function readPlaque(S, p) {
  if (S.busy() || S.leaving) return;
  sfx.play('talk');
  S.dialog.say(p.text.map(text => ({ name: p.name, text })));
}

export const nearPlaque = S => (S.plaquesFor === S.layer ? S.plaques.find(p => Math.hypot(p.x - S.px, p.y - S.py) < REACH) : null);

// Call every frame, after the hero has moved.
export function updatePlaques(S, talking) {
  const all = fetchPlaques(S.cfg.chapter.id);
  if (all && S.plaquesFor !== S.layer) {   // a new area (or the file arrived late)
    S.plaquesFor = S.layer;
    S.plaques = (all[S.state.area] || []).map(def => {
      const x = def.at[0] * TILE + 8, y = def.at[1] * TILE + 13;
      const p = { name: def.name, text: def.text, x, y };
      p.img = plaqueSprite(S, x, y, () => readPlaque(S, p));
      return p;
    });
  }
  const p = !talking && nearPlaque(S);
  if (p) S.hint.setText('SPACE: read about ' + p.name);
}
