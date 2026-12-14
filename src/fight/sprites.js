// Enemies that charge or stand in front of a boss. They face left, toward the
// heroes. Lit from the top left, outlined, with a soft shadow under them.
// Painted once at runtime: ff_<kind>.

import { canvasTex, sh, LINE } from './paint.js';

const SKIN = '#c88a5a', DARK = '#2a1c24';

function shadowUnder(p, cx, y, w) { p.E('#1c1030', cx + 2, y, w / 2, 2, 0.4); }

function soldier(p, x, y, o) {
  const coat = o.coat, hat = o.hat;
  p.R(LINE, x - 4, y - 18, 9, 18);
  p.R(coat, x - 3, y - 13, 7, 8); p.R(sh(coat, 0.7), x - 3, y - 13, 2, 8); p.R(sh(coat, -0.7), x + 2, y - 13, 2, 8);
  p.R(DARK, x - 3, y - 5, 3, 5); p.R(DARK, x + 1, y - 5, 3, 5); p.R(sh(DARK, 0.6), x - 3, y - 5, 1, 5);
  p.R(o.skin || SKIN, x - 2, y - 17, 5, 4); p.R(LINE, x - 2, y - 15, 1, 1);
  p.R(hat, x - 3, y - 19, 7, 3); p.R(sh(hat, 0.8), x - 3, y - 19, 3, 1);
  if (o.helmetCrest) p.R(o.helmetCrest, x, y - 21, 1, 2);
}

