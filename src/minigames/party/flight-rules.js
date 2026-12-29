// Voting Day Flight: the rules, with no pictures, so tools/shots/flightsim.mjs can fly it thousands of times.
// South Africa, 1994. A helicopter brings ballot boxes to far villages. The land slides by; boxes hang on parachutes and drift with the wind.
// People at each place call up. Some places still follow the old laws and would keep voters out: a box there costs one village (the first mistake is free). In the storm lightning strikes where the air glows. The last village sits on a tower of rock.
// History: Stearns, World Civilizations, chapter 28 (apartheid, passes, homelands, the ANC, Mandela). The flight is not in the book.
export const COUNT = 11, SX = i => 420 + 262 * i, SPEED = 42, STOP = 74, END = 90, TIME = 97, GY = 249, LX = 3424, LY = 179, HIT = 38, LHIT = 21, BOXES = 5, LOAD = 4, FALL = 48, SLOW = 1.2, OPEN = 60, STORM = 44, TOP = 72, LOW = 136;
// Five things to know. Each has the new truth, the old law, a line that explains it the first time it comes up, and the reason after a mistake.
export const TOPICS = [
  { yes: 'Every adult may vote!', no: 'Only whites may vote!', note: 'Before 1994 only white people could really vote', why: 'Now every adult may vote, Black and white' },
  { yes: 'Nobody needs a pass!', no: 'No pass, no vote!', note: 'Pass: a paper Black people had to carry', why: 'Passes were an old law. They are gone' },
  { yes: 'Mandela is free!', no: 'Mandela is in prison!', note: 'Mandela: a leader, freed from prison in 1990', why: 'Mandela was set free in 1990' },
  { yes: 'The ANC may run!', no: 'The ANC is banned!', note: 'ANC: Mandela\'s party. It was forbidden', why: 'The ANC is allowed again, and it won in 1994' },
  { yes: 'We all belong here!', no: 'Go to your homeland!', note: 'Homelands: poor areas for Black people only', why: 'Homelands were an old law, to keep people apart' },
];
export const NEWS = [[0, 'South Africa, 1994', 'Everyone may vote now. Bring them boxes!'], [12, 'Some places still use the old laws', 'Old law? Then no box!'], [STORM, 'The storm is back', 'Strong wind. Stay away from the glow!'], [STOP - 2, 'The last village, on the rock', 'They have waited all their lives'], [END, 'Nelson Mandela is elected president', 'The first Black president of South Africa']];
export const newsAt = t => { let k = 0; NEWS.forEach((n, i) => { if (t >= n[0]) k = i; }); return k; };
export const cam = t => SPEED * Math.max(0, Math.min(STOP, t));

export function newRun(rnd) {
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // the first four are fixed: two real ones, then the first old law, so that you hear the difference before it counts
  let kind; do kind = [false, false, true, false, ...mix([true, true, true, false, false, false, false])]; while (kind.some((v, i) => i > 3 && v === kind[i - 1] && v === kind[i - 2]));
  const order = [0, 1, 0, 2, ...mix([3, 4, 1]), ...mix([2, 3, 4, 0])], st = kind.map((fake, i) => { const k = TOPICS[order[i]]; return { i, x: SX(i), fake, topic: order[i], say: fake ? k.no : k.yes, why: fake ? k.why : '', got: false }; }); st.push({ i: COUNT, x: LX, last: true, fake: false, topic: -1, say: 'Let us vote too!', got: false });
  const winds = Array.from({ length: 16 }, (_, i) => (rnd() < 0.5 ? -1 : 1) * (i < 3 ? 9 : i < 6 ? 15 : 21) * (0.75 + rnd() * 0.5));
  return { rnd, t: 0, x: 200, y: 110, vx: 0, vy: 0, st, winds, wind: winds[0], boxes: BOXES, air: [], cool: 0, saved: 0, wasted: 0, missed: 0, stun: 0, zapped: 0, truck: null, free: true, loads: 0, bolt: null, nextBolt: STORM + 3, out: [], last: false };
}
export const windAt = (R, t) => { const u = t / 6.5, i = Math.floor(u), f = Math.max(0, Math.min(1, (u - i - 0.75) / 0.25)), a = R.winds[i % 16], b = R.winds[(i + 1) % 16], k = f * f * (3 - 2 * f); return (a + (b - a) * k) * (t > STORM ? 1 + Math.sin(t * 2.1) * 0.12 : 1); };
export const groundAt = x => Math.abs(x - LX) < 96 ? LY : GY;
// where a box let go now would come down: a drifting parachute takes the speed of the wind little by little
export const lands = (R, x = R.x, y = R.y, vx = R.vx, g = GY) => { const T = (g - y - 14) / FALL, w = R.wind; return x + w * T + (vx * 0.6 - w) * (1 - Math.exp(-SLOW * T)) / SLOW; };

