// The pictures of Storm the Bastille. Everything is drawn by tools/pixel/bastille_game.py; this file only loads it.
import { AT, GATE } from './bastille-atlas.js';
export { AT, GATE };
const src = S => S.textures.get('bastille_pics').getSourceImage();
export function loadSprites(S, done) {
  const go = () => { const tx = S.textures.get('bastille_pics'); if (!tx.has('sky')) for (const k in AT) { const [x, y, w, h] = AT[k]; tx.add(k, 0, x, y, w, h); } done(); };
  const both = () => S.textures.exists('bastille_pics') && S.textures.exists('bastille_title'); if (both()) { go(); return; }
  S.load.image('bastille_pics', 'assets/minigames/bastille.png'); S.load.image('bastille_title', 'assets/minigames/bastille-title.png'); S.load.once('complete', () => { if (both()) go(); }); S.load.start();
}
// a canvas that fills in as soon as the files are here
function later(S, key, w, h, draw) {
  if (S.textures.exists(key)) return key; const t = S.textures.createCanvas(key, w, h), c = t.getContext(); c.fillStyle = '#3a2c3e'; c.fillRect(0, 0, w, h); t.refresh();
  loadSprites(S, () => { if (!S.textures.exists(key)) return; const cut = (k, x, y) => { const [a, b, W, H, mx, my] = AT[k]; c.drawImage(src(S), a, b, W, H, Math.round(x - mx), Math.round(y - my), W, H); }; draw(c, cut); t.refresh(); }); return key;
}
export const titleTex = S => later(S, 'bastille_card', 480, 270, c => c.drawImage(S.textures.get('bastille_title').getSourceImage(), 0, 0));
export const pageTex = (S, i) => later(S, 'bastille_page_' + i, 120, 96, (c, cut) => {
  cut('sky', -98, -58); cut('sun', 60, 50); cut('near', i ? -300 : -40, 82); cut('ground', -60, 80);
  if (i) { cut('fort', 52, 82); cut('p0run0', 14, 92); cut('p1run0', 34, 93); } else { cut('p4push0', 26, 92); cut('p2run0', 52, 93); cut('p1push0', 78, 91); cut('p5run0', 100, 93); }
});
