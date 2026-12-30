// The Last Sparrows (chapter 29), for one player: China, around 1958. Mao wants every sparrow gone, because they eat seeds. You lead a flock across
// a valley of rice steps, past nets and gongs, picking up birds that hide. Then the insects come, and only the birds you kept can save the field.
// The rules are in sparrows-rules.js, the art in sparrows-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as F from './sparrows-rules.js';
import { skyTex, paint, loadSprites, NET, GROUND, FIELD } from './sparrows-art.js';

const NEED = 50, FLAP = [0, 1, 2, 3, 4, 5], COLS = 25, ROWS = [230, 246, 266], TREE = [[28, 6], [45, 20], [12, 14]], ROOF = [[17, 5], [31, 5], [42, 5]];

const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

export const sparrows = {
  id: 'sparrows', solo: true, name: 'The Last Sparrows', quietNames: true, line: 'China, around 1958. Someone has to eat the insects',
  how: [['Arrows', 'Lead the flock. Birds that touch a net are caught'], ['SPACE', 'Dive! The flock gets fast and tight'], ['Lost birds', 'Fly past trees and roofs. They join you'], ['Gongs', 'The noise scares your flock. Keep away']],
  goal: { text: 'Save half of the last field' }, endWord: 'The field is saved!',
  sky: S => { S.time.delayedCall(80, () => paint(S)); loadSprites(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S; paint(S); const R = P.R = F.newRun(P.rnd), add = (box, key, x, y, ox = 0, oy = 0, sy = y, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.rings = S.add.graphics(); P.rings.sy = 500; P.actors.add(P.rings); P.bugs = S.add.graphics(); P.fx.add(P.bugs); P.haze = S.add.graphics(); P.floor.add(P.haze);
    P.dusk = S.add.rectangle(0, 0, 480, 270, 0x2c1450).setOrigin(0).setAlpha(0); P.view.addAt(P.dusk, P.view.getIndex(P.hud));
    P.hud.addAt(S.add.rectangle(6, 2, 66, 15, 0x1a2036).setOrigin(0).setStrokeStyle(1, 0x10121f), 0); P.count = [S.add.rectangle(6, 19, 46, 16, 0x1a2036).setOrigin(0).setStrokeStyle(1, 0x10121f), P.text(39, 27, '', 13, CREAM)]; P.hud.add(P.count);
    Object.assign(P, { ready: false, newsI: 0, note: 0, noteT: '', told: new Set(), had: -1, riceWas: -1, flock: new Map(), gear: [], perch: [], caughtBirds: [], rice: [], fires: [], sat: false }); P.me.x = R.x; P.me.y = R.y;
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.farI = add(P.back, 'sp_far', -210, -14); P.midI = add(P.back, 'sp_mid', -60, -6); P.sw = [0, 1, 0, 1].map((k, i) => add(P.back, 'sp_swarm' + k, 0, 40 + k * 22).setAlpha(0)); P.near = add(P.floor, 'sp_near', -60, 6); P.floor.bringToTop(P.haze);
      const man = (k, x, y, flip) => { const i = add(P.actors, 'sp_folk', x, y + 2, flip ? 19 / 34 : 15 / 34, 1, y, 'f' + k).setFlipX(!!flip); i.y0 = y + 2; i.ph = x * 0.37; return i; }, prop = (k, x, y) => add(P.actors, 'sp_props', x, y, 0.5, 1, 100 + y / 10, k);
      for (const n of R.nets) { const im = add(P.actors, 'sp_net_' + n.kind, n.x, GROUND + 2, 0.5, 1, 226).setVisible(false); P.gear.push({ n, im, men: [man(1, n.x - 39, GROUND), man(1, n.x + 40, GROUND + 2, true)] }); }
      for (const s of R.lost) { prop(s.on === 'tree' ? 'tree' : 'house' + s.i % 2, s.x, s.on === 'tree' ? 214 : 206); const at = s.on === 'tree' ? TREE : ROOF, ox = s.on === 'tree' ? 29 : 29, top = s.on === 'tree' ? 140 : 166; P.perch.push({ s, birds: Array.from({ length: s.n }, (_, i) => { const b = add(P.actors, 'sp_birds', Math.round(s.x - ox + at[i][0]), top + at[i][1] + 3, 0.5, 28 / 40, 130, 'b8_0').setFlipX(i === 1); b.y0 = b.y; b.ph = i * 1.9 + s.i; return b; }) }); }
      for (const n of R.nets.slice(4)) { const x = n.x + 66; prop('furnace', x, 212); P.fires.push(x); } for (const g of R.gongs) g.man = man(g.i % 2 ? 3 : 0, g.x, 241); [[250, 2, 240], [520, 4, 246], [600, 5, 238], [FIELD + 40, 5, 226], [FIELD + 420, 4, 226], [FIELD + 452, 5, 230]].forEach(([x, k, y]) => man(k, x, y, x > FIELD + 200));
      ROWS.forEach((y, j) => { for (let i = 0; i < COLS; i++) { const k = (i * 7 + j * 11) % 25, q = add(P.actors, 'sp_rice0_' + (i + j) % 2, FIELD - 2 + i * 20 + (j % 2) * 9, y, 0.5, 1, y); q.v = (i + j) % 2; q.x0 = q.x; q.k = ((k * 0.618 + j * 0.31) % 1) * 100; q.st = 0; P.rice.push(q); } });
      const ic = add(P.hud, 'sp_birds', 19, 27, 0.5, 21 / 40, 0, 'b6_0'); P.count.push(ic); P.ready = true; });
  },
  say(P, s, col, sec = 3, top = '') { P.noteT = top; P.note = P.t + sec; P.noteS = s; P.noteC = col; },
  once(P, k, s, top, sec = 3) { if (P.told.has(k)) return; P.told.add(k); this.say(P, s, GOLD, sec, top); },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); F.step(R, dt, ix, iy, P.press); P.press = false; P.t = R.t; for (const e of R.out) this.happen(P, e);
    const i = F.newsAt(P.t), N = F.NEWS[i]; if (i !== P.newsI) { P.newsI = i; P.note = 0; sfx.play(i === 5 ? 'alarm' : i === 6 ? 'rumble' : 'drum'); }
    if (P.note > P.t && i < 6) P.ask(P.noteT || N[1], P.noteS, P.noteC); else P.ask(N[1], N[2], CREAM); P.bar.scaleX = clamp(P.t / F.END, 0, 1); P.bar.setFillStyle(0xe8945c);
    const n = R.birds.length; if (n !== P.had) { P.count[1].setText(String(n)).setColor(n > P.had && P.had >= 0 ? GOOD : n < 6 ? BAD : CREAM); P.had = n; } const q = Math.ceil(R.rice); if (q !== P.riceWas) { P.riceWas = q; P.passText.setText(`Rice ${q}%`).setColor(q >= NEED ? q < 65 ? GOLD : GOOD : BAD); } P.me.score = Math.round(R.rice);
  },
  happen(P, [what, a, b]) {
    const R = P.R, at = (x, y, s, col, z = 14) => P.float(clamp(x, P.camX + 60, P.camX + 420), Math.max(70, y), s, col, z);
    if (what === 'dive') sfx.play('whoosh');
    else if (what === 'net') { sfx.play('tick'); this.once(P, 'net', a.kind === 'low' ? 'A net! Fly over it' : 'A net! Fly under it', 'Watch out', 3); }
    else if (what === 'caught') { const f = P.flock.get(a); if (f) { P.flock.delete(a); f.setFrame('b8_0').setPosition(Math.round(clamp(a.x, b.x - 20, b.x + 20)), Math.round(a.y)); f.sy = 227; f.stuck = P.t; P.caughtBirds.push(f); } P.puff(a.x, a.y, [0x64383c, 0xc88c50, 0xf4dcac], 4, 26, 'pt_px', 0.8, 30); sfx.play('hit'); if (b.got === 1) { P.shake(0.15); at(b.x, a.y - 22, 'Caught!', BAD, 15); P.remember('Mao wanted sparrows gone, because they ate seeds'); } }
    else if (what === 'found') { sfx.play('pickup'); at(a.x, a.y - 26, `+${a.n} birds`, GOOD, 15); for (const p of P.perch) if (p.s === a) p.birds.forEach(b => b.setVisible(false)); }
    else if (what === 'gong') { if (Math.abs(a.x - R.x) < 260) { sfx.play('drum'); this.once(P, 'gong', 'Gongs scare birds. Stay high above them', 'Watch out', 3); } a.bang = 0.3; }
    else if (what === 'scared') { sfx.play('boom'); P.shake(0.2); at(R.x, R.y - 28, a.length ? `Scared! -${a.length} birds` : 'Scared!', BAD, 15); for (const q of a) { const f = P.flock.get(q); if (f) { P.flock.delete(q); f.setFrame('b0_1'); P.tween({ targets: f, x: f.x - 160, y: -30, duration: 1400, onComplete: () => f.destroy() }); } } }
    else if (what === 'clear') { sfx.play('treasure'); at(a.x, a.y - 24, 'Eaten!', GOOD, 14); P.puff(a.x, a.y, [0x3c4030, 0x788048, 0x1c2024], 10, 60, 'pt_px', 0.6, 60); }
    else if (what === 'wave' && P.R.wave === 1) sfx.play('rumble');
  },
  move(P, p) { const R = P.R; p.x = R.x; p.y = R.y; p.vx = R.vx; p.vy = R.vy; }, mine() {}, bot() {},

  draw(P, dt) {
    const R = P.R, me = P.me, t = Math.max(0, P.t), T = t + 9 + Math.max(0, -P.t), C = P.camX = F.cam(t), cam = Math.round(C), end = clamp((t - F.END) / 3, 0, 1), sw = clamp((t - F.STOP + 5) / 8, 0, 1) * (1 - end); me.chip.setVisible(false); me.tag.setAlpha(0); if (me.mark) me.mark.setAlpha(0); me.sh.setAlpha(0);
    if (!P.ready) { me.img.setVisible(false); return; }
    P.farI.x = -210 - Math.round(C * 0.06); P.midI.x = -60 - Math.round(C * 0.4); P.dusk.setAlpha(sw * 0.16 + end * 0.34); const near = (x, m = 60) => x > cam - m && x < cam + 480 + m;
    // the hero watches from the field, at the start and at the end
    const hx = end > 0 ? FIELD + 240 : 60; me.img.setVisible(near(hx)).setPosition(hx, end > 0 ? 262 : 244); me.img.sy = end > 0 ? 280 : 244;
    for (const q of P.gear) { const on = near(q.n.x, 90); q.im.setVisible(on && q.n.up > 0.02); q.men.forEach(m => m.setVisible(on)); if (on) { const u = Math.min(1, q.n.up), h = Math.max(1, Math.round(NET.h * u)); q.im.setCrop(0, 0, NET.w, h).setY(GROUND + 2 + NET.h - h); } }
    for (const q of P.caughtBirds) { if (q.y0 === undefined) q.y0 = q.y; q.y = q.y0 + (t - q.stuck < 2.5 && Math.sin(T * 26 + q.x) > 0 ? 1 : 0); q.setVisible(near(q.x)); }
    for (const p of P.perch) for (const b of p.birds) if (!p.s.got) { b.setVisible(near(b.x)); b.y = b.y0 - (Math.sin(T * 3 + b.ph) > 0.93 ? 2 : 0); }
    // furnace smoke, and the rings of the gongs
    const g = P.haze.clear(); for (const x of P.fires) if (near(x, 90)) for (let i = 8; i >= 0; i--) { const u = (i + T * 0.7 % 1) / 9, w = Math.round(3 + u * 8), px = Math.round(x + u * 52 + Math.sin(i * 0.9 - T) * 4 * u), py = Math.round(162 - u * 78); for (let b = -w; b <= w; b++) { const e = Math.round(Math.sqrt(w * w - b * b)); g.fillStyle(b > w * 0.3 ? 0x8c4c74 : 0xb46c80, u > 0.8 ? 0.5 : 1).fillRect(px - e, py + b, e * 2, 1); if (e > 1 && b < w * 0.6) g.fillStyle(0xffc48c, u > 0.8 ? 0.5 : 1).fillRect(px + e - Math.max(1, Math.round(w / 4)), py + b, Math.max(1, Math.round(w / 4)), 1); } }
    const r = P.rings.clear(); for (const q of R.gongs) { if (!near(q.x)) continue; q.bang = Math.max(0, (q.bang || 0) - dt); if (q.man) q.man.y = q.man.y0 - (q.bang > 0.15 ? 1 : 0); if (q.r >= 0) for (const [o, a] of [[0, 0.8], [9, 0.45], [18, 0.2]]) { const z = q.r - o; if (z < 6) continue; r.fillStyle(0xffe8b0, a * (1 - q.r / 100)); for (let k = -1.25; k <= 1.25; k += 1.6 / z) r.fillRect(Math.round(q.x + 9 + Math.sin(k) * z), Math.round(q.y - Math.cos(k) * z), 2, 2); } }
    // the flock. Beats come in bursts; a dive folds every wing
    const seen = new Set(R.birds); for (const [b, f] of P.flock) if (!seen.has(b)) { f.destroy(); P.flock.delete(b); }
    R.birds.forEach((b, i) => { let f = P.flock.get(b); if (!f) { f = P.add(P.actors, 'sp_birds', b.x, b.y, 0.5, 21 / 40, 400 - i, 'b0_0'); P.flock.set(b, f); } const cyc = (T * (1.1 + b.a * 0.3) + b.ph) % 1, dart = R.dive > 0 || cyc > 0.8, vy = b.vy; if (end > 0) { const u = clamp(end * 1.6 - (i % 7) * 0.08, 0, 1), sx = FIELD + 60 + (i * 0.618 % 1) * 360, sy = 207 + (i % 3) * 15; f.setPosition(Math.round(b.x + (sx - b.x) * u), Math.round(b.y + (sy - b.y) * u * u)).setFrame((u >= 1 ? 'b8' : 'b' + FLAP[Math.floor(T * 14 + b.ph * 6) % 6]) + '_0').setFlipX(u >= 1 && i % 3 === 1); f.sy = u >= 1 ? 229 + (i % 3) * 16 : 400; return; }
      f.setPosition(Math.round(b.x), Math.round(b.y + (dart ? 0 : Math.sin(cyc * 26) * 1.2))).setFrame('b' + (dart ? 6 + i % 2 : FLAP[Math.floor(cyc * 22) % 6]) + '_' + (vy > 170 ? 3 : vy > 45 ? 2 : vy < -45 ? 1 : 0)); });
    // the insects: a dark haze over the hills, then thick clouds that settle on the rice
    P.sw.forEach((q, i) => { const k = i % 2, off = (T * (k ? 46 : 27)) % 480; q.setAlpha(sw).setPosition(Math.round((i < 2 ? 0 : 480) - off + (1 - sw) * 420 * (end ? 0 : 1)), 40 + k * 22 + Math.round(Math.sin(T * 1.3 + k * 2) * 4)); });
    const z = P.bugs.clear(); for (const q of R.blobs) { if (!near(q.x)) continue; const n = Math.round(8 + q.hp * 8), w = q.eating || q.calm ? 33 : 26; for (let i = 0; i < n; i++) { const h1 = hash(i + q.seed), h2 = hash(i * 1.7 + q.seed + 40), a = h1 * 6.283, m = Math.sqrt(h2) * w, v = 2 + h1 * 3, x = Math.round(q.x + Math.cos(a) * m + Math.sin(T * v + i) * 6 + Math.sin(T * 13 + i * 3)), y = Math.round(q.y + Math.sin(a) * m * 0.66 + Math.cos(T * v * 1.3 + i * 2) * 4), up = Math.floor(T * 18 + i) % 2; const big = i % 4 === 0, L = big ? 6 : 4; z.fillStyle(0x1a1030).fillRect(x - 3, y - 1, L + 1, 3); z.fillStyle(i % 3 ? 0x8c9c40 : 0xd8b040).fillRect(x - 2, y, L - 1, 1); if (big) z.fillStyle(0xc89c4c).fillRect(x + 2, y, 1, 1).fillStyle(0x14121f).fillRect(x - 2, y + 2, 1, 1).fillRect(x + 1, y + 2, 1, 1); z.fillStyle(0xffe8b0, 0.8).fillRect(x - 2, y - 1 - up, big ? 3 : 2, 1); } if (q.pecked > 0 || q.eating) { const u = q.hp / q.max; z.fillStyle(0x10121f).fillRect(Math.round(q.x) - 14, Math.round(q.y) - 31, 28, 4).fillStyle(0xd86850).fillRect(Math.round(q.x) - 13, Math.round(q.y) - 30, Math.round(26 * u), 2); } }
    for (const q of P.rice) { const st = R.rice > q.k * 0.85 + 13 ? 0 : R.rice > q.k * 0.85 ? 1 : 2; if (st !== q.st) { q.st = st; q.setTexture(`sp_rice${st}_${q.v}`); } q.setVisible(near(q.x)).setX(q.x0 + (st < 2 && Math.sin(T * 1.6 + q.x0 * 0.04) > 0.3 ? 1 : 0)); }
  },
  over(P) { return F.over(P.R); }, passed(P) { return P.R.t >= F.END && P.R.birds.length > 0 && P.R.rice >= NEED; }, stars(P) { const n = P.R.rice; return n >= 70 ? 3 : n >= 60 ? 2 : 1; },
};
