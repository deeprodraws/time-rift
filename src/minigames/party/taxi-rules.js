// The rules of Taxis of Paris, with no pictures in them, so a robot can play a round in a moment (tools/shots/taxisim.mjs).
// Meters: x across the road (0 is the middle), y along it. The taxi rolls by itself. At every corner two people shout; one of them has it wrong.
export const FORKS = 10, NEED = 34, SPEED = 13, CYCLE = 108, HEAR = 68, ROADX = 4.4, FAR = 95, EAR = 1.1, RIGHT = 3, LOST = 4, FIELD = 150;
export const NEWS = [
  { yes: 'Russia is fighting on our side!', no: 'Russia is fighting for Germany!', why: 'France, Britain and Russia stood together: the Triple Entente' },
  { yes: 'Britain came in to defend Belgium!', no: 'Britain came in to help Austria-Hungary!', why: 'Germany marched into Belgium, so Britain joined the war' },
  { yes: 'The Germans came through Belgium!', no: 'The Germans came through Italy!', why: 'Germany went through Belgium, which had taken no side' },
  { yes: 'The archduke was shot in Sarajevo!', no: 'The archduke was shot here in Paris!', why: 'Franz Ferdinand of Austria-Hungary was killed in Sarajevo' },
  { yes: 'The man who shot him was a Serb!', no: 'The man who shot him was a German!', why: 'Gavrilo Princip was a Serb who wanted Austria-Hungary out' },
  { yes: 'Germany wants to beat France first!', no: 'Germany wants to beat Russia first!', why: 'Germany thought Russia was slow, so it rushed at France' },
  { yes: 'Germany stands behind Austria-Hungary!', no: 'Germany stands behind Serbia!', why: 'Germany promised Austria-Hungary its full help' },
  { yes: 'Italy is staying out for now!', no: 'Italy is marching beside Germany!', why: 'Italy was Germany\'s partner on paper, but it stayed out' },
  { yes: 'Japan has joined Britain\'s side!', no: 'Japan has joined Germany\'s side!', why: 'Japan and Britain were already partners' },
  { yes: 'The Germans are tired and hungry!', no: 'The Germans are rested and well fed!', why: 'They had walked far from their trains and ran short of food' },
  { yes: 'Germany must send men to face Russia!', no: 'Germany must send men to face Japan!', why: 'Russia attacked sooner than Germany had planned for' },
  { yes: 'The Belgians fought and slowed them!', no: 'The Belgians let them walk right in!', why: 'Belgium fought back, and that cost Germany time' },
  { yes: 'Russia stood up for Serbia!', no: 'Russia stood up for Austria-Hungary!', why: 'Russia was Serbia\'s friend, so it got ready for war' },
];
export const HALF = { taxi: 1, cart: 1.05, hole: 0.85 };

export function newDrive(rnd) {
  const deck = NEWS.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const w = { rnd, t: 0, dist: 0, x: 0, vx: 0, v: SPEED, stun: 0, load: 0, best: 0, n: 0, id: 1, cars: [], men: [], fork: null, right: 0, wrong: 0, row: 0, gain: 0, bumps: 0, honks: 0, cool: 0, turn: 0, deck, out: [], part: 'city', partT: 0, done: false };
  plan(w); return w;
}
// one stretch of street: a little traffic, two or three soldiers waiting twice, then a corner with two shouting people
function plan(w) {
  const r = w.rnd, y0 = w.dist, a = w.deck[w.n], side = r() < 0.5 ? -1 : 1; let b = a; if (w.n % 2) do b = Math.floor(r() * NEWS.length); while (b === a || w.deck.slice(w.n + 1, FORKS).includes(b) && r() < 0.5);
  w.fork = { id: w.id++, y: y0 + CYCLE, side, good: a, bad: b, st: 'far' };        // side: where the true news is. good and bad: which facts
  let s = r() < 0.5 ? -1 : 1; for (const at of [36, 64]) { w.men.push({ id: w.id++, side: s, y: y0 + at + r() * 6, n: at === 36 ? 2 : 1, st: 'wait' }); s = -s; }
  const lane = [-3.1, 0, 3.1], l0 = Math.floor(r() * 3), kinds = r() < 0.5 ? ['taxi', 'cart'] : ['cart', 'taxi']; kinds.forEach((kind, i) => w.cars.push({ id: w.id++, kind, x: lane[(l0 + i * (1 + Math.floor(r() * 2))) % 3], y: y0 + 22 + i * 12 + r() * 4, v: kind === 'cart' ? 2.6 : 5, st: 'go' }));
}
export const shoutOf = (f, s) => (s === f.side ? NEWS[f.good].yes : NEWS[f.bad].no);

