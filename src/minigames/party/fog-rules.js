// The rules of Lights in the Fog, with no pictures, so a robot can play them fast (tools/shots/fogsim.mjs).
// The admiral asks a question. Four dark ships pass, and each one's board can only be read in your light. Sound the alarm on the ship with the answer.
// Keep the light on one ship too long and it sees you and fires.
export const NEED = 22, THINK = 15, SHOW = 2.8, GAIN = 2, WRONG = 2, LATE = 2, HIT = 1, STARE = 2.3, WARN = 1.2, RX = 62, RY = 36, SPEED = 215, ROUNDS = 12, END = 7.5;
export const ACTS = ['1894 to 1902. The road to war', '1904. The war begins', '1905. The fleet from Europe', 'What the war changed'];
export const ASKS = [
  [{ q: 'Which country did Japan beat in 1895?', a: 'China', no: ['Britain', 'France', 'Turkey'], why: 'That quick win showed Japan was now the strongest land in Asia' },
    { q: 'In 1894, China and Japan fought for power over which land?', a: 'Korea', no: ['India', 'Alaska', 'Persia'], why: 'Korea lies between China and Japan' },
    { q: 'Which land did Japan win from China, then have to give up?', a: 'Liaodong', no: ['Siberia', 'Alaska', 'Serbia'], why: 'Russia and other powers forced Japan out, and Japan did not forget it' },
    { q: 'Which country became Japan\'s ally in 1902?', a: 'Britain', no: ['China', 'Turkey', 'Serbia'], why: 'It was a sign that Japan now counted as a great power' },
    { q: 'What joined European Russia to the Pacific Ocean?', a: 'A railway', no: ['A canal', 'A river', 'A tunnel'], why: 'The trans-Siberian railway pulled Russia into Asia' },
    { q: 'Which part of China was Russia moving into?', a: 'Manchuria', no: ['Hong Kong', 'Shanghai', 'Canton'], why: 'Manchuria is in the north, near Russia\'s new railway' }],
  [{ q: 'In what year did Russia and Japan go to war?', a: '1904', no: ['1861', '1877', '1914'], why: 'The war lasted from 1904 to 1905' },
    { q: 'Where did Japan attack the Russian ships first?', a: 'Port Arthur', no: ['Edo Bay', 'Hong Kong', 'Shanghai'], why: 'Japan felt sure that talks would fail, so it struck the harbor' },
    { q: 'Who did most of the world expect to win?', a: 'Russia', no: ['Japan', 'China', 'Korea'], why: 'Only Japan expected Japan to win' },
    { q: 'What gave Japan the edge in this war?', a: 'Its navy', no: ['Its gold', 'Its walls', 'Its size'], why: 'Japan had a modern navy, and Russia was slow and clumsy' },
    { q: 'Who helped Japan set up its modern navy?', a: 'The West', no: ['China', 'Russia', 'Korea'], why: 'Western advisors helped after 1868, when Japan began to change' }],
  [{ q: 'Which sea did this Russian fleet set out from?', a: 'Baltic Sea', no: ['Red Sea', 'Black Sea', 'Yellow Sea'], why: 'The Baltic is in Europe, so the ships had to cross half the world' },
    { q: 'What is the name of this strait?', a: 'Tsushima', no: ['Gibraltar', 'Hormuz', 'Bering'], why: 'The Russian fleet was crushed here, and that ended the war' },
    { q: 'Which tsar sent these ships?', a: 'Nicholas II', no: ['Alexander II', 'Peter I', 'Ivan III'], why: 'Nicholas II was the last tsar of Russia' },
    { q: 'Why did Russia need so long to send help?', a: 'Too far', no: ['Too cold', 'No ships', 'No sailors'], why: 'Russia could not move its fleet to the Pacific quickly' }],
  [{ q: 'What broke out in Russia after it lost?', a: 'Revolution', no: ['Gold rush', 'Plague', 'Elections'], why: 'Workers went on strike and farmers rose up, all in 1905' },
    { q: 'What was Russia\'s new parliament called?', a: 'The Duma', no: ['The Diet', 'The Senate', 'Congress'], why: 'The tsar had to allow it, then took its power away bit by bit' },
    { q: 'Which land did Japan take over in 1910?', a: 'Korea', no: ['India', 'Siberia', 'Canton'], why: 'After beating Russia, nobody nearby could stop Japan' },
    { q: 'What did the battle here do to the war?', a: 'Ended it', no: ['Began it', 'Spread it', 'Paused it'], why: 'Without its fleet, Russia had to stop fighting' }],
];
// where ships pass: middle of the ship and its waterline. Only low ships use the near lane.
export const LANES = [[92, 134], [246, 136], [408, 138], [336, 206]];
const WIDE = { battle: 84, cruiser: 62, steamer: 47, boat: 38 };
const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newGame(rnd = Math.random) {
  const list = []; ASKS.forEach((L, i) => mix(rnd, L).slice(0, 3).forEach(c => list.push({ ...c, act: i })));
  return { rnd, list, n: -1, c: null, st: 'gap', stT: 0, left: THINK, ships: [], sel: -1, pick: -1, ok: false, x: 246, y: 112, vx: 0, vy: 0, act: -1, load: 0, gain: 0, row: 0, right: 0, wrong: 0, late: 0, hit: 0, t: 0, part: 'play', partT: 0, done: false, out: [] };
}
const under = w => { let b = -1, m = 0.8; w.ships.forEach((s, i) => { const d = Math.hypot((w.x - s.x) / RX, (w.y - s.y + 16) / RY); if (d < m) { m = d; b = i; } }); return b; };
function next(w) {
  w.n++; if (w.n >= w.list.length) { w.part = 'end'; w.partT = 0; w.ships = []; w.sel = -1; w.out.push(['end']); return; }
  const c = w.c = w.list[w.n]; if (c.act !== w.act) { w.act = c.act; w.out.push(['act', c.act]); }
  const names = mix(w.rnd, [c.a, ...c.no]), far = mix(w.rnd, ['battle', 'cruiser', w.rnd() < 0.5 ? 'steamer' : 'cruiser']), kinds = [...far, w.rnd() < 0.5 ? 'steamer' : 'boat'];
  w.ships = LANES.map(([x, y], i) => { const v = (w.rnd() < 0.5 ? -1 : 1) * (1.4 + w.rnd() * 1.4 + w.act * 0.3); return { x: x - v * 5, y, kind: kinds[i], half: WIDE[kinds[i]], v, name: names[i], good: names[i] === c.a, stare: 0, read: false }; });
  w.st = 'ask'; w.stT = 0; w.moved = false; w.left = THINK; w.pick = -1; w.out.push(['ask', c]);
}
const settle = (w, d) => { w.load = Math.max(0, w.load + d); };

