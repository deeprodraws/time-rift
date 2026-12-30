// The rules of The Map Cutters, with no pictures, so a robot can play them fast (tools/shots/mapcutsim.mjs).
// A leader gives a clue. Walk to the right land, hold SPACE to run your blade around its border, and let go when you are back where you began.
import { MX, MY, MW, MH, IDS, at, loop } from './mapcut-land.js';
export const NEED = 24, THINK = 17, CUT = 1.5, OVER = 0.45, SHOW = 3, GAIN = 2, WRONG = 2, LATE = 2, SPEED = 118, END = 9;
export const NAMES = { rus: 'Russia', ger: 'Germany', fra: 'France', ita: 'Italy', rom: 'Romania', bul: 'Bulgaria', gre: 'Greece', per: 'Persia', ara: 'Arabia', lib: 'Libya', egy: 'Egypt', pol: 'Poland', cze: 'Czechoslovakia', aus: 'Austria', hun: 'Hungary', yug: 'Yugoslavia', tur: 'Turkey', syr: 'Syria', irq: 'Iraq', pal: 'Palestine' };
export const ACTS = ['The losers and the outsiders', 'New countries in Europe', 'The Middle East'];
// w: who asks (0 Wilson, 1 Clemenceau, 2 Lloyd George). Each land has one or two clues; a game uses one of them.
export const CLUES = [
  [['ger', 1, ['The treaty blames this country for the war and makes it pay', 'Its men must use the servants\' door, and can\'t change a word'], 'Germans called it a dictated peace, and many wanted to undo it'],
    ['rus', 2, ['A revolution changed this giant. Nobody invited it to Paris', 'The Bolsheviks rule here now. The other powers shut them out'], 'Russia\'s new leaders were treated as outcasts for years'],
    ['pol', 0, ['Bring this lost country back, between Germany and Russia', 'Its people lost their country long ago. It lies west of Russia'], 'Poland was reborn, and it got land that had been German']],
  [['aus', 1, ['Half of a fallen empire. Now it is small, weak and cut off', 'Its people are Germanic, and its old markets are gone'], 'Austria lost its empire and the lands it used to trade with'],
    ['hun', 2, ['The other half of Austria\'s old empire gets its own country'], 'Austria-Hungary was broken up, and Hungary stood alone'],
    ['cze', 0, ['A long, thin new country, north of Austria and Hungary', 'This new country gets some old German land, just like Poland'], 'Czechoslovakia was cut out of Austria-Hungary'],
    ['yug', 0, ['New country by the sea. The shots that began the war were here', 'This new country, across the sea from Italy, holds Sarajevo'], 'The war began after a prince was shot in Sarajevo in 1914']],
  [['tur', 2, ['Ataturk drives out the Greek army and starts a republic here', 'The heart of the old Ottoman Empire. By 1923 it is a republic'], 'Turkey fought for its own land and won'],
    ['syr', 1, ['France takes this Arab land, though Arabs were promised freedom', 'French troops move in here. The old city of Damascus is inside'], 'France ruled Syria as a mandate, a colony by another name'],
    ['irq', 2, ['Britain takes the Arab land around Baghdad', 'Prince Feisal spoke up in Paris. Later he is king of this land'], 'Britain ruled Iraq as a mandate, a colony by another name'],
    ['pal', 2, ['Britain takes it. Both Jews and Arabs were made promises here', 'The Balfour Declaration promises Jews a homeland in this land'], 'Britain made promises to both sides, and trouble followed'],
    ['egy', 1, ['In 1919 crowds rise up here against the British. Women march too', 'The Wafd party wants this land by the Nile to be free of Britain'], 'Egypt won only part of its freedom, starting in 1922']],
];
const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function newGame(rnd = Math.random) {
  const list = []; CLUES.forEach((L, act) => mix(rnd, L).slice(0, 4).forEach(([k, who, t, why]) => list.push({ k, who, why, act, t: t[Math.floor(rnd() * t.length)] })));
  return { rnd, list, n: -1, c: null, act: -1, st: 'gap', stT: 0, left: THINK, x: 240, y: 150, vx: 0, vy: 0, on: null, cut: null, held: false, done: {}, pick: null, ok: false, clean: false, load: 0, gain: 0, row: 0, right: 0, wrong: 0, late: 0, cleans: 0, t: 0, part: 'play', partT: 0, over: false, out: [] };
}
// the land under your feet, or the nearest one a step away, so small lands and coasts are easy to stand on
const OFF = [[0, 0], [0, -4], [0, 4], [-5, 0], [5, 0], [-4, -4], [4, -4], [-4, 4], [4, 4], [0, -8], [0, 8], [-9, 0], [9, 0]];
export const under = w => { for (const [a, b] of OFF) { const k = IDS[at(w.x + a, w.y + b)]; if (NAMES[k] && !w.done[k]) return k; } return null; };
const settle = (w, d) => { w.load = Math.max(0, w.load + d); }, show = w => { w.st = 'show'; w.stT = 0; w.cut = null; };
function next(w) { w.n++; w.pick = null; if (w.n >= w.list.length) { w.part = 'end'; w.partT = 0; w.on = null; w.out.push(['end']); return; } w.c = w.list[w.n]; if (w.c.act !== w.act) { w.act = w.c.act; w.out.push(['act', w.act]); } w.st = 'ask'; w.stT = 0; w.left = THINK; w.out.push(['ask', w.c]); }

