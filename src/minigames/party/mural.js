// Mural Masters (chapter 23). A courtyard in Mexico in the 1920s, and a great wall of gray plaster.
// Everybody hangs in a rope seat with a big wet brush. Wherever the brush goes the plaster turns
// into color, and a mural comes out. SPACE throws a bucket of paint: thrown while a question is on
// the plank, it is the answer, and the part of the wall it lands on is the choice.
//
// The wall is a grid of small cells that only ever open. Each browser paints wherever it sees a
// painter, and also sends its grid around, three rows at a time, over and over; the others add what
// they miss. So a lost message heals within about two seconds. Only the summer rain closes cells
// again, in four steps by the shared clock (`ep` counts them).
//
// From back to front: the mural, its scenes (one for each fact, hidden until somebody gets it right),
// wet color, plaster. Paint opens the plaster at once and the wet color a moment later: that is the splash.
import { GOLD, GOOD, BAD, CREAM, INK, vec } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { heroFrame } from '../../core/heroanim.js';
import { CLASS_ORDER } from '../../config.js';
import { yardTex, skyTex, wallTex, partTex, smallTex, pageTex, CELL, GW, GH, WX, WY, WW, WH, PW, TEAM, BIN, ORDER, FIGAT } from './mural-art.js';

const FIN = 82, TIME = 92, NEED = 4, ROUND = 7;                    // when the painting stops, when all is over, what it takes to pass, facts in a round
const RAIN = 38, WASH = 39.6, DRY = 44, STEPS = 4;                 // the summer rain: when it starts, when it begins to wash, when it stops
const SPEED = 122, REACH = 36, AIR = 0.2;                          // how fast a seat swings, how far a bucket flies, how long
const BRUSH = [0, 12.5, 11.5, 10, 9];                              // how wide a brush paints, with 1 to 4 painters
const PARTCOL = [0xf08a3c, 0xb0408c, 0x3aa8d8];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const epAt = t => (t < WASH ? 0 : Math.min(STEPS, 1 + Math.floor((t - WASH) / 0.7)));
const partOf = x => clamp(Math.floor((x - WX) / PW), 0, 2);
const tint = c => parseInt(TEAM[c].slice(1), 16);

