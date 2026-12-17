// The Lost Hour: a cozy tavern on Rift Island, for hanging out.
//
// Walk in through the clock tower door on Rift Island and down the stairs. Inside:
// a fire, a bar with free (and alcohol-free) drinks, a bard, people who chat
// with each other, a quiet Historical Codex corner and the doorway to the
// Knowledge Arena (arena/ArchiveScene.js). The Codex is still on its way. Other players who are in the
// tavern at the same time show up too (net/TavernPeers.js).
//
// Things you can do: talk (SPACE), and five emotes, by key or by clicking the
// bar at the bottom: 1 Wave, 2 Dance, 3 Toast, 4 Sit, 5 Idle.
//
// Started with { cls }. Walking back up the stairs goes back to the hub with
// { cls, from: 'tavern' }, so you come out in front of the clock tower.
// The room is painted by core/tavernart.js; who is here is in data/tavern.js.

import { W, H } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button } from '../core/ui.js';
import { DialogBox } from '../core/dialog.js';
import { music } from '../core/music.js';
import { dirOf, heroFrame, sheetFor, DIR_SOUTH } from '../core/heroanim.js';
import { heroKey, myTone, toneSquares } from '../core/skin.js';
import { sfx } from '../core/sfx.js';
import { clamp, rand, pick } from '../core/util.js';
import { TAV_SPAWN, ARENA_DOOR, paintTavern, makeTavernBits, bakeTavernLight } from '../core/tavernart.js';
import { TAVERN_PEOPLE, TAVERN_CHATS, TAVERN_DRINKS } from '../data/tavern.js';
import { TavernPeers } from '../net/TavernPeers.js';

const SPEED = 70;
const Z = 2;   // closer than the hub, so you see the room you're in and find the rest by walking
const NAME_KEY = 'timeRiftName';
const EMOTES = [
  { id: 'wave', key: 'ONE', label: '1 Wave', ms: 1800 },
  { id: 'dance', key: 'TWO', label: '2 Dance', ms: 4200 },
  { id: 'toast', key: 'THREE', label: '3 Toast', ms: 1700 },
  { id: 'sit', key: 'FOUR', label: '4 Sit', ms: 0 },
  { id: 'idle', key: 'FIVE', label: '5 Idle', ms: 3200 }
];
const EMOTE_MS = { ...Object.fromEntries(EMOTES.map(e => [e.id, e.ms])), sip: 1900 };
// How a sitting body is cut off and where it sits: crop rows off the bottom,
// and lift: how far above the seat point the hips are.
const SIT = { stool: { crop: 9, lift: 4 }, bench: { crop: 9, lift: 3 }, chair: { crop: 9, lift: 4 }, floor: { crop: 8, lift: 0 } };
// Skin, for the hand that waves and holds a drink: the four hero tones, and
// what each person in the room is painted with.
const SKIN = ['#faba95', '#e3a574', '#b5764c', '#865036'];
const FOLK = { bram: '#eca97c', pip: '#c98a5e', lyra: '#faba95', ode: '#9a6440', batu: '#c98a5e', duarte: '#fdd3b4', nami: '#8d6155', taro: '#c98a5e',
  parisa: '#faba95', veer: '#c98a5e', emre: '#eca97c', leyla: '#c98a5e', kofi: '#8d6155', ren: '#eca97c', dara: '#c98a5e' };
const shade = hex => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.78).toString(16).padStart(2, '0')).join('');

// An open hand for waving, or a mug held in a hand, in one skin colour.
function handKey(scene, skin, mug) {
  const key = (mug ? 'tav_cup' : 'tav_hand') + skin;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, 9, mug ? 8 : 10), g = tex.getContext();
  const P = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const O = '#1b1226', dark = shade(skin);
  if (mug) {
    P(O, 0, 0, 7, 8); P(O, 6, 1, 3, 6);
    P('#f4ead0', 1, 1, 5, 2); P('#8a5a3a', 1, 3, 5, 4); P('#c79a2e', 1, 4, 5, 1);
    P(skin, 6, 2, 2, 4); P(skin, 5, 3, 1, 1); P(skin, 5, 5, 1, 1); P(dark, 6, 5, 2, 1);
  } else {
    P(O, 1, 0, 7, 10);
    for (const [x, y] of [[2, 1], [3, 0], [4, 0], [5, 1]]) P(skin, x, y + 1, 1, 5);
    P(skin, 2, 5, 5, 4); P(skin, 6, 4, 1, 3); P(dark, 2, 8, 5, 1);
  }
  tex.refresh();
  return key;
}

// Heroes are drawn head heavy: cutting that much leaves only a head in the
// chair. They lose just their legs and get bent ones, so they really sit.
const HERO_CROP = 4;

// Bent legs for a sitting hero: knees towards you, or sticking out sideways.
function paintSitLegs(scene) {
  const paint = (key, blocks) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 9), g = tex.getContext();
    for (const [c, x, y, w, h] of blocks) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    tex.refresh();
  };
  const line = '#1b1226', cloth = '#4a3a5a', light = '#6a5880', boot = '#5a3a22';
  paint('tav_sit_front', [3, 9].flatMap(x => [[line, x - 1, 0, 6, 9], [cloth, x, 0, 4, 6], [light, x, 1, 4, 2], [boot, x, 6, 4, 2]]));
  paint('tav_sit_side', [[line, 2, 0, 12, 5], [cloth, 3, 1, 10, 3], [light, 3, 1, 10, 1], [line, 9, 3, 6, 6], [cloth, 10, 4, 3, 2], [boot, 10, 6, 4, 2]]);
}

// Sitting on the floor: folded legs under the body, in the colour of the clothes
// just above where the standing picture was cut.
function floorLap(scene, key, frame, crop) {
  const f = scene.textures.getFrame(key, frame);
  let cloth = '#4a3a5a';
  for (const dx of [0, -2, 2, -4, 4]) {
    const c = scene.textures.getPixel(Math.floor(f.width / 2) + dx, f.height - crop - 2, key, frame);
    if (c && c.alpha > 200 && c.r + c.g + c.b > 120) { cloth = `rgb(${c.r},${c.g},${c.b})`; break; }
  }
  const name = 'tav_lap' + cloth;
  if (scene.textures.exists(name)) return name;
  const tex = scene.textures.createCanvas(name, 20, 8), g = tex.getContext();
  const P = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  P('#1b1226', 3, 0, 14, 8); P('#1b1226', 0, 2, 20, 5);
  P(cloth, 4, 0, 12, 7); P(cloth, 1, 3, 18, 3);
  P('rgba(255,255,255,0.18)', 1, 3, 6, 1); P('rgba(255,255,255,0.18)', 13, 3, 6, 1);
  P('rgba(0,0,0,0.3)', 4, 5, 12, 1); P('#5a3a22', 6, 6, 4, 1); P('#5a3a22', 10, 6, 4, 1);
  tex.refresh();
  return name;
}