export function step(w, dt, inp) {
  w.out = []; w.t += dt; w.stT += dt; if (w.over) return; const fresh = inp.hold && !w.held; w.held = !!inp.hold;
  if (w.part === 'end') { w.partT += dt; w.x += (232 - w.x) * dt * 1.6; w.y += (212 - w.y) * dt * 1.6; if (w.partT > END) w.over = true; return; }
  // the land you stood on when you pressed, before this moment's step, so nobody slides into a neighbor
  if (fresh && w.on && w.st === 'ask' && !w.cut && !w.done[w.on]) { const L = loop(w.on).pts; let b = 0, d = 1e9; L.forEach((q, i) => { const e = Math.hypot(q[0] - w.x, q[1] - w.y); if (e < d) { d = e; b = i; } }); w.cut = { k: w.on, pts: L, from: b, t: 0, x: w.x, y: w.y }; w.vx = w.vy = 0; w.out.push(['start', w.on]); return; }
  if (!w.cut) { const n = Math.hypot(inp.x || 0, inp.y || 0) || 1, e = Math.min(1, dt * 16); w.vx += ((inp.x || 0) / n * SPEED - w.vx) * e; w.vy += ((inp.y || 0) / n * SPEED * 0.85 - w.vy) * e; w.x = Math.max(MX + 3, Math.min(MX + MW - 4, w.x + w.vx * dt)); w.y = Math.max(MY + 4, Math.min(MY + MH - 3, w.y + w.vy * dt)); }
  if (w.st === 'gap') { if (w.stT > 0.5) next(w); return; } if (w.st === 'show') { if (w.stT > SHOW) { w.st = 'gap'; w.stT = 0; } return; }
  if (!w.cut) { const k = under(w); if (k !== w.on) { w.on = k; if (k) w.out.push(['on', k]); } }
  if (w.cut) {
    const c = w.cut, L = c.pts; c.t += dt; w.left -= dt; const i = Math.min(L.length - 1, Math.floor(Math.min(1, c.t / CUT) * L.length)), q = L[(c.from + i) % L.length]; w.x = q[0]; w.y = q[1];
    if (c.t >= CUT && !c.back) { c.back = true; w.out.push(['back']); }
    if (!inp.hold && c.t < CUT) { w.x = c.x; w.y = c.y; w.cut = null; w.out.push(['stop']); }
    else if (!inp.hold || c.t > CUT + OVER) {
      w.clean = !inp.hold; w.pick = c.k; w.ok = c.k === w.c.k; w.x = c.x; w.y = c.y; if (w.ok) { w.right++; w.row++; if (w.clean) w.cleans++; w.gain = GAIN + Math.min(3, w.row - 1) + (w.clean ? 1 : 0); settle(w, w.gain); } else { w.wrong++; w.row = 0; settle(w, -WRONG); } w.done[w.c.k] = true; show(w); w.out.push(['cut', c.k, w.ok]);
    } return;      // time runs on, but it can only run out once the cut is over
  }
  w.left -= dt; if (w.left <= 0) { w.late++; w.row = 0; w.ok = false; w.pick = null; settle(w, -LATE); w.done[w.c.k] = true; show(w); w.out.push(['late']); }
}

// plays like a person: reads, walks to the land it believes in, cuts. o: know, near (when wrong, picks a neighbor), guess, idle, mash, read (seconds), sloppy (chance to let go late)
export function robot(w, o = {}) {
  const r = w.rnd2 || w.rnd; if (o.idle || w.part !== 'play') return {}; if (o.mash) return { x: w.t % 4 < 2 ? 1 : -1, y: w.t % 3 < 1.5 ? 1 : -1, hold: w.t % 0.5 < 0.25 }; if (o.lean) return { hold: true }; if (w.st !== 'ask') { w.m = null; return {}; }
  if (!w.m || w.m.n !== w.n) { const free = Object.keys(NAMES).filter(k => !w.done[k] && k !== w.c.k), me = loop(w.c.k).mid, close = free.sort((a, b) => dist(a, me) - dist(b, me)).slice(0, 5); w.m = { n: w.n, want: !o.guess && r() < (o.know ?? 0) ? w.c.k : o.guess ? [w.c.k, ...free][Math.floor(r() * (free.length + 1))] : close[Math.floor(r() * 5)], wait: (o.read ?? 3) + r(), late: r() < (o.sloppy ?? 0.4) }; }
  const m = w.m; if (w.cut) return { hold: w.cut.t < CUT + (m.late ? 2 : 0.15) }; if (w.stT < m.wait) return {}; if (w.on === m.want) return { hold: true };
  const [x, y] = loop(m.want).mid, dx = x - w.x, dy = y - w.y; return { x: Math.abs(dx) > 3 ? Math.sign(dx) : 0, y: Math.abs(dy) > 3 ? Math.sign(dy) : 0 };
}
const dist = (k, q) => { const m = loop(k).mid; return Math.hypot(m[0] - q[0], m[1] - q[1]); };
