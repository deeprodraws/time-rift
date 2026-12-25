// A multiplayer room in Firebase Realtime Database.
//
//   /rooms/{CODE}/meta      { hostId, chapterId, chapterTitle, status: 'lobby'|'world'|'fighting', roster }
//   /rooms/{CODE}/players   { [uid]: { name, cls, joinedAt } }
//   /rooms/{CODE}/actions   queue of player actions (clients push, host reads and deletes)
//   /rooms/{CODE}/state     the host's fight state
//   /rooms/{CODE}/events    the host's fight events, in order
//   /rooms/{CODE}/players/{uid}/pos, /gate  the open world together (see ./WorldPeers.js)
//
// The matching security rules are in /firebase-rules.json.
//
// Events: 'change' (meta or players changed), 'explore' (host opened the world),
// 'start' (the fight began), 'newhost' (the host left and someone took over),
// 'closed' (the host left and nobody could).
//
// Passing the host on: the host's room is deleted when they disconnect. Everyone
// else remembers who was in it, and the longest-seated player creates it again
// under the same code (the rules let anyone create a room that does not exist).
// If they are gone too, the next one tries a few seconds later.

import { Emitter } from '../core/util.js';
import { CLASS_ORDER, BOT_NAMES } from '../config.js';
import { myTone } from '../core/skin.js';
import { connect } from './firebase.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';   // no I or O, they look like 1 and 0
export const MAX_PLAYERS = 4;          // in a chapter
export const ARENA_PLAYERS = 10;       // in the Knowledge Arena

function randomCode() {
  let code = '';
  for (let i = 0; i < 4; i++) code += LETTERS[Math.floor(Math.random() * LETTERS.length)];
  return code;
}

export class Room extends Emitter {
  constructor(fb, code) {
    super();
    this.fb = fb;
    this.code = code;
    this.uid = fb.uid;
    this.meta = null;
    this.players = {};
    this.unsubs = [];
    this.known = {};        // the seats as last seen with the host among them
    this.migrating = false;
    this.over = false;      // the fight has ended, so a host leaving no longer matters
    this.snapshot = null;   // set by the fight: its state, so a new host can carry on
    this.timers = [];
  }

  ref(path) { return this.fb.api.ref(this.fb.db, 'rooms/' + this.code + (path ? '/' + path : '')); }
  get isHost() { return !!this.meta && this.meta.hostId === this.uid; }

  static async create(chapterMeta, name, cls = CLASS_ORDER[0]) {
    const fb = await connect();
    const { api } = fb;
    for (let tries = 0; tries < 6; tries++) {
      const room = new Room(fb, randomCode());
      if ((await api.get(room.ref('meta'))).exists()) continue;   // code already in use
      room.meta = { hostId: fb.uid, chapterId: chapterMeta.id, chapterTitle: chapterMeta.title, status: 'lobby' };
      await api.set(room.ref('meta'), { ...room.meta, createdAt: api.serverTimestamp() });
      api.onDisconnect(room.ref()).remove();   // the room disappears if the host closes the tab
      await room.sit(name, cls);
      room.listen();
      return room;
    }
    throw new Error('Could not find a free room code. Try again.');
  }

  // wanted: 'arena' from the Knowledge Arena, nothing from the chapter lobby.
  static async join(code, name, wanted, cls) {
    const fb = await connect();
    const { api } = fb;
    const room = new Room(fb, code.toUpperCase());
    const snap = await api.get(room.ref());
    if (!snap.exists() || !snap.val().meta) throw new Error('No room with code ' + room.code);
    const data = snap.val();
    const players = data.players || {};
    const arena = String(data.meta.chapterId).startsWith('arena-');
    if (arena !== (wanted === 'arena')) throw new Error(arena ? 'That code is for the Knowledge Arena' : 'That code is for a chapter room, not the Arena');
    room.meta = data.meta;
    room.players = players;
    if (!players[fb.uid]) {
      if (data.meta.status === 'fighting') throw new Error('That fight has already started');
      if (Object.keys(players).length >= (arena ? ARENA_PLAYERS : MAX_PLAYERS)) throw new Error('That room is full');
    }
    const taken = Object.values(players).map(p => p.cls);
    api.onDisconnect(room.ref('players/' + fb.uid)).remove();
    await room.sit(name, cls || CLASS_ORDER.find(c => !taken.includes(c)) || CLASS_ORDER[0]);
    room.listen();
    return room;
  }

  sit(name, cls) {
    const { api } = this.fb;
    return api.set(this.ref('players/' + this.uid), { name, cls, tone: myTone(), joinedAt: api.serverTimestamp() });
  }

