// The line the climate scientist points at. While they talk about it, their
// chart fills the top of the screen and draws itself. On the next page the
// things that burn fuel light up one by one under it.
import { txt } from '../../core/ui.js';
import { tex, sh, hash } from './art.js';

const X = 92, Y = 22, CW = 296, CH = 122;              // the board on screen
const GX = 30, GY = 24, GW = 250, GH = 78;             // the graph inside it
// flat for a long time, then bending up and up
const level = u => GH - 12 - u * 7 - Math.max(0, u - 0.48) ** 1.75 * 158 + Math.sin(u * 40) * 1.1 + Math.sin(u * 91) * 0.7;

function board(S) {
  tex(S, 'c30_board', CW, CH, ({ R, A }) => {
    R('#3a3a48', 0, 0, CW, CH); R('#8a8ea0', 0, 0, CW, 2); R('#8a8ea0', 0, 0, 2, CH); R('#1a1a24', 0, CH - 2, CW, 2); R('#1a1a24', CW - 2, 0, 2, CH);
    for (let y = 5; y < CH - 5; y++) R(sh('#15304e', 0.3 - y / CH * 1.2), 5, y, CW - 10, 1);
    for (let i = 0; i <= 10; i++) A('#7ab0e0', 0.25, GX + i * GW / 10, GY, 1, GH); for (let j = 0; j <= 5; j++) A('#7ab0e0', 0.25, GX, GY + j * GH / 5, GW, 1);
    R('#d8e8f8', GX - 1, GY - 4, 2, GH + 5); R('#d8e8f8', GX - 1, GY + GH, GW + 6, 2);
    for (let k = 0; k < 4; k++) { R('#d8e8f8', GX - 1 - k, GY - 4 + k, 2 + k * 2, 1); R('#d8e8f8', GX + GW + 5 - k, GY + GH - k, 1, 2 + k * 2); }
  }, true);
  const icon = (key, f) => tex(S, key, 34, 30, f);
  icon('c30_ic_home', ({ R }) => { for (let j = 0; j < 9; j++) R(sh('#b84a3a', 0.6 - j * 0.15), 16 - j * 1.5, 5 + j, 3 + j * 3, 1); R('#e8d4a8', 5, 14, 24, 14); R('#c8a878', 25, 14, 4, 14); R('#ffd98a', 8, 17, 6, 6); R('#6a3a22', 18, 18, 6, 10); R('#8a4a3a', 23, 2, 4, 8); });
  icon('c30_ic_mill', ({ R }) => { R('#9a5a4a', 2, 14, 28, 14); for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) R(sh('#6a7a8a', 0.5), 3 + i * 6, 14 - j, 6 - j, 1); R('#ffd98a', 5, 19, 5, 4); R('#ffd98a', 13, 19, 5, 4); R('#b0745c', 22, 2, 5, 13); R('#e8dcc8', 22, 5, 5, 2); R('#3a2a2a', 21, 1, 7, 2); });
  icon('c30_ic_car', ({ R, E }) => { R('#3a7ac0', 2, 14, 30, 9); R('#5a9ae0', 8, 7, 16, 8); R('#1c2c44', 10, 8, 6, 6); R('#1c2c44', 17, 8, 6, 6); R('#8ab8e8', 2, 14, 30, 1); R('#ffe6a0', 30, 16, 2, 3); for (const x of [9, 25]) { E('#16161e', x, 23, 4, 4); E('#a0a4b0', x, 23, 1.8, 1.8); } });
  icon('c30_ic_tree', ({ R, E }) => { for (const x of [5, 15, 26]) { R('#8a5a34', x - 2, 20, 6, 7); E('#e8c080', x + 1, 20, 3, 1.5); R('#b8864a', x, 20, 2, 1); } R('#6a4a2a', 9, 24, 19, 4); R('#9a7040', 9, 24, 19, 1); E('#e8c080', 28, 26, 1.8, 2); R('#3f7a40', 1, 27, 32, 2); });
  tex(S, 'c30_ic_puff', 15, 13, ({ R, E }) => { for (const [x, y, r, c] of [[8, 8, 4.5, '#5c5a66'], [4, 8, 3.4, '#6c6a76'], [10, 5, 4, '#7a7884'], [6, 4, 3.4, '#94929e']]) E(c, x, y, r, r * 0.9); R('#b4b2bc', 4, 2, 3, 1); R('#b4b2bc', 9, 2, 2, 1); }, true);
}

