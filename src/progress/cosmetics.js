// Cosmetics that layer onto the existing 8-direction hero sheets, so they work
// in every direction without new art:
//   dye    recolours the hero's own cloth colour (each class has one main
//          colour band; skin, eyes, metal and wood are left alone)
//   aura   a soft glow under the feet with a few rising motes
//   trail  little marks left behind as you walk
//   hat    a small piece of headwear that follows the head in all 8
//          directions and bobs with the walk
//   title  a name shown on Rift Island (and later on name tags)
// Real new clothing, weapons or hairstyles need new 8-direction art.
import { PD } from './data.js';
import { progress } from './store.js';

const worn = () => progress().worn;

// The main cloth colour of each hero: hue centre, how wide the band is, and
// how saturated a pixel must be to count as cloth.
const BAND = { knight: [210, 40, 0.30], healer: [210, 30, 0.12], archer: [70, 30, 0.18], mage: [270, 30, 0.18] };

function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

// Recolour one pixel buffer in place (also used by the tools/ preview script).
export function dyePixels(data, cls, hue) {
  const [c, w, minS] = BAND[cls] || BAND.knight;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    const [h, s, l] = rgb2hsl(data[i], data[i + 1], data[i + 2]);
    const d = ((h - c + 540) % 360) - 180;
    if (Math.abs(d) > w || s < minS || l < 0.08 || l > 0.97) continue;
    const [r, g, b] = hsl2rgb(hue + d * 0.4, Math.min(1, cls === 'healer' ? Math.max(s, 0.42) : s), l);
    data[i] = Math.round(r); data[i + 1] = Math.round(g); data[i + 2] = Math.round(b);
  }
}

const clsOf = sheet => (/hero_([a-z]+)_8/.exec(sheet) || [])[1];

// A dyed copy of a hero sheet, made once and kept: <sheet>__<dye id>.
export function dyedSheet(scene, sheet, dyeId) {
  const cos = PD.cosById[dyeId];
  if (!cos || !scene.textures.exists(sheet)) return null;
  const key = `${sheet}__${dyeId}`;
  if (scene.textures.exists(key)) return key;
  const src = scene.textures.get(sheet);
  const img = src.getSourceImage();
  const ct = scene.textures.createCanvas(key, img.width, img.height);
  const ctx = ct.getContext();
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, img.width, img.height);
  dyePixels(id.data, clsOf(sheet), cos.hue);
  ctx.putImageData(id, 0, 0);
  src.getFrameNames().forEach(n => { const f = src.get(n); ct.add(n, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight); });
  ct.refresh();
  return key;
}

// Where the top of the head is in each frame of a sheet: { top, cx } in frame pixels.
const heads = {};
export function headTable(scene, sheet) {
  if (heads[sheet]) return heads[sheet];
  const src = scene.textures.get(sheet), img = src.getSourceImage();
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const t = {};
  src.getFrameNames().forEach(n => {
    const f = src.get(n);
    const d = ctx.getImageData(f.cutX, f.cutY, f.cutWidth, f.cutHeight).data;
    const on = (x, y) => d[(y * f.cutWidth + x) * 4 + 3] > 40;
    // top: the very first drawn row (a plume or a hat's tip).
    // crown: the first row at least 8 pixels wide, where a hat can sit.
    let top = -1, crown = -1, sx = 0, cnt = 0;
    for (let y = 0; y < f.cutHeight && crown < 0; y++) {
      let row = 0, rx = 0;
      for (let x = 0; x < f.cutWidth; x++) if (on(x, y)) { row++; rx += x; }
      if (row && top < 0) top = y;
      if (row >= 8) { crown = y; sx = rx; cnt = row; }
    }
    t[n] = { top: Math.max(0, top), crown: crown < 0 ? Math.max(0, top) : crown, cx: cnt ? sx / cnt : f.cutWidth / 2, w: f.cutWidth, h: f.cutHeight };
  });
  return (heads[sheet] = t);
}

// ---------- painted pieces ----------

function paint(scene, key, w, h, fn) {
  if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, w, h);
  const c = ct.getContext();
  fn((col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); }, c);
  ct.refresh();
  return key;
}

