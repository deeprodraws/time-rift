// Rooftops of Canton (chapter 20), for one player. A night on the warehouse roofs of Canton that covers forty years: run, jump, and
// grab what is ruining China, while the honest trade stays where it is. What counts changes with the history (textbook PDF pages 607
// and 608): opium is always wrong, silver first comes in as pay for tea and later pours out to pay for opium, in 1839 the smugglers run,
// and at the end British gunboats open fire. Knowing the rule is the game: whoever grabs everything, or nothing, does not pass.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { paintScene, loadSprites, titleTex, pageTex, AT, ROOF, MOON, SEA, FW, HW, HOUSE_Y } from './canton-art.js';

const RUN = 150, GRAV = 900, JUMP = 326, REACH = 30, NEED = 14, TIME = 84, LAST = 75;    // LAST: from here on the next roof is the last one
const CLOTH = 236, MAN = 122;
// cargo. yes: why it had to be stopped. no: why it was wrong to take it.
export const CARGO = {
  opium: { name: 'Opium', yes: ['Opium is a strong drug. British merchants bring it from India', 'Emperors had banned opium, but few officials enforced it', 'By 1838 about 4 million people in China were addicted', 'By 1839 almost 40,000 chests came in every year', 'Chased out of Canton, dealers hid it on islands and the coast', 'Even officials smoked opium, and forgot their work'] },
  silver: { name: 'Silver', yes: ['China now pays silver for opium, and grows poorer', 'With less silver, farms suffered and people lost their jobs'], no: ['Not yet! Britain still pays China silver for tea and silk'] },
  tea: { name: 'Tea', no: ['Tea is honest trade. Britain is eager to buy it', 'Leave the tea! China sells it to the world'] },
  silk: { name: 'Silk', no: ['Silk is honest trade. Britain is eager to buy it', 'Leave the silk! China sells it to the world'] },
  vase: { name: 'Porcelain', no: ['Porcelain is honest trade: fine cups and vases from China', 'Leave the porcelain! China sells it to the world'] },
};
// the four parts of the night. mix: what lies on the roofs, bad things and good things. men: seconds between running men
export const PARTS = [
  { from: 0, when: 'Early 1800s', say: 'Opium is banned. Grab it!', want: ['opium'], bad: ['opium'], good: ['tea', 'silk', 'vase', 'silver'], men: 99 },
  { from: 21, when: 'By the 1830s', say: 'Silver is leaving China. Grab it too!', want: ['opium', 'silver'], bad: ['silver', 'opium', 'silver'], good: ['tea', 'silk', 'vase'], men: 9 },
  { from: 44, when: '1839', say: 'Official Lin Zexu: stop the smugglers!', want: ['opium', 'silver'], bad: ['opium', 'opium', 'silver'], good: ['tea', 'silk', 'vase'], men: 4.6 },
  { from: 63, when: 'Late 1839', say: 'War! British gunboats open fire', want: ['opium', 'silver'], bad: ['opium', 'silver'], good: ['tea', 'silk', 'vase'], men: 7 },
];
const partAt = t => { let i = 0; while (i + 1 < PARTS.length && t >= PARTS[i + 1].from) i++; return i; };
const pick = (P, a) => a[Math.floor(P.rnd() * a.length)], lerp = (a, b, k) => a + (b - a) * k;
// the ridge of a roof: flat, with both ends curling up a little
const ridge = (r, x) => r.y - 2.4 * Math.max(0, (Math.abs(x - r.x) / r.half - 0.62) / 0.38) ** 2;
const roofAt = (P, x, more = 0) => P.roofs.find(r => x >= r.a - more && x <= r.b + more);

