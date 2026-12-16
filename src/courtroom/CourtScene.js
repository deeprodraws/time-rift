// "Make the Case": a courtroom round from a real legal fight in the textbook.
// This file only draws and listens. Every decision is in courtroom/rules.js, so
// in co-op one player (the host) runs the rules and the others see the result.
//
// Started with { caseId: 'ch12', back: { key, data } }. back is where Leave goes.

import { W, H, FONT_BODY } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, floatText, burst } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { startCase, playCard, object, tick, closing, won, RULES } from './rules.js';
import { courtNet } from './net.js';
import {
  paintValladolid, paintLectern, paintPeople, paintChair, paintCard, paintObject, bubble,
  HALL, CARD_W, CARD_H
} from './courtart.js';

const ROOMS = { valladolid: { paint: paintValladolid, layout: HALL } };
const INK = '#3a2412';
const GOLD = '#f2cd6a';
const YOU = 0x5f8fe0, THEM = 0xc8443a;

export default class CourtScene extends Phaser.Scene {
  constructor() { super('Court'); }

  init(data) {
    this.caseId = (data && data.caseId) || 'ch12';
    this.back = (data && data.back) || null;
    this.cfg = data || {};
  }

  preload() {
    const key = 'court_' + this.caseId;
    if (!this.cache.json.exists(key)) this.load.json(key, new URL(`../../data/courtroom/${this.caseId}.json`, import.meta.url).href);
  }

  create() {
    fitCamera(this);
    this.cd = this.cache.json.get('court_' + this.caseId);
    this.room = ROOMS[this.cd.room] || ROOMS.valladolid;
    try { music.play('story'); } catch (e) { /* no music on this computer */ }
    this.drawRoom();
    this.drawHud();
    this.net = courtNet(this, this.cd);
    this.lastN = 0;
    this.selected = null;
    this.picks = [];
    this.phase = 'intro';
    this.showIntro();
    this.input.keyboard.on('keydown', e => this.onKey(e));
  }

