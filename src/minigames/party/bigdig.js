// The Big Dig (chapter 19). The hill in Panama, about 1910, cut open like a cake. Everybody drives
// a steam shovel through the earth. The name on the plank belongs to one of four buried crates:
// dig there and push against it.
//
// Three shifts (morning, noon, evening), each with four crates. Everybody is asked only names whose
// crate stands there now. Every right crate of any player takes a bit off the hill; at the end the
// last of it is blown away, the water comes in, also into the tunnels, and a ship sails through.
//
// The soil is a grid that only ever loses cells within one shift. Each browser digs wherever it
// sees a digger, and also sends its grid around, three rows at a time, over and over; the others add
// what they miss. So a lost or late message heals within about a second. Between shifts the earth
// changes by the shared clock: a landslide fills everything, and fresh earth covers the last crates.
import { GOLD, GOOD, BAD, CREAM, INK, vec } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { CLASS_ORDER } from '../../config.js';
import { skyTex, earthTex, propTex, digTex, iconTex, pageTex, dirtCol, surf0, CELL, GW, GH, Y0, EY, EHI, BED, WATER, HALFCUT, CUTROWS, CW, CH, CX, FEET, FW, FH } from './bigdig-art.js';

const START = [0, 30, 60], STOP = [27, 57, 86], FIN = 86, TIME = 95, NEED = 4;
const SLIDE = 28.8, FRESH = 58.4, RAIN = 21.5;                            // when the landslide has filled the tunnels, when the third crates get fresh earth, when it begins to rain
const RUN = 112, DIG = 70, BURST = 205, R = 14.2, MID = 13;              // speeds, how wide a shovel digs, how high its middle sits
const PER = 3;                                                          // right crates for one step of the cut
const SPOTS = [[[64, 180], [416, 180], [172, 226], [308, 226]], [[60, 226], [176, 178], [312, 188], [420, 226]], [[62, 196], [240, 164], [240, 228], [418, 196]]];
// (a shovel is 26 wide: every place that can be reached must keep a way out that wide, see bigdiglook.mjs)
const LAMPS = [[40, 158], [100, 212], [130, 166], [150, 200], [186, 158], [206, 206], [240, 150], [258, 206], [292, 158], [318, 210], [352, 164], [384, 210], [440, 158], [456, 206], [126, 236], [356, 236], [26, 212], [166, 122], [316, 122], [240, 122]];
const THINGS = ['Gold frog!', 'Old pot!', 'Shark tooth!', 'Silver coin!', 'Rusty gear!'];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cellAt = (x, y) => { const c = Math.floor(x / CELL), r = Math.floor((y - Y0) / CELL); return c < 0 || c >= GW || r < 0 || r >= GH ? -1 : r * GW + c; };
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const shiftAt = t => (t < STOP[0] ? 0 : t < START[1] ? -1 : t < STOP[1] ? 1 : t < START[2] ? -1 : t < STOP[2] ? 2 : -2);     // which crates are open; -1 between, -2 the finish
const epochAt = t => (t < SLIDE ? 0 : t < FRESH ? 1 : t < FIN ? 2 : 3);

