// The Factory Line: chapter 17's teamwork mission. You walk, pick things up,
// carry them and set them down. There are no timing presses.
//
//   Round 1, work at home: everyone makes cloth alone in a cottage. Every step
//   is far from the next and only moves while you stand there.
//   Round 2, the mill: the floor is split into work areas, one per player. You
//   pass things across the counters, the steam machines run on their own, and
//   someone has to keep the engine fed and clear snapped threads and jams.
//
// Solo, three helpers work the other areas. In a room each player only ever
// writes their own seat, so the database rules do not change:
//   /rooms/{CODE}/players/{uid}/line = { g, at, crew, c, p, z }
//     g game id, at phase (0 waiting, 1 at home, 2 home done, 3 mill),
//     crew the players in this game, c bolts made at home,
//     p "x,y,facing,moving,item", z the areas this player works (JSON).
// A counter's contents are (put by the area on its left) minus (taken by the
// area on its right), so two players never write the same number.

import { txt, button, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { heroKey } from '../../core/skin.js';
import { bake } from '../ch4/gamepanel.js';
import { dirOf, heroFrame, sheetFor } from '../../core/heroanim.js';

const INK = '#f3ecdc', GOLD = '#ffd75e', GOOD = '#8ade6a', BAD = '#ff8a7a', DIM = '#c9b8ff';
const TOP = 22, ROOM_H = 226;                   // the room on screen: y 22..248
const WALK = 110, MIN_Y = 134, MAX_Y = 196;     // where feet may go
const HOME_S = 50, MILL_S = 75, BOLTS = 3, HOLDS = 3, FUEL_USE = 4.5, FUEL_LOAD = 35;
const HELPERS = ['c17_coalman', 'c17_engineer', 'c17_child', 'c17_handweaver'];
const NAMES = { wool: 'wool', card: 'combed wool', thread: 'thread', cloth: 'cloth', bale: 'folded cloth', coal: 'coal' };
const PASSES = ['card', 'thread', 'cloth'];     // what crosses counter 0, 1 and 2

// x, y is the foot of each thing. Back row against the wall, front row below.
const BACK = 126, FRONT = 236;
const MILL = [
  { id: 'engine', kind: 'engine', zone: 0, x: 30, y: BACK, name: 'Engine' },
  { id: 'card', kind: 'machine', zone: 0, x: 90, y: BACK, name: 'Carder', in: 'wool', out: 'card', time: 2.5 },
  { id: 'coal', kind: 'source', zone: 0, x: 30, y: FRONT, name: 'Coal', out: 'coal' },
  { id: 'wool', kind: 'source', zone: 0, x: 90, y: FRONT, name: 'Wool', out: 'wool' },
  { id: 'mule', kind: 'machine', zone: 1, x: 180, y: BACK, name: 'Spinning mule', in: 'card', out: 'thread', time: 3.5, breaks: 'Thread snapped!' },
  { id: 'loom', kind: 'machine', zone: 2, x: 300, y: BACK, name: 'Power loom', in: 'thread', out: 'cloth', time: 4, breaks: 'Loom jammed!' },
  { id: 'fold', kind: 'machine', zone: 3, x: 420, y: BACK, name: 'Folding table', in: 'cloth', out: 'bale', time: 1.6, hand: true },
  { id: 'wagon', kind: 'sink', zone: 3, x: 420, y: FRONT, name: 'Wagon', in: 'bale' },
];
const HOME = [
  { id: 'wool', kind: 'source', zone: 0, x: 60, y: FRONT, name: 'Wool basket', out: 'wool' },
  { id: 'comb', kind: 'machine', zone: 0, x: 420, y: BACK, name: 'Comb', in: 'wool', out: 'card', time: 3, hand: true },
  { id: 'wheel', kind: 'machine', zone: 0, x: 60, y: BACK, name: 'Spinning wheel', in: 'card', out: 'thread', time: 4, hand: true },
  { id: 'loom', kind: 'machine', zone: 0, x: 420, y: FRONT, name: 'Hand loom', in: 'thread', out: 'cloth', time: 5, hand: true },
  { id: 'chest', kind: 'sink', zone: 0, x: 240, y: FRONT, name: 'Cloth chest', in: 'cloth' },
];

const hash = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
// Where you stand to use something.
const spot = s => ({ x: s.x, y: s.y === BACK ? MIN_Y + 4 : MAX_Y - 2 });
const counterSpot = (k, side) => ({ x: 120 * (k + 1) + side * 15, y: 172 });

// ---------------------------------------------------------------- painting

// A window whose view never spills past its frame.
function windowOn({ R, block }, x, y, w, h, view) {
  block('#3a2618', x - 3, y - 3, w + 6, h + 6);
  view((col, rx, ry, rw, rh) => {
    const x0 = Math.max(x, rx), y0 = Math.max(y, ry), x1 = Math.min(x + w, rx + rw), y1 = Math.min(y + h, ry + rh);
    if (x1 > x0 && y1 > y0) R(col, x0, y0, x1 - x0, y1 - y0);
  });
  R('#3a2618', x + Math.floor(w / 2) - 1, y, 2, h); R('#3a2618', x, y + Math.floor(h / 2), w, 2);
  block('#6a4a30', x - 6, y + h + 3, w + 12, 4);
}
const hill = (put, col, cx, cy, rx, ry, floor) => {
  for (let y = Math.ceil(cy - ry); y < floor; y++) {
    const half = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
    put(col, Math.round(cx - half), y, Math.round(half * 2), 1);
  }
};

// Round 1: a weaver's cottage. Warm, small, quiet.
function cottage(S) {
  return bake(S, 'c17_room_home', 480, ROOM_H, p => {
    const { R, E, grad, block, stones } = p;
    grad(0, 0, 480, 74, ['#8a6a4e', '#c8a878', '#b89468']);
    for (let i = 0; i < 260; i++) R(i % 2 ? '#d8bc8c' : '#9c7c58', hash(i) * 480, hash(i + 300) * 70, 2, 1, 0.5);
    for (const x of [0, 118, 236, 354, 472]) block('#5a3a26', x, 0, 8, 74);
    block('#5a3a26', 0, 0, 480, 7);
    for (const wx of [146, 278]) windowOn(p, wx, 18, 56, 36, put => {
      put('#9ac4e0', wx, 18, 56, 18); put('#f0e4c0', wx, 30, 56, 10);
      hill(put, '#6c9a4c', wx + 14, 50, 36, 16, 54); hill(put, '#85b25c', wx + 48, 52, 30, 14, 54);
      for (const [dx, dy] of [[10, 44], [28, 47], [43, 42]]) { put('#f4f0e4', wx + dx, dy, 6, 4); put('#2a2430', wx + dx + 5, dy, 3, 3); }
    });
    // hearth
    stones('#7a6e68', 216, 24, 46, 50, 11, 7, 3); R('#1c1218', 225, 46, 28, 28); block('#5a3a26', 212, 20, 54, 6);
    E('#ff9a34', 239, 68, 10, 7); E('#ffd66a', 239, 70, 5, 4); E('#ffb454', 239, 68, 46, 28, 0.12);
    // herbs, a shelf of pots
    for (let i = 0; i < 6; i++) { const x = 24 + i * 16; R('#6a5030', x, 7, 1, 6 + (i % 2) * 3); E(i % 3 ? '#6a7a3a' : '#a8804a', x, 18 + (i % 2) * 3, 3, 5); }
    block('#6a4228', 380, 40, 74, 4);
    for (let i = 0; i < 5; i++) block(['#a85a3a', '#5a7a8a', '#c8a050'][i % 3], 385 + i * 14, 28 + (i % 2) * 3, 9, 12 - (i % 2) * 3);
    block('#4a2e20', 0, 72, 480, 6);
    stones('#8a7258', 0, 78, 480, ROOM_H - 78, 30, 15, 5);
    E('#8e3b3b', 240, 142, 150, 30); E('#b4604a', 240, 142, 128, 23); E('#8e3b3b', 240, 142, 92, 14); E('#b4604a', 240, 142, 66, 8);
    R('#2a1408', 0, 78, 480, 4, 0.4); R('#2a1408', 0, 0, 8, ROOM_H, 0.25); R('#2a1408', 472, 0, 8, ROOM_H, 0.25);
  });
}

// Round 2: the mill floor. Brick, iron, gaslight and smoke.
function millFloor(S) {
  return bake(S, 'c17_room_mill', 480, ROOM_H, p => {
    const { R, E, block, stones } = p;
    stones('#773226', 0, 0, 480, 74, 14, 6, 7);
    for (let i = 0; i < 6; i++) {          // tall windows onto the smoking town
      const x = 16 + i * 80;
      windowOn(p, x, 16, 34, 46, put => {
        put('#6a4a5a', x, 16, 34, 16); put('#c87848', x, 30, 34, 18); put('#ffb454', x, 46, 34, 16);
        for (let k = 0; k < 3; k++) {
          const cx = x + 2 + k * 12, top = 30 + Math.round(hash(i * 5 + k) * 18);
          put('#2a1c2c', cx, top, 5, 62 - top); put('#8d7a85', cx + 2, top - 6, 8, 4); put('#8d7a85', cx + 6, top - 10, 6, 3);
        }
        put('#2a1c2c', x, 52, 34, 10); for (let k = 0; k < 6; k++) put('#ffd58a', x + 3 + k * 5, 55, 2, 3);
      });
    }
    for (let i = 1; i < 6; i++) { const x = i * 80 - 6; R('#1b1820', x, 6, 2, 14); E('#ffd58a', x + 1, 24, 4, 5); E('#ffb454', x + 1, 26, 18, 18, 0.14); }
    block('#2c3436', 0, 0, 480, 7); for (let x = 6; x < 480; x += 12) E('#7a8a8c', x, 3, 1.4, 1.4);
    block('#3a4446', 0, 72, 480, 7);
    R('#4a362c', 0, 79, 480, ROOM_H - 79);
    for (let y = 79; y < ROOM_H; y += 11) { R('#33241e', 0, y, 480, 1); for (let x = (y % 22) * 3; x < 480; x += 52) R('#33241e', x, y, 1, 11); R('#634a3a', 0, y + 1, 480, 1, 0.6); }
    for (let i = 0; i < 420; i++) R(i % 3 ? '#2a1c18' : '#8a7a6a', hash(i + 9) * 480, 82 + hash(i + 700) * (ROOM_H - 84), 2, 1, 0.7);
    R('#120a18', 0, 79, 480, 4, 0.45); R('#120a18', 0, 0, 7, ROOM_H, 0.35); R('#120a18', 473, 0, 7, ROOM_H, 0.35);
  });
}

// The things you work at, about 58 wide and 50 tall, standing on their bottom edge.
function art(S, home, id) {
  return bake(S, `c17_st_${home ? 'h' : 'm'}_${id}`, 58, 50, ({ R, E, block, stones }) => {
    E('#120a18', 30, 47, 26, 3, 0.45);
    const fleece = (x, y, rx, ry) => { E('#c8c0b0', x, y + 1, rx, ry); E('#f4f0e4', x - 1, y - 1, rx - 2, ry - 2); };
    if (!home && id === 'coal') {
      block('#4a3628', 4, 30, 42, 18); for (let k = 0; k < 3; k++) R('#2a1c18', 4, 35 + k * 5, 42, 1);
      E('#22202e', 25, 30, 20, 10); E('#3a3848', 19, 26, 10, 5); for (let k = 0; k < 14; k++) R('#8a88a0', 9 + hash(k) * 32, 22 + hash(k + 20) * 10, 2, 1);
      R('#a8784a', 49, 16, 3, 26); block('#c9ccd6', 46, 40, 9, 8);
    } else if (!home && id === 'engine') {
      stones('#8a4a3a', 3, 20, 34, 28, 10, 5, 2); R('#1c1018', 10, 31, 20, 17); E('#ff8a2a', 20, 43, 8, 5); E('#ffe08a', 20, 45, 4, 3);
      block('#3a4446', 9, 6, 8, 15); block('#1b1820', 7, 2, 12, 5);
      E('#2a3234', 45, 30, 12, 12); E('#8a9a9c', 45, 30, 9, 9); E('#2a3234', 45, 30, 3, 3); R('#2a3234', 45, 21, 1, 18); R('#2a3234', 36, 30, 18, 1);
      R('#c9ccd6', 36, 41, 16, 3);
    } else if (!home && id === 'card') {
      block('#566468', 4, 26, 50, 20); E('#2a3234', 18, 26, 13, 13); E('#8a9a9c', 18, 26, 10, 10); E('#2a3234', 40, 28, 10, 10); E('#8a9a9c', 40, 28, 7, 7);
      for (let a = 0; a < 10; a++) { R('#f4f0e4', 18 + Math.cos(a) * 8, 26 + Math.sin(a) * 8, 2, 2); }
      block('#4f6b63', 4, 40, 50, 6);
    } else if (!home && id === 'wool') {
      for (const [x, y] of [[4, 28], [28, 28], [16, 12]]) { block('#c8a878', x, y, 24, 19); R('#8a6a42', x + 6, y, 2, 19); R('#8a6a42', x + 16, y, 2, 19); }
      fleece(28, 12, 9, 6);
    } else if (id === 'wool') {
      E('#a8804a', 29, 36, 20, 12); R('#8a6030', 9, 34, 40, 2); for (let k = 0; k < 8; k++) R('#8a6030', 12 + k * 5, 36, 1, 10);
      fleece(20, 25, 10, 8); fleece(36, 24, 11, 9); fleece(28, 17, 9, 7);
    } else if (id === 'mule') {
      block('#6a4228', 2, 32, 54, 8); R('#4a2e20', 6, 40, 4, 8); R('#4a2e20', 48, 40, 4, 8); block('#3a4446', 4, 8, 50, 5);
      for (let k = 0; k < 7; k++) { const x = 7 + k * 7; R('#e8e0d0', x + 1, 13, 1, 13); E('#f4f0e4', x + 1, 28, 2.6, 4); R('#2a2430', x + 1, 23, 1, 2); }
    } else if (id === 'loom' && !home) {
      block('#4f6b63', 4, 8, 7, 40); block('#4f6b63', 47, 8, 7, 40); block('#4f6b63', 4, 8, 50, 7);
      R('#e8dcc0', 11, 24, 36, 14); for (let k = 0; k < 36; k += 3) R('#b8a880', 11 + k, 15, 1, 9);
      for (let k = 0; k < 14; k += 3) R('#b4604a', 11, 24 + k, 36, 1); block('#8a5a32', 11, 36, 36, 6);
    } else if (id === 'loom') {
      block('#8a5a32', 6, 8, 6, 40); block('#8a5a32', 46, 8, 6, 40); block('#8a5a32', 6, 10, 46, 5);
      for (let k = 0; k < 34; k += 3) R('#c8b090', 12 + k, 15, 1, 14); R('#e8dcc0', 12, 29, 34, 8); block('#6a4228', 12, 37, 34, 5);
    } else if (id === 'wheel') {
      E('#8a5a32', 20, 27, 17, 17); E('#c8a878', 20, 27, 14, 14); for (let a = 0; a < 8; a++) for (let r = 2; r < 14; r++) R('#8a5a32', 20 + Math.cos(a * 0.785) * r, 27 + Math.sin(a * 0.785) * r);
      E('#8a5a32', 20, 27, 3, 3); block('#6a4228', 6, 42, 46, 4); R('#e8e0d0', 20, 12, 27, 1); R('#5a3a22', 46, 24, 3, 18); E('#f4f0e4', 47, 19, 3, 6);
    } else if (id === 'comb') {
      block('#8a5a32', 6, 30, 46, 7); R('#5a3a22', 10, 37, 4, 11); R('#5a3a22', 44, 37, 4, 11);
      fleece(20, 25, 11, 6); block('#6a4228', 32, 20, 16, 5); for (let k = 0; k < 7; k++) R('#c9ccd6', 33 + k * 2, 25, 1, 5);
    } else if (id === 'fold') {
      block('#8a5a32', 4, 26, 50, 8); R('#5a3a22', 8, 34, 5, 14); R('#5a3a22', 45, 34, 5, 14);
      for (let k = 0; k < 3; k++) { block(k % 2 ? '#d8c6a0' : '#e8dcc0', 9, 20 - k * 5, 22, 6); R('#b4604a', 9, 22 - k * 5, 22, 1); }
      R('#c9ccd6', 38, 22, 12, 2); R('#3a2a22', 44, 18, 3, 8);
    } else if (id === 'chest') {
      block('#7a4a2a', 8, 24, 42, 23); block('#8e5a34', 6, 18, 46, 8); R('#c8a050', 8, 34, 42, 2); R('#c8a050', 27, 30, 5, 8); R('#2a1c18', 29, 33, 1, 3);
    } else {                                                   // the wagon
      block('#8a5a32', 3, 20, 50, 18); for (let k = 0; k < 3; k++) R('#5a3a22', 3, 25 + k * 4, 50, 1);
      for (const x of [13, 43]) { E('#2a1c18', x, 41, 8, 8); E('#9a7a52', x, 41, 5, 5); E('#2a1c18', x, 41, 2, 2); R('#2a1c18', x, 35, 1, 12); R('#2a1c18', x - 6, 41, 12, 1); }
      for (const [x, y] of [[8, 11], [28, 11]]) { block('#b4604a', x, y, 18, 9); R('#e8dcc0', x + 7, y, 3, 9); }
    }
  });
}

// The things you carry, 14x12.
function goods(S, kind) {
  return bake(S, 'c17_item_' + kind, 14, 12, ({ R, E, block }) => {
    if (kind === 'wool') { E('#2a2430', 7, 6, 7, 6); E('#c8c0b0', 7, 6, 6, 5); E('#f4f0e4', 6, 5, 4, 3); }
    else if (kind === 'card') { E('#2a2430', 7, 6, 7, 5); E('#e8d8b0', 7, 6, 6, 4); R('#b8a070', 4, 4, 1, 5); R('#b8a070', 8, 4, 1, 5); }
    else if (kind === 'thread') { block('#8a5a32', 2, 0, 10, 2); block('#8a5a32', 2, 10, 10, 2); R('#2a2430', 2, 2, 10, 8); R('#5a9ad8', 3, 2, 8, 8); for (let y = 3; y < 10; y += 2) R('#9ac8f0', 3, y, 8, 1); }
    else if (kind === 'cloth') { R('#2a2430', 0, 1, 14, 10); R('#e8dcc0', 1, 2, 12, 8); R('#b4604a', 1, 4, 12, 1); R('#b4604a', 1, 7, 12, 1); }
    else if (kind === 'bale') { R('#2a2430', 0, 0, 14, 12); R('#b4604a', 1, 1, 12, 10); R('#e8dcc0', 6, 1, 2, 10); R('#e8dcc0', 1, 5, 12, 2); }
    else { E('#120a18', 7, 7, 7, 5); E('#2e2c3c', 5, 6, 4, 3); E('#3a3848', 9, 7, 4, 3); R('#8a88a0', 4, 4, 2, 1); R('#8a88a0', 9, 6, 2, 1); }
  });
}

// The counter two areas pass things across.
function counter(S) {
  return bake(S, 'c17_bench', 28, 42, ({ R, block }) => {
    R('#120a18', 3, 38, 24, 4, 0.4);
    block('#5a3622', 3, 24, 4, 16); block('#5a3622', 21, 24, 4, 16); block('#a8784a', 0, 4, 28, 22); R('#c89a62', 2, 6, 24, 1); R('#8a5a34', 2, 15, 24, 1);
  });
}

// ---------------------------------------------------------------- the crew

const seatsOf = room => (room && room.players) || {};
const listOf = s => String(s || '').split(',').filter(Boolean);
const emptyZone = () => ({ s: {}, put: 0, took: 0, fuel: 70, bolts: 0 });

// Say once, in the world, when a friend is waiting at the line.
export function lineCall(S) {
  const room = S.cfg.room;
  if (!room || S.c17.lineOpen) return;
  for (const uid in seatsOf(room)) {
    const seat = room.players[uid], l = seat.line;
    if (uid === room.uid || !l || l.at !== 0) continue;
    if (S.c17.called === uid) return;
    S.c17.called = uid;
    sfx.play('talk');
    floatText(S, S.sx(S.px), S.sy(S.py - 40), seat.name + ' is waiting at the Factory Line', '#7df0ff');
    return;
  }
  S.c17.called = null;
}

// Who works each of the four areas. Fewer players take more than one.
function share(crew) {
  const runs = { 1: [4], 2: [2, 2], 3: [1, 2, 1] }[crew.length] || [1, 1, 1, 1];
  return runs.flatMap((n, k) => Array(n).fill(crew[k]));
}

// ---------------------------------------------------------------- the game

export function playLine(S, root, onEnd) {
  const room = S.cfg.room || null;
  const me = room ? room.uid : 'me';
  const state = { phase: '', g: '', crew: [me], home: 0 };
  let layer = null, frame = null, ended = false, onKey = null, quit = null;
  S.c17.lineOpen = true;

  const add = o => { layer.add(o); return o; };
  const label = (x, y, s, size = 12, color = INK, o = {}) => add(txt(S, x, y, s, { size, color, ox: 0.5, ...o }).setStroke('#120a18', 3));
  const clear = () => {
    if (layer) layer.destroy(true);
    layer = S.add.container(0, 0); root.add(layer);
    if (quit) root.bringToTop(quit);
    frame = null; onKey = null;
    add(S.add.rectangle(0, 0, 480, 270, 0x120e1c).setOrigin(0));
  };

  const post = data => {
    if (room) room.fb.api.set(room.ref('players/' + me + '/line'), { g: state.g, crew: state.crew.join(','), c: state.home, ...data }).catch(() => {});
  };
  const unpost = () => { if (room) room.fb.api.remove(room.ref('players/' + me + '/line')).catch(() => {}); };

  const lineOf = uid => { const s = seatsOf(room)[uid]; return s && s.line && s.line.g === state.g ? s.line : null; };
  const present = () => state.crew.filter(u => u === me || lineOf(u));
  const nameOf = uid => (seatsOf(room)[uid] || {}).name || 'You';
  const solo = () => state.crew.length < 2;

  const tick = (time, delta) => { if (!ended && root.active && frame) frame(Math.min(delta, 100) / 1000, time); };
  const keys = e => { if (!ended && onKey) onKey(e.code); };
  S.events.on('update', tick);
  S.input.keyboard.on('keydown', keys);
  root.once('destroy', () => {
    S.events.off('update', tick);
    S.input.keyboard.off('keydown', keys);
    S.c17.lineOpen = false;
    unpost();
    if (window.__line && window.__line.root === root) window.__line = null;
  });

  // ---------- waiting for friends ----------

  const lobby = () => {
    clear();
    state.phase = 'lobby';
    add(S.add.image(0, TOP, cottage(S)).setOrigin(0));
    label(240, 4, 'The Factory Line: wait for your friends, then start', 12, DIM);
    const list = label(240, 112, '', 13);
    const begin = () => {
      const ready = Object.keys(seatsOf(room)).filter(u => u === me || (room.players[u].line && room.players[u].line.at === 0));
      state.g = Math.random().toString(36).slice(2, 8);
      state.crew = ready.sort().slice(0, 4);
      sfx.play('phase');
      play('home');
    };
    add(button(S, 180, 250, 120, 18, 'Start  (Space)', begin));
    post({ at: 0 });
    onKey = code => { if (code === 'Space' || code === 'Enter') begin(); };
    frame = () => {
      const seats = seatsOf(room);
      for (const uid in seats) {          // someone else pressed Start with us in the crew
        const l = seats[uid].line;
        if (uid === me || !l || l.at !== 1 || l.g === state.g || !listOf(l.crew).includes(me)) continue;
        state.g = l.g; state.crew = listOf(l.crew);
        play('home');
        return;
      }
      list.setText(Object.keys(seats).map(u => `${seats[u].name}${u === me ? ' (you)' : ''}: ${u === me || (seats[u].line && seats[u].line.at === 0) ? 'ready' : 'not here yet'}`).join('\n'));
    };
  };

  // ---------- one round, at home or in the mill ----------

  const play = mode => {
    const home = mode === 'home';
    const things = home ? HOME : MILL;
    clear();
    state.phase = mode;
    add(S.add.image(0, TOP, home ? cottage(S) : millFloor(S)).setOrigin(0));
    add(S.add.rectangle(0, 0, 480, TOP, 0x120e1c).setOrigin(0));
    add(S.add.rectangle(0, TOP + ROOM_H, 480, 270 - TOP - ROOM_H, 0x120e1c).setOrigin(0));
    if (!home) state.homeTotal = solo() ? state.home + 6 : state.crew.reduce((n, u) => n + (u === me ? state.home : (lineOf(u) || {}).c || 0), 0);
    if (home) state.home = 0;

    // Who works where. Helpers are worked by this computer.
    const owners = () => (home ? [me] : solo() ? [me, 'h1', 'h2', 'h3'] : share(present()));
    const runs = i => { const o = owners()[i]; return o === me || (solo() && !home); };
    const zones = [], known = {};
    const Z = i => (runs(i) ? zones[i] : known[i] || zones[i]);
    for (let i = 0; i < (home ? 1 : 4); i++) zones[i] = emptyZone();
    let had = owners().map((o, i) => runs(i));
    const st = t => Z(t.zone).s[t.id] || (Z(t.zone).s[t.id] = [0, 0, 0, 0]);   // in, done, out, broken
    const count = k => Z(k).put - Z(k + 1).took;
    const mineZones = () => owners().map((o, i) => (o === me ? i : -1)).filter(i => i >= 0);

    // ---- drawing ----
    const world = add(S.add.container(0, 0));
    const put = (o, y) => { o.depthY = y; world.add(o); return o; };
    const views = things.map(t => {
      const img = put(S.add.image(t.x, t.y, art(S, home, t.id)).setOrigin(0.5, 1), t.y);
      const v = { t, img };
      v.name = label(t.x, t.y === BACK ? TOP + 56 : 236, t.name, 10, INK);
      v.note = label(t.x, t.y - 72, '', 10, BAD);
      if (t.kind === 'machine') {
        v.barBack = add(S.add.rectangle(t.x, t.y - 57, 38, 5, 0x120a18).setStrokeStyle(1, 0xb9a88a));
        v.bar = add(S.add.rectangle(t.x - 18, t.y - 57, 36, 3, 0x8ade6a).setOrigin(0, 0.5));
        for (const dx of [-34, 34]) add(S.add.rectangle(t.x + dx, t.y - 1, 18, 5, 0x6a4228).setStrokeStyle(1, 0x120a18));
        v.ins = [0, 1].map(k => add(S.add.image(t.x - 34, t.y - 8 - k * 11, goods(S, t.in))));
        v.outs = [0, 1].map(k => add(S.add.image(t.x + 34, t.y - 8 - k * 11, goods(S, t.out))));
      }
      if (t.kind === 'engine') {
        add(S.add.rectangle(t.x, t.y - 54, 40, 7, 0x120a18).setStrokeStyle(1, 0xb9a88a));
        v.fuel = add(S.add.rectangle(t.x - 19, t.y - 54, 38, 5, 0xffb454).setOrigin(0, 0.5));
      }
      return v;
    });
    const counters = [], rails = [];
    if (!home) for (let k = 0; k < 3; k++) {
      const x = 120 * (k + 1);
      rails.push([add(S.add.rectangle(x, 108, 3, 38, 0x2c3436).setStrokeStyle(1, 0x120a18)), add(S.add.rectangle(x, 216, 3, 56, 0x2c3436).setStrokeStyle(1, 0x120a18))]);
      put(S.add.image(x, 188, counter(S)).setOrigin(0.5, 1), 172);
      counters.push([0, 1, 2].map(n => put(S.add.image(x, 164 - n * 10, goods(S, PASSES[k])), 173 + n * 0.1)));
    }
    const smoke = home ? [] : [0, 1, 2].map(() => add(S.add.circle(18, 70, 4, 0xc8c0cc, 0.5)));

    // ---- people ----
    const person = (key, x, y, name, color) => {
      const sheet = sheetFor(S, key);
      const sh = put(S.add.ellipse(x, y, 18, 6, 0x120a18, 0.45), y - 1);
      const img = put(S.add.image(x, y, sheet || key, sheet ? heroFrame(2, 0) : undefined).setOrigin(0.5, 1), y);
      const held = put(S.add.image(x, y - 34, goods(S, 'wool')).setVisible(false), y + 0.5);
      const tag = label(x, y - 50, name, 10, color);
      return { key, sheet, img, sh, held, tag, x, y, d: 2, walkT: 0, hold: '', to: null, busy: 0 };
    };
    const dress = (p, moving) => {
      p.walkT = moving ? p.walkT + 16 : 0;
      const x = Math.round(p.x), y = Math.round(p.y);
      if (p.sheet) p.img.setTexture(p.sheet, heroFrame(p.d, p.walkT)).setPosition(x, y);
      else {
        const step = moving && Math.floor(p.walkT / 150) % 2 === 1;
        p.img.setTexture(S.frame(p.key, step, p.d >= 5 && p.d <= 7)).setPosition(x, y - (step ? 1 : 0));
      }
      p.img.depthY = y; p.sh.setPosition(x, y - 1).depthY = y - 1;
      p.held.setVisible(!!p.hold).setPosition(x, y - 36).depthY = y + 0.5;
      if (p.hold) p.held.setTexture(goods(S, p.hold));
      p.tag.setPosition(x, y - (p.hold ? 58 : 50));
    };
    const mine = S.cfg.players.find(p => p.id === S.cfg.localPlayerId) || {};
    const seat = uid => (room ? seatsOf(room)[uid] : null);
    const lookOf = uid => heroKey(S, (seat(uid) || mine).cls || 'knight', (seat(uid) || mine).tone);
    const startX = i => (home ? 240 : 60 + i * 120);
    const self = person(lookOf(me), startX(home ? 0 : mineZones()[0]), 170, 'YOU', GOLD);
    const others = {};
    if (!home) {
      if (solo()) for (let i = 1; i < 4; i++) others['h' + i] = person(HELPERS[i], startX(i), 170, 'Helper', DIM);
      else for (const u of state.crew) if (u !== me) others[u] = person(lookOf(u), startX(owners().indexOf(u)), 170, nameOf(u), '#7df0ff');
    }

    // ---- walking ----
    // The stretch of floor someone may walk: their own areas, side by side.
    const bounds = who => {
      if (home) return [14, 466];
      const list = owners().map((o, i) => (o === who ? i : -1)).filter(i => i >= 0);
      if (!list.length) return [14, 466];
      return [Math.max(14, list[0] * 120 + 11), Math.min(466, (list[list.length - 1] + 1) * 120 - 11)];
    };
    const walk = (p, who, dx, dy, dt) => {
      const len = Math.hypot(dx, dy);
      if (!len) return false;
      const [x0, x1] = bounds(who), step = Math.min(len, WALK * dt);
      p.x = Math.max(x0, Math.min(x1, p.x + dx / len * step));
      p.y = Math.max(MIN_Y, Math.min(MAX_Y, p.y + dy / len * step));
      p.d = dirOf(dx, dy);
      return true;
    };

    // ---- using things ----
    const zonesOf = who => owners().map((o, i) => (o === who ? i : -1)).filter(i => i >= 0);
    // Everything `who` can reach: their stations and the counters at their edges.
    const reach = who => {
      const z = zonesOf(who), out = [];
      things.forEach(t => { if (z.includes(t.zone)) out.push({ t, at: spot(t) }); });
      if (!home) for (let k = 0; k < 3; k++) {
        const left = z.includes(k), right = z.includes(k + 1);
        if (left) out.push({ k, side: -1, at: counterSpot(k, -1) });
        if (right) out.push({ k, side: 1, at: counterSpot(k, 1) });
      }
      return out;
    };
    // What pressing SPACE here would do: [words, action] or null.
    const offer = (p, o) => {
      if (o.k != null) {
        const n = count(o.k);
        if (o.side < 0 && p.hold === PASSES[o.k]) return n < HOLDS ? ['pass ' + NAMES[p.hold] + ' across', () => { Z(o.k).put++; p.hold = ''; }] : null;
        if (!p.hold && n > 0 && zonesOf(owners()[o.k + 1]).includes(o.k + 1) && (o.side > 0 || zonesOf(owners()[o.k]).includes(o.k + 1))) return ['take ' + NAMES[PASSES[o.k]], () => { Z(o.k + 1).took++; p.hold = PASSES[o.k]; }];
        return null;
      }
      const t = o.t, s = st(t);
      if (t.kind === 'source') {
        if (!p.hold) return ['take ' + NAMES[t.out], () => { p.hold = t.out; }];
        return p.hold === t.out ? ['put it back', () => { p.hold = ''; }] : null;
      }
      if (t.kind === 'engine') return p.hold === 'coal' ? ['shovel the coal in', () => { Z(t.zone).fuel = Math.min(100, Z(t.zone).fuel + FUEL_LOAD); p.hold = ''; }] : null;
      if (t.kind === 'sink') {
        return p.hold === t.in ? ['load it', () => {
          p.hold = '';
          Z(t.zone).bolts += home ? 1 : BOLTS;
          floatText(S, t.x, t.y - 46, home ? '+1 bolt' : `+${BOLTS} bolts`, GOOD, { into: layer });
          sfx.play('ok');
        }] : null;
      }
      if (s[3]) return p.hold ? null : [t.id === 'mule' ? 'tie the thread' : 'clear the jam', () => { s[3] = 0; burst(S, t.x, t.y - 30, 0x8ade6a, 8, 18); }];
      if (p.hold === t.in && s[0] < 2) return ['put in ' + NAMES[t.in], () => { s[0]++; p.hold = ''; }];
      if (!p.hold && s[2] > 0) return ['take ' + NAMES[t.out], () => { s[2]--; p.hold = t.out; }];
      return null;
    };
    const near = (p, who) => {
      let best = null, far = 22;
      for (const o of reach(who)) {
        const d = Math.hypot(o.at.x - p.x, o.at.y - p.y);
        if (d < far) { far = d; best = o; }
      }
      return best;
    };
    const use = (p, o) => {
      const can = o && offer(p, o);
      if (!can) return false;
      can[1]();
      if (p === self) sfx.play('pickup');
      return true;
    };

    // The most useful place to go next: for the arrow, the helpers and the test robot.
    const want = (p, who) => {
      const list = reach(who), z = zonesOf(who);
      const at = f => list.find(o => o.t && f(o.t));
      const machines = things.filter(t => t.kind === 'machine' && z.includes(t.zone));
      const rightEdge = k => list.find(o => o.k === k && o.side < 0 && !z.includes(k + 1));
      const takeFrom = k => list.find(o => o.k === k && z.includes(k + 1) && (o.side > 0 || z.includes(k)) && count(k) > 0);
      const place = type => at(t => t.kind === 'machine' && t.in === type && st(t)[0] < 2 && !st(t)[3])
        || at(t => t.kind === 'sink' && t.in === type)
        || (PASSES.includes(type) && !home && count(PASSES.indexOf(type)) < HOLDS && rightEdge(PASSES.indexOf(type)));
      const engine = at(t => t.kind === 'engine');
      if (p.hold === 'coal') return engine;
      if (p.hold) return place(p.hold) || at(t => t.kind === 'source' && t.out === p.hold) || null;
      const turning = machines.find(t => t.hand && st(t)[0] > 0 && !st(t)[2]);
      if (turning) return list.find(o => o.t === turning);
      const broken = at(t => t.kind === 'machine' && st(t)[3]);
      if (broken) return broken;
      if (engine && Z(engine.t.zone).fuel < 45) return at(t => t.out === 'coal' && t.kind === 'source');
      // finished work first, furthest down the line first
      for (const t of machines.slice().reverse()) if (st(t)[2] > 0 && place(t.out)) return list.find(o => o.t === t);
      // then feed whatever is standing empty
      for (const t of machines.slice().reverse()) {
        if (st(t)[0] > 0) continue;
        const k = PASSES.indexOf(t.in);
        const got = at(x => x.kind === 'source' && x.out === t.in) || (!home && k >= 0 && takeFrom(k));
        if (got) return got;
      }
      // waiting on a machine: stand by it
      const busy = machines.find(t => st(t)[0] > 0);
      return busy ? list.find(o => o.t === busy) : null;
    };

    // ---- controls ----
    const act = () => use(self, near(self, me));
    const pad = add(S.add.rectangle(0, TOP, 480, ROOM_H, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true }));
    pad.on('pointerdown', ptr => {
      if (!live) return;
      const x = ptr.x, y = ptr.y;
      const o = reach(me).find(o => (o.t ? Math.abs(x - o.t.x) < 32 && y > o.t.y - 62 && y < o.t.y + 4 : Math.abs(x - 120 * (o.k + 1)) < 18 && Math.abs(y - 166) < 30));
      self.to = o ? { x: o.at.x, y: o.at.y, o } : { x, y };
    });

    // ---- the round ----
    let live = false, time = home ? HOME_S : MILL_S, endAt = 0, sent = 0, lastSent = '', trouble = 9, warned = 0;
    const score = label(474, 4, '', 12, GOLD, { ox: 1 });
    label(6, 4, home ? 'ROUND 1: at home, on your own' : 'ROUND 2: the mill', 12, DIM, { ox: 0 });
    const before = home ? null : label(240, 4, `At home you all made ${state.homeTotal}`, 12, DIM);
    const hint = label(240, 253, '', 12);
    const arrow = put(S.add.triangle(0, 0, 0, 0, 10, 0, 5, 7, 0xffd75e).setStrokeStyle(1, 0x120a18), 999);

    const myAreas = () => mineZones().map(i => ['coal and carding', 'spinning', 'weaving', 'folding and loading'][i]).join(', ');
    const intro = home
      ? 'Make cloth by yourself: wool, comb, spin, weave, chest.\nWork only moves while you stand there.'
      : `Your area: ${myAreas()}.\nSteam runs the machines. Keep them fed and pass work across.`;
    const back = add(S.add.rectangle(240, 170, 440, 58, 0x120e1c, 0.9).setStrokeStyle(1, 0xe8b84a));
    const banner = label(240, 146, '', 12, GOLD, { align: 'center' });
    const help = label(240, 182, 'Arrows or WASD to walk, SPACE to use. Or just click.', 11, INK);
    const startAt = Date.now() + 5000;

    const publish = now => {
      if (now - sent < 200) return;
      const own = {};
      zones.forEach((z, i) => { if (!home && owners()[i] === me) own[i] = z; });
      const data = { at: home ? 1 : 3, p: [Math.round(self.x), Math.round(self.y), self.d, self.walkT > 0 ? 1 : 0, self.hold].join(','), z: JSON.stringify(own, (k, v) => (k === 'done' ? undefined : v)) };
      const key = data.p + data.z;
      if (key === lastSent) return;
      lastSent = key; sent = now;
      post(data);
    };

    const simulate = dt => {
      // a friend left: carry on their areas from what they last said
      owners().forEach((o, i) => {
        if (runs(i) && !had[i]) zones[i] = known[i] || zones[i];
        had[i] = runs(i);
      });
      const engine = things.find(t => t.kind === 'engine');
      const power = !engine || Z(0).fuel > 0;
      if (engine && runs(0)) zones[0].fuel = Math.max(0, zones[0].fuel - FUEL_USE * dt);
      for (const t of things) {
        if (t.kind !== 'machine' || !runs(t.zone)) continue;
        const s = st(t);
        const by = !t.hand || [self, ...Object.values(others)].some((p, n) => (n === 0 || solo()) && Math.hypot(p.x - spot(t).x, p.y - spot(t).y) < 24);
        if (s[0] > 0 && s[2] < 2 && !s[3] && by && (t.hand || power)) {
          s[1] += dt;
          if (s[1] >= t.time) { s[1] = 0; s[0]--; s[2]++; burst(S, t.x, t.y - 26, 0xffe08a, 6, 14); }
        }
      }
      if (home) return;
      // now and then something breaks
      trouble -= dt;
      if (trouble <= 0) {
        trouble = 11 + Math.random() * 6;
        const list = things.filter(t => t.breaks && runs(t.zone) && !st(t)[3] && st(t)[0] > 0);
        if (list.length) { const t = list[Math.floor(Math.random() * list.length)]; st(t)[3] = 1; sfx.play('rumble'); }
      }
    };

    frame = (dt, now) => {
      if (!live) {
        const wait = (startAt - Date.now()) / 1000;
        banner.setText(intro);
        help.setText(`Arrows or WASD to walk, SPACE to use, or click.   ${Math.max(1, Math.ceil(wait))}`);
        if (wait <= 0) {
          live = true;
          endAt = Date.now() + time * 1000;
          [back, banner, help].forEach(o => o.destroy());
          sfx.play('select');
        }
      }
      // where the others are and what their areas hold
      if (!home && !solo()) for (const u of state.crew) {
        if (u === me) continue;
        const l = lineOf(u), p = others[u];
        const here = l && l.at === 3 && l.p;
        for (const o of [p.img, p.sh, p.tag]) o.setVisible(!!l);
        p.held.setVisible(!!l && !!p.hold);
        if (!here) continue;
        const [x, y, d, m, hold] = l.p.split(',');
        const dx = +x - p.x, dy = +y - p.y, k = Math.min(1, dt / 0.09);
        p.x += dx * k; p.y += dy * k; p.d = +d; p.hold = hold || '';
        dress(p, m === '1' || Math.hypot(dx, dy) > 1.5);
        let z = {};
        try { z = JSON.parse(l.z || '{}'); } catch (e) { /* half sent */ }
        for (const i in z) if (owners()[i] === u) known[i] = z[i];
      }

      // me
      let moved = false;
      if (live) {
        time = (endAt - Date.now()) / 1000;
        const k = S.keys;
        const dx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
        const dy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
        if (dx || dy) { self.to = null; moved = walk(self, me, dx * 10, dy * 10, dt); }
        else if (self.to) {
          const tx = self.to.x - self.x, ty = self.to.y - self.y;
          if (Math.hypot(tx, ty) < 3) { if (self.to.o) use(self, self.to.o); self.to = null; }
          else {
            const x = self.x, y = self.y;
            moved = walk(self, me, tx, ty, dt);
            if (self.x === x && self.y === y) self.to = null;     // a wall in the way
          }
        }
        // helpers
        if (!home && solo()) for (const who in others) {
          const p = others[who];
          p.busy -= dt;
          const o = p.busy > 0 ? null : want(p, who);
          let going = false;
          if (o) {
            const tx = o.at.x - p.x, ty = o.at.y - p.y;
            if (Math.hypot(tx, ty) > 3) going = walk(p, who, tx, ty, dt * 0.8);
            else if (use(p, o)) p.busy = 0.5;
          }
          dress(p, going);
        }
        simulate(dt);
        publish(now);
      }
      dress(self, moved);

      // the room
      const power = home || Z(0).fuel > 0;
      views.forEach(v => {
        const t = v.t, s = st(t);
        const working = t.kind === 'machine' && live && s[0] > 0 && s[2] < 2 && !s[3] && power;
        v.img.x = t.x + (working && !t.hand ? Math.round(Math.sin(now / 45)) : 0);
        if (t.kind === 'machine') {
          v.bar.scaleX = s[0] > 0 ? Math.min(1, s[1] / t.time) : 0;
          if (!runs(t.zone)) v.bar.scaleX = s[0] > 0 ? (now / 1000 % t.time) / t.time : 0;
          v.ins.forEach((o, k) => o.setVisible(k < s[0]));
          v.outs.forEach((o, k) => o.setVisible(k < s[2]));
          v.note.setText(s[3] ? t.breaks : s[2] >= 2 ? 'Take it away!' : !power && !t.hand ? 'No steam!' : '').setY(t.y - 72 - (s[3] ? Math.abs(Math.sin(now / 160)) * 4 : 0));
          v.img.setTint(s[3] ? 0xff9a8a : 0xffffff);
        }
        if (t.kind === 'engine') {
          const fuel = Z(0).fuel;
          v.fuel.scaleX = fuel / 100;
          v.fuel.setFillStyle(fuel < 30 ? 0xff5a4a : 0xffb454);
          v.note.setText(fuel <= 0 ? 'No coal!' : fuel < 30 ? 'Coal low!' : '');
          if (fuel < 30 && !warned) { warned = 1; sfx.play('bad'); }
          if (fuel > 50) warned = 0;
        }
      });
      counters.forEach((pile, k) => pile.forEach((o, n) => o.setVisible(n < count(k))));
      rails.forEach((r, k) => r.forEach(o => o.setVisible(owners()[k] !== owners()[k + 1])));
      smoke.forEach((p, k) => { const a = (now / 1100 + k / 3) % 1; p.setPosition(18 + Math.sin(a * 6) * 3, 84 - a * 40).setScale(0.6 + a * 1.6).setAlpha(power ? 0.5 * (1 - a) : 0); });
      world.sort('depthY');

      const o = near(self, me), can = o && offer(self, o);
      const next = want(self, me);
      arrow.setVisible(!!next).setPosition(next ? (next.t ? next.t.x : 120 * (next.k + 1)) : 0, (next ? (next.t ? next.t.y - 74 : 132) : 0) + Math.sin(now / 150) * 2);
      hint.setText(!live ? '' : can ? `SPACE: ${can[0]}` : self.hold ? `You are carrying ${NAMES[self.hold]}` : 'Follow the gold arrow');

      const made = home ? zones[0].bolts : Z(3).bolts;
      score.setText(`Bolts ${made}   ${Math.max(0, Math.ceil(time))}s`);
      if (before) before.setColor(made > state.homeTotal ? GOOD : DIM);
      if (home) state.home = made;
      if (live && time <= 0) {
        if (home) waitForCrew();
        else closing(owners()[3], Z(3).bolts, () => { const own = {}; zones.forEach((z, i) => { if (owners()[i] === me) own[i] = z; }); post({ at: 4, z: JSON.stringify(own) }); });
      }
    };

    onKey = code => { if (live && code === 'Space') act(); };
    window.__line.auto = () => {
      if (!live) return;
      const o = want(self, me);
      if (o && !self.to) self.to = { x: o.at.x, y: o.at.y, o };
    };
  };

  const waitForCrew = () => {
    state.phase = 'between';
    onKey = null;
    post({ at: 2 });
    const note = label(240, 130, '', 14, GOLD, { align: 'center' });
    let waited = 0;
    frame = dt => {
      waited += dt;
      const slow = present().filter(u => u !== me && (lineOf(u).at || 0) < 2);
      note.setText(slow.length ? `Time! Waiting for ${slow.map(nameOf).join(', ')}...` : 'Time!');
      if (waited > 1.5 && (!slow.length || waited > 10)) play('mill');
    };
  };

  // The one who loads the wagon has the true count, so wait to hear it.
  const closing = (loader, mine, sendFinal) => {
    state.phase = 'closing';
    onKey = null;
    sendFinal();
    add(S.add.rectangle(240, 130, 280, 40, 0x120a18, 0.92).setStrokeStyle(2, 0xffd75e));   // a banner so it reads on any backdrop
    label(240, 130, 'Shift over!', 22, '#fff4c0', { oy: 0.5 });
    let waited = 0, total = mine, heard = loader === me || solo();
    frame = dt => {
      waited += dt;
      const l = !heard && lineOf(loader);
      if (l && l.at === 4) {
        try { total = JSON.parse(l.z)[3].bolts; heard = true; } catch (e) { /* half sent */ }
      }
      if (waited > 1.5 && (heard || waited > 6 || !lineOf(loader))) { state.factory = total; results(); }
    };
  };

  // ---------- the two numbers side by side ----------

  const results = () => {
    clear();
    state.phase = 'results';
    const won = state.factory > state.homeTotal;
    sfx.play(won ? 'phase' : 'bad');
    add(S.add.image(0, TOP, millFloor(S)).setOrigin(0));
    add(S.add.rectangle(20, TOP + 10, 440, 206, 0x120e1c, 0.9).setOrigin(0).setStrokeStyle(2, 0xe8b84a));
    label(240, 42, won ? 'The mill made far more' : 'The line stalled. Try again', 14, won ? GOLD : BAD);
    const top = Math.max(1, state.factory, state.homeTotal);
    [['At home, apart', state.homeTotal, 0xc8a878], ['In the mill', state.factory, 0x8ade6a]].forEach(([name, n, col], k) => {
      const y = 78 + k * 24;
      label(40, y - 7, name, 12, INK, { ox: 0 });
      const bar = add(S.add.rectangle(146, y, 1, 14, col).setOrigin(0, 0.5).setStrokeStyle(1, 0x120a18));
      S.tweens.add({ targets: bar, width: Math.max(2, 255 * n / top), duration: 900, delay: k * 500 });
      label(440, y - 7, `${n}`, 13, GOLD, { ox: 1 });
    });
    label(240, 140, 'Splitting the work, with steam to drive the machines, made more cloth.\nBut you did the same small job over and over, the machines set the pace,\nand when one person fell behind, everyone after them had to wait.', 12, INK, { align: 'center' });
    const go = () => { if (!ended) { ended = true; onEnd(won); } };
    const again = () => (room && Object.keys(seatsOf(room)).length > 1 ? lobby() : (state.home = 0, play('home')));
    if (won) add(button(S, 200, 204, 80, 18, 'Continue', go));
    else { add(button(S, 150, 204, 84, 18, 'Try again', again)); add(button(S, 246, 204, 84, 18, 'Leave', go)); }
    let hold = 1;
    frame = dt => { hold -= dt; };
    onKey = code => { if (hold <= 0 && (code === 'Space' || code === 'Enter')) (won ? go : again)(); };
    window.__line.auto = () => {};
  };

  window.__line = { root, state, auto: () => {} };   // for the test robot
  quit = button(S, 436, 250, 40, 16, 'Quit', () => { if (!ended) { ended = true; onEnd(false); } }, { size: 10 });
  root.add(quit);
  if (room && Object.keys(seatsOf(room)).length > 1) lobby(); else play('home');
}
