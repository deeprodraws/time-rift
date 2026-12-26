// Shared UI helpers: crisp text, buttons, bars.

import { W, H, FONT_BODY, FONT_TITLE } from '../config.js';
import { zoom } from './pixel.js';
import { clamp } from './util.js';
import { sfx } from './sfx.js';

// o: { size, color, title, wrap, align, ox, oy, spacing }
export function txt(scene, x, y, str, o = {}) {
  const style = {
    fontFamily: o.title ? FONT_TITLE : FONT_BODY,
    fontSize: (o.size || (o.title ? 8 : 16)) + 'px',
    color: o.color || '#ffffff',
    align: o.align || 'left'
  };
  if (o.wrap) style.wordWrap = { width: o.wrap };
  const t = scene.add.text(x, y, str, style).setOrigin(o.ox ?? 0, o.oy ?? 0);
  t.setResolution(zoom);
  if (o.spacing != null) t.setLineSpacing(o.spacing);
  return t;
}

// A chapter title in parts. "Chapter 22: Descent into the Abyss: World War I and the
// Crisis of the European Global Order" gives num 22, main "Descent into the Abyss" and
// rest "World War I and the Crisis of the European Global Order". Titles without a
// chapter number ("Unit 3: Land-Based Empires") stay whole.
export function titleParts(title = '') {
  const m = /^\s*chapter\s+(\d+)\s*[:.\-]?\s*/i.exec(title);
  const name = m ? title.slice(m[0].length) || title : title;
  const k = m ? name.indexOf(': ') : -1;
  return { num: m ? +m[1] : null, name, main: k > 0 ? name.slice(0, k) : name, rest: k > 0 ? name.slice(k + 2) : '' };
}

// The short heading for a chapter: "Chapter 22: Descent into the Abyss".
export function chapterHeading(title = '') {
  const p = titleParts(title);
  return p.num != null ? `Chapter ${p.num}: ${p.main}` : p.name;
}

export function button(scene, x, y, w, h, label, onClick, o = {}) {
  const fill = o.fill ?? 0x1a1430;
  const c = scene.add.container(x, y);
  const r = scene.add.rectangle(0, 0, w, h, fill).setOrigin(0).setStrokeStyle(1, o.stroke ?? 0xffffff);
  const t = txt(scene, Math.round(w / 2), Math.round(h / 2), label, { ox: 0.5, oy: 0.5, size: o.size, color: o.color, title: o.title });
  // A label never leaves its button: it shrinks until it fits, here and
  // whenever the text is changed later.
  const base = o.size || (o.title ? 8 : 16);
  const fit = () => {
    let size = base;
    t.setFontSize(size);
    while (t.width > w - 8 && size > 8) t.setFontSize(--size);
  };
  fit();
  const setText = t.setText.bind(t);
  t.setText = v => { setText(v); fit(); return t; };
  c.add([r, t]);
  r.setInteractive({ useHandCursor: true })
    .on('pointerover', () => r.setFillStyle(o.hover ?? 0x3a2d6a))
    .on('pointerout', () => r.setFillStyle(fill))
    // o.sound: null when onClick plays its own (a transition), so two never stack.
    .on('pointerover', () => sfx.playAt('hover', 1))
    .on('pointerdown', () => { sfx.play(o.sound === undefined ? 'select' : o.sound); onClick(); });
  c.rect = r;
  c.label = t;
  return c;
}

// The bottom hint line. A long one gets smaller, then wraps upward onto a second
// line, so it never runs off the screen or under the button at the right.
export function fitHint(scene, t, btn) {
  t.setOrigin(0, 1).setY(H);
  let last, two = false;
  const fit = () => {
    if (!t.active) return;
    if (t.text !== last) {
      last = t.text;
      const max = btn.x - btn.width - t.x - 8;
      t.setWordWrapWidth(null).setBackgroundColor(null).setFontSize(16);
      if (t.width > max) t.setFontSize(13);
      two = t.width > max;
      if (two) t.setWordWrapWidth(max).setBackgroundColor('#000000d0');
    }
    t.setVisible(!(two && scene.dialog && scene.dialog.active));   // the talk box sits just above
  };
  scene.events.on('prerender', fit);
  scene.events.once('shutdown', () => scene.events.off('prerender', fit));
}

export class Bar {
  constructor(scene, x, y, w, h, color, bg = 0x241c3d) {
    this.back = scene.add.rectangle(x, y, w, h, bg).setOrigin(0);
    this.fill = scene.add.rectangle(x, y, w, h, color).setOrigin(0);
    this.frame = scene.add.rectangle(x, y, w, h).setOrigin(0).setStrokeStyle(1, 0xffffff);
    this.parts = [this.back, this.fill, this.frame];
  }
  set(frac) { this.fill.scaleX = clamp(frac, 0, 1); return this; }
  setColor(c) { this.fill.setFillStyle(c); return this; }
  setDepth(d) { this.parts.forEach(p => p.setDepth(d)); return this; }
}