let art = null;   // painted once per page load

// One hero in the tavern: you, or another player. It draws walking, sitting
// and the emotes the same way for both, from a small state object.
class Avatar {
  constructor(scene, cls, name, isMe) {
    this.scene = scene;
    this.cls = cls;
    this.isMe = isMe;
    const want = String(cls || 'knight');
    this.key = scene.textures.exists('hero_' + want) ? 'hero_' + want : scene.textures.exists(want) ? want : (scene.textures.exists('hero_knight') ? 'hero_knight' : 'knight');
    this.tone = isMe ? myTone() : 0;
    this.base = this.key;
    this.setTone(this.tone);
    this.img = scene.add.image(0, 0, this.key).setOrigin(0.5, 1);
    scene.layer.add(this.img);
    paintSitLegs(scene);
    this.legs = scene.add.image(0, 0, 'tav_sit_front').setOrigin(0.5, 0).setVisible(false);
    scene.layer.add(this.legs);
    this.sh = scene.shadow(0, 0);
    this.icon = scene.add.image(0, 0, handKey(scene, SKIN[this.tone])).setOrigin(0.5, 1).setVisible(false);
    this.mug = scene.add.image(0, 0, handKey(scene, SKIN[this.tone], true)).setOrigin(0.5, 0.5).setVisible(false);
    scene.fx.add(this.icon);
    scene.layer.add(this.mug);        // in the room, so your body can hide it
    this.tag = isMe ? null : txt(scene, 0, 0, name || 'Traveler', { ox: 0.5, oy: 1, size: 12, color: '#7df0ff' }).setDepth(72);
    this.x = 0; this.y = 0; this.dir = DIR_SOUTH; this.walkT = 0;
    this.emote = ''; this.emoteAt = -1e9; this.emoteId = -1; this.seat = null; this.drink = false;
    this.noteAt = 0;
  }

  setTone(t) {
    this.tone = t;
    this.key = this.base.startsWith('hero_') ? heroKey(this.scene, this.base.slice(5), t) : this.base;
    this.sheet = sheetFor(this.scene, this.key);
    if (this.img) {
      this.img.setTexture(this.key);
      this.icon.setTexture(handKey(this.scene, SKIN[t]));
      this.mug.setTexture(handKey(this.scene, SKIN[t], true));
    }
  }

  setName(n) { if (this.tag && this.tag.text !== n) this.tag.setText(n); }

  startEmote(id, now) {
    this.emote = id; this.emoteAt = now;
    if (id === 'dance' || id === 'wave') this.dir = DIR_SOUTH;
  }

  // st: { x, y, dir, walkT } plus seat (a seat object or null).
  draw(now, st) {
    const s = this.scene;
    this.x = st.x; this.y = st.y; this.walkT = st.walkT || 0;
    let dir = st.dir, dy = 0;
    // a toast ends with a drink
    if (this.emote === 'toast' && now - this.emoteAt >= EMOTE_MS.toast) this.startEmote('sip', now);
    const age = now - this.emoteAt, on = this.emote && (EMOTE_MS[this.emote] === 0 || age < EMOTE_MS[this.emote]);
    if (!on) this.emote = '';
    const moving = this.walkT > 0;
    if (on && !moving && this.emote === 'dance') {
      dir = Math.floor(age / 150) % 8;
      dy = Math.floor(age / 150) % 2 ? -2 : 0;
      if (now - this.noteAt > 380) { this.noteAt = now; s.floatIcon('tav_note', this.x + rand(-8, 8), this.y - 30, { rise: 20, ms: 900, tint: pick([0xffffff, 0xc98aff, 0x7df0ff, 0xffd75e]) }); }
    }
    if (on && !moving && this.emote === 'idle') {
      const k = Math.floor(age / 700);
      dir = [st.dir, (st.dir + 1) % 8, st.dir, (st.dir + 7) % 8, st.dir][Math.min(4, k)];
      dy = (Math.floor(age / 260) % 2 && age > 2100) ? -1 : 0;   // a little foot tap at the end
    }
    const seat = st.seat;
    if (this.sheet) this.img.setTexture(this.sheet, heroFrame(dir, seat ? 0 : this.walkT));
    let y = Math.round(this.y) + dy;
    if (seat) {
      const c = SIT[seat.kind] || SIT.stool;
      this.img.setCrop(0, 0, this.img.frame.width, this.img.frame.height - HERO_CROP);
      y = seat.y - c.lift + HERO_CROP;
    } else if (this.img.isCropped) this.img.setCrop();
    this.img.setPosition(Math.round(this.x), y);
    // sitting, you sort in front of the chair you are in
    const front = seat ? seat.y - (SIT[seat.kind] || SIT.stool).lift + (SIT[seat.kind] || SIT.stool).crop : null;
    this.img.sortY = front;
    // legs: none on the floor rug, and none seen from behind
    const bent = !!seat && seat.kind !== 'floor' && dir !== 6, side = dir === 0 || dir === 4;
    this.legs.setVisible(bent);
    if (bent) {
      this.legs.setTexture(side ? 'tav_sit_side' : 'tav_sit_front').setFlipX(dir === 4)
        .setPosition(Math.round(this.x) + (dir === 0 ? 3 : dir === 4 ? -3 : 0), y - HERO_CROP - 2);
      this.legs.sortY = front + 0.5;
    } else if (seat && seat.kind === 'floor') {
      this.legs.setVisible(true).setFlipX(false).setTexture(floorLap(s, this.img.texture.key, this.img.frame.name, HERO_CROP))
        .setPosition(Math.round(this.x), y - HERO_CROP - 3);
      this.legs.sortY = front + 0.5;
    }
    this.sh.setPosition(Math.round(this.x), Math.round(this.y) - 1).setVisible(!seat);
    const head = y - 30;

    // icons over the head
    let icon = null, iy = head - 2, angle = 0;
    if (on && this.emote === 'wave') { icon = 'tav_hand'; angle = Math.sin(age / 90) * 0.5; }
    this.icon.setVisible(!!icon);
    if (icon) this.icon.setTexture(handKey(s, SKIN[this.tone])).setPosition(Math.round(this.x + 9), Math.round(iy + 4)).setRotation(angle);
    // the drink: held at your side, raised for a toast, tipped up to your mouth to sip
    let mugShow = this.drink, tilt = 0;
    const left = dir >= 3 && dir <= 5, hand = left ? -1 : 1, back = dir >= 5;      // back: facing away
    let mx = this.x + hand * 8, my = head + 22;
    if (on && this.emote === 'toast') {
      mugShow = true;
      const t = Math.min(1, age / 450);
      mx = this.x + 7; my = y - 16 - t * 24;
      if (age > 450 && !this.sparked) { this.sparked = true; s.floatIcon('tav_spark', mx, my - 10, { rise: 6, ms: 500 }); }
    } else this.sparked = false;
    if (on && this.emote === 'sip') {
      mugShow = true;
      const up = Math.min(1, age / 350, Math.max(0, (EMOTE_MS.sip - age) / 350));   // lift, drink, lower
      const facing = dir === 2 || dir === 6 ? 1 : hand;
      mx = this.x + facing * (8 - (back ? 1 : 5) * up);
      my = head + 22 - 6 * up;
      if (age > 350 && age < 1500) {
        tilt = -facing * (0.75 + 0.3 * Math.min(1, (age - 350) / 900));
        this.img.y -= Math.floor((age - 350) / 260) % 2;           // gulp
      }
      const gulp = Math.floor((age - 350) / 330);
      if (gulp >= 0 && gulp < 3 && gulp !== this.gulped) { this.gulped = gulp; if (this.isMe) sfx.play('gulp'); }
      if (age > 1550 && !this.ahh) { this.ahh = true; s.floatIcon('tav_spark', this.x + facing * 9, head + 12, { rise: 6, ms: 500 }); }
    } else { this.gulped = -1; this.ahh = false; }
    if (on && this.emote === 'dance') mugShow = false;
    this.mug.setVisible(!!mugShow).setPosition(Math.round(mx), Math.round(my)).setRotation(tilt).setFlipX(left);
    this.mug.sortY = (this.img.sortY ?? this.img.y) + (back ? -0.5 : 0.6);
    if (this.tag) this.tag.setPosition(Math.round(s.sx(this.x)), Math.round(s.sy(head - 2)));
  }

