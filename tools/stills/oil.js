// One still picture for D to judge: Black Tide (Gulf of Mexico, chapter 30). Uses the game's own art.
import { canvasTex, rng } from '../../src/fight/paint.js';
export async function still(S) {
  const A = await import('/src/minigames/party/oil-art.js?' + Date.now()), a0 = -0.42, bk = A.boat(S, a0, 'oil_x' + Date.now());
  canvasTex(S, 'still_oil', 480, 270, p => {
    const { R, c } = p, r = rng(8); A.drawSky(p);
    A.smoke(p, [[132, 26, 7], [140, 22, 10], [154, 19, 13], [174, 15, 16], [198, 11, 19], [226, 6, 21], [256, 2, 22]]); A.drawSea(p); A.drawGlints(p, rng(4)); 
    // the platform's dark mirror and fire light on the water
    for (let y = 96; y < 132; y++) { const w = 52 - (y - 96) * 0.7; for (let k = 0; k < 4; k++) { const x = 122 + (r() * 2 - 1) * w, l = 6 + r() * 22; R(r() < 0.45 ? '#fc7c30' : r() < 0.4 ? '#ffc848' : '#3c2848', x - l / 2, y, l, 1); } }
    A.drawRig(p, 118, 99); for (const [x, y, w, h, q] of [[128, 47, 12, 40, 1], [140, 52, 9, 30, 3], [112, 56, 8, 24, 5], [150, 62, 6, 18, 2], [92, 44, 6, 16, 0]]) A.flame(R, x, y, w, h, q);
    // the slick, and a loop of floats closing around it
    const blob = L => (x, y) => { let s = 0; for (const [bx, by, q] of L) { const d = ((x - bx) ** 2 + ((y - by) / A.SQ) ** 2) / (q * q); s += 1 / (d + 0.05); } return (s - 1.35 + Math.sin(x * 0.19 + y * 0.11) * 0.06 + Math.sin(y * 0.37 - x * 0.07) * 0.06) * 9; };
    A.drawOil(p, 120, 120, 330, 236, blob([[196, 178, 27], [232, 172, 24], [222, 194, 25], [178, 190, 17], [254, 186, 16]])); A.drawOil(p, 0, 128, 130, 236, blob([[34, 164, 22], [62, 172, 17], [14, 176, 18]])); A.drawOil(p, 370, 170, 480, 236, blob([[438, 204, 15], [456, 209, 12]]));
    A.flame(R, 24, 170, 6, 18, 1); A.flame(R, 38, 174, 7, 23, 4); A.flame(R, 52, 172, 4, 13, 2);
    const bx = 306, by = 156, pts = []; for (let i = 0; i <= 300; i++) { const t = i / 300, an = -0.3 + (1 - t) * 5.55, k = Math.max(0, 1 - t * 9); let x = 214 + Math.cos(an) * 76, y = 184 + Math.sin(an) * 43; const u = k * k * (3 - 2 * k); x += (bx - 27 - x) * u; y += (by + 9 - y) * u; const q = pts[pts.length - 1]; if (!q || Math.hypot(x - q[0], (y - q[1]) * 1.25) >= 9) pts.push([x, y]); }
    pts.map((q, i) => [...q, i]).sort((u, v) => u[1] - v[1]).forEach(([x, y, i]) => A.drawFloat(p, x, y, i % 5 === 0));
    // the boat, its wake and its reflection
    for (let i = 0; i < 60; i++) { const t = r(), s = i % 2 ? 1 : -1, x = bx - 22 - t * 34, y = by + 10 + t * 14 + s * (4 + t * 9); R(t < 0.4 ? '#fff4d8' : '#7cb0a4', x, y, 3 + r() * 7, 1); } for (let k = 0; k < 9; k++) R('#12243c', bx - 24 + k * 2 + r() * 4, by + 10 + k, 44 - k * 4, 1);
    c.drawImage(S.textures.get(bk).getSourceImage(), bx - A.BCX, by - A.BCY); for (const [x, y, w] of [[332, 154, 9], [336, 150, 6], [328, 158, 7]]) R('#fff4d8', x, y, w, 1);
    A.drawShore(p); A.pelican(p, 428, 188, 'oil', false); A.pelican(p, 82, 232, 'sit', false); A.pelican(p, 214, 106, 'fly', false); A.pelican(p, 252, 118, 'fly', false); A.pelican(p, 452, 236, 'sit', true);
  });
}
