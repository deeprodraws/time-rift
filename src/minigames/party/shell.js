// What every party game shares: a full-screen arena, up to four heroes who run,
// shove and fall, rivals, the plank with the question, scores, and the screens
// before and after. A game is an object with these parts (floor.js is a good one
// to read first):
//
//   name, line, how        for the title card
//   build(P)               make the arena. P.rnd() is the shared dice.
//   step(P, dt)            the rules, every frame. P.t is the shared clock in seconds.
//   mine(P, pl, dt)        rules for a player this computer decides about
//   bot(P, pl, dt)         set pl.ix, pl.iy (and call act) for a rival
//   act(P, pl)             the action key
//   event(P, src, type, a) something another computer told us
//   pack / unpack          extra numbers to share about a player
//   over(P)                true when the round is done
//   picture(S, i)          a small picture for story page i (see teach.js)
//   team(p)                everybody plays together: bots are helpers, nobody comes second. It gives the words under a player at the end
//   goal                   { need, word } for the pass line; pl.pts counts toward it
import { W, H, CLASS_ORDER, CLASSES, BOT_NAMES } from '../../config.js';
import { txt, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { snap } from '../../core/pixel.js';
import { clamp } from '../../core/util.js';
import { heroKey, faceKey, myTone } from '../../core/skin.js';
import { sheetFor, heroFrame, dirOf } from '../../core/heroanim.js';
import { progressHook } from '../../progress/hooks.js';
import { rng } from '../../fight/paint.js';
import { study, mustStudy } from './teach.js';
import { tuneOn, tuneOff } from './tunes.js';
import { paintBackdrop, paintProps, plate, landOf } from './art.js';

export const INK = '#2a1828', CREAM = '#fff4d8', GOLD = '#ffd75e', GOOD = '#a8ff9a', BAD = '#ff9a90';
const VEC = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
export const vec = d => VEC[d] || VEC[2];
const LOBBY_MS = 30000, READ_MS = 60000;      // READ_MS more when there are story pages to read first

// Some facts are too grim for a cheerful race. They carry `grim: true` in the
// chapter spec and are asked only in the slow card version.
const cheerful = spec => { const out = { ...spec }; for (const k of ['pairs', 'items', 'chains', 'rounds']) if (Array.isArray(spec[k])) out[k] = spec[k].filter(x => !x.grim); return out; };

export class Shell {
  constructor(S, root, game, spec, onEnd, o = {}) {
    Object.assign(this, { S, root, game, spec, onEnd, net: o.net || null, key: o.key || null, cards: o.cards, t: 0, phase: 'lobby', players: [], parts: [], timers: [], keys: {}, shakeT: 0, camX: 0 });
    this.chapter = o.chapter || +(((S.cfg && S.cfg.chapter && S.cfg.chapter.id) || '').match(/\d+/) || [0])[0];
    this.land = landOf(this.chapter);
    // the facts were written for cards
    this.goal = game.solo || game.ownGoal || spec.mode === 'spot' ? game.line : (spec.goal || game.line).replace(/\bcard\b/, 'crate').replace(/^Tap the/, 'Jump the');
    this.facts = cheerful(spec);
    tuneOn(this, game.id);
    paintProps(S);
    this.view = S.add.container(0, 0); root.add(this.view);
    const C = () => { const c = S.add.container(0, 0); return c; };
    this.view.add(S.add.rectangle(0, 0, W, H, 0x120a20).setOrigin(0).setInteractive());
    this.view.add(this.sky = S.add.image(0, 0, game.sky ? game.sky(S) : paintBackdrop(S, this.land)).setOrigin(0));
    this.view.add(this.clouds = S.add.tileSprite(0, 186, W, 40, 'fx_cloud').setOrigin(0).setAlpha(0.3));
    this.clouds.setVisible(!game.sky);
    this.view.add(this.world = C());
    this.world.add([this.floor = C(), this.shadows = C(), this.actors = C(), this.fx = C(), this.signs = C()]);
    this.view.add(this.hud = C());
    this.view.add(this.card = C());

    this.kd = e => this.down(e); this.ku = e => { this.keys[e.code] = false; };
    // the true time since the last frame: Phaser's smoothed delta runs slow on a busy computer, and one player would crawl
    this.up = (time, delta) => this.frame(Math.min(S.game.loop.rawDelta || delta, 60) / 1000);
    S.input.keyboard.on('keydown', this.kd); S.input.keyboard.on('keyup', this.ku);
    S.events.on('update', this.up);
    root.once('destroy', () => this.stop());
    if (this.net) { this.net.onLive = (uid, p) => this.live(uid, p); this.net.onEvent = (src, type, a) => this.heard(src, type, a); }
    // the test robot in tools/playhelp.js looks here
    const P = this;
    window.__learn = { party: this, spec, get layer() { return { list: P.phase === 'results' && P.won ? [{ text: 'Done!' }] : [] }; }, act: () => { if (this.phase === 'results') this.leave(true); else this.end(true); }, peek: () => ({ ended: this.phase === 'results', won: this.won }) };
    this.lobby();
  }

  stop() {
    if (this.dead) return;
    this.dead = true;
    tuneOff(this);
    this.S.input.keyboard.off('keydown', this.kd); this.S.input.keyboard.off('keyup', this.ku);
    this.S.events.off('update', this.up);
    if (this.game.close) this.game.close(this);
    if (this.net) this.net.close();
    if (window.__learn && window.__learn.party === this) window.__learn = null;
  }

  // ---------- small helpers ----------

  text(x, y, s, size = 12, color = CREAM, o = {}) { return txt(this.S, x, y, s, { size, color, ox: 0.5, oy: 0.5, align: 'center', ...o }); }
  // text that shrinks until it fits w by h
  fit(t, w, h, size = 13) {
    t.setWordWrapWidth(w); t.setFontSize(size); t.setLineSpacing(-3);
    while ((t.height > h || t.width > w) && size > 9) t.setFontSize(--size);
    return t;
  }
  puff(x, y, col, n = 8, sp = 60, tex = 'pt_px', life = 0.6, g = 90) {
    for (let i = 0; i < n && this.parts.length < 110; i++) {
      const a = Math.random() * 6.28, v = sp * (0.3 + Math.random() * 0.7), im = this.S.add.image(x, y, tex).setTint(col);
      this.fx.add(im);
      this.parts.push({ im, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.35, t: life * (0.6 + Math.random() * 0.4), T: life, g });
    }
  }
  float(x, y, s, col = GOLD, size = 14) {
    const t = this.text(x, y, s, size, col); t.setStroke('#120a18', 3); this.fx.add(t);
    this.S.tweens.add({ targets: t, y: y - 24, duration: 950, ease: 'Quad.easeOut' });
    this.S.tweens.add({ targets: t, alpha: 0, delay: 600, duration: 350, onComplete: () => t.destroy() });
  }
  shake(s = 0.25) { this.shakeT = Math.max(this.shakeT, s); }
  tween(o) { return this.S.tweens.add(o); }

  // The plank at the top: a small line over a big one. even: both lines matter, so both are big.
  ask(small, big, col = CREAM, even = false) {
    if (this.said === small + '|' + big) return;
    this.said = small + '|' + big;
    this.plankS.setText(small).setColor(even ? CREAM : '#c9b8ff'); this.fit(this.plankS, 296, 18, even ? 16 : 12); this.plankS.setY(even ? 12 : 10);
    this.plankB.setColor(col).setText(big);
    this.fit(this.plankB, 292, small ? 25 : 34, 16);
    this.plankB.setY(even ? 28 : small ? 27 : 21);
    this.plank.setScale(1, 0.7); this.tween({ targets: this.plank, scaleY: 1, duration: 160, ease: 'Back.easeOut' });
  }
  // The big word in the middle ("Swap!").
  shout(s, col = GOLD, y = 112, size = 16) {
    if (this.big) this.big.destroy();
    const b = this.big = txt(this.S, W / 2, y, s, { title: true, size, color: col, ox: 0.5, oy: 0.5 }).setStroke('#120a18', 6).setScale(0.3);
    this.hud.add(b);
    this.tween({ targets: b, scale: 1, duration: 200, ease: 'Back.easeOut' });
    this.tween({ targets: b, alpha: 0, delay: 850, duration: 250, onComplete: () => b.destroy() });
  }

  // ---------- before: the title card and the lobby ----------

  lobby() {
    const { S, game, card, net } = this;
    card.removeAll(true);
    card.add(S.add.rectangle(0, 0, W, H, 0x120a20, 0.45).setOrigin(0));
    card.add(S.add.image(240, 100, plate(S, 372, 140, 'paper')));
    const t = txt(S, 240, 50, game.name, { title: true, size: 16, color: '#7a3fc0', ox: 0.5, oy: 0.5 }).setStroke('#fff8e2', 4);
    card.add(t);
    card.add(this.fit(this.text(240, 72, this.goal, 14, INK), 350, 26, 14));
    game.how.forEach(([k, s], i) => {
      const y = 93 + i * 17;
      card.add(S.add.image(106, y, plate(S, 74, 12, 'dark')));
      card.add(this.text(106, y - 1, k, 12, GOLD));
      card.add(this.text(150, y - 1, s, 12, INK, { ox: 0, align: 'left' }));
    });
    card.add(this.text(240, 162, 'To pass: ' + game.goal.text, 12, '#8a2a50'));
    this.lobbyRow = S.add.container(0, 0); card.add(this.lobbyRow);
    this.lobbySaw = '';
    this.lobbyAt = Date.now(); this.askedAt = 0; this.readAt = 0;
    this.goBtn = button(S, 170, 236, 140, 20, 'SPACE to start', () => this.askGo(), { fill: 0x1f6b3a, hover: 0x2f8f52, stroke: 0xffd75e, size: 15 });
    card.add(this.goBtn);
    card.add(button(S, W - 58, 6, 50, 14, 'Leave', () => this.leave(false), { size: 11 }));
    if (net) {
      if (net.isStarter) net.setGo({ st: 'lobby', key: this.key, n: this.S.cfg.players ? (this.seatName(net.uid)) : '' });
      else { if (!mustStudy(this.spec)) net.setGo({ st: 'in' }); this.goBtn.setVisible(false); }
    }
    this.drawLobby();
    // a friend counts as in once they have read the pages
    if (mustStudy(this.spec)) study(this, () => { this.readAt = Date.now(); if (net && !net.isStarter) net.setGo({ st: 'in' }); });
    else if (this.spec.teach) card.add(button(S, 40, 236, 90, 18, 'Read again', () => { if (!this.pages) study(this, () => {}); }, { size: 13 }));
  }

  seatName(uid) { const s = this.net && this.net.seats()[uid]; return s ? s.name : '?'; }

  // Who is in: humans first, then rivals in the classes nobody took.
  line() {
    const S = this.S, net = this.net, me = S.myCls || 'knight';
    const list = net ? net.joined().slice(0, 4).map(u => { const s = net.seats()[u]; return { id: u, name: s.name, cls: CLASS_ORDER.includes(s.cls) ? s.cls : 'knight', tone: s.tone || 0 }; })
      : [{ id: 'me', name: 'You', cls: me, tone: myTone() }];
    if (this.game.solo) return list.slice(0, 1);
    const free = CLASS_ORDER.filter(c => !list.some(p => p.cls === c));
    const seats = this.game.rivals == null ? 4 : Math.max(list.length, 1 + this.game.rivals);      // a calm game brings fewer rivals
    for (let i = 0; list.length < seats; i++) list.push({ id: 'bot' + i, name: BOT_NAMES[i], cls: free[i] || CLASS_ORDER[i], tone: 0, bot: true });
    return list;
  }

  drawLobby() {
    const list = this.line(), sig = JSON.stringify(list), S = this.S;
    if (sig === this.lobbySaw) return;
    this.lobbySaw = sig;
    this.lobbyRow.removeAll(true);
    list.forEach((p, i) => {
      const x = 240 + (i - (list.length - 1) / 2) * 78, key = heroKey(S, p.cls, p.tone), sheet = sheetFor(S, key);
      this.lobbyRow.add(S.add.image(x, 216, 'pt_shadow'));
      this.lobbyRow.add((sheet ? S.add.image(x, 217, sheet, heroFrame(2, 0)) : S.add.image(x, 217, key)).setOrigin(0.5, 1).setAlpha(p.bot ? 0.75 : 1));
      const t = this.text(x, 225, p.bot ? p.name + (this.game.team ? ' (helper)' : ' (rival)') : p.name, 12, p.bot ? '#c9b8e8' : '#8df4ff'); t.setStroke('#120a18', 3);
      this.lobbyRow.add(t);
    });
  }

  lobbyFrame() {
    const net = this.net;
    if (!net) return;
    this.drawLobby();
    if (this.waitText) this.waitText.setVisible(!this.pages && !(net.isStarter && net.joined().length >= Math.min(4, Object.keys(net.seats()).length)));
    const o = net.order();
    if (net.isStarter) {
      const n = net.joined().length, others = Object.keys(net.seats()).length;
      const left = Math.ceil((LOBBY_MS + (this.spec.teach ? READ_MS : 0) - (Date.now() - this.lobbyAt)) / 1000);
      this.goBtn.label.setText(n < others ? `SPACE to start (${n} in, ${Math.max(0, left)})` : 'All here. SPACE to start');
      if (left <= 0 && n > 1) this.go();
    } else if (o && o.st === 'go' && !o.line.some(p => p.id === net.uid)) this.leave(false);      // still reading when they left
    else if (o && o.st === 'go') this.begin(o.seed, o.line, o.t0);
    else {
      if (!this.waitText) { this.waitText = this.text(240, 246, '', 13, GOLD); this.waitText.setStroke('#120a18', 3); this.card.add(this.waitText); }
      if (o) { this.sawOrder = true; this.waitText.setText(`Waiting for ${this.seatName(net.starter)} to start`); }
      else if (this.sawOrder || Date.now() - this.lobbyAt > 5000) this.leave(false);
    }
  }

  // Somebody tapping through the story pages must not start by accident, or leave behind a friend who still reads.
  askGo() {
    const now = Date.now(), net = this.net;
    if (now - (this.readAt || 0) < 700) return;
    if (net && net.isStarter && this.spec.teach && net.joined().length < Math.min(4, Object.keys(net.seats()).length) && !(this.askedAt && now - this.askedAt > 900)) {
      if (!this.askedAt) { this.askedAt = now; this.waitText = this.text(240, 246, '', 13, GOLD).setStroke('#120a18', 3); this.waitText.setText('Friends may still be reading. SPACE again to start anyway'); this.waitText.setY(263); this.card.add(this.waitText); }
      return;
    }
    this.go();
  }

  go() {
    if (this.phase !== 'lobby') return;
    const net = this.net, seed = 1 + Math.floor(Math.random() * 1e6), line = this.line();
    if (net) {
      if (!net.isStarter) return;
      const t0 = net.now() + 3600;
      net.setGo({ st: 'go', seed, line, t0 });
      this.begin(seed, line, t0);
    } else this.begin(seed, line, 0);
  }

  // ---------- the start ----------

  begin(seed, line, t0) {
    if (this.phase !== 'lobby') return;
    const { S, net } = this;
    sfx.play('phase');
    this.phase = 'play'; this.t0 = t0; this.t = -3.4; this.seed = seed; this.rnd = rng(seed);
    this.card.removeAll(true); this.waitText = null; this.pages = null;
    const myId = net ? net.uid : 'me';
    this.players = line.map((p, i) => ({ ...p, i, me: p.id === myId, x: 210 + i * 20, y: 150, z: 0, vx: 0, vy: 0, kx: 0, ky: 0, ix: 0, iy: 0, dir: 2, walkT: 0, stun: 0, dash: 0, cool: 0, fall: 0, state: 0, score: 0, shown: 0, pts: 0, streak: 0, think: 0 }));
    this.me = this.players.find(p => p.me) || this.players[0];
    this.review = [];
    // the plank
    this.plank = S.add.container(W / 2, 0); this.hud.add(this.plank);
    this.plank.add(S.add.image(0, 21, plate(S, 304, 36, 'dark')));
    this.plankS = this.text(0, 10, '', 12, '#c9b8ff'); this.plankB = this.text(0, 27, '', 16, CREAM);
    this.plank.add([this.plankS, this.plankB]);
    this.barBack = S.add.rectangle(88, 42, 304, 3, 0x120a18).setOrigin(0); this.bar = S.add.rectangle(89, 42, 302, 2, 0xffd75e).setOrigin(0);
    this.hud.add([this.barBack, this.bar]);
    this.passText = this.text(22, 9, '', 12, GOLD, { ox: 0, align: 'left' }); this.passText.setStroke('#120a18', 3); this.hud.add(this.passText);
    this.hud.add(button(S, W - 46, 4, 40, 13, 'Quit', () => this.leave(false), { size: 10 }));
    this.game.build(this);
    this.players.forEach(p => this.dress(p));
    this.chips();
    this.ask('', 'Get ready', GOLD);
  }

  dress(p) {
    const S = this.S, key = heroKey(S, p.cls, p.tone);
    p.sheet = sheetFor(S, key);
    p.sh = S.add.image(p.x, p.y, 'pt_shadow'); this.shadows.add(p.sh);
    p.img = (p.sheet ? S.add.image(p.x, p.y, p.sheet, 0) : S.add.image(p.x, p.y, key)).setOrigin(0.5, 1); this.actors.add(p.img);
    p.tag = this.text(p.x, p.y, p.me ? 'You' : p.name, 11, p.me ? '#8df4ff' : p.bot ? '#e0d4f4' : GOLD); p.tag.setStroke('#120a18', 3); this.signs.add(p.tag);
    if (p.me) { p.mark = S.add.image(p.x, p.y, 'pt_arrow').setScale(0.6); this.signs.add(p.mark); }
    p.rx = p.x; p.ry = p.y;
  }

  chips() {
    const S = this.S, n = this.players.length;
    this.players.forEach((p, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * 116;
      const c = p.chip = S.add.container(x, 261); this.hud.add(c);
      c.add(S.add.image(0, 0, plate(S, 108, 13, p.me ? 'gold' : 'dark')));
      const col = p.me ? INK : CREAM;
      c.add(S.add.image(-47, -2, faceKey(S, p.cls, p.tone)).setDisplaySize(16, 16));
      c.add(this.text(-36, -1, p.me ? 'You' : p.name, 12, col, { ox: 0 }));
      c.add(p.num = this.text(49, -1, '0', 13, col, { ox: 1 }));
      p.crown = S.add.image(-47, -11, 'pt_crown').setVisible(false); c.add(p.crown);
    });
  }

  // ---------- every frame ----------

  owns(p) {
    if (!this.net) return true;
    if (!p.bot) return p.me;
    // the bots belong to the first human still here
    const lead = this.players.find(q => !q.bot && (q.me || !q.gone));
    return !!lead && lead.me;
  }

  frame(dt) {
    if (this.dead) return;
    this.clouds.tilePositionX += dt * 6;
    if (this.phase === 'lobby') { this.lobbyFrame(); return; }
    if (this.phase === 'results') { this.resultFrame(dt); this.drawParts(dt); return; }
    const before = this.t;
    if (this.net) this.t = (this.net.now() - this.t0) / 1000; else this.t += dt;
    const c0 = Math.ceil(-before), c1 = Math.ceil(-this.t);
    if (this.t < 0) { if (c1 < c0 && c1 > 0 && c1 <= 3) { this.shout(String(c1)); sfx.play('tick'); } }
    else if (before < 0) { this.shout('Go!'); sfx.play('alert'); }

    const live = this.t >= 0 && this.phase === 'play';
    if (this.net) for (const p of this.players) if (!p.bot && !p.me && !p.gone && this.t > 3 && !this.net.here(p.id)) { p.gone = true; p.img.setVisible(false); p.sh.setVisible(false); p.tag.setVisible(false); this.float(p.x, p.y - 20, p.name + ' left', CREAM); }
    if (live) this.game.step(this, dt);
    if (this.dead || this.phase === 'results') return;
    for (const p of this.players) {
      if (p.gone) continue;
      if (this.owns(p)) {
        p.ix = p.iy = 0;
        if (live && p.stun <= 0 && !p.fall && !p.state) {
          if (p.me) {
            const k = this.keys;
            p.ix = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0); p.iy = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0);
          } else this.game.bot(this, p, dt);
        }
        if (this.game.move) this.game.move(this, p, dt); else this.move(p, dt);      // a game may bring its own way of moving
        if (live) this.game.mine(this, p, dt);
      } else this.follow(p, dt);
      this.draw(p, dt);
    }
    if (this.game.draw) this.game.draw(this, dt);
    this.actors.sort('sy');
    this.drawParts(dt);
    // the crown sits on whoever leads
    const top = Math.max(...this.players.map(p => p.score));
    for (const p of this.players) { p.shown += (p.score - p.shown) * Math.min(1, dt * 10); p.num.setText(String(Math.round(p.shown))); p.crown.setVisible(top > 0 && p.score === top); }
    if (this.net) this.net.send(this.pack());
    if (this.phase === 'play' && live && this.game.over(this)) this.end();
  }

  move(p, dt) {
    const sp = (this.game.speed || 104) * (p.bot ? p.pace || 0.9 : 1) * (p.slow || 1);
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    if (p.stun > 0) p.stun -= dt; if (p.cool > 0) p.cool -= dt;
    if (p.dash > 0) { p.dash -= dt; const v = vec(p.dir); p.vx = v[0] * 250; p.vy = v[1] * 250; this.shoves(p); }
    else { const k = 1 - Math.exp(-(m ? 16 : 13) * dt); p.vx += (ix * sp - p.vx) * k; p.vy += (iy * sp - p.vy) * k; }
    if (m && p.dash <= 0) p.dir = dirOf(ix, iy);
    const kb = Math.exp(-5.5 * dt); p.kx *= kb; p.ky *= kb;
    if (p.fall || p.state) return;
    p.x += (p.vx + p.kx) * dt; p.y += (p.vy + p.ky) * dt;
    p.mv = m > 0 && Math.hypot(p.vx, p.vy) > 20;
    if (p.mv && Math.random() < dt * 9 && !p.z) this.puff(p.x, p.y - 1, 0xe8d8c0, 1, 14, 'pt_px', 0.35, 0);
  }

  // A shove: a short dash that knocks back whoever it meets.
  shove(p) {
    if (p.cool > 0 || p.stun > 0 || p.fall || p.state) return;
    p.dash = 0.17; p.cool = 0.85; p.hitOne = null;
    sfx.play('whoosh'); this.puff(p.x, p.y - 4, 0xffffff, 4, 30, 'pt_puff', 0.3, 0);
  }
  shoves(p) {
    for (const o of this.players) {
      if (o === p || o.fall || o.state || o.gone || p.hitOne === o || Math.hypot(o.x - p.x, (o.y - p.y) * 1.2) > 19) continue;
      p.hitOne = o; p.dash = 0;
      const v = vec(p.dir), dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1, nx = v[0] * 0.7 + dx / d * 0.3, ny = v[1] * 0.7 + dy / d * 0.3;
      p.vx = p.vy = 0;
      if (this.owns(o)) this.hit(o, nx, ny); else if (this.net) this.net.event(p.id, 'hit', o.id, +nx.toFixed(2), +ny.toFixed(2));
      this.puff((p.x + o.x) / 2, (p.y + o.y) / 2 - 12, 0xfff2b0, 6, 70, 'pt_star', 0.35, 0);
      break;
    }
  }
  hit(o, nx, ny, force = 230) {
    if (o.safe > this.t) return;
    o.kx = nx * force; o.ky = ny * force; o.stun = 0.38; o.dash = 0; o.safe = this.t + 0.9;
    if (o.me) { sfx.play('hit'); this.shake(0.15); }
    if (this.game.onHit) this.game.onHit(this, o);
  }

  follow(p, dt) {
    if (p.nx == null) return;
    const dx = p.nx - p.x, dy = p.ny - p.y, d = Math.hypot(dx, dy);
    if (d > 90) { p.x = p.nx; p.y = p.ny; } else { const k = Math.min(1, dt / 0.11); p.x += dx * k; p.y += dy * k; }
    p.z += ((p.nz || 0) - p.z) * Math.min(1, dt / 0.08);
    p.mv = p.nm || d > 2;
  }

  draw(p, dt) {
    if (this.game.look) this.game.look(this, p, dt);
    p.walkT = p.mv && !p.z ? p.walkT + dt * 1000 : 0;
    const f = p.fall ? Math.min(1, p.fall) : 0;
    const x = snap(p.x, 1), y = snap(p.y - (p.z || 0) - (p.up || 0) + f * f * 90, 1);
    if (p.sheet) p.img.setFrame(heroFrame(p.fall ? Math.floor(p.fall * 14) % 8 : p.stun > 0 ? Math.floor(this.t * 16) % 8 : p.dir, p.dash > 0 ? 130 : p.walkT));
    p.img.setPosition(x, y).setScale(1 - f * 0.55).setAlpha(f ? 1 - f * f : p.blink > this.t ? (Math.floor(this.t * 14) % 2 ? 0.45 : 1) : 1);
    p.img.sy = p.fall ? -999 : p.y;
    const hide = p.fall > 0 || p.hidden;
    p.sh.setPosition(x, snap(p.y - 1 - (p.up || 0), 1)).setVisible(!hide).setScale(p.z ? Math.max(0.5, 1 - p.z / 90) : 1);
    p.img.setVisible(!p.hidden && f < 1);
    p.tag.setPosition(x, y - 37).setVisible(!hide && !((p.me || (p.bot && this.game.quietNames)) && this.t > 4));
    if (p.mark) p.mark.setPosition(x, y - 42 + Math.sin(this.t * 6) * 1.5).setVisible(!hide && this.t <= 4 ? false : !hide);
  }

  drawParts(dt) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const q = this.parts[i];
      if ((q.t -= dt) <= 0 || !q.im.active) { q.im.destroy(); this.parts.splice(i, 1); continue; }
      q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.im.setPosition(q.x, q.y).setAlpha(Math.min(1, q.t / q.T * 1.8));
    }
    let sx = 0, sy = 0;
    if (this.shakeT > 0) { this.shakeT -= dt; const a = this.shakeT * 12; sx = (Math.random() - 0.5) * a; sy = (Math.random() - 0.5) * a; }
    this.world.setPosition(snap(-this.camX + sx, 1), snap(-(this.camY || 0) + sy, 1));
  }

  down(e) {
    const c = e.code, first = !this.keys[c];
    this.keys[c] = true;
    if (!first && !(e.repeat === false)) return;
    const fire = c === 'Space' || c === 'Enter' || c === 'KeyE';
    if (this.pages) this.pages.key(c);
    else if (this.phase === 'lobby') { if (fire && Date.now() - this.lobbyAt > 350) this.askGo(); else if (c === 'Escape') this.leave(false); }
    else if (this.phase === 'results') { if (this.resultKey) this.resultKey(c, fire); }
    else if (this.phase === 'play' && this.t >= 0) {
      if (this.game.key && this.game.key(this, c)) return;
      if (fire && this.me && !this.me.state && !this.me.fall && this.me.stun <= 0) this.game.act(this, this.me);
    }
  }

  // ---------- sharing ----------

  pack() {
    const out = {};
    for (const p of this.players) if (!p.gone && this.owns(p)) out[p.id] = [Math.round(p.x), Math.round(p.y), p.dir, p.mv ? 1 : 0, Math.round(p.z), p.score, p.pts, p.state, p.fall > 0 ? 1 : 0, p.passed ? 1 : 0, ...(this.game.pack ? this.game.pack(p) : [])];
    return out;
  }
  live(uid, all) {
    for (const id in all) {
      const p = this.players.find(q => q.id === id), a = all[id];
      if (!p || p.me || this.owns(p)) continue;
      [p.nx, p.ny, p.dir, p.nm, p.nz, p.score, p.pts, p.state] = a;
      p.passed = !!a[9];
      if (a[8] && !p.fall) { p.fall = 0.01; this.puff(p.x, p.y, 0xffffff, 5, 40, 'pt_puff'); } else if (!a[8]) p.fall = 0;
      if (this.game.unpack) this.game.unpack(this, p, a.slice(10));
    }
  }
  heard(src, type, a) {
    const p = this.players.find(q => q.id === src);
    if (!p || this.phase !== 'play') return;
    if (type === 'hit') { const o = this.players.find(q => q.id === a[0]); if (o && this.owns(o) && !o.fall && !o.state) this.hit(o, a[1], a[2]); }
    else if (this.game.event) this.game.event(this, p, type, a);
  }
  tell(p, type, ...a) { if (this.net) this.net.event(p.id, type, ...a); }

  // A fact the player got wrong or never met, kept for the last screen.
  remember(s) { if (s && !this.review.includes(s)) this.review.push(s); }

  // ---------- after ----------

  end(force) {
    if (this.phase !== 'play') return;
    this.phase = 'over';
    this.forced = force;
    this.shout(this.game.endWord || 'Time!');
    sfx.play('treasure');
    if (this.me) this.me.passed = this.game.passed(this, this.me);
    if (this.net) this.net.lastAt = 0;
    this.S.time.delayedCall(this.net ? 1900 : 1300, () => { if (!this.dead) this.results(); });
  }

  results() {
    const { S, card, me, net } = this;
    this.phase = 'results';
    this.resAt = Date.now();
    const crew = this.players.filter(p => !p.bot && !p.gone);
    // in a room the group passes together: one of you is enough
    this.won = !!this.forced || crew.some(p => p.passed);
    const stars = this.won ? Math.max(1, this.game.stars(this, me)) : 0;
    progressHook('learn', S, { spec: this.spec, won: this.won, stars, cls: S.myCls });
    sfx.play(this.won ? 'win' : 'lose');
    this.hud.setVisible(false); this.world.setVisible(false); this.camX = 0; this.camY = 0;
    card.removeAll(true);
    card.add(S.add.rectangle(0, 0, W, H, 0x120a20, 0.5).setOrigin(0));
    const order = this.players.filter(p => !p.gone).sort((a, b) => b.score - a.score);
    const place = order.indexOf(me) + 1, nth = ['', '1st', '2nd', '3rd', '4th'][place];
    const title = this.game.solo || this.game.team ? (this.won ? 'You did it!' : 'So close') : !this.won ? 'Not this time' : place === 1 ? 'You won!' : `You came ${nth}`;
    const t = txt(S, 128, 22, title, { title: true, size: 16, color: place === 1 && this.won ? GOLD : CREAM, ox: 0.5, oy: 0.5 }).setStroke('#120a18', 6);
    if (t.width > 236) t.setFontSize(12);
    card.add(t);
    const sub = this.won ? (me.passed || this.forced ? 'Passed' : 'Your friend passed it for the group') : 'Not passed yet: ' + this.game.goal.text;
    card.add(this.fit(this.text(128, 42, sub, 13, this.won ? GOOD : BAD), 236, 26, 13));
    for (let i = 0; i < 3; i++) { const st = S.add.star(104 + i * 24, 62, 5, 4, 9, i < stars ? 0xffd75e : 0x3a3058).setStrokeStyle(1, 0x120a18).setScale(0); card.add(st); this.tween({ targets: st, scale: 1, delay: 200 + i * 150, duration: 260, ease: 'Back.easeOut' }); }
    // the podium
    this.pod = [];
    const spots = order.length === 1 ? [[128, 40]] : this.game.team ? order.map((p, i) => [128 + (i - (order.length - 1) / 2) * 54, 40]) : [[100, 52], [156, 38], [48, 28], [206, 18]];
    order.forEach((p, i) => {
      const [x, h] = spots[i], base = 236, col = [0xffd75e, 0xc8d0e0, 0xd8965a, 0x8a7ab0][this.game.team ? 0 : i];
      const g = S.add.container(0, 90); card.add(g);
      g.add(S.add.rectangle(x, base, 50, h + 2, 0x120a18).setOrigin(0.5, 1)); g.add(S.add.rectangle(x, base - 1, 48, h, col).setOrigin(0.5, 1)); g.add(S.add.rectangle(x, base - h - 1, 48, 3, 0xffffff, 0.45).setOrigin(0.5, 0));
      if (order.length > 1 && !this.game.team) g.add(this.text(x, base - h / 2 - 1, String(i + 1), 16, INK));
      const key = heroKey(S, p.cls, p.tone), sheet = sheetFor(S, key), im = (sheet ? S.add.image(x, base - h + 1, sheet, heroFrame(2, 0)) : S.add.image(x, base - h + 1, key)).setOrigin(0.5, 1);
      g.add(im);
      const n = this.text(x, 245, p.me ? 'You' : p.name, 12, p.me ? '#8df4ff' : CREAM), sc = this.text(x, 257, this.game.team ? this.game.team(p) : String(p.score), 13, GOLD); n.setStroke('#120a18', 3); sc.setStroke('#120a18', 3); g.add([n, sc]);
      if (i === 0 && !this.game.team) g.add(S.add.image(x, base - h - 34, 'pt_crown'));
      this.tween({ targets: g, y: 0, delay: 120 * (order.length - i), duration: 420, ease: 'Back.easeOut' });
      this.pod.push({ im, sheet, y: base - h + 1, happy: this.game.team ? this.won : i === 0 });
    });
    // what to take away
    card.add(S.add.image(362, 119, plate(S, 214, 212, 'paper')));
    let y = 20;
    const head = (s, col) => { const h = this.text(262, y, s, 14, col, { ox: 0, oy: 0, align: 'left' }); card.add(h); y += 17; };
    const say = (s, max) => {
      if (y > max) return;
      const l = this.text(272, y, s, 12, INK, { ox: 0, oy: 0, align: 'left', wrap: 190 }); l.setLineSpacing(-2);
      if (y + l.height > max + 12) { l.destroy(); return; }
      card.add(S.add.rectangle(265, y + 7, 3, 3, 0x7a3fc0).setAngle(45)); card.add(l); y += l.height + 3;
    };
    const miss = this.review.slice(0, 3);
    if (miss.length) { head('Worth another look', '#a83a3a'); miss.forEach(s => say(s, 112)); y += 4; }
    head('Remember this', '#7a3fc0'); (this.spec.partyLearn || this.spec.learn || []).slice(0, 3).forEach(s => say(s, 204));
    // buttons
    const canAgain = !net || net.isStarter, go = () => this.leave(this.won), again = () => this.again();
    const btn = (x, w, s, fn, main) => card.add(button(S, x, 238, w, 18, s, fn, main ? { fill: 0x1f6b3a, hover: 0x2f8f52, stroke: 0xffd75e, size: 13 } : { size: 13 }));
    if (this.won) { btn(294, 84, 'Continue', go, true); if (canAgain) btn(384, 84, 'Play again', again); }
    else {
      if (canAgain) btn(256, 74, 'Try again', again, true);
      if (this.cards && !net) btn(334, 78, 'Slow version', () => { const f = this.cards; this.view.destroy(true); this.stop(); f(); });
      btn(416, 54, 'Leave', go, !canAgain);
    }
    this.resultKey = (c, fire) => { if (Date.now() - this.resAt < 900) return; if (fire) (this.won || !canAgain ? go : again)(); else if (c === 'Escape') go(); };
  }

  resultFrame() {
    const t = Date.now() / 1000;
    this.pod && this.pod.forEach((q, i) => { if (q.happy) { q.im.setY(q.y - Math.abs(Math.sin(t * 5)) * 7); if (q.sheet) q.im.setFrame(heroFrame(Math.floor(t * 5) % 8, 0)); } });
  }

  again() { const f = this.rematch; this.view.destroy(true); this.stop(); f(); }

  leave(won) {
    if (this.left) return;
    this.left = true;
    this.stop();
    this.onEnd(!!won);
  }
}
