// Voting Day Flight (chapter 28), for one player: South Africa, 1994. You fly ballot boxes to far villages where long lines of people wait to vote
// for the first time. SPACE drops a box on a parachute, and the wind carries it. Some places still follow the old laws; what they call up gives
// them away. A storm comes, and the last village stands on a tower of rock. The rules are in flight-rules.js, the art in flight-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as F from './flight-rules.js';
import { skyTex, storm, paint, loadSprites, PLACE, LEDGE } from './flight-art.js';

const NEED = 5, mix = (a, b, k) => [16, 8, 0].reduce((s, i) => s | Math.round((a >> i & 255) + ((b >> i & 255) - (a >> i & 255)) * k) << i, 0), FAR = 0.115, MID = 0.4;

export const flight = {
  id: 'flight', solo: true, name: 'Voting Day Flight', quietNames: true, line: 'South Africa, 1994. The first vote for everyone',
  how: [['Arrows', 'Fly. The helicopter keeps gliding a little'], ['SPACE', 'Drop a box. The ring shows where it lands'], ['Listen', 'Places that shout an old law get no box'], ['Out of boxes?', 'Fly low over the supply truck']],
  goal: { text: `Bring boxes to ${NEED} voting places` }, endWord: 'They can vote!',
  sky: S => { S.time.delayedCall(80, () => { paint(S); storm(S); }); loadSprites(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S; paint(S); storm(S); const R = P.R = F.newRun(P.rnd), add = (box, key, x, y, ox = 0, oy = 0, sy = y, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.dark = add(P.back, 'fl_storm', 0, 0).setAlpha(0);
    P.wind = S.add.graphics(); P.floor.add(P.wind); P.foot = S.add.ellipse(0, 0, 66, 10, 0x10121f, 0.34); P.shadows.add(P.foot); P.hero = null; P.fxg = null; P.radio = null; P.boxLeft = -1; P.seen = new Set(); P.lorry = add(P.actors, 'fl_truck', 0, 0, 0.5, 1, 790).setVisible(false); P.boxes = new Map(); P.calls = []; P.spots = [];
    P.heli = null; P.rotor = S.add.graphics(); P.sky2 = S.add.graphics(); P.fx.add(P.sky2); P.white = S.add.rectangle(0, 0, 480, 270, 0xe8ecff).setOrigin(0).setAlpha(0); P.view.addAt(P.white, P.view.getIndex(P.hud));
    P.front = S.add.container(0, 0); P.view.addAt(P.front, P.view.getIndex(P.hud)); P.crowd = Array.from({ length: 26 }, (_, i) => { const q = add(P.front, 'fl_h' + (i * 5 + (i >> 2)) % 6, 8 + i * 18.6, 300, 0.5, 1).setVisible(false); q.k = i * 1.7; return q; });
    const plate = S.add.rectangle(6, 2, 66, 15, 0x1a2036).setOrigin(0).setStrokeStyle(1, 0x10121f); P.hud.addAt(plate, 0); P.icons = [S.add.rectangle(6, 19, 40, 14, 0x1a2036).setOrigin(0).setStrokeStyle(1, 0x10121f), S.add.image(11, 21, 'fl_icon').setOrigin(0), P.text(33, 26, '', 13, CREAM)]; P.hud.add(P.icons);
    Object.assign(P, { note: 0, newsI: 0, ready: false, was: -1, tone: -1, shake2: 0, flash: 0 }); P.me.x = R.x; P.me.y = R.y;
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.far = add(P.back, 'flight_far', -120, 14); P.mid = add(P.back, 'flight_mid', 0, 2); P.back.bringToTop(P.dark); P.back.bringToTop(P.far); P.back.bringToTop(P.mid);
      const ledge = add(P.floor, 'flight_ledge', F.LX - 144, 0); P.spots = R.st.map(s => { const n = s.last ? 'L' : s.i % 3, o = s.last ? LEDGE : PLACE, im = add(P.floor, `fl_place${n}_0`, s.x - o.x, (s.last ? F.LY : F.GY) - o.y); im.n = n; im.s = s; im.t = 0; return im; }); P.floor.sendToBack(ledge); P.near = add(P.floor, 'flight_near', 0, 0); P.floor.sendToBack(P.near); P.ledge = ledge; P.floor.bringToTop(P.wind);
      P.calls = R.st.map(s => { const t = P.text(0, 0, s.say, 13, '#241c2c'), W = Math.ceil(t.width) + 12, box = S.add.graphics(); box.fillStyle(0x10121f).fillRect(-W / 2 - 1, -9, W + 2, 18).fillRect(-W / 2, -10, W, 20).fillStyle(0xf4e8cc).fillRect(-W / 2, -9, W, 18).fillStyle(0xc8b490).fillRect(-W / 2, 7, W, 2); for (let k = 0; k < 5; k++) { box.fillStyle(0x10121f).fillRect(-4 + k, 9 + k, 9 - k * 2, 1); if (k < 4) box.fillStyle(0xf4e8cc).fillRect(-3 + k, 9 + k, 7 - k * 2, 1); } P.signs.add([box, t]); return { s, t, box, W }; });
      P.heli = add(P.actors, 'flight_heli', R.x, R.y, 86 / 132, 48 / 92, 900, 'h3'); P.actors.add(P.rotor); P.rotor.sy = 901; P.ready = true; });
  },
  say(P, s, col, sec = 3, top = '') { P.noteT = top; P.note = P.t + sec; P.noteS = s; P.noteC = col; },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, k = P.keys, ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); F.step(R, dt, ix, iy, P.press); P.press = false; P.t = R.t; for (const e of R.out) this.happen(P, e);
    for (const s of R.st) if (s.topic >= 0 && !P.seen.has(s.topic) && s.x < F.cam(R.t) + 420) { P.seen.add(s.topic); P.radio = [F.TOPICS[s.topic].note, R.t + 6]; }
    if (P.radio && P.note <= P.t) { if (P.radio[1] - R.t > 1.5) { this.say(P, P.radio[0], GOLD, P.radio[1] - R.t, 'Radio'); sfx.play('select'); } P.radio = null; }
    const i = F.newsAt(P.t), N = F.NEWS[i]; if (i !== P.newsI) { P.newsI = i; if (i !== 1) P.note = 0; sfx.play(i === 4 ? 'win' : i === 2 ? 'rumble' : 'drum'); }
    if (P.note > P.t && i < 4) P.ask(P.noteT || N[1], P.noteS, P.noteC); else P.ask(N[1], N[2], CREAM); P.bar.scaleX = clamp(P.t / F.END, 0, 1); P.bar.setFillStyle(0xe8b060);
    if (R.saved !== P.was) { P.was = R.saved; P.passText.setText(`${R.saved}/${NEED}`).setColor(R.saved >= NEED ? GOOD : GOLD); P.tween({ targets: P.passText, scale: 1.3, duration: 90, yoyo: true }); } if (R.boxes !== P.boxLeft) { P.boxLeft = R.boxes; P.icons[2].setText(String(R.boxes)).setColor(R.boxes ? CREAM : BAD); } P.me.score = R.saved * 10;
  },
  happen(P, [what, a, b, c]) {
    const R = P.R, at = (x, y, s, col, z = 14) => P.float(clamp(x, P.camX + 60, P.camX + 420), y, s, col, z);
    if (what === 'drop') { sfx.play('whoosh'); a.im = P.add(P.actors, 'flight_props', a.x, a.y, 0.5, 0.8, 800, 'box'); a.ch = P.add(P.actors, 'fl_chute', a.x, a.y, 0.5, 1, 799); P.boxes.set(a, 1); }
    else if (what === 'empty') { sfx.play('bad'); at(R.x, R.y - 34, R.truck ? 'Fly low to the truck!' : 'No boxes left', BAD); }
    else if (what === 'got') { sfx.play(c ? 'treasure' : 'pickup'); at(a.x, b.y - 26, c ? 'Right on the cross!' : 'They can vote!', c ? GOLD : GOOD, 15); this.down(P, b); P.puff(b.x, b.y, [0xc89860, 0x8c6c4c], 8, 40, 'pt_px', 0.6, 40); }
    else if (what === 'wasted') { sfx.play('alarm'); P.shake(0.15); at(a.x, b.y - 26, a.free ? 'Old law! First one is free' : 'Old law! You lose 1', BAD); this.down(P, b); this.say(P, a.why, BAD, 4, 'They sent the voters away'); P.remember(a.why); }
    else if (what === 'missed') { sfx.play('hit'); at(a.x, a.y - 22, 'Too far off', '#e8c8a0'); this.down(P, a); }
    else if (what === 'truck') { sfx.play('alert'); this.say(P, 'More boxes! Fly low over the truck', GOLD, 5, 'Supply truck'); }
    else if (what === 'load') { sfx.play('treasure'); at(R.x, R.y - 34, `+${F.LOAD} boxes`, GOOD, 16); P.note = 0; }
    else if (what === 'glow') sfx.play('tick');
    else if (what === 'bolt') { P.flash = 0.5; P.strike = { x: a.x, t: 0.22 }; sfx.play('boom'); if (b) { P.shake(0.4); at(R.x, R.y - 34, 'Struck!', BAD, 16); } else P.shake(0.12); }
    else if (what === 'last') { P.shout('Two boxes left', GOLD, 92); }
  },
  down(P, b) { P.boxes.delete(b); b.im.setPosition(Math.round(b.x), Math.round(b.y) + 2); b.im.sy = b.y; b.ch.setTexture('fl_flat').setOrigin(0.5, 1).setPosition(Math.round(b.x) - 14, Math.round(b.y) + 4); b.ch.sy = b.y - 1; },
  move(P, p) { const R = P.R; p.x = R.x; p.y = R.y; p.vx = R.vx; p.vy = R.vy; }, mine() {}, bot() {},

  draw(P, dt) {
    const R = P.R, me = P.me, t = Math.max(0, P.t), T = t + 9, C = P.camX = F.cam(t), cam = Math.round(C), end = clamp((t - F.END) / 3, 0, 1), dark = clamp((t - F.STORM + 7) / 9, 0, 1) * (1 - end); me.chip.setVisible(false); me.tag.setAlpha(0); me.sh.setAlpha(0); if (me.mark) me.mark.setAlpha(0);
    if (!P.ready) { me.img.setVisible(false); return; }
    P.far.x = -120 - Math.round(C * FAR); P.mid.x = -Math.round(C * MID); P.dark.setAlpha(dark); const tone = Math.round(dark * 16); if (tone !== P.tone) { P.tone = tone; const c = mix(0xffffff, 0x7484a8, tone / 16); for (const q of [P.far, P.mid, P.near, P.ledge, ...P.spots]) q.setTint(c); P.heli.setTint(mix(0xffffff, 0xa0acc8, tone / 16)); }
    // the wind: a flag and a thread of smoke at every place show which way it blows, and how hard
    const g = P.wind.clear(), w = R.wind / 24; for (const q of P.spots) { const s = q.s, on = s.x > cam - 160 && s.x < cam + 640; q.setVisible(on); if (!on) continue; if (s.got) { q.t += dt; q.setTexture(`fl_place${q.n}_${q.t < 6 ? 1 + Math.floor(q.t * 4) % 2 : 0}`); }
      const fx = s.x - 30, fy = (s.last ? F.LY : F.GY) - 6, L = 17; g.fillStyle(0x10121f).fillRect(fx - 1, fy - 32, 3, 32).fillStyle(0xb89870).fillRect(fx, fy - 32, 1, 32); for (let i = 0; i < L; i++) { const u = i / L, dx = Math.round(i * Math.min(1, Math.abs(w) * 0.9 + 0.12) * Math.sign(w)), sag = Math.round(u * u * 13 * Math.max(0, 1 - Math.abs(w))) + Math.round(Math.sin(T * (5 + Math.abs(w) * 6) - i * 0.7) * u * 2); g.fillStyle(0x10121f).fillRect(fx + dx + (w > 0 ? 1 : -1), fy - 32 + sag, 1, 10); g.fillStyle(i % 6 < 3 ? 0xf0e0bc : 0xd0b890).fillRect(fx + dx + (w > 0 ? 1 : -1), fy - 31 + sag, 1, 8); }
      const hx = s.x + (s.last ? 42 : 112), hy = fy - (s.last ? 32 : 56); for (let i = 0; i < 9; i++) { const u = (i + T * 0.8 % 1) / 9, r = 1.5 + u * 4; g.fillStyle(0xa89c98, 0.42 * (1 - u)).fillRect(Math.round(hx + R.wind * u * 2.4 + Math.sin(T + i) * u * 2 - r), Math.round(hy - u * 44 - r), Math.round(r * 2), Math.round(r * 2)); } }
    // what the people call up. Gone once the place has its box
    for (const q of P.calls) { const s = q.s, sx = s.x - cam, on = sx > 20 && sx < 440 && P.phase === 'play' && t < F.END && !s.got && t > 0.5; q.t.setVisible(on); q.box.setVisible(on); if (on) { const x = Math.round(clamp(s.x + (s.last ? 6 : 58), cam + q.W / 2 + 6, cam + 474 - q.W / 2)), y = (s.last ? F.LY - 52 : F.GY - 88); q.box.setPosition(x, y); q.t.setPosition(x, y - 1); } }
    // before the storm, a ring on the ground shows where a box would come down
    if (P.t > 0 && t < F.STORM && R.boxes > 0 && P.phase === 'play') { const x = Math.round(F.lands(R, R.x, R.y, R.vx, F.GY)), y = F.GY; for (const [c, o] of [[0x10121f, 1], [0xf8dc90, 0]]) { g.fillStyle(c, 0.95); for (let k = 0; k < 40; k++) { const u = k / 40 * 6.283; if (k % 5 < 3) g.fillRect(Math.round(x + Math.cos(u) * 20), Math.round(y + Math.sin(u) * 5) + o, 2, 1); } } }
    // the supply truck, and the line that pulls the boxes up
    const tk = R.truck; P.lorry.setVisible(!!tk); if (tk) { const lx = Math.round(tk.x), ly = 269 - (Math.floor(T * 9) % 2); P.lorry.setPosition(lx, ly); if (tk.on) { const by = Math.round(ly - 62 + Math.sin(T * 5) * 3); g.fillStyle(0x10121f); P.fxg = P.fxg || P.S.add.graphics(); if (!P.fxg.parentContainer) P.fx.add(P.fxg); P.fxg.clear().fillStyle(0x10121f); for (let k = 0; k < 7; k++) P.fxg.fillRect(lx - 8 + k, by + k - 1, 16 - k * 2, 3); P.fxg.fillStyle(0xf8dc90); for (let k = 0; k < 6; k++) P.fxg.fillRect(lx - 6 + k, by + k, 12 - k * 2, 1); if (tk.hold > 0) { const u = clamp(tk.hold / 0.7, 0, 1), y0 = Math.round(R.y + 30), y1 = ly - 44; P.fxg.fillStyle(0x10121f).fillRect(Math.round(R.x) - 1, y0, 2, Math.max(0, y1 - y0)); P.fxg.fillStyle(0x10121f).fillRect(lx - 21, by - 10, 42, 6).fillStyle(0x88d070).fillRect(lx - 20, by - 9, Math.round(40 * u), 4); } } else if (P.fxg) P.fxg.clear(); } else if (P.fxg) P.fxg.clear();
    // boxes in the air
    for (const b of P.boxes.keys()) { const o = clamp(b.t * 3, 0.15, 1), lean = clamp((R.wind - b.vx) * 0.4, -12, 12); b.im.setPosition(Math.round(b.x), Math.round(b.y)); b.ch.setPosition(Math.round(b.x), Math.round(b.y) - 11).setScale(o, o).setAngle(lean); }
    // the helicopter leans the way it flies; the rotor is a thin blurred disc
    const up = P.t < 0 ? clamp(-P.t / 1.6, 0, 1) : 0, X = Math.round(R.x), Y = Math.round(R.y + (F.GY - 22 - R.y) * up + Math.sin(T * 2.3) * 1.5 + (R.stun > 0 ? Math.sin(T * 44) * 2 : 0)), f = clamp(Math.round(R.vx / 150 * 3), -3, 3), a = f * 0.1; P.heli.setFrame('h' + (3 + f)).setPosition(X, Y); const gy = F.groundAt(R.x); P.foot.setPosition(X - 6, gy + 1).setScale(1 - (gy - Y) / 420, 1);
    const q = P.rotor.clear(), hx = X + Math.round(21 * Math.sin(a)) , hy = Y - Math.round(21 * Math.cos(a)), ca = Math.cos(a), sa = Math.sin(a); for (let x = -72; x < 72; x += 4) { const e = Math.sqrt(1 - (x / 74) ** 2) * 8; q.fillStyle(0xc8b898, 0.1).fillRect(Math.round(hx + x * ca), Math.round(hy + x * sa - e), 4, Math.round(e * 2)); q.fillStyle(0xf0cc88, x > 0 ? 0.5 : 0.22).fillRect(Math.round(hx + x * ca), Math.round(hy + x * sa + e), 4, 1); }
    for (const o of [0, 1.571]) { const p = T * 31 + o, dx = Math.cos(p) * 72, dy = Math.sin(p) * 8; q.lineStyle(1, 0x10121f, 0.75).lineBetween(hx - dx * ca, hy - dx * sa - dy, hx + dx * ca, hy + dx * sa + dy); } const tx = X - 77 * ca + 21 * sa, ty = Y - 21 * ca - 77 * sa; q.fillStyle(0xc8b898, 0.2).fillCircle(tx, ty, 7).lineStyle(1, 0x10121f, 0.7).lineBetween(tx - Math.cos(T * 40) * 7, ty - Math.sin(T * 40) * 7, tx + Math.cos(T * 40) * 7, ty + Math.sin(T * 40) * 7);
    if (R.y > 118 && Math.random() < dt * 10 && !up) P.puff(X + (Math.random() - 0.5) * 60, gy + 2, [0xa88860, 0x74644c], 1, 24, 'pt_px', 0.7, 14); me.img.setVisible(up > 0.2).setPosition(X + 52, F.GY + 6); me.img.sy = F.GY + 6;
    // rain, the glow that warns, and the strike
    const z = P.sky2.clear(); if (dark > 0.3) { const s = R.wind * 0.35; z.lineStyle(1, 0xa8b8d8, 0.3 * dark); for (let i = 0; i < 46; i++) { const x = cam + (i * 97.3 + T * 40 * (s > 0 ? 1 : -1)) % 480, y = (i * 61.7 + T * 420) % 250 + 40, xx = x < cam ? x + 480 : x; z.lineBetween(xx, y, xx + s, y + 12); } }
    if (R.bolt) { const u = R.bolt.t, on = Math.floor(T * 16) % 2; for (const [r, al] of [[22, 0.08], [13, 0.1], [5, 0.16]]) z.fillStyle(0xb8d0ff, al * (0.5 + u) * (on ? 1.3 : 0.9)).fillRect(Math.round(R.bolt.x - r), 42, r * 2, 210); }
    if (P.strike && (P.strike.t -= dt) > 0) { let x = P.strike.x, y = 40; const pts = []; for (let i = 0; y < 248; i++) { const nx = P.strike.x + Math.sin(i * 7.7 + P.strike.x) * 13, ny = y + 17; pts.push([x, y, nx, ny]); x = nx; y = ny; } for (const [wd, c] of [[5, 0x88a8e8], [2, 0xf8fbff]]) { z.lineStyle(wd, c, wd > 2 ? 0.5 : 1); for (const p of pts) z.lineBetween(...p); } }
    P.flash = Math.max(0, P.flash - dt * 1.6); P.white.setAlpha(P.flash * 0.5);
    // the end: the sun is back, and the people of the last village stand in front of us
    if (end > 0 && !P.hero) { const h = P.hero = P.S.add.image(296, 300, me.img.texture.key, me.img.frame.name).setOrigin(0.5, 1); h.k = 2; h.hero = true; P.front.add(h); P.crowd.push(h); }
    P.crowd.forEach((c, i) => { c.setVisible(end > 0); if (end > 0) { const u = clamp(end * 2.2 - i % 4 * 0.2, 0, 1); c.setPosition(c.x, Math.round(300 - u * (i % 2 ? 38 : 30) - (Math.sin(T * 2.2 + c.k) > 0.8 ? 1 : 0))).setTint(c.hero ? 0xb8a498 : 0x342c40); } }); P.icons.forEach(i => i.setVisible(end === 0));
  },
  over(P) { return F.over(P.R); }, passed(P) { return P.R.saved >= NEED; }, stars(P) { const n = P.R.saved; return n >= 7 ? 3 : n >= 5 ? 2 : 1; },
};