  destroy() {
    [this.img, this.legs, this.sh, this.icon, this.mug, this.tag].forEach(o => { if (o && o.scene) o.destroy(); });
  }
}

export default class TavernScene extends Phaser.Scene {
  constructor() { super('Tavern'); }

  init(data) {
    this.data0 = data || {};
    this.cls = this.data0.cls || 'knight';
  }

  create() {
    fitCamera(this);
    this.VW = W / Z; this.VH = H / Z;
    this.overlay = null;
    this.leaving = false;
    makeTavernBits(this);
    if (!art || !this.textures.exists('tav_light')) {
      art = paintTavern(this);
      bakeTavernLight(this, art.width, art.height, art.lights);
    }
    this.mapW = art.width; this.mapH = art.height;
    this.blocks = art.blocks.slice();
    this.cameras.main.setBackgroundColor('#120a0c');

    // The room: floor and walls, shadows, then everything that stands up.
    this.layer = this.add.container(0, 0).setScale(Z);
    this.layer.add(this.add.image(0, 0, 'tav_room').setOrigin(0));
    this.shadows = this.add.container(0, 0);
    this.layer.add(this.shadows);
    art.sprites.forEach(s => { const im = this.add.image(s.x, s.y, s.key).setOrigin(0.5, 1); if (s.sortY != null) im.sortY = s.sortY; this.layer.add(im); });
    art.stoolsAt.forEach(st => this.layer.add(this.add.image(st.x, st.y + 1, 'tav_stoolimg').setOrigin(0.5, 1)));
    this.fire = this.add.image(art.fire.x, art.fire.y, 'tav_fire_0').setOrigin(0.5, 1);
    this.layer.add(this.fire);

    // On top: the front wall, and the chains of the lanterns.
    this.top = this.add.container(0, 0).setDepth(50).setScale(Z);
    this.top.add(this.add.image(0, 0, 'tav_top').setOrigin(0));
    this.lanterns = art.lanterns.map((l, i) => {
      const chain = this.add.rectangle(l.x, l.y - 20, 1, 21, 0x2a2430).setOrigin(0.5, 0);   // a short chain from the beams
      this.top.add(chain);
      return { ...l, chain, ph: i * 1.7 };
    });

    // Light: darken the room, then add the warm light back.
    this.night = this.add.container(0, 0).setDepth(55).setScale(Z);
    this.night.add(this.add.image(0, 0, 'tav_light').setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY));
    this.glows = [];
    const glow = (x, y, tint, sc, a, speed = 700) => {
      const g = this.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setScale(sc).setAlpha(a);
      this.night.add(g);
      const o = { g, a, sc, ph: rand(0, 6.28), speed };
      this.glows.push(o);
      return o;
    };
    art.glows.forEach(o => { const gl = glow(o.x, o.y, o.tint, o.sc, o.a, o.speed); if (o.fire) this.fireGlow = gl; });
    this.lanterns.forEach(l => { l.glow = glow(l.x, l.y + 7, 0xffc070, 0.75, 0.45, 500); });
    this.night.add(this.add.image(0, 0, 'tav_bloom').setOrigin(0).setBlendMode(Phaser.BlendModes.ADD));

    // Above the light: the lanterns themselves, embers, dust, steam, notes.
    this.fx = this.add.container(0, 0).setDepth(60).setScale(Z);
    this.lanterns.forEach(l => { l.img = this.add.image(l.x, l.y, 'tav_lantern').setOrigin(0.5, 0); this.fx.add(l.img); });
    this.motes = [];
    const mote = (kind, n, col) => { for (let i = 0; i < n; i++) { const m = { kind, img: this.add.rectangle(0, 0, 1, 1, col), t: rand(0, 1), life: rand(1500, 4000) }; this.fx.add(m.img); this.reMote(m, true); this.motes.push(m); } };
    mote('ember', 7, 0xffa040); mote('dust', 16, 0xfff0d0); mote('codex', 6, 0x7df0ff); mote('arena', 8, 0xc98aff); mote('steam', 6, 0xd8d0e0);
    this.icons = [];

    // People.
    this.npcs = TAVERN_PEOPLE.map(def => this.makeNpc(def));
    this.chatQ = []; this.bubbles = []; this.nextChat = 1500;

    // You.
    const me = this.loadName();
    this.myName = me;
    const at = this.data0.from === 'arena' ? ARENA_DOOR : TAV_SPAWN;
    this.px = at.x; this.py = at.y;
    this.dir8 = 2; this.walkT = 0; this.stillT = 0;
    this.seat = null; this.drink = false; this.emoteNo = 0;
    this.me = new Avatar(this, this.cls, me, true);