export function step(R, dt, ix, iy, press) {
  R.out = []; if (R.t >= TIME) return; R.t += dt; const t = R.t, C = cam(t); R.wind = windAt(R, t); R.cool = Math.max(0, R.cool - dt); R.stun = Math.max(0, R.stun - dt); const go = R.stun ? 0.15 : 1, storm = t > STORM && t < END;
  R.vx += (ix * 330 * go - R.vx * 2.1 + (storm ? R.wind * 1.1 : 0)) * dt; R.vy += (iy * 230 * go - R.vy * 2.6 + (R.stun ? 60 : 0)) * dt; R.x += R.vx * dt; R.y += R.vy * dt;
  if (R.x < C + 62) { R.x = C + 62; R.vx = Math.max(R.vx, t < STOP ? SPEED : 0); } if (R.x > C + 418) { R.x = C + 418; R.vx = Math.min(R.vx, 0); } if (R.y < TOP) { R.y = TOP; R.vy = Math.max(0, R.vy); } if (R.y > LOW) { R.y = LOW; R.vy = Math.min(0, R.vy); }
  if (!R.last && t >= STOP - 2) { R.last = true; R.boxes = Math.max(2, R.boxes); R.out.push(['last']); }
  if (press && !R.cool && t < END - 2) { if (R.boxes > 0) { R.boxes--; R.cool = 0.9; const b = { x: R.x, y: R.y + 14, vx: R.vx * 0.6, t: 0 }; R.air.push(b); R.out.push(['drop', b]); } else { R.cool = 0.9; R.out.push(['empty']); } }
  for (const b of [...R.air]) {
    b.t += dt; b.vx += (R.wind - b.vx) * SLOW * dt; b.x += b.vx * dt; const slow = Math.min(1, b.t * 2); b.y += FALL * (0.4 + 0.6 * slow) * dt * (b.t < 0.5 ? 1.25 : 1); const g = groundAt(b.x); if (b.y < g) continue;
    R.air.splice(R.air.indexOf(b), 1); b.y = g; const s = R.st.find(s => Math.abs(s.x - b.x) < (s.last ? LHIT : HIT) && (s.last ? g === LY : true));
    if (s && s.fake) { const free = R.free; R.free = false; R.wasted++; if (!free) R.saved = Math.max(0, R.saved - 1); else R.boxes++; s.free = free; R.out.push(['wasted', s, b]); } else if (s && !s.got) { s.got = true; R.saved++; R.out.push(['got', s, b, Math.abs(s.x - b.x) < 9]); } else { R.missed++; R.out.push(['missed', b]); }
  }
  // out of boxes, or nearly: a supply truck drives along below. Stay low over it for a moment and pull up a load
  if (!R.truck && R.boxes <= 1 && t < STOP - 7) { R.truck = { x: C + 500, hold: 0, on: true }; R.out.push(['truck']); }
  if (R.truck) { const q = R.truck; if (q.on) { q.x += (C + 270 - q.x) * Math.min(1, dt * 1.6) + (t < STOP ? SPEED * dt * 0.9 : 0); const near = Math.abs(R.x - q.x) < 34 && R.y > LOW - 16; q.hold = near ? q.hold + dt : Math.max(0, q.hold - dt); if (q.hold > 0.7) { q.on = false; R.boxes += LOAD; R.loads++; R.out.push(['load']); } else if (t > STOP - 3) q.on = false; } else { q.x -= 70 * dt; if (q.x < C - 80) R.truck = null; } }
  // lightning: the air glows where it will strike, most often near the helicopter
  if (t > STORM && t < END - 3) { if (!R.bolt && t >= R.nextBolt) { R.bolt = { x: R.x + (R.rnd() - 0.5) * 120, t: 0 }; R.out.push(['glow']); } if (R.bolt && (R.bolt.t += dt) >= 1) { const b = R.bolt; R.bolt = null; R.nextBolt = t + 2.2 + R.rnd() * 1.6; const hit = Math.abs(b.x - R.x) < 24; if (hit) { R.stun = 1.3; R.zapped++; } R.out.push(['bolt', b, hit]); } } else R.bolt = null;
}
export const over = R => R.t >= TIME;
