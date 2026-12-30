// Net Casters (chapter 28). Fishing with a throw net from a painted canoe, off the beach near Accra in Ghana. The top
// bar shows one piece of the story of Ghana's first leader. Three schools of fish swim under the clear water, each
// with its own color, shape and sign: the plans, the trouble, the grip on power. Throw the net over the right one.
//
// The schools move by the shared clock (school), so they are in the same place on every screen, and they change
// places three times. Where a net lands is worked out when it is thrown (land), so the ring on the water never lies.
// Each browser decides only for its own net. An empty net costs a moment and is no answer, and a catch takes nothing
// from anybody else. The pieces are taught in the order of the story: hope, trouble, power.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { CLASS_ORDER } from '../../config.js';
import { propTex, sceneTex, canoeTex, iconTex, pageTex, spotOn, KINDS, FLAT, RX, RY, SW, SH, CX, CY, CW, CH, OPEN } from './canoe-art.js';

const FIN = 91, TIME = 96, NEED = 4, SIZE = 6;
const SLOT = [[84, 172], [240, 186], [396, 172]], SIGN_Y = 111;                  // the three places of the schools, and how high the signs stand
const SWAP = [23, 45, 68], SWIM = 3.4;                                         // when the schools change places, and how long that takes
const SWELL = [53, 55.8, 58.6], RISE = 262, ROLL = 27;                        // when a big wave starts, where, and how fast it rolls to the beach
const LEFT = 46, RIGHT = 434, UP = 160, LOW = 210;                             // where the canoes go
const SPEED = 116, RANGE = 66, TAU = Math.PI * 2;
const FLY = 0.46, SINK = 0.32, HAUL = 0.72, QUICK = 0.42;                      // one throw
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const near = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const smooth = k => k * k * (3 - 2 * k);