// i: { left, right, honk }
export function step(w, dt, i) {
  w.out.length = 0; if (w.done) return; const say = (...a) => w.out.push(a); w.t += dt; w.partT += dt; w.cool -= dt; w.stun = Math.max(0, w.stun - dt); w.turn = Math.max(0, w.turn - dt);
  // a full taxi steers a little heavier, never so much that it feels stuck
  const heavy = 1 - Math.min(0.25, w.load * 0.005), want = ((i.right ? 1 : 0) - (i.left ? 1 : 0)) * 6.4 * heavy; w.vx += (want - w.vx) * Math.min(1, dt * 9 * heavy); w.x += w.vx * dt; if (Math.abs(w.x) > ROADX) { w.x = Math.sign(w.x) * ROADX; w.vx = 0; }
  const top = (w.stun > 0 ? 0.35 : 1) * (w.part === 'field' ? 15 : SPEED); w.v += (top - w.v) * Math.min(1, dt * 4); w.dist += w.v * dt;
  if (i.honk && w.cool <= 0) { w.cool = 0.9; w.honks++; say('honk'); for (const c of w.cars) if (c.kind === 'taxi' && c.st === 'go' && c.y > w.dist && c.y - w.dist < 34 && Math.abs(c.x - w.x) < 2.6) { c.st = 'aside'; c.to = (c.x >= w.x && c.x < 3) || c.x < -3 ? c.x + 3.3 : c.x - 3.3; c.to = Math.max(-4.9, Math.min(4.9, c.to)); say('aside', c); } }
  for (const c of w.cars) {
    c.y += c.v * dt; if (c.st === 'aside') c.x += Math.sign(c.to - c.x) * Math.min(Math.abs(c.to - c.x), dt * 4.6);
    const d = c.y - w.dist; if (!c.hit && d < 2.2 && d > -1.5 && Math.abs(c.x - w.x) < 1 + HALF[c.kind]) { c.hit = true; w.bumps++; w.stun = 0.7; const lose = Math.min(1, w.load); w.load -= lose; say('bump', c, lose); w.vx = (w.x >= c.x ? 1 : -1) * 5; c.v = Math.max(c.v, 0); }
  }
  w.cars = w.cars.filter(c => c.y > w.dist - 8);
  for (const m of w.men) if (m.st === 'wait' && m.y - w.dist < 8) { if (w.x * m.side > 2.1) { m.st = 'in'; w.load += m.n; say('in', m); } else { m.st = 'left'; say('left', m); } }
  w.men = w.men.filter(m => m.y > w.dist - 8 && m.st !== 'in');
  if (w.part === 'city') {
    const f = w.fork; if (f.st === 'far' && f.y - w.dist < HEAR) { f.st = 'shout'; say('shout', f); }
    if (f.y <= w.dist) { const s = w.x === 0 ? (w.vx < 0 ? -1 : 1) : Math.sign(w.x), ok = s === f.side; w.n++; w.turn = 0.7; w.cars = []; w.men = []; if (ok) { w.right++; w.gain = RIGHT + Math.min(5, w.row++); w.load += w.gain; } else { w.wrong++; w.row = 0; w.load = Math.max(0, w.load - LOST); w.stun = 1; } say('turn', f, s, ok);
      if (w.n < FORKS) plan(w); else { w.fork = null; w.part = 'field'; w.partT = 0; w.end = w.dist + FIELD; say('field'); for (let k = 0; k < 6; k++) w.cars.push({ id: w.id++, kind: 'hole', x: [-3, 0, 3][Math.floor(w.rnd() * 3)] + w.rnd() - 0.5, y: w.dist + 48 + k * 16, v: 0, st: 'go' }); } }
  } else if (w.part === 'field') { if (w.dist >= w.end) { w.part = 'marne'; w.partT = 0; say('marne'); } }
  else if (w.partT > 6.5) { w.done = true; say('done'); }
}

// a robot driver. know: how often it follows the true news. slow: seconds to read. sloppy: how often it forgets to dodge or stop for soldiers
export function robot(w, o = {}) {
  const i = {}, r = w.rnd2 || w.rnd; if (o.idle || w.part === 'marne') return i; w.mind = w.mind || {}; const m = w.mind, f = w.fork, lazy = q => (m[q.id] ??= r() < (o.sloppy ?? 0.12) ? 1 : 0); let to = m.to ?? 0;
  if (f && f.st === 'shout') { m.heard = m.fid === f.id ? m.heard : w.t; m.fid = f.id; if (m['f' + f.id] == null) m['f' + f.id] = o.side ? o.side : r() < (o.know ?? 1) ? f.side : -f.side; }
  const ready = f && f.st === 'shout' && w.t - m.heard > (o.slow ?? 3), men = w.men.filter(q => q.st === 'wait' && q.y - w.dist < 34 && !lazy(q))[0]; if (men) to = men.side * 3.4; if (ready && !(men && men.y - w.dist < 14)) to = m['f' + f.id] * 2.6; if (o.side) to = o.side * 3;
  const c = w.cars.filter(q => q.y > w.dist && q.y - w.dist < 26 && Math.abs(q.x - w.x) < 2.4).sort((a, b) => a.y - b.y)[0];
  if (c && !lazy(c)) { if (c.kind === 'taxi' && c.st === 'go' && w.cool <= 0) i.honk = true; if (c.kind !== 'taxi' || c.y - w.dist < 12) to = c.x > 0.5 ? c.x - 2.7 : c.x < -0.5 ? c.x + 2.7 : w.x >= c.x ? c.x + 2.7 : c.x - 2.7; } else m.to = 0;
  if (to < w.x - 0.25) i.left = true; else if (to > w.x + 0.25) i.right = true; return i;
}
