// Castle Climb (chapter 16). A race up the outside of a great white castle above Edo. Each
// floor asks what happened next in a story, and three banners hang over the roof with events.
// Jump into the one that comes next: it unrolls and its rail holds you, so that one more
// jump takes you to the next roof. A wrong one snaps shut, and you wait a moment.
//
// Every story is climbed twice: first with the right banner glowing, then without, with the
// banners shuffled. That is the principle of Deck in teach.js, kept in the order of the story.
//
// Everybody has their own banners, so copying a friend does not help. Each computer decides
// about its own player, and only tells the others which banner opened. The wind follows P.t.
import { GOLD, GOOD, BAD, CREAM, INK } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { snap } from '../../core/pixel.js';
import { clamp } from '../../core/util.js';
import { faceKey } from '../../core/skin.js';
import { FH, TOP, GROUND, WH, CX, HW, SLOTS, RAIL, LAND_Y, lv, surfY, skyY, titleTex, pageTex } from './castle-art.js';

const TIME = 95, NEED = 6;
const RUN = 142, GRAV = 900, JUMP = 346, COYOTE = 0.1, BUFFER = 0.14;           // one jump is 66 high: enough for the rail or from there for the roof
const HALF = 49, BOX = [76, 36];                                                // a banner: half its width, and its top and bottom above the roof
const STORIES = ['Japan is united', 'Japan closes its doors'];                  // the other two stories of the spec belong to China and Portugal
const GUST = [27, 61], WARN = 2.4, BLOW = 3;                                    // the wind: when, how long you are warned, how long it blows
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const year = s => +(/\d{4}/.exec(s.why) || [0])[0];

// Three events for the step that comes next: the right one and two others of the same story.
// Late in a story few are left, so events of the other story fill in, but never one that
// happened in between, because that would be a second right answer.
export function choices(story, k, other, rnd) {
  const from = year(story.steps[k - 1]), to = year(story.steps[k]);
  const pool = [...mix(story.steps.slice(k + 1), rnd), ...mix(other.steps.filter(s => { const y = year(s); return y < from || y > to; }), rnd)];
  return mix([story.steps[k], ...pool.slice(0, 2)], rnd);
}

