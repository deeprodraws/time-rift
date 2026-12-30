// One still picture, not used by the game yet: Jump to Freedom (Berlin, 1961, chapter 26). D judges it first.
// Light plan: a huge red sun, low behind the new wall. Plum shadows, warm light from the right on every edge, amber rooms.
// The house and the wall come from tools/blender/berlin_house.py and berlin_pixels.py. Sky, people and net are drawn here.
import { canvasTex, mixc, rng } from '../../src/fight/paint.js';
import { makePerson } from '../../src/core/people.js';
import { jumper, JX, JY } from '../../src/minigames/party/berlin-jumper.js';
const O = '#180f2c', SUN = [388, 96], SKY = ['#ffe8a0', '#ffc47c', '#ff9c68', '#f07860', '#cc5c68', '#a04c70', '#784470', '#543c68', '#38305c', '#28264c'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
const pick = (C, q, x, y, k = 0.35) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + dith(x, y) * k)))];
const helmet = (P, E, o, back, { locks }) => { locks(); E('#3c3450', 11.5, 5, 6, 4.4); P('#e8b088', 14, 3, 3, 1, true); P('#5c5074', 8, 2, 6, 1); P('#241c38', 4, 7, 15, 2); if (!back) P('#f0c878', 10, 4, 3, 3, true); };
const cap = (P, E, o, back, { locks }) => { locks(); P('#5c6458', 5, 3, 13, 3); P('#788070', 7, 2, 9, 1); P('#2c3030', 5, 6, 13, 2); if (!back) P('#e0b060', 11, 4, 1, 1, true); };

