// Open-world multiplayer: the other players in your room, walking the same
// chapter world as you. Only used when the overworld was started from a room
// (cfg.room is set). Solo play never creates one.
//
//   /rooms/{CODE}/players/{uid}/pos   { a: area, x, y, d: facing (0-7), m: 1 while walking }
//   /rooms/{CODE}/players/{uid}/gate  this player asks the host to start the boss fight
//
// Both live under the player's own seat, which every player may already write,
// so this needs no change to the database rules. The Room already listens to
// the seats, so positions arrive through its 'change' event.
//
// Each player keeps their own quests, shards and save for the chapter. Anyone
// who has enough shards and walks into the rift gate pulls the whole room into
// the boss fight. Positions are sent at most 5 times a second, only while they
// change, and smoothed on the other side, so it stays light for Chromebooks and
// inside Firebase's free plan.

import { CLASS_ORDER, BOT_NAMES } from '../config.js';
import { txt, floatText } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { dirOf, heroFrame, sheetFor, DIR_SOUTH } from '../core/heroanim.js';

const SEND_EVERY_MS = 200;
const SNAP_DIST = 64;    // further than this, jump instead of gliding (an area change)

export class WorldPeers {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.cfg.room;
    this.api = this.room.fb.api;
    this.uid = this.room.uid;
    this.peers = {};          // uid -> { a, x, y, d, m, view }
    this.lastSent = '';
    this.lastSendAt = 0;
    this.layer = null;
    this.going = false;
    this.warned = false;

    this.onStart = () => this.goFight();
    this.onClosed = () => this.goSolo();
    this.onChange = () => this.readSeats();
    this.room.on('start', this.onStart);
    this.room.on('closed', this.onClosed);
    this.room.on('change', this.onChange);

    scene.events.on('postupdate', this.update, this);
    scene.events.once('shutdown', () => this.destroy());
    this.readSeats();

