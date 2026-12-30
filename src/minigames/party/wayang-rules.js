// The rules of The Shadow Speaker, with no pictures in them, so a robot can play a show in a moment (tools/shots/wayangsim.mjs).
// Sukarno tells a line of the story. You bring out the shadow puppet it is really about: 0 the prince (Indonesia's people), 1 the old king
// (the Dutch), 2 the giant (the Japanese army). When the officer's light climbs to the screen, hit the gong and the show turns into a harmless dance.
export const PER = 5, NEED = 26, THINK = 8, SHOW = 2.4, DANCE = 2, CLIMB = 1.5, STAY = 1.1, GAIN = 2, WRONG = 2, LATE = 2, CAUGHT = 3;
export const ACTS = [
  { year: '1942', what: 'The war reaches the islands' },
  { year: '1943', what: 'A new ruler' },
  { year: '1945', what: 'The war turns' },
];
export const NAMES = ['The prince: Indonesia\'s people', 'The old king: the Dutch', 'The giant: the Japanese army'];
export const LINES = [
  { act: 0, who: 2, t: '"I am an Asian like you," he said. "I came to set you free."', why: 'Japan said it came to free Asia from the Europeans' },
  { act: 0, who: 2, t: 'He swept over the islands and beat every army in a few weeks.', why: 'Japan took the islands in early 1942, in a matter of weeks' },
  { act: 0, who: 1, t: 'He called himself better than us. Then he ran, or just stood by.', why: 'The Dutch fled or gave up when Japan attacked' },
  { act: 0, who: 1, t: 'He came from far away, and looked down on us for centuries.', why: 'The Dutch had ruled and shamed Indonesians for a very long time' },
  { act: 0, who: 0, t: 'He saw his old master beaten, and never feared him again.', why: 'Seeing Europeans beaten showed people they were not so strong' },
  { act: 0, who: 0, t: 'He had been ruled by strangers so long. Now came one more.', why: 'Indonesia went from Dutch rule straight to Japanese rule' },
  { act: 1, who: 2, t: 'He dragged farmers from their fields and made them work for his war.', why: 'Japan forced huge numbers of people to work. It was called romusha' },
  { act: 1, who: 2, t: 'He took the rice and the oil, and sent it all home by ship.', why: 'Japan needed food and oil from Southeast Asia for its war' },
  { act: 1, who: 2, t: 'He asked our own speakers to praise him to the crowds.', why: 'Japan used leaders like Sukarno to win people over' },
  { act: 1, who: 1, t: 'Now he sits in a prison camp, on land he used to rule.', why: 'Japan marched captured Europeans to prison camps' },
  { act: 1, who: 0, t: 'He hides his anger in old tales his guards cannot follow.', why: 'Sukarno mocked Japan in stories its officers could not understand' },
  { act: 1, who: 0, t: 'He bows by day. At night he dreams of a country of his own.', why: 'Many Indonesians wanted no foreign ruler at all' },
  { act: 2, who: 2, t: 'Submarines sink his ships. His food and oil never get home.', why: 'By late 1944, American submarines sank much of Japan\'s supplies' },
  { act: 2, who: 2, t: 'He is losing at sea, and his grip on the islands is slipping.', why: 'Japan\'s hold on the islands broke down in 1945' },
  { act: 2, who: 1, t: 'He is waiting for peace, so he can take his islands back.', why: 'The Dutch came back after the war and fought until 1949. They lost' },
  { act: 2, who: 1, t: 'His friends won the war in Europe. He still wants to rule us.', why: 'Britain began to give up colonies. The Dutch did not want to' },
  { act: 2, who: 0, t: 'Both his masters are weak now. This is the moment to stand up.', why: 'Sukarno used the moment when no big power was in control' },
  { act: 2, who: 0, t: 'He wants no master now, not the old one and not the new one.', why: 'Indonesia wanted freedom from both the Dutch and Japan' },
];

export function newShow(rnd) {
  const deck = []; for (let a = 0; a < 3; a++) { const q = LINES.map((l, i) => i).filter(i => LINES[i].act === a); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } deck.push(...q.slice(0, PER)); }
  return { rnd, t: 0, deck, n: -1, act: -1, st: 'title', stT: 0, pick: -1, left: THINK, load: 0, right: 0, wrong: 0, late: 0, caught: 0, bored: 0, row: 0, gain: 0, dance: 0, cool: 0, eye: { st: 'away', t: 0, next: 9 + rnd() * 3 }, eyes: 0, part: 'show', partT: 0, out: [], done: false };
}
export const lineOf = w => LINES[w.deck[w.n]];

