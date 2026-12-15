// Emotes for multiplayer: press 5 to 0, or click the face button, and a speech
// bubble pops up over your hero on everyone's screen. Works in the open world
// and in the boss fight. Sent as /rooms/{CODE}/players/{uid}/emote { e, n },
// inside your own seat, so the database rules need no change.

import { txt } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { W } from '../config.js';

export const EMOTES = [
  { key: '5', id: 'hi', word: 'Hi!' },
  { key: '6', id: 'nice', word: 'Nice!' },
  { key: '7', id: 'love', word: 'Love it' },
  { key: '8', id: 'help', word: 'Help!' },
  { key: '9', id: 'haha', word: 'Haha' },
  { key: '0', id: 'come', word: 'Over here' }
];
const COOLDOWN_MS = 1200, SHOW_MS = 2400, DEPTH = 190;

// 11 x 11 pixel faces and signs. k outline, y yellow, w white, r red, b blue, g green.
const ART = {
  face: ['...kkkkk...', '..kyyyyyk..', '.kyyyyyyyk.', 'kyykyyykyyk', 'kyykyyykyyk', 'kyyyyyyyyyk', 'kykyyyyykyk', 'kyykkkkkyyk', '.kyyyyyyyk.', '..kyyyyyk..', '...kkkkk...'],
  hi: ['....k.k....', '..k.wkwk...', '.kwkwkwk.k.', '.kwkwkwkkwk', '.kwwwwwwkwk', 'kkwwwwwwwwk', 'kwkwwwwwwwk', 'kwwwwwwwwk.', '.kwwwwwwk..', '..kwwwwwk..', '..kkkkkkk..'],
  nice: ['.....k.....', '....kyk....', '....kyk....', 'kkkkyyykkkk', 'kyyyyyyyyyk', '.kyyyyyyyk.', '..kyyyyyk..', '..kyyyyyk..', '.kyyykyyyk.', '.kyk...kyk.', 'kk.......kk'],
  love: ['...........', '.kkk...kkk.', 'krrrk.krrrk', 'krwrrkrrrrk', 'krrrrrrrrrk', 'krrrrrrrrrk', '.krrrrrrrk.', '..krrrrrk..', '...krrrk...', '....krk....', '.....k.....'],
  help: ['....kkk....', '...krrrk...', '...krwrk...', '...krrrk...', '...krrrk...', '....krk....', '....krk....', '.....k.....', '....kkk....', '...krrrk...', '....kkk....'],
  haha: ['...kkkkk...', '..kyyyyyk..', '.kyyyyyyyk.', 'kykkyyykkyk', 'kyyyyyyyyyk', 'bkkkkkkkkkb', 'bkwwwwwwwkb', 'kykwrrrwkyk', '.kykrrrkyk.', '..kykkkyk..', '...kkkkk...'],
  come: ['.....k.....', '.....kk....', '.....kgk...', 'kkkkkkggk..', 'kgggggggggk', 'kgggggggggk', 'kgggggggggk', 'kkkkkkggk..', '.....kgk...', '.....kk....', '.....k.....']
};
const COLORS = { k: '#1c1030', y: '#ffd75e', w: '#fff6ea', r: '#e8455c', b: '#7db8ff', g: '#4fd66b' };

function icon(scene, id) {
  const key = 'emote_' + id;
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, 11, 11), c = t.getContext();
    ART[id].forEach((row, y) => [...row].forEach((ch, x) => { if (COLORS[ch]) { c.fillStyle = COLORS[ch]; c.fillRect(x, y, 1, 1); } }));
    t.refresh();
  }
  return key;
}

// The bubble. Its point sits at (0, 0).
function bubble(scene, id) {
  const e = EMOTES.find(x => x.id === id) || EMOTES[0];
  const label = txt(scene, 0, -13, e.word, { oy: 0.5, color: '#1c1030', size: 14 });
  const w = Math.ceil(label.width) + 23;
  label.x = -w / 2 + 18;
  const g = scene.add.graphics();
  g.fillStyle(0x1c1030, 1).fillRect(-w / 2, -22, w, 18).fillRect(-w / 2 + 1, -23, w - 2, 20).fillTriangle(-4, -4, 4, -4, 0, 1);
  g.fillStyle(0xfff6ea, 1).fillRect(-w / 2 + 1, -22, w - 2, 18).fillTriangle(-3, -4, 3, -4, 0, -1);
  const pic = scene.add.image(-w / 2 + 10, -13, icon(scene, e.id));
  const c = scene.add.container(0, 0, [g, pic, label]).setDepth(DEPTH);
  c.half = w / 2;
  return c;
}

