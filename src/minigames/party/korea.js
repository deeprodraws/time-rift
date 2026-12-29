// Last Truck South (chapter 29), for one player: the Korean War, 1950 to 1953. You drive an army truck along one snowy road and carry
// families away from the fighting. SPACE takes a family in, or lets everyone out at a camp. The front moves as it did in the war, and a
// camp it rolls over is lost, so the best driver knows where the front goes next. The rules are in korea-rules.js, the art in korea-art.js.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import * as K from './korea-rules.js';
import { skyTex, paintBack, paintFront, loadSprites, LAYERS, TILE, STRIP, CELL, GLOWW, FLAG, FOLK } from './korea-art.js';

const NEED = 31, PX = 13.55, TILT = 24 * Math.PI / 180, SEATS = [[-2.2, 0.42], [-1.4, -0.42], [-2.1, -0.42], [-0.65, 0.42], [-1.35, 0.42], [-0.6, -0.42]];
const lerp = (a, b, k) => a + (b - a) * k, mapX = x => 8 + x / K.WORLD * 352, plural = n => n + (n === 1 ? ' person' : ' people');
const WHY = i => i < 2 ? "In 1950 North Korea's attack rolled the front far into the South" : i < 4 ? "China's soldiers forced the front south again, past the northern camps" : 'The front settled near the old border in 1952';

