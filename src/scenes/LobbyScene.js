// Multiplayer lobby: type a name, then either create a room (host) or enter a
// room code (join). Everyone picks a class. The host either opens the chapter
// world (everyone explores together, then fights the boss) or skips to the boss.
//
// Started with { role: 'host', meta } or { role: 'join' }.

import { W, H, CLASSES, CLASS_ORDER } from '../config.js';
import { fitCamera } from '../core/pixel.js';
import { txt, button, chapterHeading } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { music } from '../core/music.js';
import { loadChapter } from '../data/chapters.js';
import { startChapter } from '../core/launch.js';
import { Room, MAX_PLAYERS } from '../net/Room.js';
import { faceKey, toneSquares } from '../core/skin.js';

const NAME_KEY = 'timeRiftName';
const NAME_MAX = 10;

export default class LobbyScene extends Phaser.Scene {
  constructor() { super('Lobby'); }

  init(data) { this.role = data.role; this.meta = data.meta; }

  create() {
    fitCamera(this);
    music.play('story');
    this.room = null;
    this.starting = false;
    this.busy = false;
    this.entry = '';
    this.page = this.add.container(0, 0);
    txt(this, W / 2, 20, 'MULTIPLAYER', { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.status = txt(this, W / 2, H - 12, '', { ox: 0.5, oy: 0.5, color: '#ff8a8a' });
    this.input.keyboard.on('keydown', ev => this.onKey(ev));
    this.events.once('shutdown', () => { if (this.room && !this.starting) this.room.leave(); });

    let saved = '';
    try { saved = localStorage.getItem(NAME_KEY) || ''; } catch (e) { /* private mode */ }
    this.playerName = saved.slice(0, NAME_MAX);
    this.showName();
  }

  say(msg, color = '#ff8a8a') { this.status.setColor(color).setText(msg); }

  setPage(stage, build) {
    this.stage = stage;
    this.page.removeAll(true);
    this.say('');
    build();
  }

  backButton() {
    this.page.add(button(this, 8, H - 46, 60, 18, '< Back', () => this.scene.start('Menu')));
  }

  // ---------- step 1: name ----------

  showName() {
    this.setPage('name', () => {
      this.entry = this.playerName;
      this.page.add(txt(this, W / 2, 76, 'Type your name, then press Enter', { ox: 0.5, oy: 0.5, color: '#9c96c8' }));
      this.page.add(this.add.rectangle(W / 2, 110, 200, 30, 0x14102a).setStrokeStyle(2, 0xffffff));
      this.field = txt(this, W / 2, 110, '', { ox: 0.5, oy: 0.5, color: '#ffffff' });
      this.page.add(this.field);
      this.page.add(button(this, W / 2 - 50, 144, 100, 22, 'OK', () => this.confirmName()));
      this.backButton();
      this.drawField();
    });
  }

  drawField() {
    if (this.stage === 'name') this.field.setText(this.entry + '_');
    else if (this.stage === 'code') this.field.setText((this.entry + '____').slice(0, 4).split('').join(' '));
  }

  confirmName() {
    const name = this.entry.trim();
    if (!name) { this.say('Type a name first'); return; }
    this.playerName = name;
    try { localStorage.setItem(NAME_KEY, name); } catch (e) { /* private mode */ }
    if (this.role === 'host') this.createRoom();
    else this.showCode();
  }

  // ---------- step 2 (join only): room code ----------

  showCode() {
    this.setPage('code', () => {
      this.entry = '';
      this.page.add(txt(this, W / 2, 76, 'Type the 4-letter room code', { ox: 0.5, oy: 0.5, color: '#9c96c8' }));
      this.page.add(this.add.rectangle(W / 2, 114, 160, 40, 0x14102a).setStrokeStyle(2, 0xffffff));
      this.field = txt(this, W / 2, 114, '', { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#7df0ff' });
      this.page.add(this.field);
      this.backButton();
      this.drawField();
    });
  }

  onKey(ev) {
    if (this.busy || (this.stage !== 'name' && this.stage !== 'code')) return;
    if (ev.key === 'Backspace') {
      this.entry = this.entry.slice(0, -1);
      sfx.play('erase');
    } else if (ev.key === 'Enter') {
      if (this.stage === 'name') this.confirmName();
      return;
    } else if (this.stage === 'name' && /^[A-Za-z0-9 ]$/.test(ev.key) && this.entry.length < NAME_MAX) {
      this.entry += ev.key;
      sfx.play('type');
    } else if (this.stage === 'code' && /^[A-Za-z]$/.test(ev.key) && this.entry.length < 4) {
      this.entry += ev.key.toUpperCase();
      sfx.play('type');
    } else {
      return;
    }
    this.drawField();
    if (this.stage === 'code' && this.entry.length === 4) this.joinRoom(this.entry);
  }

  // ---------- connecting ----------

  async createRoom() {
    this.busy = true;
    this.say('Creating a room...', '#c9b8ff');
    try {
      this.enterRoom(await Room.create(this.meta, this.playerName));
    } catch (err) {
      this.say(this.explain(err));
    }
    this.busy = false;
  }

  async joinRoom(code) {
    this.busy = true;
    this.say('Joining ' + code + '...', '#c9b8ff');
    try {
      this.enterRoom(await Room.join(code, this.playerName));
    } catch (err) {
      this.entry = '';
      this.drawField();
      this.say(this.explain(err));
    }
    this.busy = false;
  }

  explain(err) {
    const msg = String((err && err.message) || err);
    if (/permission/i.test(msg)) return 'The database refused that. Check the Firebase rules.';
    if (/network|fetch|import|load/i.test(msg)) return 'Could not reach the game server. It may be blocked on this network.';
    return msg;
  }

  // ---------- step 3: the room ----------

  enterRoom(room) {
    if (!this.scene.isActive()) { room.leave(); return; }
    this.room = room;
    let here = 0;   // how many were in the room last time
    room.on('change', () => {
      const n = room.meta ? room.seats().length : here;
      if (n !== here) sfx.play(n > here ? 'joined' : 'left');
      here = n;
      if (this.stage === 'room') this.drawRoom(); });
    room.on('closed', () => { this.room = null; sfx.play('exit'); this.scene.start('Menu'); });
    room.on('start', () => this.begin());
    // Already in the room when the host opens the world: go in automatically.
    // Someone who joins later presses JOIN THE GROUP instead.
    this.sawLobby = room.meta && room.meta.status === 'lobby';
    room.on('explore', () => { if (this.sawLobby) this.beginWorld(); });
    this.stage = 'room';
    this.say('');
    this.drawRoom();
  }

  drawRoom() {
    const room = this.room;
    if (!room || !room.meta) return;
    this.page.removeAll(true);
    const add = o => { this.page.add(o); return o; };
    const seats = room.seats();
    const me = room.players[room.uid];

    add(txt(this, 96, 48, 'ROOM CODE', { ox: 0.5, oy: 0.5, color: '#9c96c8' }));
    add(this.add.rectangle(96, 76, 150, 36, 0x14102a).setStrokeStyle(2, 0x7df0ff));
    add(txt(this, 96, 76, room.code.split('').join(' '), { title: true, size: 16, ox: 0.5, oy: 0.5, color: '#7df0ff' }));
    add(txt(this, 96, 104, chapterHeading(room.meta.chapterTitle || ''), { ox: 0.5, wrap: 170, align: 'center', color: '#c9b8ff', spacing: -2 }));

    // Seats
    add(txt(this, 210, 40, `PLAYERS ${seats.length}/${MAX_PLAYERS}`, { color: '#9c96c8' }));
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const p = seats[i];
      const y = 58 + i * 26;
      add(this.add.rectangle(210, y, 250, 22, 0x14102a).setOrigin(0).setStrokeStyle(1, p && p.uid === room.uid ? 0xffffff : 0x4a4270));
      if (!p) { add(txt(this, 240, y + 11, 'open seat (a bot will fill it)', { oy: 0.5, color: '#6d6796' })); continue; }
      const c = CLASSES[p.cls] || CLASSES.knight;
      add(this.add.image(224, y + 11, faceKey(this, c.id, p.tone)));
      const tag = p.uid === room.meta.hostId ? ' (host)' : '';
      add(txt(this, 240, y + 11, p.name + tag, { oy: 0.5 }));
      add(txt(this, 452, y + 11, c.name, { ox: 1, oy: 0.5, color: c.css }));
    }

    // Class picker
    add(txt(this, W / 2, 174, 'YOUR CLASS', { ox: 0.5, oy: 0.5, color: '#9c96c8' }));
    add(txt(this, 350, 174, 'SKIN', { ox: 1, oy: 0.5, color: '#9c96c8' }));
    toneSquares(this, 358, 174, 11, t => room.setTone(t)).forEach(add);
    CLASS_ORDER.forEach((id, i) => {
      const c = CLASSES[id];
      const mine = me && me.cls === id;
      const b = add(button(this, 22 + i * 111, 184, 103, 24, c.name, () => room.setClass(id),
        { fill: mine ? 0x3a2d6a : 0x14102a, stroke: mine ? 0xffffff : c.color, color: c.css }));
      b.rect.setStrokeStyle(mine ? 2 : 1, mine ? 0xffffff : c.color);
    });

    add(button(this, 8, H - 46, 60, 18, 'Leave', () => this.scene.start('Menu')));
    // A host who took over after the world was opened joins it like anyone else.
    if (room.isHost && room.meta.status === 'lobby') {
      add(button(this, W / 2 - 110, H - 50, 150, 24, 'EXPLORE TOGETHER', () => this.hostExplore(), { fill: 0x1f6b3a, hover: 0x2f8f52, sound: null }));
      add(button(this, W / 2 + 48, H - 48, 110, 20, 'Skip to boss', () => this.hostStart(), { sound: null }));
    } else if (room.meta.status === 'world') {
      add(button(this, W / 2 - 90, H - 50, 180, 24, 'JOIN THE GROUP', () => this.beginWorld(), { fill: 0x1f6b3a, hover: 0x2f8f52, sound: null }));
    } else {
      add(txt(this, W / 2, H - 38, 'Waiting for the host to start...', { ox: 0.5, oy: 0.5, color: '#c9b8ff' }));
    }
  }

  async hostStart() {
    if (this.busy) return;
    this.busy = true;
    this.say('Opening the rift...', '#c9b8ff');
    try { await this.room.start(); } catch (err) { this.busy = false; this.say(this.explain(err)); }
  }

  async hostExplore() {
    if (this.busy) return;
    this.busy = true;
    this.say('Opening the world...', '#c9b8ff');
    try {
      const chapter = await loadChapter(this.chapterMeta());
      // A chapter with no world to explore goes straight to the boss.
      await (chapter.world ? this.room.explore() : this.room.start());
    } catch (err) { this.busy = false; this.say(this.explain(err)); }
  }

  chapterMeta() {
    const index = this.cache.json.get('chapterIndex');
    const meta = (index.chapters || []).find(c => c.id === this.room.meta.chapterId);
    if (!meta) throw new Error('This device does not have chapter ' + this.room.meta.chapterId);
    return meta;
  }

  // Runs on every device when the host opens the world (and for late joiners).
  async beginWorld() {
    if (this.starting) return;
    this.starting = true;
    sfx.play('portalOpen');
    this.say('Entering the world...', '#c9b8ff');
    const room = this.room;
    try {
      const me = room.players[room.uid];
      room.removeAllListeners();   // the world listens from here on
      await startChapter(this, this.chapterMeta(), me ? me.cls : 'knight', { room });
    } catch (err) {
      this.starting = false;
      this.say(this.explain(err));
    }
  }

  // Runs on every device when the host starts.
  async begin() {
    if (this.starting) return;
    this.starting = true;
    sfx.play('boss');
    this.say('Opening the rift...', '#c9b8ff');
    const room = this.room;
    try {
      const index = this.cache.json.get('chapterIndex');
      const meta = (index.chapters || []).find(c => c.id === room.meta.chapterId);
      if (!meta) throw new Error('This device does not have chapter ' + room.meta.chapterId);
      const chapter = await loadChapter(meta);
      room.removeAllListeners();   // the lobby is done listening; the room itself stays connected
      this.scene.start('Battle', { mode: 'firebase', room, chapter, players: room.roster(), localPlayerId: room.uid });
    } catch (err) {
      this.starting = false;
      this.say(this.explain(err));
    }
  }
}