export const HAT_ART = {
  // The halo floats; the others sit on the head and overlap it a little.
  'hat-halo': { w: 14, h: 5, sink: -3, float: true, draw: P => {
    P('#a8741c', 2, 1, 10, 3); P('#ffd75e', 3, 1, 8, 1); P('#ffd75e', 1, 2, 2, 1); P('#ffd75e', 11, 2, 2, 1); P('#fff3b0', 4, 1, 3, 1);
    P('#1b1422', 3, 2, 8, 1); P('#c98f2a', 3, 3, 8, 1); } },
  'hat-crown': { w: 12, h: 8, sink: 3, draw: P => {
    P('#5a3a10', 0, 3, 12, 5); P('#5a3a10', 0, 0, 3, 3); P('#5a3a10', 4, 0, 4, 3); P('#5a3a10', 9, 0, 3, 3);
    P('#e8b84a', 1, 4, 10, 3); P('#e8b84a', 1, 1, 1, 3); P('#e8b84a', 5, 1, 2, 3); P('#e8b84a', 10, 1, 1, 3);
    P('#fff3b0', 1, 4, 10, 1); P('#fff3b0', 5, 1, 1, 1); P('#b07a1c', 1, 6, 10, 1);
    P('#d6432e', 3, 5, 1, 1); P('#3f86ff', 6, 5, 1, 1); P('#d6432e', 8, 5, 1, 1); } },
  'hat-circlet': { w: 12, h: 4, sink: 3, draw: P => {
    P('#2a2a3a', 0, 0, 12, 4); P('#b8c2d0', 1, 1, 10, 2); P('#ffffff', 1, 1, 10, 1); P('#7a8494', 1, 2, 10, 1);
    P('#1b1422', 5, 0, 2, 1); P('#3fd0ff', 5, 1, 2, 2); P('#c8f4ff', 5, 1, 1, 1); } },
  'hat-laurel': { w: 14, h: 5, sink: 3, draw: P => {
    P('#173a1a', 0, 1, 14, 4);
    for (let i = 0; i < 6; i++) { P(i % 2 ? '#3f8a4a' : '#5fb35a', 1 + i, 2 - (i > 2 ? 1 : 0), 1, 2); P(i % 2 ? '#3f8a4a' : '#5fb35a', 12 - i, 2 - (i > 2 ? 1 : 0), 1, 2); }
    P('#9be08a', 2, 2, 1, 1); P('#9be08a', 11, 2, 1, 1); P('#2f6b3c', 1, 4, 12, 1); } },
  'hat-feather': { w: 9, h: 11, sink: 3, draw: P => {
    P('#3a1010', 4, 0, 4, 9); P('#3a1010', 1, 7, 4, 4);
    P('#d6432e', 5, 1, 2, 7); P('#ff7a5e', 5, 1, 1, 5); P('#f3ecdc', 6, 2, 1, 4); P('#9a2a1e', 6, 7, 1, 1);
    P('#e8b84a', 2, 8, 3, 2); P('#fff3b0', 2, 8, 1, 1); } }
};

export function hatTexture(scene, id) {
  const art = HAT_ART[id];
  return art ? paint(scene, 'prog_' + id, art.w, art.h, art.draw) : null;
}

export function glowTexture(scene, key, color, w, h) {
  if (scene.textures.exists(key)) return key;
  const ct = scene.textures.createCanvas(key, w, h);
  const c = ct.getContext();
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, color + 'cc'); g.addColorStop(0.45, color + '55'); g.addColorStop(1, color + '00');
  c.save(); c.scale(1, h / w); c.fillStyle = g; c.fillRect(0, 0, w, w); c.restore();
  ct.refresh();
  return key;
}

const hex = s => parseInt(s.slice(1), 16);

// ---------- dressing a hero in a scene ----------

// Wears the current cosmetics on scene.player. host: { layer, shadows, Z }
// (the World and Hub scenes both have these). Call update() every frame.
export class Dresser {
  constructor(scene, opts = {}) {
    this.S = scene;
    this.opts = opts;
    this.parts = null;
    this.t = 0;
    this.trailT = 0;
    this.lastX = null;
    this.motes = [];
  }

  // Rebuild what is drawn (after a map change or a new outfit).
  build() {
    this.clear();
    const S = this.S, w = worn();
    if (!S.layer || !S.player) return;
    this.layerRef = S.layer;
    this.parts = {};
    this.look = { ...w };
    if (w.aura && PD.cosById[w.aura]) {
      const cols = PD.cosById[w.aura].colors || ['#ffffff'];
      const key = glowTexture(S, 'prog_glow_' + w.aura, cols[0], 34, 14);
      const img = S.add.image(0, 0, key).setBlendMode(Phaser.BlendModes.ADD);
      (S.shadows || S.layer).add(img);
      this.parts.aura = img;
      this.auraCols = cols.map(hex);
    }
    if (w.hat && HAT_ART[w.hat]) {
      const img = S.add.image(0, 0, hatTexture(S, w.hat));
      S.layer.add(img);
      this.parts.hat = img;
    }
    if (this.opts.titleTag && w.title && PD.cosById[w.title]) {
      this.parts.tag = S.add.text(0, 0, PD.cosById[w.title].name, { fontFamily: 'VT323, monospace', fontSize: '12px', color: '#ffd75e' })
        .setOrigin(0.5, 1).setResolution(4).setAlpha(0.9).setScale(1 / (S.layer ? S.layer.scaleX : 1));
      (this.fxLayer() || S.layer).add(this.parts.tag);
    }
  }