export function step(w, dt, inp) {
  w.out = []; w.t += dt; w.stT += dt; if (w.done) return;
  if (w.part === 'end') { w.partT += dt; if (w.partT > END) w.done = true; return; }
  const n = Math.hypot(inp.x || 0, inp.y || 0) || 1, e = Math.min(1, dt * 14); w.vx += ((inp.x || 0) / n * SPEED - w.vx) * e; w.vy += ((inp.y || 0) / n * SPEED * 0.8 - w.vy) * e;
  w.x = Math.max(40, Math.min(446, w.x + w.vx * dt)); w.y = Math.max(92, Math.min(196, w.y + w.vy * dt));
  if (inp.x || inp.y) w.moved = true;      // ships only notice a light that has moved, so nobody is shot while still reading the question
  for (const s of w.ships) s.x += s.v * dt;
  if (w.st === 'gap') { if (w.stT > 0.7) next(w); return; }
  if (w.st === 'show') { if (w.stT > SHOW) { w.st = 'gap'; w.stT = 0; w.ships = []; w.sel = -1; } return; }
  w.left -= dt; const b = under(w); if (b !== w.sel) { w.sel = b; if (b >= 0) w.out.push(['spot', b]); }
  w.ships.forEach((s, i) => {
    if (i !== b) { s.stare = Math.max(0, s.stare - dt * 1.6); s.warned = s.stare > 0.4 && s.warned; return; }
    if (!w.moved && w.stT < 6) return; s.stare += dt; if (s.stare > WARN && !s.warned) { s.warned = true; w.out.push(['warn', i]); } if (s.stare > STARE) { s.stare = 0; s.warned = false; w.hit++; settle(w, -HIT); w.out.push(['shot', i]); }
  });
  if (inp.send && b >= 0) {
    w.pick = b; w.ok = w.ships[b].good; w.st = 'show'; w.stT = 0;
    if (w.ok) { w.right++; w.row++; w.gain = GAIN + Math.min(3, w.row - 1); settle(w, w.gain); } else { w.wrong++; w.row = 0; settle(w, -WRONG); } w.out.push(['alarm', b, w.ok]);
  } else if (w.left <= 0) { w.pick = -1; w.ok = false; w.late++; w.row = 0; settle(w, -LATE); w.st = 'show'; w.stT = 0; w.out.push(['late']); }
}

// plays like a person: reads the question, swings to the ships one by one, reads a board, moves on. o: know, guess, idle, read (seconds for the question), slow (seconds per board), glue (never swings away)
export function robot(w, o = {}) {
  const r = w.rnd2 || w.rnd; if (o.idle || w.part !== 'play') return {}; if (w.st !== 'ask') { w.m = null; return {}; }
  if (!w.m || w.m.n !== w.n) { const i = r() < (o.know ?? 0) ? w.ships.findIndex(s => s.good) : -1; w.m = { n: w.n, want: i >= 0 ? i : [0, 1, 2, 3].filter(k => !w.ships[k].good)[Math.floor(r() * 3)], seen: {}, wait: (o.read ?? 2.4) + r() }; if (o.guess) w.m.want = Math.floor(r() * 4); }
  const m = w.m; if (w.stT < (o.mash ? 0 : m.wait)) return {}; if (o.mash) return { x: 1, send: w.sel >= 0 };
  if (o.glue) { if (w.sel === m.want) m.look = (m.look || 0) + 0.05; return m.look > 7 ? { send: true } : go(w, m.want); }
  if (m.go == null) { const left = [0, 1, 2, 3].filter(k => !m.seen[k]).sort((a, b) => far(w, a) - far(w, b)); m.go = left[0]; m.look = 0; }
  if (w.sel === m.go) { m.look += 0.05; if (m.look > (o.slow ?? 0.8)) { m.seen[m.go] = true; if (m.go === m.want) return { send: true }; m.go = null; } return {}; } return go(w, m.go);
}
const far = (w, k) => Math.hypot(w.ships[k].x - w.x, (w.ships[k].y - 16 - w.y) * 1.4);
const go = (w, k) => { const s = w.ships[k], dx = s.x - w.x, dy = s.y - 16 - w.y; return { x: Math.abs(dx) > 9 ? Math.sign(dx) : 0, y: Math.abs(dy) > 7 ? Math.sign(dy) : 0 }; };