const PAGE = /^See this line|^Homes, factories/;

export function updateChart(S, time) {
  const st = S.c30, d = S.dialog, pg = d && d.active && d.pages && d.pages[d.i];
  const on = pg && pg.name === 'Climate Scientist' ? (PAGE.test(pg.text) ? (/^See/.test(pg.text) ? 1 : 2) : st.chart ? st.chart.page : 0) : 0;
  if (!on) { if (st.chart) { st.chart.root.destroy(true); st.chart = null; } return; }
  if (!st.chart) {
    board(S);
    const root = S.add.container(X, Y).setDepth(290), c = st.chart = { root, t0: time, page: 0, icons: [] };
    root.add(S.add.image(0, 0, 'c30_board').setOrigin(0));
    root.add(txt(S, CW / 2, 8, 'Heat-trapping gases in the air', { ox: 0.5, size: 12, color: '#ffe6a8' }));
    root.add(txt(S, GX, GY + GH + 4, 'Long ago', { size: 11, color: '#b8d0e8' })); root.add(txt(S, GX + GW, GY + GH + 4, 'Today', { size: 11, color: '#b8d0e8', ox: 1 }));
    c.g = S.add.graphics(); root.add(c.g);
    c.tag = txt(S, 0, 0, 'This line', { size: 12, color: '#ffffff', ox: 1 }); root.add(c.tag);
    root.setAlpha(0); S.tweens.add({ targets: root, alpha: 1, duration: 200 });
  }
  const c = st.chart, g = c.g, u = Math.min(1, (time - c.t0) / 2400), n = Math.floor(u * GW);
  if (c.page !== on) {
    c.page = on; c.t1 = time;
    if (on === 2) ['home', 'mill', 'car', 'tree'].forEach((k, i) => { const im = S.add.image(GX + 24 + i * 42, GY + 45, 'c30_ic_' + k).setOrigin(0.5, 1).setScale(0); c.root.add(im); c.icons.push(im); S.tweens.add({ targets: im, scale: 1, duration: 260, delay: i * 420, ease: 'Back.easeOut' }); });
  }
  g.clear();
  let py = null;
  for (let i = 0; i <= n; i++) {
    const v = i / GW, y = Math.round(GY + level(v)), hot = Math.max(0, v - 0.45) / 0.55;
    const col = ((0xff) << 16) | (Math.round(190 - 130 * hot) << 8) | Math.round(90 - 50 * hot);
    g.fillStyle(col, 0.18); g.fillRect(GX + i, y, 1, GY + GH - y);
    const a = py === null ? y : Math.min(y, py), b = py === null ? y : Math.max(y, py);
    g.fillStyle(col, 1); g.fillRect(GX + i, a, 1, b - a + 2); g.fillStyle(0xfff0c0, 0.7); g.fillRect(GX + i, a, 1, 1);
    py = y;
  }
  const tx = GX + n, ty = py, pulse = 3 + Math.round(1.5 * Math.sin(time / 160));
  g.fillStyle(0xffffff, 1); g.fillCircle(tx, ty, 2.5); g.lineStyle(1, 0xffffff, 0.8); g.strokeCircle(tx, ty, pulse + 2);
  for (let k = 0; k < 12; k++) g.fillRect(tx - 10 - k, ty - 1, 1, 2); for (let k = 0; k < 4; k++) g.fillRect(tx - 8 - k, ty - k, 1, k * 2 + 1);   // the arrow
  c.tag.setPosition(tx - 26, Math.max(GY - 2, ty - 8)).setVisible(tx > 96);
  if (on === 2) c.icons.forEach((im, i) => {   // what each one sends up into the air
    const t = time - c.t1 - i * 420 - 250; if (t < 0) return;
    for (let k = 0; k < 2; k++) { const q = ((t + k * 700) % 1400) / 1400, key = 'p' + i + k; if (!c[key]) { c[key] = S.add.image(0, 0, 'c30_ic_puff'); c.root.add(c[key]); } c[key].setPosition(Math.round(im.x + [8, 8, -16, 6][i] + q * 8), Math.round(im.y - [26, 27, 10, 14][i] - q * 22)).setScale(q < 0.25 ? 0.5 : 1).setAlpha(q > 0.75 ? 0.5 : 1); }
  });
}
