// node livebake.mjs OUT.raw : the whole Earth between the equator and 80 north, 4 dots to a degree, one byte a dot. Then a line of python turns it into assets/minigames/live-map.png.
// 0 sea, 1 shallow sea by the coast, 2 land, 3 lighter land, 4 land edge toward the sun, 5 cloud, 6 cloud edge toward the sun. Each is stored times 36.
import fs from 'node:fs'; import { LAND, SEAS, AMERICAS } from '../../src/minigames/party/live-land.js';
const W = 1440, H = 320, box = L => L.map(p => ({ p, a: Math.min(...p.map(q => q[0])), b: Math.max(...p.map(q => q[0])), c: Math.min(...p.map(q => q[1])), d: Math.max(...p.map(q => q[1])) })), G = box([...LAND, ...AMERICAS]), S = box(SEAS);
const inside = (o, x, y) => { if (x < o.a || x > o.b || y < o.c || y > o.d) return false; let r = false; const p = o.p; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
const land = (x, y) => !S.some(o => inside(o, x, y)) && G.some(o => inside(o, x, y));
const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = t => t * t * (3 - 2 * t), A = h2(a, b, s), B = h2(a + 1, b, s), C = h2(a, b + 1, s), D = h2(a + 1, b + 1, s); return (A + (B - A) * f(u)) * (1 - f(v)) + (C + (D - C) * f(u)) * f(v); };
const cloud = (a, b) => { const w = noise(a / 26, b / 9, 27) * 9; return noise((a + w * 4) / 21, (b + w) / 5.2, 33) * 0.62 + noise((a + w * 3) / 8, (b + w) / 2.6, 35) * 0.38; };
const wrap = (a, b) => a > 150 ? cloud(a, b) * (180 - a) / 30 + cloud(a - 360, b) * (a - 150) / 30 : cloud(a, b);
const m = new Uint8Array(W * H), v = new Float32Array(W * H), out = Buffer.alloc(W * H), lon = x => x / 4 - 180, lat = y => 80 - y / 4;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = lon(x), b = lat(y); m[y * W + x] = land(a + (noise(a * 0.6, b * 0.6, 1) - 0.5) * 1.4, b + (noise(a * 0.6, b * 0.6, 5) - 0.5) * 1.4) ? 1 : 0; v[y * W + x] = wrap(a, b); }
const M = (x, y) => m[Math.max(0, Math.min(H - 1, y)) * W + (x + W) % W], V = (x, y) => v[Math.max(0, Math.min(H - 1, y)) * W + (x + W) % W];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let k; if (V(x, y) > 0.665) k = V(x + 5, y - 3) < 0.665 ? 6 : 5; else if (m[i]) k = !M(x + 4, y) || !M(x + 2, y) ? 4 : noise(lon(x) / 3.2, lat(y) / 2.2, 3) > 0.66 ? 3 : 2; else k = M(x, y - 3) || M(x, y + 3) || M(x - 4, y) ? 1 : 0; out[i] = k * 36; }
fs.writeFileSync(process.argv[2], out);
