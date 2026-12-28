// The Descent, the solo game of the Knowledge Arena. You stand on a glowing disc
// in a shaft through eight buried ages. Seven questions, 25 seconds each, one
// accepted answer per question. A refused answer costs nothing but time, and the
// rarer the answer, the further down the disc sinks.
//
// Two ways to play: Today's Dive (the same seven for everyone, the first try of
// the day counts) and Free Dive (new questions, from the units you pick).
//
// This file only draws and listens. The rules are in arena/descent.js, the shaft
// is painted by arena/descentart.js.
//
// Started with { cls, back: { scene, data } }.

import { W, H } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, floatText, burst } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { rand } from '../core/util.js';
import { makeContext, poolFor } from './rules.js';
import { DIVE, TIERS, startDive, tick, answer, next, missed, chapterOf, yearAt, yearText, ageAt, daySeed } from './descent.js';
import { buildShaft, BAND } from './descentart.js';
import { lightTex } from './fire.js';
import { makeAnswerField } from './field.js';
import { UNITS, chaptersFor, coveredChapters, startedUnits } from './units.js';
import { BUDDIES, SHEET, frameOf, daysOf, has, buddyOf, addDay } from './buddies.js';
import { need, isReady, hurry } from '../core/stages.js';
import { shareText, shareUrl, copyText } from './share.js';
import { CURRENT_CHAPTER } from '../front.js';

const SAVE = 'timeRift.descent';
const DISC_Y = 150;                       // where the disc rides on the screen
const PER_POINT = BAND / 100;             // a hundred points is one age
const REMEMBER = 35;                      // free dives avoid this many recent questions
const tierOf = id => TIERS.find(t => t.id === id);
const num = css => parseInt(css.slice(1), 16);
export const GOOD = { fill: 0x1f6b3a, hover: 0x2f8f52, stroke: 0x8fe88f };

// { day, score, best, seen: [question ids], days: days Today's Dive was finished, buddy: id }
export function loadDives() { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch { return {}; } }
function store(v) { try { localStorage.setItem(SAVE, JSON.stringify(v)); } catch { /* private window: play on without saving */ } }

export default class DescentScene extends Phaser.Scene {
  constructor(key = 'Descent') { super(key); }

  init(data) {
    this.cls = (data && data.cls) || 'knight';
    this.back = (data && data.back) || { scene: 'Archive', data: { cls: this.cls } };
  }

  preload() {
    this.load.json('arenaEntries', 'data/arena/entries.json');
    this.load.json('arenaPrompts', 'data/arena/prompts.json');
    this.load.json('arenaChapters', 'data/arena/chapters.json');
    if (!this.textures.exists(SHEET.key)) this.load.spritesheet(SHEET.key, SHEET.file, { frameWidth: SHEET.size, frameHeight: SHEET.size });
  }

  create() {
    fitCamera(this);
    this.ctx = makeContext(this.cache.json.get('arenaEntries'), this.cache.json.get('arenaPrompts'));
    this.shaft = buildShaft(this);
    this.dive = this.live = null;
    this.units = new Set(startedUnits());
    this.depth = this.depthTo = 0;        // in points: what is shown, and where it is going
    this.sureUntil = 0;

    this.trail = this.add.container(0, 0);
    this.glow = this.add.image(W / 2, DISC_Y + 2, lightTex(this, 'light_disc', '110,220,255')).setBlendMode(Phaser.BlendModes.ADD);
    this.disc = this.add.image(W / 2, DISC_Y + 2, this.shaft.disc).setOrigin(0.5, 0.25).setScale(0.5);
    this.hop = { y: 0 };
    this.hero = this.add.image(W / 2, DISC_Y + 4, SHEET.key).setOrigin(0.5, SHEET.feet).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.poke());
    this.calm();
    this.motes = Array.from({ length: 22 }, () => {
      const m = this.add.rectangle(rand(176, 304), rand(0, H), 1, 2, 0x9be8ff);
      m.v = rand(4, 14); m.ph = rand(0, 6.28);
      return m;
    });