export function paintFoes(scene) {
  canvasTex(scene, 'ff_spear', 20, 26, p => {
    shadowUnder(p, 10, 25, 12);
    soldier(p, 11, 25, { coat: '#6a3a2a', hat: '#8a8494', helmetCrest: '#c8302a' });
    p.R(LINE, 1, 9, 1, 16); p.R('#a8a0b8', 1, 6, 1, 4); p.R('#7a5a38', 2, 10, 1, 14);
    p.R('#8a3a2a', 6, 12, 3, 7); p.R(sh('#8a3a2a', 0.6), 6, 12, 1, 7);              // shield
  });
  canvasTex(scene, 'ff_gunner', 22, 26, p => {
    shadowUnder(p, 11, 25, 12);
    soldier(p, 13, 25, { coat: '#2a4a8a', hat: '#f0e8d8' });
    p.R(LINE, 0, 13, 11, 2); p.R('#5a3a28', 1, 13, 9, 1); p.R('#3a3440', 0, 13, 4, 1);
  });
  canvasTex(scene, 'ff_raider', 20, 26, p => {
    shadowUnder(p, 10, 25, 12);
    soldier(p, 11, 25, { coat: '#7a5a3a', hat: '#5a3a28', skin: '#b87a4a' });
    p.R(LINE, 2, 10, 2, 8); p.R('#a8a0b8', 2, 10, 1, 4); p.R('#5a3a28', 3, 14, 1, 5);   // club
  });
  canvasTex(scene, 'ff_rider', 30, 28, p => {
    shadowUnder(p, 15, 27, 22);
    const horse = '#6a4a32';
    p.R(LINE, 3, 9, 24, 11);
    p.E(horse, 16, 14, 10, 5); p.E(sh(horse, 0.7), 13, 12, 6, 2); p.R(sh(horse, -0.7), 20, 16, 7, 3);
    p.R(LINE, 2, 6, 7, 8); p.R(horse, 3, 7, 5, 7); p.R(sh(horse, 0.6), 3, 7, 2, 2); p.R(LINE, 4, 8, 1, 1);   // head
    p.R(LINE, 9, 7, 3, 4); p.R(DARK, 9, 7, 2, 3);                                                         // mane
    [8, 12, 19, 23].forEach((lx, i) => { p.R(LINE, lx, 18, 2, 9); p.R(i % 2 ? horse : sh(horse, -0.5), lx, 18, 1, 8); });
    p.R(DARK, 26, 12, 3, 7);                                                                              // tail
    p.R(LINE, 13, 1, 7, 12); p.R('#8a3a2a', 14, 5, 5, 6); p.R(sh('#8a3a2a', 0.7), 14, 5, 2, 6);
    p.R(SKIN, 14, 2, 4, 3); p.R('#5a3a28', 13, 0, 6, 2); p.R(sh('#5a3a28', 0.8), 13, 0, 3, 1);
    p.R(LINE, 6, 3, 9, 1); p.R('#a8a0b8', 6, 3, 3, 1);                                                    // lance / bow
  });
  canvasTex(scene, 'ff_elephant', 38, 32, p => {
    shadowUnder(p, 19, 31, 30);
    const g = '#7a7480';
    p.E(LINE, 20, 16, 15, 10); p.E(g, 20, 16, 14, 9); p.E(sh(g, 0.6), 16, 12, 8, 4); p.R(sh(g, -0.7), 26, 18, 7, 5);
    p.E(LINE, 7, 13, 7, 7); p.E(g, 7, 13, 6, 6); p.E(sh(g, 0.7), 5, 10, 3, 2);
    p.R(LINE, 1, 15, 4, 12); p.R(g, 2, 15, 2, 11); p.R(sh(g, -0.5), 2, 24, 2, 2);                       // trunk
    p.R('#f0e8d8', 3, 18, 4, 1);                                                                          // tusk
    p.E(sh(g, -0.4), 11, 13, 3, 5);                                                                        // ear
    p.R(LINE, 5, 11, 1, 1);
    [10, 15, 25, 30].forEach(lx => { p.R(LINE, lx - 1, 22, 5, 9); p.R(g, lx, 22, 3, 8); });
    p.R(LINE, 13, 2, 14, 6); p.R('#b8312a', 14, 3, 12, 4); p.R('#e8b84a', 14, 3, 12, 1);                  // howdah
  });
  canvasTex(scene, 'ff_ship', 44, 36, p => {
    const hull = '#5a3a28', sail = '#d8ccb0';
    p.P(LINE, [[1, 24], [43, 24], [37, 34], [6, 34]]);
    p.P(hull, [[2, 25], [42, 25], [36, 33], [7, 33]]);
    p.R(sh(hull, 0.6), 2, 25, 40, 1); p.R(sh(hull, -0.6), 8, 30, 28, 1);
    [14, 30].forEach(mx => {
      p.R(LINE, mx, 4, 1, 21);
      p.R(LINE, mx - 7, 5, 15, 14); p.R(sail, mx - 6, 6, 13, 12); p.R(sh(sail, -0.6), mx + 2, 6, 5, 12);
      for (let y = 8; y < 18; y += 3) p.R(sh(sail, -0.3), mx - 6, y, 13, 1);
    });
    p.R('#b8312a', 30, 1, 5, 3);
  });
  canvasTex(scene, 'ff_rat', 16, 10, p => {
    shadowUnder(p, 8, 9, 12);
    const f = '#5a4a48';
    p.E(LINE, 8, 6, 6, 4); p.E(f, 8, 6, 5, 3); p.E(sh(f, 0.6), 6, 5, 3, 1.5);
    p.R(LINE, 1, 4, 4, 3); p.R(f, 2, 5, 3, 2); p.R('#ff5a5a', 2, 5, 1, 1);
    p.R(sh(f, 0.4), 4, 3, 1, 1);
    p.R('#c88a8a', 13, 6, 3, 1); p.R('#c88a8a', 15, 5, 1, 1);
  });
  canvasTex(scene, 'ff_shade', 20, 26, p => {
    p.E('#1c1030', 11, 24, 7, 2, 0.4);
    p.P('#120a18', [[2, 25], [10, 1], [18, 25]]);
    p.P('#3a2458', [[3, 24], [10, 3], [17, 24]]);
    p.P('#5a3a88', [[3, 24], [10, 3], [8, 24]]);
    p.R('#ffd75e', 7, 8, 2, 1); p.R('#ffd75e', 11, 8, 2, 1);
  });
  canvasTex(scene, 'ff_cannonball', 10, 10, p => {
    p.E(LINE, 5, 5, 5, 5); p.E('#3a3440', 5, 5, 4, 4); p.E('#8a8494', 4, 4, 1.5, 1.5);
  });
  canvasTex(scene, 'ff_cannon', 22, 14, p => {
    p.E('#1c1030', 12, 13, 9, 1.5, 0.4);
    p.E(LINE, 14, 9, 5, 5); p.E('#6a4a30', 14, 9, 4, 4); p.E(sh('#6a4a30', 0.6), 13, 8, 2, 2);
    p.R(LINE, 0, 3, 20, 6); p.R('#3a3440', 1, 4, 18, 4); p.R(sh('#3a3440', 1), 1, 4, 18, 1); p.R('#140a12', 0, 4, 1, 4);
    p.R('#8a5a32', 6, 4, 1, 4); p.R('#8a5a32', 12, 4, 1, 4);
  });
  // A projectile per class.
  canvasTex(scene, 'ff_arrow', 10, 3, p => { p.R('#e8dcc0', 0, 1, 8, 1); p.R('#a8a0b8', 8, 0, 2, 3); p.R('#c8302a', 0, 0, 2, 3); });
  canvasTex(scene, 'ff_slash', 12, 18, p => { for (let i = 0; i < 18; i++) { const x = Math.round(6 + Math.sin(i / 17 * Math.PI) * 5); p.R('#ffffff', x, i, 2, 1); p.R('#ff8a8a', x - 1, i, 1, 1); } });
  canvasTex(scene, 'ff_bolt', 8, 8, p => { p.E('#9cc4ff', 4, 4, 4, 4, 0.6); p.E('#ffffff', 4, 4, 2, 2); });
}

export const FOE_SIZE = { spear: 20, gunner: 22, raider: 20, rider: 30, elephant: 38, ship: 44, rat: 16, shade: 20, cannonball: 10, cannon: 22 };
