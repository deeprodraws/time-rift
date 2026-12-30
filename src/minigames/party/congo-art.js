// The pictures of The Rubber King's Secret. Everything is drawn by tools/pixel/congo_game.py; this file only loads it.
import { AT } from './congo-atlas.js';
export { AT };
const src = S => S.textures.get('congo_pics').getSourceImage();
export function loadSprites(S, done) {
  const go = () => { const tx = S.textures.get('congo_pics'); if (!tx.has('sky')) for (const k in AT) { const [x, y, w, h] = AT[k]; tx.add(k, 0, x, y, w, h); } done(); };
  const both = () => S.textures.exists('congo_pics') && S.textures.exists('congo_title'); if (both()) { go(); return; }
  S.load.image('congo_pics', 'assets/minigames/congo.png'); S.load.image('congo_title', 'assets/minigames/congo-title.png'); S.load.once('complete', () => { if (both()) go(); }); S.load.start();
}
// a canvas that fills in as soon as the files are here
function later(S, key, w, h, draw) {
  if (S.textures.exists(key)) return key; const t = S.textures.createCanvas(key, w, h), c = t.getContext(); c.fillStyle = '#121b28'; c.fillRect(0, 0, w, h); t.refresh();
  loadSprites(S, () => { if (!S.textures.exists(key)) return; const cut = (k, x, y) => { const [a, b, W, H, mx, my] = AT[k]; c.drawImage(src(S), a, b, W, H, Math.round(x - mx), Math.round(y - my), W, H); }; draw(c, cut); t.refresh(); }); return key;
}
export const titleTex = S => later(S, 'congo_card', 480, 270, c => c.drawImage(S.textures.get('congo_title').getSourceImage(), 0, 0));
export const pageTex = (S, i) => later(S, 'congo_page_' + i, 120, 96, (c, cut) => {
  if (i) { cut('sky', -258, -62); cut('water0', -258, 90); cut('canoe0', 60, 88); }
  else { cut('sky', -20, -76); cut('mid', -60, 50); cut('store', 44, 78); cut('baskets', 98, 82); cut('guard', 82, 80); }
});
