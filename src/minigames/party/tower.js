// The Tallest Tower (chapter 23, New York, 1929), for one player. The rules are in tower-rules.js, the pictures in tower-art.js.
// The tower is the boom of the 1920s: every floor is worth more money. Good news lifts you, news of a weak spot snaps the cable, so
// knowing what was wrong with the economy is what makes you rich. Then comes October 1929, and everybody runs down to sell.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { heroFrame } from '../../core/heroanim.js';
import { newTower, step, plan, money, floorY, ladX, isWeak, WEAK, FLOOR, LEFT, NEED, LIFT } from './tower-rules.js';
import { skyTex, paintCity, paintTower, SUN, TX } from './tower-art.js';

const ROWS = 7, mixTint = (a, b, k) => { const f = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s; return f(16) | f(8) | f(0); };
const lookOf = f => (f < 0 ? 0 : f < 3 ? 0 : f < 8 ? 1 : f % 3 === 1 ? 2 : 3);           // bricks low down, bare steel higher up

export const tower = {
  id: 'tower', solo: true, name: 'The Tallest Tower', quietNames: true, line: 'New York, the 1920s. Prices climb, and so do you',
  how: [['Arrows', 'Run and climb. Every floor makes you richer'], ['SPACE', 'Jump over a gap, or onto the crane\'s beam'], ['Watch', 'Good news lifts the beam. Bad signs break it']],
  goal: { text: `sell for $${NEED} or more` }, endWord: 'Sold!',
  sky: S => { S.time.delayedCall(60, () => paintCity(S)); S.time.delayedCall(180, () => paintTower(S)); return skyTex(S); },

  build(P) {
    const S = P.S; paintCity(S); paintTower(S); P.w = newTower(P.rnd);
    const add = (box, key, x = 0, y = 0, ox = 0, oy = 0) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); box.add(i); return i; };
    P.back = [[add(P.floor, 'tower_sky'), 0], [P.skyN = add(P.floor, 'tower_sky_n').setAlpha(0), 0]]; P.sun = add(P.floor, 'tower_sun', SUN[0], SUN[1], 0.5, 0.5);
    P.nights = [P.skyN]; for (const [k, drop] of [['far', 26], ['mid', 44], ['near', 74]]) { P.back.push([add(P.floor, 'tower_' + k), drop]); const n = add(P.floor, `tower_${k}_n`).setAlpha(0); P.back.push([n, drop]); P.nights.push(n); }
    P.puffs = [[70, 0, 0.5], [330, 150, 0.6], [190, 290, 0.45], [420, 420, 0.55]].map(([x, y, k]) => ({ im: add(P.floor, 'tower_cloud', x, 0, 0.5, 0.5), x, y, k }));
    // floors on screen: a handful of sets, used again and again as you climb
    P.rows = []; for (let i = 0; i < ROWS; i++) { const c = S.add.container(TX, 0); P.floor.add(c); const r = { c, f: null, frame: add(c, 'tower_frame_3'), lit: add(c, 'tower_lit_0'), steel: add(c, 'tower_steel_-1', 0, 0), ladder: add(c, 'tower_ladder', 0, -9), lamp: add(c, 'tower_lamp', 0, 0, 0.5, 0), sign: add(c, 'tower_sign', 24, 24) }; r.word = P.text(37.5, 31.5, '', 11, '#ffe08c'); c.add(r.word); P.rows.push(r); }
    P.booth = add(P.floor, 'tower_booth', 0, 0, 0.5, 1).setVisible(false);
    P.sling = add(P.floor, 'tower_sling', 0, 0, 0.5, 1).setVisible(false); P.lent = add(P.floor, 'tower_lent', 0, 0, 0.5, 0).setVisible(false);
    P.dust = add(P.fx, 'tower_dust', 367, 0, 0.5, 0.5).setVisible(false); P.junk = [];
    // the board: the weak spots found so far. It stays in view the whole round.
    P.board = S.add.container(4, 197); P.hud.add(P.board); add(P.board, 'tower_board'); P.board.add(P.text(75, 7, 'Bad signs', 11, '#ffe6b0')); P.found = [];
    Object.assign(P, { noteT: 0, press: 0, dark: 0, cam: 0 }); P.passText.setText(`$100/$${NEED}`).setColor(GOLD); P.bar.scaleX = 0; this.sync(P, P.me);
  },
  sync(P, p) { const m = P.w.me; p.x = m.x; p.y = m.y; p.z = 0; p.stun = Math.max(0, m.stun); },
  act(P) { P.press = 0.14; },
  mine() {}, bot() {}, step() {},

  // the whole round runs here, once a frame
  move(P, p, dt) {
    const w = P.w; if (P.phase !== 'play' || P.t < 0) { this.sync(P, p); return; }
    const jump = P.press > 0 && !w.me.air && w.me.mode === 'run' && !(w.me.stun > 0), k = P.keys, ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); P.press -= dt;
    if (w.sold == null) step(w, dt, { x: ix, y: iy, jump }); else w.out.length = 0; if (jump) P.press = 0; for (const [type, a] of w.out) this.hear(P, type, a);
    const m = w.me; this.sync(P, p); p.mv = m.mode === 'climb' ? !!iy : m.mode === 'run' && !m.air && Math.abs(m.vx) > 20; p.dir = m.mode === 'climb' ? 6 : m.mode === 'ride' ? 2 : Math.abs(m.vx) > 20 ? (m.vx > 0 ? 0 : 4) : p.dir === 6 ? 2 : p.dir;
    p.score = money(w); this.words(P);
    if (w.sold != null) P.endT = (P.endT || 0) + dt;
  },
  note(P, small, big, col, secs) { P.noteS = [small, big, col]; P.noteT = P.t + secs; },
  hear(P, type, a) {
    const S = P.S, m = P.w.me, x = clamp(m.x, 60, 420), y = m.y - 44;
    if (type === 'law') {
      const i = WEAK.indexOf(a), c = S.add.container(8, 15 + i * 12), row = [S.add.image(5, 5, 'tower_icon_' + i), P.text(16, 5, a.name, 11, CREAM, { ox: 0, align: 'left' })]; c.add(row); P.board.add(c); c.setAlpha(0).setScale(1.5);
      P.tween({ targets: c, scale: 1, alpha: 1, duration: 260, ease: 'Quad.easeIn', onComplete: () => { if (!P.dead) sfx.play('hit'); } }); this.note(P, `${a.when}. A new bad sign: ${a.name}`, a.say, GOLD, 3); sfx.play('drum');
    } else if (type === 'news') { sfx.play('alert'); P.noteT = 0; }
    else if (type === 'jump') sfx.play('pass'); else if (type === 'drop' && P.w.crash) sfx.play('whoosh');
    else if (type === 'floor') sfx.play('pickup');
    else if (type === 'aboard') { sfx.play('tick'); P.shake(0.05); }
    else if (type === 'lift') { sfx.play('ok'); sfx.play('whoosh'); P.float(x, y, 'Up you go!', GOOD, 16); for (let i = 0; i < 6; i++) P.puff(180 + i * 12, m.y + 10, 0xffe0b0, 1, 30, 'pt_puff', 0.5, 30); this.note(P, 'Good news. Prices rise', a.text, GOOD, 1.3); }
    else if (type === 'top') { P.float(x, y, `+$${LIFT * 10}`, GOLD, 16); sfx.play('treasure'); }
    else if (type === 'snap') { sfx.play('crack'); P.shake(0.3); P.float(x, y, 'The cable snapped!', BAD, 16); P.remember(`${a.text}. ${a.why}`); this.note(P, `Bad sign: ${WEAK[a.law].name}`, a.why, BAD, 4.4); }
    else if (type === 'thud') { sfx.play('hit'); P.shake(0.25); P.puff(m.x, m.y + 6, 0xd8a890, 9, 60, 'pt_puff', 0.5, 0); }
    else if (type === 'dodged') { sfx.play('crack'); P.float(LEFT + 24, a.y - 26, 'It snapped. Good call!', GOOD, 14); P.shake(0.08); this.note(P, `Bad sign: ${WEAK[a.law].name}`, a.why, GOOD, 3.6); }
    else if (type === 'missed') { P.float(LEFT + 10, a.y - 26, 'You missed a lift', CREAM, 13); P.remember(`${a.text}. This was good news`); this.note(P, 'That was good news', a.text, CREAM, 1.3); }
    else if (type === 'crash') { sfx.play('explode'); sfx.play('alarm'); P.shake(0.7); P.shout('The crash!', BAD, 78, 24); P.noteT = 0; P.booth.setPosition(372, floorY(P.w.sell)).setVisible(true); }
    else if (type === 'hit') { sfx.play('hit'); P.shake(0.4); P.float(x, y, 'Prices drop!', BAD, 16); P.puff(m.x, m.y - 20, 0xb88894, 10, 80, 'pt_puff', 0.6, 40); }
    else if (type === 'sold') { sfx.play('treasure'); P.float(x, y, `Sold for $${a}`, a >= NEED ? GOOD : CREAM, 18); P.puff(m.x, m.y - 20, 0xffd75e, 16, 90, 'pt_star', 0.8, 90); }
  },
  words(P) {
    const w = P.w, n = w.news, $ = money(w);
    if ($ !== P.shown$) { P.shown$ = $; P.passText.setText(`$${$}/$${NEED}`).setColor($ >= NEED ? GOOD : GOLD); P.bar.scaleX = clamp($ / NEED, 0, 1); P.bar.setFillStyle(w.crash ? 0xff6a5a : $ >= NEED ? 0x7ef0a0 : 0xffd75e); }
    if (w.sold != null) P.ask('October 1929: the stock market fell', `You sold for $${w.sold}`, w.sold >= NEED ? GOOD : CREAM);
    else if (w.crash) { const k = Math.max(0, w.me.f - w.sell); P.ask('October 1929. Everyone sells, so prices fall', k ? `Down to the SELL window! ${k} floor${k > 1 ? 's' : ''}` : 'Sell!', BAD); }
    else if (n && (n.st === 'come' || (n.st === 'ride' && !w.me.told))) P.ask(`${WEAK[Math.max(0, w.law)].when}. The crane is waiting. News:`, n.text, CREAM);
    else if (P.noteT > P.t) P.ask(...P.noteS); else P.ask(w.law < 0 ? 'Prices are rising' : WEAK[w.law].when, 'Climb! Every floor is worth $10 more', '#c9b8ff');
  },

  // ---------- pictures ----------
  draw(P, dt) {
    const w = P.w, m = w.me, T = P.t + 9, S = P.S; if (P.me.chip.x !== 420) { P.me.chip.x = 420; P.me.sh.setAlpha(0); if (P.me.mark) P.me.mark.setAlpha(0); P.me.tag.setAlpha(0); }
    P.me.sh.setVisible(false); if (m.mode === 'climb' && P.me.sheet && !(m.stun > 0)) P.me.img.setFrame(heroFrame(6, P.me.mv ? P.me.walkT : 0)); else if (m.air && P.me.sheet && !(m.stun > 0)) P.me.img.setFrame(heroFrame(P.me.dir, 130));
    // the camera looks up while you climb, and down during the crash
    const want = Math.min(0, m.y - (w.crash ? 166 : m.mode === 'ride' && w.news && !isWeak(w.news) ? 190 : 172)); P.cam += (want - P.cam) * Math.min(1, dt * (m.mode === 'ride' ? 9 : 5)); P.camY = Math.round(P.cam);
    const cy = P.camY, high = clamp(-cy / (46 * FLOOR), 0, 1.2), sunk = clamp((w.t - 6) / 58, 0, 1); P.dark += (clamp((w.t - 40) / 32, 0, 1) - P.dark) * Math.min(1, dt * 3); const n = P.dark, tint = mixTint(0xffffff, 0x7c84c8, n);
    for (const [im, drop] of P.back) im.y = cy + Math.round(high * drop); P.sun.y = cy + Math.round(SUN[1] + sunk * 92); P.sun.setAlpha(1 - clamp((n - 0.7) * 3.4, 0, 1)); for (const q of P.nights) q.setAlpha(n);
    for (const c of P.puffs) { const y = ((c.y - cy * c.k) % 560 + 560) % 560 - 40; c.im.setPosition(Math.round((c.x + T * 4 * c.k) % 640 - 80), cy + Math.round(y)).setTint(tint).setAlpha(high > 0.02 ? 0.8 : 0); }
    this.floors(P, cy, n, tint); this.crane(P, dt, tint); this.fall(P, dt, cy, S); P.me.img.setTint(mixTint(0xffffff, 0xb4b8e4, n)); if (P.booth.visible) P.booth.setTint(mixTint(0xffffff, 0xe0d8f0, n));
  },
  floors(P, cy, n, tint) {
    const w = P.w, lo = Math.max(-1, Math.floor((208 - (cy + 270)) / FLOOR));
    for (let f = lo; f < lo + ROWS; f++) {
      const r = P.rows[((f % ROWS) + ROWS) % ROWS];
      if (r.f !== f) { r.f = f; const L = lookOf(f), q = f < 0 ? { hole: -1 } : plan(w, f + 1) && w.floors[f]; r.frame.setTexture('tower_frame_' + L); r.lit.setVisible(L < 2); if (L < 2) r.lit.setTexture('tower_lit_' + L); r.steel.setTexture('tower_steel_' + q.hole); r.c.y = floorY(f + 1);
        r.ladder.setVisible(f >= 0); if (f >= 0) r.ladder.x = Math.round(ladX(w, f) - TX - 8); r.lamp.setVisible(f >= 0 && f % 2 === 0); r.lamp.setPosition([106, 174, 38][((f / 2) % 3 + 3) % 3], -8); r.sign.setVisible(f >= 0); r.word.setVisible(f >= 0).setText('$' + (100 + f * 10)); }
      r.c.setVisible(!w.crash || r.c.y + FLOOR * 0.6 > w.edge); r.frame.setTint(tint); r.steel.setTint(tint); r.ladder.setTint(mixTint(0xffffff, 0xa8a8dc, n)); r.lit.setAlpha(n); r.sign.setTint(tint);
    }
  },
  crane(P, dt, tint) {
    const w = P.w, n = w.news, on = !!n; P.sling.setVisible(on); P.lent.setVisible(on); if (!on) return; const x = 211, since = w.t - (n.end || w.t);
    if (n.st === 'come' || n.st === 'ride') { const k = n.st === 'ride' ? 1 : n.x, e = 1 - (1 - k) ** 2, sway = n.st === 'ride' ? 0 : Math.round(Math.sin(P.t * 2.2) * 1.2); P.bx = x - Math.round((1 - e) * 120) + sway; P.by = Math.round(n.y + (n.st === 'ride' && !w.me.told ? Math.sin(P.t * 40) * 0.8 : 0)); P.sling.setPosition(P.bx, P.by).setAlpha(e); P.lent.setPosition(P.bx, P.by).setAlpha(e); P.bv = 0; }
    else if (n.st === 'snap') { if (w.me.mode === 'ride') { P.by = Math.round(w.me.y); P.lent.setPosition(P.bx, P.by); } else { P.bv = (P.bv || 0) + 700 * dt; P.by += P.bv * dt; P.lent.setPosition(P.bx, Math.round(P.by)); } P.sling.y -= dt * 260; P.sling.setAlpha(Math.max(0, P.sling.alpha - dt * 1.6)); }
    else { P.by -= dt * (60 + since * 240); P.sling.setPosition(P.bx, Math.round(P.by)); P.lent.setPosition(P.bx, Math.round(P.by)); const a = Math.max(0, 1 - since * 0.9); P.sling.setAlpha(a); P.lent.setAlpha(a); }
    P.sling.setTint(tint); P.lent.setTint(tint);
  },
  // the crash: the steel breaks up from the top, with a bank of dust at the edge
  fall(P, dt, cy, S) {
    const w = P.w; if (w.crash) {
      P.dust.setVisible(true).setPosition(367 + Math.round(Math.sin(P.t * 9) * 2), Math.round(w.edge)).setAlpha(0.92); P.junkT = (P.junkT || 0) - dt; if (w.sold == null) P.shakeT = Math.max(P.shakeT, 0.09);
      if (P.junkT < 0 && w.sold == null && w.edge > cy - 60) { P.junkT = 0.2; const im = S.add.image(262 + Math.random() * 200, w.edge - 10, 'tower_junk_' + Math.floor(Math.random() * 3)); P.fx.add(im); P.junk.push({ im, v: 60 + Math.random() * 60 }); if (Math.random() < 0.25) sfx.play('rumble'); P.puff(270 + Math.random() * 190, w.edge, 0xfff0d0, 2, 50, 'pt_px', 1.6, 60); }
    }
    for (let i = P.junk.length - 1; i >= 0; i--) { const j = P.junk[i]; j.v += 420 * dt; j.im.y = Math.round(j.im.y + j.v * dt); j.im.setAlpha(0.9); if (j.im.y > cy + 320) { j.im.destroy(); P.junk.splice(i, 1); } }
  },

  over(P) { return P.w.sold != null && P.endT > 1.2; },
  passed(P) { return P.w.sold >= NEED; },
  stars(P) { return P.w.sold >= NEED + 90 ? 3 : P.w.sold >= NEED + 40 ? 2 : 1; },
};