// Emotes for one scene of a room. `place(uid)` gives the screen point the bubble
// sits on, or null while that player is not on this screen. Returns { destroy }.
export function roomEmotes(scene, room, { x, y, place }) {
  const me = room.uid, shown = {}, seen = {};
  let last = 0, row = null, dead = false;

  const drop = uid => { if (shown[uid]) { shown[uid].c.destroy(); delete shown[uid]; } };
  const pop = (uid, id) => {
    drop(uid);
    const c = bubble(scene, id).setScale(0.2);
    scene.tweens.add({ targets: c, scale: 1, duration: 160, ease: 'Back.easeOut' });
    shown[uid] = { c, until: scene.time.now + SHOW_MS };
    follow();
  };
  const follow = () => {
    const placed = [];
    for (const uid in shown) {
      const s = shown[uid];
      if (scene.time.now > s.until) { drop(uid); continue; }
      const at = place(uid);
      s.c.setVisible(!!at);
      if (!at) continue;
      const half = s.c.half, x = Math.round(Math.max(half + 1, Math.min(W - half - 1, at.x)));
      let y = Math.round(Math.max(24, at.y));
      // Friends standing close: stack the bubbles instead of covering each other.
      for (let i = 0; i < placed.length; i++) {
        const o = placed[i];
        if (Math.abs(o.x - x) < o.half + half && Math.abs(o.y - y) < 21) { y = o.y - 21; i = -1; }
      }
      placed.push({ x, y, half });
      s.c.setPosition(x, y);
    }
  };
  const send = id => {
    const now = Date.now();
    if (dead || now - last < COOLDOWN_MS) return;
    last = now;
    closeRow();
    sfx.play('select');
    pop(me, id);
    room.fb.api.set(room.ref('players/' + me + '/emote'), { e: id, n: now }).catch(() => {});
  };
  // Only emotes sent after we arrived are shown, never an old one from the seat.
  const read = first => {
    const seats = room.players || {};
    for (const uid in seats) {
      if (uid === me) continue;
      const v = seats[uid].emote;
      if (!v) { seen[uid] = seen[uid] || 0; continue; }
      if (seen[uid] === v.n) continue;
      const known = uid in seen;
      seen[uid] = v.n;
      if (known && !first) pop(uid, v.e);
    }
  };
  const closeRow = () => { if (row) { row.destroy(); row = null; } };
  const openRow = () => {
    row = scene.add.container(0, 0).setDepth(DEPTH + 1);
    EMOTES.forEach((e, i) => {
      const bx = x - (EMOTES.length - i) * 22;
      const r = scene.add.rectangle(bx, y, 20, 26, 0x14102a, 0.95).setOrigin(0).setStrokeStyle(1, 0xffffff).setInteractive({ useHandCursor: true }).on('pointerdown', () => send(e.id));
      row.add([r, scene.add.image(bx + 10, y + 9, icon(scene, e.id)), txt(scene, bx + 10, y + 20, e.key, { ox: 0.5, oy: 0.5, color: '#c9b8ff', size: 12 })]);
    });
  };

  const button = scene.add.rectangle(x, y, 18, 18, 0x14102a, 0.9).setOrigin(0).setStrokeStyle(1, 0xffffff).setDepth(DEPTH + 1).setScrollFactor(0)
    .setInteractive({ useHandCursor: true }).on('pointerdown', () => (row ? closeRow() : openRow()));
  const face = scene.add.image(x + 9, y + 9, icon(scene, 'face')).setDepth(DEPTH + 2);

  const onKey = ev => { const e = EMOTES.find(v => v.key === ev.key); if (e) send(e.id); };
  const onChange = () => read(false);
  scene.input.keyboard.on('keydown', onKey);
  room.on('change', onChange);
  scene.events.on('postupdate', follow);
  read(true);

  const destroy = () => {
    if (dead) return;
    dead = true;
    scene.input.keyboard.off('keydown', onKey);
    room.off('change', onChange);
    scene.events.off('postupdate', follow);
    Object.keys(shown).forEach(drop);
    closeRow();
    button.destroy();
    face.destroy();
  };
  scene.events.once('shutdown', destroy);
  return { send, destroy };
}
