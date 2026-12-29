// Road to Havana: the rules, with no pictures, so tools/shots/havanasim.mjs can play it thousands of times.
// The night moves on by itself (the view scrolls). You lead a line of rebels that follows your very path. Strangers say one thing each:
// real rebels get the story right, spies do not. A spy in the line calls the army after a while and the back of the line runs away.
// History: Stearns, World Civilizations, chapter 27 (The Cuban Revolution). The spies, the jeeps and the exact words are ours.
export const PACE = 41, TIME = 84, DAWN = 73, TOP = 150, LOW = 254, GAP = 19, WALK = 128, START = 4, WORLD = 480 + PACE * TIME, TOWN = 480 + PACE * 66;
export const cam = t => Math.max(0, Math.min(TIME, t)) * PACE;
export const YES = [
  ['We hid in the mountains', 'The rebels gathered strength in the mountains'], ['We lost the fight in 1953', 'The first attack, on an army barracks in 1953, failed'],
  ['Castro went to prison', 'Castro was caught after the failed attack of 1953 and went to prison'], ['I was with Castro in Mexico', 'After prison Castro went to Mexico and gathered a small force'],
  ['We landed in Cuba in 1956', 'Castro and his small force landed in Cuba in 1956'], ['Che came from Argentina', 'Che Guevara, who helped Castro, came from Argentina'],
  ['We want real votes again', 'Castro promised a return to democracy'], ['Batista broke his promises', 'Batista promised reforms, but came back in 1952 as a dictator'],
  ['Students are on our side', 'By 1958 students, some workers and farm workers backed the rebels'], ['Farm workers are with us', 'By 1958 students, some workers and farm workers backed the rebels'],
  ['Cuba leans too much on sugar', 'Sugar was the main product, so Cuba was in trouble when its price changed'], ['Life should be more fair', 'Castro promised social justice, a fairer life for all'],
];
export const NO = [
  ['We gathered in Havana first', 'The rebels gathered strength in the mountains, not in Havana'], ['We won the fight in 1953', 'The first attack, on an army barracks in 1953, failed'],
  ['Castro never saw a prison', 'Castro was caught after the failed attack of 1953 and went to prison'], ['I was with Castro in Spain', 'Castro gathered his force in Mexico, not in Spain'],
  ['We landed in Cuba in 1940', 'Castro and his small force landed in Cuba in 1956'], ['Che came from Mexico', 'Che Guevara came from Argentina. He joined Castro in Mexico'],
  ['We need one strong ruler', 'Castro promised a return to democracy, not another dictator'], ['Batista kept his promises', 'Batista promised reforms, but came back in 1952 as a dictator'],
  ['Students are against us', 'By 1958 students, some workers and farm workers backed the rebels'], ['The army is on our side', "The rebels fought Batista's army"],
  ['Cuba needs only sugar', 'Sugar was the main product, so Cuba was in trouble when its price changed'],
];
export const NEWS = [[0, 'Havana, 1958: Batista rules by force', 'Rebels sneak through the city'], [24, 'Students and workers join the rebels', 'Who tells the true story?'], [48, "Late 1958: Batista's army is losing", 'More jeeps in the streets!'], [DAWN, 'January 1959: Batista runs away!', 'The rebels are in Havana!']];
export const newsAt = t => { let k = 0; NEWS.forEach((n, i) => { if (t >= n[0]) k = i; }); return k; };
const shuffled = (r, L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newRun(rnd) {
  const R = { rnd, t: 0, x: 200, y: 200, vx: 0, vy: 0, low: false, trail: [], line: [], who: [], jeeps: [], cars: [], out: [], joined: 0, ran: 0, spies: 0, told: 0, id: 0 };
  for (let i = 200; i >= -260; i -= 4) R.trail.unshift({ x: i, y: 200 + Math.sin(i * 0.02) * 6 }); R.trail[R.trail.length - 1] = { x: 200, y: 200 };
  for (let i = 0; i < START; i++) R.line.push({ k: i, d: (i + 1) * GAP, id: R.id++ });
  // strangers: about half are spies, never more than two of a kind in a row. The first is always a friend
  const yes = shuffled(rnd, YES), no = shuffled(rnd, NO); let run = 1, last = false;
  for (let i = 0, x = 430; x < cam(DAWN - 5) + 330; i++) { const spy = i === 0 ? false : run >= 2 ? !last : rnd() < 0.46, S = spy ? no : yes, [say, why] = S.shift(); S.push([say, why]); run = spy === last ? run + 1 : 1; last = spy; const up = i % 2 === 0; R.who.push({ i, x, y: (up ? 180 : 230) + (rnd() - 0.5) * 14, spy, say, why, n: x > 700 ? 2 : 1, k: Math.floor(rnd() * 7), gone: false }); x += 158 + rnd() * 24; }
  // jeeps on the upper side: each sweeps its light over the land before it
  for (const [x, v] of [[760, 1], [1330, 1.1], [1760, 1.1], [2230, 1.2], [2560, 1.25], [2900, 1.3], [3200, 1.3]]) R.jeeps.push({ x, y: 172, v, p: rnd() * 6, px: x - 80, py: 190, cool: 0 });
  // parked cars: the far kerb (y 172) and the near one (y 250). Behind one of them nobody sees you
  for (const [x, y] of [[560, 250], [965, 172], [1180, 250], [1545, 172], [1950, 250], [2060, 172], [2420, 250], [2700, 172], [3060, 250]]) R.cars.push({ x, y, w: 100, k: R.cars.length % 4 });
  // nobody stands behind a car or against a jeep
  for (const w of R.who) { const c = R.cars.find(q => w.x > q.x - 26 && w.x < q.x + q.w + 22); if (c) w.y = c.y > 218 ? 176 + (w.y % 8) : 230 + (w.y % 8); }
  for (const w of R.who) { const j = R.jeeps.find(q => Math.abs(q.x - w.x) < 74); if (j && w.y < 205) { const x = j.x + (w.x < j.x ? -76 : 76); if (R.cars.some(c => c.y > 218 && w.x > c.x - 26 && w.x < c.x + c.w + 22)) w.x = x; else w.y = 230 + (w.y % 8); } }
  place(R); return R;
}
// everybody walks where the leader walked: `d` is how far behind along the path
function place(R) { const T = R.trail; let i = T.length - 1, px = R.x, py = R.y, sum = 0; for (const f of R.line) { while (i >= 0) { const q = T[i], s = Math.sqrt((q.x - px) ** 2 + (q.y - py) ** 2); if (sum + s >= f.d) { const k = s ? (f.d - sum) / s : 0; f.x = px + (q.x - px) * k; f.y = py + (q.y - py) * k; break; } sum += s; px = q.x; py = q.y; i--; } if (i < 0) { f.x = px; f.y = py; } } }
export const hidden = (R, x, y) => R.cars.some(c => x > c.x && x < c.x + c.w && y > c.y - 24 && y < c.y - 1);
export const RX = 42, RY = 15;
export const inLight = (j, x, y) => ((x - j.px) / (RX * 0.86)) ** 2 + ((y - j.py) / (RY * 0.9)) ** 2 < 1;
function lose(R, list, kind, extra) { for (const f of list) R.line.splice(R.line.indexOf(f), 1); R.ran += list.length; R.out.push([kind, list, extra]); }
export const shining = (R, j) => R.t < DAWN && j.x - R.x < 420 && R.x - j.x < 260;

export function step(R, dt, ix, iy, low) {
  R.out = []; if (R.t >= TIME) return; R.t += dt; const C = cam(R.t); R.low = low && R.t < DAWN;
  const q = ix && iy ? 0.76 : 1, k = 1 - Math.exp(-13 * dt), go = R.low ? 0 : WALK; R.vx += (ix * go * q - R.vx) * k; R.vy += (iy * go * q * 0.9 - R.vy) * k;
  const wasX = R.x, wasY = R.y; R.x = Math.max(C + 74, Math.min(C + 440, R.x + R.vx * dt)); R.y = Math.max(TOP, Math.min(LOW, R.y + R.vy * dt)); R.pushed = R.x === C + 74; R.moving = Math.hypot(R.x - wasX, R.y - wasY) > 0.25;
  const L = R.trail[R.trail.length - 1]; if (Math.hypot(R.x - L.x, R.y - L.y) >= 3) { R.trail.push({ x: R.x, y: R.y }); if (R.trail.length > 420) R.trail.shift(); }
  R.line.forEach((f, i) => { const want = (i + 1) * GAP; f.d += Math.max(-46 * dt, Math.min(90 * dt, want - f.d)); }); place(R);
  for (const w of R.who) if (!w.gone && Math.hypot(w.x - R.x, (w.y - R.y) * 1.25) < 17) {
    w.gone = true; R.joined++; for (let i = 0; i < w.n; i++) R.line.push({ k: (w.k + i * 3) % 7, d: (R.line.length + 1) * GAP, id: R.id++, from: w, spy: w.spy && i === 0 ? w : null, fuse: 4.2 }); if (w.spy) R.spies++; R.out.push(['join', w]); place(R);
  }
  // a spy waits, then calls the army: the spy's whole group goes, and some of the others run: more with every spy
  for (const f of [...R.line]) if (f.spy && (f.fuse -= dt) <= 0 || f.spy && R.t >= DAWN) { const gang = R.line.filter(g => g.from === f.spy), rest = R.line.filter(g => g.from !== f.spy), n = Math.ceil(rest.length * Math.min(0.75, 0.09 * ++R.told)); lose(R, [...gang, ...rest.slice(Math.max(0, rest.length - n))], 'spy', f.spy); break; }
  for (const j of R.jeeps) {
    j.p += dt * j.v; j.px = j.x - 96 + Math.cos(j.p * 0.8) * 74; j.py = 206 + Math.sin(j.p * 1.05) * 42; j.cool = Math.max(0, j.cool - dt); if (!shining(R, j) || j.cool || R.low) { j.see = 0; continue; }
    const lit = R.line.filter(f => inLight(j, f.x, f.y) && !hidden(R, f.x, f.y)), me = inLight(j, R.x, R.y) && !hidden(R, R.x, R.y); j.see = lit.length || me ? (j.see || 0) + dt : 0;
    if (j.see > 0.62) { j.see = 0; j.cool = 3.6; const near = lit.length ? lit : R.line.slice(-1); lose(R, near.slice(-2), 'light', j); }
  }
}
export const over = R => R.t >= TIME, count = R => R.line.length;
