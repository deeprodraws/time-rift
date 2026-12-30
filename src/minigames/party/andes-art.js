// The pictures of Over the Andes. Everything is drawn by tools/pixel/andes_game.py; this file only loads it and puts the title and the
// small story pictures together.
import { canvasTex } from '../../fight/paint.js';
import { AT } from './andes-atlas.js';
export { AT };
const src = S => S.textures.get('andes_pics').getSourceImage();
export function loadSprites(S, done) {
  const go = () => {
    const tx = S.textures.get('andes_pics'); if (!tx.has('mule0')) for (const k in AT) { const [x, y, w, h] = AT[k]; tx.add(k, 0, x, y, w, h); }
    // the bridges are cut into slices 6 wide, so they can sway and break
    if (!tx.has('shortback_0')) for (const b of ['short', 'long']) for (const k of ['back', 'front', 'gone']) { const [x, y, w, h] = AT[b + k]; for (let i = 0; i * 6 < w; i++) tx.add(`${b}${k}_${i}`, 0, x + i * 6, y, 6, h); }
    canvasTex(S, 'andes_snow', 128, 128, p => { const [x, y, w, h] = AT.snow; p.c.drawImage(src(S), x, y, w, h, 0, 0, w, h); }); done();
  };
  const both = () => S.textures.exists('andes_pics') && S.textures.exists('andes_title'); if (both()) { go(); return; }
  S.load.image('andes_pics', 'assets/minigames/andes.png'); S.load.image('andes_title', 'assets/minigames/andes-title.png'); S.load.once('complete', () => { if (both()) go(); }); S.load.start();
}
// a canvas that fills in as soon as the files are here
function later(S, key, w, h, draw) {
  if (S.textures.exists(key)) return key; const t = S.textures.createCanvas(key, w, h), c = t.getContext(); c.fillStyle = '#4c3c84'; c.fillRect(0, 0, w, h); t.refresh();
  loadSprites(S, () => { if (!S.textures.exists(key)) return; const cut = (k, x, y) => { const [a, b, W, H, mx, my] = AT[k]; c.drawImage(src(S), a, b, W, H, Math.round(x - mx), Math.round(y - my), W, H); }; draw(c, cut); t.refresh(); }); return key;
}
export const titleTex = S => later(S, 'andes_card', 480, 270, c => c.drawImage(S.textures.get('andes_title').getSourceImage(), 0, 0));
export const pageTex = (S, i) => later(S, 'andes_page_' + i, 120, 96, (c, cut) => {
  cut('sky', i ? -270 : -90, -62); cut('far', i ? -300 : -96, -62);
  if (i) { cut('ledgeB', -300, 84); cut('chief8', 34, 85); cut('civ08', 88, 85); } else { cut('ledgeA', -130, 84); cut('man8', 16, 85); cut('mule8', 52, 85); cut('man8', 92, 85); }
});