export async function still(S) {
  await new Promise(ok => { S.load.image('berlin_house', 'assets/minigames/berlin-house.png?' + Date.now()); S.load.once('complete', ok); S.load.start(); });
  const T = { f1: { skin: 'fair', tunic: '#34304c', legs: '#28243c', hat: helmet, sash: '#d8b060' }, f2: { skin: 'tan', tunic: '#34304c', legs: '#28243c', hat: helmet, moustache: '#4c3428', sash: '#d8b060' },
    j1: { skin: 'fair', tunic: '#4c9c90', legs: '#3c3458', hair: '#c88c48' }, w1: { skin: 'fair', robe: '#c84c54', top: '#c84c54', hat: 'longhair', hair: '#6c3c28' }, m1: { skin: 'fair', tunic: '#4c7c94', legs: '#3c3c58', hair: '#c89458' }, m2: { skin: 'fair', tunic: '#7c5c44', legs: '#40384c', hat: 'cap', hatCol: '#6c5444' }, k1: { skin: 'fair', tunic: '#e8b84c', legs: '#4c5478', hair: '#8c5434', kid: true }, g: { skin: 'fair', tunic: '#6c7464', legs: '#4c5048', hat: cap } };
  for (const k in T) makePerson(S, 'bl_' + k, T[k]);
  canvasTex(S, 'still_berlin', 480, 270, p => {
    const { R, A, E, c } = p, r = rng(4);
    for (let y = 0; y < 214; y++) for (let x = 340; x < 480; x++) R(pick(SKY, Math.pow(Math.hypot((x - SUN[0]) / 300, (y - SUN[1] - 12) / 120), 0.7) * 9, x, y), x, y);
    for (let y = -40; y <= 40; y++) { const w = Math.sqrt(1640 - y * y); R(y < -14 ? '#fff4c4' : y < 12 ? '#ffe8a0' : '#ffd488', SUN[0] - w, SUN[1] + y, w * 2, 1); }
    // long flat evening clouds, lit from below
    for (const [x, y, w] of [[372, 40, 54], [430, 54, 60], [352, 66, 34], [440, 26, 44], [396, 84, 40]]) for (let k = -w; k < w; k++) { const h = Math.round(4 * (1 - (k / w) ** 2) + Math.sin(k * 0.33 + y) * 1.2); if (h > 0) { R('#7c4870', x + k, y - h, 1, h); R('#ffb880', x + k, y, 1, 1); if (h > 2) R('#a45870', x + k, y - 2, 1, 2); } }
    // the roofs of East Berlin: church spires, chimneys, a gasworks
    const B = 126, house = (x, w, h, roof) => { R('#5c3860', x, B - h, w, h + 8); for (let k = 0; k < roof; k++) R('#6c4064', x + k, B - h - k, w - k * 2, 1); R('#e88868', x + w - 1, B - h, 1, h + 4); for (let a = 2; a < w - 2; a += 4) for (let b = 3; b < h; b += 5) if (r() < 0.4) R('#ffc870', x + a, B - h + b, 1, 2); };
    for (let x = 344; x < 480;) { const w = 12 + Math.floor(r() * 12); house(x, w, 9 + Math.floor(r() * 12), 4); if (r() < 0.6) R('#4c305c', x + 4, B - 30, 2, 10); x += w; }
    for (const [x, h] of [[378, 44], [466, 36]]) { R('#4c305c', x - 4, B - h * 0.55, 9, h * 0.55 + 4); for (let k = 0; k < h * 0.45; k++) R('#4c305c', x - Math.round((1 - k / (h * 0.45)) * 4), B - h * 0.55 - k, Math.round((1 - k / (h * 0.45)) * 8) + 1, 1); R('#f09870', x + 4, B - h * 0.55, 1, h * 0.55); }
    c.drawImage(S.textures.get('berlin_house').getSourceImage(), 0, 0);
    const part = (key, x, y, h = 99, tint) => { const f = S.textures.getFrame(key), q = document.createElement('canvas'); q.width = f.cutWidth; q.height = f.cutHeight; const z = q.getContext('2d'); z.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight); if (tint) { z.globalCompositeOperation = 'source-atop'; z.fillStyle = tint; z.fillRect(0, 0, q.width, q.height); } h = Math.min(h, f.cutHeight); c.drawImage(q, 0, 0, f.cutWidth, h, Math.round(x - f.cutWidth / 2), Math.round(y - h), f.cutWidth, h); };
    // people in the windows, cut off by the sill. Window centers: x 240 + 18.5 * [-11.2, -7.5, -3.8, -0.1, 3.6], sills y 162, 122, 81
    const W = i => Math.round(240 + 18.5 * [-11.2, -7.5, -3.8, -0.1, 3.6][i]), Y = [162, 122, 81];
    part('bl_m2', W(3), Y[0], 22, 'rgba(120,50,60,0.12)'); part('bl_w1', W(1) - 4, Y[1], 22, 'rgba(120,50,60,0.12)'); part('bl_k1', W(1) + 6, Y[1], 17, 'rgba(120,50,60,0.12)'); part('bl_g', W(4), Y[1], 22, 'rgba(60,30,60,0.3)'); part('bl_m1', W(1), Y[2], 21, 'rgba(120,50,60,0.12)');
    // shadows, the crew with the net, and the one who is on the way down
    const nx = 196, ny = 236, sh = (x, y, w = 11) => { for (let k = 0; k < 22; k++) A('#180c2c', 0.4, x - 5 - k * 1.1, y - 1 + k * 0.3, w, 1); };
    for (const [x, y] of [[nx - 40, ny + 10], [nx + 40, ny + 10], [nx - 20, ny - 4], [nx + 20, ny - 4]]) sh(x, y); E('#180c2c', nx, ny + 6, 36, 7, 0.45);
    part('bl_f1', nx - 18, ny - 4); part('bl_f2', nx + 20, ny - 4);
    E(O, nx, ny - 9, 37, 9); E('#c83c48', nx, ny - 9, 36, 8); E('#f4e4cc', nx, ny - 9, 33, 6.6); E('#d8b4a8', nx - 2, ny - 7, 25, 4.4); E('#f4e4cc', nx, ny - 8, 20, 3); E('#c83c48', nx, ny - 8, 4, 1.6); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; R('#ffd8a8', nx + Math.cos(a) * 35, ny - 9 + Math.sin(a) * 7.4, 2, 1); }
    part('bl_f2', nx - 42, ny + 10); const hk = Object.keys(S.textures.list).find(k => /knight.*_8/.test(k)); if (hk) part(hk, nx + 42, ny + 12);
    for (const s of [-1, 1]) { R('#34304c', nx + s * 34 - 3, ny - 8, 7, 3); }
    const fx = 198, fy = 172; jumper(S, 'bl_jump', { head: 'bl_j1', cut: 17, coat: ['#2c6c70', '#4c9c90', '#80d0b0'], legs: ['#2c2444', '#443c60', '#745c7c'], scarf: ['#8c2840', '#c83c48', '#f07860'] }); c.drawImage(S.textures.get('bl_jump').getSourceImage(), fx - JX, fy - 12 - JY);
  });
}
