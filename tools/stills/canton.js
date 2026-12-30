// One still picture, not used by the game: the roofs of Canton in 1839, for D to judge first. Light plan: a deep teal night, one huge
// low amber moon over the river, cold moonlit edges on tile and sail, warm light only in lanterns, doors and gun ports. The roofs, the
// cargo and the ships are Blender models turned into pixels (tools/blender/canton.py, canton_ships.py, canton_pixels.py).
import { canvasTex, mixc, rng, LINE } from '../../src/fight/paint.js';
import { sheetFor, heroFrame } from '../../src/core/heroanim.js';
import { heroKey } from '../../src/core/skin.js';
import { makePerson } from '../../src/core/people.js';
import { AT } from '../../src/minigames/party/canton-atlas.js';
const pic = new Image(); pic.src = '/assets/minigames/canton.png?' + Date.now(); await pic.decode();
const MOON = [188, 106, 47], SEA = 150;
const put = (c, k, x, y, o = {}) => { const [a, b, w, h, m] = AT[k]; c.save(); c.globalAlpha = o.a || 1; c.translate(Math.round(x), Math.round(y)); c.scale(o.fx || 1, o.fy || 1); c.drawImage(pic, a, b, w, h, -m, -h, w, h); c.restore(); };

function sky({ R, E }) {
  const C = ['#050a1c', '#081428', '#0b2038', '#103049', '#17445a', '#23606c', '#3f8078', '#7ca080', '#c8b880'], r = rng(41), [mx, my, mr] = MOON;
  for (let y = 0; y < SEA; y++) { const q = Math.min(7.99, y / (SEA + 14) * 8), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (let i = 0; i < 190; i++) R(['#2c5870', '#5c94a4', '#a8d8d8'][Math.floor(r() * 3)], r() * 480, r() * r() * 118);
  for (let i = 0; i < 12; i++) { const x = r() * 480, y = 6 + r() * 70; R('#f4fff0', x, y); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) R('#4c8494', x + a, y + b); }
  for (let i = 7; i > 0; i--) E('#ffd890', mx, my, mr + i * 9, mr + i * 8, 0.035);
  E('#f8d088', mx, my, mr, mr); E('#ffe4a8', mx - 3, my - 4, mr - 5, mr - 6); E('#fff2cc', mx - 9, my - 11, mr - 17, mr - 19);
  for (const [x, y, a, b] of [[14, -18, 11, 7], [24, 2, 9, 10], [5, 13, 13, 7], [-20, 20, 9, 5], [-28, -6, 5, 4], [20, 26, 8, 4], [-6, -30, 6, 3]]) { E('#eec078', mx + x, my + y, a, b, 0.75); E('#deac6c', mx + x + 1, my + y + 1, a * 0.6, b * 0.6, 0.6); }
  // long thin clouds, lit from below by the moon
  for (const [x, y, w] of [[118, 84, 92], [262, 128, 120], [150, 132, 84], [392, 104, 104], [44, 118, 96], [330, 52, 70], [60, 46, 80]]) for (const [dx, dy, k] of [[0, 0, 1], [w * 0.16, -2, 0.55], [-w * 0.2, 2, 0.6]]) { R('#1c4a5c', x + dx - w * k / 2, y + dy, w * k, 2); R(Math.abs(x + dx - mx) < 110 ? '#e0b878' : '#3c7480', x + dx - w * k * 0.42, y + dy + 2, w * k * 0.8, 1); }
}
function shore({ R, P, E }) {
  const r = rng(8), H = (f, c, rim) => { for (let x = 0; x < 480; x++) { const y = Math.round(f(x)); R(c, x, y, 1, SEA - y); R(rim, x, y); } };
  H(x => 134 + 8 * Math.sin(x / 52 + 2) + 4 * Math.sin(x / 19), '#22566a', '#5c9490'); H(x => 143 + 3 * Math.sin(x / 33) + 2 * Math.sin(x / 9 + 1), '#143a50', '#3c7078');
  // a tall pagoda far down the river
  for (let t = 0; t < 8; t++) { const w = 8 - t * 0.65, y = 143 - t * 7; R('#0e2c40', 262 - w * 0.6, y - 6, w * 1.2, 7); R('#0e2c40', 262 - w, y - 7, w * 2, 2); R('#7cb0a4', 262 - w, y - 8, w * 0.9, 1); if (t % 2 === 0) R('#ffb45c', 261, y - 4, 2, 2); } R('#0e2c40', 262, 78, 1, 10);
  for (let i = 0; i < 26; i++) { const x = r() * 480; R('#ffb45c', x, SEA - 2 - r() * 3); }
}
function river({ R, A }) {
  const r = rng(19), [mx] = MOON;
  for (let y = SEA; y < 270; y++) R(mixc('#2f6c74', '#081a30', Math.min(1, (y - SEA) / 62)), 0, y, 480, 1); R('#8cbc9c', 0, SEA, 480, 1);
  for (let i = 0; i < 420; i++) { const y = SEA + 2 + r() * r() * 90, w = 3 + (y - SEA) * 0.16 * r() * 2; R(r() < 0.5 ? '#4c8c8c' : '#0c263c', r() * 480, y, w, 1); }
  for (let y = SEA + 1; y < 270; y += 1) { const w = 26 + (y - SEA) * 0.12; for (let k = 0; k < 5; k++) if (r() < 0.62) { const x = mx + (r() + r() - 1) * w * 1.5, l = 4 + r() * 15; R(['#ffe8b0', '#f4c478', '#c89c70'][Math.floor(Math.min(2.9, Math.abs(x - mx) / w * 2 + r()))], x - l / 2, y, l, 1); } }
}
// the European trading houses on the bank: pale fronts, rows of pillars and tall windows
function tradingHouses({ R, P, A }) {
  const base = 206, list = [[-6, 46, 158, 0], [48, 98, 151, 1], [100, 146, 161, 2]]; R('#0a1c30', 0, base - 6, 150, 90);
  for (const [a, b, top, k] of list) {
    R(LINE, a - 1, top - 1, b - a + 2, base - top); R(['#24485c', '#2c5468', '#1f4054'][k], a, top, b - a, base - top); R('#9cd0c0', a - 2, top - 2, b - a + 4, 1); R('#4c808c', a - 2, top - 1, b - a + 4, 2); R('#6ca4a4', b - 1, top + 1, 1, 60);
    if (k === 1) { P('#2c5468', [[a + 6, top - 2], [(a + b) / 2, top - 11], [b - 6, top - 2]]); for (let i = 0; i <= 19; i++) { R('#b4e0cc', a + 6 + i, top - 2 - i * 0.47); R('#5c98a0', b - 7 - i, top - 2 - i * 0.47); } }
    for (let y = top + 5; y < base; y += 15) for (let x = a + 5; x < b - 4; x += 9) { const on = (x * 7 + y * 3 + k) % 11 < 5; R(LINE, x - 1, y - 1, 6, 11); R(on ? '#f0944c' : '#102a40', x, y, 4, 9); if (on) R('#ffd48c', x, y + 3, 4, 5); R(on ? '#8c4838' : '#1c4054', x + 2, y, 1, 9); R('#4c808c', x - 1, y + 10, 6, 1); }
  }
  for (const [x, y, c] of [[73, 141, 0]]) { R('#c8e4d0', x, y - 30, 1, 30); if (!c) { R('#1c3c74', x + 1, y - 29, 17, 11); for (let i = 0; i < 17; i++) { const v = Math.round(i * 10 / 16); R('#d8e0dc', x + 1 + i, y - 29 + v); R('#d8e0dc', x + 1 + i, y - 19 - v); } R('#d8e0dc', x + 8, y - 29, 3, 11); R('#d8e0dc', x + 1, y - 25, 17, 3); R('#c03440', x + 9, y - 29, 1, 11); R('#c03440', x + 1, y - 24, 17, 1); } }
}
function hero(p, S, dir, step, x, y) {
  const key = heroKey(S, 'knight', 0), sheet = sheetFor(S, key), f = S.textures.getFrame(sheet || key, sheet ? heroFrame(dir, step) : undefined);
  p.c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, Math.round(x - f.width / 2 + f.x), Math.round(y - f.height + f.y), f.cutWidth, f.cutHeight);
}
export const still = S => canvasTex(S, 'still_canton', 480, 270, p => {
  const { R, A, E, c } = p; sky(p); shore(p); river(p);
  // the British warship on the river, and small junks slipping past it
  put(c, 'junk30', 132, 160); put(c, 'junk0', 414, 168);
  { const [a, b, w, h, m] = AT.warship0; c.save(); c.globalAlpha = 0.3; c.translate(326, 178); c.scale(1, -0.5); c.drawImage(pic, a, b, w, h, -m, -h, w, h); c.restore(); }
  put(c, 'warship0', 326, 180); R('#8cbc9c', 270, 180, 112, 1); for (let i = 0; i < 9; i++) R('#e89848', 293 + i * 7.6, 184 + i % 2 * 2, 4, 1);
  tradingHouses(p);
  // the lane between the roofs: warm light from below, and an awning
  for (const [x, w] of [[186, 44], [395, 16]]) for (let i = 7; i > 0; i--) E('#ff8a40', x, 278, w * 0.4 + i * w * 0.13, 4 + i * 8, 0.07);
  for (const [k, x, y] of [['roofA', 62, 196], ['roofC', 474, 170], ['roofB', 305, 207]]) { const [a, b, w, h, m, top] = AT[k]; c.drawImage(pic, a, b, w, h, x - m, y - top - 2, w, h); }
  for (const [x, y] of [[-2, 240], [50, 240], [124, 240], [245, 251], [307, 251], [359, 251], [427, 219], [477, 219]].map(q => [q[0], q[1] + 4])) {
    for (let i = 4; i > 0; i--) E('#ff9a48', x, y, 4 + i * 4, 4 + i * 4, 0.06); R(LINE, x, y - 9, 1, 5); E(LINE, x + 0.5, y, 6, 5.5); E('#c8342c', x + 0.5, y, 5, 4.5); E('#f0603c', x + 0.5, y, 3.4, 4.2); E('#ffc070', x + 0.5, y, 1.6, 3.6); R('#e8b050', x - 2, y - 5, 5, 1); R('#e8b050', x - 2, y + 4, 5, 1); R('#e8b050', x, y + 5, 1, 4);
  }
  put(c, 'tea', 34, 197); put(c, 'vase', 352, 208); put(c, 'opium', 446, 172);
  makePerson(S, 'canton_smug', { skin: 'tan', tunic: '#2c3a58', hat: 'kasa', hatCol: '#a87c4c', legs: '#1c2438' });
  c.drawImage(S.textures.get('canton_smug_w').getSourceImage(), 246, 175); put(c, 'opium', 259, 181);
  hero(p, S, 0, 150, 190, 131);
});