  // ---------------------------------------------------------------- the room
  drawRoom() {
    const L = this.room.layout, cd = this.cd;
    this.add.image(0, 0, this.room.paint(this)).setOrigin(0);
    paintLectern(this); paintPeople(this); paintChair(this); paintCard(this); paintObject(this);
    // candles flicker
    for (const [x, y] of L.candles) {
      const fl = this.add.circle(x, y - 8, 10, 0xffc060, 0.18).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: fl, alpha: 0.08, scale: 0.85, duration: 180 + Math.random() * 160, yoyo: true, repeat: -1 });
    }
    // dust drifting in the window light
    for (let i = 0; i < 18; i++) {
      const wx = L.windows[i % 2], t = Math.random();
      const p = this.add.rectangle(wx + t * 70 + Math.random() * 20, 70 + t * 170, 1, 1, 0xffecc0, 0.6);
      this.tweens.add({ targets: p, x: p.x + 8 + Math.random() * 10, y: p.y + 14 + Math.random() * 10, alpha: 0,
        duration: 3000 + Math.random() * 3000, repeat: -1, delay: Math.random() * 3000 });
    }
    // the judges sit behind the table, which is drawn again in front of them
    this.judges = L.judges.map((x, i) => {
      this.add.image(x, L.judgeY - 16, 'court_chair').setOrigin(0.5, 0);
      return this.add.sprite(x, L.judgeY + 21, 'court_' + cd.judges[i], 0).setOrigin(0.5, 1);
    });
    this.add.image(0, 0, 'court_' + cd.room).setOrigin(0).setCrop(L.dais.x, L.dais.y + 8, L.dais.w, 32);
    this.you = this.add.sprite(L.left.x, L.left.y + 6, 'court_' + cd.youKey, 0).setOrigin(0.5, 1);
    this.them = this.add.sprite(L.right.x, L.right.y + 6, 'court_' + cd.themKey, 0).setOrigin(0.5, 1);
    for (const s of [L.left, L.right]) this.add.image(s.x, s.y, 'court_lectern').setOrigin(0.5, 0.2);
    this.tweens.add({ targets: [this.you, this.them], y: '-=1', duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  pose(sprite, frame, ms = 900) {
    sprite.setFrame(frame);
    if (sprite.poseTimer) sprite.poseTimer.remove();
    sprite.poseTimer = this.time.delayedCall(ms, () => sprite.setFrame(0));
  }

  // ---------------------------------------------------------------- the HUD
  drawHud() {
    const cd = this.cd;
    this.add.rectangle(0, 0, W, 15, 0x0c0604, 0.72).setOrigin(0).setDepth(50);
    txt(this, 6, 1, `${cd.place.toUpperCase()}, ${cd.year}`, { size: 14, color: GOLD }).setDepth(51);
    this.streakText = txt(this, W - 6, 1, '', { size: 14, color: GOLD, ox: 1 }).setDepth(51);
    this.countText = txt(this, W / 2, 1, '', { size: 14, color: '#e8dcc0', ox: 0.5 }).setDepth(51);
    // the Scale: a brass bar that tips toward whoever is winning the room
    const sx = 140, sw = 200, sy = 22;
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(0x000000, 0.5).fillRoundedRect(sx - 6, sy - 4, sw + 12, 15, 4);
    g.fillStyle(0x2a1a0c, 1).fillRect(sx, sy, sw, 7);
    g.lineStyle(1, 0xc9a24a, 1).strokeRect(sx - 1, sy - 1, sw + 2, 9);
    this.scaleFill = this.add.graphics().setDepth(51);
    this.scaleMark = this.add.triangle(0, sy + 13, 0, 0, 8, 0, 4, -6, 0xf2cd6a).setDepth(52);
    this.add.rectangle(sx + sw / 2, sy - 2, 1, 11, 0xf2cd6a).setDepth(52);
    txt(this, sx - 10, sy - 2, cd.you, { size: 13, color: '#a9c8ff', ox: 1 }).setDepth(51);
    txt(this, sx + sw + 10, sy - 2, cd.them, { size: 13, color: '#ff9a8a' }).setDepth(51);
    this.scaleBox = { sx, sw, sy };
    this.shownScale = 0;

    this.bubbles = this.add.container(0, 0).setDepth(60);
    this.cards = this.add.container(0, 0).setDepth(70);
    this.obj = this.add.image(W - 92, 211, 'court_object').setOrigin(0).setDepth(70).setInteractive({ useHandCursor: true });
    this.objLabel = txt(this, W - 49, 238, 'OBJECT!', { title: true, size: 8, color: '#fff2e0', ox: 0.5, oy: 0.5 }).setDepth(71);
    this.objLabel.setStroke('#3a0a0a', 3);
    this.objHint = txt(this, W - 49, 256, 'press O', { size: 12, color: '#d9b8a0', ox: 0.5, oy: 0.5 }).setDepth(71);
    this.obj.on('pointerdown', () => this.tryObject());
    this.obj.on('pointerover', () => this.obj.setTint(0xffe0c0)).on('pointerout', () => this.obj.clearTint());
    this.overlay = this.add.container(0, 0).setDepth(200);
    this.setHudVisible(false);
  }

  setHudVisible(v) {
    this.cards.setVisible(v); this.obj.setVisible(v); this.objLabel.setVisible(v); this.objHint.setVisible(v); this.bubbles.setVisible(v);
  }

  // ---------------------------------------------------------------- the intro
  showIntro() {
    const cd = this.cd, o = this.overlay;
    const shade = this.add.rectangle(0, 0, W, H, 0x0a0503, 0.78).setOrigin(0);
    const title = txt(this, W / 2, 46, cd.title.toUpperCase(), { title: true, size: 12, color: GOLD, ox: 0.5 });
    const sub = txt(this, W / 2, 66, `${cd.place}, ${cd.year}`, { size: 16, color: '#e8dcc0', ox: 0.5 });
    o.add([shade, title, sub]);
    let i = 0, y = 92;
    const lines = [];
    const next = () => {
      if (i >= cd.intro.length) return this.showCharge();
      const t = txt(this, W / 2, y, cd.intro[i], { size: 15, color: '#f3e8cc', ox: 0.5, wrap: 380, align: 'center' }).setAlpha(0);
      o.add(t); lines.push(t);
      this.tweens.add({ targets: t, alpha: 1, duration: 400 });
      y += t.height + 6; i++;
      sfx.play('talk');
    };
    next();
    const hint = txt(this, W / 2, H - 18, 'Click or press Space to go on', { size: 13, color: '#b8a888', ox: 0.5 });
    o.add(hint);
    this.tweens.add({ targets: hint, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });
    this.advance = next;
    shade.setInteractive().on('pointerdown', () => this.advance && this.advance());
  }

  showCharge() {
    this.overlay.removeAll(true);
    const cd = this.cd;
    this.pose(this.judges[1], 1, 2600);
    const band = this.add.rectangle(0, 92, W, 64, 0x0a0503, 0.82).setOrigin(0);
    const who = txt(this, W / 2, 98, 'The commission asks', { size: 14, color: '#c8b898', ox: 0.5 });
    const q = txt(this, W / 2, 116, cd.charge, { title: true, size: 10, color: GOLD, ox: 0.5, wrap: 440, align: 'center' });
    const how = txt(this, W / 2, 138, 'Answer each claim with the evidence that answers it. If a claim is false, Object.', { size: 13, color: '#e8dcc0', ox: 0.5, wrap: 440, align: 'center' });
    this.overlay.add([band, who, q, how]);
    sfx.play('drum');
    this.advance = () => {
      this.advance = null;
      this.tweens.add({ targets: this.overlay.list, alpha: 0, duration: 300, onComplete: () => { this.overlay.removeAll(true); this.begin(); } });
    };
    this.time.delayedCall(5000, () => this.advance && this.advance());
    band.setInteractive().on('pointerdown', () => this.advance && this.advance());
  }

  begin() {
    this.phase = 'claims';
    this.net.start();
    this.setHudVisible(true);
  }

  // ---------------------------------------------------------------- input
  onKey(e) {
    const k = e.key.toLowerCase();
    if ((k === ' ' || k === 'enter') && this.advance) return this.advance();
    if (this.phase === 'claims') {
      if (k >= '1' && k <= '5') this.tryCard(this.st.table[+k - 1]);
      else if (k === 'o') this.tryObject();
      else if (k === 'tab') { e.preventDefault && e.preventDefault(); this.cycleClaim(); }
    } else if (this.phase === 'closing' && k >= '1' && k <= '4') this.pickClosing(this.cd.closing.lines[+k - 1].id);
  }

  target() {
    const open = this.st.open;
    if (!open.length) return null;
    return open.find(o => o.id === this.selected) ? this.selected : open[0].id;
  }

  cycleClaim() {
    const open = this.st.open; if (open.length < 2) return;
    const i = open.findIndex(o => o.id === this.target());
    this.selected = open[(i + 1) % open.length].id; sfx.play('select'); this.renderBubbles();
  }

  tryCard(cardId) {
    const claimId = this.target();
    if (!cardId || !claimId || this.phase !== 'claims' || this.holdUntil > this.time.now) return;
    this.flyCard(cardId, claimId);
    this.net.act({ kind: 'card', card: cardId, claim: claimId });
  }

  tryObject() {
    const claimId = this.target();
    if (!claimId || this.phase !== 'claims' || this.holdUntil > this.time.now) return;
    this.net.act({ kind: 'object', claim: claimId });
  }

  // the host's rules, used by net.js
  apply(st, a, who) {
    if (a.kind === 'card') playCard(st, this.cd, a.card, a.claim, who);
    else if (a.kind === 'object') object(st, this.cd, a.claim, who);
    else if (a.kind === 'closing') closing(st, this.cd, a.picks);
  }
  newState(players, seed) { return startCase(this.cd, players, seed); }
  step(st, dt) { if (!(this.holdUntil > this.time.now)) tick(st, this.cd, dt); }

  // ---------------------------------------------------------------- each frame
  update(time, delta) {
    if (!this.net || !this.net.state()) return;
    this.net.update(delta / 1000);
    this.st = this.net.state();
    for (const ev of this.st.events) if (ev.n > this.lastN) { this.lastN = ev.n; this.onEvent(ev); }
    this.renderScale(delta);
    this.renderTop();
    if (this.phase === 'claims') {
      // while the record is read out, the next claim waits quietly behind it
      this.bubbles.setAlpha(this.holdUntil > this.time.now ? 0 : Math.min(1, this.bubbles.alpha + delta / 250));
      this.renderBubbles(); this.renderCards();
    }
  }

  renderTop() {
    const st = this.st;
    const m = 1 + Math.min(st.streak, RULES.maxStreak - 1);
    this.streakText.setText(st.streak ? `Streak ${st.streak}  x${m}` : 'Streak 0');
    this.streakText.setColor(st.streak >= 2 ? '#ffe27a' : '#c8b898');
    this.countText.setText(this.phase === 'claims' ? `Claim ${Math.min(st.done + 1, st.total)} of ${st.total}` : '');
  }

  renderScale(delta) {
    const { sx, sw, sy } = this.scaleBox;
    this.shownScale += (this.st.scale - this.shownScale) * Math.min(1, delta / 160);
    const mid = sx + sw / 2, x = mid + (this.shownScale / 100) * (sw / 2);
    const g = this.scaleFill; g.clear();
    // your colour grows across the bar as you win the room
    g.fillStyle(YOU, 1).fillRect(sx, sy + 1, x - sx, 5);
    g.fillStyle(THEM, 1).fillRect(x, sy + 1, sx + sw - x, 5);
    g.fillStyle(0xffffff, 0.25).fillRect(sx, sy + 1, sw, 1);
    this.scaleMark.setPosition(x - 4, sy + 13);
  }

  claimRows() {
    const n = this.st.open.length;
    return n <= 1 ? [150] : n === 2 ? [128, 168] : [112, 146, 180];
  }

  renderBubbles() {
    const c = this.bubbles, st = this.st, L = this.room.layout;
    const key = st.open.map(o => o.id).join() + '|' + this.target();
    if (key !== this.bubbleKey) {
      this.bubbleKey = key;
      c.removeAll(true);
      this.bubbleParts = {};
      const rows = this.claimRows();
      st.open.forEach((o, i) => {
        const claim = this.cd.claims.find(x => x.id === o.id);
        const y = rows[i], x = 124, w = 252, h = 30;
        const lit = st.open.length > 1 && o.id === this.target();
        const g = this.add.graphics();
        bubble(this, g, x, y, w, h, L.right.x - 12, L.right.y - 30, lit);
        const t = txt(this, x + 26, y + h / 2, claim.text, { size: 14, color: INK, oy: 0.5, wrap: w - 32 });
        if (t.height > h - 2) t.setFontSize(12);
        const ring = this.add.graphics();
        const hit = this.add.rectangle(x, y, w, h, 0, 0).setOrigin(0).setInteractive({ useHandCursor: true })
          .on('pointerdown', () => { this.selected = o.id; sfx.play('select'); this.renderBubbles(); });
        c.add([g, t, ring, hit]);
        this.bubbleParts[o.id] = { ring, x, y, h };
      });
    }
    // clock rings
    for (const o of st.open) {
      const p = this.bubbleParts[o.id]; if (!p) continue;
      const f = Math.max(0, o.left / o.max);
      const cx = p.x + 13, cy = p.y + p.h / 2;
      p.ring.clear();
      p.ring.fillStyle(0x4a2a16, 0.25).fillCircle(cx, cy, 8);
      p.ring.lineStyle(3, f < 0.3 ? 0xc8443a : 0x8a6a2c, 1);
      p.ring.beginPath(); p.ring.arc(cx, cy, 7, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2, false); p.ring.strokePath();
    }
  }

  renderCards() {
    const st = this.st;
    const key = st.table.join();
    if (key === this.cardKey) return;
    this.cardKey = key;
    this.cards.removeAll(true);
    this.cardPos = {};
    st.table.forEach((id, i) => {
      const card = this.cd.cards.find(c => c.id === id);
      const x = 6 + i * 75, y = 210;
      const box = this.add.container(x, y);
      const img = this.add.image(0, 0, 'court_card').setOrigin(0);
      const t = txt(this, 5, 9, card.text, { size: 12, color: INK, wrap: CARD_W - 11, spacing: -3 });
      for (let size = 11; t.height > CARD_H - 14 && size >= 11; size--) t.setFontSize(size);
      const num = txt(this, CARD_W - 9, 6, String(i + 1), { size: 11, color: '#f3d0b0', ox: 0.5, oy: 0.5 });
      box.add([img, t, num]);
      img.setInteractive({ useHandCursor: true })
        .on('pointerover', () => this.tweens.add({ targets: box, y: y - 4, duration: 90 }))
        .on('pointerout', () => this.tweens.add({ targets: box, y, duration: 90 }))
        .on('pointerdown', () => this.tryCard(id));
      this.cards.add(box);
      this.cardPos[id] = { x, y, box };
      box.setAlpha(0); this.tweens.add({ targets: box, alpha: 1, duration: 250, delay: i * 30 });
    });
  }

  flyCard(cardId, claimId) {
    const p = this.cardPos && this.cardPos[cardId]; if (!p) return;
    const b = this.bubbleParts && this.bubbleParts[claimId];
    const ghost = this.add.image(p.x, p.y, 'court_card').setOrigin(0).setDepth(80);
    this.tweens.add({ targets: ghost, x: b ? b.x + 90 : 200, y: b ? b.y : 150, scale: 0.6, alpha: 0, duration: 260, onComplete: () => ghost.destroy() });
  }

  // ---------------------------------------------------------------- what happened
  onEvent(ev) {
    const cd = this.cd;
    const claim = ev.claim && cd.claims.find(c => c.id === ev.claim);
    const b = this.bubbleParts && this.bubbleParts[ev.claim];
    const at = b ? { x: b.x + 126, y: b.y - 10 } : { x: 250, y: 140 };
    switch (ev.type) {
      case 'claim':
        this.pose(this.them, 1, 1100); sfx.play('talk'); break;
      case 'right':
        this.pose(this.you, 1, 1100); this.pose(this.them, 2, 900);
        sfx.play('ok'); burst(this, at.x, at.y + 18, 0xf2cd6a, 14, 40);
        floatText(this, at.x, at.y, ev.mult > 1 ? `Well argued! x${ev.mult}` : 'Well argued!', '#ffe27a');
        this.nodJudges();
        break;
      case 'irrelevant':
        sfx.play('bad'); this.shake(ev.card);
        floatText(this, at.x, at.y, 'Irrelevant to this claim.', '#ffb08a');
        this.pose(this.them, 1, 700);
        break;
      case 'notanswer':
        sfx.play('bad'); this.shake(ev.card);
        floatText(this, at.x, at.y, "That doesn't answer it. Is the claim even true?", '#ffb08a');
        break;
      case 'sustained':
        this.objectionSlam(claim.truth);
        break;
      case 'overruled':
        sfx.play('bad'); this.cameras.main.shake(120, 0.004);
        floatText(this, at.x, at.y, 'Overruled. Answer his argument with evidence.', '#ffb08a');
        this.pose(this.them, 1, 900);
        break;
      case 'timeout':
        sfx.play('hit');
        floatText(this, 250, 140, 'Nobody answered. The claim stands.', '#ffb08a');
        this.pose(this.them, 1, 900); this.pose(this.you, 2, 700);
        break;
      case 'closing':
        this.time.delayedCall(900, () => this.showClosing());
        break;
      case 'verdict':
        this.time.delayedCall(400, () => this.showVerdict(ev));
        break;
    }
  }

  shake(cardId) {
    const p = this.cardPos && this.cardPos[cardId]; if (!p) return;
    this.tweens.add({ targets: p.box, x: p.x + 3, duration: 40, yoyo: true, repeat: 3, onComplete: () => p.box.setX(p.x) });
  }

  nodJudges() {
    this.judges.forEach((j, i) => this.tweens.add({ targets: j, y: j.y + 1, duration: 120, yoyo: true, delay: i * 70 }));
  }

  objectionSlam(truth) {
    sfx.play('super');
    this.cameras.main.shake(180, 0.006);
    this.pose(this.you, 1, 1600); this.pose(this.them, 2, 1600);
    const big = txt(this, W / 2, 96, 'OBJECTION!', { title: true, size: 20, color: '#fff2e0', ox: 0.5, oy: 0.5 }).setDepth(301);
    big.setStroke('#8e1a1a', 6).setScale(2.4).setAlpha(0);
    this.tweens.add({ targets: big, scale: 1, alpha: 1, duration: 180, ease: 'Back.easeOut' });
    const strip = this.add.container(0, 0).setDepth(300);
    const head = txt(this, W / 2, 116, 'Sustained. The record says:', { size: 13, color: '#7a1616', ox: 0.5 });
    const body = txt(this, W / 2, 129, truth, { size: 13, color: INK, ox: 0.5, wrap: 366, align: 'center' });
    const bg = this.add.rectangle(W / 2, 112, 384, body.height + 24, 0xf3e8cc, 0.97).setOrigin(0.5, 0).setStrokeStyle(1, 0x8a6a2c);
    strip.add([bg, head, body]); strip.setAlpha(0);
    this.holdUntil = this.time.now + 3600;      // the claim clocks wait while you read
    this.tweens.add({ targets: strip, alpha: 1, duration: 200, delay: 250 });
    this.time.delayedCall(3600, () => this.tweens.add({ targets: [big, strip], alpha: 0, duration: 300, onComplete: () => { big.destroy(); strip.destroy(true); } }));
  }

  // ---------------------------------------------------------------- closing
  showClosing() {
    this.phase = 'closing';
    this.setHudVisible(false);
    const cd = this.cd, o = this.overlay;
    o.removeAll(true);
    this.picks = [];
    const shade = this.add.rectangle(0, 0, W, H, 0x0a0503, 0.55).setOrigin(0);
    const head = txt(this, W / 2, 104, cd.closing.prompt, { size: 15, color: '#f3e8cc', ox: 0.5, wrap: 440, align: 'center' });
    head.setStroke('#120a06', 3);
    o.add([shade, head]);
    this.closingBoxes = cd.closing.lines.map((l, i) => {
      const x = 14 + i * 116, y = 132;
      const box = this.add.container(x, y);
      const img = this.add.image(0, 0, 'court_card').setOrigin(0).setScale(1.5, 1.2);
      const t = txt(this, 8, 6, l.text, { size: 13, color: INK, wrap: 92 });
      const num = txt(this, 98, 3, String(i + 1), { size: 12, color: '#f3d0b0', ox: 0.5, oy: 0.5 });
      box.add([img, t, num]);
      img.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pickClosing(l.id));
      o.add(box);
      return { id: l.id, box, img };
    });
  }

  pickClosing(id) {
    if (this.phase !== 'closing') return;
    const k = this.picks.indexOf(id);
    if (k >= 0) this.picks.splice(k, 1); else this.picks.push(id);
    sfx.play('select');
    for (const c of this.closingBoxes) {
      const on = this.picks.includes(c.id);
      c.img.setTint(on ? 0xfff0b0 : 0xffffff);
      c.box.y = on ? 124 : 132;
    }
    if (this.picks.length === 2) {
      this.phase = 'deliberating';
      this.time.delayedCall(500, () => this.net.act({ kind: 'closing', picks: this.picks.slice() }));
    }
  }

  // ---------------------------------------------------------------- verdict
  showVerdict(ev) {
    this.phase = 'verdict';
    const cd = this.cd, o = this.overlay, st = this.st;
    o.removeAll(true);
    const youWon = won(st);
    this.pose(this.judges[1], 1, 3000);
    this.pose(youWon ? this.you : this.them, 1, 3000);
    this.pose(youWon ? this.them : this.you, 2, 3000);
    sfx.play(youWon ? 'super' : 'phase');
    const shade = this.add.rectangle(0, 0, W, H, 0x0a0503, 0.6).setOrigin(0);
    const line = ev.good === 2 ? 'A closing that ties your whole case together.' : ev.good === 1 ? 'Half of that closing landed.' : 'That closing helped the other side.';
    const head = txt(this, W / 2, 40, youWon ? 'THE ROOM IS YOURS' : `${cd.them.toUpperCase()} CARRIES THE ROOM`, { title: true, size: 11, color: youWon ? GOLD : '#ff9a8a', ox: 0.5 });
    head.setStroke('#120a06', 4);
    const sub = txt(this, W / 2, 56, `${line} ${st.right} strong answers, best streak ${st.best}.`, { size: 14, color: '#e8dcc0', ox: 0.5 });
    // the record of what really happened, on an old sheet
    const sheet = this.add.rectangle(W / 2, 148, 420, 136, 0xefe2c2).setStrokeStyle(2, 0x8a6a2c);
    const sh = this.add.rectangle(W / 2 + 3, 151, 420, 136, 0x000000, 0.4);
    const t1 = txt(this, W / 2, 86, cd.outcome.title, { title: true, size: 8, color: '#7a1616', ox: 0.5 });
    const body = txt(this, 36, 100, cd.outcome.text.join('\n\n'), { size: 13, color: INK, wrap: 408, spacing: -2 });
    o.add([shade, head, sub, sh, sheet, t1, body]);
    const again = button(this, W / 2 - 104, 226, 96, 20, 'Argue again', () => this.scene.restart(this.cfg), { size: 13 });
    const leave = button(this, W / 2 + 8, 226, 96, 20, 'Leave', () => this.leave(), { size: 13 });
    o.add([again, leave]);
    this.advance = null;
    if (this.cfg.onDone) try { this.cfg.onDone({ won: youWon, scale: st.scale }); } catch (e) { /* keep going */ }
  }

  leave() {
    if (this.net) this.net.stop();
    if (this.back && this.back.key) this.scene.start(this.back.key, this.back.data || {});
    else this.scene.restart(this.cfg);
  }
}