export const korea = {
  id: 'korea', solo: true, name: 'Last Truck South', quietNames: true, line: 'Korea, 1950. Get families away from the war',
  how: [['Arrows', 'Drive the truck'], ['SPACE', 'Take a family in. At a camp, let everyone out'], ['Think', 'The front takes camps. Where will it go next?']],
  goal: { text: `${NEED} people safe at the end` }, endWord: 'The fighting stops',
  sky: S => { S.time.delayedCall(60, () => paintBack(S)); S.time.delayedCall(170, () => paintFront(S)); loadSprites(S, () => {}); return skyTex(S); },

  build(P) {
    const S = P.S; paintBack(S); paintFront(S); const R = P.R = K.newRun(P.rnd);
    const add = (box, key, x, y, ox = 0, oy = 0, sy = y, fr) => { const i = S.add.image(x, y, key, fr).setOrigin(ox, oy); i.sy = sy; box.add(i); return i; }; P.add = add;
    // the far layers do not scroll with the world, so they get a box of their own under it
    P.far = S.add.container(0, 0); P.view.addAt(P.far, P.view.getIndex(P.world)); P.dawn = add(P.far, 'kr_dawn', 0, 0).setAlpha(0); P.glow = add(P.far, 'kr_glow', 0, 0, 0.5, 0);
    P.lay = LAYERS.map((L, q) => (q === 2 && (P.town = add(P.far, 'kr_town', 0, 0, 0.5, 0)), { ...L, cold: [0, 1].map(() => add(P.far, L.key, 0, L.y)), warm: Array.from({ length: 480 / STRIP + 1 }, () => add(P.far, L.key + '_w', 0, L.y, 0, 0, 0, 's0')) }));
    // farms, trees and signs along the road. They keep clear of the camps.
    const r = P.rnd, clear = (x, d) => !K.CAMPS.some(c => Math.abs(c.x - x) < d) && Math.abs(x - K.BORDER) > 60 && Math.abs(x - K.CHINA) > 60; P.stand = [];
    for (let x = 90; x < K.WORLD; x += 70 + r() * 80) { if (!clear(x, 125)) continue; const q = r(), key = q < 0.24 ? 'kr_farm0' : q < 0.42 ? 'kr_farm1' : q < 0.78 ? 'kr_pines' : 'kr_tree', y = 183 + r() * 5; P.stand.push(add(P.actors, key, Math.round(x), Math.round(y), 0.5, key === 'kr_tree' ? 1 : 0.93)); }
    for (const [x, key, words] of [[K.BORDER, 'kr_post_b', 'Old\nborder'], [K.CHINA + 40, 'kr_post_c', 'China']]) { P.stand.push(add(P.actors, key, x, 190, 0.43, 0.96)); const t = P.text(x + 3, 137, words, 10, '#fff4d8'); t.setLineSpacing(-5).setY(words === 'China' ? 136 : 137); t.sy = 190.1; P.actors.add(t); P.stand.push(t); }
    P.camps = R.camps.map((c, i) => { const im = add(P.actors, 'kr_camp' + i, c.x, 189, 0.5, 0.9, 186), n = P.text(c.x + 14, 100, '', 13, FLAG[i]); n.setStroke('#120a18', 4); n.sy = 186.1; P.actors.add(n); return { c, im, n, folk: [], base: im.y }; });
    P.rocks = R.rocks.map(o => add(P.actors, 'kr_rock' + o.k, Math.round(o.x), Math.round(o.y) + 4, 0.5, 0.95, o.y));
    P.fam = new Map(); P.marks = new Map(); P.bangs = [];
    // the truck: the whole of it, the riders, then its near side again
    P.shade = add(P.shadows, 'kr_shade', 0, 0, 0.5, 0.5); P.beam = add(P.shadows, 'kr_beam', 0, 0, 0, 0.5); P.truck = null; P.seats = SEATS.map(() => add(P.actors, 'kr_p0', 0, 0, 0.5, 1).setVisible(false));
    // the front
    P.wall = add(P.fx, 'kr_wall', 0, 92, 1, 0); P.wall2 = add(P.fx, 'kr_wall', 0, 92, 1, 0).setFlipX(true); P.fires = Array.from({ length: 7 }, (_, i) => { const f = add(P.actors, 'kr_fire0', 0, 0, 0.5, 1); f.k = i; return f; });
    // the map: the same flags, fire and truck as on the road
    P.map = S.add.container(0, 249); P.hud.add(P.map); P.map.add(add(P.map, 'kr_map', 6, 0)); P.heat = add(P.map, 'kr_mheat', 8, 2); const word = (x, s) => { const t = P.text(x, 10, s, 11, '#e8e0ff', { ox: 0 }); t.setAlpha(0.85); P.map.add(t); }; word(mapX(900), 'North'); word(mapX(2260), 'South');
    P.dots = Array.from({ length: 12 }, () => { const d = S.add.rectangle(0, 14, 3, 3, 0xffffff).setVisible(false); P.map.add(d); return d; }); P.pens = R.camps.map((c, i) => { const q = add(P.map, 'kr_pen' + i, Math.round(mapX(c.x)), 3), t = P.text(Math.round(mapX(c.x)) + 11, 9, '', 11, '#ffffff', { ox: 0 }); t.setStroke('#120a18', 3); P.map.add(t); return { q, t }; });
    P.mfire = add(P.map, 'kr_mfire', 0, 2, 0.5, 0); P.mtruck = add(P.map, 'kr_mtruck', 0, 6, 0.5, 0);
    P.tip = P.text(0, 0, 'SPACE', 12, '#1a1030'); P.tipBox = S.add.rectangle(0, 0, 44, 15, 0xffd75e).setStrokeStyle(1, 0x120a18); P.fx.add([P.tipBox, P.tip]);
    P.flakes = Array.from({ length: 46 }, (_, i) => { const f = S.add.rectangle(0, 0, i % 6 ? 1 : 2, i % 6 ? 1 : 2, 0xe4ecff).setAlpha(0.45 + (i % 5) * 0.1); f.a = P.rnd() * 480; f.b = P.rnd() * 250; f.v = 16 + (i % 6 ? 0 : 14) + (i % 4) * 5; P.view.addAt(f, P.view.getIndex(P.hud)); return f; });
    Object.assign(P, { news: -1, note: 0, ang: 0, cam: clamp(R.x - 210, 0, K.WORLD - 480), press: false, hop: [], calm: 0, bend: 0 }); P.me.x = R.x; P.me.y = R.y; P.passText.setText(`0/${NEED}`); this.group(P);
    loadSprites(S, () => { if (P.dead || P.phase === 'results') return; P.truck = add(P.actors, 'korea_truck', 0, 0, 0, 0, 0, 't11'); P.over2 = add(P.actors, 'korea_truck', 0, 0, 0, 0, 0, 'o11'); });
  },
  group(P) { for (const g of P.R.groups) if (!P.fam.has(g)) { const lamp = P.add(P.shadows, 'kr_lamp', 0, 0, 0.5, 0.6), ims = g.kind.map((k, i) => { const im = P.add(P.actors, 'kr_p' + k, 0, 0, 0.5, 1); im.k = k; im.i = i; return im; }), b = g.n > 1 || !g.from ? P.add(P.actors, 'kr_bundle', 0, 0, 0.5, 1) : null; P.fam.set(g, { lamp, ims, b, x: g.x }); } },
  say(P, s, col) { P.note = P.t + 2.6; P.noteS = s; P.noteC = col; },
  act(P) { P.press = true; },

  step(P, dt) {
    if (!P.truck) { P.t = Math.min(P.t, 0.01); return; }
    const R = P.R, me = P.me, k = P.keys, left = K.TIME - P.t; P.bar.scaleX = clamp(left / K.TIME, 0, 1); P.bar.setFillStyle(left < 12 ? 0xff6a5a : 0xffd75e);
    const ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0), go = P.press; P.press = false;
    K.step(R, dt, ix, iy, go); P.t = R.t; P.dx = ix; for (const e of R.out) this.happen(P, e); this.group(P);
    const i = K.newsAt(P.t), N = K.NEWS[i]; if (i !== P.news) { P.news = i; P.newsT = P.t; P.note = 0; if (i) { sfx.play(i === 3 ? 'alarm' : 'drum'); P.shout(['', 'The front turns!', 'Near China', 'Run south!', 'The front stops', 'Last families!'][i], i === 3 ? '#ff9a6a' : GOLD, 66); if (i === 3) P.shake(0.4); } }
    // the plank: what the radio says, or what just happened
    const fresh = P.t - P.newsT < 5; if (P.note > P.t && !(fresh && P.t - P.newsT < 2.5)) P.ask(N.say, P.noteS, P.noteC); else P.ask(N.say, N.sub, CREAM);
    const net = K.net(R); if (net !== P.netWas) { P.netWas = net; P.passText.setText(`${net}/${NEED}`).setColor(net >= NEED ? GOOD : GOLD); P.tween({ targets: P.passText, scale: 1.3, duration: 90, yoyo: true }); } me.score = net * 10;
  },
  happen(P, [what, a, b]) {
    const R = P.R, x = clamp(R.x, P.cam + 60, P.cam + 420), y = R.y - 62;
    if (what === 'pick') { sfx.play('pickup'); P.float(x, y, `+${b}  ${R.load.length}/${K.CAP}`, CREAM, 14); const f = P.fam.get(a); for (let i = 0; i < b && f; i++) { const im = f.ims.shift(); if (im) P.hop.push({ im, x: im.x, y: im.y, t: 0, seat: R.load.length - b + i }); } if (f && !f.ims.length && f.b) { f.b.destroy(); f.b = null; } }
    else if (what === 'full') { sfx.play('bad'); P.float(x, y, 'Truck is full! Find a camp', GOLD, 14); }
    else if (what === 'drop') { sfx.play('ok'); P.float(a.x - 46, 112, `${plural(b)} out`, GOOD, 15); this.say(P, `${plural(a.n)} now at the ${a.name}`, FLAG[a.i]); this.folk(P, a); }
    else if (what === 'lost') { this.folk(P, a); if (b) { sfx.play('lose'); P.shake(0.4); P.shout('Camp lost!', '#ff8a6a', 84); this.say(P, `The front took the ${a.name}. ${plural(b)} fled into the hills`, BAD); P.remember(WHY(K.newsAt(P.t))); } }
    else if (what === 'aim') P.marks.set(a, P.add(P.floor, 'kr_aim0', Math.round(a.x), Math.round(a.y), 0.5, 0.5));
    else if (what === 'bang') { const m = P.marks.get(a); if (m) { m.setTexture('kr_hole'); m.end = P.t + 7; P.holes = P.holes || []; P.holes.push(m); P.marks.delete(a); } P.bangs.push({ im: P.add(P.actors, 'kr_bang0', Math.round(a.x), Math.round(a.y) + 6, 0.5, 0.95, a.y + 1), t: 0 }); if (Math.abs(a.x - R.x) < 330) sfx.play('boom'); P.shake(b ? 0.4 : 0.08); if (b) P.float(x, y, 'Hit!', BAD, 16); }
    else if (what === 'spill') { sfx.play('hit'); P.float(x, y - 12, 'Someone fell off!', BAD, 14); }
    else if (what === 'burn') { P.shake(0.3); this.say(P, 'The front caught you! Drive south', BAD); }
    else if (what === 'rock') { sfx.play('hit'); P.shake(0.12); P.puff(a.x, a.y, 0xdce6ff, 10, 70, 'pt_px', 0.5, 120); }
    else if (what === 'open') { const c = P.camps[a.i]; c.im.clearTint(); }
  },
  // the people of a camp stand before their tents
  folk(P, c) { const q = P.camps[c.i], show = Math.min(9, c.n); while (q.folk.length > show) q.folk.pop().destroy(); while (q.folk.length < show) { const i = q.folk.length, im = P.add(P.actors, 'kr_p' + (i * 3 + c.i) % FOLK, c.x - 62 + (i * 5 % 9) * 15.5, 190 + (i % 3) * 1.5, 0.5, 1, 187 + (i % 3)); im.setTint(0xd8d4ec); q.folk.push(im); } },

  move(P, p) { const R = P.R; p.x = R.x; p.y = R.y; p.vx = R.vx; }, mine() {}, bot() {},
  seat(P, bx, by, bz) { const R = P.R, h = P.ang * Math.PI / 180, c = Math.cos(h), s = Math.sin(h); return [Math.round(R.x + PX * (bx * c - by * s)), Math.round(R.y - PX * (bz * Math.cos(TILT) + (bx * s + by * c) * Math.sin(TILT))) - P.jolt]; },

  draw(P, dt) {
    const R = P.R, F = K.front(Math.max(0, P.t)), me = P.me, T = P.t + 9, moving = Math.hypot(R.vx, R.vy);
    if (me.chip.x !== 420) { me.chip.x = 420; me.chip.y = 259; me.sh.setVisible(false); } me.sh.setAlpha(0); me.tag.setAlpha(0); if (me.mark) me.mark.setAlpha(0);
    P.cam += (clamp(R.x - 240 + clamp(R.vx * 0.42, -80, 80), 0, K.WORLD - 480) - P.cam) * (1 - Math.exp(-4.5 * dt)); P.camX = P.cam; const cam = Math.round(P.cam);
    // the light: it slides along the horizon with the front, and is never quite gone
    P.calm = clamp((P.t - 75) / 9, 0, 1); const near = clamp(1 - (R.x - F - 200) / 1500, 0.35, 1) * (1 - P.calm * 0.75), gx = clamp(240 + (F - cam - 240) * 0.36, -110, 250);
    P.glow.setPosition(Math.round(gx), 0).setAlpha(clamp(near * 1.25 + 0.1, 0, 1)); P.dawn.setAlpha(P.calm); P.town.setPosition(P.glow.x, 0).setAlpha(clamp(1 - P.calm * 1.7, 0, 1));
    for (const L of P.lay) { const off = ((Math.round(cam * L.pace) % TILE) + TILE) % TILE; L.cold[0].x = -off; L.cold[1].x = TILE - off; const i0 = Math.floor(off / STRIP), fx = L.pace === 1 ? F - cam : gx; L.warm.forEach((w, i) => { const x = (i0 + i) * STRIP - off, at = q => clamp(1 - Math.abs(q - fx) / L.reach, 0, 1) * near, a = at(x), b = at(x + STRIP), on = a + b > 0.02; w.setVisible(on); if (on) w.setFrame('s' + (i0 + i) % (TILE / STRIP)).setX(x).setAlpha(a, b, a, b); }); }
    const seen = x => x > cam - 110 && x < cam + 590; P.stand.forEach(q => q.setVisible(seen(q.x)));
    // the truck turns through every angle on its way round
    if (P.truck) {
      const want = moving > 14 ? Math.atan2(-R.vy * 0.75, R.vx) * 57.3 : Math.abs(P.ang) > 90 ? 180 : 0; let d = ((want - P.ang + 540) % 360) - 180; if (Math.abs(Math.abs(d) - 180) < 12) d = P.ang > -90 && P.ang < 90 ? -170 : 170; P.ang += clamp(d, -430 * dt, 430 * dt); if (R.stun > 0) P.ang += 500 * dt; P.ang = ((P.ang + 540) % 360) - 180;
      const f = (Math.round((P.ang + 165) / 15) + 24) % 24, x = Math.round(R.x) - 61, jolt = P.jolt = moving > 40 && Math.floor(T * 11) % 3 === 0 ? 1 : 0, y = Math.round(R.y) - 75 - jolt, s = R.y;
      P.truck.setFrame('t' + f).setPosition(x, y); P.truck.sy = s; P.over2.setFrame('o' + f).setPosition(x, y); P.over2.sy = s + 0.5; P.shade.setPosition(Math.round(R.x), Math.round(R.y) + 1).setScale(1, 1);
      const c = Math.cos(P.ang / 57.3); P.beam.setFlipX(c < 0).setOrigin(c < 0 ? 1 : 0, 0.5).setPosition(Math.round(R.x + c * 42), Math.round(R.y + 1)).setAlpha(clamp((Math.abs(c) - 0.6) * 2.6, 0, 1) * (1 - P.calm * 0.8));
      SEATS.forEach(([a, b], i) => { const im = P.seats[i], k = R.load[i]; im.setVisible(k !== undefined && !P.hop.some(h => h.seat === i)); if (k === undefined) return; const [X, Y] = this.seat(P, a, b, 0.5), dep = a * Math.sin(P.ang / 57.3) + b * Math.cos(P.ang / 57.3); im.setTexture('kr_p' + k).setPosition(X, Y).setTint(0xd0ccec); im.sy = s + 0.25 - dep * 0.05; });
      const [hx, hy] = this.seat(P, -2.8, 0, 0.45); me.img.setPosition(hx, hy).setVisible(true).setTint(0xdcdcf4); me.dir = c > 0.3 ? 0 : c < -0.3 ? 4 : P.ang > 0 ? 6 : 2; me.walkT = 0; me.img.sy = s + 0.25 + 2.95 * Math.sin(P.ang / 57.3) * 0.05;
      if (moving > 60 && Math.random() < dt * 26) { const n = K.front(P.t) > R.x - 260; P.puff(R.x - c * 34 + (Math.random() - 0.5) * 12, R.y + 2 + Math.random() * 7, n ? 0xf0c0b0 : 0xc4d0f8, 1, 22, 'pt_puff', 0.6, -8); }
    }
    // families: they wave when the truck is close, and hurry when the front is
    for (const [g, f] of P.fam) {
      if (!R.groups.includes(g) && !f.gone) { f.gone = f.ims.length ? P.t : 1; f.t = 0; } if (f.gone) { f.t += dt; f.lamp.setVisible(false); f.ims.forEach(im => { im.x += 74 * dt; im.y -= 30 * dt; im.setAlpha(1 - f.t); }); if (f.b) f.b.setAlpha(0); if (f.t > 1 || !f.ims.length) { f.ims.forEach(im => im.destroy()); if (f.b) f.b.destroy(); f.lamp.destroy(); P.fam.delete(g); } continue; }
      const on = seen(g.x); f.lamp.setVisible(on).setPosition(Math.round(g.x), Math.round(g.y)).setAlpha(0.9 + Math.sin(T * 7 + g.id) * 0.1); f.ims.forEach((im, i) => { const wave = Math.abs(R.x - g.x) < 150 ? Math.round(Math.abs(Math.sin(T * 7 + i)) * 3) : 0, w = Math.floor(T * (g.near ? 9 : 4) + i) % 2; im.setVisible(on).setTexture('kr_p' + im.k + (w ? '_w' : '')).setPosition(Math.round(g.x + (i - (f.ims.length - 1) / 2) * 19), Math.round(g.y - wave + (i % 2) * 2)).setTint(0xe0d8ec); im.sy = g.y + (i % 2) * 2; });
      if (f.b) { const im = f.ims[f.ims.length - 1]; if (im) f.b.setVisible(on).setPosition(im.x - 11, im.y - 6), f.b.sy = im.sy - 0.1; }
    }
    P.hop = P.hop.filter(h => { h.t += dt / 0.32; const [a, b] = SEATS[h.seat] || SEATS[0], [X, Y] = this.seat(P, a, b, 0.5); if (h.t >= 1) { h.im.destroy(); return false; } h.im.setPosition(Math.round(lerp(h.x, X, h.t)), Math.round(lerp(h.y, Y, h.t) - Math.sin(h.t * Math.PI) * 26)).setVisible(true); h.im.sy = R.y + 0.4; return true; });
    // camps, dark once the front has them
    for (const q of P.camps) { const on = seen(q.c.x); q.im.setVisible(on); q.n.setVisible(on && q.c.n > 0).setText(q.c.n + ' safe').setX(q.c.x + 34); q.folk.forEach((f, i) => { f.setVisible(on); f.y = 190 + (i % 3) * 1.5 - (Math.sin(T * 3 + i * 2) > 0.8 ? 1 : 0); }); if (q.c.lost) q.im.setTint(0x584868); else q.im.clearTint(); }
    P.rocks.forEach((q, i) => { const h = P.t - R.rocks[i].hit; q.setVisible(seen(q.x) && !(h < 1.5 && R.rocks[i].k !== 1)); });
    for (const [s, m] of P.marks) m.setTexture('kr_aim' + clamp(Math.floor((1.05 - s.t) / 1.05 * 4), 0, 3)); P.holes = (P.holes || []).filter(m => { if (m.end < P.t) { m.destroy(); return false; } m.setAlpha(clamp(m.end - P.t, 0, 1)); return true; });
    P.bangs = P.bangs.filter(q => { q.t += dt; const f = Math.floor(q.t / 0.075); if (f > 6) { q.im.destroy(); return false; } q.im.setTexture('kr_bang' + f); return true; });
    // the front on the road: fire across all of it, smoke behind
    const dead = P.calm, fon = F > cam - 60 && F < cam + 560, breathe = Math.sin(T * 1.3) * 5; P.wall.setVisible(fon).setPosition(Math.round(F + 8 + breathe), 92).setAlpha(0.94 - dead * 0.6); P.wall2.setVisible(fon).setX(Math.round(F + 8 + breathe) - 260).setAlpha(0.94 - dead * 0.6);
    P.fires.forEach((f, i) => { const y = 182 + i * 11; f.setVisible(fon && dead < 0.5).setTexture('kr_fire' + Math.floor(T * 9 + i * 1.7) % 4).setPosition(Math.round(F + 4 + Math.sin(i * 2.4) * 15 + breathe * 0.6), y); f.sy = y; }); if (fon && dead < 0.4 && Math.random() < dt * 14) P.puff(F + Math.random() * 14, 190 + Math.random() * 50, Math.random() < 0.5 ? 0xffb04c : 0xff7038, 1, 40, 'pt_px', 1, -50);
    // what SPACE would do right now
    const c = R.camps.find(q => Math.abs(q.x - R.x) < 62 && q.x > F + 30), g = !(c && R.load.length) && R.load.length < K.CAP ? R.groups.find(q => Math.abs(q.x - R.x) < 58) : null, tx = c && R.load.length ? c.x : g ? g.x : null, ty = c && R.load.length ? 128 : g ? g.y - 46 : 0; P.tip.setVisible(tx !== null && P.phase === 'play'); P.tipBox.setVisible(P.tip.visible); if (tx !== null) { P.tip.setPosition(Math.round(tx), Math.round(ty)); P.tipBox.setPosition(Math.round(tx), Math.round(ty) + 1); }
    // the map
    P.heat.setCrop(0, 0, clamp(F / K.WORLD * 352, 0, 352), 16).setAlpha(1 - dead); P.mfire.setX(Math.round(mapX(F))).setAlpha(1 - dead * 0.7).setY(2 + Math.floor(T * 5) % 2); P.mtruck.setX(Math.round(mapX(R.x))).setFlipX(Math.abs(P.ang) > 90); P.pens.forEach(({ q, t }, i) => { const m = R.camps[i]; q.setAlpha(m.lost ? 0.35 : 1); t.setText(m.n ? String(m.n) : ''); }); P.dots.forEach((d, i) => { const m = R.groups[i]; d.setVisible(!!m && Math.floor(T * 2.5) % 4 !== 0); if (m) d.setPosition(Math.round(mapX(m.x)), 15); });
    for (const f of P.flakes) { f.b += f.v * dt; f.a -= (12 + f.v * 0.4) * dt; if (f.b > 268) { f.b = -4; f.a = Math.random() * 480; } const x = (((f.a - cam * 0.8) % 480) + 480) % 480; f.setPosition(Math.round(x), Math.round(f.b)); }
  },
  over(P) { return K.over(P.R); }, passed(P) { return K.net(P.R) >= NEED; }, stars(P) { const n = K.net(P.R); return n >= NEED + 12 ? 3 : n >= NEED + 5 ? 2 : 1; },
};