    // Joined while the others were already in the boss fight.
    if (this.room.meta && this.room.meta.status === 'fighting') scene.time.delayedCall(50, () => this.goFight());
  }

  // ---------- receiving ----------

  readSeats() {
    const seats = this.room.players || {};
    for (const uid in seats) {
      if (uid === this.uid) continue;
      const seat = seats[uid], v = seat.pos;
      if (!v) { this.dropPeer(uid); continue; }
      const p = this.peers[uid] || (this.peers[uid] = { view: null });
      if (p.look !== seat.name + seat.cls) { p.look = seat.name + seat.cls; this.hide(p); }   // redraw after a class change
      p.a = v.a; p.x = v.x; p.y = v.y; p.d = v.d || 0; p.m = !!v.m;
    }
    for (const uid in this.peers) if (!seats[uid]) this.dropPeer(uid);
    // The host is the one who starts the fight for everyone.
    const meta = this.room.meta;
    if (this.room.isHost && meta && meta.status === 'world' && Object.values(seats).some(s => s.gate)) this.room.start().catch(() => {});
  }

  dropPeer(uid) {
    const p = this.peers[uid];
    if (p) this.hide(p);
    delete this.peers[uid];
  }

  nameOf(uid) { const s = this.room.players[uid]; return s ? s.name : '?'; }
  clsOf(uid) { const s = this.room.players[uid]; return s && CLASS_ORDER.includes(s.cls) ? s.cls : 'knight'; }

  show(uid, p) {
    const s = this.scene;
    const cls = this.clsOf(uid);
    const key = s.textures.exists('hero_' + cls) ? 'hero_' + cls : cls;
    const img = s.add.image(p.x, p.y, key).setOrigin(0.5, 1);
    s.layer.add(img);
    p.view = {
      key, sheet: sheetFor(s, key), img, x: p.x, y: p.y, walkT: 0, dir: p.d,
      sh: s.shadow(p.x, p.y),
      tag: txt(s, 0, 0, this.nameOf(uid), { ox: 0.5, oy: 1, color: '#7df0ff' }).setDepth(72)
    };
  }

  hide(p) {
    if (!p.view) return;
    const v = p.view;
    if (v.img.scene) v.img.destroy();
    if (v.sh.scene) v.sh.destroy();
    v.tag.destroy();
    p.view = null;
  }

  // ---------- every frame ----------

  // A problem drawing the others must never freeze your own game.
  update(time, delta) {
    try { this.step(time, delta); } catch (err) {
      if (!this.broke) { this.broke = true; console.error('Open-world multiplayer:', err); }
    }
  }

  step(time, delta) {
    const s = this.scene;
    if (!s.layer || !s.state) return;
    const dt = Math.min(delta, 100);
    // A new area rebuilds the map layer, which takes our sprites with it.
    if (this.layer !== s.layer) {
      this.layer = s.layer;
      Object.values(this.peers).forEach(p => { if (p.view) { p.view.tag.destroy(); p.view = null; } });
    }
    this.send(time);

    const here = s.state.area;
    for (const uid in this.peers) {
      const p = this.peers[uid];
      if (p.a !== here || p.x == null || s.leaving) { this.hide(p); continue; }
      if (!p.view) this.show(uid, p);
      const v = p.view;
      const dx = p.x - v.x, dy = p.y - v.y, dist = Math.hypot(dx, dy);
      if (dist > SNAP_DIST) { v.x = p.x; v.y = p.y; }
      else { const k = Math.min(1, dt / 90); v.x += dx * k; v.y += dy * k; }
      const walking = p.m || dist > 1.5;
      v.walkT = walking ? v.walkT + dt : 0;
      if (walking && dist > 1.5) v.dir = dirOf(dx, dy);
      else v.dir = p.d;
      if (v.sheet) {
        v.img.setTexture(v.sheet, heroFrame(v.dir, v.walkT)).setPosition(Math.round(v.x), Math.round(v.y));
      } else {
        const step = walking && Math.floor(v.walkT / 150) % 2 === 1;
        if (Math.abs(dx) > 0.5) v.img.setFlipX(dx < 0);
        v.img.setTexture(s.frame(v.key, step, v.dir >= 5 && v.dir <= 7)).setPosition(Math.round(v.x), Math.round(v.y) - (step ? 1 : 0));
      }
      v.sh.setPosition(Math.round(v.x), Math.round(v.y) - 1);
      v.tag.setPosition(Math.round(s.sx(v.x)), Math.round(s.sy(v.y - 30)));
    }
  }

  // ---------- sending ----------

  send(time) {
    const s = this.scene;
    if (s.px == null || time - this.lastSendAt < SEND_EVERY_MS) return;
    const msg = { a: s.state.area, x: Math.round(s.px), y: Math.round(s.py), d: s.dir8 ?? DIR_SOUTH, m: s.walkT > 0 ? 1 : 0 };
    const key = msg.a + ',' + msg.x + ',' + msg.y + ',' + msg.d + ',' + msg.m;
    if (key === this.lastSent) return;
    this.lastSent = key;
    this.lastSendAt = time;
    this.api.set(this.room.ref('players/' + this.uid + '/pos'), msg).catch(err => this.warn(err));
  }

  // Say once if the database refuses our writes, instead of failing silently.
  warn(err) {
    if (this.warned || this.dead) return;
    this.warned = true;
    console.warn('Time Rift: could not share your position', err);
    this.scene.dialog.say([{ name: 'Multiplayer', text: 'The game server refused to share your moves, so the others cannot see you. Try leaving and joining the room again.' }]);
  }

  // ---------- the boss ----------

  // Called by the rift gate once this player has enough shards.
  toBoss() {
    const s = this.scene;
    s.save();
    s.dialog.say([{ name: 'The rift', text: 'It opens! Pulling everyone in your room into the fight...' }]);
    if (this.room.isHost) this.room.start().catch(() => {});
    else this.api.set(this.room.ref('players/' + this.uid + '/gate'), Date.now()).catch(err => this.warn(err));
  }

  goFight() {
    if (this.going) return;
    const s = this.scene;
    const meta = this.room.meta;
    if (!meta || !meta.roster) return;
    this.going = true;
    sfx.play('boss');
    s.save();
    s.leaving = true;
    if (!s.dialog.active) floatText(s, s.sx(s.px), s.sy(s.py - 30), 'To the boss!', '#ffd75e');
    s.cameras.main.flash(300, 200, 170, 255);
    s.cameras.main.fadeOut(700, 20, 10, 40);
    s.cameras.main.once('camerafadeoutcomplete', () => {
      s.scene.start('Battle', { ...s.cfg, players: this.room.roster(), localPlayerId: this.uid, startCombo: s.state.charge });
    });
  }

  // The host closed the game: carry on alone, with bots for the boss.
  goSolo() {
    const s = this.scene;
    const cls = this.clsOf(this.uid);
    const others = CLASS_ORDER.filter(c => c !== cls);
    const players = [{ id: 'p1', name: 'YOU', cls, isBot: false }, ...others.map((c, i) => ({ id: 'bot' + (i + 1), name: BOT_NAMES[i], cls: c, isBot: true }))];
    s.cfg = { ...s.cfg, mode: 'local', room: null, players, localPlayerId: 'p1' };
    s.peers = null;
    this.destroy();
    s.dialog.say([{ name: 'Room closed', text: 'The host left, so you are playing solo now. Your progress is saved.' }]);
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    this.scene.events.off('postupdate', this.update, this);
    this.room.off('start', this.onStart).off('closed', this.onClosed).off('change', this.onChange);
    Object.values(this.peers).forEach(p => this.hide(p));
    this.peers = {};
    // Going into the fight keeps the room; anything else (menu, island) is handled by goHome.
    if (!this.going) this.api.remove(this.room.ref('players/' + this.uid + '/pos')).catch(() => {});
  }
}
