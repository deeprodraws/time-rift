// Press Photographer (chapter 24), for one player. The three meetings of the Allied leaders,
// seen through the frame of a big old camera: Tehran 1943, Yalta 1945, Potsdam 1945.
//
// The top bar shows a name your newspaper wants a picture for. Four exhibits stand in the place
// (a model, a map, a poster), each with a card. Arrows glide the frame, SPACE takes the picture.
// Nothing hurries: a round is 16 pictures, not a number of seconds. A new name comes with the
// right exhibit glowing (points, but no pass mark) and returns without the glow (teach.js).
//
// P.ax, P.ay: the middle of the frame, on the same ruler as everything in the place.
// P.mode: arrive (a place opens), ask, show (the reason is on the screen), leave, front (the newspaper).
import { GOLD, GOOD, CREAM, INK } from './shell.js';
import { Deck } from './teach.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { snap } from '../../core/pixel.js';
import { BITES, paintAll, titleTex, pageTex, itemKey, WW, WH, GY, FAR, MID, IH, FRW, FRH } from './press-art.js';

const NEED = 6, CALLS = [5, 5, 6], TOTAL = 16, SPEED = 250;
// When each answer was already in the air, so that no card in Tehran speaks of a later meeting: 0 Tehran, 1 Yalta, 2 Potsdam.
const SINCE = { 'Yalta, 1945': 1, 'Germany after the war': 1, 'United Nations': 1, 'Potsdam, 1945': 2, 'Austria after the war': 2 };
// Answers that would also be partly true for a name (the zones were agreed at Yalta too). They never stand there together.
const ALSO = {
  'Tehran, 1943': ['Franklin Roosevelt'], 'Yalta, 1945': ['Franklin Roosevelt', 'Winston Churchill', 'Joseph Stalin', 'Germany after the war', 'United Nations', 'Potsdam, 1945'],
  'Potsdam, 1945': ['Germany after the war', 'Austria after the war', 'Joseph Stalin'], 'Franklin Roosevelt': ['Winston Churchill', 'Yalta, 1945', 'Atlantic Charter, 1941', 'United Nations'],
  'Winston Churchill': ['Atlantic Charter, 1941', 'Franklin Roosevelt'], 'Joseph Stalin': ['Tehran, 1943', 'Yalta, 1945', 'Potsdam, 1945'], 'Atlantic Charter, 1941': ['Franklin Roosevelt', 'Winston Churchill'],
  'Germany after the war': ['Austria after the war', 'Potsdam, 1945'], 'Austria after the war': ['Germany after the war'], 'United Nations': ['Franklin Roosevelt', 'Atlantic Charter, 1941'],
};
const SETS = [
  { name: 'Tehran, November 1943', say: 'Churchill (Britain), Roosevelt (United States) and Stalin (Soviet Union) meet in Iran. They are winning the war, but it is far from over.',
    spots: [[112, 264], [330, 288], [742, 288], [954, 264]], three: [534, 282], flags: [['uk', 470], ['us', 536], ['su', 602]], trees: [[4, 232], [1056, 232]], urns: [[190, 304], [1036, 302], [880, 308], [418, 306]], fountain: [845, 250],
    folk: [['waiter', 268, 240, 0], ['snap', 426, 262, 0], ['brit', 676, 240, 0], ['clerk', 1010, 300, 0]], walk: ['sov', 60, 980, 222],
    small: [['cat', 222, 262, 'A cat in the general\'s chair!'], ['hat', 850, 284, 'Somebody lost a hat!'], ['samovar', 648, 300, 'Hot tea for the guests']] },
  { name: 'Yalta, February 1945', say: 'A palace by the Black Sea. The war in Europe is nearly won, and the same three leaders plan the peace.',
    spots: [[104, 278], [356, 268], [778, 286], [984, 266]], three: [566, 280], flags: [['uk', 502], ['us', 568], ['su', 634]], trees: [[452, 226], [684, 226], [890, 230]], urns: [[222, 304], [676, 300], [456, 302]],
    folk: [['yank', 446, 262, 0], ['aide', 690, 252, 0], ['snap', 884, 262, 0], ['sov2', 270, 242, 0]], walk: ['sov', 340, 1000, 224],
    small: [['snowman', 884, 306, 'A snow general!'], ['gull', 226, 206, 'A gull looks out to sea']] },
  { name: 'Potsdam, July 1945', say: 'Germany has given up. Roosevelt died in April, so Harry Truman, in the blue chair, now speaks for the United States.',
    spots: [[100, 270], [322, 288], [842, 288], [988, 262]], three: [700, 280], flags: [['uk', 634], ['us', 702], ['su', 768]], trees: [[24, 230], [1040, 230]], urns: [[250, 308], [608, 300], [918, 306]],
    folk: [['gard', 414, 250, 0], ['brit', 798, 236, 0], ['yank', 592, 262, 0], ['clerk', 250, 236, 0]], walk: ['sov2', 80, 980, 218],
    small: [['bike', 206, 262, 'Somebody came by bicycle'], ['ducks', 494, 296, 'A family of ducks!'], ['squir', 916, 262, 'A squirrel with a nut!']] },
];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const press = {
  id: 'press', solo: true, name: 'Press Photographer', line: 'Take the picture that fits the name at the top',
  how: [['Arrows', 'Move the camera frame'], ['SPACE', 'Take the picture']],
  goal: { text: `${NEED} names right with no glowing picture to help` },
  endWord: 'Extra! Extra!',
  // everything is painted piece by piece behind the first page, so the start does not stutter
  sky: S => { BITES.forEach((f, i) => S.time.delayedCall(90 + i * 45, () => f(S))); return titleTex(S); },
  picture: pageTex,

  build(P) {
    const S = P.S; paintAll(S);
    const put = (key, sy, ox = 0.5, oy = 1) => { const i = S.add.image(0, 0, key).setOrigin(ox, oy); i.sy = sy; P.actors.add(i); return i; };
    const back = (key, ox = 0, oy = 0) => { const i = S.add.image(0, 0, key).setOrigin(ox, oy); P.floor.add(i); return i; };
    P.farIm = back('pr_far0'); P.birds = [0, 1, 2].map(k => ({ im: back('pr_fly0', 0.5, 0.5).setScale(0.6), k })); P.midIm = back('pr_mid0'); P.ground = back('pr_ground0').setPosition(0, GY);
    P.glints = Array.from({ length: 9 }, (_, k) => ({ im: back('pt_px', 0.5, 0.5), k }));
    P.trees = [0, 1, 2].map(() => put('pr_tree0', 1)); P.poles = [0, 1, 2].map(() => put('pr_flag_us0', 218, 0.1)); P.urns = [0, 1, 2, 3].map(() => put('pr_urn0', 1));
    P.fount = put('pr_fount', 1); P.spray = put('pr_spray0', 1);
    P.folk = [0, 1, 2, 3, 4].map(i => ({ im: put('pr_p_sov0', 1), sh: put('pt_shadow', 0, 0.5, 0.5), i }));
    P.three = put('pr_three0', 1); P.threeSh = put('pr_shade', 0, 0.5, 0.5).setScale(1.8, 1.2).setAlpha(0.3);
    P.halo = put('pr_halo', 1, 0.5, 0.5).setBlendMode('ADD').setVisible(false);
    P.slots = [0, 1, 2, 3].map(i => { const im = put('pr_i_cover', 1), t = P.text(0, 0, '', 14, INK), sh = put('pr_shade', 0, 0.5, 0.5).setScale(1.25, 1).setAlpha(0.32); P.actors.add(t); return { i, im, t, sh, item: null, w: 1 }; });
    P.small = [0, 1, 2, 3].map(() => ({ im: put('pr_hat', 1) }));
    P.bits = Array.from({ length: 34 }, (_, k) => { const im = S.add.image(0, 0, 'pt_px'); P.fx.add(im); return { im, k, x: Math.random() * 520, y: Math.random() * 280, s: 12 + Math.random() * 16 }; });
    P.front = [0, 1, 2, 3, 4, 5, 6].map(i => { const im = S.add.image(0, 0, 'pr_front0').setOrigin(0, 1); P.signs.add(im); return { im, i }; });
    P.arrow = S.add.image(0, 0, 'pr_edge').setAngle(90).setVisible(false);
    P.dim = S.add.image(0, 0, 'pr_dim'); P.frameIm = S.add.image(0, 0, 'pr_frame'); P.guest = S.add.image(0, 0, 'pr_gull0').setOrigin(0.5, 1).setVisible(false); P.signs.add([P.dim, P.frameIm, P.arrow, P.guest]);
    this.desk(P);
    // seven names: three of the wishes come up in Tehran, two more at Yalta, two at Potsdam
    const by = n => P.facts.pairs.find(q => q.a === n), card = item => ({ item, hint: true, met: 0, due: 0 });
    const wish = mix(['Franklin Roosevelt', 'Winston Churchill', 'Joseph Stalin', 'Atlantic Charter, 1941'], P.rnd), late = P.rnd() < 0.5 ? ['Germany after the war', 'Austria after the war'] : mix(['Germany after the war', 'United Nations'], P.rnd);
    if (late[1] === 'Germany after the war' || late[1] === 'United Nations') late.splice(0, 2, late[0], P.rnd() < 0.5 ? 'Austria after the war' : late[1]);
    P.plan = [['Tehran, 1943', wish[0], wish[1]], ['Yalta, 1945', late[0]], ['Potsdam, 1945', late[1]]].map(l => l.map(by).filter(Boolean).map(card));
    P.deck = new Deck([], P.rnd); P.now = null;
    Object.assign(P, { k: 0, place: -1, call: 0, mode: 'leave', wait: 0.01, ax: 534, ay: 190, vx: 0, vy: 0, right: 0, wrong: 0, shots: [], extras: [], flash: 0, dark: 1, shotN: 0 });
    P.me.hidden = true; P.passText.setText(`0/${NEED}`); this.open(P, 0); this.view(P, 0);
  },

  // the strip with the reason, the print, the camera in your hands, the score under Quit
  desk(P) {
    const S = P.S;
    P.white = S.add.rectangle(0, 0, 480, 270, 0xfffaf0).setOrigin(0).setAlpha(0); P.black = S.add.rectangle(0, 0, 480, 270, 0x120a18).setOrigin(0); P.hud.addAt(P.black, 0); P.hud.addAt(P.white, 0);
    P.camIm = S.add.image(434, 240, 'pr_cam'); P.film = P.text(422, 0, '', 13, CREAM).setStroke('#120a18', 3); P.pop = S.add.image(0, 0, 'pt_star').setScale(5).setVisible(false).setBlendMode('ADD'); P.hud.add([P.camIm, P.film, P.pop]);
    // a little plan of the place: where the exhibits are, and what the frame sees
    P.map = S.add.container(240, 262); P.map.add([S.add.rectangle(0, 0, 134, 9, 0x120a18, 0.72), S.add.rectangle(0, 0, 124, 1, 0xc9b8a8)]); P.dots = [0, 1, 2, 3].map(() => { const r = S.add.rectangle(0, 0, 5, 5, 0xfff4d8); P.map.add(r); return r; }); P.here = S.add.rectangle(0, 0, 18, 8).setStrokeStyle(1, 0xffd75e); P.map.add(P.here); P.hud.add(P.map);
    P.edge = S.add.image(0, 0, 'pr_edge').setVisible(false); P.hud.add(P.edge);
    P.noteB = S.add.rectangle(-184, -1, 4, 40, 0x1f6b3a); P.noteA = P.text(-176, -14, '', 15, INK, { ox: 0, align: 'left' }); P.noteT = P.text(-176, -6, '', 13, '#4a3448', { ox: 0, oy: 0, align: 'left' }); P.noteK = P.text(180, -15, 'SPACE: next', 11, '#8a5a3a', { ox: 1 });
    P.note = S.add.container(286, 245, [S.add.image(0, 0, 'pr_note'), P.noteB, P.noteA, P.noteT, P.noteK]).setVisible(false); P.hud.add(P.note);
    P.printIm = S.add.image(0, 0, 'pr_pin'); P.print = S.add.container(54, 226, [S.add.rectangle(2, 3, 94, 76, 0x120a18, 0.4), S.add.rectangle(0, 0, 94, 76, 0xfffaf0), P.printIm, S.add.image(0, -36, 'pr_pin')]).setAngle(-4).setVisible(false); P.hud.add(P.print);
    P.points = P.text(474, 27, '0', 15, GOLD, { ox: 1, align: 'right' }).setStroke('#120a18', 3); P.sign = P.text(240, 56, '', 14, CREAM).setStroke('#120a18', 4).setAlpha(0); P.hud.add([P.points, P.sign]);
  },
  tell(P, a, b, col, secs) {
    P.noteA.setText(a); P.fit(P.noteA, 292, 18, 15); P.noteT.setText(b); P.noteT.setLineSpacing(-3); P.fit(P.noteT, 354, 28, 13); P.noteB.setFillStyle(col); P.note.setVisible(true).setPosition(P.flip ? 194 : 286, 285); P.tween({ targets: P.note, y: 245, duration: 200, ease: 'Quad.easeOut' }); P.wait = secs; P.noteAt = P.t;
  },
  say(P, s, col = CREAM) { P.sign.setText(s).setColor(col).setAlpha(1); P.S.tweens.killTweensOf(P.sign); P.tween({ targets: P.sign, alpha: 0, delay: 1900, duration: 400 }); },

  // ---------- a place opens ----------
  open(P, n) {
    const S = P.S, D = SETS[n]; P.place = n; P.call = 0; P.mode = 'arrive'; P.ax = D.three[0]; P.ay = 214; P.vx = P.vy = 0; P.guestAt = 0;
    P.sky.setTexture('pr_sky' + n); P.farIm.setTexture('pr_far' + n); P.midIm.setTexture('pr_mid' + n); P.ground.setTexture('pr_ground' + n); P.front.forEach(f => f.im.setTexture('pr_front' + n));
    const at = (im, q, dy = 0) => { im.setVisible(!!q); if (q) { im.setPosition(q[0], q[1] + dy); im.sy = q[1]; } };
    P.trees.forEach((im, i) => { at(im.setTexture('pr_tree' + n), D.trees[i]); im.setFlipX(i === 1); }); P.urns.forEach((im, i) => at(im.setTexture('pr_urn' + n), D.urns[i]));
    P.poles.forEach((im, i) => { P.poles[i].n = D.flags[i][0]; at(im, [D.flags[i][1] - 12, 238 - (n === 2 ? 6 : 0)]); });
    at(P.fount, D.fountain); at(P.spray, D.fountain, -20); P.spray.sy += 0.1; P.three.setTexture('pr_three' + n); at(P.three, D.three); at(P.threeSh, D.three, -3); P.threeSh.sy = 1;
    P.folk.forEach((f, i) => { const q = i < 4 ? D.folk[i] : D.walk; f.n = q[0]; f.walk = i === 4 ? { a: q[1], b: q[2], d: 1 } : null; f.x = f.walk ? 300 : q[1]; f.y = f.walk ? q[3] : q[2]; f.im.sy = f.y; f.sh.sy = 1; });
    // things for quick eyes: the three leaders are worth a picture too
    P.small.forEach((s, i) => { const q = D.small[i]; s.im.setVisible(!!q); s.kind = null; if (!q) return; Object.assign(s, { kind: q[0], x: q[1], y: q[2], say: q[3], got: false, x0: q[1] }); at(s.im, [q[1], q[2]]); s.im.setTexture(S.textures.exists('pr_' + q[0]) ? 'pr_' + q[0] : 'pr_' + q[0] + 0); s.h = s.im.height; });
    P.trio = { kind: 'three', x: D.three[0], y: D.three[1], h: 66, say: n === 2 ? 'Churchill, Truman and Stalin' : 'Churchill, Roosevelt and Stalin', got: false };
    P.slots.forEach((s, i) => { [s.x, s.y] = D.spots[i]; s.im.setPosition(s.x, s.y); s.im.sy = s.y; s.t.sy = s.y + 0.1; s.t.setPosition(s.x, s.y - IH + 81); s.sh.setPosition(s.x, s.y - 3); s.sh.sy = 1; s.item = null; this.hang(P, s, null, true); });
    P.plan[n].forEach(c => P.deck.cards.push(c)); this.choose(P, P.plan[n][0].item, true);
    P.flip = false; this.tell(P, D.name, D.say, 0x7a3fc0, 7); P.noteK.setText('SPACE: start'); sfx.play('find');
  },
  // put an exhibit on a spot. When the player can see it, it turns round like a page.
  hang(P, s, item, quick) {
    if (s.item === item && !quick) return; s.item = item;
    const set = () => { if (P.dead) return; s.im.setTexture(item ? itemKey(item.a) : 'pr_i_cover'); s.t.setText(item ? item.b : ''); P.fit(s.t, 98, 28, 14); s.t.setLineSpacing(-2); };
    if (quick || Math.abs(s.x - P.ax) > 330) { set(); s.w = 1; return; }
    P.tween({ targets: s, w: 0, duration: 130, onComplete: () => { if (P.dead) return; set(); P.tween({ targets: s, w: 1, duration: 150 }); } });
  },
  // Which exhibits stand here for this name: the right one, and others that are clearly not it.
  choose(P, item, quick) {
    const n = P.place, bad = ALSO[item.a] || [], ok = q => q !== item && (SINCE[q.a] || 0) <= n && !bad.includes(q.a), stay = P.slots.map(s => (s.item === item || (s.item && ok(s.item)) ? s.item : null));
    const more = mix(P.facts.pairs.filter(q => ok(q) && !stay.includes(q)), Math.random), here = stay.includes(item);
    if (!here) { const free = stay.map((q, i) => (q ? -1 : i)).filter(i => i >= 0), i = free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(Math.random() * 4); stay[i] = item; }
    // the right one must not always be the one that just changed: turn another as well
    for (let i = 0; i < 4; i++) if (!stay[i]) stay[i] = more.pop() || null;
    if (!here && more.length) { const i = mix([0, 1, 2, 3].filter(q => stay[q] !== item && stay[q] === P.slots[q].item), Math.random)[0]; if (i != null) stay[i] = more.pop(); }
    P.slots.forEach((s, i) => this.hang(P, s, stay[i], quick)); P.good = stay.indexOf(item);
  },

  // ---------- the rules ----------
  next(P) {
    P.note.setVisible(false); P.print.setVisible(false); P.halo.setVisible(false);
    if (P.call >= CALLS[P.place]) { P.mode = P.place < 2 ? 'leave' : 'front'; P.wait = 0.45; return; }
    // the names that belong to this place come first, the others when the deck says so
    const own = P.plan[P.place][P.call], d = P.deck; if (own && P.call < 2) { d.n++; own.met++; d.now = own; } else d.next();
    const c = P.now = d.now; P.hint = c.hint; P.call++; P.k++; P.mode = 'ask'; P.askT = P.t; this.choose(P, c.item, false); sfx.play('talk');
    if (P.place === 1 && P.call === 3) { P.guestAt = P.t + 1.2; this.say(P, 'A gull likes your camera!', GOLD); }
  },
  // what the frame holds: { s } an exhibit, or { q } a small thing. Judged generously.
  held(P) {
    let best = null, d0 = 1e9; const look = (x, y, rx, ry, o) => { const dx = Math.abs(P.ax - x), dy = Math.abs(P.ay - y), d = Math.hypot(dx, dy); if (dx < rx && dy < ry && d < d0) { d0 = d; best = { ...o, d }; } };
    P.slots.forEach(s => look(s.x, s.y - 52, 50, 46, { s })); [P.trio, ...P.small].forEach(q => { if (q.kind && !q.got) look(q.x, q.y - q.h / 2, q.kind === 'three' ? 44 : 34, 44, { q }); }); return best;
  },
  act(P) {
    if (P.mode === 'front') { if (P.page && P.t > P.pageAt + 1.2) P.home = P.t; return; } if (P.mode === 'leave' || P.dark > 0.4) return;
    const h = this.held(P), up = P.note.visible && P.t > P.noteAt + 0.45;
    if (h && h.q && (P.mode !== 'arrive')) { this.click(P); this.snapShot(P, h.q); h.q.got = true; P.me.score += 5; P.extras.push(h.q); this.say(P, h.q.say + ' +5', GOLD); if (h.q.kind === 'gull') h.q.fly = P.t; return; }
    if (P.mode === 'arrive' || P.mode === 'show') { if (up) this.next(P); return; }
    if (!h) { sfx.play('tick'); this.say(P, 'Nothing in the frame yet'); return; }
    if (!h.s.item) { sfx.play('tick'); this.say(P, 'This one is still covered'); return; }
    this.click(P); this.judge(P, h);
  },
  click(P) { sfx.play('tick'); P.S.time.delayedCall(70, () => { if (!P.dead) { sfx.play('crack'); sfx.play('whoosh'); } }); P.flash = 1; P.shotN++; if (P.guestAt && P.t > P.guestAt && !P.guestGo) { P.guestGo = P.t; P.me.score += 5; P.float(clamp(P.ax, P.camX + 60, P.camX + 420), P.ay - 60, '+5', GOLD, 14); } },
  judge(P, h) {
    const it = P.now.item, ok = h.s.i === P.good, me = P.me, neat = h.d < 15; P.deck.answer(ok); P.mode = 'show'; P.okNow = ok; P.flip = h.s.x - P.camX < 210;
    if (ok) {
      const shot = { a: it.a, item: it, d: h.d, free: !P.hint }; this.snapShot(P, shot, true); P.shots.push(shot); P.right++; const got = (P.hint ? 10 : 20) + (neat ? 5 : 0); me.score += got; if (!P.hint) me.pts++; P.passText.setText(`${me.pts}/${NEED}`);
      P.float(P.ax, P.ay - 58, neat ? `Well framed! +${got}` : `+${got}`, GOLD, 16); P.S.time.delayedCall(260, () => { if (!P.dead) sfx.play('ok'); }); if (!P.hint && me.pts === NEED) this.say(P, 'You have passed! The rest is for fun', GOOD);
    } else { P.wrong++; P.remember(`${it.a}: ${it.why}`); P.S.time.delayedCall(260, () => { if (!P.dead) sfx.play('bad'); }); }
    P.ask(it.a, (ok ? 'Yes! ' : 'No. It was: ') + it.b, ok ? GOOD : '#ff9a90', true);
    this.tell(P, ok ? `${it.a}: ${it.b}` : `Your editor writes: no, "${it.b}"`, it.why, ok ? 0x1f8f42 : 0xc02a2a, ok ? 6 : 7); P.noteK.setText('SPACE: next');
  },
  // The real picture: what the frame shows is copied off the screen when this frame has been drawn, and made black and white.
  snapShot(P, shot, show) {
    const S = P.S, n = P.shotN % 24, key = 'pr_shot' + n, t = S.textures.exists(key) ? S.textures.get(key) : S.textures.createCanvas(key, FRW * 2, FRH * 2), c = t.getContext(), g = S.game, z = g.canvas.width / 480; t.setFilter(0); shot.key = key; P.hideAll = true;
    const x = snap(P.ax - P.camX - FRW / 2, 1), y = snap(P.ay - P.camY - FRH / 2, 1);
    g.events.once('postrender', () => {
      P.hideAll = false; if (P.dead) return; c.imageSmoothingEnabled = z !== 2; c.drawImage(g.canvas, x * z, y * z, FRW * z, FRH * z, 0, 0, FRW * 2, FRH * 2);
      const im = c.getImageData(0, 0, FRW * 2, FRH * 2), d = im.data; for (let i = 0; i < d.length; i += 4) { let v = (d[i] * 0.34 + d[i + 1] * 0.52 + d[i + 2] * 0.14) / 255; v = v * v * (3 - 2 * v) * 0.6 + v * 0.4 + ((i * 7919 >> 4) % 13 - 6) * 0.004; d[i] = 26 + v * 226; d[i + 1] = 22 + v * 222; d[i + 2] = 26 + v * 204; d[i + 3] = 255; } c.putImageData(im, 0, 0); t.refresh();
      if (show && P.mode === 'show') { P.printIm.setTexture(key).setDisplaySize(86, 66); P.print.setVisible(true).setPosition(P.flip ? 426 : 54, 320).setAngle(P.flip ? 4 : -4); P.tween({ targets: P.print, y: 226, duration: 320, delay: 120, ease: 'Back.easeOut' }); }
    });
  },
  step(P, dt) {
    P.me.chip.setVisible(false); P.points.setText(String(Math.round(P.me.shown))); P.bar.scaleX = clamp((P.k - (P.mode === 'ask' ? 1 : 0)) / TOTAL, 0, 1);
    if (P.mode === 'ask') { const h = this.held(P); P.see = h; P.ask(P.now.item.a, h && h.s && h.s.item ? h.s.item.b : P.hint ? 'New! Find the glowing picture' : 'Which picture fits?', h && h.s && h.s.item ? CREAM : P.hint ? GOLD : '#c9b8ff', true); return; }
    P.see = null; P.wait -= dt;
    if (P.mode === 'arrive') P.ask('', SETS[P.place].name, GOLD);
    if (P.mode === 'leave') { P.dark = Math.min(1, P.dark + dt * 2.6); if (P.dark >= 1) this.open(P, P.place + 1); return; }
    if (P.mode === 'front') { if (!P.page && P.wait <= 0) this.paper(P); return; }
    if (P.wait <= 0) this.next(P);
  },
  mine() {}, bot() {},
  move(P, p, dt) {
    if (P.mode === 'leave' || P.mode === 'front') return; const k = 1 - Math.exp(-(p.ix || p.iy ? 11 : 18) * dt), m = p.ix && p.iy ? 0.75 : 1;
    P.vx += (p.ix * SPEED * m - P.vx) * k; P.vy += (p.iy * SPEED * 0.7 * m - P.vy) * k; P.ax = clamp(P.ax + P.vx * dt, FRW / 2 + 6, WW - FRW / 2 - 6); P.ay = clamp(P.ay + P.vy * dt, 106, WH - FRH / 2 - 8);
  },

  // ---------- the front page, with your own pictures ----------
  paper(P) {
    const S = P.S, best = []; P.pageAt = P.t; [...P.shots].sort((a, b) => (b.free - a.free) * 30 + a.d - b.d).forEach(s => { if (!best.some(q => q.a === s.a)) best.push(s); });
    P.plank.setVisible(false); P.barBack.setVisible(false); P.bar.setVisible(false); P.map.setVisible(false); P.camIm.setVisible(false); P.film.setVisible(false); P.sign.setVisible(false); P.passText.setVisible(false);
    const g = P.page = S.add.container(240, 420), T = (x, y, s, size, o = {}) => { const t = P.text(x - 172, y - 131, s, size, '#3a3038', o); g.add(t); return t; };
    g.add(S.add.image(0, 0, 'pr_page')); const head = T(168, 18, 'THE RIFT TIMES', 14, { title: true }); T(14, 40, '1943 to 1945', 12, { ox: 0 }); T(168, 40, 'Tehran, Yalta, Potsdam', 12); T(324, 40, 'Pictures by you', 12, { ox: 1 }); void head;
    T(168, 56, best.length > 4 ? 'HOW THREE LEADERS SHAPED THE PEACE' : 'THREE LEADERS MEET', 16);
    const pic = (s, x, y, w, h) => { g.add(S.add.rectangle(x - 173, y - 132, w + 2, h + 2, 0x3a3038).setOrigin(0)); g.add(S.add.image(x - 172, y - 131, s.key).setOrigin(0).setDisplaySize(w, h)); };
    if (best[0]) { pic(best[0], 14, 68, 150, 115); T(89, 192, best[0].a, 15); P.fit(T(89, 200, best[0].item.b, 13, { oy: 0 }), 150, 16, 13); }
    best.slice(1, 5).forEach((s, i) => { const x = 174 + (i % 2) * 78, y = 68 + (i >> 1) * 88; pic(s, x, y, 72, 55); const t = T(x + 36, y + 57, s.a, 12, { oy: 0 }); P.fit(t, 74, 26, 12); });
    // small things seen on the way
    const seen = P.extras.filter(q => q.key).sort((a, b) => (a.kind === 'three') - (b.kind === 'three')); if (seen.length) { pic(seen[0], 14, 220, 38, 29); P.fit(T(58, 220, 'Also seen: ' + seen[0].say.replace(/!$/, ''), 12, { ox: 0, oy: 0, align: 'left' }), 104, 28, 12); }
    const go = P.text(428, 258, 'SPACE: go on', 13, GOLD).setStroke('#120a18', 4); P.hud.add([g, go]); P.goOn = go; P.tween({ targets: g, y: 135, duration: 620, ease: 'Cubic.easeOut' }); sfx.play('win');
  },

  // ---------- everything moves by its depth ----------
  draw(P, dt) { this.view(P, dt); },
  view(P, dt) {
    const S = P.S, t = P.t + 10, n = P.place, k = 1 - Math.exp(-8 * dt), wantX = clamp(P.ax - 240, 0, WW - 480), wantY = clamp(P.ay - 158, 0, WH - 270);
    if (P.dark >= 1 || !dt) { P.camX = wantX; P.camY = wantY; } else { P.camX += (wantX - P.camX) * k; P.camY += (wantY - P.camY) * k; }
    if (P.mode !== 'leave' && P.mode !== 'front') P.dark = Math.max(0, P.dark - dt * 1.8); P.black.setAlpha(P.mode === 'front' ? 0.55 : P.dark);
    const cx = snap(P.camX, 1), cy = snap(P.camY, 1), slide = (im, f, x, y) => im.setPosition(cx - snap(cx * f, 1) + x, cy - snap(cy * f, 1) + y);
    P.sky.setPosition(0, snap(-cy * 0.08, 1)); slide(P.farIm, FAR.f, 0, 50); slide(P.midIm, MID.f, 0, -4 + 0); P.birds.forEach(b => { slide(b.im, 0.12, ((b.k * 210 + t * (9 + b.k * 2)) % 620) - 40, 62 + b.k * 15 + Math.sin(t * 0.7 + b.k) * 5); b.im.setTexture('pr_fly' + (Math.floor(t * 3.5 + b.k * 1.3) % 2)); });
    P.front.forEach(f => { const x = f.i * 218 - 20 - cx * 1.28; f.im.setPosition(cx + snap(x, 1), cy + 290 + snap((50 - cy) * 0.5, 1)).setVisible(x > -210 && x < 480); });
    // small life
    P.poles.forEach((im, i) => im.setTexture(`pr_flag_${im.n}${Math.floor(t * 7 + i * 2) % 6}`)); if (P.fount.visible) P.spray.setTexture('pr_spray' + Math.floor(t * 9) % 4);
    P.glints.forEach(g => { const w = Math.floor(t * 0.7 + g.k * 0.37), a = Math.sin(((t * 0.7 + g.k * 0.37) % 1) * Math.PI); g.im.setVisible(n < 2).setAlpha(a * 0.9); const r = Math.abs(Math.sin(w * 12.9 + g.k * 78.2) * 43758.5) % 1, q = Math.abs(Math.sin(w * 3.7 + g.k * 9.1) * 1758.5) % 1; if (n === 0) g.im.setPosition(230 + r * 590, 230 + q * 16); else slide(g.im, FAR.f, 20 + r * 300, 150 + q * 40); });
    for (const f of P.folk) {
      if (f.walk) { const w = f.walk; if ((w.rest = (w.rest || 0) - dt) <= 0) { f.x += w.d * 24 * dt; if ((w.d > 0 && f.x > w.b) || (w.d < 0 && f.x < w.a)) { w.d *= -1; w.rest = 2.5; } } f.im.setTexture(`pr_p_${f.n}${w.rest > 0 ? 0 : [0, 1, 0, 2][Math.floor(t * 4.6) % 4]}`).setFlipX(w.d < 0); } else f.im.setTexture(`pr_p_${f.n}0`).setFlipX(Math.sin(t * 0.23 + f.i * 2.1) > 0.55);
      f.im.setPosition(Math.round(f.x), f.y + 2).setScale(1, f.walk ? 1 : 1 + Math.sin(t * 1.7 + f.i) * 0.008); f.sh.setPosition(f.x, f.y);
    }
    P.small.forEach(s => {
      if (!s.kind) return; if (s.kind === 'cat') s.im.setTexture('pr_cat' + (Math.sin(t * 0.9) > 0.3 ? 1 : 0)); if (s.kind === 'snowman') s.im.setTexture('pr_snowman' + (Math.floor(t * 2) % 2));
      if (s.kind === 'ducks') { s.x = s.x0 + Math.sin(t * 0.11) * 52; s.im.setX(Math.round(s.x)).setTexture('pr_ducks' + (Math.floor(t * 4) % 2)).setFlipX(Math.cos(t * 0.11) > 0); } if (s.kind === 'squir') s.im.setTexture('pr_squir' + (Math.sin(t * 5) > 0.2 && Math.sin(t * 0.8) > 0 ? 1 : 0));
      if (s.kind === 'gull') { if (s.fly) { const a = P.t - s.fly; s.im.setTexture('pr_fly' + Math.floor(t * 8) % 2).setPosition(s.x + a * 60, s.y - 10 - a * 46).setVisible(a < 4); } else s.im.setTexture('pr_gull' + (Math.sin(t * 1.3) > 0.6 ? 1 : 0)); }
    });
    P.bits.forEach(b => { const on = n === 1 || b.k < (n ? 9 : 14); b.im.setVisible(on); if (!on) return; b.y += b.s * dt * (n === 2 ? 0.25 : 1); b.x += Math.sin(t * 1.3 + b.k) * 14 * dt - (n === 1 ? 9 : 5) * dt; if (b.y > 276) { b.y = -6; b.x = Math.random() * 500; } const x = (((b.x - cx * 1.1) % 500) + 500) % 500 - 10; b.im.setPosition(cx + x, cy + b.y + (n === 2 ? Math.sin(t * 2 + b.k * 3) * 6 : 0)).setTint(n === 1 ? 0xffffff : n ? [0xfff6c0, 0xffffff, 0xffd0e0][b.k % 3] : [0xe08a34, 0xc8642c, 0xf0b850][b.k % 3]).setScale(n === 0 ? 2 : b.k % 3 ? 1 : 2, n === 0 ? (Math.sin(t * 4 + b.k) > 0 ? 1 : 2) : b.k % 3 ? 1 : 2); });
    this.sights(P, dt, t, cx, cy, S);
  },
  // the exhibits, the glow, the frame and the desk
  sights(P, dt, t, cx, cy) {
    for (const s of P.slots) { s.im.setScale(Math.max(0.02, s.w), 1); s.t.setScale(Math.max(0.02, s.w), 1); }
    const good = P.slots[P.good], glow = good && P.dark < 0.5 && ((P.mode === 'ask' && P.hint) || (P.mode === 'show' && !P.okNow)), z = 0.5 + 0.5 * Math.sin(t * 3.4), shy = P.hideAll; P.fx.visible = P.hud.visible = !shy; P.halo.setVisible(!!glow && !shy); P.arrow.setVisible(!!glow && !shy);
    if (glow) { P.halo.setPosition(good.x, good.y - 54).setAlpha(0.6 + z * 0.4).setTint(P.mode === 'show' ? 0x90ff90 : 0xffffff); P.halo.sy = good.y - 0.5; P.arrow.setPosition(good.x, good.y - 116 - z * 5); }
    const off = glow ? good.x - cx : 240, side = off < -20 ? -1 : off > 500 ? 1 : 0; P.edge.setVisible(!!side && !shy).setPosition(side < 0 ? 16 - z * 4 : 464 + z * 4, 140).setFlipX(side < 0);
    const live = P.mode === 'ask' || P.mode === 'show' || P.mode === 'arrive', fx = snap(P.ax, 1), fy = snap(P.ay, 1), h = P.see && (P.see.q || P.see.s.item) ? P.see : null; P.dim.setVisible(live && !shy).setPosition(fx, fy); P.frameIm.setVisible(live && !shy).setPosition(fx, fy).setTint(h ? (h.d < 15 ? 0x9affa0 : 0xffd75e) : 0xffffff);
    // the gull: it lands on the frame, rides along and leaves when the flash goes off
    { const g = P.guest, a = P.guestAt ? P.t - P.guestAt : -1, gone = P.guestGo ? P.t - P.guestGo : a > 14 ? a - 14 : 0; g.setVisible(a > 0 && gone < 2.5 && !shy && P.place === 1); if (g.visible) { const land = clamp(1 - a / 1.1, 0, 1), fly = land > 0 || gone > 0; g.setTexture(fly ? 'pr_fly' + Math.floor(t * 9) % 2 : 'pr_gull' + (Math.sin(t * 2.2) > 0.5 ? 1 : 0)).setPosition(fx + 34 + land * 190 - gone * 120, fy - FRH / 2 + 1 - land * 90 - gone * 70); } }
    P.flash = Math.max(0, P.flash - dt * 3.4); P.white.setAlpha(shy ? 0 : P.flash * P.flash * 0.7); P.pop.setVisible(P.flash > 0.2 && !shy).setPosition(P.camIm.x + 28, P.camIm.y - 20).setAlpha(P.flash);
    const down = P.note.visible ? 60 : 0; P.camDown = (P.camDown || 0) + (down - (P.camDown || 0)) * Math.min(1, dt * 9); P.camIm.setPosition(438 - Math.round(P.vx * 0.012), 254 + P.camDown + Math.round(Math.sin(t * 1.4) * 1.2) + P.flash * 4); P.film.setPosition(P.camIm.x - 30, P.camIm.y + 6).setText(`${Math.min(P.k || 1, TOTAL)}/${TOTAL}`);
    P.map.setVisible(live && !P.note.visible); P.dots.forEach((d, i) => { const s = P.slots[i]; d.setPosition((s.x / WW - 0.5) * 124, 0).setFillStyle(glow && i === P.good ? 0xffd75e : 0xfff4d8); }); P.here.setX((P.ax / WW - 0.5) * 124);
    P.print.visible = P.print.visible && P.mode === 'show';
  },

  over: P => !!P.home || (P.page && P.t > P.pageAt + 40) || P.t > 900,
  passed: (P, me) => { if (P.page) { P.goOn.setVisible(false); } P.sky.setTexture('pr_title').setPosition(0, 0); return me.pts >= NEED; },
  stars: (P, me) => (me.pts >= NEED + 2 ? 3 : me.pts >= NEED + 1 ? 2 : 1),
};
