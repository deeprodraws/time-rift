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
// 'start' (the fight began), 'closed' (host left).

import { Emitter } from '../core/util.js';
import { CLASS_ORDER, BOT_NAMES } from '../config.js';
import { connect } from './firebase.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';   // no I or O, they look like 1 and 0
export const MAX_PLAYERS = 4;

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
  }

  ref(path) { return this.fb.api.ref(this.fb.db, 'rooms/' + this.code + (path ? '/' + path : '')); }
  get isHost() { return !!this.meta && this.meta.hostId === this.uid; }

  static async create(chapterMeta, name) {
    const fb = await connect();
    const { api } = fb;
    for (let tries = 0; tries < 6; tries++) {
      const room = new Room(fb, randomCode());
      if ((await api.get(room.ref('meta'))).exists()) continue;   // code already in use
      room.meta = { hostId: fb.uid, chapterId: chapterMeta.id, chapterTitle: chapterMeta.title, status: 'lobby' };
      await api.set(room.ref('meta'), { ...room.meta, createdAt: api.serverTimestamp() });
      api.onDisconnect(room.ref()).remove();   // the room disappears if the host closes the tab
      await room.sit(name, CLASS_ORDER[0]);
      room.listen();
      return room;
    }
    throw new Error('Could not find a free room code. Try again.');
  }

  static async join(code, name) {
    const fb = await connect();
    const { api } = fb;
    const room = new Room(fb, code.toUpperCase());
    const snap = await api.get(room.ref());
    if (!snap.exists() || !snap.val().meta) throw new Error('No room with code ' + room.code);
    const data = snap.val();
    const players = data.players || {};
    room.meta = data.meta;
    room.players = players;
    if (!players[fb.uid]) {
      if (data.meta.status === 'fighting') throw new Error('That fight has already started');
      if (Object.keys(players).length >= MAX_PLAYERS) throw new Error('That room is full');
    }
    const taken = Object.values(players).map(p => p.cls);
    api.onDisconnect(room.ref('players/' + fb.uid)).remove();
    await room.sit(name, CLASS_ORDER.find(c => !taken.includes(c)) || CLASS_ORDER[0]);
    room.listen();
    return room;
  }

  sit(name, cls) {
    const { api } = this.fb;
    return api.set(this.ref('players/' + this.uid), { name, cls, joinedAt: api.serverTimestamp() });
  }

  setClass(cls) { return this.fb.api.update(this.ref('players/' + this.uid), { cls }); }

  listen() {
    const { api } = this.fb;
    let seenMeta = false;
    this.unsubs.push(api.onValue(this.ref('meta'), snap => {
      const meta = snap.val();
      if (!meta) { if (seenMeta) this.emit('closed'); return; }
      seenMeta = true;
      this.meta = meta;
      this.emit('change');
      if (meta.status === 'world') this.emit('explore');
      if (meta.status === 'fighting') this.emit('start');
    }));
    this.unsubs.push(api.onValue(this.ref('players'), snap => {
      this.players = snap.val() || {};
      this.emit('change');
    }));
  }

  // People in the order they joined.
  seats() {
    return Object.keys(this.players)
      .map(uid => ({ uid, ...this.players[uid] }))
      .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  }

  // The fight's player list: the humans, then bots in the classes nobody picked.
  buildRoster() {
    const roster = this.seats().slice(0, MAX_PLAYERS).map(p => ({ id: p.uid, name: p.name, cls: p.cls, isBot: false }));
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
    this.unsubs.forEach(off => off());
    this.unsubs = [];
    this.removeAllListeners();
    const gone = this.isHost ? api.remove(this.ref()) : api.remove(this.ref('players/' + this.uid));
    gone.catch(() => {});
  }
}