export const bigdig = {
  id: 'bigdig', name: 'The Big Dig', line: 'Dig to the crate that fits the name',
  how: [['Arrows', 'Drive and dig, any way you like'], ['SPACE', 'Full steam! Digs fast and bumps rivals away']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'Canal open!',
  sky: S => { propTex(S); return skyTex(S, 0); },
  picture(S, i) { if (i === 1) skyTex(S, 1); if (i === 2) skyTex(S, 2); if (i === 3) earthTex(S); return pageTex(S, i); },      // the art is painted in small helpings, one with each page

  build(P) {
    const S = P.S, img = (k, x, y, ox = 0.5, oy = 1) => S.add.image(x, y, k).setOrigin(ox, oy), F = o => { P.floor.add(o); return o; };
    earthTex(S);
    P.skies = [0, 1, 2].map(i => F(S.add.image(0, 0, skyTex(S, i)).setOrigin(0).setAlpha(i ? 0 : 1)));
    P.birds = [0, 1].map(() => F(img('bd_toucan0', -40, 70, 0.5, 0.5)));
    F(S.add.rectangle(0, 131, 480, 2, 0x4a2c54).setOrigin(0)); for (let x = 6; x < 480; x += 26) F(S.add.rectangle(x, 133, 2, 10, 0x4a2c54).setOrigin(0));      // the far railway on its stilts
    P.train = F(img('bd_train', -200, 132));
    P.back = F(S.add.renderTexture(0, EY, 480, EHI).setOrigin(0)); P.back.draw('bd_back', 0, 0);
    P.sea = F(S.add.image(0, 250, 'bd_water').setOrigin(0).setVisible(false)); P.ship = F(img('bd_ship', -100, 142).setVisible(false)); P.sea2 = F(S.add.image(0, 250, 'bd_water').setOrigin(0).setAlpha(0.55).setCrop(0, 0, 480, 14).setVisible(false));
    P.soil = { ep: 0, g: new Uint8Array(GW * GH), cut: new Uint8Array(GW * GH), row: 0, fresh: [], stage: 0 };
    P.lay = [['bd_shade', 3, 4], ['bd_rim', 1, -2, 'bd_block'], ['bd_front', 0, 0]].map(([k, dx, dy, tex]) => { const rt = F(S.add.renderTexture(0, EY, 480, EHI).setOrigin(0)); rt.draw(k, 0, 0); return { rt, k, dx, dy, tex }; });
    P.holes = Array.from({ length: 80 }, (_, i) => S.make.image({ key: 'bd_hole' + i % 3, add: false }).setOrigin(0));
    P.surf = Array.from({ length: 480 }, (_, x) => surf0(x));
    this.open(P);
    // on the rim: palms, bushes, cranes, workers; the ones on the hilltop go when the hill goes
    P.green = [['bd_palm0', 146, 107, 9], ['bd_palm1', 336, 107, 9], ['bd_palm1', 186, 106, 1], ['bd_palm0', 296, 105, 1], ['bd_palm0', 222, 107, 1], ['bd_bush', 256, 107, 1], ['bd_bush', 206, 106, 1], ['bd_bush', 316, 106, 1], ['bd_bush', 166, 107, 1], ['bd_bush', 122, 120, 9], ['bd_bush', 360, 120, 9], ['bd_palm1', 98, 132, 9], ['bd_palm0', 386, 132, 9]].map(([k, x, y, at], i) => { const im = F(img(k, x, y)); return { im, at, i, y }; });
    P.cranes = [[58, 144, 0], [422, 144, 1]].map(([x, y, f]) => ({ im: F(img('bd_crane', x, y).setFlipX(!!f)), hook: F(img('bd_hook', x + (f ? -24 : 24), y - 54, 0.5, 0)), f }));
    P.folk = [[16, 143, 0], [32, 143, 1], [90, 143, 2], [110, 131, 3], [370, 131, 1], [394, 143, 0], [448, 143, 3], [464, 143, 2]].map(([x, y, k], i) => ({ im: F(img(`bd_man${k}_0`, x, y).setFlipX(x > 240)), k, i, y, wave: 0 }));
    P.monkey = F(img('bd_monkey', 330, 70, 0.5, 0)); P.perch = F(img('bd_toucan0', 150, 74, 0.5, 1));
    P.gates2 = [[8, 0], [472, 1]].map(([x, f]) => F(img('bd_gate', x, 144).setFlipX(!!f)));
    P.mud = F(S.add.image(0, EY, 'bd_front').setOrigin(0).setVisible(false)); P.lumps = Array.from({ length: 24 }, (_, i) => F(S.add.image(i * 21, 0, 'pt_puff').setScale(3, 2.4).setVisible(false)));
    P.dusk = F(S.add.rectangle(0, 44, 480, 226, 0x2a1460, 0).setOrigin(0));
    // small treasures sleep where no crate will ever be
    const free = (x, y) => !SPOTS.some(q => q.some(([a, b]) => Math.abs(x - a) < CW / 2 + 9 && Math.abs(y - b) < CH / 2 + 9)) && y > surf0(x) + 16; P.things = [];
    for (let n = 0; n < 200 && P.things.length < 9; n++) { const x = Math.round(20 + P.rnd() * 440), y = Math.round(156 + P.rnd() * 80); if (free(x, y) && !P.things.some(q => Math.hypot(q.x - x, q.y - y) < 44)) { const k = P.things.length % 5; P.things.push({ x, y, k, id: P.things.length, im: F(img('bd_t' + k, x, y, 0.5, 0.5)) }); } }
    P.lamps = LAMPS.map(([x, y]) => ({ x, y, glow: F(S.add.image(x, y, 'bd_glow').setBlendMode('ADD').setVisible(false)), im: F(img('bd_lamp', x, y, 0.5, 0).setVisible(false)) }));
    // Six names a round, and each shift brings some of them back. The fourth crate of a shift is nobody's question.
    const a = mix(P.facts.pairs, P.rnd); P.asked = [[a[0], a[1], a[2]], [a[0], a[3], a[4]], [a[3], a[1], a[5]]]; P.sets = [[...P.asked[0], a[6]], [...P.asked[1], a[7]], [...P.asked[2], a[2]]].map(s => mix(s, P.rnd));
    a.slice(0, 8).forEach(q => iconTex(S, q.a));
    P.crates = [0, 1, 2, 3].map(i => {
      const o = { i, x: 0, y: 0, up: 0, shake: 0 }; o.hot = S.add.image(0, 0, 'bd_hot').setVisible(false); o.pic = S.add.image(-35, 0, iconTex(S, a[0].a)); o.t = P.text(15, 0, '', 14, INK); o.lid = S.add.image(0, -CH / 2 + 1, 'bd_lid');
      o.box = F(S.add.container(0, 0, [o.hot, S.add.image(1, 1, 'bd_crate'), o.pic, o.t, o.lid])); o.mark = S.add.image(0, 0, 'pt_arrow').setScale(1.4).setVisible(false); P.signs.add(o.mark); return o;
    });
    P.set = -1; this.place(P, 0);
    P.note = S.add.container(240, 55, [S.add.image(0, 0, 'bd_note'), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    P.rainy = Array.from({ length: 34 }, () => { const d = S.add.rectangle(0, 0, 1, 9, 0xc8e4ff, 0.7).setVisible(false); P.fx.add(d); return d; });
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (!used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      Object.assign(p, { x: [118, 362, 74, 406][i], y: [118, 118, 142, 142][i], dir: i % 2 ? 4 : 0, face: i % 2 ? -1 : 1, pace: 0.85 + P.rnd() * 0.04, skill: 0.74, right: 0, wrong: 0, ok: 0, miss: 0, lock: 0, push: 0, shut: -1, sp: 0, steps: 0, atk: 16 + i * 6 + P.rnd() * 6, read: 0, soil: P.soil });
      p.decks = P.asked.map(s => new Deck(s, P.rnd, 3)); p.team = used[i]; p.sheet2 = digTex(S, p.team);
      p.lamp = S.add.image(0, 0, 'bd_glow').setBlendMode('ADD').setAlpha(p.me ? 0.75 : 0.4).setScale(p.me ? 1.1 : 0.8); P.floor.add(p.lamp);
      p.rig = S.add.image(0, 0, p.sheet2, 4).setOrigin(CX / FW, FEET / FH); P.actors.add(p.rig);
    });
    P.calm = 0; P.dawn = 0; P.passText.setText(`0/${NEED}`);
  },

  // ---------- the soil ----------
  // Marks what is open air: above the ground, and the part of the cut that is already gone.
  open(P) {
    const s = P.soil; P.surf = P.surf.map((_, x) => { const d = Math.abs(x + 0.5 - 240); let y = surf0(x); for (let r = 0; r < s.stage; r++) if (d < HALFCUT(r)) y = Math.max(y, Y0 + (r + 1) * CELL); return y; });
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) { const i = r * GW + c, x = c * CELL + 3, y = Y0 + r * CELL + 3; if (r < s.stage && Math.abs(x - 240) < HALFCUT(r)) { if (!s.cut[i]) { s.cut[i] = 1; s.fresh.push(i); } s.g[i] = 1; } else if (y <= surf0(x)) s.g[i] = 1; }
  },
  take(P, i) { const s = P.soil; if (i < 0 || s.g[i]) return false; s.g[i] = 1; s.fresh.push(i); return true; },
  // How many cells of earth lie in the way at this place.
  count(P, x, y, r = R) { let n = 0; const s = P.soil.g; for (let a = -r; a <= r; a += CELL) for (let b = -r; b <= r; b += CELL) if (a * a + b * b < r * r) { const i = cellAt(x + a, y + b); if (i >= 0 && !s[i]) n++; } return n; },
  dig(P, p) {
    const x = p.x, y = p.y - MID, c0 = Math.floor((x - R) / CELL), c1 = Math.floor((x + R) / CELL), r0 = Math.floor((y - R - Y0) / CELL), r1 = Math.floor((y + R - Y0) / CELL); let n = 0, lx = 0, ly = 0;
    for (let r = Math.max(0, r0); r <= Math.min(GH - 1, r1); r++) for (let c = Math.max(0, c0); c <= Math.min(GW - 1, c1); c++) { const u = c * CELL + 3, v = Y0 + r * CELL + 3; if (Math.hypot(u - x, v - y) < R - 0.6 && this.take(P, r * GW + c)) { n++; lx = u; ly = v; } }
    if (!n) return;
    p.dug = P.t; const col = dirtCol(lx, ly); for (let k = 0; k < (p.me ? 3 : 1); k++) if (Math.random() < 0.7) P.puff(lx, ly, col, 1, 58, 'bd_chunk', 0.55, 170);
    if (p.me && P.t > (p.clink || 0)) { p.clink = P.t + 0.3; sfx.play('tick'); }
  },
  // Rubs the new holes out of the pictures: only the cells that went, all in one go.
  flush(P) {
    const s = P.soil; if (!s.fresh.length) return;
    const all = s.fresh.splice(0), rub = (rt, list, dx, dy, tex) => { for (let a = 0; a < list.length; a += P.holes.length) { const some = list.slice(a, a + P.holes.length).map((i, k) => P.holes[k].setTexture(tex || 'bd_hole' + i % 3).setPosition(i % GW * CELL - 2 + dx, Math.floor(i / GW) * CELL + Y0 - EY - 2 + dy)); rt.erase(some); } };
    for (const l of P.lay) rub(l.rt, all, l.dx, l.dy, l.tex);
    const cut = all.filter(i => s.cut[i]); if (cut.length) rub(P.back, cut, 0, 0); P.lampT = 0;
  },
  // Fresh earth: 1 everywhere (the landslide), 2 only around the four new crates, 3 only on the banks, so that everybody stands on firm ground at the finish.
  fill(P, kind) {
    const s = P.soil, near = i => { if (kind === 1) return true; if (kind === 3) return i < 8 * GW; const x = i % GW * CELL + 3, y = Math.floor(i / GW) * CELL + Y0 + 3; return SPOTS[2].some(([a, b]) => Math.abs(x - a) < CW / 2 + 16 && Math.abs(y - b) < CH / 2 + 14); };
    for (let i = 0; i < s.g.length; i++) if (!s.cut[i] && Math.floor(i / GW) * CELL + Y0 + 3 > surf0(i % GW * CELL + 3) && near(i)) s.g[i] = 0;
    s.fresh = []; for (const l of P.lay) { l.rt.clear(); l.rt.draw(l.k, 0, 0); }
    for (let i = 0; i < s.g.length; i++) if (s.g[i] && (s.cut[i] || Math.floor(i / GW) * CELL + Y0 + 3 > surf0(i % GW * CELL + 3))) s.fresh.push(i);
    this.flush(P);
  },
  row(P, r) { let t = ''; for (let c = 0; c < GW; c += 6) { let v = 0; for (let k = 0; k < 6; k++) if (c + k < GW && P.soil.g[r * GW + c + k]) v |= 1 << k; t += B64[v]; } return t; },
  pack(p) { const a = [p.ok, p.dash > 0 ? 1 : 0, p.right, p.wrong]; if (p.me) { const s = p.soil; a.push(s.ep, s.row); for (let k = 0; k < 3; k++) a.push(bigdig.row({ soil: s }, (s.row + k) % GH)); s.row = (s.row + 3) % GH; } return a; },
  unpack(P, p, [ok, dash, right, wrong, ep, r0, ...rows]) {
    p.ok = Math.max(p.ok, ok || 0); p.right = right; p.wrong = wrong; p.puffing = !!dash;
    if (ep !== P.soil.ep || epochAt(P.t) !== ep) return;                   // from before or after a landslide: it will come again
    rows.forEach((t, k) => { const r = (r0 + k) % GH; for (let c = 0; c < GW; c++) if (B64.indexOf(t[Math.floor(c / 6)]) >> c % 6 & 1) this.take(P, r * GW + c); });
  },

  // ---------- the crates ----------
  place(P, set) {
    P.set = set; P.crates.forEach((c, i) => { c.item = P.sets[set][i]; [c.x, c.y] = SPOTS[set][i]; c.pic.setTexture(iconTex(P.S, c.item.a)); c.t.setText(c.item.b).setScale(1); P.fit(c.t, 64, 28, 15); c.lid.setPosition(0, -CH / 2 + 1).setAngle(0).setAlpha(1); c.box.setPosition(c.x, c.y).setVisible(true).setAlpha(1).setScale(1); });
    P.players.forEach(p => { p.shut = -1; p.push = 0; });
  },

  step(P, dt) {
    const t = P.t, left = TIME - t, me = P.me; P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e);
    // the earth changes by the shared clock, in order, even after a long pause
    if (P.soil.ep < 1 && t >= SLIDE) { P.soil.ep = 1; this.fill(P, 1); }
    if (P.soil.ep < 2 && t >= FRESH) { P.soil.ep = 2; this.fill(P, 2); }
    if (P.soil.ep < 3 && t >= FIN) { P.soil.ep = 3; this.fill(P, 3); }
    for (const [k, at] of [[0, STOP[0]], [1, STOP[1]], [2, STOP[2]]]) if (P.set === k && t >= at + 0.3) { P.set = -1; P.players.forEach(p => { p.q = null; }); P.crates.forEach(c => P.tween({ targets: c.box, scaleY: 0.1, alpha: 0, duration: 260, onComplete: () => c.box.setVisible(false) })); }
    for (const k of [1, 2]) if (P.set === -1 && P.had !== k && t >= START[k] - 0.6 && t < STOP[k]) { P.had = k; P.crates.forEach(c => P.S.tweens.killTweensOf(c.box)); this.place(P, k); P.crates.forEach((c, i) => { c.box.setScale(0.8, 0.1); P.tween({ targets: c.box, scaleX: 1, scaleY: 1, delay: i * 90, duration: 280, ease: 'Back.easeOut' }); }); sfx.play('find'); }
    // every few right crates, by anybody, the hill loses a step
    const want = t >= FIN ? Math.floor((t - FIN - 0.2) / 0.16) : Math.floor(P.players.reduce((n, p) => n + p.ok, 0) / PER);
    if (want > P.soil.stage && P.soil.stage < CUTROWS && t > (P.boomT || 0)) this.blast(P);
    this.flush(P); this.words(P); if (t >= FIN) this.finish(P, dt);
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },
  blast(P) {
    const s = P.soil, r = s.stage++; P.boomT = P.t + (P.t >= FIN ? 0.1 : 1.2); this.open(P); sfx.play(P.t >= FIN ? 'boom' : 'rumble'); if (P.t >= FIN) P.shake(0.12);
    for (let k = 0; k < 8; k++) { const x = 240 + (Math.random() * 2 - 1) * HALFCUT(r), y = Y0 + r * CELL + 3; P.puff(x, y, k % 2 ? 0xf0d0b0 : dirtCol(x, y), 1, 70, k % 2 ? 'pt_puff' : 'bd_chunk', 0.9, k % 2 ? -12 : 150); }
    for (const g of P.green) if (s.stage >= g.at && !g.gone) { g.gone = true; P.tween({ targets: g.im, angle: g.i % 2 ? 80 : -80, alpha: 0, duration: 600, ease: 'Quad.easeIn' }); }
    P.haul = true; for (const f of P.folk) f.wave = P.t + 1.4;
    if (r === 1 && P.t < FIN && !P.note.visible) this.say(P, 'Every right crate cuts the hill lower. The canal needs it gone!', '#5a3a7a', 3.2);
  },

  // ---------- the words ----------
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 454, 17, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  words(P) {
    const me = P.me, sh = shiftAt(P.t), t = P.t, once = (k, at, f) => { if (t >= at && t < at + 3 && !(P.once || (P.once = {}))[k]) { P.once[k] = true; f(); } };
    if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    once('rain', RAIN, () => { P.shout('Rain!', '#a8dcff', 84); sfx.play('alert'); }); once('mud', STOP[0], () => { P.shout('Landslide!', '#ffb070', 84); sfx.play('rumble'); P.shake(0.15); this.say(P, 'Wet earth slid down here again and again. It fills the tunnels. Dig new ones!', '#5a3a7a', 3.6); });
    once('eve', STOP[1], () => { P.shout('Evening shift!', '#ffb0d0', 84); sfx.play('drum'); this.say(P, 'Four new crates are coming, deep in fresh earth.', '#5a3a7a', 3); });
    if (sh === -2) P.ask('', t < FIN + 1.6 ? 'The last of the hill goes!' : t < FIN + 4 ? 'Here comes the water!' : 'The canal is open!', GOLD);
    else if (sh < 0) P.ask(t < 40 ? 'Landslide!' : 'Evening shift', 'New crates, new answers', GOLD);
    else if (me.q) P.ask(me.hint ? 'New name, just for practice: dig to the glowing crate' : 'Which crate fits this name?', me.q.a, me.hint ? GOLD : CREAM);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    for (const c of P.crates) {
      const tip = !!(me.q && me.hint && c.item === me.q && P.set >= 0); c.hot.setVisible(tip || me.at === c.i).setAlpha(tip ? 0.55 + 0.45 * pulse : 0.6);
      c.mark.setVisible(tip).setPosition(c.x, c.y - CH / 2 - 11 - pulse * 4); c.box.x = c.x + (c.shake > t ? Math.round(Math.sin(t * 60) * 1.6) : 0);
    }
  },

  // ---------- driving ----------
  move(P, p, dt) {
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    if (P.t >= FIN) return this.bank(P, p, dt);
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    if (m > 0.1 && p.dash <= 0) p.dir = (Math.round(Math.atan2(iy, ix) / (Math.PI / 4)) + 8) % 8;
    const v = vec(p.dir), y0 = p.y - MID, hard = this.count(P, p.x + v[0] * 7, y0 + v[1] * 7) > 2;
    let sp = (hard ? DIG : RUN) * (p.bot ? p.pace : 1); p.sp += (sp - p.sp) * (1 - Math.exp(-10 * dt)); sp = p.sp;
    if (p.dash > 0) { p.dash -= dt; p.vx = v[0] * BURST; p.vy = v[1] * BURST; if (Math.random() < dt * 40) P.puff(p.x - v[0] * 14, p.y - 14 - v[1] * 14, 0xffffff, 1, 24, 'pt_puff', 0.45, -20); }
    else { const k = 1 - Math.exp(-16 * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k; }
    const kb = Math.exp(-5.5 * dt); p.kx *= kb; p.ky *= kb; p.x += (p.vx + p.kx) * dt; p.y += (p.vy + p.ky) * dt; p.mv = m > 0.1 || p.dash > 0;
    // the edges of the hill, and the air above it, which no shovel can climb
    p.x = clamp(p.x, 18, 462); p.y = clamp(p.y, P.surf[Math.round(p.x)], 245);
    this.bump(P, p, dt); this.dig(P, p);
  },
  // The crates are solid. Pushing against one opens it.
  bump(P, p, dt) {
    let at = -1, straight = false;
    if (P.set >= 0) for (const c of P.crates) {
      const w = CW / 2 + 13, h = CH / 2 + 13, dx = p.x - c.x, dy = p.y - MID - c.y; if (Math.abs(dx) >= w + 1 || Math.abs(dy) >= h + 1) continue;
      if (Math.abs(dx) < w && Math.abs(dy) < h) {
        // out by the nearest side that leads somewhere
        const ways = [[c.x - w, p.y, dx + w], [c.x + w, p.y, w - dx], [p.x, c.y - h + MID, dy + h], [p.x, c.y + h + MID, h - dy]].filter(([x, y]) => x >= 18 && x <= 462 && y <= 245.5 && y >= P.surf[Math.round(x)]).sort((a, b) => a[2] - b[2]);
        if (ways[0]) { const far = ways[0][2] > 9, k = far ? Math.min(1, dt * 12) : 1; p.x += (ways[0][0] - p.x) * k; p.y += (ways[0][1] - p.y) * k; }
      }
      const side = Math.abs(p.y - MID - c.y) < h - 1, into = side ? -Math.sign(dx) * p.ix : -Math.sign(dy) * p.iy; if (into > 0.35) { at = c.i; straight = into > 0.9; }
    }
    if (at !== p.at) p.push = 0; p.at = at; if (at !== p.shut) p.shut = -1;
    if (at < 0 || at === p.shut || p.dash > 0 || !p.q || P.t < p.lock || P.t < 0) return;
    p.push += dt; P.crates[at].shake = P.t + 0.08; if (p.push > (straight ? 0.28 : 0.6)) this.touch(P, p, at);      // sliding past a crate at a slant is not an answer
  },
  // SPACE: full steam ahead.
  act(P, p) {
    if (p.cool > 0 || p.stun > 0 || P.t >= FIN) return;
    p.dash = 0.42; p.cool = 1.5; p.hitOne = null; if (p.me) sfx.play('whoosh'); P.puff(p.x - p.face * 10, p.y - 28, 0xffffff, 6, 40, 'pt_puff', 0.6, -30);
  },

  // ---------- one crate ----------
  touch(P, p, i) {
    const c = P.crates[i], q = p.q, ok = c.item === q, hint = p.hint; p.decks[P.set].answer(ok); p.q = null; p.shut = i; p.push = 0; p.route = null;
    if (ok) { p.score += hint ? 5 : 10; p.ok++; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? 1.7 : Math.min(4.4, 2 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask('', (ok ? 'Yes! ' : 'No. It was: ') + q.b, ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 5); sfx.play(ok ? 'treasure' : 'bad'); if (!ok) P.remember(q.why); }
    P.tell(p, 'a', P.set, i, ok ? 1 : 0, hint ? 1 : 0); this.show(P, p, P.set, i, ok, hint);
  },
  show(P, p, set, i, ok, hint) {
    if (set !== P.set) return; const c = P.crates[i];
    if (!ok) { c.shake = P.t + 0.35; P.puff(c.x, c.y - CH / 2, 0xd8c8e4, p.me ? 7 : 3, 46, 'pt_puff', 0.5, 0); return; }
    P.float(c.x, c.y - CH / 2 - 8, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12);
    P.S.tweens.killTweensOf(c.lid); c.lid.setPosition(0, -CH / 2 + 1).setAngle(0); P.tween({ targets: c.lid, y: -CH / 2 - 20, angle: i % 2 ? 24 : -24, duration: 260, yoyo: true, hold: 160, ease: 'Quad.easeOut', onComplete: () => c.lid.setPosition(0, -CH / 2 + 1).setAngle(0) });
    for (const [col, n] of [[0xffd75e, 7], [dirtCol(c.x, c.y), 4]]) P.puff(c.x, c.y - CH / 2, col, p.me ? n : 3, 110, col === 0xffd75e ? 'pt_star' : 'bd_chunk', 0.9, 130);
    p.toot = P.t + 0.7; if (p.me) for (const f of P.folk) f.wave = P.t + 1.2 + f.i * 0.05;
  },
  event(P, p, type, a) { if (type === 'a') this.show(P, p, a[0], a[1], !!a[2], !!a[3]); else if (type === 'f') this.found(P, p, P.things[a[0]]); },
  found(P, p, q) { if (!q || q.gone) return; q.gone = true; P.tween({ targets: q.im, y: q.y - 22, scale: 1.5, alpha: 0, duration: 800, ease: 'Quad.easeOut' }); if (p.me) { P.float(q.x, q.y - 14, THINGS[q.k] + ' +1', '#fff6c0', 13); sfx.play('pickup'); } P.puff(q.x, q.y, 0xffe890, 5, 50, 'pt_star', 0.5, 0); },

  // ---------- each player ----------
  mine(P, p, dt) {
    if (p.dash > 0 && !p.hitOne) for (const o of P.players) {
      if (o === p || o.gone || Math.hypot(o.x - p.x, o.y - p.y) > 30) continue;
      const v = vec(p.dir); p.hitOne = o; if (P.owns(o)) P.hit(o, v[0], v[1], 200); else if (P.net) P.net.event(p.id, 'hit', o.id, +v[0].toFixed(2), +v[1].toFixed(2));
      P.puff((p.x + o.x) / 2, (p.y + o.y) / 2 - 14, 0xfff2b0, 6, 70, 'pt_star', 0.35, 0); if (p.me || o.me) { P.float(o.x, o.y - 34, 'Clang!', CREAM, 13); sfx.play('hit'); } break;
    }
    for (const q of P.things) if (!q.gone && Math.hypot(q.x - p.x, q.y - p.y + MID) < 17) { p.score += 1; P.tell(p, 'f', q.id); this.found(P, p, q); }
    const sh = shiftAt(P.t); if (sh < 0 || P.set !== sh || p.q || P.t < p.lock) return;
    this.deal(P, p, sh);
  },
  // The next name.
  deal(P, p, sh) {
    const d = p.decks[sh];
    if (p.shift !== sh) {      // a name learned in an earlier shift comes back without the glow
      p.shift = sh; p.known = p.known || new Set(); for (const dk of p.decks) for (const c of dk.cards) if (dk !== d && c.met && !c.hint) p.known.add(c.item); for (const c of d.cards) if (p.known.has(c.item)) { c.hint = false; c.met = 1; c.due = 0; }
    }
    const c = d.next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.read = P.t + 1.5 + Math.random() * 1.5; p.goalAt = null; p.route = null;
    if (p.me && P.note) P.note.setVisible(false);                         // one thing to read at a time
  },

  // ---------- rivals: the cheapest way through tunnels and earth, around the crates ----------
  way(P, x, y, to) {
    const N = GW * GH, best = new Int32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), g = P.soil.g, wall = new Uint8Array(N), q = [];
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) { const u = c * CELL + 3, v = Y0 + r * CELL + 3, i = r * GW + c; if (v + MID < P.surf[u] || v + MID > 245 || u < 18 || u > 462) wall[i] = 1; for (const k of P.crates) { const a = Math.abs(u - k.x) - CW / 2, b = Math.abs(v - k.y) - CH / 2; if (a < 13 && b < 13) wall[i] = k.i === to ? 2 : 1; else if (a < 19 && b < 19 && k.i !== to && !wall[i]) wall[i] = 3; } }
    let s = cellAt(x, y - MID); if (s < 0) return null; let end = -1; best[s] = 0; (q[0] = q[0] || []).push(s);
    for (let d = 0; d < q.length && end < 0; d++) for (const i of q[d] || []) {
      if (best[i] !== d) continue; if (wall[i] === 2) { end = i; break; }
      const c = i % GW, r = (i / GW) | 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if ((!a && !b) || c + a < 0 || c + a >= GW || r + b < 0 || r + b >= GH) continue; const j = i + a + b * GW; if (wall[j] === 1) continue; const e = d + (a && b ? 14 : 10) * (g[j] ? 1 : 1.5) * (wall[j] === 3 ? 2.5 : 1) | 0; if (e < best[j]) { best[j] = e; from[j] = i; (q[e] = q[e] || []).push(j); } }
    }
    if (end < 0) return null; const out = []; for (let i = end; i >= 0; i = from[i]) out.push([i % GW * CELL + 3, ((i / GW) | 0) * CELL + Y0 + 3 + MID]); return out.reverse();
  },
  // Steers p along its way to crate i. Also used by the test robots.
  steer(P, p, i) {
    if (!p.route || p.routeTo !== i || P.t > p.routeT || p.stun > 0) { p.route = this.way(P, p.x, p.y, i); p.routeTo = i; p.routeT = P.t + 2; }
    const c = P.crates[i], w = p.route; let tx = c.x, ty = c.y + MID;
    if (w) { while (w.length > 1 && Math.hypot(w[0][0] - p.x, w[0][1] - p.y) < 11) w.shift(); if (w.length > 1) [tx, ty] = w[0]; else { const side = Math.abs(p.y - MID - c.y) < CH / 2 + 12; if (side) ty = p.y; else tx = p.x; } }
    const dx = tx - p.x, dy = ty - p.y, m = Math.hypot(dx, dy) || 1; p.ix = dx / m; p.iy = dy / m;
  },
  bot(P, p) {
    if (P.set < 0 || !p.q || P.t < p.read) return;
    if (P.t > p.atk && p.cool <= 0) {                                      // now and then a rival gives somebody a bump; a person only rarely
      const o = P.players.find(z => z !== p && !z.gone && Math.hypot(z.x - p.x, z.y - p.y) < 58 && z.bot); if (o) { p.dir = (Math.round(Math.atan2(o.y - p.y, o.x - p.x) / (Math.PI / 4)) + 8) % 8; this.act(P, p); p.atk = P.t + 15 + Math.random() * 7; if (!o.bot) P.calm = P.t + 17; return; }
    }
    if (p.goalAt == null) { const k = P.crates.findIndex(c => c.item === p.q); p.goalAt = Math.random() < (p.hint ? 0.9 : p.skill) ? k : (k + 1 + Math.floor(Math.random() * 3)) % 4; }
    this.steer(P, p, p.goalAt);
  },

  // ---------- the finish ----------
  bank(P, p, dt) {      // everybody drives up to the bank to watch
    const x = [108, 372, 146, 334][p.i], y = surf0(x), k = Math.min(1, dt * 2.6); p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.mv = Math.hypot(x - p.x, y - p.y) > 3; p.dir = x < 240 ? 0 : 4; p.dash = 0; p.at = -1;
  },
  finish(P, dt) {
    const f = P.t - FIN, once = (k, at, g) => { if (f >= at && !(P.fin || (P.fin = {}))[k]) { P.fin[k] = true; g(); } };
    once('w', 1.6, () => { sfx.play('rumble'); P.shake(0.5); P.gates2.forEach(g => P.tween({ targets: g, y: 176, duration: 900 })); P.sea.setVisible(true); P.sea2.setVisible(true); });
    once('s', 4, () => { P.ship.setVisible(true); sfx.play('win'); this.say(P, 'In 1914 ships could cross from ocean to ocean. Many neighbors stayed wary of U.S. power.', '#5a3a7a', 9); P.folk.forEach(q => { q.wave = P.t + 9; }); });
    const up = clamp((f - 1.6) / 2.3, 0, 1), y = 248 - (248 - WATER) * (1 - (1 - up) * (1 - up)); P.sea.setPosition(0, Math.round(y + Math.sin(P.t * 3) * 0.7)); P.sea2.setPosition(0, Math.round(y) + 8);
    if (up > 0 && up < 1) for (const [x, d] of [[14, 1], [466, -1]]) P.puff(x + Math.random() * 30 * d, 130 + Math.random() * 12, 0xe8fbff, 2, 60, 'pt_puff', 0.6, 90);
  },

  draw(P, dt) {
    const t = P.t + 9, S = P.S;
    for (const p of P.players) {
      if (p.gone) { p.rig.setVisible(false); p.lamp.setVisible(false); continue; }
      if (!P.owns(p) && P.t >= 0 && P.t < FIN) this.dig(P, p);
      const v = vec(p.dir); if (Math.abs(v[0]) > 0.1) p.face = v[0] > 0 ? 1 : -1;
      const busy = P.t - (p.dug || -9) < 0.2, pose = Math.abs(v[0]) < 0.1 ? (v[1] < 0 ? 0 : 4) : Math.abs(v[1]) < 0.1 ? 2 : v[1] < 0 ? 1 : 3;
      // stepping down from a ledge is a short glide, not a jump
      if (p.ly != null && p.y - p.ly > 5 && p.y - p.ly < 40 && p.kx * p.kx + p.ky * p.ky < 900) p.hop = (p.hop || 0) + p.y - p.ly; p.ly = p.y; p.hop = (p.hop || 0) * Math.exp(-14 * dt);
      p.steps += p.mv ? dt * (busy ? 9 : 12) : 0; const x = Math.round(p.x), y = Math.round(p.y - p.hop) + (busy && p.steps % 1 < 0.5 ? 1 : 0);
      p.rig.setFrame(pose * 2 + Math.floor(p.steps) % 2).setPosition(x, y).setFlipX(p.face < 0); p.rig.sy = p.y + 0.2; p.lamp.setPosition(x + p.face * 10, y - 12); p.sh.setVisible(false);
      if (!p.cut) { p.cut = true; p.img.setCrop(0, 0, p.img.width, p.img.height - 13); }      // the driver, seen over the side of the cab
      p.img.setPosition(x + p.face * 5, y + 1).setAlpha(1).setVisible(true); if (p.sheet && p.stun <= 0) p.img.setFrame((p.face > 0 ? 1 : 3) * (p.img.texture.frameTotal > 1 ? 5 : 0)); p.img.sy = p.y + 0.1;
      if (Math.random() < dt * (p.toot > P.t ? 26 : p.mv ? 5 : 1.6)) P.puff(x - p.face * 10, y - 30, p.toot > P.t ? 0xffffff : 0xd8d0e8, 1, 12, 'pt_puff', 0.7, -26);
    }
    this.flush(P);
    // morning, noon, evening
    const noon = clamp((P.t - 24) / 9, 0, 1), eve = clamp((P.t - 53) / 12, 0, 1); P.skies[1].setAlpha(noon).setVisible(eve < 1 && noon > 0); P.skies[2].setAlpha(eve).setVisible(eve > 0); P.skies[0].setVisible(noon < 1);
    const wet = P.t > RAIN && P.t < SLIDE + 0.8; P.gloom = (P.gloom || 0) + ((wet ? 0.24 : 0) - (P.gloom || 0)) * Math.min(1, dt * 2); P.dusk.setFillStyle(0x2a1460, P.gloom + eve * 0.2).setVisible(P.gloom + eve > 0.02); P.sky.setVisible(P.phase !== 'play');
    P.rainy.forEach((d, i) => { d.setVisible(wet); if (wet) { const k = (t * (1.5 + i % 5 * 0.12) + i * 0.37) % 1; d.setPosition((i * 67 + k * -30 + 500) % 480, 46 + k * (P.surf[(i * 67) % 480] - 46)); } });
    // the landslide: a wall of wet earth comes down over the tunnels
    const sl = clamp((P.t - (SLIDE - 1.5)) / 1.5, 0, 1), on = P.soil.ep === 0 && sl > 0; P.mud.setVisible(on); if (on) P.mud.setCrop(0, 0, 480, Math.round(sl * EHI));
    P.lumps.forEach((m, i) => { m.setVisible(on); if (on) { const x = i * 21, y = EY + sl * EHI + Math.sin(i * 2.4 + t * 9) * 5; m.setPosition(x, Math.max(y, P.surf[Math.min(479, x)])).setTint(dirtCol(x, Math.min(240, y))); } });
    // lamps hang from the roof of a tunnel
    if (P.t > (P.lampT || 0)) { P.lampT = P.t + 0.35; for (const l of P.lamps) { const c = Math.floor(l.x / CELL); let r = Math.floor((l.y - Y0) / CELL); const g = P.soil.g, ok = (a, b) => g[b * GW + a]; let up = ok(c, r) && ok(c - 1, r) && ok(c + 1, r) && ok(c, r + 1); while (up && r > 7 && ok(c, r - 1)) r--; up = up && r > 7 && P.t < FIN + 1.4 && !P.crates.some(k => P.set >= 0 && Math.abs(k.x - l.x) < CW / 2 + 4 && Math.abs(k.y - r * CELL - Y0) < CH / 2 + 14); l.im.setVisible(up).setPosition(l.x, Y0 + r * CELL - 2); l.glow.setVisible(up).setPosition(l.x, Y0 + r * CELL + 8); } }
    for (const l of P.lamps) if (l.im.visible) l.glow.setAlpha(0.55 + 0.1 * Math.sin(t * 7 + l.x));
    // the rim
    const tr = (t * 34) % 760 - 170; P.train.setX(Math.round(tr)); if (tr > -20 && tr < 560 && Math.random() < dt * 5) P.puff(tr + 66, 112, 0xf4ecf8, 1, 10, 'pt_puff', 1, -16);
    P.green.forEach(g => { if (!g.gone && g.im.texture.key !== 'bd_bush') g.im.setAngle(Math.sin(t * 1.3 + g.i) * 2); });
    P.cranes.forEach(c => { c.hook.setAngle(Math.sin(t * 1.5 + c.f * 2) * 7).setY(90 + Math.round(Math.sin(t * 0.6 + c.f * 3) * 5)); });
    P.folk.forEach(f => { const w = f.wave > P.t || (t * 0.7 + f.i * 1.9) % 9 < 1.2; f.im.setTexture(`bd_man${f.k}_${w && Math.floor(t * 6 + f.i) % 2 ? 1 : 0}`).setY(f.y - (f.wave > P.t ? Math.round(Math.abs(Math.sin(t * 9 + f.i)) * 3) : 0)); });
    P.monkey.setAngle(Math.sin(t * 2) * 22); P.perch.setTexture('bd_toucan' + ((t % 7) < 0.6 ? Math.floor(t * 8) % 2 : 0));
    P.birds.forEach((b, i) => { const k = (t * (26 + i * 9) + i * 330) % 640 - 80; b.setTexture('bd_toucan' + Math.floor(t * 6 + i) % 2).setPosition(Math.round(k), Math.round(74 + i * 12 + Math.sin(t * 1.4 + i) * 7)); });
    if (P.ship.visible) { P.ship.x += dt * 92; P.ship.y = 141 + Math.round(Math.sin(t * 2)); if (Math.random() < dt * 14) P.puff(P.ship.x + (Math.random() < 0.5 ? -14 : 6), 78, 0xf8f0ff, 1, 14, 'pt_puff', 1.2, -18); if (Math.random() < dt * 20) P.puff(P.ship.x + 66, 134, 0xffffff, 1, 26, 'pt_px', 0.5, 60); if (Math.random() < dt * 10) P.puff(60 + Math.random() * 360, 60, [0xe84050, 0xffd040, 0x48b8e0, 0xffffff][Math.floor(Math.random() * 4)], 1, 30, 'pt_px', 1.6, 40); }
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