// i: { pick: 0, 1, 2 or undefined, gong }
export function step(w, dt, i) {
  w.out.length = 0; if (w.done) return; const say = (...a) => w.out.push(a); w.t += dt; w.stT += dt; w.partT += dt; w.cool -= dt;
  if (w.part === 'end') { if (w.partT > 8) { w.done = true; say('done'); } return; }
  // the officer: his light comes on, climbs from the crowd to the screen, stays a moment, and goes out
  const e = w.eye; e.t += dt;
  if (e.st === 'away' && e.t > e.next && w.st !== 'title' && !(w.n >= w.deck.length - 1 && w.st === 'show')) { e.st = 'climb'; e.t = 0; w.eyes++; say('light'); }
  else if (e.st === 'climb' && e.t > CLIMB) { e.st = 'stay'; e.t = 0; if (w.dance <= 0) { e.st = 'angry'; w.caught++; w.row = 0; w.load = Math.max(0, w.load - CAUGHT); say('caught'); } else say('fooled'); }
  else if ((e.st === 'stay' || e.st === 'angry') && e.t > STAY) { e.st = 'away'; e.t = 0; e.next = 6 + w.rnd() * 6; say('dark'); }
  const lit = e.st === 'climb' || e.st === 'stay';
  if (w.dance > 0) { w.dance -= dt; if (w.dance <= 0) say('danceEnd'); }
  else if (i.gong && w.cool <= 0 && w.st !== 'title') { w.dance = DANCE; w.cool = DANCE + 0.3; say('gong', lit); if (!lit) { w.bored++; w.load = Math.max(0, w.load - 2); say('bored'); } }
  if (w.st === 'title') { if (w.stT > 2.2 || w.n < 0 && w.stT > 2.2) { w.n++; w.st = 'ask'; w.stT = 0; w.left = THINK; say('line', lineOf(w)); } return; }
  if (w.st === 'ask') {
    if (w.dance <= 0) w.left -= dt; const L = lineOf(w);
    if (i.pick != null && w.dance <= 0 && w.stT > 0.25) { w.pick = i.pick; const ok = i.pick === L.who; w.st = 'show'; w.stT = 0; if (ok) { w.right++; w.gain = GAIN + Math.min(3, w.row++); w.load += w.gain; } else { w.wrong++; w.row = 0; w.load = Math.max(0, w.load - WRONG); } w.ok = ok; say('pick', L, i.pick, ok); }
    else if (w.left <= 0) { w.late++; w.row = 0; w.load = Math.max(0, w.load - LATE); w.pick = -1; w.ok = false; w.st = 'show'; w.stT = 0; say('late', L); }
  } else if (w.st === 'show' && w.stT > SHOW + (w.ok ? 0 : 0.9)) {
    if (w.n >= w.deck.length - 1) { if (e.st !== 'away') return; w.part = 'end'; w.partT = 0; say('end'); return; }
    const next = LINES[w.deck[w.n + 1]].act; if (next !== w.act) { w.act = next; w.st = 'title'; w.stT = 0; say('act', next); } else { w.n++; w.st = 'ask'; w.stT = 0; w.left = THINK; say('line', lineOf(w)); }
  }
}
export function begin(w) { w.act = 0; }

// know: how often it picks right. read: seconds to read a line. react: seconds to notice the light. miss: how often it sleeps through it
export function robot(w, o = {}) {
  const i = {}, r = w.rnd2 || w.rnd, m = w.mind = w.mind || {}; if (o.idle || w.part === 'end') return i; const e = w.eye;
  if (e.st === 'climb') { if (m.eye !== w.eyes) { m.eye = w.eyes; m.sleep = o.nogong || r() < (o.miss ?? 0.08); m.at = (o.react ?? 0.55) + r() * 0.35; } if (!m.sleep && e.t > m.at) i.gong = true; } if (o.spam && w.dance <= 0) i.gong = true;
  if (w.st === 'ask') { if (m.n !== w.n) { m.n = w.n; const t = lineOf(w).who; m.pick = o.only != null ? o.only : r() < (o.know ?? 1) ? t : (t + 1 + Math.floor(r() * 2)) % 3; m.when = (o.read ?? 3.2) + r() * 1.6; } if (w.stT > m.when && e.st !== 'climb') i.pick = m.pick; } return i;
}