export const mural = {
  id: 'mural', name: 'Mural Masters', line: 'Paint each fact in the right part of the great wall',
  how: [['Arrows', 'Swing along the wall. Your brush paints'], ['SPACE', 'Throw a bucket of paint: that is your answer']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'Viva!',
  sky: S => skyTex(S),
  picture(S, i) { partTex(S, [1, 0, 2, 0][i]); return pageTex(S, i); },

  build(P) {
    const S = P.S, F = o => { P.floor.add(o); return o; }, G = o => { P.signs.add(o); return o; };
    wallTex(S); smallTex(S);
    F(S.add.image(0, 0, yardTex(S)).setOrigin(0));
    for (let i = 0; i < 3; i++) F(S.add.image(WX + i * PW, WY, 'mm_part' + i).setOrigin(0));
    P.figs = []; for (const i of ORDER) { const q = FIGAT[i]; P.figs[i] = { i, im: F(S.add.image(WX + q.x + q.w / 2, WY + q.y + q.h, 'mm_fig' + i).setOrigin(0.5, 1).setVisible(false)), on: false }; }
    const layer = k => { const rt = F(S.add.renderTexture(WX, WY, WW, WH).setOrigin(0)); rt.draw(k, 0, 0); return rt; };
    P.wall = { ep: 0, g: new Uint8Array(GW * GH), fresh: [], wet: [] }; P.wetRt = layer('mm_wet'); P.dryRt = layer('mm_plaster');
    P.holes = Array.from({ length: 80 }, (_, i) => S.make.image({ key: 'mm_hole' + i % 3, add: false }).setOrigin(0));
    P.stamp = S.make.image({ key: 'mm_splat0', add: false }).setOrigin(0.5, 0.44);
    P.grays = [0, 1, 2].map(i => F(S.add.image(0, 0, 'mm_splat' + i).setOrigin(0.5, 0.44).setVisible(false))); P.drips = [];
    F(S.add.image(WX, WY, 'mm_shade').setOrigin(0));
    // the three parts: name, picture, and the light around the one that matters
    P.hot = [0, 1, 2].map(i => F(S.add.image(WX + i * PW, 62, 'mm_hot').setOrigin(0).setVisible(false)));
    P.names = P.spec.bins.map((n, i) => { const c = WX + i * PW + PW / 2, t = P.text(c + 9, 70.5, n, 13, CREAM); P.fit(t, PW - 30, 16, 13); F(t); F(S.add.image(Math.round(c + 9 - t.width / 2 - 11), 71, 'mm_icon' + i)); return t; });
    P.mark = G(S.add.image(0, 0, 'pt_arrow').setScale(1.4).setVisible(false));
    // people of the town, and flowers over the edge of the roof
    P.folk = [[70, 256, 0], [90, 260, 2], [396, 256, 1], [416, 260, 3]].map(([x, y, k], i) => ({ im: F(S.add.image(x, y, `mm_folk${k}_0`).setOrigin(0.5, 0.96)), x, y, k, i, wave: 0 }));
    P.boug = [F(S.add.image(-2, 42, 'mm_boug0').setOrigin(0)), F(S.add.image(482, 42, 'mm_boug1').setOrigin(1, 0).setFlipX(true))];
    P.gloom = F(S.add.rectangle(0, 0, 480, 270, 0x2a2460, 0).setOrigin(0));
    P.drops = Array.from({ length: 30 }, () => { const d = S.add.rectangle(0, 0, 1, 9, 0xd8ecff, 0.65).setVisible(false); P.fx.add(d); return d; });
    P.note = S.add.container(240, 54, [S.add.image(0, 0, 'mm_note'), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    // which streaks of the wall the rain will wash: the same on every screen
    const a = P.rnd() * 6, b = P.rnd() * 6; P.washes = Array.from({ length: GW }, (_, c) => Math.sin(c / 5.2 + a) + Math.sin(c / 2.3 + b) * 0.8 > -0.1);
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (!used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    // seven facts for each painter, some from every part
    const bins = [0, 1, 2].map(k => mix(P.facts.items.filter(q => q.b === k), P.rnd));
    P.players.forEach((p, i) => {
      const hand = [], big = (i + Math.floor(P.rnd() * 3)) % 3; for (let k = 0; k < 3; k++) for (let n = 0; n < (k === big ? 3 : 2); n++) hand.push(bins[k][(n + i * 2) % bins[k].length]);
      const team = used[i], C = (o, to) => { to.add(o); return o; };
      Object.assign(p, { x: [176, 304, 88, 392][i], y: [196, 196, 180, 180][i], dir: i % 2 ? 4 : 0, team, pace: 0.86, skill: 0.72, right: 0, wrong: 0, miss: 0, lock: 0, area: 0, n: 0, read: 0, wall: P.wall, deck: new Deck(hand, P.rnd, ROUND), sway: 0 });
      p.ropes = [0, 1].map(() => C(S.add.rectangle(0, 0, 2, 1, 0x6a4a3c).setOrigin(0.5, 0), P.actors)); p.lines = [0, 1].map(() => C(S.add.rectangle(0, 0, 1, 1, 0xe8d0a0).setOrigin(0, 0), P.actors));
      p.seat = C(S.add.image(0, 0, 'mm_seat' + team).setOrigin(0.5, 0.25), P.actors); p.tool = C(S.add.image(0, 0, 'mm_brush' + team).setOrigin(0.12, 0.5), P.actors);
      p.blob = S.add.image(0, 0, 'mm_blob').setTint(tint(team)).setVisible(false); P.fx.add(p.blob); if (p.me) p.aim = G(S.add.image(0, 0, 'mm_aim'));
    });
    P.wide = BRUSH[clamp(P.players.length, 1, 4)]; P.passText.setText(`0/${NEED}`);
  },

  // ---------- the wall ----------
  // Opens one cell. late: how long the wet color stays before the picture shows.
  open(P, i, late = 0.32) { const w = P.wall; if (i < 0 || w.g[i]) return false; w.g[i] = 1; w.fresh.push(i); w.wet.push([i, P.t + late]); return true; },
  cells(x, y, r, f) { for (let b = Math.max(0, Math.floor((y - r - WY) / CELL)); b <= Math.min(GH - 1, Math.floor((y + r - WY) / CELL)); b++) for (let a = Math.max(0, Math.floor((x - r - WX) / CELL)); a <= Math.min(GW - 1, Math.floor((x + r - WX) / CELL)); a++) { const d = Math.hypot(WX + a * CELL + 3 - x, WY + b * CELL + 3 - y); if (d < r) f(b * GW + a, d); } },
  tip(p) { const v = vec(p.dir); return [clamp(p.x + v[0] * 20, WX, WX + WW), clamp(p.y - 16 + v[1] * 18, WY, WY + WH)]; },
  aim(p) { const v = vec(p.dir); return [clamp(p.x + v[0] * REACH, WX + 10, WX + WW - 10), clamp(p.y - 16 + v[1] * REACH, WY + 12, WY + WH - 14)]; },
  brush(P, p) {
    const [x, y] = this.tip(p); let n = 0; this.cells(x, y, P.wide, i => { if (this.open(P, i)) { n++; if (Math.random() < 0.07) P.drips.push({ i: i + GW, n: 2 + Math.floor(Math.random() * 4), t: P.t + 0.12 }); } });
    if (!n) return; p.wetT = P.t; if (Math.random() < 0.3) P.puff(x, y, tint(p.team), 1, 40, 'pt_px', 0.5, 150);
    if (P.owns(p)) { p.area += n; while (p.area >= 60) { p.area -= 60; p.score++; } }
  },
  // Rubs the new holes out of the plaster, and out of the wet color where its time has come.
  flush(P) {
    const w = P.wall, rub = (rt, list, tex, off) => { for (let a = 0; a < list.length; a += 80) rt.erase(list.slice(a, a + 80).map((i, k) => P.holes[k].setTexture(tex + i % 3).setPosition(i % GW * CELL - off, Math.floor(i / GW) * CELL - off))); };
    if (w.fresh.length) rub(P.dryRt, w.fresh.splice(0), 'mm_hole', 4);
    if (w.wet.length) { const due = []; w.wet = w.wet.filter(q => (q[1] <= P.t ? (due.push(q[0]), false) : true)); if (due.length) rub(P.wetRt, due, 'mm_fine', 2); }
  },
  // A bucket of paint lands: a big wet splash that runs down a little, and then the picture comes through.
  splash(P, x, y, r, col, k, stay = 0.4) {
    P.stamp.setTexture('mm_splat' + k).setTint(col).setScale(r / 34).setFlipX(x % 2 > 1); P.wetRt.draw(P.stamp, x - WX, y - WY);
    const seen = new Set(); this.cells(x, y, r * 1.55, (i, d) => { seen.add(i); if (d < r) this.open(P, i, stay + d * 0.012); P.wall.wet.push([i, P.t + stay + d * 0.012]); });
    // the runs below the splash
    for (let n = 0; n < 4; n++) P.drips.push({ i: Math.floor((y + r * 0.6 - WY) / CELL) * GW + clamp(Math.floor((x - r * 0.7 + n * r * 0.46 - WX) / CELL), 0, GW - 1), n: 2 + (n * 7 + k) % 4, t: P.t + 0.1 + n * 0.05 });
    for (let c = 0; c < GW; c++) for (let b = 0; b < GH; b++) { const i = b * GW + c; if (!seen.has(i) && Math.abs(WX + c * CELL + 3 - x) < r * 1.4 && WY + b * CELL > y && WY + b * CELL < y + r * 2) P.wall.wet.push([i, P.t + stay + 0.35]); }
  },
  // Somebody got a fact right: its scene comes out of the paint.
  bloom(P, i, x, y, quiet) {
    const f = P.figs[i]; if (!f) return; const q = FIGAT[i], cx = WX + q.x + q.w / 2, cy = WY + q.y + q.h / 2;
    if (f.on) { if (!quiet) P.tween({ targets: f.im, scaleX: 1.05, scaleY: 1.07, duration: 130, yoyo: true, ease: 'Quad.easeOut', onComplete: () => f.im.setScale(1) }); return; }
    f.on = true; f.im.setVisible(true).setAlpha(0); P.tween({ targets: f.im, alpha: 1, delay: 180, duration: 260 });
    this.splash(P, cx, cy, clamp(Math.max(q.w, q.h) * 0.42, 18, 36), PARTCOL[BIN[i]], i % 3, 0.42);
    const c0 = Math.floor(q.x / CELL), c1 = Math.floor((q.x + q.w - 1) / CELL), r0 = Math.floor(q.y / CELL), r1 = Math.floor((q.y + q.h - 1) / CELL); for (let b = Math.max(0, r0); b <= Math.min(GH - 1, r1); b++) for (let a = Math.max(0, c0); a <= Math.min(GW - 1, c1); a++) this.open(P, b * GW + a, 0.4 + Math.hypot(WX + a * CELL - x, WY + b * CELL - y) * 0.006);
  },
  // The rain closes some streaks again, from the top down. Finished scenes stay.
  wash(P, step) {
    const w = P.wall, r0 = Math.floor((step - 1) * GH / STEPS), r1 = Math.floor(step * GH / STEPS), safe = i => { const x = i % GW * CELL + 3, y = Math.floor(i / GW) * CELL + 3; return P.figs.some(f => f.on && x > FIGAT[f.i].x - 3 && x < FIGAT[f.i].x + FIGAT[f.i].w + 3 && y > FIGAT[f.i].y - 3 && y < FIGAT[f.i].y + FIGAT[f.i].h + 3); };
    for (let r = r0; r < r1; r++) for (let c = 0; c < GW; c++) if (P.washes[c] && !safe(r * GW + c)) w.g[r * GW + c] = 0;
    P.dryRt.clear(); P.dryRt.draw('mm_plaster', 0, 0); P.wetRt.clear(); P.wetRt.draw('mm_wet', 0, 0); w.fresh = []; w.wet = [];
    for (let i = 0; i < w.g.length; i++) if (w.g[i]) { w.fresh.push(i); w.wet.push([i, 0]); }
  },
  row(w, r) { let t = ''; for (let c = 0; c < GW; c += 6) { let v = 0; for (let k = 0; k < 6; k++) if (c + k < GW && w.g[r * GW + c + k]) v |= 1 << k; t += B64[v]; } return t; },
  pack(p) { const a = [p.right, p.wrong]; if (p.me) { const w = p.wall; const r = Math.floor(Date.now() / 120) * 3 % GH; a.push(w.ep, r, w.done || 0); for (let k = 0; k < 3; k++) a.push(mural.row(w, (r + k) % GH)); } return a; },
  unpack(P, p, [right, wrong, ep, r0, done, ...rows]) {
    p.right = right; p.wrong = wrong; if (done) for (const f of P.figs) if (done >> f.i & 1 && !f.on) this.bloom(P, f.i, p.x, p.y, true);
    if (ep !== P.wall.ep || epAt(P.t) !== ep) return;                       // from before or after the rain: it will come again
    rows.forEach((t, k) => { const r = (r0 + k) % GH; for (let c = 0; c < GW; c++) if (B64.indexOf(t[Math.floor(c / 6)]) >> c % 6 & 1) this.open(P, r * GW + c); });
  },

  step(P, dt) {
    const t = P.t, me = P.me, w = P.wall; P.bar.scaleX = clamp((TIME - t) / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e);
    while (w.ep < epAt(t)) { w.ep++; this.wash(P, w.ep); }
    for (let k = P.drips.length - 1; k >= 0; k--) { const d = P.drips[k]; if (t < d.t) continue; if (d.i >= GW * GH || d.n-- <= 0) { P.drips.splice(k, 1); continue; } this.open(P, d.i, 0.5); d.i += GW; d.t = t + 0.09; }
    w.done = P.figs.reduce((s, f) => s | (f.on ? 1 << f.i : 0), 0);
    this.words(P); if (t >= FIN) this.finish(P);
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },

  // ---------- the words ----------
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 456, 17, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  words(P) {
    const me = P.me, t = P.t, once = (k, at, f) => { if (t >= at && t < at + 3 && !(P.once || (P.once = {}))[k]) { P.once[k] = true; f(); } };
    if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    once('soon', RAIN - 4, () => { P.shout('Rain is coming!', '#a8dcff', 100, 14); sfx.play('drum'); });
    if (t >= FIN) P.ask('', t < FIN + 2.4 ? 'The last strokes!' : 'The mural is finished!', GOLD);
    else if (me.q) P.ask(me.hint ? 'New, just for practice: splash it on the glowing part' : 'Which part of the wall does this belong to?', me.q.t, me.hint ? GOLD : CREAM);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5), at = t < FIN ? partOf(this.aim(me)[0]) : -1, show = me.q ? (me.hint ? me.q.b : -1) : me.teach && t < me.lock ? me.teach.b : -1;
    P.hot.forEach((h, i) => { h.setVisible(show === i).setAlpha(0.6 + 0.4 * pulse); if (P.lit !== at) P.names[i].setColor(at === i ? GOLD : CREAM); }); P.lit = at;
    P.mark.setVisible(!!(me.q && me.hint)).setPosition(WX + (me.q ? me.q.b : 0) * PW + PW / 2, 92 - pulse * 4);
  },

  // ---------- swinging ----------
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    if (P.t >= FIN) { const x = [20, 460, 48, 432][p.i], k = Math.min(1, dt * 2.4); p.x += (x - p.x) * k; p.y += (246 - p.y) * k; p.vx = p.vy = 0; p.dir = x < 240 ? 7 : 5; p.mv = false; return; }
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy), sp = SPEED * (p.bot ? p.pace : 1); if (m > 1) { ix /= m; iy /= m; }
    if (m > 0.1) p.dir = (Math.round(Math.atan2(iy, ix) / (Math.PI / 4)) + 8) % 8;
    const k = 1 - Math.exp(-13 * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k; p.x = clamp(p.x + p.vx * dt, WX + 6, WX + WW - 6); p.y = clamp(p.y + p.vy * dt, WY + 34, WY + WH + 2); p.mv = false;
  },
  // SPACE: a bucket of paint. It answers only a question that has been up long enough to be seen.
  act(P, p) {
    if (p.cool > 0 || p.shot || P.t < 0 || P.t >= FIN) return;
    const [x, y] = this.aim(p); p.cool = 0.5; p.shot = { t: P.t, x, y, n: p.q && P.t > p.asked + 0.5 ? p.n : 0 }; if (p.me) sfx.play('whoosh'); P.tell(p, 's', Math.round(x), Math.round(y));
  },
  land(P, p, s) {
    const k = Math.floor(s.x + s.y) % 3, q = p.q;
    if (!s.n || !q || s.n !== p.n) { this.splash(P, s.x, s.y, 25, tint(p.team), k); this.wetSound(P, p, s); P.tell(p, 'l', Math.round(s.x), Math.round(s.y)); return; }
    const ok = partOf(s.x) === q.b, hint = p.hint, i = P.spec.items.indexOf(q); p.deck.answer(ok); p.q = null; p.teach = q;
    if (ok) { p.score += hint ? 5 : 10; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? 2 : Math.min(4.6, 2.2 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask('', (ok ? 'Yes! ' : 'No. It was: ') + P.spec.bins[q.b], ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 5.5); sfx.play(ok ? 'treasure' : 'bad'); if (!ok) P.remember(q.why); }
    P.tell(p, 'a', Math.round(s.x), Math.round(s.y), ok ? 1 : 0, hint ? 1 : 0, i); this.show(P, p, s, ok, hint, i, k);
  },
  wetSound(P, p, s) { if (p.me) sfx.play('gulp'); P.puff(s.x, s.y, tint(p.team), p.me ? 6 : 3, 95, 'pt_px', 0.6, 190); },
  show(P, p, s, ok, hint, i, k = 0) {
    this.wetSound(P, p, s);
    if (ok) { this.splash(P, s.x, s.y, 32, tint(p.team), k); this.bloom(P, i, s.x, s.y); P.float(s.x, s.y - 18, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 17 : 12); if (p.me) for (const f of P.folk) f.wave = P.t + 1.1 + f.i * 0.06; return; }
    // wrong: the paint turns gray, runs down the wall and is gone
    const g = P.grays[P.gray = ((P.gray || 0) + 1) % 3]; P.S.tweens.killTweensOf(g); g.setVisible(true).setPosition(s.x, s.y).setTint(0x8a8296).setAlpha(1).setScale(0.75, 0.7);
    P.tween({ targets: g, y: s.y + 34, scaleY: 1.15, scaleX: 0.6, duration: 1300, ease: 'Quad.easeIn' }); P.tween({ targets: g, alpha: 0, delay: 700, duration: 600, onComplete: () => g.setVisible(false) });
  },
  event(P, p, type, a) {
    if (type === 's') p.shot = { t: P.t, x: a[0], y: a[1], far: true };
    else if (type === 'l') { const s = { x: a[0], y: a[1] }; this.splash(P, s.x, s.y, 25, tint(p.team), Math.floor(s.x + s.y) % 3); this.wetSound(P, p, s); }
    else if (type === 'a') this.show(P, p, { x: a[0], y: a[1] }, !!a[2], !!a[3], a[4], Math.floor(a[0] + a[1]) % 3);
  },

  // ---------- each painter ----------
  mine(P, p, dt) {
    if (P.t >= FIN) { p.shot = p.q = null; return; }
    this.brush(P, p);
    if (p.shot && P.t >= p.shot.t + AIR) { const s = p.shot; p.shot = null; this.land(P, p, s); }
    if (p.q || p.shot || P.t < p.lock || P.t > FIN - 1.5) return;
    const c = p.deck.next(); p.q = c.item; p.hint = c.hint; p.n++; p.asked = P.t; p.read = P.t + 1.5 + Math.random() * 1.6; p.pick = null; p.spot = null;
    if (p.me) P.note.setVisible(false);                                     // one thing to read at a time
  },
  // Steers toward a place in part b. True once a bucket would land well inside it. The test robots use it too.
  steer(P, p, b) {
    if (!p.spot || p.spot.b !== b) p.spot = { b, x: WX + b * PW + 34 + Math.random() * 68, y: WY + 50 + Math.random() * 84 };
    const dx = p.spot.x - p.x, dy = p.spot.y - p.y, m = Math.hypot(dx, dy) || 1, a = this.aim(p)[0] - WX - b * PW; p.ix = dx / m; p.iy = dy / m;
    return a > 14 && a < PW - 14 && m < 60;
  },
  bot(P, p) {
    if (p.q && P.t > p.read) { if (p.pick == null) p.pick = Math.random() < (p.hint ? 0.9 : p.skill) ? p.q.b : (p.q.b + 1 + Math.floor(Math.random() * 2)) % 3; if (this.steer(P, p, p.pick)) this.act(P, p); return; }
    // between questions it paints whatever is still gray, the nearest of a few places
    if (!p.gray || P.wall.g[p.gray.i] || P.t > p.gray.t) { let best = null; for (let k = 0; k < 14; k++) { const i = Math.floor(Math.random() * GW * GH); if (P.wall.g[i]) continue; const x = WX + i % GW * CELL + 3, y = WY + Math.floor(i / GW) * CELL + 19, d = Math.hypot(x - p.x, y - p.y); if (!best || d < best.d) best = { i, x, y, d, t: P.t + 2.5 }; } p.gray = best; if (!best) return; }
    const dx = p.gray.x - p.x, dy = p.gray.y - p.y, m = Math.hypot(dx, dy); if (m > 4) { p.ix = dx / m; p.iy = dy / m; }
  },

  // ---------- the finish: all the gray goes, every scene comes out ----------
  finish(P) {
    const f = P.t - FIN, once = (k, at, g) => { if (f >= at && !(P.fin || (P.fin = {}))[k]) { P.fin[k] = true; g(); } };
    const edge = Math.floor(clamp((f - 0.3) / 1.5, 0, 1) * (GW + 6)); if (edge > (P.edge || 0)) { P.edge = edge; for (let r = 0; r < GH; r++) { const c1 = Math.min(GW, edge - Math.round(3 + 3 * Math.sin(r / 3))); for (let c = 0; c < (edge >= GW + 6 ? GW : c1); c++) this.open(P, r * GW + c, 0.35); } }
    ORDER.forEach((i, k) => once('f' + i, 0.7 + k * 0.13, () => { if (!P.figs[i].on) { this.bloom(P, i, WX + FIGAT[i].x, WY + FIGAT[i].y, true); sfx.play('gulp'); } }));
    once('end', 2.9, () => { P.sky.setTexture(skyTex(P.S, true)); sfx.play('win'); P.note.setVisible(false); P.folk.forEach(q => { q.wave = P.t + 5; }); });
    once('why', 4.2, () => this.say(P, 'In the 1920s murals like this told everybody the story of the revolution.', '#5a3a7a', 9));
  },

  draw(P, dt) {
    const t = P.t + 9, live = P.t < FIN;
    for (const p of P.players) {
      const parts = [...p.ropes, ...p.lines, p.seat, p.tool]; if (p.gone) { parts.forEach(o => o.setVisible(false)); p.blob.setVisible(false); continue; }
      if (!P.owns(p) && P.t >= 0 && live) this.brush(P, p);
      p.sway += (clamp((p.x - (p.lx == null ? p.x : p.lx)) / Math.max(dt, 0.001) / SPEED, -1, 1) - p.sway) * Math.min(1, dt * 7); p.lx = p.x;
      const x = Math.round(p.x), y = Math.round(p.y), v = vec(p.dir), up = clamp((P.t - FIN) / 0.8, 0, 1), rope = up < 1, lag = Math.round(p.sway * 7), top = 78;
      // two ropes from the beam, a plank to stand on, a bucket
      p.ropes.forEach((r, i) => { const a = x + (i ? 13 : -13); r.setVisible(rope).setPosition(a, top).setDisplaySize(1, Math.max(1, y - top)).setAlpha(1 - up); r.sy = p.y - 0.3; }); p.lines.forEach((r, i) => { r.setVisible(rope).setPosition(x + (i ? 13 : -13) - 1, top).setDisplaySize(1, Math.max(1, y - top)).setAlpha((1 - up) * 0.9); r.sy = p.y - 0.29; });
      p.seat.setPosition(x, y).setAngle(clamp(-lag, -5, 5)).setVisible(rope).setAlpha(1 - up); p.seat.sy = p.y + 0.1;
      if (p.sheet) p.img.setFrame(heroFrame(p.dir, 0)); p.img.sy = p.y; p.sh.setVisible(!rope);
      const throwing = P.t - (p.shot ? p.shot.t : -9) < AIR, stroke = live && P.t - (p.wetT || -9) < 0.15 ? Math.sin(t * 22) * 9 : 0;
      p.tool.setVisible(live && !throwing).setPosition(x + v[0] * 6, y - 14 + v[1] * 5).setRotation(Math.atan2(v[1], v[0]) + stroke / 57); p.tool.sy = p.y + (v[1] < 0 ? -0.1 : 0.2);
      if (p.shot) { const k = clamp((P.t - p.shot.t) / AIR, 0, 1); p.blob.setVisible(k < 1).setPosition(p.x + (p.shot.x - p.x) * k, p.y - 18 + (p.shot.y - p.y + 18) * k - Math.sin(k * 3.14) * 9).setScale(0.8 + k * 0.7).setAngle(k * 200); if (p.shot.far && k >= 1) p.shot = null; } else p.blob.setVisible(false);
      if (p.aim) { const [ax, ay] = this.aim(p); p.aim.setVisible(live && P.t > -3).setPosition(Math.round(ax), Math.round(ay)).setAngle(t * 24).setAlpha(p.q ? 0.95 : 0.4).setTint(p.q ? 0xffffff : 0xd8d0e0); }
    }
    this.flush(P);
    // a warm summer rain
    const wet = P.t > RAIN && P.t < DRY; P.dim = (P.dim || 0) + ((wet || (P.t > RAIN - 3 && P.t < RAIN) ? 0.26 : 0) - (P.dim || 0)) * Math.min(1, dt * 1.6); P.gloom.setFillStyle(0x2a2460, P.dim).setVisible(P.dim > 0.01);
    P.drops.forEach((d, i) => { d.setVisible(wet); if (wet) { const k = (t * (1.4 + i % 5 * 0.13) + i * 0.37) % 1; d.setPosition((i * 67 + 500 - k * 26) % 480, 40 + k * 210); } });
    P.boug.forEach((b, i) => b.setAngle(Math.sin(t * 0.9 + i * 2) * 1.2));
    // at the end the people step back, so that nothing hides the wall
    P.folk.forEach(f => { const w = f.wave > P.t; f.im.setTexture(`mm_folk${f.k}_${w ? 1 : 0}`).setY(f.y + Math.round(clamp((P.t - FIN) / 2, 0, 1) * 15) - (w ? Math.round(Math.abs(Math.sin(t * 8 + f.i)) * 3) : 0)); });
    if (Math.random() < dt * (live ? 0.35 : 2)) P.puff(Math.random() < 0.5 ? Math.random() * 60 : 420 + Math.random() * 60, 66, 0xf46aa0, 1, 8, 'pt_px', 4, 5);
    P.sky.setVisible(P.phase !== 'play');
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