    this.page = this.add.container(0, 0);
    this.input.keyboard.on('keydown-ESC', () => this.escape());
    for (const k of ['ENTER', 'SPACE']) this.input.keyboard.on('keydown-' + k, ev => { if (!ev.repeat) this.go(); });
    this.events.once('shutdown', () => this.dropField());
    music.play('story');
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.showStart();
  }

  // ---------- pages ----------

  clearPage() {
    this.dropField();
    hurry(false);
    this.page.removeAll(true);
    this.live = null;
    this.resting = this.picking = false;
    this.calm();
  }

  dropField() {
    if (this.field) this.field.remove();
    this.field = null;
  }

  say(x, y, str, o) {
    const t = txt(this, x, y, str, o);
    this.page.add(t);
    return t;
  }

  btn(x, y, w, h, label, fn, o) {
    const b = button(this, x, y, w, h, label, fn, o);
    this.page.add(b);
    return b;
  }

  // A dark plate with a gold edge, for words over the painted shaft.
  plate(x, y, w, h, a = 0.9) {
    const p = this.add.rectangle(x, y, w, h, 0x120e1c, a).setOrigin(0).setStrokeStyle(1, 0xd9b25a);
    this.page.add(p);
    return p;
  }

  // ---------- the buddy on the disc ----------

  calm() {
    if (this.poseEnd) this.poseEnd.remove();
    this.poseEnd = null;
    if (this.glints) this.glints.remove();
    this.glints = null;
    this.buddy = buddyOf(loadDives());
    this.hero.setFrame(frameOf(this.buddy)).setX(W / 2);
  }

  // Arms up and a few hops. Gold stays until the next question.
  cheer(hops = 1, gold = false) {
    this.calm();
    this.hero.setFrame(frameOf(this.buddy, true, gold));
    this.tweens.killTweensOf(this.hop);
    this.hop.y = 0;
    this.tweens.add({ targets: this.hop, y: -9, duration: 130, yoyo: true, repeat: hops - 1, ease: 'Quad.easeOut' });
    if (gold) this.glints = this.time.addEvent({ delay: 170, loop: true, callback: () => this.glint() });
    else this.poseEnd = this.time.delayedCall(500 + hops * 260, () => this.calm());
  }

  // A small white star on the golden buddy.
  glint() {
    const x = Math.round(W / 2 + rand(-22, 22)), y = Math.round(this.hero.y - rand(8, 56));
    const bars = [[9, 1], [1, 9], [3, 3]].map(([w, h]) => this.add.rectangle(x, y, w, h, 0xfffbe0));
    this.tweens.add({ targets: bars, scale: { from: 0.2, to: 1 }, duration: 150, yoyo: true, onComplete: () => bars.forEach(b => b.destroy()) });
  }

  shake() {
    this.calm();
    this.tweens.add({ targets: this.hero, x: { from: W / 2 - 3, to: W / 2 }, duration: 60, repeat: 3, yoyo: true, onComplete: () => this.hero.setX(W / 2) });
  }

  // Tapped: on the start page it opens the list, in a dive it does its trick.
  poke() {
    if (this.resting) { sfx.play('select'); this.showBuddies(); return; }
    if (!this.live || this.dive.phase === 'found') return;
    sfx.play('talk');
    this.cheer(2);
    this.time.delayedCall(30, () => { if (this.field && this.dive && this.dive.phase !== 'found') this.field.focus(); });
  }

  buddyButton() {
    this.resting = true;
    this.btn(284, 126, 50, 17, 'Buddies', () => this.showBuddies(), { stroke: 0x7df0ff });
  }

  showBuddies() {
    this.clearPage();
    this.picking = true;
    this.dive = null;
    this.depthTo = 0;
    const saved = loadDives(), days = daysOf(saved);
    this.plate(14, 5, 452, 236, 0.97);
    this.say(24, 18, 'DIG BUDDIES', { title: true, size: 12, oy: 0.5, color: '#7df0ff' });
    this.say(456, 18, `Daily dives finished: ${days}`, { ox: 1, oy: 0.5, color: '#ffd75e' });
    BUDDIES.forEach((b, i) => {
      const x = 22 + (i % 4) * 110, y = 31 + (i >> 2) * 104, open = has(saved, b), mine = b === this.buddy;
      const cell = this.add.rectangle(x, y, 106, 100, mine ? 0x3a2f14 : 0x1e1830).setOrigin(0).setStrokeStyle(mine ? 2 : 1, mine ? 0xffd75e : open ? 0x7df0ff : 0x55506a);
      const pic = this.add.image(x + 53, y + 70, SHEET.key, frameOf(b)).setOrigin(0.5, SHEET.feet);
      if (!open) pic.setTintFill(0x4d4574);
      this.page.add([cell, pic]);
      this.say(x + 53, y + 78, b.name, { ox: 0.5, oy: 0.5, color: open ? '#ffffff' : '#8a86a0' });
      this.say(x + 53, y + 91, mine ? 'Diving with you' : open ? 'Pick' : `${b.days} dives`, { ox: 0.5, oy: 0.5, color: mine ? '#ffd75e' : open ? '#9be79b' : '#c9b8ff' });
      cell.setInteractive({ useHandCursor: open }).on('pointerdown', () => {
        if (open) { this.pick(b); return; }
        sfx.play('bad');
        this.tweens.add({ targets: pic, x: { from: x + 50, to: x + 53 }, duration: 50, repeat: 2, yoyo: true, onComplete: () => pic.setX(x + 53) });
      });
      if (open) cell.on('pointerover', () => pic.setFrame(frameOf(b, true))).on('pointerout', () => pic.setFrame(frameOf(b)));
    });
    this.btn(180, 247, 120, 18, 'Done', () => this.showStart());
  }

  // Take this buddy along, and let it say hello on the disc.
  pick(b) {
    store({ ...loadDives(), buddy: b.id });
    sfx.play('find');
    this.showStart();
    this.cheer(2);
  }

  // Over the results: today's dive brought a new buddy.
  showNew(b) {
    const back = this.add.rectangle(0, 0, W, H, 0x05030a, 0.75).setOrigin(0).setInteractive();
    this.page.add(back);
    this.plate(130, 44, 220, 176, 1);
    this.say(240, 60, 'NEW BUDDY!', { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    const glow = this.add.image(240, 130, lightTex(this, 'light_disc', '110,220,255')).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(170, 120);
    const pic = this.add.image(240, 166, SHEET.key, frameOf(b, true)).setOrigin(0.5, SHEET.feet).setScale(0.2);
    this.page.add([glow, pic]);
    this.tweens.add({ targets: pic, scale: 1.5, duration: 420, ease: 'Back.easeOut' });
    this.say(240, 180, b.name, { ox: 0.5, oy: 0.5, color: '#ffffff' });
    this.btn(140, 194, 96, 18, 'Dive with it', () => this.pick(b), GOOD);
    const later = this.btn(244, 194, 96, 18, 'Later', () => parts.forEach(o => o.destroy()));
    const parts = this.page.list.slice(this.page.list.indexOf(back));
    this.time.delayedCall(300, () => { if (later.active) sfx.play('treasure'); });
  }

  showStart() {
    this.clearPage();
    this.dive = null;
    this.depthTo = 0;
    const saved = loadDives(), done = saved.day === daySeed();

    this.plate(28, 8, 424, 62, 0.94);
    this.say(240, 24, 'THE DESCENT', { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#7df0ff' });
    this.say(240, 41, '7 questions. Name one thing that fits.', { ox: 0.5, oy: 0.5, color: '#ffffff' });
    this.say(240, 56, 'Rarer answers sink you deeper. Wrong ones only cost time.', { ox: 0.5, oy: 0.5, color: '#c9b8ff' });

    // Today's Dive
    this.plate(24, 170, 172, 70, 0.94);
    this.say(110, 180, `Chapters 1 to ${CURRENT_CHAPTER}, same for all`, { ox: 0.5, oy: 0.5, color: '#c9b8ff' });
    this.btn(34, 190, 152, 24, "TODAY'S DIVE", () => this.begin(true), { ...GOOD, title: true });
    this.say(110, 226, done ? `Today: ${saved.score} of ${DIVE.perfect}` : 'Not played yet today', { ox: 0.5, oy: 0.5, color: done ? '#ffd75e' : '#9be79b' });

    this.buddyButton();
    this.freeDive(204);
    this.btn(180, 247, 120, 18, 'Other games', () => this.leave());
  }

  // The Free Dive panel, with its left edge at x.
  freeDive(x) {
    const saved = loadDives();
    this.plate(x, 170, 252, 70, 0.94);
    this.say(x + 126, 180, 'New questions from these units:', { ox: 0.5, oy: 0.5, color: '#c9b8ff' });
    UNITS.forEach((u, i) => {
      const on = this.units.has(u.n);
      this.btn(x + 9 + i * 26, 190, 23, 20, String(u.n), () => { on ? this.units.delete(u.n) : this.units.add(u.n); this.repick(); },
        on ? GOOD : { color: '#77748a', stroke: 0x55506a });
    });
    if (this.enough()) this.btn(x + 9, 215, 152, 21, 'FREE DIVE', () => this.begin(false), { ...GOOD, title: true });
    else this.say(x + 85, 226, 'Turn on more units', { ox: 0.5, oy: 0.5, color: '#ff8a8a' });
    this.say(x + 207, 226, saved.best ? `Best: ${saved.best}` : '', { ox: 0.5, oy: 0.5, color: '#ffd75e' });
  }

  enough() { return this.units.size > 0 && poolFor(this.ctx, this.chapters()).length >= DIVE.questions; }
  chapters() { return chaptersFor(this.units); }
  repick() { this.showStart(); }           // after a unit is switched
  menuLabel() { return 'Dive menu'; }

  begin(today) {
    const saved = loadDives();
    this.today = today;
    this.clock = 0;
    this.depth = this.depthTo = 0;
    this.dive = today
      ? startDive(this.ctx, { chapters: coveredChapters(), seed: daySeed(), now: 0 })
      : startDive(this.ctx, { chapters: this.chapters(), seed: 1 + Math.floor(Math.random() * 1e9), now: 0, avoid: saved.seen || [] });
    if (!today) store({ ...saved, seen: [...this.dive.list, ...(saved.seen || []).filter(id => !this.dive.list.includes(id))].slice(0, REMEMBER) });
    this.showDive();
  }

  // ---------- the dive ----------

  showDive() {
    this.clearPage();
    this.plate(56, 4, 368, 42, 0.95);
    const question = this.say(240, 25, '', { ox: 0.5, oy: 0.5, color: '#f6e9c2', wrap: 352, align: 'center', spacing: -3 });
    const timeBack = this.add.rectangle(114, 49, 250, 7, 0x140e24).setOrigin(0).setStrokeStyle(1, 0xd9b25a);
    const time = this.add.rectangle(115, 50, 248, 5, 0x8fe88f).setOrigin(0);
    this.page.add([timeBack, time]);
    const seconds = this.say(370, 52, '', { oy: 0.5 }).setStroke('#120a18', 4);
    this.say(W - 4, 254, '[ESC] Leave', { ox: 1, color: '#ffd75e' }).setStroke('#120a18', 4).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.escape());

    // left: a socket for each question, filled with what you found
    this.plate(6, 62, 48, 8 + DIVE.questions * 20, 0.8);
    const sockets = Array.from({ length: DIVE.questions }, (_, i) => {
      const y = 76 + i * 20;
      const gem = this.add.rectangle(18, y, 9, 9, 0x2a2440).setAngle(45).setStrokeStyle(1, 0x77748a);
      this.page.add(gem);
      return { gem, label: this.say(40, y, '', { ox: 0.5, oy: 0.5 }) };
    });

    // right: how deep, and when that is
    this.plate(376, 62, 98, 48, 0.85);
    const year = this.say(425, 73, '', { ox: 0.5, oy: 0.5, size: 16, color: '#ffffff' });
    const age = this.say(425, 85, '', { ox: 0.5, size: 13, color: '#c9b8ff', wrap: 94, align: 'center', spacing: -3 });
    const rail = this.add.rectangle(466, 118, 4, 126, 0x120e1c, 0.9).setOrigin(0.5, 0).setStrokeStyle(1, 0xd9b25a);
    this.page.add(rail);
    for (let i = 0; i <= 7; i++) this.page.add(this.add.rectangle(466, 119 + i * 17.7, 8, 1, 0xd9b25a));
    const marker = this.add.triangle(458, 118, 0, 0, 0, 10, 7, 5, 0x7df0ff).setOrigin(0.5);
    const points = this.say(450, 118, '', { ox: 1, oy: 0.5, color: '#7df0ff' }).setStroke('#120a18', 4);
    this.page.add(marker);

    const word = this.say(240, 240, '', { ox: 0.5, oy: 0.5 }).setStroke('#120a18', 5);
    const card = this.add.container(0, 0);
    this.page.add(card);
    this.live = { question, time, seconds, sockets, year, age, marker, points, word, card, wordUntil: 0, ageName: ageAt(0).name, cardAt: 0 };
    this.field = makeAnswerField(this, { send: () => this.send(), escape: () => this.escape() });
    this.ask();
  }

  ask() {
    const d = this.dive, L = this.live;
    this.calm();
    L.card.removeAll(true);
    L.word.setText('');
    L.question.setText(this.ctx.prompts[d.list[d.index]].text);
    L.question.setScale(0.9);
    this.tweens.add({ targets: L.question, scale: 1, duration: 200, ease: 'Back.easeOut' });
    L.hurry = 6;
    this.field.style.display = '';
    this.field.value = '';
    this.field.placeholder = 'Type one answer, then Enter';
    this.field.place();
    this.field.focus();
    sfx.play('whoosh');
  }

  send() {
    const text = this.field.value, L = this.live;
    if (!this.dive || !text.trim()) return;
    const r = answer(this.dive, this.ctx, text, this.clock);
    if (!r) return;
    if (r.refused) {
      const vague = r.refused === 'vague';
      sfx.play(vague ? 'talk' : 'bad');
      L.word.setText(vague ? 'Which one? Type more of it.' : 'Not in the archive. Try another!').setColor(vague ? '#ffd75e' : '#ff8a8a');
      L.wordUntil = this.time.now + 2200;
      // keep the words when they only need finishing
      if (vague) this.field.setSelectionRange(text.length, text.length); else this.field.value = '';
      if (!vague) this.shake();
      return;
    }
    this.found(r);
  }

  // Answered, or out of time: show what it was worth and sink.
  found(f) {
    const d = this.dive, L = this.live, t = f.tier && tierOf(f.tier);
    this.field.blur();
    this.field.style.display = 'none';
    L.word.setText('');
    L.cardAt = this.time.now;
    this.depthTo = d.points;
    const socket = L.sockets[d.finds.length - 1];
    socket.label.setText(t ? String(t.points) : '0').setColor(t ? t.color : '#8a86a0');
    socket.gem.setFillStyle(t ? num(t.color) : 0x3a3448).setStrokeStyle(1, t ? 0xffffff : 0x55506a);
    this.tweens.add({ targets: socket.gem, scale: { from: 2.4, to: 1 }, duration: 380, ease: 'Back.easeOut' });

    const put = o => { L.card.add(o); return o; };
    const line = (y, str, o) => put(txt(this, 240, y, str, { ox: 0.5, oy: 0.5, ...o }));
    put(this.add.rectangle(84, 178, 312, 86, 0x120e1c, 0.96).setOrigin(0).setStrokeStyle(2, t ? num(t.color) : 0x77748a));
    if (t) {
      const rank = TIERS.indexOf(t);
      sfx.play(['ok', 'ok', 'pickup', 'find', 'find', 'treasure'][rank]);
      line(190, f.name.length > 26 ? f.name : `${f.name}!`, { color: '#ffffff' });
      line(206, `${t.name.toUpperCase()}  +${t.points}`, { title: true, size: 8, color: t.color });
      line(219, t.note, { color: '#c9b8ff' });
      if (rank >= 3) this.cheer(rank - 1, t.id === 'treasure'); else this.calm();
      burst(this, W / 2, DISC_Y - 20, num(t.color), 8 + rank * 8, 40 + rank * 14);
      if (rank >= 4) {
        const c = num(t.color);
        this.cameras.main.flash(300, c >> 16, (c >> 8) & 255, c & 255);
        const ring = this.add.circle(W / 2, DISC_Y - 16, 10).setStrokeStyle(2, c);
        this.tweens.add({ targets: ring, scale: 9, alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
      }
      this.time.delayedCall(260, () => sfx.play('rumble'));
    } else {
      sfx.play('hit');
      this.shake();
      line(206, 'Out of time!', { color: '#ff8a8a' });
    }
    const names = missed(this.ctx, f.prompt, f.id);
    const also = line(235, (t ? 'Also hidden here: ' : 'You could have said: ') + names.join(', '), { color: '#ffe9a8' });
    for (let size = 16; also.width > 300 && size > 12;) also.setFontSize(--size);
    if (also.width > 300) also.setText((t ? 'Also: ' : 'Like: ') + names.slice(0, 2).join(', '));
    const more = put(button(this, 170, 244, 140, 17, d.finds.length < DIVE.questions ? 'Next (Enter)' : 'See your dive (Enter)', () => this.go(true), GOOD));
    L.card.setAlpha(0);
    more.label.setResolution(more.label.style.resolution);
    this.tweens.add({ targets: L.card, alpha: 1, duration: 160 });
  }

  // Enter or Space: on to the next question.
  go(clicked) {
    const d = this.dive, L = this.live;
    if (!d || !L || d.phase !== 'found' || (!clicked && this.time.now - L.cardAt < 350)) return;
    next(d, this.clock);
    if (d.phase === 'over') this.showEnd(); else this.ask();
  }

  // ---------- the end ----------

  showEnd() {
    const d = this.dive, saved = loadDives();
    const first = this.today && saved.day !== daySeed();
    const record = d.points > (saved.best || 0);
    const { days, won } = first ? addDay(saved) : {};
    store({ ...saved, best: Math.max(saved.best || 0, d.points), ...(first ? { day: daySeed(), score: d.points, days } : {}) });
    this.depth = this.depthTo = d.points;
    this.clearPage();
    sfx.play(d.points ? 'win' : 'lose');
    this.plate(14, 5, 452, 236, 0.95);
    this.say(240, 17, `YOU REACHED ${yearText(yearAt(d.points))}`, { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#7df0ff' });
    const note = this.today && !first ? `  (today's score stays ${saved.score})` : record && d.points ? '  New best!' : '';
    this.say(240, 33, `${ageAt(d.points).name}.  ${d.points} of ${DIVE.perfect} points.${note}`, { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    d.finds.forEach((f, i) => {
      const y = 43 + i * 28, t = f.tier && tierOf(f.tier);
      if (i % 2 === 0) this.page.add(this.add.rectangle(18, y, 444, 28, 0xffffff, 0.05).setOrigin(0));
      const q = this.say(24, y, this.ctx.prompts[f.prompt].text, { size: 13, color: '#c9b8ff' });
      for (let size = 13; q.width > 382 && size > 10;) q.setFontSize(--size);
      const mine = this.say(24, y + 11, t ? f.name : 'No answer', { color: t ? t.color : '#8a86a0' });
      const top = missed(this.ctx, f.prompt, f.id, 1)[0];
      const best = f.tier === 'treasure' ? 'You found the treasure!' : `Treasure: ${top}`;
      const right = this.say(376, y + 11, best, { ox: 1, color: '#ffe9a8' });
      for (let size = 16; mine.width + right.width > 344 && size > 9;) { mine.setFontSize(--size); right.setFontSize(size); }
      this.say(407, y + 11, `+${f.points}`, { ox: 1, color: t ? t.color : '#8a86a0' });
      // to the chapter of your answer in the adventure, or of the treasure if you had none
      const n = chapterOf(this.ctx, this.cache.json.get('arenaChapters'), f.prompt, f.id);
      this.btn(412, y + 4, 50, 20, `Ch ${n} >`, () => this.toChapter(n), { stroke: 0xb08aff, color: '#e0c8ff', hover: 0x38206a, sound: null });
    });
    const shareBtn = this.btn(62, 247, 112, 19, 'Share', async () => {
      const day = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const ok = await copyText(shareText(d, {
        title: !this.today ? 'Free Dive' : `Today's Dive, ${day}${first ? '' : ' (another try)'}`,
        scope: this.today ? `Chapters 1 to ${CURRENT_CHAPTER}` : `Units ${[...this.units].sort((a, b) => a - b).join(', ')}`,
        url: shareUrl(location)
      }));
      if (shareBtn.active) shareBtn.label.setText(ok ? 'Copied! Paste it' : 'Could not copy');
    }, GOOD);
    this.btn(184, 247, 112, 19, 'Free dive', () => { this.enough() ? this.begin(false) : this.repick(); });
    this.btn(306, 247, 112, 19, this.menuLabel(), () => this.showStart());
    if (won) this.showNew(won);
  }

  // The adventure opens with this chapter picked, ready to play.
  toChapter(n) {
    sfx.play('portal');
    this.enter('adventure', `Opening the rift to chapter ${n}...`, () => this.scene.start('Menu', { chapter: n }));
  }

  // ---------- the parts that load after this page (core/stages.js) ----------

  // Go somewhere, waiting for it to load if it has not yet.
  enter(stage, words, go, tries = 1) {
    if (isReady(stage)) { go(); return; }
    this.clearPage();
    this.plate(96, 178, 288, 50, 0.96);
    const line = this.say(240, 192, words, { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    const track = this.add.rectangle(140, 206, 200, 8, 0x140e24).setOrigin(0).setStrokeStyle(1, 0xd9b25a);
    const glow = this.add.rectangle(141, 207, 40, 6, 0xffd75e).setOrigin(0);
    this.page.add([track, glow]);
    this.tweens.add({ targets: glow, x: 299, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.btn(180, 247, 120, 18, this.menuLabel(), () => this.showStart());
    hurry(true);
    const here = () => line.active && this.sys.isActive();       // still on this page?
    need(stage).then(() => { if (here()) go(); }, err => {
      console.warn('[dive]', err);
      if (!here()) return;
      hurry(false);
      line.setText('That did not load. Is the internet on?').setColor('#ff8a8a');
      track.destroy(); glow.destroy();
      // Some browsers remember a file that failed, and only a fresh page asks for it again.
      this.btn(180, 204, 120, 18, 'Try again', () => (tries > 1 ? location.reload() : this.enter(stage, words, go, tries + 1)), GOOD);
    });
  }

  // ---------- leaving ----------

  escape() {
    const diving = this.dive && this.dive.phase !== 'over';
    if (diving && this.time.now >= this.sureUntil) {
      this.sureUntil = this.time.now + 2500;
      floatText(this, 240, 120, 'Press ESC again to stop this dive', '#ffd75e').setStroke('#120a18', 5);
      return;
    }
    this.sureUntil = 0;
    if (this.dive || this.picking) this.showStart(); else this.leave();
  }

  leave() {
    this.dropField();
    this.scene.start(this.back.scene, this.back.data);
  }

  // ---------- every frame ----------

  update(time, delta) {
    const dt = Math.min(delta, 100);
    // Sink smoothly: fast in the middle of the drop, soft at the end.
    const gap = this.depthTo - this.depth;
    const step = Math.sign(gap) * Math.min(Math.abs(gap), (Math.abs(gap) * 2.2 + 6) * dt / 1000);
    this.depth += step;
    const speed = step / Math.max(dt, 1) * 1000;
    this.shaft.update(time, dt, this.depth * PER_POINT);

    const bob = Math.round(Math.sin(time / 600) * 1.5);
    this.disc.y = DISC_Y + 2 + bob;
    this.hero.y = DISC_Y + 4 + bob + Math.round(this.hop.y);
    this.glow.setPosition(W / 2, DISC_Y + 2 + bob).setDisplaySize(150, 70).setAlpha(0.55 + 0.15 * Math.sin(time / 260) + Math.min(0.3, speed / 200));
    for (const m of this.motes) {
      m.y -= (m.v + speed * PER_POINT * 1.4) * dt / 1000;
      if (m.y < -4) { m.y = H + 4; m.x = rand(176, 304); }
      m.setDisplaySize(1, Math.min(22, 2 + speed / 6)).setAlpha(0.35 + 0.25 * Math.sin(time / 300 + m.ph));
    }

    const d = this.dive, L = this.live;
    if (!d || !L) return;
    this.clock += dt;
    if (tick(d, this.clock) === 'late') this.found(d.finds[d.finds.length - 1]);
    this.field.place();

    const open = d.phase === 'open' || d.phase === 'ready';
    const left = open ? Math.max(0, Math.min(DIVE.time, d.deadline - this.clock)) : 0;
    const secs = Math.ceil(left / 1000);
    L.time.scaleX = left / DIVE.time;
    L.time.setFillStyle(left < 5000 ? 0xff5a4a : left < 10000 ? 0xffc04a : 0x8fe88f);
    L.seconds.setText(open ? String(secs) : '');
    if (open && secs < L.hurry) { L.hurry = secs; if (secs) sfx.play(secs <= 5 ? 'tick' : 'select'); if (secs === 5) sfx.play('alarm'); }
    if (this.time.now > L.wordUntil) L.word.setText('');

    L.sockets.forEach((k, i) => { if (i === d.index && open) k.gem.setStrokeStyle(1, Math.sin(time / 150) > 0 ? 0xffffff : 0x7df0ff); });
    const age = ageAt(this.depth);
    L.year.setText(yearText(yearAt(this.depth)));
    L.age.setText(age.name);
    if (age.name !== L.ageName) {
      L.ageName = age.name;
      floatText(this, 240, 88, age.name.toUpperCase(), '#ffffff', { title: true, size: 12 }).setStroke('#120a18', 5);
      sfx.play('phase');
    }
    const y = 118 + this.depth / DIVE.perfect * 124;
    L.marker.y = y;
    L.points.setText(String(Math.round(this.depth))).setY(y);
  }
}