export const canton = {
  id: 'canton', solo: true, name: 'Rooftops of Canton', quietNames: true, line: 'China, 1839. Smugglers hide a deadly drug on the roofs',
  how: [['Arrows', 'Run, and jump from roof to roof with Up'], ['SPACE', 'Grab a chest, or stop a man who runs with one'], ['Watch', 'Grab what the board shows. Leave honest trade']],
  goal: { text: `${NEED} more right than wrong` }, endWord: 'China loses the war', CARGO, PARTS, NEED,
  sky: titleTex,
  picture: pageTex,

  build(P) {
    const S = P.S; paintScene(S); P.sky.setTexture('canton_sky');
    const add = (box, key, x, y, ox = 0, oy = 0, f) => { const i = S.add.image(x, y, key, f).setOrigin(ox, oy); box.add(i); return i; };
    P.add = add; P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world));
    P.shore = S.add.tileSprite(0, 0, 480, SEA, 'canton_shore').setOrigin(0); P.back.add(P.shore); P.war = add(P.back, 'canton_war', 0, 0).setAlpha(0); P.road = add(P.back, 'canton_road_0', MOON[0] - 100, SEA);
    P.far = S.add.container(0, 0); P.back.add(P.far); P.bank = S.add.tileSprite(0, HOUSE_Y, 480, 150, 'canton_bank').setOrigin(0); P.back.add(P.bank);
    P.lanes = S.add.container(0, 0); P.floor.add(P.lanes); P.tiles = S.add.container(0, 0); P.floor.add(P.tiles); P.marks = S.add.container(0, 0); P.floor.add(P.marks);
    Object.assign(P, { roofs: [], items: [], men: [], shots: [], blasts: [], ships: [], part: -1, right: 0, wrong: 0, note: 0, seen: {}, bag: [], manAt: 26, shotAt: 0, made: 0, fin: null });
    const b = P.board = S.add.container(3, 221); P.hud.add(b); add(b, 'canton_board', 0, 0); b.add(P.text(49, 8, 'Grab these', 11, '#ffe6b0')); P.slots = [];
    Object.assign(P.me, { x: 60, y: 190, dir: 0, on: null, coy: 0, buf: 0, held: 0, flip: 0 }); P.passText.setText(`0/${NEED}`);
    loadSprites(S, () => {
      if (P.dead || P.phase === 'results') return;
      for (const [k, x, y, v] of [['junk30', 132, 160, 0.07], ['junk0', 420, 168, 0.1], ['warship0', 330, 180, 0.03], ['junk30', 700, 158, 0.07]]) { const im = add(P.far, 'canton_pics', x, y, AT[k][4] / AT[k][2], 1, k), g = add(P.far, 'canton_pics', x, y - 1, AT[k][4] / AT[k][2], 1, k).setFlipY(true).setOrigin(AT[k][4] / AT[k][2], 0).setAlpha(0.22); g.scaleY = 0.45; P.far.sendToBack(g); P.ships.push({ k, x, y, v, im, g }); }
      P.ready = true; while (P.made < P.camX + 760) this.nextRoof(P); P.me.y = ridge(P.roofs[0], P.me.x); P.me.on = P.roofs[0];
    });
  },

  // ---------- the way: roof after roof, made up as you run ----------
  nextRoof(P) {
    const S = P.S, n = P.roofs.length ? P.count : 0, old = P.roofs[P.roofs.length - 1], last = P.t > LAST; P.count = n + 1; if (P.fin) return;
    let k = n === 0 ? 'roofA' : pick(P, ['roofA', 'roofB', 'roofB', 'roofC', 'roofA']); if (last) k = 'roofA'; if (old && old.k === k && k === 'roofC') k = 'roofB';
    const half = ROOF[k].half, gap = 52 + P.rnd() * 26, y = old ? Math.round(clamp(k === 'roofC' ? 158 + P.rnd() * 14 : 184 + P.rnd() * 26, old.y - 24, old.y + 40)) : 196, x = old ? old.b + gap + half : 62, a = AT[k];
    const r = { k, n, x, y, half, a: x - half, b: x + half, im: P.add(P.tiles, 'canton_' + k, x - a[4], y - a[5] - 2), scars: [] }; P.roofs.push(r);
    if (old) { r.cloth = P.add(P.lanes, 'canton_cloth', (old.b + r.a) / 2, CLOTH - 12, 0.5, 0); r.cloth.dip = 0; }
    if (last) { P.fin = { x: r.b, roof: r }; const j = AT.junk0big; P.fin.junk = P.add(P.lanes, 'canton_pics', r.b + 172, 262, j[4] / j[2], 1, 'junk0big'); P.made = r.b + 5000; return; }
    P.made = r.b; if (n) for (const u of half > 70 ? (P.rnd() < 0.42 ? [-0.5, 0.45] : [P.rnd() * 0.7 - 0.35]) : P.rnd() < 0.75 ? [0] : []) this.lay(P, r, x + u * half + (P.rnd() - 0.5) * 14);
  },
  // bad and good things in turn, shuffled in small bags, so there is never a long run of one kind
  deal(P) { if (!P.bag.length) { P.bag = [1, 1, 1, 0, 0, 0, 0]; for (let i = 6; i > 0; i--) { const j = Math.floor(P.rnd() * (i + 1)); [P.bag[i], P.bag[j]] = [P.bag[j], P.bag[i]]; } } const L = PARTS[partAt(P.t + 2.2)]; let k = P.bag.shift() ? pick(P, L.bad) : pick(P, L.good); if (P.count < 4 && !P.first) { P.first = 1; k = 'opium'; } return k; },
  lay(P, r, x) { const k = this.deal(P), a = AT[k], im = P.add(P.actors, 'canton_pics', Math.round(x), Math.round(ridge(r, x)) + 1, a[4] / a[2], 1, k); im.sy = r.y - 1; P.items.push({ k, x, y: ridge(r, x), im, r }); },
  // a man with a load comes up on a roof ahead and runs from you. Most are smugglers, some only carry honest goods.
  sendMan(P) {
    const r = P.roofs.find(q => q.a > P.camX + 330 && q !== (P.fin && P.fin.roof)); if (!r) return; const L = PARTS[P.part], bad = P.men0 === undefined || P.rnd() < 0.64, k = bad ? pick(P, ['opium', 'opium', 'silver']) : pick(P, L.good); P.men0 = 1; for (const q of P.items) if (q.r === r) q.gone = true;
    const im = P.add(P.actors, 'canton_man', 0, 0, 0.5, 1, 'm0'), box = P.add(P.actors, 'canton_pics', 0, 0, AT[k][4] / AT[k][2], 1, k); P.men.push({ k, r, x: r.a + 20, y: r.y, t: 0, st: 'wait', im, box });
  },

  // ---------- running and jumping ----------
  move(P, p, dt) {
    if (!P.roofs.length) return; if (P.t < 0) { p.y = ridge(P.roofs[0], p.x); return; } if (p.leap) { this.leap(P, p, dt); return; }
    for (const k of ['cool', 'coy', 'buf', 'stun']) if (p[k] > 0) p[k] -= dt; const up = p.iy < 0; if (up && !p.wasUp) p.buf = 0.14; p.wasUp = up;
    for (let left = dt; left > 1e-4; left -= 0.0125) this.slide(P, p, Math.min(left, 0.0125), up);
    if (p.ix) p.dir = p.ix > 0 ? 0 : 4; p.mv = !!p.on && Math.abs(p.vx) > 24; if (p.mv && Math.random() < dt * 8) P.puff(p.x - 5, p.y - 1, 0xa8d8cc, 1, 14, 'pt_px', 0.35, 0);
  },
  slide(P, p, dt, up) {
    p.vx += ((p.stun > 0 ? 0 : p.ix) * RUN - p.vx) * (1 - Math.exp(-(p.on ? 13 : 7) * dt)); p.x = Math.max(P.camX + 8, p.x + p.vx * dt);
    if (p.on) { if (p.x < p.on.a - 3 || p.x > p.on.b + 3) { p.on = null; p.coy = 0.1; p.vy = 0; } else p.y = ridge(p.on, p.x); }
    if (p.buf > 0 && (p.on || p.coy > 0) && p.stun <= 0) { p.vy = -JUMP; p.on = null; p.coy = p.buf = 0; sfx.play('tick'); }
    if (!p.on) {
      p.vy += GRAV * dt * (up && p.vy < 0 ? 0.8 : 1); const y0 = p.y; p.y += p.vy * dt;
      if (p.vy > 0) { const r = roofAt(P, p.x, 5); if (r && p.y >= ridge(r, p.x) && y0 <= ridge(r, p.x) + 12) { p.y = ridge(r, p.x); p.on = r; p.vy = 0; P.puff(p.x, p.y, 0xc8f0e0, 4, 26, 'pt_px', 0.3, 0); } }
      // a missed jump lands on the cloth over the lane, and up you go again
      if (p.y > CLOTH && p.vy > 0) { const r = P.roofs.find(q => q.a > p.x - 6) || P.roofs[P.roofs.length - 1], h = CLOTH - r.y + 34; p.y = CLOTH; p.vy = -Math.sqrt(2 * GRAV * h); p.vx = clamp(p.vx, 30, 90); if (r.cloth) r.cloth.dip = 1; sfx.play('whoosh'); P.me.score = Math.max(0, P.me.score - 2); P.puff(p.x, p.y, 0xffe0a0, 7, 60, 'pt_px', 0.4, 60); }
    }
  },
  mine(P, p) { if (P.fin && !p.leap && p.x > P.fin.x - 7) { p.leap = { t: 0, x0: p.x, y0: p.y }; p.on = null; p.state = 1; sfx.play('explode'); P.shake(0.6); for (let i = 0; i < 5; i++) this.blast(P, P.fin.x - 14 - i * 32, P.fin.roof.y + 6 + (i % 2) * 12, i * 0.09); P.men.forEach(m => { m.st = 'gone'; }); } },
  // the last jump, slower than life, past the moon and onto the boat
  leap(P, p, dt) { const L = p.leap, u0 = L.t / 1.9; L.t += dt; const u = clamp(L.t / 1.9, 0, 1), x1 = P.fin.x + 150, y1 = 233; p.x = lerp(L.x0, x1, u); p.y = lerp(L.y0, y1, u) - Math.sin(u * Math.PI) * 98; p.mv = false; p.dir = 0; if (u0 < 1 && u >= 1) { sfx.play('treasure'); P.puff(p.x, p.y, 0xffe0a0, 14, 70, 'pt_px', 0.5, 60); P.shout('You got away!', GOLD, 72); P.doneAt = P.t; } },

  // ---------- grabbing ----------
  near(P) { const m = P.me; let best = null, bd = 1; for (const q of P.men) if (q.st === 'run' || q.st === 'wait') { const d = Math.hypot((q.x - m.x - 6) / (REACH + 10), (q.y - m.y) / 44); if (d < bd) { bd = d; best = q; } } for (const q of P.items) if (!q.gone) { const d = Math.hypot((q.x - m.x - 5) / REACH, (q.y - m.y) / 40); if (d < bd) { bd = d; best = q; } } return best; },
  act(P, p) {
    if (P.t < 0 || p.cool > 0 || p.leap) return; p.cool = 0.24; p.reach = 0.18; const q = this.near(P); if (!q) { sfx.play('whoosh'); return; }
    const good = PARTS[P.part].want.includes(q.k), me = P.me, x = q.x, y = q.y - 34; me.reachT = 0.2;
    if (good) { P.right++; me.streak++; const pts = (q.st ? 30 : 20) + Math.min(20, (me.streak - 1) * 3); me.score += pts; P.float(x, y, me.streak > 2 ? `+${pts}  ${me.streak} in a row` : `+${pts} ${CARGO[q.k].name}`, GOOD, 15); sfx.play('ok'); this.say(P, this.why(P, q.k, 'yes'), GOOD); }
    else { P.wrong++; me.streak = 0; me.score = Math.max(0, me.score - 10); P.float(x, y, q.st ? '-10 He is honest!' : `-10 Honest ${CARGO[q.k].name.toLowerCase()}!`, BAD, 15); sfx.play('bad'); this.say(P, this.why(P, q.k, 'no'), BAD); }
    // the load flies to the board (right) or drops off the roof (wrong)
    const im = q.box || q.im; if (q.st) { q.st = 'fall'; q.t = 0; q.vy = -150; sfx.play('hit'); } else q.gone = true; const f = P.add(P.fx, 'canton_pics', im.x, im.y - 12, 0.5, 0.5, q.k); im.setVisible(false);
    if (good) { const o = { u: 0 }, x0 = f.x - P.camX, y0 = f.y; P.tween({ targets: o, u: 1, duration: 420, ease: 'Quad.easeIn', onUpdate: () => { if (f.active) f.setPosition(Math.round(P.camX + lerp(x0, 52, o.u)), Math.round(lerp(y0, 240, o.u) - Math.sin(o.u * 3.14) * 30)); }, onComplete: () => f.destroy() }); }
    else P.tween({ targets: f, y: f.y + 120, x: f.x + 26, angle: 200, alpha: 0, duration: 620, ease: 'Quad.easeIn', onComplete: () => f.destroy() });
    const n = P.right - P.wrong; P.passText.setText(`${Math.max(0, n)}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); P.tween({ targets: P.passText, scale: 1.3, duration: 90, yoyo: true });
  },
  why(P, k, w) { const a = CARGO[k][w] || CARGO[k].yes || [''], n = P.seen[k + w] || 0; P.seen[k + w] = n + 1; return a[n % a.length]; },
  say(P, s, col) { P.note = P.t + 3; P.noteS = s; P.noteC = col; if (col === BAD) P.remember(s); },

  // ---------- the rules, every frame ----------
  begin(P, i) {
    const L = PARTS[i]; P.part = i; P.partT = P.t; P.note = 0; if (i) { P.shout(['', 'Silver too!', 'Stop the smugglers!', 'War!'][i], i === 3 ? BAD : GOLD, 66); sfx.play(i === 3 ? 'alarm' : 'drum'); }
    if (i === 3) P.shotAt = P.t + 1.6; if (i === 2) P.manAt = P.t + 0.6; if (i === 1) P.manAt = P.t + 7;
    L.want.forEach((k, j) => { if (P.slots[j]) return; const im = P.add(P.board, 'canton_pics', L.want.length > 1 || i ? 28 + j * 42 : 28, 42, 0.5, 1, k); P.slots[j] = im; im.setScale(2.2).setAlpha(0); P.tween({ targets: im, scale: 1, alpha: 1, duration: 260, ease: 'Quad.easeIn' }); });
  },
  step(P, dt) {
    if (!P.ready) { P.t = Math.min(P.t, 0.01); return; }                                 // the pictures are still on their way: hold the clock
    const i = partAt(P.t), me = P.me, left = TIME - P.t; if (i !== P.part) this.begin(P, i); P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 14 ? 0xff6a5a : 0xffd75e);
    while (P.made < P.camX + 760) this.nextRoof(P);
    if (P.t > P.manAt && !P.fin) { P.manAt = P.t + PARTS[i].men * (0.8 + P.rnd() * 0.4); if (P.men.length < 2) this.sendMan(P); }
    for (const m of P.men) this.runMan(P, m, dt);
    // the gunboats: a mark on the roof first, then the shell
    if (i === 3 && P.t > P.shotAt && !me.leap) { P.shotAt = P.t + 1.5 + P.rnd() * 0.5; const x = me.x + me.vx * 1.15 + (P.rnd() - 0.35) * 70, r = roofAt(P, x); if (r) { const w = P.ships.find(s => s.k === 'warship0'), y = ridge(r, x), a = P.add(P.marks, 'canton_aim', Math.round(x), Math.round(y) + 1, 0.5, 0.5); P.shots.push({ x, y, r, t: 0, a, b: P.add(P.fx, 'canton_ball', 0, 0, 0.5, 0.5), x0: w.im.x - 20 + P.rnd() * 50 }); w.flash = 0.3; sfx.play('boom'); } }
    for (const s of P.shots) { s.t += dt; if (s.t >= 1.15) { s.gone = true; s.a.destroy(); s.b.destroy(); this.blast(P, s.x, s.y); const c = P.add(P.marks, 'canton_scar', Math.round(s.x), Math.round(s.y) - 2, 0.5, 0); s.r.scars.push(c); for (const q of P.items) if (!q.gone && Math.abs(q.x - s.x) < 24) q.gone = true; for (const m of P.men) if (Math.abs(m.x - s.x) < 26) { m.st = 'fall'; m.t = 0; m.vy = -190; } if (!me.leap && Math.abs(me.x - s.x) < 25 && Math.abs(me.y - s.y) < 34) { me.stun = 0.45; me.on = null; me.vy = -210; me.vx = -60; me.streak = 0; me.score = Math.max(0, me.score - 10); P.float(me.x, me.y - 44, '-10 Look out!', BAD, 15); sfx.play('hit'); P.shake(0.3); } } }
    P.shots = P.shots.filter(s => !s.gone);
    // the plank: a new rule first, then why the last grab was right or wrong
    const L = PARTS[i], fresh = P.t - P.partT < 3.4;
    if (me.leap) P.ask('China lost the war of 1839 to 1842', 'Britain got the port of Hong Kong, and opium kept coming', GOLD); else if (P.note > P.t && !(fresh && i)) P.ask(`${L.when}: ${L.say}`, P.noteS, P.noteC); else if (fresh || i === 2) P.ask(L.when, L.say, GOLD); else P.ask(`${L.when}: ${L.say}`, i === 0 ? 'Leave tea, silk, porcelain and silver' : i === 3 ? "China's old war junks cannot stop them" : 'Leave tea, silk and porcelain', '#c9b8ff');
    // what is far behind is cleared away
    for (const a of [P.items, P.men]) for (let k = a.length - 1; k >= 0; k--) { const q = a[k]; if (q.gone || q.x < P.camX - 60) { q.im.destroy(); if (q.box) q.box.destroy(); a.splice(k, 1); } }
    while (P.roofs.length > 2 && P.roofs[1].b < P.camX - 60) { const r = P.roofs.shift(); r.im.destroy(); if (r.cloth) r.cloth.destroy(); r.scars.forEach(c => c.destroy()); }
  },
  runMan(P, m, dt) {
    m.t += dt; const me = P.me;
    if (m.st === 'fall') { m.vy += 620 * dt; m.x += 34 * dt; m.y += m.vy * dt; if (m.y > 300) m.gone = true; return; } if (m.st === 'gone') { m.gone = true; return; }
    if (m.st === 'wait') { if (m.x - me.x > 205) return; m.st = 'run'; m.t = 0; if (P.menN === undefined) { P.menN = 1; P.float(m.x, m.y - 62, 'Stop him!', GOLD, 15); } sfx.play('alert'); }
    // fast at first, then the load gets heavy
    const v = m.t < 5 ? MAN : 104, r = P.roofs.find(q => m.x >= q.a && m.x <= q.b); m.x += v * dt; if (r) { m.r = r; m.y = ridge(r, m.x); m.air = false; } else { const n = P.roofs.find(q => q.a > m.x); if (!n || !m.r) { m.gone = true; return; } const u = clamp((m.x - m.r.b) / (n.a - m.r.b), 0, 1); m.y = lerp(m.r.y, n.y, u) - Math.sin(u * Math.PI) * 24; m.air = true; }
    if (m.x > P.camX + 540 || (P.fin && m.x > P.fin.x - 30)) m.gone = true;
  },
  blast(P, x, y, wait = 0) { P.blasts.push({ x, y, t: -wait, im: P.add(P.fx, 'canton_blast_0', Math.round(x), Math.round(y) - 12, 0.5, 0.5).setVisible(false) }); },
  bot() {},

  // ---------- what you see ----------
  draw(P, dt) {
    if (P.me.chip.x !== 420) { P.me.chip.x = 420; if (P.me.mark) P.me.mark.setVisible(false).setAlpha(0); P.me.tag.setAlpha(0); }
    if (!P.ready) return; const me = P.me, t = P.t + 9, T = Math.max(0, P.t);
    const want = me.leap ? P.fin.x - 150 + Math.min(1, me.leap.t / 1.9) * 66 : me.x - 168 + clamp(me.vx * 0.16, -10, 24); P.camX = Math.max(P.camX, P.t < 0 ? 0 : P.camX + (Math.max(0, want) - P.camX) * Math.min(1, dt * (me.leap ? 2.4 : 7))); const cam = P.camX;
    P.shore.tilePositionX = Math.round(cam * 0.02) % FW; P.bank.tilePositionX = Math.round(cam * 0.28) % HW; P.road.setTexture('canton_road_' + Math.floor(t * 3.2) % 3);
    const war = clamp((P.t - 63) / 4, 0, 1); P.war.setAlpha(war * (0.92 + Math.sin(t * 7) * 0.06)); P.road.setAlpha(1 - war * 0.25);
    for (const s of P.ships) {
      let x = s.x - cam * s.v, y = s.y; if (s.k === 'warship0') { x = 372 - 40 * clamp(T / 63, 0, 1) - war * 26; y += Math.round(war * 5); s.flash = Math.max(0, (s.flash || 0) - dt); if (s.flash > 0.2 && !s.smoked) { s.smoked = 1; for (let i = 0; i < 5; i++) { const q = P.add(P.far, 'canton_smoke', x - 34 + i * 18, y - 8, 0.5, 0.5), g = P.add(P.far, 'canton_glow', x - 34 + i * 18, y - 9, 0.5, 0.5).setBlendMode('ADD'); P.tween({ targets: q, y: y - 30 - i % 2 * 6, alpha: 0, duration: 1500, delay: i * 40, onComplete: () => q.destroy() }); P.tween({ targets: g, alpha: 0, duration: 260, delay: i * 40, onComplete: () => g.destroy() }); } } if (!s.flash) s.smoked = 0; } else x = ((x + 120) % 760 + 760) % 760 - 120;
      y += Math.round(Math.sin(t * 1.5 + s.x)); s.im.setPosition(Math.round(x), y); s.g.setPosition(Math.round(x), y - 1);
    }
    for (const r of P.roofs) if (r.cloth) { r.cloth.dip = Math.max(0, r.cloth.dip - dt * 3); r.cloth.y = CLOTH - 12 + Math.round(Math.sin(r.cloth.dip * 9) * r.cloth.dip * 5); }
    const near = me.leap ? null : this.near(P); for (const q of P.items) { q.im.y = Math.round(q.y) + 1 - (q === near ? 2 : 0); }
    for (const m of P.men) { const f = m.st === 'run' ? 1 + Math.floor(m.t * 11) % 4 : 0, y = Math.round(m.y) + 1; m.im.setFrame('m' + (m.air ? 1 : f)).setPosition(Math.round(m.x), y).setRotation(m.st === 'fall' ? m.t * 5 : 0); m.im.sy = m.box.sy = m.y - 0.5; m.box.setPosition(Math.round(m.x), y - 30 - (m.st === 'run' ? f % 2 : 0)); if (m.st === 'run' && !m.air && Math.random() < dt * 9) P.puff(m.x - 6, m.y, 0xa8d8cc, 1, 14, 'pt_px', 0.3, 0); }
    for (const s of P.shots) { const u = s.t / 1.15; s.a.setAlpha(0.55 + 0.45 * Math.sin(s.t * 22)); s.b.setPosition(Math.round(lerp(s.x0 + cam, s.x, u)), Math.round(lerp(168, s.y - 6, u) - Math.sin(u * 3.1416) * 118)); }
    for (let i = P.blasts.length - 1; i >= 0; i--) { const b = P.blasts[i], was = b.t; b.t += dt; if (was <= 0 && b.t > 0) { sfx.play('boom'); P.shake(0.2); P.puff(b.x, b.y - 6, 0x3c8c94, 9, 120, 'pt_px', 0.7, 260); } if (b.t > 0) { const f = Math.floor(b.t / 0.075); if (f > 5) { b.im.destroy(); P.blasts.splice(i, 1); } else b.im.setVisible(true).setTexture('canton_blast_' + f); } }
    me.sh.setVisible(!!me.on); me.img.setRotation(me.on || P.t < 0 ? 0 : clamp((me.vy || 0) / 2600, -0.12, 0.12)); if (me.leap && me.leap.t < 1.9) me.img.setRotation(-0.1 + me.leap.t * 0.12); else if (me.leap) me.img.setRotation(0); if (!me.on && me.sheet && P.t > 0) me.img.setFrame(me.dir * 5 + 1);
    me.img.sy = me.y + 1;
  },

  over(P) { return (P.doneAt && P.t > P.doneAt + 1.7) || P.t > TIME + 10; },
  passed(P) { return P.right - P.wrong >= NEED; },
  stars(P) { return P.wrong <= 1 ? 3 : P.wrong <= 3 ? 2 : 1; },
};
