// One still picture for D to judge: The Midnight Ride (Guatemala, 1953, chapter 27). Uses the game's own art.
import { canvasTex, rng } from '../../src/fight/paint.js';
export async function still(S) {
  const A = await import('/src/minigames/party/midnight-art.js?' + Date.now());
  const near = [0, 1, 2, 3, 4].map(i => A.banana(S, i)), far = [0, 1, 2, 3].map(i => A.banana(S, i, A.FAR)), bare = [7, 8].map(i => A.banana(S, i, ['#1c2450', '#20305c', '#28486c', '#386c80', '#68a0a8'], false)), dark = [5, 6].map(i => A.banana(S, i, A.DARK, false)), hero = A.heroRide(S, 1), g = [A.guardRide(S, 3), A.guardRide(S, 6)];
  canvasTex(S, 'still_midnight', 480, 270, p => {
    const { R, c } = p, r = rng(5), im = k => S.textures.get(k).getSourceImage(), put = (k, x, y) => c.drawImage(im(k), Math.round(x), Math.round(y)); A.drawSky(p);
    A.drawBolt(p, 96, 30, 90, 12);
    A.drawVolcano(p, 88, 84, 176, 110, ['#28245c', '#34407c', '#5c84a8', '#201c4c'], 3); A.drawVolcano(p, 236, 106, 176, 90, ['#2c3470', '#3c5c90', '#7cb4bc', '#242860'], 8); A.drawVolcano(p, 452, 96, 176, 92, ['#28305c', '#34507c', '#5c98a8', '#202450'], 5);
    A.drawClouds(p, [[-80, 560, 34, 16, 4, ['#34285c', '#44346c', '#584880', '#6c60a0', '#b0dcc8']], [-120, 300, 26, 15, 9, ['#241c4c', '#30265c', '#40346c', '#4c4078', '#4c4078']], [330, 620, 20, 12, 21, ['#241c4c', '#30265c', '#40346c', '#4c4078', '#4c4078']]]);
    // the far plantation: rows of plants down to the road
    R('#20305c', 0, 168, 480, 60); for (let i = 0; i < 9; i++) put(far[i % 4], i * 36 - 60 + (i % 2) * 6, 92 + (i % 3) * 2); for (let i = 0; i < 7; i++) put(bare[i % 2], 262 + i * 32, 104 + (i % 3) * 2);
    // a tidy field on the left, an empty overgrown one on the right
    R('#24305c', 0, 188, 480, 82); for (let y = 189; y < 212; y += 4) for (let x = 0; x < 480; x += 3) if (r() < 0.7) R(r() < 0.3 ? '#5c98a0' : '#34507c', x + r() * 3, y, 2, 1);
    for (const [i, x] of [[0, -34], [1, 34], [2, 98], [3, 160]]) put(near[i], x, 112);
    for (let i = 0; i < 420; i++) { const x = 250 + r() * 230, y = 190 + i / 420 * 23, h = 6 + r() * 14; for (let k = 0; k < h; k++) R(k > h - 3 ? '#b8e0a0' : k > h / 2 ? '#4c9080' : '#2c5468', x + (k * k / 60) * (i % 2 ? 1 : -1), y - k); }
    A.flagAt(p, 404, 212, 46, 26, 0.6, -1);
    // the muddy road: flat bands, wheel ruts, and puddles full of moon
    R(A.DARK[0], 0, 212, 480, 1); R('#5c4c80', 0, 213, 480, 2); R('#40346c', 0, 215, 480, 34); R('#30265c', 0, 240, 480, 10); for (let i = 0; i < 150; i++) { const x = r() * 480, y = 217 + r() * 30; R(r() < 0.35 ? '#7c70a0' : '#30265c', x, y, 3 + r() * 9, 1); }
    for (const [x, y, w] of [[330, 224, 38], [366, 238, 46], [196, 243, 30], [282, 235, 18], [60, 240, 26], [452, 228, 22]]) for (let q = -3; q <= 3; q++) { const e = Math.round(w * Math.sqrt(1 - q * q / 12)); R(q === -3 ? '#201848' : '#387498', x - e, y + q, e * 2, 1); if (q > -3) { const m = Math.round(Math.max(-e, Math.min(e, (342 - x))) * 0.5); R('#a4d8c4', x + m - e * 0.42, y + q, e * 0.84, 1); if (q % 2) R('#fcf4d0', x + m - e * 0.24, y + q, e * 0.48, 1); } }
    // lantern light on the road, in hard steps
    for (const [x, y] of [[100, 238], [20, 230]]) for (const [col, w, h] of [['#7c4868', 48, 7], ['#c07058', 32, 5], ['#f0a858', 16, 2]]) for (let q = -h; q <= h; q++) { const e = Math.round(w * Math.sqrt(1 - q * q / (h * h + 1))); R(col, x - e, y + q, e * 2, 1); }
    put(g[1], -76, 116); put(g[0], 2, 122); put(hero, 172, 124);
    for (const [x, y, s] of [[186, 236, 1], [178, 230, 2], [170, 238, 1], [192, 228, 1], [160, 232, 2], [262, 238, 1], [22, 238, 1], [12, 232, 2]]) { R('#201848', x - 1, y - 1, s + 2, s + 2); R('#7c70a0', x, y, s, s); }
    // near leaves frame the picture
    R(A.DARK[0], 0, 262, 480, 8); for (let i = 0; i < 300; i++) { const x = r() * 480, h = 3 + r() * 9 + Math.max(0, Math.abs(x - 250) - 150) * 0.1; for (let k = 0; k < h; k++) R(k > h - 2 ? '#3c5878' : '#181438', x + k * k / 50, 266 - k); }
    put(dark[0], 414, 186); put(dark[1], -44, 200);
    for (let i = 0; i < 150; i++) { const x = r() * 520, y = r() * 262, n = 5 + r() * 6; for (let k = 0; k < n; k++) R(k < 2 ? '#d4ecc4' : '#74a4bc', x - k * 0.45, y + k); }
  });
}
