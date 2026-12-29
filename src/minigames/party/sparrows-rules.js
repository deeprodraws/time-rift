// The Last Sparrows: the rules, as plain logic with no pictures, so tools/shots/sparrowsim.mjs can play it hundreds of times.
// China, around 1958. Mao's campaign against sparrows (textbook PDF page 904: they ate seeds, so they were wiped out, and then insects did far more
// harm to the crops). You lead a flock across a valley past nets and gongs to the last field, then dive through the insects to save the rice.
// The more birds you kept, the more insects every dive eats. The nets, the gongs and this valley are not in the book.
export const SPEED = 52, STOP = 56, END = 88, TIME = 95, TOP = 66, FLOOR = 204, START = 12, NETW = 46, HP = 9, WAVES = 13, BITE = 1, PECK = 9;
export const cam = t => Math.max(0, Math.min(t, STOP)) * SPEED;
export const NEWS = [
  [0, 'China, around 1958', 'Lead your sparrows to the last field'], [8, 'Mao, the leader of China', 'Sparrows eat seeds. Get rid of them all!'],
  [21, 'Mao\'s plan: the Great Leap Forward', 'Make China rich, and do it fast'], [33, 'Part of the plan: backyard furnaces', 'Farmers melt steel at home, day and night'],
  [46, 'Hardly any birds are left', 'So who will eat the insects now?'], [55, 'The insects are here!', 'SPACE: dive through them, save the rice'], [END, 'In real life, the harvest failed', 'A terrible famine spread across China'],
];
export const newsAt = t => { let i = 0; while (i < NEWS.length - 1 && t >= NEWS[i + 1][0]) i++; return i; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// where a net leaves room: over it, under it, or through the middle. y0..y1 pairs are netting
export const NETS = { low: [[142, 230]], high: [[24, 124]], gate: [[24, 88], [158, 230]] }, GAP = { low: 94, high: 170, gate: 123 };
export function newRun(rnd = Math.random) {
  const kinds = ['low', 'high']; while (kinds.length < 9) { const k = ['low', 'high', 'gate', 'gate'][Math.floor(rnd() * 4)]; if (k !== kinds[kinds.length - 1] || (k === 'gate' && rnd() < 0.5)) kinds.push(k); }
  const nets = kinds.map((kind, i) => ({ i, kind, x: i < 2 ? 720 + i * 300 : 1020 + (i - 1) * 206 + rnd() * 30, up: 0, got: 0 }));
  const lost = [[330, 150, 3, 'tree'], ...nets.slice(0, 8).map((n, i) => [(n.x + nets[i + 1].x) / 2 + 26, i % 2 ? 150 : 172, i % 3 === 2 ? 2 : 3, i % 2 ? 'tree' : 'house'])].map(([x, y, n, on], i) => ({ i, x, y, n, on, got: false }));
  const gongs = nets.slice(1, 8).filter((_, i) => i % 2 === 0 || rnd() < 0.5).map((n, i) => ({ x: n.x + 92, y: 222, r: -1, wait: 1 + rnd(), hit: false, i }));
  const R = { t: 0, rnd, x: 150, y: 100, vx: 0, vy: 0, dive: 0, cool: 0, scare: 0, birds: [], hist: [], nets, lost, gongs, blobs: [], rice: 100, eaten: 0, caught: 0, fled: 0, found: 0, wave: 0, nextWave: STOP - 0.5, out: [] };
  for (let i = 0; i < START; i++) addBird(R, R.x - 20 - i * 6, R.y + (rnd() - 0.5) * 30);
  R.blobs.push(blob(R, STOP * SPEED - 60, 150, 6, true), blob(R, STOP * SPEED + 150, 160, 6, true)); return R;
}
const blob = (R, x, y, hp, calm) => ({ x, y, hp, max: hp, calm, tx: x, ty: y, t: 0, seed: R.rnd() * 99, eating: false });
function addBird(R, x, y) { R.birds.push({ x, y, vx: 0, vy: 0, a: R.rnd(), b: R.rnd(), ph: R.rnd() }); }
// where bird number i wants to be: some moments behind the leader, a little to one side. Tight in a dive, wild after a gong
const slot = (R, b, i) => { const lag = Math.min(1.15, i * 0.036), H = R.hist; let k = H.length - 1; while (k > 0 && H[k][2] > R.t - lag) k--; const h = H[k], s = (R.dive > 0 ? 0.45 : 1) * (R.scare > 0 ? 2.6 : 1), w = i ? 9 + Math.min(17, i * 1.3) : 0; return [h[0] - (i ? 6 + b.b * 12 : 0) * s, h[1] + ((i * 0.618 + 0.3) % 1 - 0.5) * 2 * w * s]; };
export function step(R, dt, ix, iy, press) {
  dt = Math.min(dt, 0.05); R.out.length = 0; R.t += dt; const t = R.t, C = cam(t), scroll = t < STOP ? SPEED : 0; if (t > END) { ix = iy = 0; press = false; }
  R.cool = Math.max(0, R.cool - dt); if (press && !R.cool) { R.dive = 0.5; R.cool = 0.85; R.vy = 235; R.vx += 55; R.out.push(['dive']); }
  if (R.dive > 0) { R.dive -= dt; if (R.dive <= 0) R.vy = -70; } else { R.vy += (iy * 128 - R.vy) * Math.min(1, dt * 6); } R.vx += (ix * 125 - R.vx) * Math.min(1, dt * 5);
  R.x = clamp(R.x + (scroll + R.vx) * dt, C + 74, C + 424); R.y += R.vy * dt; if (R.y > FLOOR) { R.y = FLOOR; R.vy = Math.min(0, R.vy); if (R.dive > 0) { R.dive = 0; R.vy = -90; } } if (R.y < TOP) { R.y = TOP; R.vy = Math.max(0, R.vy); }
  R.hist.push([R.x, R.y, t]); while (R.hist[0][2] < t - 1.4) R.hist.shift(); R.scare = Math.max(0, R.scare - dt);
  const e = 1 - Math.exp(-dt * (R.dive > 0 ? 13 : R.scare > 0 ? 4 : 8)); R.birds.forEach((b, i) => { const [x, y] = slot(R, b, i), px = b.x, py = b.y; b.x += (x - b.x) * e + scroll * dt * (1 - e); b.y += (y - b.y) * e; b.y = clamp(b.y, 52, 214); b.vx = (b.x - px) / dt; b.vy = (b.y - py) / dt; });
  // nets go up when the flock comes near; a bird that touches the netting is caught (six at most in one net; the last three always slip through, so there is always a flock to rebuild)
  for (const n of R.nets) { const d = n.x - R.x; if (d > 330 || d < -200) continue; if (d < 250 && !n.up) R.out.push(['net', n]); if (d < 250) n.up = Math.min(1, n.up + dt * 1.6); if (n.up < 0.6) continue; for (let i = R.birds.length - 1; i >= 0 && n.got < 6 && R.birds.length > 3; i--) { const b = R.birds[i]; if (Math.abs(b.x - n.x) < NETW / 2 - 6 && NETS[n.kind].some(([a, z]) => b.y > a + 5 && b.y < z - 3) && R.rnd() < dt * 9) { R.birds.splice(i, 1); n.got++; R.caught++; R.out.push(['caught', b, n]); } } }
  for (const s of R.lost) if (!s.got && Math.hypot(s.x - R.x, (s.y - R.y) * 1.1) < 42) { s.got = true; R.found += s.n; for (let k = 0; k < s.n; k++) addBird(R, s.x + k * 6, s.y); R.out.push(['found', s]); }
  // a gong: a ring of noise. If it washes over the flock, the birds fly wild and two are lost
  for (const g of R.gongs) { if (g.x < C - 40 || g.x > C + 500) continue; if (g.r < 0) { g.wait -= dt; if (g.wait <= 0) { g.r = 0; g.hit = false; g.wait = 1.5; R.out.push(['gong', g]); } } else { g.r += dt * 95; const d = Math.hypot(R.x - g.x, R.y - g.y); if (!g.hit && d < g.r && d > g.r - 26) { g.hit = true; R.scare = 1.2; const k = Math.min(2, Math.max(0, R.birds.length - 3)); const gone = R.birds.splice(R.birds.length - k, k); R.fled += k; R.out.push(['scared', gone]); } if (g.r > 88) g.r = -1; } }
  // the insects: they come over the hills, settle on the rice and eat. A dive eats much faster
  if (t > R.nextWave && R.wave < WAVES && t < END - 5) { R.nextWave += 2.1 - R.wave * 0.03; const F = STOP * SPEED, side = R.wave % 3 === 2 ? -30 : 510, q = blob(R, F + side, 40 + R.rnd() * 50, HP, false); q.tx = F + 100 + ((R.wave * 0.618 + R.rnd() * 0.25) % 1) * 290; q.ty = 176 + R.rnd() * 22; R.blobs.push(q); R.wave++; R.out.push(['wave', q]); }
  let bite = 0; for (const q of R.blobs) { q.t += dt; if (!q.calm) { const d = Math.hypot(q.tx - q.x, q.ty - q.y); if (d > 3) { q.x += (q.tx - q.x) / d * 88 * dt; q.y += (q.ty - q.y) / d * 88 * dt; } else q.eating = true; if (q.eating) bite += q.hp / HP; } const r = 31, n = R.birds.filter(b => Math.hypot(b.x - q.x, (b.y - q.y) * 1.1) < r).length; if (n) { const h = Math.min(q.hp, n * dt * (R.dive > 0 ? PECK : 0.35)); q.hp -= h; R.eaten += h; q.pecked = 0.15; if (q.hp <= 0.3) { q.dead = true; R.out.push(['clear', q]); } } q.pecked = Math.max(0, (q.pecked || 0) - dt); }
  if (t > END) for (const q of R.blobs) { q.calm = true; q.eating = false; q.x += 90 * dt; q.y -= 55 * dt; }   // the rest fly on to other fields
  R.blobs = R.blobs.filter(q => !q.dead); if (t < END) R.rice = Math.max(0, R.rice - bite * dt * BITE);
}
export const over = R => R.t >= TIME;
