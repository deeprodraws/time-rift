// Skin tone for the heroes. Tone 0 is the art as drawn. Each other tone gets its
// own copy of a hero's pictures with only the skin swapped (and brown eyes), under
// the same name plus ~tone: hero_mage~2, hero_mage~2_w, hero_mage~2_8, mage~2.
// Two players can pick the same hero in different tones.

export const SWATCH = [0xf7c09a, 0xe3a574, 0xb5764c, 0x865036];
// [skin, shade, deep shade]
const TONES = [null, ['#e3a574', '#bd7a50', '#8a4c34'], ['#b5764c', '#8f5636', '#663a28'], ['#865036', '#673a28', '#4a281e']];
const EYE = [0x3a, 0x20, 0x14];

// Every skin colour in the PixelLab hero art, and which step of a tone replaces it.
const SPRITE = {
  knight: { ffd1ac: 0, f89e7b: 1, ef857e: 1, '99444e': 2 },
  archer: { f7c896: 0, fba77a: 0, e19476: 1, d0764e: 1, cb8a68: 1, e67a5c: 1, e26b56: 2, '985643': 2 },
  mage: { fcd2b1: 0, f5bf9f: 0, efa387: 1, e49379: 1, ea7f67: 2 },
  healer: { fac9a0: 0, edad79: 1, e59562: 1, e18a58: 1, d77e54: 1, a84c39: 2 },
  captain: { fbceb0: 0, f8b999: 0, fca58d: 1, f28f6c: 1, eb8262: 1, e57557: 1, dd6c4d: 1, f6a259: 1, ca4632: 2, cb5629: 2 },
  blacksmith: { fce4c6: 0, fbcf9e: 0, fbc594: 0, f7b784: 0, f0a979: 0, ec976e: 1, e18062: 1, f69e55: 1, d97358: 2, '9f4f43': 2, a75542: 2 },
  miner: { f7c19a: 0, f2b48f: 0, e38f70: 1, df7f65: 1, e79979: 1, f4846a: 1, ea765f: 1, d56c57: 2, c45946: 2 },
  scribe: { f5c096: 0, f2b386: 0, e99e75: 1, f78a63: 1, e28860: 1, da7a55: 1, d16b4a: 1, cc6141: 2, bd5035: 2 },
  explorer: { f9c2a2: 0, e08769: 1, df7c60: 1, f39770: 1, db7358: 1, c96d52: 2 },
  inventor: { f4be8b: 0, e28b63: 1, d87c5a: 1, c46851: 2, b78157: 2 }
};
// The skin colours the cutscene painters use (cutscenes/heroes.js).
const PAINTED = { '#eeb890': 0, '#c88a66': 1, '#dfa476': 0, '#ac7450': 1, '#f6c6a0': 0, '#d0906c': 1, '#f0bc92': 0,
  '#e8b088': 0, '#c08460': 1, '#d89c70': 0, '#a8704c': 1, '#eeba94': 0, '#c88a68': 1, '#e8b48c': 0, '#e0a880': 0 };

const valid = t => (TONES[t] ? +t : 0);
const KEY = 'timerift.tone';
let mine = 0;
try { mine = valid(+localStorage.getItem(KEY)); } catch (e) { /* no storage */ }

export const myTone = () => mine;
export function setMyTone(t) {
  mine = valid(t);
  try { localStorage.setItem(KEY, String(mine)); } catch (e) { /* no storage */ }
}

// Who wears what in the chapter being played, for the cutscenes.
let cast = {};
export function setCast(players) {
  cast = {};
  for (const p of players) if (!p.isBot && cast[p.cls] === undefined) cast[p.cls] = valid(p.tone);
}
export const castTone = cls => cast[cls] || 0;
export const paintedSkin = (col, tone) => (tone && PAINTED[col] !== undefined ? TONES[tone][PAINTED[col]] : col);

const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));

// Swap the skin in a canvas. An eye is a blue or green pixel with skin beside it.
function recolor(ctx, w, h, cls, tone) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data, to = TONES[tone].map(hex);
  const step = new Int8Array(w * h).fill(-1);
  for (let i = 0; i < w * h; i++) {
    if (d[i * 4 + 3] < 200) continue;
    const s = SPRITE[cls][((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]).toString(16).padStart(6, '0')];
    if (s !== undefined) step[i] = s;
  }
  for (let i = 0; i < w * h; i++) {
    let c = null;
    if (step[i] >= 0) c = to[step[i]];
    else if (d[i * 4 + 3] >= 200) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b);
      if (hi - lo > 40 && hi !== r && hi + lo < 330) {
        let near = 0;
        const x = i % w, y = (i / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && step[i + dy * w + dx] >= 0) near++;
        }
        if (near >= 2) c = EYE;
      }
    }
    if (c) { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; }
  }
  ctx.putImageData(img, 0, 0);
}

function copy(scene, from, to, cls, tone) {
  if (!scene.textures.exists(from) || scene.textures.exists(to)) return;
  const src = scene.textures.get(from).getSourceImage();
  const t = scene.textures.createCanvas(to, src.width, src.height), c = t.getContext();
  c.drawImage(src, 0, 0);
  recolor(c, src.width, src.height, cls, tone);
  t.refresh();
  return t;
}

// The key of a hero's walking pictures in a tone. Made the first time it is asked for.
// Falls back to the small portrait key where a hero has no walking art.
export function heroKey(scene, cls, tone = 0) {
  const base = 'hero_' + cls, t = valid(tone);
  if (!scene.textures.exists(base)) return cls;
  if (!t || !SPRITE[cls]) return base;
  const key = base + '~' + t;
  if (!scene.textures.exists(key)) {
    for (const s of ['', '_w', '_u', '_uw']) copy(scene, base + s, key + s, cls, t);
    const sheet = copy(scene, base + '_8', key + '_8', cls, t);     // 5 columns by 8 rows
    if (sheet) {
      const h = sheet.getSourceImage().height / 8;
      for (let i = 0; i < 40; i++) sheet.add(i, 0, (i % 5) * 32, Math.floor(i / 5) * h, 32, h);
    }
  }
  return key;
}

// The 16x16 face used in menus and panels.
export function faceKey(scene, cls, tone = 0) {
  const t = valid(tone), own = 'hero_' + cls + '_face', from = scene.textures.exists(own) ? own : cls;
  if (!t || !SPRITE[cls]) return from;
  const key = from + '~' + t;
  copy(scene, from, key, cls, t);
  return scene.textures.exists(key) ? key : from;
}

// Four squares to pick a tone, the chosen one outlined. Returns what it added.
export function toneSquares(scene, x, y, size, onPick) {
  const squares = SWATCH.map((col, t) => scene.add.rectangle(x + t * (size + 6), y, size, size, col).setOrigin(0, 0.5));
  const show = () => squares.forEach((r, t) => r.setStrokeStyle(t === mine ? 2 : 1, t === mine ? 0xffffff : 0x4a4270));
  squares.forEach((r, t) => r.setInteractive({ useHandCursor: true }).on('pointerdown', () => { setMyTone(t); show(); onPick(t); }));
  show();
  return squares;
}
