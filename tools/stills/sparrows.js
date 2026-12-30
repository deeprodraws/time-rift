// One still picture for D to judge: The Last Sparrows (China, around 1958, chapter 29), second version, drawn as pixel art. Uses the game's own art.
import { canvasTex, rng } from '../../src/fight/paint.js';
const J = { tree: [0, 0, 58, 74], house0: [58, 0, 58, 40], house1: [116, 0, 48, 40], furnace: [164, 0, 30, 44] };
export async function still(S) {
  const A0 = await import('/src/minigames/party/sparrows-art.js?' + Date.now()); await new Promise(ok => A0.loadSprites(S, ok));
  canvasTex(S, 'still_sparrows', 480, 270, p => {
    const { R, c } = p, im = k => S.textures.get('sp_' + k).getSourceImage(), r = rng(9), O = '#1a1030'; A0.drawSky(p);
    c.drawImage(im('far'), -210, -14); c.drawImage(im('mid'), -60, -6); c.drawImage(im('near'), -60, 6);
    const prop = (k, x, y) => { const [a, b, w, h] = J[k]; c.drawImage(im('props'), a, b, w, h, Math.round(x - w / 2), y - h, w, h); }, man = (k, x, y, flip) => { c.save(); c.translate(x, 0); if (flip) c.scale(-1, 1); c.drawImage(im('folk'), k * 34, 0, 34, 44, -15, y - 42, 34, 44); c.restore(); };
    const puff = (x, y, w) => { for (let b = -w; b <= w; b++) { const e = Math.round(Math.sqrt(w * w - b * b)); R(b > w * 0.3 ? '#8c4c74' : '#b46c80', x - e, y + b, e * 2, 1); if (e > 1 && b < w * 0.6) R('#ffc48c', x - e, y + b, Math.max(1, Math.round(w / 4)), 1); } }; [[470, 100, 10], [458, 112, 9], [450, 124, 8], [444, 135, 7], [440, 145, 5], [438, 154, 4], [438, 161, 3]].forEach(q => puff(...q));
    prop('tree', 60, 216); prop('house0', 382, 205); prop('furnace', 438, 208); c.drawImage(im('net_low'), 262, A0.NET.y); man(1, 257, 236); man(1, 343, 238, true); man(0, 190, 246); man(2, 116, 252); man(3, 424, 250, true); man(5, 30, 250);
    for (const [gx, gy] of [[201, 230], [413, 234]]) for (const z of [16, 26, 36]) for (let k = -0.62; k <= 0.62; k += 0.5 / z) R(z < 20 ? '#fff0b8' : z < 30 ? '#ffc880' : '#e08c70', gx + Math.sin(k) * z, gy - Math.cos(k) * z, 1, 1);
    const B = []; for (let i = 0; i < 48; i++) { const u = Math.pow(i / 48, 1.15), cx = 262 - u * 205, cy = 92 + Math.sin(u * 3.5 + 0.5) * 38 - 8, w = 25 * Math.sin(Math.min(1, u * 1.5 + 0.22) * 2.4) + 4; B.push([cx + (r() - 0.5) * 22, cy + (r() - 0.5) * 2 * w, Math.floor(r() * 8), r()]); }
    const ok = []; for (const b of B) if (!ok.some(q => Math.abs(q[0] - b[0]) < 15 && Math.abs(q[1] - b[1]) < 11)) ok.push(b); ok.forEach(([x, y, f]) => c.drawImage(im('birds'), f * 24, f % 3 === 1 ? 40 : 0, 24, 40, Math.round(x) - 12, Math.round(y) - 20, 24, 40));
  });
}