    // Other players.
    this.others = {};   // uid -> Avatar
    this.peers = new TavernPeers(this, () => ({
      n: this.myName, c: this.cls, x: this.px, y: this.py, d: this.dir8, m: this.walkT > 0 ? 1 : 0,
      e: this.me.emote, et: this.emoteNo, s: this.seat ? art.seats.indexOf(this.seat) : -1, k: this.drink ? 1 : 0
    }));

    // HUD.
    this.add.rectangle(0, 0, W, 16, 0x000000, 0.72).setOrigin(0).setDepth(100);
    txt(this, 4, 0, 'The Lost Hour', { color: '#ffc070' }).setDepth(101);
    this.who = txt(this, W - 96, 0, '', { ox: 1, color: '#7df0ff' }).setDepth(101);
    const mb = txt(this, W - 4, 0, '[ESC] Menu', { ox: 1, color: '#ffd75e' }).setDepth(101);
    mb.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.toggleMenu());
    this.add.rectangle(0, H - 15, W, 15, 0x000000, 0.72).setOrigin(0).setDepth(100);
    this.hint = txt(this, 6, H - 15, '', { size: 13, color: '#ffffff' }).setDepth(101);
    this.emoteBar = EMOTES.map((e, i) => {
      const b = button(this, W - 5 * 46 - 2 + i * 46, H - 14, 44, 13, e.label, () => this.doEmote(e.id), { size: 12, fill: 0x2a1a14, hover: 0x5a3622, stroke: 0xc79a2e, color: '#ffd9a0' });
      return b.setDepth(102);
    });
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(71);
    this.bubbleLayer = this.add.container(0, 0).setDepth(75);

    this.dialog = new DialogBox(this, { y: H - 100, h: 82 });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    this.input.keyboard.on('keydown-ESC', () => this.toggleMenu());
    EMOTES.forEach(e => this.input.keyboard.on('keydown-' + e.key, () => this.doEmote(e.id)));
    this.time.addEvent({ delay: 110, loop: true, callback: () => { this.fireNo = ((this.fireNo || 0) + 1) % 4; this.fire.setTexture('tav_fire_' + this.fireNo); } });

    music.play('tavern');
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.moveCamera(true);
    let seen = true;
    try { seen = !!localStorage.getItem('timeRift.tavernSeen'); localStorage.setItem('timeRift.tavernSeen', '1'); } catch (e) { /* private mode */ }
    if (!seen) {
      this.dialog.say([{ name: 'The Lost Hour', text: 'Warm air, crackling fire, the smell of cocoa. Talk to people with SPACE. Press 1 to 5 (or click the buttons at the bottom right) to wave, dance, toast, sit or just be. The stairs behind you go back up to the island.' }]);
    }
  }

  loadName() {
    let n = '';
    try { n = (localStorage.getItem(NAME_KEY) || '').trim(); } catch (e) { /* private mode */ }
    return (n || 'Traveler').slice(0, 12);
  }

  shadow(x, y, key = 'shadow') {
    const s = this.add.image(x, y - 1, key);
    this.shadows.add(s);
    return s;
  }

  // world -> screen, for things drawn outside the scaled containers
  sx(x) { return (x - this.camX) * Z; }
  sy(y) { return (y - this.camY) * Z; }

  // ---------- people ----------

  makeNpc(def) {
    const n = { def, x: def.x, y: def.y, said: 0, t: 0, wait: rand(500, 2500), goal: 0, react: null };
    if (def.pose === 'sit' || def.pose === 'floor') {
      const seat = art.seats.find(s => Math.abs(s.x - def.x) < 3 && Math.abs(s.y - def.y) < 4);
      n.seat = seat || { x: def.x, y: def.y, kind: def.pose === 'floor' ? 'floor' : 'stool' };
    }
    const up = def.face === 'up' && this.textures.exists(def.sprite + '_u');
    n.base = def.sprite;
    n.img = this.add.image(def.x, def.y, up ? def.sprite + '_u' : def.sprite).setOrigin(0.5, 1).setFlipX(def.face === 'left');
    this.layer.add(n.img);
    if (n.seat) {
      const c = SIT[n.seat.kind] || SIT.stool;
      n.img.setCrop(0, 0, n.img.frame.width, n.img.frame.height - c.crop);
      n.img.y = n.seat.y - c.lift + c.crop;
      if (n.seat.kind === 'floor') {
        const lap = this.add.image(def.x, n.seat.y - 3, floorLap(this, n.img.texture.key, n.img.frame.name, c.crop)).setOrigin(0.5, 0);
        lap.sortY = n.img.y + 0.5;
        this.layer.add(lap);
      }
    }
    if (def.pose === 'stand' || def.pose === 'sitBack') n.sh = def.bar ? null : this.shadow(def.x, def.y);
    if (def.prop) {
      n.prop = this.add.image(def.x + (def.face === 'left' ? -3 : 3), n.img.y - 12, 'tav_' + def.prop).setOrigin(0.5, 1).setFlipX(def.face === 'left');
      n.prop.sortY = n.img.y + 0.5;
      this.layer.add(n.prop);
    }
    if (def.cat) n.catT = 0;
    return n;
  }

  npcBy(id) { return this.npcs.find(n => n.def.id === id); }

  updateNpcs(time, dt) {
    for (const n of this.npcs) {
      const d = n.def;
      if (d.cat) {
        n.catT += dt;
        const awake = n.wake && time < n.wake;
        n.img.setTexture(awake ? 'tav_cat_up' : 'tav_cat_' + (Math.floor(n.catT / 900) % 2));
        if (!awake && Math.random() < dt / 5000) this.floatIcon('tav_zz', n.x + 4, n.y - 10, { rise: 10, ms: 1400 });
        continue;
      }
      let walking = false, away = d.face === 'up';
      if (d.path && !this.talkingTo(n)) {
        if (n.wait > 0) n.wait -= dt;
        else {
          const [gx, gy] = d.path[n.goal], dx = gx - n.x, dy = gy - n.y, dist = Math.hypot(dx, dy), sp = (d.bar ? 18 : 26) * dt / 1000;
          const nx = n.x + dx / (dist || 1) * sp, ny = n.y + dy / (dist || 1) * sp;
          if (dist < 1.5) { n.goal = (n.goal + 1) % d.path.length; n.wait = rand(1200, 3500); }
          else if (Math.hypot(nx - this.px, ny - this.py) < 13) n.wait = 400;   // let you pass
          else { n.x = nx; n.y = ny; walking = true; n.img.setFlipX(dx < 0); away = dy < 0 && Math.abs(dy) > Math.abs(dx); }
        }
      }
      // standing people turn to look at you
      if (!walking && !n.seat && d.pose === 'stand' && this.near(n, 34)) {
        n.img.setFlipX(this.px < n.x);
        away = this.py < n.y - 8 && Math.abs(this.px - n.x) < n.y - this.py;
      }
      n.t = walking ? n.t + dt : 0;
      const step = walking && Math.floor(n.t / 180) % 2 === 1;
      if (!n.seat) {
        n.img.setTexture(this.frame(n.base, step, away));
        let bob = 0;
        if (d.bard) bob = Math.floor(time / (this.danceBoost > time ? 220 : 380)) % 2 ? -1 : 0;   // tapping along to the tune
        n.img.setPosition(Math.round(n.x), Math.round(n.y) + bob);
        if (n.prop) n.prop.setPosition(Math.round(n.x) + (n.img.flipX ? -3 : 3), Math.round(n.y) - 12 + bob).setFlipX(n.img.flipX);
      }
      if (n.sh) n.sh.setPosition(Math.round(n.x), Math.round(n.y) - 1);
      // a little reaction: a wave back, or a mug raised
      if (n.react && time > n.react.until) { if (n.react.img) n.react.img.destroy(); n.react = null; }
      if (n.react && n.react.img) n.react.img.setPosition(Math.round(n.x + 8), Math.round(this.headOf(n) + 2)).setRotation(n.react.kind === 'wave' ? Math.sin(time / 90) * 0.5 : -0.9 * Math.min(1, Math.max(0, (time - n.react.from - 500) / 350)));
      if (d.bard && Math.random() < dt / (this.danceBoost > time ? 260 : 900)) this.floatIcon('tav_note', n.x + rand(-10, 10), n.y - 30, { rise: 18, ms: 1100, tint: pick([0xffffff, 0xffd75e, 0xc98aff]) });
    }
  }

  headOf(n) { return n.def.cat ? n.y - 10 : n.img.y - 31; }

  talkingTo(n) { return this.dialog.active && this.talkNpc === n; }

  frame(key, step, up) {
    const k = key + (up ? (step ? '_uw' : '_u') : (step ? '_w' : ''));
    return this.textures.exists(k) ? k : (step && this.textures.exists(key + '_w') ? key + '_w' : key);
  }

  react(n, kind, line, ms = 1600) {
    if (!n || n.def.cat || n.react) return;
    const img = kind ? this.add.image(n.x, n.y - 30, handKey(this, FOLK[n.def.id] || SKIN[0], kind !== 'wave')).setOrigin(0.5, 1) : null;
    if (img) this.fx.add(img);
    n.react = { kind, img, from: this.time.now, until: this.time.now + ms };
    if (line) this.say(n, line, ms + 300);
  }

  // ---------- chatter ----------

  say(n, text, ms = 2600) {
    if (this.talkingTo(n)) return;
    this.bubbles.filter(b => b.n === n).forEach(b => b.until = 0);
    const t = txt(this, 0, 0, text, { size: 12, color: '#2a1a14', wrap: 120, align: 'center', ox: 0.5, oy: 1, spacing: -3 });
    const bw = Math.ceil(t.width) + 8, bh = Math.ceil(t.height) + 3;
    const bg = this.add.rectangle(0, 0, bw, bh, 0xfff3dc).setOrigin(0.5, 1).setStrokeStyle(1, 0x2a1a14);
    const tail = this.add.triangle(0, 0, 0, 0, 6, 0, 3, 4, 0xfff3dc).setOrigin(0.5, 0);
    const c = this.add.container(0, 0, [bg, tail, t]);
    t.setPosition(0, -1); tail.setPosition(0, -1);
    this.bubbleLayer.add(c);
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 150 });
    this.bubbles.push({ n, c, until: this.time.now + ms });
    if (this.near(n, 120)) sfx.play('talk');
  }

  chatter(time, dt) {
    // the queue of a running back-and-forth
    if (this.chatQ.length && time >= this.chatQ[0].at) {
      const { id, line } = this.chatQ.shift();
      const n = this.npcBy(id);
      if (n) this.say(n, line, 2200);
    }
    this.nextChat -= dt;
    if (this.nextChat <= 0 && !this.dialog.active) {
      this.nextChat = rand(2200, 4200);
      const onScreen = this.npcs.filter(n => Math.abs(n.x - (this.camX + this.VW / 2)) < this.VW / 2 + 10 && !this.talkingTo(n));
      if (!this.chatQ.length && Math.random() < 0.35) {
        const convo = pick(TAVERN_CHATS);
        convo.forEach(([id, line], i) => this.chatQ.push({ id, line, at: time + i * 2000 }));
        this.nextChat = convo.length * 2000 + 1500;
      } else if (onScreen.length) {
        const n = pick(onScreen);
        if (!(n.def.quiet && Math.random() < 0.5)) this.say(n, pick(n.def.chat));
      }
    }
    // keep bubbles over heads, and fade old ones
    this.bubbles = this.bubbles.filter(b => {
      if (time > b.until) { this.tweens.add({ targets: b.c, alpha: 0, duration: 200, onComplete: () => b.c.destroy() }); return false; }
      b.c.setPosition(Math.round(this.sx(b.n.x)), Math.round(this.sy(this.headOf(b.n) - 3)));
      return true;
    });
  }

  // ---------- little floating things ----------

  floatIcon(key, x, y, o = {}) {
    const img = this.add.image(x, y, key).setOrigin(0.5, 1);
    if (o.tint) img.setTint(o.tint);
    this.fx.add(img);
    this.tweens.add({ targets: img, y: y - (o.rise ?? 12), x: x + rand(-3, 3), alpha: 0, duration: o.ms ?? 900, ease: 'Sine.easeOut', onComplete: () => img.destroy() });
  }

  reMote(m, anywhere) {
    m.t = 0; m.life = rand(1800, 4200);
    const M = art.motes, box = M[m.kind];
    if (m.kind === 'steam') { const p = pick(M.steam); m.x = p[0] + rand(-1, 1); m.y = p[1]; m.vx = rand(-1, 1); m.vy = rand(-7, -4); }
    else { m.x = rand(box[0], box[1]); m.y = rand(box[2], box[3]); }
    if (m.kind === 'ember') { m.vx = rand(-3, 3); m.vy = rand(-16, -8); }
    else if (m.kind === 'dust') { m.vx = rand(-2, 2); m.vy = rand(-2, 1); }
    else if (m.kind === 'codex') { m.vx = rand(-2, 2); m.vy = rand(-9, -5); }
    else if (m.kind === 'arena') { m.vx = rand(-3, 3); m.vy = rand(-6, -2); }
    if (anywhere) m.t = rand(0, m.life);
  }

  // ---------- you ----------

  blockedAt(x, y) {
    if (!art.open(x, y)) return true;   // walls, and the stairs up
    return this.blocks.some(([bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
  }

  free(x, y) {
    return !this.blockedAt(x - 4, y - 5) && !this.blockedAt(x + 4, y - 5) && !this.blockedAt(x - 4, y - 1) && !this.blockedAt(x + 4, y - 1);
  }

  canStep(x, y) {
    if (!this.free(x, y)) return false;
    return !this.npcs.some(n => {
      if (n.def.pose === 'sitBack' || n.def.bar) return false;
      const d = Math.hypot(n.x - x, n.y - y);
      return d < 8 && d < Math.hypot(n.x - this.px, n.y - this.py);
    });
  }

  near(o, dist) { return Math.hypot(o.x - this.px, o.y - this.py) < dist; }

  seatTaken(seat) {
    const at = (x, y) => Math.abs(x - seat.x) < 4 && Math.abs(y - seat.y) < 5;
    if (this.npcs.some(n => (n.seat && at(n.seat.x, n.seat.y)) || (!n.def.path && at(n.x, n.y)))) return true;
    const i = art.seats.indexOf(seat);
    return Object.values(this.others).some(a => a.seatNo === i);
  }

  doEmote(id) {
    if (this.busy()) return;
    const now = this.time.now;
    if (id === 'sit') {
      if (this.seat) { this.standUp(); return; }
      const seat = art.seats.filter(s => !this.seatTaken(s)).map(s => ({ s, d: Math.hypot(s.x - this.px, s.y - this.py) })).sort((a, b) => a.d - b.d)[0];
      if (!seat || seat.d > 26) { this.toast('No free seat right here. Walk up to a stool, a bench or the rug by the fire.'); return; }
      this.standAt = { x: this.px, y: this.py };
      this.seat = seat.s; this.px = seat.s.x; this.py = seat.s.y; this.dir8 = seat.s.dir;
      this.me.startEmote('sit', now); this.emoteNo++;
      sfx.play('select');
      return;
    }
    if (id === 'toast' && !this.drink) {
      const bram = this.npcBy('bram');
      this.say(bram, 'Grab a drink first! First one is on the house.', 2600);
      this.toast('Talk to Bram at the bar to get a drink, then toast.');
      return;
    }
    if (this.seat && id === 'dance') { this.standUp(); }
    this.me.startEmote(id, now); this.emoteNo++;
    this.stillT = 0;
    sfx.play(id === 'toast' ? 'pickup' : 'select');
    // people nearby join in
    const close = this.npcs.filter(n => !n.def.cat && this.near(n, 80));
    if (id === 'wave') close.slice(0, 3).forEach((n, i) => this.time.delayedCall(250 + i * 250, () => this.react(n, 'wave', pick(['Hi!', 'Hello there!', 'Oh, hi!', 'Hey!', 'Welcome!']))));
    if (id === 'toast') close.slice(0, 4).forEach((n, i) => this.time.delayedCall(300 + i * 200, () => this.react(n, 'toast', pick(['Cheers!', 'Cheers!', 'To the lost hour!', 'To good company!']))));
    if (id === 'dance') {
      this.danceBoost = now + 4500;
      music.setRate(1.15);
      this.time.delayedCall(4300, () => { if (this.danceBoost <= this.time.now + 50) music.setRate(1); });
      const lyra = this.npcBy('lyra');
      if (lyra) this.say(lyra, pick(['Now we are dancing!', 'Faster tune for the dancer!', 'Go, go, go!']), 2400);
      close.filter(n => n.def.id !== 'lyra').slice(0, 2).forEach((n, i) => this.time.delayedCall(700 + i * 500, () => this.say(n, pick(['Nice moves!', 'Ha! Go!', 'Wooo!', 'Look at them go!']), 2000)));
    }
    if (id === 'idle' && this.drink) this.time.delayedCall(1000, () => this.floatIcon('tav_spark', this.px + 3, this.py - 30, { rise: 4, ms: 400 }));
  }

  standUp() {
    const back = this.standAt && this.free(this.standAt.x, this.standAt.y) ? this.standAt : null;
    const out = back || [[0, 12], [0, -12], [12, 0], [-12, 0], [0, 18]].map(([dx, dy]) => ({ x: this.seat.x + dx, y: this.seat.y + dy })).find(p => this.free(p.x, p.y));
    if (out) { this.px = out.x; this.py = out.y; }
    this.seat = null;
    if (this.me.emote === 'sit') this.me.emote = '';
    this.emoteNo++;
  }

  toast(text) {
    if (this.toastT) this.toastT.destroy();
    this.toastT = txt(this, W / 2, 22, text, { ox: 0.5, size: 12, color: '#ffe8c0', wrap: W - 80, align: 'center' }).setDepth(150);
    this.tweens.add({ targets: this.toastT, alpha: 0, delay: 2200, duration: 500 });
  }

  // ---------- talking ----------

  busy() { return this.dialog.active || this.dialog.justClosed || !!this.overlay || this.leaving; }

  nearestNpc(r = 24) {
    // Bram is behind the counter: anywhere along its front counts as next to him.
    const atBar = this.px > 350 && this.px < 466 && this.py < 134;
    return this.npcs.map(n => ({ n, d: n.def.bar ? (atBar ? 0 : 99) : Math.hypot(n.x - this.px, n.y - this.py) }))
      .filter(o => o.d < r)
      .sort((a, b) => a.d - b.d)[0]?.n;
  }

  spotNear() {
    const s = art.spots;
    return Object.keys(s).find(k => k !== 'bar' && Math.hypot(s[k].x - this.px, s[k].y - this.py) < s[k].r);
  }

  interact() {
    if (this.busy()) return;
    const spot = this.spotNear();
    if (spot === 'codex') { this.openCodex(); return; }
    if (spot === 'arena') { this.openArena(); return; }
    const n = this.nearestNpc();
    if (n) {
      sfx.play('talk');
      this.bubbles.filter(b => b.n === n).forEach(b => b.until = 0);
      if (n.def.cat) n.wake = this.time.now + 3000;
      if (n.def.id === 'bram') { this.drinkMenu(); return; }
      const lines = n.def.talks[n.said % n.def.talks.length];
      n.said++;
      this.talkNpc = n;
      this.dialog.say(lines.map(text => ({ name: n.def.name, text })));
      return;
    }
    const words = {
      fire: ['The fire crackles. It never seems to need more wood, but the log pile keeps growing anyway.'],
      window: ['Outside: stars, the glow of the rifts, and the edge of Rift Island far above.'],
      board: ['A board game with pieces from at least three different eras. Nobody agrees on the rules.'],
      stage: ['The stage. If you dance (press 2), Lyra plays faster.'],
      map: ['A hand-drawn map of Rift Island. Someone has drawn a little mug where this tavern is.'],
      shelves: ['Shelves of books, sorted by era. The bookmarks look well used.']
    }[spot];
    if (words) { sfx.play('talk'); this.dialog.say(words.map(text => ({ name: '', text }))); }
  }

  // The Codex itself is built elsewhere (the progression work). When that
  // code is in the game it registers a function under 'openCodex' in the
  // game registry, and the lectern opens it. Until then: a placeholder.
  openCodex() {
    const open = this.registry.get('openCodex');
    if (typeof open === 'function') {
      try { open(this, { from: 'tavern' }); return; } catch (err) { console.error('Codex:', err); }
    }
    sfx.play('talk');
    this.dialog.say([
      { name: 'The Historical Codex', text: 'A huge glowing book. Its first page reads: "Every person, event and artifact you discover will be written here."' },
      { name: 'The Historical Codex', text: 'The rest of the pages are still blank. The Codex is coming soon.' }
    ]);
  }

  openArena() {
    this.exitTo('Archive', { cls: this.cls, back: { scene: 'Tavern', data: { cls: this.cls, from: 'arena' } } });
  }

  panel(title, color = 0xc79a2e) {
    const root = this.add.container(0, 0).setDepth(400);
    root.add(this.add.rectangle(0, 0, W, H, 0x000000, 0.6).setOrigin(0).setInteractive());
    root.add(this.add.rectangle(70, 30, W - 140, H - 60, 0x1e120c).setOrigin(0).setStrokeStyle(2, color));
    root.add(txt(this, W / 2, 46, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#ffd75e' }));
    this.overlay = root;
    return root;
  }

  closeOverlay() {
    if (this.overlay) this.overlay.destroy(true);
    this.overlay = null;
    this.closedAt = this.time.now;
  }

  drinkMenu() {
    const root = this.panel('WHAT WILL IT BE?');
    root.add(txt(this, W / 2, 58, 'Bram: Everything is free. And nothing here is the strong stuff.', { ox: 0.5, size: 12, color: '#e8d6b0' }));
    const bw = 200, bx = W / 2 - bw / 2;
    TAVERN_DRINKS.forEach((dr, i) => {
      root.add(button(this, bx, 76 + i * 24, bw, 20, dr.name, () => {
        this.closeOverlay();
        this.drink = dr.id;
        this.me.drink = true;
        sfx.play('pickup');
        this.talkNpc = this.npcBy('bram');
        this.dialog.say([{ name: 'Bram the Barkeep', text: `One ${dr.name}. ${dr.line} Press 3 to make a toast.` }]);
      }, { fill: 0x3a2216, hover: 0x6a4430, stroke: 0xc79a2e, color: '#ffe8c0' }));
    });
    root.add(button(this, bx, 76 + TAVERN_DRINKS.length * 24 + 4, bw, 18, this.drink ? 'I still have mine, thanks' : 'Nothing for now', () => this.closeOverlay()));
  }

  toggleMenu() {
    if (this.overlay) { this.closeOverlay(); return; }
    if (this.busy()) return;
    const root = this.panel('THE LOST HOUR');
    const bw = 200, bx = W / 2 - bw / 2;
    root.add(button(this, bx, 80, bw, 22, 'Back to the tavern', () => this.closeOverlay(), { fill: 0x1f6b3a, hover: 0x2f8f52 }));
    root.add(button(this, bx, 110, bw, 20, 'Leave to Rift Island', () => { this.closeOverlay(); this.leave(); }));
    root.add(txt(this, W / 2, 150, 'Keys: SPACE talk.  1 wave, 2 dance, 3 toast, 4 sit, 5 idle.', { ox: 0.5, size: 12, color: '#c9b8ff' }));
    root.add(txt(this, W / 2, 168, 'Your skin tone', { ox: 0.5, size: 12, color: '#ffe8c0' }));
    root.add(toneSquares(this, W / 2 - 37, 192, 14, t => this.me.setTone(t)));
  }

  leave() { this.exitTo('Hub', { cls: this.cls, from: 'tavern' }); }

  exitTo(scene, data) {
    if (this.leaving) return;
    this.leaving = true;
    music.setRate(1);
    if (this.peers) this.peers.destroy();
    sfx.play('select');
    this.cameras.main.fadeOut(450, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(scene, data));
  }

  // ---------- other players ----------

  drawOthers(time) {
    if (!this.peers) return;
    const list = this.peers.list(), seen = new Set();
    for (const p of list) {
      seen.add(p.uid);
      let a = this.others[p.uid];
      if (a && a.cls !== p.c) { a.destroy(); a = null; }
      if (!a) {
        a = this.others[p.uid] = new Avatar(this, p.c || 'knight', p.n, false);
        a.x = p.x; a.y = p.y; a.walkT = 0; a.lastEt = p.et;
        if (p.e) a.startEmote(p.e, time);
      }
      a.setName(String(p.n || 'Traveler').slice(0, 12));
      a.drink = !!p.k;
      a.seatNo = p.s;
      const seat = p.s >= 0 ? art.seats[p.s] : null;
      if (p.et !== a.lastEt) { a.lastEt = p.et; if (p.e) a.startEmote(p.e, time); }
      if (!p.e && a.emote !== 'sit') a.emote = '';
      const dx = p.x - a.x, dy = p.y - a.y, dist = Math.hypot(dx, dy);
      if (dist > 64 || seat) { a.x = p.x; a.y = p.y; }
      else { const k = Math.min(1, this.dt / 90); a.x += dx * k; a.y += dy * k; }
      const walking = !seat && (p.m || dist > 1.5);
      a.walkT = walking ? a.walkT + this.dt : 0;
      const dir = walking && dist > 1.5 ? dirOf(dx, dy) : (((p.d | 0) % 8) + 8) % 8;
      a.draw(time, { x: a.x, y: a.y, dir, walkT: a.walkT, seat });
    }
    for (const uid in this.others) if (!seen.has(uid)) { this.others[uid].destroy(); delete this.others[uid]; }
    const n = Object.keys(this.others).length;
    this.who.setText(this.peers.ok ? (n ? `${n} other traveler${n > 1 ? 's' : ''} here` : 'Just you so far') : '');
  }

  // ---------- frame ----------

  moveCamera(snap) {
    const top = 16 / Z, bot = 15 / Z;
    const tx = clamp(this.px - this.VW / 2, 0, this.mapW - this.VW);
    const ty = clamp(this.py - 8 - this.VH / 2, -top, this.mapH - this.VH + bot);
    // glide after you rather than jump, so the rooms slide into view
    const k = snap || this.camX === undefined ? 1 : Math.min(1, (this.dt || 16) * 0.012);
    this.camX = this.camX === undefined ? tx : this.camX + (tx - this.camX) * k;
    this.camY = this.camY === undefined ? ty : this.camY + (ty - this.camY) * k;
    const x = -Math.round(this.camX * Z), y = -Math.round(this.camY * Z);
    [this.layer, this.top, this.night, this.fx].forEach(c => c.setPosition(x, y));
  }

  update(time, delta) {
    const dt = this.dt = Math.min(delta, 100);
    this.dialog.update(dt);
    if (!this.dialog.active) this.talkNpc = null;

    this.glows.forEach(o => {
      const k = Math.sin(time / o.speed + o.ph) * 0.6 + Math.sin(time / (o.speed * 0.37) + o.ph * 2) * 0.4;
      o.g.setAlpha(o.a * (0.8 + 0.2 * k)).setScale(o.sc * (0.96 + 0.04 * k));
    });
    this.lanterns.forEach(l => {
      const sw = Math.sin(time / 1300 + l.ph) * 1.2;
      l.img.setPosition(Math.round(l.x + sw), l.y); l.chain.setPosition(l.x, 0).setRotation(-sw / (l.y + 1));
      l.glow.g.x = l.x + sw;
    });
    for (const m of this.motes) {
      m.t += dt;
      if (m.t > m.life) this.reMote(m);
      const k = m.t / m.life;
      m.x += m.vx * dt / 1000; m.y += m.vy * dt / 1000;
      m.img.setPosition(Math.round(m.x + Math.sin(time / 700 + m.life) * (m.kind === 'dust' ? 3 : 1)), Math.round(m.y));
      m.img.setAlpha(Math.sin(k * Math.PI) * (m.kind === 'dust' ? 0.35 : m.kind === 'steam' ? 0.4 : 0.9));
    }

    this.updateNpcs(time, dt);
    this.chatter(time, dt);
    if (!this.busy() && time - (this.closedAt || 0) > 200) this.walk(dt, time);
    this.me.drink = !!this.drink;
    // with a drink in hand you take a sip now and then
    if (!this.drink || this.walkT > 0 || this.me.emote) this.sipAt = time + 5000;
    else if (time > this.sipAt && !this.busy()) { this.me.startEmote('sip', time); this.emoteNo++; }
    this.me.draw(time, { x: this.px, y: this.py, dir: this.dir8, walkT: this.walkT, seat: this.seat });
    try { this.drawOthers(time); } catch (err) { if (!this.othersBroke) { this.othersBroke = true; console.error('Tavern players:', err); } }
    if (this.peers) this.peers.update(time);

    // Draw order by feet (the floor and the shadows stay first). Props held
    // by a person sort just in front of them.
    const list = this.layer.list;
    const yOf = o => o.sortY ?? o.y;
    for (let i = 3; i < list.length; i++) {
      const o = list[i];
      let j = i - 1;
      while (j >= 2 && yOf(list[j]) > yOf(o)) { list[j + 1] = list[j]; j--; }
      list[j + 1] = o;
    }

    const n = this.nearestNpc(), spot = this.spotNear();
    const seatNear = !this.seat && art.seats.some(s => !this.seatTaken(s) && Math.hypot(s.x - this.px, s.y - this.py) < 26);
    this.hint.setText(
      spot === 'codex' ? 'SPACE: read the Historical Codex'
        : spot === 'arena' ? 'SPACE: enter the Knowledge Arena'
          : n ? (n.def.id === 'bram' ? 'SPACE: order a drink from Bram' : `SPACE: talk to ${n.def.name}`)
            : this.seat ? '4: stand up' : seatNear ? '4: sit down'
              : this.py < art.exit.y + 28 && Math.abs(this.px - art.exit.x) < art.exit.w / 2 ? 'Walk up the stairs to Rift Island' : '');
    this.moveCamera();
  }

  walk(dt, time) {
    const step = SPEED * dt / 1000, k = this.keys;
    let dx = (k.RIGHT.isDown || k.D.isDown ? 1 : 0) - (k.LEFT.isDown || k.A.isDown ? 1 : 0);
    let dy = (k.DOWN.isDown || k.S.isDown ? 1 : 0) - (k.UP.isDown || k.W.isDown ? 1 : 0);
    if (!dx && !dy) {
      const p = this.input.activePointer;
      if (p.isDown && p.worldY > 16 && p.worldY < H - 15) {
        const tx = p.worldX / Z + this.camX - this.px, ty = p.worldY / Z + this.camY - (this.py - 6);
        const d = Math.hypot(tx, ty);
        if (d > 4) { dx = tx / d; dy = ty / d; }
      }
    } else if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    if ((dx || dy) && this.seat) this.standUp();
    const ox = this.px, oy = this.py;
    if (dx && this.canStep(this.px + dx * step, this.py)) this.px += dx * step;
    if (dy && this.canStep(this.px, this.py + dy * step)) this.py += dy * step;
    // Walking up beside the arena hall or the stairs slides you into the opening
    // instead of stopping dead against its edge.
    else if (dy < 0 && !dx && this.py < 112) {
      const mouth = [ARENA_DOOR.x, TAV_SPAWN.x].find(x => Math.abs(this.px - x) < 34);
      const to = mouth && this.px + Math.sign(mouth - this.px) * Math.min(step, Math.abs(mouth - this.px));
      if (mouth && to !== this.px && this.canStep(to, this.py)) this.px = to;
    }
    if (dx || dy) this.dir8 = dirOf(dx, dy);
    const moving = ox !== this.px || oy !== this.py;
    this.walkT = moving ? this.walkT + dt : 0;
    if (moving && this.me.emote && this.me.emote !== 'sit') this.me.emote = '';
    // stand still a while and you look around on your own (only you see it)
    this.stillT = moving || this.me.emote ? 0 : this.stillT + dt;
    if (this.stillT > 9000) { this.stillT = 0; this.me.startEmote('idle', time); }
    // up the stairs and out
    const ex = art.exit;
    if (this.py < ex.y && Math.abs(this.px - ex.x) < ex.w / 2) this.leave();
    // up the hall and into the Arena
    if (this.py < ARENA_DOOR.in && Math.abs(this.px - ARENA_DOOR.x) < 18) this.openArena();
  }
}
