// Space Race (chapter 26). Around 1960, high above the turning Earth. Everybody flies a small round
// capsule. Three satellites hang over the edge of the world, each with a picture and an event, and the
// bar on top asks what came next. Stay at a satellite until its ring of lamps is full: that is the
// answer. The right one unfolds its panels and flies up to join the story, a chain of lights in order.
//
// Every story is told twice, as in castle.js: first the right satellite glows, then without the glow,
// with the satellites shuffled. Only the second time counts toward passing.
//
// Everybody has their own three satellites at the same three places, so copying a friend does not help.
// Each computer decides about its own player and tells the others only that something was docked.
// The Earth, the clouds and the dawn follow P.t, so they are the same on every screen.
import { GOLD, GOOD, BAD, CREAM } from './shell.js';
import { sfx } from '../../core/sfx.js';
import { clamp } from '../../core/util.js';
import { faceKey } from '../../core/skin.js';
import { CLASS_ORDER } from '../../config.js';
import { Globe, titleTex, skyTex, satTex, smallTex, pageTex, KINDS, ETOP, EW } from './orbit-art.js';

const FIN = 125, SHOW = 4.6, TIME = FIN + SHOW, NEED = 5;                        // when flying stops, how long the last picture stays
const SPEED = 155, BOOST = 215, REST = 0.9, SOLID = 39, NEAR = 46, HOLD = 0.5;  // SOLID: how close a capsule gets to the middle of a satellite. HOLD: how long docking takes
const SLOTS = [[84, 183], [240, 171], [396, 183]];
const node = k => [240 + (k - 2) * 64, [95, 92, 91, 92, 95][k]];
const mix = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ease = k => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2), out = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

// Three events to choose from. The wrong ones lie clearly later (two years or more), or before the event
// just done: anything in between would be a second right answer.
// Rarely neither story has enough of those, and `rest` (the third story) helps out.
export function choices(story, k, other, rest, rnd) {
  const from = story.steps[k - 1].y, to = story.steps[k].y, ok = s => s.y < from || s.y > to + 1;
  return mix([story.steps[k], ...[...mix(story.steps.slice(k + 1).filter(ok), rnd), ...mix(other.steps.filter(ok), rnd), ...mix(rest.steps.filter(ok), rnd)].slice(0, 2)], rnd);
}