  fxLayer() {
    const S = this.S;
    if (!this.fx || !this.fx.scene) { this.fx = S.add.container(0, 0).setDepth(49); }
    return this.fx;
  }

  clear() {
    if (this.parts) Object.values(this.parts).forEach(p => p && p.scene && p.destroy());
    this.parts = null;
    this.motes.forEach(m => m.img.scene && m.img.destroy());
    this.motes = [];
  }

  destroy() { this.clear(); if (this.fx && this.fx.scene) this.fx.destroy(true); }

  update(dt) {
    const S = this.S, p = S.player;
    if (!p || !p.scene || !S.layer) return;
    const w = worn();
    if (S.layer !== this.layerRef || !this.parts || ['aura', 'hat', 'title'].some(k => w[k] !== this.look[k])) this.build();
    this.t += dt;
    // Dye: swap the sheet for its dyed copy, keeping the frame.
    const base = p.texture && p.texture.key;
    if (w.dye && base && /^hero_[a-z]+_8$/.test(base)) {
      const key = dyedSheet(S, base, w.dye);
      if (key) p.setTexture(key, p.frame.name);
    }
    const sheet = base && base.split('__')[0];
    const head = sheet && /^hero_[a-z]+_8$/.test(sheet) ? headTable(S, sheet)[p.frame.name] : null;
    const fw = p.width, fh = p.height;
    const headTop = head ? p.y - fh + (HAT_ART[w.hat] && HAT_ART[w.hat].float ? head.top : head.crown) : p.y - fh + 2;
    let tagTop = head ? p.y - fh + head.top : p.y - fh + 2;
    // The title floats above the hat when the hat sticks up higher than the head.
    if (w.hat && HAT_ART[w.hat]) tagTop = Math.min(tagTop, headTop + HAT_ART[w.hat].sink - HAT_ART[w.hat].h - 1);
    const headX = head ? p.x - fw / 2 + head.cx : p.x;
    const P = this.parts || {};
    if (P.aura) {
      const k = Math.sin(this.t / 420);
      P.aura.setPosition(p.x, p.y - 2).setAlpha(0.65 + 0.2 * k).setScale(1 + 0.06 * k);
      if (Math.random() < dt / 260) this.mote(p.x + Phaser.Math.Between(-8, 8), p.y - Phaser.Math.Between(0, 6), Phaser.Utils.Array.GetRandom(this.auraCols), -14);
    }
    if (P.hat) {
      const art = HAT_ART[w.hat];
      const bottom = headTop + art.sink + (w.hat === 'hat-halo' ? Math.sin(this.t / 300) : 0);
      // Kept just in front of the hero in the draw order: its y is the hero's
      // feet plus a hair, and the origin lifts the picture up onto the head.
      P.hat.setPosition(Math.round(headX), p.y + 0.5).setDisplayOrigin(art.w / 2, art.h + (p.y + 0.5 - Math.round(bottom)));
      P.hat.setFlipX(false);
    }
    if (P.tag) P.tag.setPosition(p.x, tagTop - 3);
    // Trail: marks on the ground while walking.
    if (w.trail && PD.cosById[w.trail]) {
      const moved = this.lastX != null && Math.hypot(p.x - this.lastX, p.y - this.lastY) > 0.2;
      this.trailT -= dt;
      if (moved && this.trailT <= 0) {
        this.trailT = 90;
        const cols = PD.cosById[w.trail].colors.map(hex);
        this.mote(p.x + Phaser.Math.Between(-3, 3), p.y - 1, Phaser.Utils.Array.GetRandom(cols), w.trail === 'trail-pages' ? 0 : -6, w.trail === 'trail-pages' ? 2 : 1, true);
      }
    }
    this.lastX = p.x; this.lastY = p.y;
    // Motes drift and fade.
    if (this.fx && this.fx.scene && S.layer) this.fx.setPosition(S.layer.x, S.layer.y).setScale(S.layer.scaleX);
    this.motes = this.motes.filter(m => {
      m.life -= dt;
      if (m.life <= 0) { m.img.destroy(); return false; }
      m.img.y += m.vy * dt / 1000;
      m.img.setAlpha(Math.min(1, m.life / 400));
      return true;
    });
  }

  mote(x, y, col, vy, size = 1, ground) {
    if (this.motes.length > 40) return;
    const S = this.S;
    const img = S.add.rectangle(x, y, size, size, col);
    if (ground) (S.shadows || S.layer).add(img); else this.fxLayer().add(img);
    this.motes.push({ img, vy, life: ground ? 700 : 900 });
  }
}

// What other players should see (for multiplayer name tags and peers).
export function myLook() {
  const w = progress().worn;
  return { dye: w.dye, aura: w.aura, hat: w.hat, title: w.title && PD.cosById[w.title] ? PD.cosById[w.title].name : null };
}
