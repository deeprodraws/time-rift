// Open-world multiplayer: the other players in your room, walking the same
// chapter world as you. Only used when the overworld was started from a room
// (cfg.room is set). Solo play never creates one.
//
//   /rooms/{CODE}/players/{uid}/pos   { a: place, x, y, d: facing (0-7), m: 1 while walking }
//     place is the area id, or "area|door tile" for someone inside a house.
//   /rooms/{CODE}/players/{uid}/gate  this player asks the host to start the boss fight
//   /rooms/{CODE}/players/{uid}/got   { where it came from: how many } as text: their time shards
//
// Both live under the player's own seat, which every player may already write,
// so this needs no change to the database rules. The Room already listens to
// the seats, so positions arrive through its 'change' event.
//
// Each player keeps their own quests and save for the chapter. Time shards are
// shared: a shard anyone finds counts for the whole room, once. Anyone who has
// enough and walks into the rift gate pulls everyone into the boss fight. Positions are sent at most 5 times a second, only while they
// change, and smoothed on the other side, so it stays light for Chromebooks and
// inside Firebase's free plan.

import { CLASS_ORDER, BOT_NAMES, W } from '../config.js';
import { txt, floatText } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { roomEmotes } from './Emotes.js';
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
    this.lastGot = '';
    this.seenGot = {};
    this.lastSendAt = 0;
    this.layer = null;
    this.going = false;
    this.warned = false;

    this.onStart = () => this.goFight();
    this.onNewHost = () => this.hostMoved();
    this.onClosed = () => this.goSolo();
    this.onChange = () => this.readSeats();
    this.room.on('start', this.onStart);
    this.room.on('closed', this.onClosed);
    this.room.on('newhost', this.onNewHost);
    // So friends can join late: the code stays on screen.
    this.codeText = txt(scene, W - 4, 40, 'Room ' + this.room.code, { ox: 1, color: '#ffffff' }).setStroke('#120e1c', 3).setDepth(102);
    this.room.on('change', this.onChange);

    this.emotes = this.emotesFor(scene);
    this.insideEmotes = null;
    this.insideLayer = null;
    // The game's own step, not the world's: the world is paused while you are in a house.
    scene.game.events.on('poststep', this.update, this);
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
      if (seat.got) this.takeShards(uid, seat.got);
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

  // A teammate's shards: add whatever we do not have from the same places.
  takeShards(uid, text) {
    const s = this.scene, state = s.state;
    if (!state || !s.layer || this.going || this.seenGot[uid] === text) return;
    this.seenGot[uid] = text;
    let theirs;
    try { theirs = JSON.parse(text); } catch (e) { return; }
    state.got = state.got || {};
    state.team = state.team || {};
    let added = 0;
    for (const from in theirs) {
      const n = Math.min(20, Math.floor(theirs[from]) || 0);
      const mine = state.got[from] || 0;
      if (n <= mine) continue;
      // Old saves have no `got` list: the map or the quest flags say if we already have it.
      const had = !mine && (from.startsWith('act:') ? from.slice(4).split('+').every(f => state.flags[f]) : !!state.taken[from]);
      state.got[from] = n;
      if (!from.startsWith('act:')) this.removeShard(from);
      if (had) continue;
      state.team[from] = (state.team[from] || 0) + n - mine;
      added += n - mine;
    }
    if (!added) return;
    const before = state.shards;
    state.shards += added;
    sfx.play('pickup');
    floatText(s, s.sx(s.px), s.sy(s.py - 30), `${this.nameOf(uid)} found a time shard +${added}`, '#7df0ff');
    if (before < s.need && state.shards >= s.need && !s.dialog.active) s.dialog.say([{ name: 'The rift stirs', text: 'Your team has enough shards. Whoever walks into the rift takes everyone to the boss.' }]);
    s.refresh();
    s.save();
  }

  // Take a shard a teammate picked up off our map too.
  removeShard(eid) {
    const s = this.scene;
    s.state.taken[eid] = 1;
    const i = s.shards.findIndex(x => x.eid === eid);
    if (i < 0) return;
    const [x] = s.shards.splice(i, 1);
    x.img.destroy(); x.sh.destroy(); x.glow.destroy();
  }

  sendShards() {
    const got = this.scene.state.got;
    if (!got || this.room.migrating) return;
    const text = JSON.stringify(got);
    if (text === this.lastGot) return;
    this.lastGot = text;
    this.api.set(this.room.ref('players/' + this.uid + '/got'), text).catch(err => this.warn(err));
  }

  // The house you are standing in, or null outdoors.
  inside() {
    const s = this.scene;
    return s.scene.isActive('Interior') ? s.scene.get('Interior') : null;
  }

  // A map point of the scene you are looking at, in screen pixels.
  onScreen(view, x, y) {
    return view === this.scene ? { x: view.sx(x), y: view.sy(y) } : { x: view.ox + x * 2, y: view.oy + y * 2 };
  }

  emotesFor(view) {
    return roomEmotes(view, this.room, { x: W - 22, y: 19, place: uid => this.headOf(uid) });
  }

  // Where a player's head is on screen, for their emote bubble.
  headOf(uid) {
    if (this.scene.leaving) return null;
    const view = this.inside() || this.scene;
    if (uid === this.uid) return this.onScreen(view, view.px, view.py - 34);
    const v = this.peers[uid] && this.peers[uid].view;
    return v ? this.onScreen(view, v.x, v.y - 40) : null;
  }

  dropPeer(uid) {
    const p = this.peers[uid];
    if (p) this.hide(p);
    delete this.peers[uid];
  }

  nameOf(uid) { const s = this.room.players[uid]; return s ? s.name : '?'; }
  clsOf(uid) { const s = this.room.players[uid]; return s && CLASS_ORDER.includes(s.cls) ? s.cls : 'knight'; }

  show(uid, p, s) {
    const cls = this.clsOf(uid);
    const key = s.textures.exists('hero_' + cls) ? 'hero_' + cls : cls;
    const sh = s === this.scene ? s.shadow(p.x, p.y) : s.add.image(p.x, p.y, 'shadow').setAlpha(0.6);
    const img = s.add.image(p.x, p.y, key).setOrigin(0.5, 1);
    if (s === this.scene) s.layer.add(img);
    else s.layer.add([sh, img]);
    p.view = {
      key, sheet: sheetFor(s, key), img, sh, x: p.x, y: p.y, walkT: 0, dir: p.d,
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

  // Seats can arrive before our map is ready, so look again each frame (cheap: text compare).
  readShards() {
    const seats = this.room.players || {};
    for (const uid in seats) if (uid !== this.uid && seats[uid].got) this.takeShards(uid, seats[uid].got);
  }

  // Our seat is new again, so send where we are and what we found once more.
  hostMoved() {
    this.lastSent = '';
    this.lastGot = '';
    const s = this.scene, name = this.room.isHost ? 'You are' : this.nameOf(this.room.meta.hostId) + ' is';
    const view = this.inside() || s, at = this.onScreen(view, view.px, view.py - 44);
    floatText(view, at.x, at.y, name + ' the host now', '#ffd75e');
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
    const house = this.inside(), view = house || s;
    const place = house ? s.state.area + '|' + house.room.at.join(',') : s.state.area;
    // A new area or a house door changes the map layer, so draw the others again.
    if (this.layer !== view.layer) {
      this.layer = view.layer;
      Object.values(this.peers).forEach(p => this.hide(p));
    }
    if (house && this.insideLayer !== house.layer) {
      this.insideLayer = house.layer;
      this.insideEmotes = this.emotesFor(house);
    }
    this.send(time, view, place);
    this.sendShards();
    this.readShards();

    for (const uid in this.peers) {
      const p = this.peers[uid];
      if (p.a !== place || p.x == null || s.leaving) { this.hide(p); continue; }
      if (!p.view) this.show(uid, p, view);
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
      const at = this.onScreen(view, v.x, v.y - 30);
      v.tag.setPosition(Math.round(at.x), Math.round(at.y));
    }
  }

  // ---------- sending ----------

  send(time, view, place) {
    if (this.room.migrating || view.px == null || time - this.lastSendAt < SEND_EVERY_MS) return;
    const msg = { a: place, x: Math.round(view.px), y: Math.round(view.py), d: view.dir8 ?? DIR_SOUTH, m: view.walkT > 0 ? 1 : 0 };
    const key = msg.a + ',' + msg.x + ',' + msg.y + ',' + msg.d + ',' + msg.m;
    if (key === this.lastSent) return;
    this.lastSent = key;
    this.lastSendAt = time;
    this.api.set(this.room.ref('players/' + this.uid + '/pos'), msg).catch(err => this.warn(err));
  }

  // Say once if the database refuses our writes, instead of failing silently.
  warn(err) {
    if (this.warned || this.dead || this.room.migrating) return;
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
    // Anyone inside a house steps out first, or the paused world never gets there.
    if (s.scene.isPaused()) { s.scene.stop('Interior'); s.scene.resume(); }
    s.leaving = true;
    if (!s.dialog.active) floatText(s, s.sx(s.px), s.sy(s.py - 30), 'To the boss!', '#ffd75e');
    s.cameras.main.flash(300, 200, 170, 255);
    s.cameras.main.fade(700, 20, 10, 40, true);   // forced: another fade must not swallow this one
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
    this.emotes.destroy();
    this.scene.game.events.off('poststep', this.update, this);
    if (this.insideEmotes) this.insideEmotes.destroy();
    this.room.off('start', this.onStart).off('closed', this.onClosed).off('change', this.onChange).off('newhost', this.onNewHost);
    this.codeText.destroy();
    Object.values(this.peers).forEach(p => this.hide(p));
    this.peers = {};
    // Going into the fight keeps the room; anything else (menu, island) is handled by goHome.
    if (!this.going) this.api.remove(this.room.ref('players/' + this.uid + '/pos')).catch(() => {});
  }
}
