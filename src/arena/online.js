// The Knowledge Arena over the internet: Deep Archive
// with 2 to 10 computers and a room code. Mixed into ArchiveScene.
//
// The host's browser is the only one that runs arena/rules.js. It writes what
// everyone may see to /rooms/{CODE}/state. The others type into their own seat,
// /rooms/{CODE}/players/{uid}/say, which only they can write, so nobody can
// answer for someone else. The existing database rules already allow all of it.

import { CLASSES, CLASS_ORDER } from '../config.js';
import { heroKey, faceKey, myTone, toneSquares } from '../core/skin.js';
import { Room, ARENA_PLAYERS } from '../net/Room.js';
import { makeAnswerField } from './field.js';
import { UNITS } from './units.js';
import { COLORS } from './seats.js';
import { startMatch, submit, tick, view, resume, setConnected } from './rules.js';
import { sfx } from '../core/sfx.js';

const NAME_KEY = 'timeRiftName';      // the same as the lobby's
const HERO_KEY = 'timeRiftArenaHero';
const HEARTBEAT = 500;
const TITLES = { archive: 'The Deep Archive' };

export const online = {
  // Is it this computer's turn to type for that seat?
  mine(seat) { return !!this.net && this.net.uids[seat] === this.net.room.uid; },

  isGuest() { return !!this.net && !this.net.room.isHost; },

  // ---------- host or join ----------

  // Both pages: a title, your name, and a line for what went wrong.
  showDoor(title, send, message) {
    if (this.field) this.nameTyped = this.field.value;
    this.netLeave();
    this.clearPage();
    this.match = null;
    this.board(64, 22, 352, 40);
    this.say(240, 42, title, { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.shade(74, 186);

    let name = this.nameTyped;
    try { name ??= localStorage.getItem(NAME_KEY) || ''; } catch (e) { /* private mode */ }
    this.say(240, 88, 'Your name', { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.field = makeAnswerField(this, { y: 97, send, escape: () => this.escape() });
    Object.assign(this.field, { maxLength: 12, value: name || '' });
    this.field.setAttribute('aria-label', 'Your name');
    this.netStatus = this.say(240, 218, message, { ox: 0.5, oy: 0.5, color: '#ff8a8a' });
    this.btn(116, 234, 120, 18, this.gamesLabel(), () => this.games());
  },

  showHost(message = '') {
    this.joining = false;
    this.showDoor('THE DEEP ARCHIVE', () => this.netHost(), message);
    this.say(240, 134, 'Questions from these units:', { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    UNITS.forEach((u, i) => {
      const on = this.units.has(u.n);
      this.btn(62 + i * 40, 145, 36, 20, String(u.n), () => {
        if (this.netBusy) return;                    // a room is being made
        on ? this.units.delete(u.n) : this.units.add(u.n);
        this.showHost();
      }, on ? { fill: 0x1f6b3a, hover: 0x2f8f52, stroke: 0x8fe88f } : { color: '#77748a', stroke: 0x55506a });
    });
    if (this.units.size) this.btn(140, 180, 200, 26, 'MAKE A ROOM', () => this.netHost(), { fill: 0x1f6b3a, hover: 0x2f8f52, title: true });
    else this.say(240, 193, 'Turn on a unit first.', { ox: 0.5, oy: 0.5, color: '#ff8a8a' });
    this.btn(244, 234, 120, 18, 'Join a room', () => this.showJoin(), { fill: 0x2a3a7a, hover: 0x3a4e9a, stroke: 0x7df0ff });
  },

  showJoin(message = '') {
    this.joining = true;
    this.showDoor('JOIN A ROOM', () => this.codeField.focus(), message);
    this.say(240, 134, 'Room code', { ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.codeField = makeAnswerField(this, { y: 143, send: () => this.netJoin(), escape: () => this.escape() });
    Object.assign(this.codeField, { maxLength: 4 });
    this.codeField.style.textTransform = 'uppercase';
    this.codeField.setAttribute('aria-label', 'Room code');
    this.btn(140, 180, 200, 26, 'JOIN', () => this.netJoin(), { fill: 0x1f6b3a, hover: 0x2f8f52, title: true });
    this.btn(244, 234, 120, 18, 'Host a room', () => this.showHost(), { fill: 0x2a3a7a, hover: 0x3a4e9a, stroke: 0x7df0ff });
  },

  // Back to the page this player came in by.
  showSetup(message) { if (this.joining) this.showJoin(message); else this.showHost(message); },

  // The hero picked last time, or the one this player came in with.
  myHero() {
    let id = null;
    try { id = localStorage.getItem(HERO_KEY); } catch (e) { /* private mode */ }
    return CLASSES[id] ? id : CLASSES[this.cls] ? this.cls : CLASS_ORDER[0];
  },

  pickHero(id) {
    try { localStorage.setItem(HERO_KEY, id); } catch (e) { /* private mode */ }
    this.cls = id;
    this.net.room.setClass(id);
  },

  netName() {
    const name = this.field.value.trim().slice(0, 12);
    if (!name) { this.netStatus.setText('Type a name first'); return null; }
    try { localStorage.setItem(NAME_KEY, name); } catch (e) { /* private mode */ }
    return name;
  },

  netHost() {
    const name = this.netName();
    if (name && this.units.size) this.netConnect(() => Room.create({ id: 'arena-' + this.mode, title: TITLES[this.mode] }, name, this.myHero()), 'Making a room...');
  },

  netJoin() {
    const name = this.netName(), code = this.codeField.value.trim().toUpperCase();
    if (!name) return;
    if (code.length !== 4) { this.netStatus.setText('Room codes have 4 letters'); return; }
    this.netConnect(() => Room.join(code, name, 'arena', this.myHero()), 'Joining ' + code + '...');
  },

  async netConnect(open, waiting) {
    if (this.netBusy) return;
    this.netBusy = true;
    const status = this.netStatus;
    status.setColor('#c9b8ff').setText(waiting);
    try {
      const room = await open();
      // Left the page while it was connecting.
      if (status !== this.netStatus || !status.active) room.leave();
      else this.netEnter(room);
    } catch (err) {
      const msg = String((err && err.message) || err);
      if (status.active) {
        status.setColor('#ff8a8a').setText(/network|fetch|import|load/i.test(msg)
          ? 'Could not reach the game server.' : msg.replace('fight', 'match'));
      }
    }
    this.netBusy = false;
  },

  netEnter(room) {
    this.net = { room, uids: [], tones: [], heroes: [], g: 0, k: 0, said: 0, seen: {}, sent: 0 };
    this.mode = room.meta.chapterId.split('-')[1];
    const { api } = room.fb;
    this.net.off = api.onValue(room.ref('state'), snap => { if (snap.exists()) this.netState(JSON.parse(snap.val())); });
    room.on('change', () => this.netChange());
    room.on('closed', () => this.showSetup('The room closed.'));
    room.on('newhost', () => this.netTakeOver());
    // Browsers stop drawing a hidden tab, which would freeze everyone's match.
    // A hidden tab's timers can be slowed to one a second, so count real time.
    this.net.drawn = performance.now();
    this.net.keepAlive = setInterval(() => {
      const net = this.net, now = performance.now();
      if (net && now - net.drawn > 500 && net.room.isHost && this.match && this.match.phase !== 'over') {
        this.clock += now - net.drawn;
        net.drawn = now;
        this.hear(tick(this.match, this.ctx, this.clock));
        this.netPulse();
      }
    }, 250);
    this.showRoom();
  },

  netLeave() {
    const net = this.net;
    if (!net) return;
    this.net = null;
    clearInterval(net.keepAlive);
    net.off();
    net.room.leave();
  },

  // ---------- the waiting room ----------

  showRoom() {
    const room = this.net.room, seats = room.seats().slice(0, ARENA_PLAYERS), me = room.players[room.uid];
    this.clearPage();
    this.match = null;
    this.inRoom = true;
    this.board(64, 14, 352, 50);
    this.say(240, 30, TITLES[this.mode], { title: true, size: 12, ox: 0.5, oy: 0.5, color: '#ffd75e' });
    this.say(240, 51, 'Room code:  ' + room.code.split('').join(' '), { ox: 0.5, oy: 0.5, color: '#7df0ff' });
    this.shade(70, 196);

    for (let i = 0; i < ARENA_PLAYERS; i++) {
      const p = seats[i], x = 52 + Math.floor(i / 5) * 194, y = 84 + (i % 5) * 18;
      if (!p) { this.say(x + 22, y, 'open seat', { oy: 0.5, color: '#6d6796' }); continue; }
      const face = this.add.image(x + 8, y, faceKey(this, CLASSES[p.cls] ? p.cls : CLASS_ORDER[0], p.tone));
      this.page.add(face.setScale(16 / face.height));
      const tag = (p.uid === room.meta.hostId ? ' (host)' : '') + (p.uid === room.uid ? ' - you' : '');
      this.say(x + 22, y, p.name + tag, { oy: 0.5, color: COLORS[i] });
    }

    // Pick a hero. Two players may pick the same one.
    const w = Math.min(64, Math.floor(272 / CLASS_ORDER.length));
    CLASS_ORDER.forEach((id, i) => {
      const x = 48 + i * w, on = me && me.cls === id;
      this.btn(x, 172, w - 4, 52, '', () => this.pickHero(id), on ? { fill: 0x3a2d6a, stroke: 0xffffff } : { stroke: 0x55506a });
      const art = this.add.image(x + (w - 4) / 2, 210, heroKey(this, id, myTone())).setOrigin(0.5, 1);
      this.page.add(art.setScale(Math.min(1, 34 / art.height)));
      this.say(x + (w - 4) / 2, 216, CLASSES[id].name, { size: 12, ox: 0.5, oy: 0.5, color: on ? '#ffffff' : CLASSES[id].css });
    });
    this.say(334, 182, 'Skin', { oy: 0.5, color: '#ffd75e' });
    this.page.add(toneSquares(this, 334, 202, 16, t => room.setTone(t)));

    const ready = seats.length >= 2;
    this.btn(48, 234, 100, 22, 'Leave room', () => this.showSetup());
    if (room.isHost && ready) this.btn(232, 232, 200, 26, 'START', () => this.netStart(), { fill: 0x1f6b3a, hover: 0x2f8f52, title: true });
    else this.say(332, 245, room.isHost ? 'Waiting for another player...' : 'Waiting for the host to start...', { ox: 0.5, oy: 0.5, color: '#c9b8ff' });
  },

  // Someone joined, left or typed.
  netChange() {
    const net = this.net;
    if (!net) return;
    const room = net.room;
    if (!room.isHost) {
      // The host went back to the waiting room.
      if (room.meta.status === 'lobby') this.showRoom();
      return;
    }
    if (this.inRoom) { this.showRoom(); return; }
    const s = this.match;
    if (!s) return;
    net.uids.forEach((uid, seat) => {
      const p = room.players[uid];
      if (s.players[seat].away === null ? !p : !!p) this.hear(setConnected(s, this.ctx, seat, !!p, this.clock));
      if (!p || !p.say || uid === room.uid) return;
      let say;
      try { say = JSON.parse(p.say); } catch (e) { return; }
      if (say.g !== net.g || !(say.n > (net.seen[uid] || 0))) return;
      net.seen[uid] = say.n;
      this.hear(submit(s, this.ctx, { seat, turn: say.turn, text: String(say.text) }, this.clock));
    });
  },

  // ---------- the host ----------

  netStart() {
    const net = this.net, room = net.room, seats = room.seats().slice(0, ARENA_PLAYERS);
    const { api } = room.fb;
    if (seats.length < 2) { api.update(room.ref('meta'), { status: 'lobby' }); this.showRoom(); return; }
    net.uids = seats.map(p => p.uid);
    net.tones = seats.map(p => p.tone || 0);
    net.heroes = seats.map(p => CLASSES[p.cls] ? p.cls : CLASS_ORDER[0]);
    net.g = Date.now();
    net.k = 0;
    net.seen = {};
    api.update(room.ref('meta'), { status: 'fighting' });
    this.clock = 0;
    this.match = startMatch(this.ctx, { mode: this.mode, names: seats.map(p => p.name), chapters: this.chapters(), now: 0, seed: 1 + Math.floor(Math.random() * 1e9) });
    this.showTable();
    this.hear([{ type: 'prompt' }]);
  },

  netPublish(events) {
    const net = this.net, room = net.room;
    net.sent = this.clock;
    room.fb.api.set(room.ref('state'), JSON.stringify({
      g: net.g, k: ++net.k, t: Math.round(this.clock), uids: net.uids, tones: net.tones, heroes: net.heroes,
      s: view(this.match, this.clock), ev: events
    })).catch(() => {});
  },

  // Keeps everyone's clock up to date.
  netPulse() {
    if (this.clock - this.net.sent >= HEARTBEAT) this.netPublish([]);
  },

  // The host left and this computer carries the match on.
  netTakeOver() {
    const net = this.net, room = net.room;
    if (!room.isHost) return;
    if (!this.match) { this.showRoom(); return; }
    if (this.match.phase === 'over') { this.showEnd(); return; }
    resume(this.match, this.clock);
    net.sent = -HEARTBEAT;
    if (this.field) { this.field.value = ''; this.field.disabled = true; }
  },

  // ---------- everyone else ----------

  netState(p) {
    const net = this.net;
    if (!net || net.room.isHost) return;
    const fresh = p.g !== net.g;
    if (!fresh && p.k <= net.k) return;
    // Arrived after the match was already over: stay in the waiting room.
    if (fresh && p.s.phase === 'over') return;
    Object.assign(net, { g: p.g, k: p.k, uids: p.uids, tones: p.tones, heroes: p.heroes });
    this.match = p.s;
    this.clock = p.t;
    if (fresh) this.showTable();
    this.hear(p.ev);
  },

  netSay(text) {
    const net = this.net, room = net.room, s = this.match;
    const now = Date.now();
    if (now - net.said < 550) return;       // the host ignores faster tries
    net.said = now;
    room.fb.api.set(room.ref('players/' + room.uid + '/say'), JSON.stringify({ g: net.g, turn: s.turn, n: now, text }))
      .catch(() => sfx.play('bad'));
    this.field.value = '';
  }
};