export const orbit = {
  id: 'orbit', name: 'Space Race', line: 'What came next? Dock at the right satellite',
  how: [['Arrows', 'Fly. Stay at a satellite to dock: that is your answer'], ['SPACE', 'A short boost']],
  rivals: 1, ownGoal: true, goal: { text: `${NEED} right without the glow` }, quietNames: true, endWord: 'Mission done!',
  sky: titleTex, picture: pageTex,

  build(P) {
    const S = P.S, img = (box, key, x, y, ox = 0.5, oy = 0.5) => { const i = S.add.image(x, y, key).setOrigin(ox, oy); box.add(i); return i; };
    skyTex(S); satTex(S); smallTex(S);
    // from far to near: space, stars, the Moon and the station, the Earth. Each layer leans a little more with the player
    const B = P.back = S.add.container(0, 0); P.view.addAt(B, P.view.getIndex(P.world)); P.sky.setVisible(false);
    P.layers = [[img(B, 'ob_space', -16, 0, 0, 0), 0.15], [img(B, 'ob_stars1', -16, 0, 0, 0), 0.3], [img(B, 'ob_stars2', -16, 0, 0, 0), 0.5]].map(([im, f]) => ({ im, f, x: -16, y: 0 }));
    P.twinks = Array.from({ length: 7 }, (_, i) => img(B, 'ob_twink', (i * 173 + 60) % 470, 52 + (i * 47) % 100));
    P.moon = img(B, 'ob_moon', 446, 88); P.wheel = img(B, 'ob_wheel0', 34, 98);
    P.falls = [0, 1].map(() => { const r = S.add.rectangle(0, 0, 26, 1, 0xe8f4ff).setOrigin(0, 0.5).setVisible(false); B.add(r); return r; });
    P.globe = new Globe(S); P.earth = img(B, P.globe.key, -16, ETOP, 0, 0); P.lights = [0, 1].map(f => img(B, 'ob_aurora' + f, 6, ETOP - 34, 0, 0).setBlendMode('ADD')); P.gleam = img(B, 'ob_gleam', 0, 0).setBlendMode('ADD');
    P.comet = img(P.floor, 'ob_comet', -90, 0).setVisible(false); P.cometAt = 42 + P.rnd() * 6;
    P.dust = Array.from({ length: 7 }, (_, i) => ({ im: img(P.floor, 'ob_dust', 60 + i * 60, 224 - i * 2 + Math.sin(i * 2.4) * 8).setVisible(false), i }));

    // the story in lights: up to two of them, five events each. In play only one shows
    P.links = Array.from({ length: 8 }, () => img(P.floor, 'ob_link', 0, 0, 0, 0.5).setBlendMode('ADD').setVisible(false));
    P.nodes = Array.from({ length: 10 }, (_, i) => { const q = this.sat(P, P.floor); q.a = Math.floor(i / 5); q.k = i % 5; q.year = P.text(0, 0, '', 13, GOLD).setStroke('#0a0820', 4); q.name = P.text(0, 0, '', 12, CREAM).setStroke('#0a0820', 4).setVisible(false); P.floor.add([q.year, q.name]); return q; });
    // my three satellites, with the ring to dock at and the name above
    P.sats = SLOTS.map(([x, y], i) => {
      const q = this.sat(P, P.floor); q.i = i; q.ring = S.add.image(0, 0, 'ob_ring0'); q.c.addAt(q.ring, 1);
      q.plate = S.add.rectangle(0, 0, 10, 10, 0x0c0a24, 0.74).setStrokeStyle(1, 0x5a78b8, 0.9); q.t = P.text(0, 0, '', 14, CREAM); P.signs.add([q.plate, q.t]); q.x = x; q.y = y; return q;
    });
    P.mark = S.add.image(0, 0, 'pt_arrow').setScale(1.1).setVisible(false); P.signs.add(P.mark);
    P.note = S.add.container(240, 61, [S.add.rectangle(0, 0, 454, 31, 0x0c0a24, 0.88).setStrokeStyle(1, 0xffd75e, 0.8), P.text(0, -1, '', 14, CREAM)]).setVisible(false); P.hud.addAt(P.note, 0);

    // the second story leaves out one event, a different one each time: so there is time to read
    const all = mix(P.facts.chains, P.rnd); P.stories = all.slice(0, 2); const skip = 1 + Math.floor(P.rnd() * 4); P.stories[1] = { ...P.stories[1], steps: P.stories[1].steps.filter((_, i) => i !== skip) };
    P.events = P.facts.chains.flatMap(c => c.steps);
    const used = P.players.map(p => CLASS_ORDER.indexOf(p.cls)); used.forEach((c, i) => { if (used.indexOf(c) !== i) used[i] = [0, 1, 2, 3].find(k => !used.includes(k)); });
    P.players.forEach((p, i) => {
      // fourteen questions: story one with the glow, without, then story two the same way
      p.plan = []; P.stories.forEach((s, a) => [true, false].forEach(hint => { let last = -1; for (let k = 1; k < s.steps.length; k++) { let set; do set = choices(s, k, P.stories[1 - a], all[2], P.rnd); while (set.indexOf(s.steps[k]) === last && P.rnd() < 0.7); last = set.indexOf(s.steps[k]); p.plan.push({ a, s, k, hint, set, good: last }); } }));
      Object.assign(p, { x: [206, 274, 150, 330][i], y: 232, dir: 6, hidden: true, team: used[i], q: 0, tries: 0, right: 0, wrong: 0, lock: 3, dock: 0, at: -1, tilt: 0, burn: 0, done: 0, pace: 0.86, skill: 0.7, read: 4 + P.rnd(), goal: null });
      const c = p.pod = S.add.container(p.x, p.y); p.flame = S.add.image(0, 17, 'ob_flame0').setOrigin(0.5, 0);
      c.add([p.flame, S.add.image(0, 0, 'ob_cap' + p.team), S.add.image(0, -4, faceKey(S, p.cls, p.tone)).setDisplaySize(15, 15), S.add.image(0, 0, 'ob_glass')]); P.actors.add(c);
    });
    P.passText.setText(`0/${NEED}`); P.hungFor = ''; P.noteT = 0; P.turn = null;
  },
  // One satellite: a glow behind, two folded panels, the body, the painting.
  sat(P, box) {
    const S = P.S, c = S.add.container(0, 0).setVisible(false), halo = S.add.image(0, 0, 'ob_halo').setBlendMode('ADD').setVisible(false), pans = [S.add.image(-18, 0, 'ob_panel0').setOrigin(1, 0.5).setScale(0, 1), S.add.image(18, 0, 'ob_panel0').setOrigin(0, 0.5).setScale(0, 1)], body = S.add.image(0, 0, 'ob_body0'), pic = S.add.image(0, 0, 'ob_pic0');
    c.add([halo, ...pans, body, pic]); box.add(c); return { c, halo, pans, body, pic };
  },
  dress(P, q, step, kind) { q.step = step; q.kind = kind; q.body.setTexture('ob_body' + kind); q.pic.setTexture('ob_pic' + P.events.indexOf(step)); q.pans.forEach(o => o.setTexture(step.solemn ? 'ob_panel1' : 'ob_panel0').setScale(0, 1)); },

  // ---------- the question ----------
  words(P) {
    const me = P.me, q = me.plan[me.q]; if (P.t < me.lock || P.last) return;
    if (!q) P.ask('', 'Every satellite is in its place!', GOLD); else P.ask(q.s.title + '. What came after', q.s.steps[q.k - 1].t + '?', GOLD, true);
  },
  // New satellites float in. At the start of a story the first event is given: it goes up at once.
  hang(P) {
    const me = P.me, q = me.plan[me.q]; P.hungFor = me.q + '/' + me.tries; P.asked = P.t; if (!q) return;
    P.sats.forEach((o, i) => {
      if (!me.tries) { this.dress(P, o, q.set[i], (me.q * 2 + i) % KINDS); o.born = P.t + i * 0.09; o.left = 0; const s = q.set[i]; o.t.setText(s.t + (s.tag ? ` (${s.tag.replace(' ', '\u00a0')})` : '')); P.fit(o.t, 116, 30, 14); o.plate.setSize(o.t.width + 10, o.t.height + 3).setOrigin(0.5); }
      o.lit = i === q.good && (q.hint || me.tries > 0); o.sad = 0; o.halo.setVisible(o.lit);
    });
  },
  begin(P, q) {
    P.nodes.forEach(n => { n.up = 0; }); const n = P.nodes[q.a * 5]; this.dress(P, n, q.s.steps[0], (q.a * 3 + 5) % KINDS); this.lift(P, n, 240, 192);
    P.shout(q.hint ? (q.a ? 'A new story!' : 'Follow the glow!') : 'Again, with no glow!', GOLD, 136, 14); if (q.hint) this.say(P, 'It begins: ' + q.s.steps[0].why, CREAM, 7);
  },
  lift(P, n, x, y) { n.up = P.t || 0.01; n.x0 = x; n.y0 = y; n.year.setText(String(n.step.y)); },
  say(P, s, col, sec) { const t = P.note.list[1]; t.setText(s).setColor(col); P.fit(t, 444, 29, 14); P.note.setVisible(true).setScale(1, 0.4); P.noteAt = P.t; P.noteT = P.t + sec; P.tween({ targets: P.note, scaleY: 1, duration: 160 }); },

  // A capsule has stayed at satellite i long enough. Only the computer that owns the player gets here.
  answer(P, p, i) {
    const q = p.plan[p.q], pick = q.set[i], step = q.s.steps[q.k], ok = i === q.good, first = !p.tries, me = p.me, x = SLOTS[i][0], y = SLOTS[i][1];
    p.dock = 0; p.at = -1; p.goal = null; p.away = p.fresh = false; P.tell(p, 'a', i, ok ? 1 : 0, step.solemn ? 1 : 0); this.show(P, p, i, ok, step.solemn);
    if (!ok) {
      // blinks, and pushes softly away
      p.wrong++; p.tries++; p.lock = P.t + 2.1; p.read = p.lock + 0.5 + Math.random() * 0.8; const d = Math.hypot(p.x - x, p.y - y) || 1; p.vx = (p.x - x) / d * 150; p.vy = (p.y - y) / d * 150;
      if (me) { sfx.play('bad'); P.sats[i].sad = P.t; P.ask('', `That was ${pick.y}. Next came: ${step.t}`, BAD); this.say(P, step.why, '#ffc8c0', 7); P.remember(step.why); }
      return;
    }
    const n = !first ? 3 : q.hint ? 5 : 10; if (first && !q.hint) p.right++; p.pts = p.right; p.score += n; p.tries = 0; p.q++;
    const next = p.plan[p.q], turn = next && next.k === 1; p.lock = P.t + (q.hint ? 1.4 : 1.7) + (turn ? 0.8 : 0); p.read = p.lock + 1 + Math.random() * 1.2;
    if (!next) { p.done = Math.max(1, Math.round(P.t)); p.score += 10 + Math.max(0, Math.round((FIN - P.t) / 3)); }
    if (!me) return;
    P.float(x, y - 50, '+' + n, first ? GOLD : CREAM, 17); sfx.play(step.solemn ? 'select' : q.hint ? 'ok' : 'find');
    P.ask('', (step.solemn ? 'Right. ' : 'Yes! ') + step.t, GOOD); this.say(P, step.why, CREAM, 7);
    P.passText.setText(`${p.right}/${NEED}`).setColor(p.right >= NEED ? GOOD : GOLD);
    const o = P.sats[i], nd = P.nodes[q.a * 5 + q.k]; this.dress(P, nd, step, o.kind); this.lift(P, nd, x, y); P.sats.forEach(s => { s.left = P.t; s.lit = false; s.halo.setVisible(false); }); o.c.setVisible(false); o.born = 0;
  },
  // What everybody sees: a few sparks, smaller for the others. None for the sad events.
  show(P, p, i, ok, solemn) { const [x, y] = SLOTS[i]; if (ok && !solemn) P.puff(x, y, 0xffe48a, p.me ? 12 : 4, p.me ? 100 : 60, 'pt_star', 0.8, 0); else if (!ok) P.puff(p.x, p.y - 8, 0xb8a8d8, p.me ? 6 : 3, 40, 'ob_puff', 0.5, 0); },
  event(P, p, type, a) { if (type === 'a') this.show(P, p, a[0], !!a[1], !!a[2]); },

  step(P, dt) {
    const me = P.me, t = P.t, end = P.finT || FIN; P.bar.scaleX = clamp((FIN - t) / FIN, 0, 1); P.bar.setFillStyle(FIN - t < 12 ? 0xff6a5a : 0xffd75e);
    if (P.hungFor !== me.q + '/' + me.tries && !P.last) { const q = me.plan[me.q]; if (q && q.k === 1 && !me.tries && P.told !== me.q && t > me.lock - 1.4) { P.told = me.q; this.begin(P, q); } if (t >= me.lock) this.hang(P); }
    this.words(P);
    // the explanation stays until the player has had time for it and flies on
    if (P.note.visible && !P.last && (t > P.noteT || (t > P.noteAt + 3.4 && t > me.lock + 0.4 && Math.hypot(me.ix, me.iy) > 0))) P.note.setVisible(false);
    // everybody here is ready: the last picture comes early
    if (!P.finT) { const crew = P.players.filter(p => !p.bot && !p.gone); if (t >= FIN) P.finT = FIN; else if (crew.length && crew.every(p => p.done)) { P.allAt = P.allAt || t; if (t > P.allAt + 2.6) P.finT = t; } else P.allAt = 0; }
    if (t >= end && P.finT && !P.last) this.finish(P);
    if (!P.warned && t > P.cometAt - 3) { P.warned = true; P.shout('A comet is coming!', '#b8ecff', 233, 12); }
    const k = t - P.cometAt; for (const d of P.dust) if (!d.got && k > 0.6 + d.i * 0.85 && k < 16 && Math.hypot(me.x - d.im.x, me.y - d.im.y) < 21) { d.got = true; me.score++; P.float(d.im.x, d.im.y - 8, '+1', '#b8ecff', 13); sfx.play('pickup'); }
  },

  // ---------- flying ----------
  act(P, p) { if (p.cool > 0 || P.last) return; const m = Math.hypot(p.ix, p.iy), a = m ? [p.ix / m, p.iy / m] : [0, -1]; p.vx += a[0] * BOOST; p.vy += a[1] * BOOST; p.cool = REST; p.burn = 0.4; p.dock = 0; if (p.me) sfx.play('whoosh'); },
  move(P, p, dt) {
    if (p.cool > 0) p.cool -= dt; if (p.burn > 0) p.burn -= dt; p.stun = 0;
    if (P.last) { const x = [204, 276, 132, 348][p.i], k = Math.min(1, dt * 2.2); p.vx = (x - p.x) * 2; p.vy = 0; p.x += (x - p.x) * k; p.y += (236 - p.y) * k; return; }
    for (let left = dt; left > 0.0001; left -= 0.017) this.fly(P, p, Math.min(left, 0.017));
  },
  fly(P, p, dt) {
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy), sp = SPEED * (p.bot ? p.pace : 1); if (m > 1) { ix /= m; iy /= m; }
    // it gathers way softly and stops within about its own length
    const k = 1 - Math.exp(-(m ? 6.5 : 5.2) * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k;
    p.near = -1;
    SLOTS.forEach(([x, y], i) => {
      const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d > NEAR + 6) return; if (d < NEAR) p.near = i;
      const toward = -(p.vx * dx + p.vy * dy) / d;
      if (d < SOLID) { p.x += dx / d * (SOLID - d) * Math.min(1, dt * 14); p.y += dy / d * (SOLID - d) * Math.min(1, dt * 14); if (toward > 0) { p.vx += dx / d * toward; p.vy += dy / d * toward; } }
      else if (!m && d < NEAR + 6 && p.away && p.q < p.plan.length && P.t > p.lock) { p.vx -= dx / d * 130 * dt; p.vy -= dy / d * 130 * dt; }      // the last bit goes by itself
    });
    p.x = clamp(p.x + p.vx * dt, 15, 465); p.y = clamp(p.y + p.vy * dt, 74, 237);
    // capsules do not sit inside each other. A rival always gives way to a person
    for (const o of P.players) { if (o === p || o.gone || (!p.bot && o.bot)) continue; const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 30) { const f = Math.min(1, dt * (p.bot ? 20 : 7)); p.x += (dx || p.i - o.i) / d * (30 - d) * f; p.y += dy / d * (30 - d) * f; } }
  },
  mine(P, p, dt) {
    if (P.last || p.q >= p.plan.length) { p.dock = 0; return; }
    const open = P.t > p.lock + 0.35, [x, y] = SLOTS[Math.max(0, p.near)], d = Math.hypot(p.x - x, p.y - y) || 1, press = -(p.ix * (p.x - x) + p.iy * (p.y - y)) / d > 0.35;
    // whoever still rests where the last answer was has not chosen yet: fly off first, or press again
    if (P.t > p.lock) { if (p.near < 0) p.away = p.fresh = true; else if (!press) p.fresh = true; }
    if (open && p.near >= 0 && ((press && p.fresh) || (p.away && Math.hypot(p.vx, p.vy) < 62))) { if (p.at !== p.near) { p.at = p.near; p.dock = 0; } const was = p.dock; p.dock += dt / HOLD; if (p.me && Math.floor(was * 4) !== Math.floor(p.dock * 4) && p.dock < 1) sfx.play('tick'); if (p.dock >= 1) this.answer(P, p, p.at); }
    else p.dock = Math.max(0, p.dock - dt * 3);
  },
  pack: p => [p.right, p.wrong, p.q, p.done, Math.round(p.vx), Math.round(p.vy), p.burn > 0 ? 1 : 0],
  unpack(P, p, [r, w, q, d, vx, vy, b]) { p.right = r; p.wrong = w; p.q = q; p.done = d; p.vx = vx; p.vy = vy; p.burn = b ? 0.1 : 0; },

  // Flies to satellite i, from below. The test robots use it too.
  steer(p, i, off = 0) {
    const [x, y] = SLOTS[i], tx = x + off, dx = tx - p.x, low = y + SOLID + 9; if (Math.abs(dx) > 22 && p.y < low - 6) { p.ix = Math.sign(dx) * 0.5; p.iy = 1; return; }
    const dy = (Math.abs(dx) > 16 ? low : y + 30) - p.y, m = Math.hypot(dx, dy) || 1; if (p.near === i && Math.abs(dx) < 20) { p.ix = 0; p.iy = -1; } else { p.ix = Math.abs(dx) < 3 ? 0 : dx / m; p.iy = Math.abs(dy) < 3 ? 0 : dy / m; }
  },
  bot(P, p) {
    const q = p.plan[p.q];
    if (!q || P.t < p.read) { if (!p.idle || P.t > p.idle.t) p.idle = { x: clamp(p.x + (Math.random() - 0.5) * 120, 60, 420), y: 226 + Math.random() * 10, t: P.t + 1.6 + Math.random() }; const dx = p.idle.x - p.x, dy = p.idle.y - p.y, m = Math.hypot(dx, dy); if (m > 8) { p.ix = dx / m * 0.55; p.iy = dy / m * 0.55; } return; }
    if (!p.goal) p.goal = { i: q.hint || p.tries || Math.random() < p.skill ? q.good : (q.good + 1 + Math.floor(Math.random() * 2)) % 3, off: (Math.random() - 0.5) * 22 };
    this.steer(p, p.goal.i, p.goal.off);
  },

  // ---------- the last picture: both stories in lights, and the sun comes up ----------
  finish(P) {
    P.last = P.t; P.note.setVisible(false); P.sats.forEach(o => { o.left = o.left || P.t; o.lit = false; o.halo.setVisible(false); });
    const got = P.me.plan.slice(0, P.me.q); P.ask('', got.length >= P.me.plan.length ? 'Your two stories, in order' : 'The story you put in order', GOLD); sfx.play('win'); if (P.mark) P.mark.setVisible(false);
    P.stories.forEach((s, a) => s.steps.forEach((st, k) => {
      const n = P.nodes[a * 5 + k], has = got.some(q => q.a === a && (q.k === k || !k)); if (!has) { n.up = 0; return; }
      if (!n.step) this.dress(P, n, st, (a * 5 + k) % KINDS); n.gx = 240 + (k - (s.steps.length - 1) / 2) * 90; n.gy = 78 + a * 76; n.name.setText(st.t); P.fit(n.name, 92, 30, 12); n.year.setText(String(st.y)); if (!n.up) { n.up = P.t - 2; n.x0 = n.gx; n.y0 = n.gy - 40; }
      n.fx = n.c.x || 240; n.fy = n.c.y || 60;
    }));
  },

  // ---------- every frame ----------
  draw(P, dt) {
    const t = P.t + 4, me = P.me, live = P.t >= 0, quiet = P.quiet > P.t;
    P.camX += ((me.x - 240) * 0.05 - P.camX) * Math.min(1, dt * 3); P.camY = (P.camY || 0) + ((me.y - 200) * 0.035 - (P.camY || 0)) * Math.min(1, dt * 3); if (P.last) { P.camX *= 0.94; P.camY *= 0.94; }
    const cx = P.camX, cy = P.camY, rise = P.last ? ease(clamp((P.t - P.last) / 3.6, 0, 1)) : 0; for (const l of P.layers) l.im.setPosition(Math.round((l.x - cx * l.f) * 2) / 2, Math.round((l.y - cy * l.f) * 2) / 2);
    P.moon.setPosition(446 - cx * 0.4, 88 - cy * 0.4); P.wheel.setAlpha(1 - rise).setPosition(34 - cx * 0.6 + Math.sin(t * 0.1) * 2, 98 - cy * 0.6).setTexture('ob_wheel' + (Math.floor(t * 1.6) % 4));
    P.twinks.forEach((s, i) => s.setAlpha(Math.max(0, Math.sin(t * (0.9 + i * 0.13) + i * 2)) * 0.9));
    P.falls.forEach((r, i) => { const k = (t * 0.13 + i * 0.57) % 1 * 9, n = Math.floor(t * 0.13 + i * 0.57), on = k < 0.6; r.setVisible(on); if (on) r.setPosition(80 + (n * 137 + i * 90) % 330 - k * 130, 56 + (n * 53) % 60 + k * 62).setAngle(-25.5).setAlpha(Math.sin(k / 0.6 * 3.14) * 0.8); });
    // the Earth turns under us, and the day comes from the right
    const ex = Math.round((-16 - cx * 0.75) * 2) / 2, ey = Math.round((ETOP - cy * 0.75) * 2) / 2, tick = Math.floor(t * 7);
    if (P.tick !== tick) { P.tick = tick; P.sun = -55 + clamp(t / (FIN + 4), 0, 1) * 66; if (P.last) P.sun += (24 - P.sun) * rise; P.globe.paint(2 + t * 0.52, t * 0.2, P.sun); const g = P.globe.gleam; P.gx = g; }
    P.earth.setPosition(ex, ey); const dark = clamp((-P.sun - 6) / 30, 0, 1); P.lights.forEach((a, i) => a.setPosition(ex + 22 + Math.sin(t * 0.17 + i * 3) * 7, ey - 34).setAlpha((0.45 + 0.4 * Math.sin(t * 0.55 + i * 3.1)) * dark).setVisible(dark > 0.02));
    if (P.gx != null) { const r = 430, x = EW / 2 + P.gx * r, y = 18 + r - Math.sqrt(1 - P.gx * P.gx) * r; P.gleam.setVisible(x < EW + 40).setPosition(ex + x, ey + y).setAlpha(0.6 + 0.08 * Math.sin(t * 2)).setScale(1 + rise * 0.8); } else P.gleam.setVisible(false);
    // the comet, and the dust it leaves
    const ck = P.t - P.cometAt; P.comet.setVisible(ck > 0 && ck < 7.5 && !P.last); if (P.comet.visible) P.comet.setPosition(-20 + ck * 82, 226 - ck * 2.4).setAngle(-2);
    for (const d of P.dust) { const on = ck > 0.6 + d.i * 0.85 && ck < 16 && !d.got && !P.last; d.im.setVisible(on); if (on) d.im.setScale(1 + 0.2 * Math.sin(t * 5 + d.i)).setAlpha(clamp((16 - ck) / 2, 0, 1)); }

    this.satellites(P, t); this.story(P, t);
    // capsules
    for (const p of P.players) {
      p.pod.setVisible(!p.gone); if (p.gone) { p.tag.setVisible(false); continue; }
      const push = P.owns(p) ? Math.hypot(p.ix, p.iy) > 0.1 : Math.hypot(p.vx, p.vy) > 45, fast = p.burn > 0; p.tilt += (clamp(p.vx / SPEED, -1.4, 1.4) * 15 - p.tilt) * Math.min(1, dt * 7);
      const y = p.y + Math.sin(t * 1.9 + p.i * 2) * 1.6 * (1 - Math.min(1, Math.hypot(p.vx, p.vy) / 90)); p.pod.setPosition(Math.round(p.x * 2) / 2, Math.round(y * 2) / 2).setAngle(p.tilt); p.pod.sy = p.me ? 999 : p.y;
      p.heat = (p.heat || 0) + ((fast ? 1.5 : push ? (p.vy > 60 ? 0.35 : 0.85) : 0.22) - (p.heat || 0)) * Math.min(1, dt * 12); p.flame.setTexture('ob_flame' + (Math.floor(t * 14) % 3)).setScale(0.75 + p.heat * 0.2, p.heat);
      if (live && push && Math.random() < dt * (fast ? 46 : 9)) { const m = Math.hypot(p.vx, p.vy) || 1; P.puff(p.x - p.vx / m * 15 + (Math.random() - 0.5) * 6, p.y - p.vy / m * 13 + 4, fast ? 0xffd8a0 : 0xc8d4f8, 1, 10, 'ob_puff', fast ? 0.6 : 0.42, 0); }
      const over = !p.me && live && me.q < me.plan.length && P.sats.some(s => Math.hypot(s.x - p.x, s.y - 20 - p.y) < 62); p.pod.setAlpha(over ? 0.62 : 1);
      p.tag.setPosition(Math.round(p.x), Math.round(p.y) - 27).setVisible(P.t < 3.5 || (!p.me && !p.bot) || !!P.last); if (p.mark) p.mark.setPosition(Math.round(p.x), Math.round(p.y) - 38 + Math.sin(t * 6) * 1.5).setVisible(!live);
    }
  },
  // My three: they float in from far away, hang and sway, and drift off when the answer is found.
  satellites(P, t) {
    const me = P.me, pulse = 0.5 + 0.5 * Math.sin(t * 5); let lit = null;
    for (const s of P.sats) {
      const [x, y] = SLOTS[s.i]; if (!s.born) { s.c.setVisible(false); s.plate.setVisible(false); s.t.setVisible(false); continue; }
      const a = clamp((P.t - s.born) / 0.5, 0, 1), b = s.left ? clamp((P.t - s.left) / 0.7, 0, 1) : 0, sad = P.t - (s.sad || -9) < 1.4, big = Math.max(0.01, out(a)) * (1 - b * 0.6), bob = Math.sin(t * 1.1 + s.i * 2.1) * 1.6;
      if (b >= 1) { s.born = 0; s.c.setVisible(false); continue; }
      s.c.setVisible(P.t >= s.born).setPosition(x + (sad ? Math.sin(t * 42) * 1.4 * (1 - (P.t - s.sad) / 1.4) : 0), Math.round((y + bob - (1 - a) * 46 - b * 40) * 2) / 2).setScale(big).setAlpha(a * (1 - b)).setAngle(Math.sin(t * 0.7 + s.i) * 1.5); const dim = sad && Math.floor(t * 7) % 2 ? 0xb06a80 : 0xffffff; s.body.setTint(dim); s.pic.setTint(dim);
      const on = a > 0.7 && !s.left; s.t.setVisible(on).setPosition(x, y - 46); s.plate.setVisible(on).setPosition(x, y - 46).setStrokeStyle(1, s.lit ? 0xffd75e : 0x5a78b8, 0.9);
      s.ring.setVisible(!s.left).setTexture('ob_ring' + (me.at === s.i ? clamp(Math.round(me.dock * 16), 0, 16) : 0)); if (s.lit) { s.halo.setAlpha(0.65 + 0.35 * pulse).setScale(0.95 + pulse * 0.1); if (on) lit = s; }
    }
    P.mark.setVisible(!!lit && lit.i !== 1); if (lit) P.mark.setPosition(lit.x, lit.y - 46 - lit.plate.height / 2 - 9 - pulse * 3);
  },
  // The events that are in their place, and the line of light between them.
  story(P, t) {
    const seen = [];
    P.nodes.forEach((n, i) => {
      if (!n.up) { n.c.setVisible(false); n.year.setVisible(false); n.name.setVisible(false); return; }
      const d = P.t - n.up, k = ease(clamp((d - 0.75) / 0.6, 0, 1)), open = out(clamp((d - 0.05) / 0.45, 0, 1)), [hx, hy] = node(n.k); let x = n.x0 + (hx - n.x0) * k, y = n.y0 + (hy - n.y0) * k + Math.sin(t * 0.9 + n.k) * k; let s = 1 - k * 0.5;
      if (P.last && n.gx != null) { const g = ease(clamp((P.t - P.last - n.k * 0.08) / 0.8, 0, 1)); x = n.fx + (n.gx - n.fx) * g; y = n.fy + (n.gy - n.fy) * g; s = 0.5; n.name.setVisible(g > 0.95).setPosition(n.gx, n.gy + 34); }
      n.c.setVisible(true).setPosition(Math.round(x * 2) / 2, Math.round(y * 2) / 2).setScale(s).setAlpha(clamp(d * 5, 0, 1)); n.pans.forEach(o => o.setScale(Math.max(0, open), 1)); n.halo.setVisible(!n.step.solemn).setAlpha(0.75 * clamp(1 - (d - 1) / 1.2, 0.16, 1));
      n.year.setVisible(k > 0.9).setPosition(Math.round(x), Math.round(y) + (P.last ? 17 : 15)); if (k >= 1) seen.push(n);
    });
    let l = 0; for (const n of seen) { const m = P.nodes[n.k ? P.nodes.indexOf(n) - 1 : 0]; if (!n.k || !m.up || l > 7) continue; const g = clamp((P.t - n.up - 1.35) / 0.35, 0, 1), dx = n.c.x - m.c.x, dy = n.c.y - m.c.y, w = Math.hypot(dx, dy); P.links[l++].setVisible(true).setPosition(m.c.x, m.c.y).setRotation(Math.atan2(dy, dx)).setScale(w / 64 * g, 1).setAlpha(0.7 + 0.25 * Math.sin(t * 2.4 - n.k)); }
    for (; l < 8; l++) P.links[l].setVisible(false);
  },

  over: P => !!P.last && P.t >= P.last + SHOW,
  passed: (P, p) => p.right >= NEED,
  stars: (P, p) => (p.right >= 7 ? 3 : p.right >= 6 ? 2 : 1),
};