export const castle = {
  id: 'castle', name: 'Castle Climb', line: 'What happened next in the story?',
  how: [['Arrows', 'Run left and right'], ['SPACE', 'Jump into the banner that comes next']],
  goal: { text: `${NEED} right without the glow` },
  quietNames: true, endWord: 'The gong!',
  sky: titleTex, picture: pageTex,

  build(P) {
    const S = P.S, put = (box, key, x, y, ox = 0.5, oy = 0.5) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); box.add(i); return i; };
    P.back = S.add.container(0, 0); P.view.addAt(P.back, P.view.getIndex(P.world)); P.sky.setVisible(false);
    P.skyIm = put(P.back, 'cas_sky', 0, 0, 0, 0); P.land = put(P.back, 'cas_land', 0, LAND_Y, 0, 0);
    P.drift = [[60, 0.16, 330], [420, 0.22, 640], [20, 0.3, 1010], [455, 0.2, 1240], [70, 0.24, 1500]].map(([x, v, y], i) => { const im = put(P.back, 'cas_cloud', x, 0).setAlpha(0.85).setFlipX(i % 2 === 1); return { im, x, v: 3 + i, y }; });
    P.flock = [0, 1, 2, 3, 4].map(i => { const im = put(P.back, 'cas_bird0', -20, 0); return { im, i }; });
    put(P.floor, 'cas_castle', 0, 0, 0, 0);
    // small life: koi, flags, lanterns, cats, guards
    P.koi = [0, 1, 2, 3].map(i => ({ im: put(P.floor, 'cas_koi0', 0, 0), i }));
    P.flags = [[1, -1], [1, 1], [4, -1], [6, 1], [9, -1], [12, 1], [14, -1]].map(([l, s], i) => { const x = CX + s * (HW(l) - 17); return { im: put(P.floor, 'cas_flag0', x, surfY(l, x) + 2, s < 0 ? 0.9 : 0.1, 1).setFlipX(s < 0), i }; });
    P.lamps = []; for (let l = 1; l <= TOP; l++) for (const s of l % 2 ? [-1, 1] : [-0.98, 0.98]) { const x = CX + s * (HW(l) - 9), y = lv(l) + 6; const halo = l > 9 ? put(P.floor, 'cas_halo', x, y + 9).setBlendMode('ADD') : null; P.lamps.push({ im: put(P.floor, 'cas_lamp', x, y, 0.5, 0), halo, l }); }
    P.cats = [[2, 0.5], [5, -0.62], [8, 0.1], [11, 0.66], [15, -0.5]].map(([l, u], i) => { const x = CX + u * HW(l); return { im: put(P.floor, 'cas_cat0', x, surfY(l, x) + 1, 0.5, 1).setFlipX(i % 2 === 1), l, x, y: surfY(l, x) + 1, hop: 0, i }; });
    P.folk = [[0, 178, 'cas_p0'], [0, 404, 'cas_p0'], [0, 24, 'cas_p1'], [3, CX - 150, 'cas_p2'], [7, CX + 144, 'cas_p0'], [10, CX - 136, 'cas_p1'], [13, CX + 130, 'cas_p0'], [16, CX - 104, 'cas_p1'], [16, CX + 106, 'cas_p2']].map(([l, x, key], i) => ({ im: put(P.floor, key, x, surfY(l, x) - 3, 0.5, 1).setFlipX(x > CX), y: surfY(l, x) - 3, i, l }));
    // the open rails of all players, then my own three banners
    P.rails = Array.from({ length: 8 }, () => put(P.floor, 'cas_rail', 0, 0, 0.5, 0).setVisible(false));
    P.bans = SLOTS.map((x, i) => {
      const c = S.add.container(x, 0), glow = S.add.image(0, 20, 'cas_glow').setBlendMode('ADD'), im = S.add.image(0, 20, 'cas_ban' + i), ring = S.add.image(0, 21, 'cas_ring'), t = P.text(0, 21, '', 14, '#2a1828');
      c.add([glow, im, ring, t]); P.floor.add(c); return { c, glow, ring, t, i, open: 0 };
    });
    P.petals = S.add.tileSprite(0, 0, 480, 270, 'cas_petals').setOrigin(0).setAlpha(0.75); P.hud.addAt(P.petals, 0);
    P.gale = S.add.tileSprite(0, 0, 480, 270, 'cas_gust').setOrigin(0).setAlpha(0); P.hud.addAt(P.gale, 1);
    // the story so far, on a scroll beside the castle
    P.paper = S.add.image(0, 0, 'cas_scroll').setOrigin(0); P.rod = S.add.image(0, 0, 'cas_rod').setOrigin(0); P.long = P.rollTo = 30;
    P.roll = S.add.container(0, 47, [P.paper, P.rod]); P.hud.add(P.roll);
    P.rows = [0, 1, 2, 3, 4].map(i => { const n = P.text(11, 0, String(i + 1), 12, '#b8303a'), t = P.text(19, 0, '', 12, INK, { ox: 0, oy: 0, align: 'left', wrap: 80 }); t.setLineSpacing(-4); P.roll.add([n, t]); return { n, t }; });
    // the why, on a strip under the feet, so that the banners and the next roof stay in view
    P.note = S.add.container(292, 239, [S.add.image(0, 0, 'cas_note'), P.text(0, 0, '', 14, INK)]).setVisible(false); P.hud.add(P.note);
    // how high everybody is
    P.hud.add([S.add.rectangle(474, 66, 4, 182, 0x120a18, 0.6).setOrigin(0.5, 0), S.add.rectangle(474, 67, 2, 180, 0xffe9a8, 0.8).setOrigin(0.5, 0)]);

    const st = STORIES.map(t => P.facts.chains.find(c => c.title === t)).filter(Boolean); P.stories = st;
    P.players.forEach((p, i) => {
      // sixteen floors: story one with the glow, without, then story two the same way
      p.plan = []; st.forEach((s, a) => [true, false].forEach(hint => { let last = -1; for (let k = 1; k < 5; k++) { let set; do set = choices(s, k, st[1 - a] || s, P.rnd); while (set.indexOf(s.steps[k]) === last && P.rnd() < 0.7); last = set.indexOf(s.steps[k]); p.plan.push({ s, k, hint, set, good: last }); } }));
      Object.assign(p, { x: [232, 272, 312, 352][i], y: GROUND, lv: 0, q: 0, open: [], right: 0, wrong: 0, tries: 0, lock: 0, on: true, air: false, buf: 0, coy: 0, sq: 0, dir: i < 2 ? 0 : 4, pace: 0.82 + P.rnd() * 0.05, skill: 0.6, read: 1 + P.rnd(), done: 0 });
      p.pin = S.add.image(474, 0, faceKey(S, p.cls, p.tone)).setDisplaySize(p.me ? 15 : 11, p.me ? 15 : 11); P.hud.add(p.pin);
    });
    if (P.me.pin) P.hud.bringToTop(P.me.pin);
    mix([0.66, 0.56, 0.46], P.rnd).forEach((k, i) => { const b = P.players.filter(p => p.bot)[i]; if (b) b.skill = k; });      // one good rival, one fair, one poor
    P.gusts = GUST.map(t => ({ t: t + P.rnd() * 4, d: P.rnd() < 0.5 ? 1 : -1 }));
    P.passText.setText(`0/${NEED}`); P.camY = WH - 270; P.wind = 0; P.noteT = 0;
    this.scroll(P); this.hang(P);
  },

  // ---------- the question ----------
  ask(P) {
    const me = P.me, q = me.plan[me.q];
    if (P.t < me.lock) return;
    if (!q) { P.ask('', 'You reached the top!', GOLD); return; }
    P.ask(q.s.title + '. What came after', q.s.steps[q.k - 1].t + '?', GOLD, true);
  },
  // Hang up the three banners of my floor, and write the steps found so far on the scroll.
  hang(P) {
    const me = P.me, q = me.plan[me.q]; P.hungFor = me.q + '/' + me.tries;
    const past = q || { ...me.plan[TOP - 1], k: 5 };
    let y = 9; P.rows.forEach((r, i) => { const has = i < past.k; r.t.setText(has ? past.s.steps[i].t : i === past.k ? '?' : ''); r.n.setVisible(i <= past.k); r.t.setY(y); r.n.setY(y + 7); if (i <= past.k && i < 5) y += Math.max(13, r.t.height) + 1; }); P.rollTo = y + 2;
    P.bans.forEach((b, i) => {
      b.c.setVisible(!!q); if (!q) return;
      b.c.setPosition(SLOTS[i], lv(me.q) - BOX[0]).setScale(1, 0.1); b.open = 0; b.shut = false;
      b.t.setText(q.set[i].t); P.fit(b.t, 90, 30, 14);
      b.lit = (q.hint || me.tries > 0) && i === q.good; b.glow.setVisible(b.lit); b.ring.setVisible(b.lit);
    });
  },
  why(P, s, good, secs) {
    const t = P.note.list[1]; t.setText(s).setColor(good ? '#1f5a34' : '#8a2434'); t.setWordWrapWidth(0); let z = 14; t.setFontSize(z); while (t.width > 362 && z > 12) t.setFontSize(--z);      // one line if it can be, else two
    if (t.width > 362) P.fit(t, 340, 25, 14);
    P.note.setVisible(true).setScale(1, 0.4); P.noteT = P.t + secs; P.tween({ targets: P.note, scaleY: 1, duration: 160 });
  },
  // A player jumps into a banner. Only the computer that owns the player gets here.
  touch(P, p, i) {
    const f = p.q, q = p.plan[f], ok = i === q.good, step = q.s.steps[q.k];
    P.tell(p, 'a', f, i, ok ? 1 : 0); this.show(P, p, f, i, ok);
    if (!ok) {
      p.wrong++; p.tries++; p.lock = P.t + 2.3; p.vy = 60; p.vx = 0; p.stun = 0.5; p.goal = null; p.read = p.lock + 0.5 + Math.random() * 0.8;
      if (p.me) { sfx.play('bad'); P.ask('', 'Not yet! First: ' + step.t, BAD); this.why(P, step.why, false, 5); P.remember(step.why); P.bans.forEach(b => { b.shut = true; }); }
      return;
    }
    const first = !p.tries;
    if (first && !q.hint) p.right++;
    const n = !first ? 3 : q.hint ? 5 : 10;
    p.pts = p.right; p.score += n; p.open[f] = i; p.q++; p.tries = 0; p.goal = null;
    p.read = P.t + 3 + Math.random() * 1.8;
    if (p.me) {
      P.float(SLOTS[i], lv(f) - 84, first && !q.hint ? '+10  Yes!' : '+' + n, first ? GOLD : CREAM, 15); sfx.play('drum'); sfx.play(q.hint ? 'ok' : 'find');
      const end = q.k === 4 && !q.hint; this.why(P, step.why + (end ? ' ' + q.s.after : ''), true, end ? 6 : 4.5);
      if (p.tries === 0 && first && !q.hint) P.passText.setText(`${p.right}/${NEED}`).setColor(p.right >= NEED ? GOOD : GOLD);
      // a new climb begins with the first event given: tell what it was
      const nx = p.plan[p.q]; if (nx && nx.k === 1) P.shout(nx.hint ? 'A new story!' : 'Again, with no glow!', GOLD, 96, 15);
    }
  },
  // What everybody sees of an answer: smaller for the others, to keep it calm.
  show(P, p, f, i, ok) {
    const x = SLOTS[i], y = lv(f) - 54; p.lastOpen = ok ? [f, i] : p.lastOpen;
    if (Math.abs(y - P.camY - 135) > 170) return;
    if (ok) { P.puff(x, y, 0xffe48a, p.me ? 16 : 6, 110, 'pt_star', 0.8, 70); if (p.me) P.puff(x, y, 0xffa8c8, 12, 90, 'pt_px', 1, 60); } else P.puff(x, y, 0xb8a8c8, p.me ? 9 : 4, 50, 'pt_puff', 0.4, 0);
  },

  step(P, dt) {
    const left = TIME - P.t, me = P.me;
    P.bar.scaleX = clamp(left / TIME, 0, 1); P.bar.setFillStyle(left < 15 ? 0xff6a5a : 0xffd75e);
    if (!P.told) { P.told = true; const s = me.plan[0].s; this.why(P, 'The story begins. ' + s.steps[0].why, true, 6); }
    if (P.hungFor !== me.q + '/' + me.tries && P.t >= me.lock) {
      const q = me.plan[me.q]; this.hang(P);
      if (q && q.k === 1 && q.hint && me.q && !me.tries) P.next = { t: P.t + 3.2, s: 'The story begins. ' + q.s.steps[0].why };
    }
    if (P.next && P.t > P.next.t) { if (me.q % 8 < 2) this.why(P, P.next.s, true, 5); P.next = null; }
    this.ask(P);
    if (P.note.visible && P.t > P.noteT) P.note.setVisible(false);
    // the wind: petals stream past first, then it pushes everybody a little
    let w = 0; for (const g of P.gusts) { const k = P.t - g.t; if (k > -WARN && !g.said) { g.said = true; P.shout(g.d > 0 ? 'Wind!  >>>' : '<<<  Wind!', '#ffd0e0', 100, 15); sfx.play('whoosh'); } if (k > -WARN && k < BLOW) w = g.d * (k < 0 ? 0.3 + 0.2 * (k + WARN) / WARN : 1); }
    P.wind += (w - P.wind) * Math.min(1, dt * 3);
  },

  // ---------- running and jumping ----------
  act(P, p) { p.buf = BUFFER; },
  move(P, p, dt) {
    for (const k of ['stun', 'buf', 'coy']) if (p[k] > 0) p[k] -= dt;
    const up = p.iy < 0; if (up && !p.wasUp) p.buf = BUFFER; p.wasUp = up;
    if (P.t < 0) { p.mv = false; return; }
    for (let left = dt; left > 0.0001; left -= 0.0125) this.slide(P, p, Math.min(left, 0.0125));      // short steps, so a slow computer falls through nothing
    if (p.ix) p.dir = p.ix > 0 ? 0 : 4;
    p.mv = p.on && Math.abs(p.vx) > 24;
    if (p.mv && Math.random() < dt * 7) P.puff(p.x, p.y - 1, 0xe8e0f0, 1, 12, 'pt_px', 0.35, 0);
  },
  slide(P, p, dt) {
    const sp = RUN * (p.bot ? p.pace : 1), ix = p.stun > 0 ? 0 : p.ix;
    p.vx += (ix * sp - p.vx) * (1 - Math.exp(-(p.on ? 18 : 12) * dt));
    if (p.buf > 0 && p.stun <= 0 && (p.on || p.coy > 0)) { p.vy = -JUMP; p.on = false; p.coy = 0; p.buf = 0; p.sq = -0.2; P.puff(p.x, p.y, 0xf0e8f8, 3, 24, 'pt_puff', 0.3, 0); if (p.me) sfx.play('tick'); }
    const push = Math.abs(P.wind) > 0.6 ? P.wind * 44 : 0, oy = p.y;
    // nobody can leave the castle: past the end of a roof there is always the wider one below
    const w = HW(Math.max(0, p.lv - 1)) - (p.lv > 1 ? 5 : 0); p.x = clamp(p.x + (p.vx + push) * dt, Math.max(8, CX - w), Math.min(466, CX + w));
    if (p.on) { const s = this.under(p, p.x, p.y - 9, p.y + 9); if (s) { p.y = s.y; return; } p.on = false; p.vy = 0; p.coy = COYOTE; }
    p.vy = Math.min(360, p.vy + GRAV * (p.vy > 0 ? 1.15 : 1) * dt); p.y += p.vy * dt;
    if (p.vy < -90) return;
    // land from above, or be lifted over an edge missed by a hair
    const s = this.under(p, p.x, p.vy >= 0 ? oy - 2 : p.y - 8, p.y);
    if (s) { if (p.vy > 90) { p.sq = Math.min(0.28, p.vy / 1200); P.puff(p.x, s.y, 0xf0e8f8, 3, 24, 'pt_puff', 0.3, 0); } p.y = s.y; p.vy = 0; p.on = true; p.rail = s.rail; if (!s.rail) p.lv = s.l; }
    else if (p.y > GROUND) { p.y = GROUND; p.vy = 0; p.on = true; p.lv = 0; }
  },
  // Something to stand on at x between two heights: a roof already earned, or an open rail.
  under(p, x, a, b) {
    for (let l = clamp(Math.floor((GROUND - b) / FH), 0, TOP), n = Math.min(TOP, l + 2, p.q); l <= n; l++) {
      if (Math.abs(x - CX) <= HW(l) + 3) { const y = surfY(l, x); if (y >= a && y <= b) return { y, l }; }
      if (p.open[l] != null && Math.abs(x - SLOTS[p.open[l]]) < HALF + 2) { const y = lv(l) - RAIL; if (y >= a && y <= b) return { y, l, rail: true }; }
    }
    return null;
  },

  mine(P, p, dt) {
    // jumping up into a banner is the answer. The head counts, so walking under one is safe
    if (!p.on && p.vy < 40 && p.lv === p.q && p.q < TOP && P.t >= p.lock && p.stun <= 0) {
      const h = lv(p.q) - p.y; if (h > 9 && h < 70) { const i = SLOTS.findIndex(x => Math.abs(p.x - x) < HALF - 2); if (i >= 0 && !(p.me && P.bans[i].open < 0.5)) this.touch(P, p, i); }
    }
    if (p.on && !p.rail && p.lv === TOP && !p.done) {
      p.done = Math.max(1, Math.round(P.t)); const n = 10 + Math.max(0, Math.round((TIME - P.t) / 3)); p.score += n;
      if (p.me) { P.float(p.x, p.y - 44, '+' + n + ' The top!', GOLD, 16); sfx.play('win'); for (let i = 0; i < 4; i++) P.puff(CX - 90 + i * 60, lv(TOP) - 70, [0xffd75e, 0xffa8c8, 0xfff0f8][i % 3], 9, 110, 'pt_star', 1.4, 50); }
    }
    // people push each other aside, and a head is something to bounce on
    for (const o of P.players) {
      if (o === p || o.gone || p.stun > 0) continue;
      const dx = p.x - o.x, dy = p.y - o.y;
      if (Math.abs(dx) < 13 && Math.abs(dy) < 17) p.x = clamp(p.x + (dx || (p.i < o.i ? -1 : 1)) / (Math.abs(dx) || 1) * 78 * dt, 12, 466);
      if (!p.on && p.vy > 70 && Math.abs(dx) < 12 && dy < -20 && dy > -34) { p.vy = -215; p.vx += (dx < 0 ? -1 : 1) * 90; p.sq = -0.2; o.sq = 0.24; P.puff(p.x, p.y, 0xfff2b0, 4, 50, 'pt_star', 0.3, 0); if (p.me) sfx.play('pickup'); }
    }
  },
  event(P, p, type, a) { if (type === 'a') this.show(P, p, a[0], a[1], !!a[2]); },
  pack: p => [p.right, p.wrong, p.q, p.lastOpen ? p.lastOpen[0] : -1, p.lastOpen ? p.lastOpen[1] : 0, p.done, p.on ? 1 : 0],
  unpack(P, p, [r, w, q, f, i, d, on]) { p.right = r; p.wrong = w; p.q = q; p.lastOpen = f < 0 ? null : [f, i]; p.done = d; p.on = !!on; },

  // ---------- every frame ----------
  scroll(P) {
    const c = snap(P.camY, 1), q = c / (WH - 270); P.skyIm.setY(snap(skyY(c), 1)); P.land.setY(Math.round(LAND_Y + (1 - q) * 44));
    if (P.hour !== (P.hour = Math.round(q * 40))) { const k = 1 - P.hour / 40, mixN = (a, b, t) => [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s), 0), S = [0xffd8d0, 0xffffff, 0xffffff, 0xffe0a8, 0xb878a8, 0x7a5a9c], i = Math.min(4, Math.floor(k * 5)); P.land.setTint(mixN(S[i], S[i + 1], k * 5 - i)); }
  },
  look(P, p) {
    if (p.fx == null) p.fx = p.x;
    if (!P.owns(p)) p.lv = clamp(Math.round((GROUND - p.y - 10) / FH), 0, TOP);
  },
  draw(P, dt) {
    const t = P.t + 9, me = P.me, to = clamp((me.on && !me.rail ? me.y : Math.min(me.y + 30, lv(me.lv))) - 202, -4, WH - 270);
    P.camY += (to - P.camY) * Math.min(1, dt * 4.5); this.scroll(P);
    P.long += (P.rollTo - P.long) * Math.min(1, dt * 8); P.paper.setCrop(0, 0, 104, Math.round(P.long)); P.rod.setY(Math.round(P.long) - 2);
    const c = P.camY, seen = y => y > c - 40 && y < c + 330;
    for (const p of P.players) {
      p.sq += -p.sq * Math.min(1, dt * 11); if (!p.gone) { if (p !== me && P.t > 0 && Math.abs(p.y - lv(me.q) + 40) < 62 && !p.on) p.img.setAlpha(0.5);      // nobody hides the words on my banners
        p.img.setScale(1 - p.sq * 0.8, 1 + p.sq * -1); if (!p.on && p.sheet && P.t > 0) p.img.setFrame((p.dir === 4 ? 4 : 0) * 5 + 2); }
      // the shadow stays on whatever is below
      const l = clamp(Math.floor((GROUND - p.y + 3) / FH), 0, TOP), y = p.on ? p.y : surfY(l, p.x), sh = Math.max(0.4, 1 - (y - p.y) / 130); p.sh.setPosition(snap(p.x, 1), snap(y, 1)).setScale(sh);
      p.pin.setY(244 - clamp((GROUND - p.y) / (TOP * FH), 0, 1) * 174).setVisible(!p.gone);
    }
    if (me.mark) me.mark.setVisible(P.t < 0);
    // rails: mine on this floor and the one below, and whatever the others stand on
    let n = 0; const rail = (f, i, a) => { const im = P.rails[n++]; if (im) im.setVisible(true).setPosition(SLOTS[i], lv(f) - RAIL).setAlpha(a); };
    for (let f = Math.max(0, me.q - 3); f < me.q; f++) if (me.open[f] != null) rail(f, me.open[f], 1);
    for (const p of P.players) if (p !== me && !p.gone && p.lastOpen && p.on && Math.abs(p.y - lv(p.lastOpen[0]) + RAIL) < 4 && me.open[p.lastOpen[0]] !== p.lastOpen[1] && seen(lv(p.lastOpen[0]))) rail(p.lastOpen[0], p.lastOpen[1], 0.8);
    for (; n < P.rails.length; n++) P.rails[n].setVisible(false);
    P.bans.forEach((b, i) => {
      b.open += ((b.shut ? 0.1 : 1) - b.open) * Math.min(1, dt * (b.shut ? 16 : 9)); b.c.setScale(1, Math.max(0.12, b.open)); b.c.setAngle(P.wind * -2.5 + Math.sin(t * 1.4 + i * 2) * 0.5);
      if (b.lit) { const a = 0.6 + 0.4 * Math.sin(t * 5); b.glow.setAlpha(a); b.ring.setAlpha(0.7 + a * 0.3); }
    });
    P.petals.tilePositionX -= dt * (7 + P.wind * 160); P.petals.tilePositionY = -t * 13 + c * 0.7;
    P.gale.setAlpha(Math.min(0.85, Math.abs(P.wind) * 0.9)).setVisible(Math.abs(P.wind) > 0.03); P.gale.tilePositionX -= dt * Math.sign(P.wind) * 330; P.gale.tilePositionY = c * 0.7 - t * 20;
    for (const d of P.drift) d.im.setPosition(((d.x + t * d.v + 90) % 660) - 90, Math.round((d.y - c) * 0.42 + 120));
    const fly = (t * 34) % 900; for (const b of P.flock) b.im.setTexture('cas_bird' + (Math.floor(t * 6 + b.i) % 2)).setPosition(fly - 60 - Math.abs(b.i - 2) * 15, 96 + (b.i - 2) * 9 + Math.sin(t * 2 + b.i) * 3);
    if (c > WH - 400) P.koi.forEach(k => { const a = t * (0.16 + k.i * 0.05) + k.i * 1.7; k.im.setTexture('cas_koi' + (Math.floor(t * 4 + k.i) % 2)).setPosition(Math.round(240 + Math.sin(a) * (190 - k.i * 20)), GROUND + 34 + k.i * 7).setFlipX(Math.cos(a) < 0); });
    for (const f of P.flags) if (seen(f.im.y)) f.im.setTexture('cas_flag' + Math.floor(t * (4 + Math.abs(P.wind) * 8) + f.i) % 3);
    for (const q of P.lamps) if (seen(q.im.y)) { q.im.setAngle(Math.sin(t * 1.7 + q.l) * 3 - P.wind * 14); if (q.halo) q.halo.setAlpha(0.8 + Math.sin(t * 3 + q.l) * 0.12); }
    for (const q of P.cats) if (seen(q.y)) {
      // a cat hops out of the way of whoever runs by
      if (q.hop <= 0 && P.players.some(p => p.on && Math.abs(p.y - q.y) < 14 && Math.abs(p.x - q.x) < 20 && Math.abs(p.vx) > 40)) { q.hop = 0.5; const d = q.x > CX ? -1 : 1; q.go = clamp(q.x + (Math.random() < 0.5 ? d : -d) * 46, CX - HW(q.l) + 30, CX + HW(q.l) - 30); q.im.setFlipX(q.go < q.x); }
      if (q.hop > 0) { q.hop -= dt; q.x += (q.go - q.x) * Math.min(1, dt * 7); }
      q.im.setTexture('cas_cat' + (Math.floor(t * 1.5 + q.i) % 2)).setPosition(Math.round(q.x), Math.round(surfY(q.l, q.x) + 1 - Math.max(0, Math.sin(q.hop * 2 * Math.PI)) * 13));
    }
    for (const q of P.folk) if (seen(q.y)) q.im.setY(q.y - (Math.sin(t * 1.8 + q.i * 2) > 0.7 ? 1 : 0));
  },

  // ---------- rivals ----------
  bot(P, p) {
    if (p.done) { p.ix = 0; return; }
    const go = (x, d) => { const dx = x - p.x; p.ix = Math.abs(dx) < d ? 0 : Math.sign(dx); return !p.ix; }, hop = () => { if (p.on && p.buf <= 0) this.act(P, p); };
    if (p.rail) { const i = p.open[p.lv]; if (i != null && go(SLOTS[i] + (p.i - 1.5) * 8, 12) && P.t > (p.wait || 0)) hop(); return; }
    if (p.lv < p.q) { const i = p.open[p.lv]; if (go(SLOTS[i], 24) || !p.on) { hop(); p.wait = P.t + 0.35 + Math.random() * 0.3; } return; }
    const q = p.plan[p.q]; if (!q || P.t < p.lock) return;
    if (P.t < p.read) { if (p.at !== p.q) { p.at = p.q; p.idle = clamp(p.x + (Math.random() - 0.5) * 120, CX - 120, CX + 120); } if (p.on) go(p.idle, 6); return; }
    if (!p.goal) p.goal = { i: q.hint || p.tries || Math.random() < p.skill ? q.good : (q.good + 1 + Math.floor(Math.random() * 2)) % 3, off: (Math.random() - 0.5) * 30 };
    if (go(SLOTS[p.goal.i] + p.goal.off, 8)) hop();
  },

  over: P => { if (P.t >= TIME) return true; const crew = P.players.filter(p => !p.bot && !p.gone); if (crew.some(p => !p.done)) { P.allAt = 0; return false; } P.allAt = P.allAt || P.t; return P.t > P.allAt + 3; },
  passed: (P, p) => p.right >= NEED,
  stars: (P, p) => (p.right >= 8 ? 3 : p.right >= 7 ? 2 : 1),
};
