// The Long March (chapter 23): the course. Where the ground is, the rafts, the bridge, the rocks, and how fast the pursuers
// come. Everything follows from the place and the shared clock, so all computers in a room run the same course.
export const ZONE = [0, 1700, 3100, 4500, 6500, 8400], GOAL = 8210, RAFT_W = 58, BRIDGE = [3250, 4350], PLANK = 14;
export const zoneOf = x => (x < ZONE[1] ? 0 : x < ZONE[2] ? 1 : x < ZONE[3] ? 2 : x < ZONE[4] ? 3 : 4);
export const GAPS = [[540, 606], [1010, 1084], [1420, 1500], [1840, 2360], [2450, 2970], [BRIDGE[0], BRIDGE[1]], [4900, 4976], [5330, 5420], [5760, 5850], [6190, 6280], [6900, 6976], [7380, 7470]];
// Five forks: the road splits into a high one and a low one, and only one of them goes on. [where, height of the ground, from where the question shows]
export const FORKS = [[1330, 204], [3190, 182], [4730, 196], [6560, 200], [7880, 206]], ASK = 560, RISE = 52;
export const ROCKS = [330, 800, 1610, 2405, 5120, 5590, 6040, 6680, 7180, 7640];
export const SHELFS = [[640, 760, 158], [790, 900, 122], [4990, 5090, 142], [5140, 5290, 104], [5450, 5560, 132], [5890, 6010, 128], [6990, 7100, 156], [7130, 7280, 120], [7500, 7610, 152]];
for (const [x, y] of FORKS) SHELFS.push([x - 130, x + 46, y - RISE, 1]);                      // the high roads
export const HOLES = [[3470, 3506], [3680, 3722], [3900, 3942], [4120, 4166]];                      // where the bridge has no planks from the start
export const gapAt = x => GAPS.find(g => x > g[0] && x < g[1]);
const ease = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function hill(x) {                                                       // the height of the ground, gaps or not
  const a = 204 + 13 * Math.sin(x / 168) + 5 * Math.sin(x / 61), snow = 200 - 34 * ease(x, 4500, 5300) - 14 * Math.sin((x - 4500) / 150) + 40 * ease(x, 5900, 6500), last = 208 + 11 * Math.sin(x / 190) + 4 * Math.sin(x / 70);
  let y = a; y += (206 - y) * ease(x, 1640, 1760); y += (182 - y) * ease(x, 3000, 3180); y += (snow - y) * ease(x, 4400, 4640); y += (last - y) * ease(x, 6350, 6650); y += (206 - y) * ease(x, 7960, 8100);
  for (const [g, h] of FORKS) y += (h - y) * ease(x, g - 230, g - 165) * (1 - ease(x, g + 48, g + 100)); return y;
}
export const RAFTS = []; for (const [a, b] of [GAPS[3], GAPS[4]]) for (let k = 0, n = 5; k < n; k++) RAFTS.push({ x0: a + 54 + k * (b - a - 108) / (n - 1), i: RAFTS.length });
export const raft = (r, t) => ({ x: r.x0 + Math.sin(t * 0.9 + r.i * 1.7) * 11, y: 212 + Math.sin(t * 1.9 + r.i) * 2 });
export const deck = x => 182 + 26 * Math.sin((x - BRIDGE[0]) / (BRIDGE[1] - BRIDGE[0]) * Math.PI);   // the bridge hangs through
// The pursuers: how far they are after t seconds, and after how many seconds they pass a place.
export const LEGS = [[-150, 124], [1700, 121], [3100, 130], [4500, 135], [6500, 122]];
// They are never far behind: LEAD is the most room anybody gets, so a stumble always counts.
export const LEAD = 172, speed = F => LEGS[F < 1700 ? 0 : F < 3100 ? 1 : F < 4500 ? 2 : F < 6500 ? 3 : 4][1];
export const passes = X => { let t = 0; for (let i = 0; i < 5; i++) { const a = LEGS[i][0], b = i < 4 ? LEGS[i + 1][0] : 1e9; if (X <= b) return t + (X - a) / LEGS[i][1]; t += (b - a) / LEGS[i][1]; } return t; };
export const dropped = (x0, F) => F > x0 - 112;                                  // a plank falls just ahead of them
export const plank = (x, F) => x > BRIDGE[0] - 4 && x < BRIDGE[1] + 4 && !HOLES.some(h => x > h[0] && x < h[1]) && !dropped(BRIDGE[0] + Math.floor((x - BRIDGE[0]) / PLANK) * PLANK, F);
// What holds somebody at x whose feet were at y: the highest floor that is not above them. { y, id, dx }
export function floorAt(x, y, t, drop, F = -999) {
  let best = null; const add = (h, id, o) => { if (h >= y - (id === 'g' ? 16 : 5) && (!best || h < best.y)) best = { y: h, id, ...o }; };
  if (!gapAt(x)) add(hill(x), 'g'); if (!drop) for (const s of SHELFS) if (x > s[0] && x < s[1]) add(s[2], 's' + s[0]);
  if (x > 1800 && x < 3000) for (const r of RAFTS) { const q = raft(r, t); if (Math.abs(x - q.x) < RAFT_W / 2 + 4) add(q.y, 'r' + r.i, { raft: r }); }
  if (plank(x, F)) add(deck(x), 'b'); return best;
}
// Bundles of rice to pick up: over the gaps, on the shelves, along the bridge.
export const FOOD = [];
for (const [a, b] of GAPS) if (b - a < 100) for (let k = 0; k < 3; k++) { const x = a + (b - a) * (0.15 + k * 0.35); FOOD.push([x, hill((a + b) / 2) - 52 - (k === 1 ? 14 : 0)]); }
for (const [a, b, y, fork] of SHELFS) if (!fork) for (let x = a + 22; x < b - 8; x += 34) FOOD.push([x, y - 16]);
for (const r of RAFTS) FOOD.push([r.x0, 186 - (r.i % 2) * 26]); for (const h of HOLES) FOOD.push([(h[0] + h[1]) / 2, deck(h[0]) - 50]); for (let x = 7700; x < 8100; x += 110) FOOD.push([x, hill(x) - 46]);