export const canoe = {
  id: 'canoe', name: 'Net Casters', line: 'Catch the fish that fit each piece of Ghana\'s story',
  how: [['Arrows', 'Paddle your canoe'], ['SPACE', 'Throw the net the way you face']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} more right than wrong` }, quietNames: true, endWord: 'Home to the beach!',
  sky: S => sceneTex(S, 0),
  picture(S, i) { if (i === 0) propTex(S); if (i === 1) sceneTex(S, 1); if (i === 2) { const c = Math.max(0, CLASS_ORDER.indexOf(S.myCls)) % 4; canoeTex(S, c); canoeTex(S, c ? 0 : 1); } return pageTex(S, i); },      // the art is painted in small helpings, one with each page

  build(P) {
    const S = P.S, img = (k, x, y, ox = 0.5, oy = 0.5) => S.add.image(x, y, k).setOrigin(ox, oy), F = o => { P.floor.add(o); return o; }, A = o => { P.actors.add(o); return o; };
    propTex(S); P.sky.setVisible(false); P.noon = F(img(sceneTex(S, 1), 0, 0, 0, 0)); P.dawn = F(img(sceneTex(S, 0), 0, 0, 0, 0));
    // the beach
    F(img('cn_pole', 31, 50, 0.5, 1)); P.flag = F(img('cn_flag0', 31, 32, 0, 0.5)); P.pull = F(img('cn_pull0', 286, 108, 0, 1)); P.birds = [0, 1, 2].map(i => F(img('cn_bird0', 0, 0)));
    // which school goes where: at every change all three move on by one place, to the left or to the right
    const first = mix([0, 1, 2], P.rnd); P.order = [first]; for (let k = 0; k < 3; k++) { const d = P.rnd() < 0.5 ? 1 : 2; P.order.push(P.order[k].map(s => (s + d) % 3)); }
    P.schools = KINDS.map((k, i) => {
      const o = { i, fright: -9, sh: F(img('cn_deep', 0, 0)), gleam: F(img('cn_gleam', 0, 0).setBlendMode('ADD').setVisible(false)), fish: [] };
      for (let n = 0; n < 9; n++) { const a = n * 2.4 + i, r = Math.sqrt((n + 0.5) / 9); o.fish.push({ a, r, n, x: 0, y: 0, im: F(img(`cn_fish${i}_0`, 0, 0)) }); } return o;
    });
    P.light = [0].map(i => { const t = S.add.tileSprite(0, 112, 480, 158, 'cn_light').setOrigin(0).setAlpha(0.24).setBlendMode('ADD'); return F(t); });
    P.surf = [0, 1].map(i => F(img('cn_surf' + i, -16, 110, 0, 0.5))); P.swells = SWELL.map(() => F(img('cn_swell', 0, 0, 0, 0.3).setVisible(false)));
    P.schools.forEach(o => {
      const i = o.i; o.floats = [0, 1, 2].map(() => F(img('cn_float' + i, 0, 0))); o.hot = img('cn_hot', SW / 2, SH / 2).setVisible(false); o.t = P.text(SW / 2 + 14, SH / 2 - 0.5, '', 14, INK).setText(P.spec.bins[i]); P.fit(o.t, 68, 27, 14);
      o.box = S.add.container(0, 0, [o.hot, img('cn_sign' + i, 0, 0, 0, 0), img(iconTex(S, 'bin' + i), 17, SH / 2), o.t]); F(o.box); o.mark = img('pt_arrow', 0, 0).setScale(1.4).setVisible(false); P.signs.add(o.mark);
    });
    P.aim = img('cn_aim', 0, 0).setVisible(false); P.shadows.add(P.aim);
    // Six pieces a round, two of each kind, and always the prison. Two pieces with nearly the same words never come together.
    const all = P.facts.items, of = b => mix(all.filter(q => q.b === b), P.rnd), must = all.find(q => q.solemn), two = [of(0).slice(0, 2), of(1).slice(0, 2)], pow = of(2).filter(q => q !== must);
    const plank = two[1].some(q => /Rival parties/.test(q.t)), more = pow.find(q => !plank || !/Rival parties/.test(q.t)); P.six = [...two[0], ...two[1], ...mix([more, must], P.rnd)]; P.six.forEach(q => iconTex(S, q.t));
    P.card6 = img(iconTex(S, P.six[0].t), 71, 21).setVisible(false); P.hud.add(P.card6);
    P.note = S.add.container(240, 235, [img('cn_note', 0, 0), P.text(0, -1, '', 14, INK)]).setVisible(false); P.hud.addAt(P.note, 0);
    const used = P.players.map(() => -1); P.players.forEach((p, i) => { const c = CLASS_ORDER.indexOf(p.cls); if (c >= 0 && c < 4 && !used.includes(c)) used[i] = c; }); used.forEach((c, i) => { if (c < 0) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      Object.assign(p, { x: [170, 310, 110, 370][i], y: [206, 206, 184, 184][i], h: i % 2 ? Math.PI : 0, face: i % 2 ? Math.PI : 0, dir: i % 2 ? 4 : 0, pace: 0.83 + P.rnd() * 0.04, skill: 0.75, right: 0, wrong: 0, ok: 0, miss: 0, lock: 1.4, read: 0, lift: 0, fish: 0 });
      p.deck = new Deck(P.six, P.rnd, SIZE); p.deck.cards.sort((a, b) => a.item.b - b.item.b);      // hope, trouble, power
      const key = canoeTex(S, used[i]), o = (n, y) => A(S.add.image(0, 0, n, y).setOrigin(CX / CW, CY / CH));
      p.boat = { shade: img('cn_shade', 0, 0), deep: img('cn_deep', 0, 0).setAlpha(0.8), back: o(key, 'b4'), front: o(key, 'f4'), man: A(img('cn_man_s0', 0, 0, 0.45, 0.92)), pad: A(img('cn_paddle', 0, 0, 0.5, 0.15)), heap: A(img('cn_heap1', 0, 0, 0.5, 0.95)).setVisible(false), foam: Array.from({ length: 7 }, () => ({ im: img('cn_foam', 0, 0).setVisible(false), t: 9 })), next: 0 };
      P.floor.addAt(p.boat.deep, P.floor.getIndex(P.light[0])); P.shadows.add(p.boat.foam.map(f => f.im)); P.shadows.add(p.boat.shade);
      p.net = { st: 'home', t: 0, x: 0, y: 0, low: img('cn_lie', 0, 0).setVisible(false), im: img('cn_net0', 0, 0, 0.5, 34 / 56).setVisible(false), rope: Array.from({ length: 7 }, () => S.add.rectangle(0, 0, 2, 1, 0xfff0d0).setVisible(false)), rings: [0, 1].map(k => img(k ? 'cn_ringx' : 'cn_ring', 0, 0).setVisible(false)), crown: img('cn_crown', 0, 0, 0.5, 0.95).setVisible(false), leap: [0, 1, 2, 3].map(() => img('cn_leap0_0', 0, 0).setVisible(false)) };
      P.shadows.add([...p.net.rings, p.net.low]); P.fx.add([...p.net.rope, p.net.im, ...p.net.leap, p.net.crown]);
    });
    P.passText.setText(`0/${NEED}`); this.say(P, 'It is 1957. Ghana, in West Africa, is free from British rule. Kwame Nkrumah is its first leader. This is his story.', '#5a3a7a', 9);
  },

  pack: p => [p.ok, p.right, p.wrong, Math.round(p.face * 100)],
  unpack(P, p, [ok, right, wrong, h]) { p.ok = ok; p.right = right; p.wrong = wrong; p.face = h / 100; },

  // ---------- fish and waves, by the shared clock ----------
  // Where school i is at time t: [x, y, which way it swims, how far into a change of places].
  school(P, i, t) {
    t = Math.max(0, t); let k = 0; while (k < 3 && t >= SWAP[k]) k++;
    const at = n => { const s = SLOT[P.order[n][i]], w = t * 0.42 + i * 2.1; return [s[0] + Math.sin(w) * 21, s[1] + Math.sin(w * 1.63) * 9, Math.cos(w)]; };
    const q = k ? (t - SWAP[k - 1]) / SWIM : 1, b = at(k); if (q >= 1) return [...b, 1];
    // those that go left pass behind, those that go right pass in front, so they never mix
    const a = at(k - 1), s = smooth(q), d = Math.sign(SLOT[P.order[k][i]][0] - SLOT[P.order[k - 1][i]][0]); return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + ((d < 0 ? 158 : 202) - (a[1] + (b[1] - a[1]) * s)) * Math.sin(q * Math.PI) ** 0.7, d * 2, q];
  },
  // The school under a net that lands at x, y, or -1. The net is generous.
  under(P, x, y, t) { let best = -1, m = 1; for (let i = 0; i < 3; i++) { const [a, b] = this.school(P, i, t), d = ((x - a) / (RX + 15)) ** 2 + ((y - b) / (RY + 9)) ** 2; if (d < m) { m = d; best = i; } } return best; },
  swell: (k, t) => (t < SWELL[k] || t > SWELL[k] + 5.7 ? null : RISE - (t - SWELL[k]) * ROLL),
  land: (x, y, h) => [clamp(x + Math.cos(h) * RANGE, 16, 464), clamp(y + Math.sin(h) * RANGE * FLAT, 132, 244)],

  // ---------- the words ----------
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 416, 27, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },
  step(P) {
    const t = P.t, me = P.me, once = (k, at, f) => { if (t >= at && t < at + 3 && !(P.once || (P.once = {}))[k]) { P.once[k] = true; f(); } };
    P.bar.scaleX = clamp((TIME - t) / TIME, 0, 1); P.bar.setFillStyle(t > FIN - 12 && t < FIN ? 0xff6a5a : 0xffd75e); if (P.note.visible && t > P.noteT) P.note.setVisible(false);
    SWAP.forEach((s, k) => once('swap' + k, s - 1, () => { sfx.play('find'); P.shout('The fish change places!', GOLD, 60, 11); }));
    once('warn', 38, () => { sfx.play('alert'); P.shout('Big waves come later on', '#c0f4ff', 60, 11); }); once('swell', SWELL[0] - 1.2, () => { sfx.play('rumble'); P.shout('Here come the waves! Ride them', '#c0f4ff', 60, 11); });
    once('fin', FIN + 0.2, () => { sfx.play('pulse'); this.say(P, 'In 1966, while Nkrumah was away on a trip, the army took over Ghana. That is called a coup. He never came home.', '#5a3a7a', 9); });
    if (t >= FIN) P.ask('', 'The nets are in', GOLD); else if (me.q) P.ask(me.hint ? 'A new piece, just for practice: net the glowing fish' : 'Which fish fit this piece of the story?', me.q.t, me.hint ? GOLD : CREAM); else if (t < 1.4) P.ask('', 'Look at the three signs', GOLD);
    P.card6.setVisible(t >= 1.4 && t < FIN && !!P.showing); if (me.q && P.showing !== me.q) { P.showing = me.q; P.card6.setTexture(iconTex(P.S, me.q.t)); }
    const n = me.right - me.wrong; if (P.rowT !== n) { P.rowT = n; P.passText.setText(`${n}/${NEED}`).setColor(n >= NEED ? GOOD : GOLD); }
  },

  // ---------- paddling and throwing ----------
  move(P, p, dt) {
    if (p.cool > 0) p.cool -= dt; let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; } if (m > 0.1) { p.face = Math.round(Math.atan2(iy, ix) / (Math.PI / 4)) * Math.PI / 4; p.dir = ((Math.round(p.face / (Math.PI / 4)) % 8) + 8) % 8; }
    let sp = SPEED * (p.bot ? p.pace : 1) * (p.net.st === 'haul' ? 0.6 : 1), push = 0; for (let k = 0; k < 3; k++) { const y = this.swell(k, P.t); if (y != null && Math.abs(p.y - y) < 15) { push = -16; if (iy < 0) sp *= 1.3; } }      // a big wave carries a canoe along
    const k = 1 - Math.exp(-(m > 0.1 ? 8 : 3.6) * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp * 0.74 - p.vy) * k;
    // canoes keep a little apart; a rival gives way
    for (const o of P.players) if (o !== p && !o.gone && !(o.bot && !p.bot)) { const dx = p.x - o.x, dy = (p.y - o.y) * 1.7, d = Math.hypot(dx, dy); if (d < 60) { const q = (60 - d) * 6 * dt; p.x += (d ? dx / d : p.i - o.i) * q; p.y += (d ? dy / d : 0) * q * 0.6; } }
    p.x = clamp(p.x + p.vx * dt, LEFT, RIGHT); p.y = clamp(p.y + (p.vy + push) * dt, UP, LOW); p.mv = m > 0.1;
  },
  act(P, p) {
    if (p.net.st !== 'home' || p.cool > 0 || P.t < 0 || P.t >= FIN) return; const x = Math.round(p.x), y = Math.round(p.y); this.toss(P, p, x, y, p.face, p.q); P.tell(p, 't', x, y, Math.round(p.face * 100));
  },
  toss(P, p, x, y, h, q) { const n = p.net, [a, b] = this.land(x, y, h); Object.assign(n, { st: 'fly', t: 0, x: a, y: b, x0: x + Math.cos(h) * 14, y0: y + Math.sin(h) * 9, q: P.owns(p) ? q : null, got: null, kind: 3 }); p.threw = P.t; if (p.me) sfx.play('whoosh'); },
  // One net: it opens in the air, lands, sinks and comes home.
  netting(P, p, dt) {
    const n = p.net; if (n.st === 'home') return; n.t += dt; const [hx, hy] = [p.x + Math.cos(p.face) * 12, p.y + Math.sin(p.face) * 7 - 15 - p.lift]; let ex, ey, z = 0;
    if (n.st === 'fly') {
      const k = Math.min(1, n.t / FLY), e = 1 - (1 - k) ** 1.5; ex = n.x0 + (n.x - n.x0) * e; ey = n.y0 + (n.y - n.y0) * e; z = Math.sin(Math.min(1, k * 0.92 + 0.08) * Math.PI) * 27 + (1 - k) * 14; n.im.setVisible(true).setTexture('cn_net' + Math.min(OPEN - 1, Math.floor(k * 1.35 * OPEN))).setPosition(Math.round(ex), Math.round(ey - z)); if (k >= 1) this.splash(P, p);
    } else if (n.st === 'sink') {
      const k = n.t / SINK; ex = n.x; ey = n.y; n.low.setVisible(true).setTexture(k < 0.4 ? 'cn_lie' : k < 0.72 ? 'cn_sink0' : 'cn_sink1').setPosition(Math.round(n.x), Math.round(n.y + k * 3)); n.im.setVisible(false); if (k >= 1) { if (P.owns(p)) this.catch(P, p); n.st = 'haul'; n.t = 0; n.low.setVisible(false); }
    } else {
      const full = n.kind < 3 || n.kind === 4, k = Math.min(1, n.t / (full ? HAUL : QUICK)), e = k * k * (2.2 - 1.2 * k), up = clamp((k - 0.55) / 0.45, 0, 1); ex = n.x + (hx - n.x) * e; ey = n.y + (hy + 15 - n.y) * e; z = Math.sin(up * Math.PI * 0.62) * 25; const jig = full ? Math.round(Math.sin(n.t * 38)) : 0;
      n.im.setVisible(true).setTexture(`cn_bag${n.kind}_${Math.floor(n.t * 14) % 2}`).setPosition(Math.round(ex) + jig, Math.round(ey - z - 4));
      if (full && k > 0.12 && k < 0.8 && (n.drip = (n.drip || 0) - dt) < 0) { n.drip = 0.13; P.puff(ex, ey - z, 0xffffff, 1, 46, 'cn_foam', 0.35, 130); }
      // silver fish jump all around the heavy net
      n.leap.forEach((f, i) => { const q = n.t * 2.5 + i * 0.27, u = q % 1, side = [-1, 0.9, -0.4, 1.4][i], on = n.kind < 3 && !n.hush && k < 0.97 && q >= (i * 0.27) + 0.06; f.setVisible(on); if (on) f.setTexture(`cn_leap${n.kind}_${Math.floor(n.t * 16 + i) % 2}`).setPosition(Math.round(ex + side * (7 + u * 14)), Math.round(ey - z - 3 - Math.sin(u * Math.PI) * (19 + i * 4))).setFlipX(side < 0).setAngle((u * 110 - 55) * Math.sign(side)); });
      if (k >= 1) this.home(P, p);
    }
    const far = n.st !== 'home'; n.rope.forEach((r, i) => { r.setVisible(far); if (far) { const k = (i + 1) / 8; r.setPosition(Math.round(hx + (ex - hx) * k), Math.round(hy + (ey - z - (n.st === 'haul' ? 12 : 4) - hy) * k + Math.sin(k * Math.PI) * (n.st === 'haul' ? 1 : 7))); } });
  },
  splash(P, p) {
    const n = p.net; n.st = 'sink'; n.t = 0; if (P.owns(p)) { const i = this.under(P, n.x, n.y, P.t); n.got = i; }
    n.rings.forEach((r, k) => { P.S.tweens.killTweensOf(r); r.setPosition(n.x, n.y).setVisible(true).setScale(0.55).setAlpha(k ? 0.7 : 0.95); P.tween({ targets: r, scale: k ? 1.75 : 1.25, alpha: 0, delay: k * 110, duration: k ? 720 : 520, ease: 'Quad.easeOut', onComplete: () => r.setVisible(false) }); });
    n.crown.setPosition(n.x, n.y + 4).setVisible(true).setAlpha(0.95).setScale(1.5, 0.3); P.S.tweens.killTweensOf(n.crown); P.tween({ targets: n.crown, scaleY: 1.05, duration: 110, yoyo: true, onComplete: () => n.crown.setVisible(false) }); P.puff(n.x, n.y - 3, 0xffffff, p.me ? 6 : 3, 78, 'cn_foam', 0.45, 190); if (p.me) { sfx.play('drum'); P.shake(0.06); }
    const s = P.schools[this.under(P, n.x, n.y, P.t)]; if (s) s.fright = P.t;
  },
  home(P, p) {
    const n = p.net; n.st = 'home'; n.im.setVisible(false); [...n.rope, ...n.leap].forEach(r => r.setVisible(false)); p.cool = 0.06; if (n.kind < 3) { p.thump = P.t; if (p.me) sfx.play('hit'); if (!n.hush) P.puff(p.x - Math.cos(p.face) * 6, p.y - 18, 0xffffff, p.me ? 4 : 2, 62, `cn_leap${n.kind}_1`, 0.45, 240); }
  },

  // ---------- one answer ----------
  catch(P, p) {
    const n = p.net, i = n.got, q = n.q; n.hush = false;
    if (i < 0 || !q || q !== p.q) { n.kind = i < 0 ? 3 : 5; P.tell(p, 'e', n.kind); if (p.me) { sfx.play('tick'); P.float(n.x, n.y - 12, i < 0 ? 'Empty' : 'Too early', CREAM, 12); } return; }
    const ok = i === q.b, hint = p.hint, quiet = !!q.solemn; p.deck.answer(ok); p.q = null;
    if (ok) { p.score += hint ? 5 : 10; p.ok++; p.miss = 0; if (!hint) p.right++; } else { p.miss++; p.wrong++; p.score = Math.max(0, p.score - 5); }
    p.pts = p.right - p.wrong; p.lock = P.t + (ok ? (quiet ? 2.7 : 2) : Math.min(4.6, 2 + 0.8 * p.miss));      // guessing on and on costs more and more time
    if (p.me) { P.ask(q.t, (ok ? (quiet ? 'Right: ' : 'Yes! ') : 'No, it is: ') + P.spec.bins[q.b], ok ? GOOD : BAD); this.say(P, q.why, ok ? '#1f5a34' : '#8a2434', 8); if (quiet) P.hush = P.t + 3; sfx.play(quiet ? 'select' : ok ? 'treasure' : 'bad'); if (!ok) P.remember(q.why); }
    P.tell(p, 'a', i, ok ? 1 : 0, hint ? 1 : 0, quiet ? 1 : 0); this.show(P, p, i, ok, hint, quiet);
  },
  // quiet: no leaping fish, only the points and the explanation
  show(P, p, i, ok, hint, quiet) { const n = p.net; n.kind = ok ? i : 4; n.hush = quiet || (P.hush || 0) > P.t; if (!ok) return; P.float(n.x, n.y - 14, hint ? '+5' : '+10', p.me ? GOLD : CREAM, p.me ? 16 : 12); if (!quiet) p.cheer = P.t + HAUL; },
  event(P, p, type, a) { if (type === 't') this.toss(P, p, a[0], a[1], a[2] / 100, null); else if (type === 'e') p.net.kind = a[0]; else if (type === 'a') this.show(P, p, a[0], !!a[1], !!a[2], !!a[3]); },
  mine(P, p) {
    if (p.q || P.t < p.lock || P.t >= FIN - 1 || p.net.st !== 'home') return;
    const c = p.deck.next(); p.q = c.item; p.hint = c.hint; p.n = (p.n || 0) + 1; p.read = P.t + 1.5 + Math.random() * 1.4; p.goalAt = null; if (p.me) { P.note.setVisible(false); sfx.play('talk'); }      // one thing to read at a time
  },

  // ---------- rivals ----------
  // Paddles p to one of eight places from which the net falls on school i, then turns to it. True when a throw right now would catch it. The test robots use it too.
  steer(P, p, i) {
    const t = P.t + FLY, [sx, sy] = this.school(P, i, t); p.ix = p.iy = 0; const [lx, ly] = this.land(p.x, p.y, p.face); if (((lx - sx) / 27) ** 2 + ((ly - sy) / 15) ** 2 < 1 && this.under(P, lx, ly, t) === i) return true;
    let best = null, m = 1e9; for (let k = 0; k < 8; k++) { const h = k * Math.PI / 4, x = sx - Math.cos(h) * RANGE, y = sy - Math.sin(h) * RANGE * FLAT; if (x < LEFT || x > RIGHT || y < UP || y > LOW) continue; const d = Math.hypot(x - p.x, (y - p.y) * 1.5); if (d < m) { m = d; best = [x, y, h]; } }
    if (!best) best = [sx < 240 ? sx + RANGE : sx - RANGE, clamp(sy, UP, LOW), sx < 240 ? Math.PI : 0]; const [x, y, h] = best, dx = x - p.x, dy = y - p.y;
    if (Math.abs(dx) < 11 && Math.abs(dy) < 8) { p.ix = Math.cos(h); p.iy = Math.sin(h); } else { if (Math.abs(dx) > 6) p.ix = Math.sign(dx); if (Math.abs(dy) > 5) p.iy = Math.sign(dy); } return false;
  },
  bot(P, p) {
    if (!p.q || P.t < p.read || p.net.st !== 'home') return;
    if (p.goalAt == null) { const b = p.q.b; p.goalAt = Math.random() < (p.hint ? 0.9 : p.skill) ? b : (b + 1 + Math.floor(Math.random() * 2)) % 3; }
    if (this.steer(P, p, p.goalAt)) this.act(P, p);
  },

  // ---------- the picture ----------
  draw(P, dt) {
    const t = P.t + 9, me = P.me, pulse = 0.5 + 0.5 * Math.sin(t * 5), noon = clamp((P.t - 26) / 34, 0, 1); P.dawn.setAlpha(1 - noon).setVisible(noon < 1); P.noon.setVisible(noon > 0);
    P.light.forEach((l, i) => { l.tilePositionX = t * 5 + Math.sin(t * 0.5 + i) * 5; l.tilePositionY = t * 3.5; }); P.surf.forEach((s, i) => { const w = Math.sin(t * 0.8 + i * 2.4); s.setPosition(-16 + Math.round(Math.sin(t * 0.3 + i) * 10), Math.round(111 + i * 5 - w * 2.6)).setAlpha(0.6 + w * 0.3); });
    P.flag.setTexture('cn_flag' + Math.floor(t * 5) % 3); P.pull.setTexture('cn_pull' + Math.floor(t * 1.3) % 2); P.birds.forEach((b, i) => { const x = (t * (13 + i * 3) + i * 190) % 560 - 40; b.setPosition(Math.round(x), Math.round(58 + i * 7 + Math.sin(t * 0.7 + i * 2) * 5)).setTexture('cn_bird' + (Math.sin(t * 0.9 + i) > -0.2 ? Math.floor(t * 5 + i) % 2 : 0)); });
    P.swells.forEach((s, k) => { const y = this.swell(k, P.t); s.setVisible(y != null); if (y != null) s.setPosition(0, Math.round(y)).setAlpha(clamp((y - 112) / 16, 0, 1) * 0.85); });
    for (const o of P.schools) {
      const [x, y, v, q] = this.school(P, o.i, P.t), tip = !!(me.q && me.hint && me.q.b === o.i && P.t < FIN), wild = Math.max(0, 1 - (P.t - o.fright) / 0.9), slot = P.order, X = Math.round(x), Y = Math.round(y); o.sh.setPosition(X + 6, Y + 13);
      o.gleam.setVisible(tip).setPosition(X, Y).setAlpha(0.6 + 0.4 * pulse); o.mark.setVisible(tip).setPosition(X, Y - 24 - Math.round(pulse * 4)); o.hot.setVisible(tip).setAlpha(0.55 + 0.45 * pulse); if (Math.abs(v) > 0.25) o.flip = v < 0;
      for (const f of o.fish) { const w = f.a + Math.sin(t * 0.5 + f.n) * 0.3 + t * 0.12, r = f.r * (1 + wild * 0.9), fx = Math.cos(w) * 35 * r, fy = Math.sin(w) * 15 * r + Math.sin(t * 1.7 + f.n * 2) * 1.5; f.im.setPosition(Math.round(x + fx), Math.round(y + fy)).setTexture(`cn_fish${o.i}_${Math.floor(t * (q < 1 || wild ? 9 : 4) + f.n * 0.4) % 2}`).setFlipX(wild > 0.2 ? fx < 0 : !!o.flip); }
      // the sign follows its school to the new place, with a string of floats between them
      let k = 0; while (k < 3 && P.t >= SWAP[k]) k++; const to = SLOT[slot[k][o.i]][0], from = SLOT[slot[Math.max(0, k - 1)][o.i]][0], sx = Math.round(from + (to - from) * smooth(q)), shy = P.t > SWAP[k] - 1 ? Math.round(Math.sin(t * 30)) : 0, bob = Math.round(Math.sin(t * 1.3 + o.i * 2) * 1), sy = SIGN_Y + bob + (q < 1 ? (to > from ? 5 : -5) * Math.sin(q * Math.PI) : 0);
      o.box.setPosition(sx - SW / 2 + shy, Math.round(sy - SH / 2)); o.floats.forEach((f, n) => { const u = (n + 0.7) / 3.4, ty = y - 16; f.setPosition(Math.round(sx + (x - sx) * u), Math.round(sy + 33 + (ty - sy - 33) * u + Math.sin(t * 2 + n) * 0.8)).setVisible(ty > sy + 30); });
    }
    const see = P.t < FIN && me.net.st === 'home' && !me.gone; P.aim.setVisible(see); if (see) { const [x, y] = this.land(me.x, me.y, me.face); P.aim.setPosition(Math.round(x), Math.round(y)).setTexture(this.under(P, x, y, P.t) >= 0 ? 'cn_aimon' : 'cn_aim'); }
    for (const p of P.players) this.boat(P, p, dt, t);
  },
  boat(P, p, dt, t) {
    const b = p.boat, on = !p.gone; p.sh.setVisible(false); if (!on) { [b.shade, b.deep, b.back, b.front, b.man, b.pad, b.heap, p.net.im, p.net.low, ...p.net.leap, ...p.net.rope, ...b.foam.map(f => f.im)].forEach(o => o.setVisible(false)); return; }
    this.netting(P, p, dt); const turn = near(p.face, p.h), s = 9 * dt; p.h = Math.abs(turn) <= s ? p.face : p.h + Math.sign(turn) * s; let up = 0; for (let k = 0; k < 3; k++) { const y = this.swell(k, P.t); if (y != null) up += 8 * Math.exp(-(((p.y - y) / 13) ** 2)); } p.lift = up + Math.sin(t * 1.9 + p.i * 2) * 0.9 - 2.5 * Math.max(0, 1 - (P.t - (p.thump || -9)) / 0.3);
    // nine headings are painted, from straight up to straight down; the others are the same ones in a mirror
    const c = Math.cos(p.h), left = c < -0.01, a = Math.asin(clamp(Math.sin(p.h), -1, 1)), f = clamp(Math.round(a / (Math.PI / 8)) + 4, 0, 8), X = Math.round(p.x), Y = Math.round(p.y - p.lift), hh = (f - 4) * Math.PI / 8, spot = u => { const [x, y] = spotOn(hh, u); return [X + Math.round(left ? -x : x), Math.round(y)]; };
    b.back.setPosition(X, Y).setFrame('b' + f).setFlipX(left); b.back.sy = p.y - 0.3; b.front.setPosition(X, Y).setFrame('f' + f).setFlipX(left); b.front.sy = p.y + 0.3; b.shade.setPosition(X + 1, Math.round(p.y) + 2).setScale(0.55 + 0.45 * Math.cos(hh), 1).setAlpha(0.9); b.deep.setPosition(X + 10, Math.round(p.y) + 19);
    // the hero stands in front, the friend with the paddle sits behind, the catch lies between them
    const wind = P.t - (p.threw == null ? -9 : p.threw), joy = P.t - (p.cheer == null ? -9 : p.cheer), [hx, hy] = spot(0.24), reach = wind < 0.24 ? Math.sin(wind / 0.24 * Math.PI) : 0; if (p.sheet) p.img.setFrame(p.dir * 5 + (wind < 0.1 ? 1 : wind < 0.26 ? 3 : p.net.st === 'haul' ? 1 + 2 * (Math.floor(t * 9) % 2) : 0));
    p.img.setPosition(hx + Math.round(Math.cos(p.face) * 4 * reach), Y + hy - 2 + Math.round(Math.sin(p.face) * 2 * reach) - (joy > 0 && joy < 0.6 ? Math.round(Math.abs(Math.sin(joy / 0.6 * TAU)) * 5) : 0)); p.img.sy = p.y + hy * 0.01; if (p.mark) p.mark.setPosition(hx, Y + hy - 44 + Math.round(Math.sin(t * 5) * 1.5)); p.tag.setPosition(hx, Y + hy - 40);
    const mv = p.mv, beat = Math.floor(t * (mv ? 5 : 1.2)) % 2, view = Math.abs(hh) < 1 ? 's' : hh > 0 ? 'f' : 'b', [mx, my] = spot(-0.6); b.man.setPosition(mx, Y + my - 1).setTexture(`cn_man_${view}${mv ? beat : 0}`).setFlipX(left); b.man.sy = p.y + my * 0.01; const d = left ? -1 : 1; b.pad.setPosition(mx + d * 7, Y + my - 16 + (mv ? beat * 3 : 0)).setAngle(d * (mv ? (beat ? 22 : -20) : -58)); b.pad.sy = p.y + 0.31;
    const n = Math.min(5, Math.ceil(p.ok * 0.7)), [fx, fy] = spot(-0.2); b.heap.setVisible(n > 0); if (n) { b.heap.setTexture('cn_heap' + n).setPosition(fx, Y + fy + 1).setScale(Math.abs(hh) > 1 ? 0.62 : 1, 1); b.heap.sy = p.y + fy * 0.01 - 0.001; }
    // foam in the wake
    const sp = p.mv; b.next -= dt; if (sp && b.next < 0) { b.next = 0.11; const f2 = b.foam.find(q => q.t > 0.75); if (f2) { const [x, y] = spot(-0.95); f2.t = 0; f2.x = x + (Math.random() - 0.5) * 8; f2.y = p.y + y + (Math.random() - 0.5) * 4; } } b.foam.forEach(q => { q.t += dt; const v = q.t < 0.75; q.im.setVisible(v); if (v) q.im.setPosition(Math.round(q.x), Math.round(q.y)).setAlpha(0.8 - q.t).setScale(0.7 + q.t); });
  },

  over: P => P.t >= TIME,
  passed: (P, p) => p.right - p.wrong >= NEED,
  stars: (P, p) => (p.wrong === 0 ? 3 : p.wrong <= 2 ? 2 : 1),
};