// A handful of 2x2 squares flying outward. Cheap enough for a Chromebook.
export function burst(scene, x, y, color, n = 8, dist = 34) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = dist * (0.5 + Math.random() * 0.5);
    const p = scene.add.rectangle(x, y, 2, 2, color).setDepth(60);
    scene.tweens.add({
      targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0,
      duration: 350 + Math.random() * 200, onComplete: () => p.destroy()
    });
  }
}

// A message over the play field. It pops up, holds still long enough to read
// (longer for longer text), then fades. It has a dark outline, stays on screen,
// and takes the place of any older message it would cover.
// Damage numbers and other tiny marks just drift up and go (o.quick).
// o also takes into (a container to draw in) and the txt() options.
export function floatText(scene, x, y, str, color = '#ffffff', o = {}) {
  str = String(str);
  const quick = o.quick ?? /^([+-]?\d+|!)$/.test(str);
  const t = txt(scene, x, y, str, { ox: 0.5, oy: 0.5, color, wrap: 300, align: 'center', ...o });
  t.setStroke('#120a18', 3);
  if (o.into) o.into.add(t);
  // above darkness and arrows (messages stay under the dialogue box)
  t.setDepth(quick ? 280 : 290);

  // keep all of it on screen, below the top bar
  const halfW = t.width / 2, halfH = t.height / 2;
  const cx = Math.round(clamp(x, halfW + 4, W - halfW - 4));
  let cy = Math.round(clamp(y, halfH + 22, H - halfH - 4));

  if (quick) {
    t.setPosition(cx, cy);
    scene.tweens.add({ targets: t, y: cy - 16, alpha: 0, duration: 800, ease: 'Quad.easeOut', onComplete: () => t.destroy() });
    return t;
  }

  const now = scene.time.now;
  const list = (scene.floats || []).filter(m => m.t.active);
  const drop = m => { scene.tweens.killTweensOf(m.t); m.t.destroy(); };
  const covers = m => Math.abs(cx - m.x) < halfW + m.halfW && Math.abs(cy - m.y) < halfH + m.halfH;
  const keep = [];
  list.forEach(m => {
    if (m.str === str || (covers(m) && m.born !== now)) drop(m);
    else keep.push(m);
  });
  // lines sent in the same moment sit one above the other instead
  keep.filter(m => m.born === now).forEach(m => {
    if (covers(m)) cy = Math.round(m.y - m.halfH - halfH >= halfH + 22 ? m.y - m.halfH - halfH : m.y + m.halfH + halfH);
  });
  keep.push({ t, str, born: now, x: cx, y: cy, halfW, halfH });
  scene.floats = keep;

  const hold = clamp(1200 + str.length * 60, 2200, 4000);
  t.setPosition(cx, cy + 6);
  scene.tweens.add({ targets: t, y: cy, duration: 140, ease: 'Quad.easeOut' });
  scene.tweens.add({ targets: t, alpha: 0, delay: hold, duration: 400, onComplete: () => t.destroy() });
  return t;
}

// A good looking board for a panel: a shaded dark-violet card with a golden
// double frame, corner gems and a ribbon for the title. Drawn into `root`.
export function drawBoard(scene, root, x, y, w, h, title) {
  const key = `board_${w}x${h}`;
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2c2150'); g.addColorStop(0.5, '#1c1636'); g.addColorStop(1, '#100c20');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.035)';   // a faint woven pattern
    for (let yy = 0; yy < h; yy += 4) for (let xx = (yy / 4) % 2 ? 2 : 0; xx < w; xx += 4) c.fillRect(xx, yy, 1, 1);
    const v = c.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.62);   // dark corners
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
    c.fillStyle = v; c.fillRect(0, 0, w, h);
    t.refresh();
  }
  root.add(scene.add.rectangle(x + 3, y + 3, w, h, 0x000000, 0.5).setOrigin(0));
  root.add(scene.add.image(x, y, key).setOrigin(0));
  root.add(scene.add.rectangle(x, y, w, h).setOrigin(0).setStrokeStyle(2, 0xe8b84a).setFillStyle());
  root.add(scene.add.rectangle(x + 5, y + 5, w - 10, h - 10).setOrigin(0).setStrokeStyle(1, 0x7a5fc0).setFillStyle());
  [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]].forEach(([gx, gy]) => {
    root.add(scene.add.rectangle(gx, gy, 7, 7, 0xffd75e).setAngle(45).setStrokeStyle(1, 0x6a4a10));
  });
  if (title !== undefined) {
    root.add(scene.add.rectangle(x + w / 2, y + 14, 230, 17, 0x3a2a60).setStrokeStyle(1, 0xe8b84a));
    root.add(scene.add.rectangle(x + w / 2, y + 7, 226, 2, 0x6a52a8));
  }
}

// For a line of text that several parts of the game write over each other every frame:
// only the last wording of a frame is drawn, and only when it changed. Drawing text is slow.
export function drawOnce(scene, t) {
  let drawn = t.text;
  t.setText = v => { t._text = v == null ? '' : String(v); return t; };
  const flush = () => { if (t.scene && t._text !== drawn) { drawn = t._text; t.updateText(); } };
  scene.events.on('postupdate', flush);
  t.once('destroy', () => scene.events.off('postupdate', flush));
  return t;
}