  setClass(cls) { return this.fb.api.update(this.ref('players/' + this.uid), { cls }); }
  setTone(tone) { return this.fb.api.update(this.ref('players/' + this.uid), { tone }); }

  listen() {
    const { api } = this.fb;
    let seenMeta = false;
    this.unsubs.push(api.onValue(this.ref('meta'), snap => {
      const meta = snap.val();
      if (!meta) { if (seenMeta && !this.over) this.hostGone(); return; }
      seenMeta = true;
      const moved = this.migrating || (this.meta && this.meta.hostId !== meta.hostId);
      this.meta = meta;
      if (moved) this.newHost();
      this.emit('change');
      if (meta.status === 'world') this.emit('explore');
      if (meta.status === 'fighting') this.emit('start');
    }));
    this.unsubs.push(api.onValue(this.ref('players'), snap => {
      this.players = snap.val() || {};
      if (this.meta && this.players[this.meta.hostId]) this.known = this.players;
      this.emit('change');
    }));
  }

  // ---------- when the host leaves ----------

  hostGone() {
    if (this.migrating) return;
    this.migrating = true;
    const old = this.meta;
    const heirs = this.seats(this.known).filter(p => p.uid !== old.hostId).map(p => p.uid);
    const turn = heirs.indexOf(this.uid);
    if (turn < 0) { this.emit('closed'); return; }
    this.timers = [
      setTimeout(() => this.claim(old, heirs), 500 + turn * 3000),
      setTimeout(() => { if (this.migrating) this.emit('closed'); }, 500 + heirs.length * 3000 + 5000)
    ];
  }

  claim(old, heirs) {
    if (!this.migrating) return;
    const { api } = this.fb;
    const meta = { hostId: this.uid, chapterId: old.chapterId, chapterTitle: old.chapterTitle, status: old.status, createdAt: api.serverTimestamp() };
    if (old.status === 'fighting') {
      meta.roster = JSON.stringify(this.buildRoster(Object.fromEntries(heirs.map(u => [u, this.known[u]]))));
      const state = this.snapshot && this.snapshot();
      if (state) meta.resume = JSON.stringify(state);
    }
    // Refused if someone else got there first; their room then arrives instead.
    api.set(this.ref('meta'), meta)
      .then(() => api.onDisconnect(this.ref()).remove())
      .catch(() => {});
  }

  // The room is back: take our seat again.
  newHost() {
    this.migrating = false;
    this.timers.forEach(clearTimeout);
    const mine = this.known[this.uid];
    // update, not set: it must never wipe a position that got there first.
    if (mine) this.fb.api.update(this.ref('players/' + this.uid), { name: mine.name, cls: mine.cls, tone: myTone(), joinedAt: mine.joinedAt || Date.now() }).catch(() => {});
    this.emit('newhost');
  }

  // People in the order they joined.
  seats(players = this.players) {
    return Object.keys(players)
      .map(uid => ({ uid, ...players[uid] }))
      .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  }

  // The fight's player list: the humans, then bots in the classes nobody picked.
  buildRoster(players = this.players) {
    const roster = this.seats(players).slice(0, MAX_PLAYERS).map(p => ({ id: p.uid, name: p.name, cls: p.cls, isBot: false, tone: p.tone || 0 }));
    const free = CLASS_ORDER.filter(c => !roster.some(p => p.cls === c));
    for (let i = 0; roster.length < MAX_PLAYERS; i++) {
      roster.push({ id: 'bot' + (i + 1), name: BOT_NAMES[i], cls: free[i] || CLASS_ORDER[i % 4], isBot: true });
    }
    return roster;
  }

  roster() { return JSON.parse(this.meta.roster); }

  // Host only.
  async start() {
    const { api } = this.fb;
    const gates = Object.keys(this.players).map(uid => 'players/' + uid + '/gate');
    await Promise.all(['actions', 'events', 'state', ...gates].map(k => api.remove(this.ref(k))));
    await api.update(this.ref('meta'), { status: 'fighting', roster: JSON.stringify(this.buildRoster()) });
  }

  // Host only: everyone walks the chapter world together first.
  explore() { return this.fb.api.update(this.ref('meta'), { status: 'world' }); }

  leave() {
    const { api } = this.fb;
    this.timers.forEach(clearTimeout);
    this.migrating = false;
    this.unsubs.forEach(off => off());
    this.unsubs = [];
    this.removeAllListeners();
    const gone = this.isHost ? api.remove(this.ref()) : api.remove(this.ref('players/' + this.uid));
    gone.catch(() => {});
  }
}
