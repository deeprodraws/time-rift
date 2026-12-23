// Rift Anchors: two or three standing stones in every big outdoor area. Walk up to one
// to wake it. SPACE at a woken stone opens the map and takes you to any other woken one.
import { W, H } from '../../config.js';
import { txt, burst, floatText } from '../ui.js';
import { sfx } from '../sfx.js';

const TILE = 16, WAKE = 16;
export const REACH = 20;
const mid = (tx, ty) => ({ x: tx * TILE + 8, y: ty * TILE + 14 });

function textures(S) {
  if (S.textures.exists('anchor_on')) return;
  for (const on of [false, true]) {
    const t = S.textures.createCanvas(on ? 'anchor_on' : 'anchor_off', 18, 28), c = t.getContext();
    const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const O = '#1c1430';
    // two worn steps
    R(O, 1, 21, 16, 7); R('#5c5670', 2, 24, 14, 3); R('#7d7692', 2, 24, 14, 1); R('#6d6682', 4, 22, 10, 2); R('#938ca8', 4, 22, 10, 1);
    // a tapering stone, lit from the left
    R(O, 5, 2, 8, 20); R(O, 4, 8, 10, 14); R(O, 6, 1, 6, 1); R(O, 7, 0, 4, 1);
    R('#6d6682', 6, 3, 6, 5); R('#6d6682', 5, 8, 8, 14); R('#6d6682', 7, 1, 4, 2);
    R('#a29bb6', 6, 3, 1, 5); R('#a29bb6', 5, 8, 1, 13); R('#b9b2ca', 7, 1, 2, 1);
    R('#4b4560', 11, 3, 1, 5); R('#4b4560', 12, 8, 1, 14); R('#4b4560', 11, 14, 1, 7);
    // the hourglass rune
    const g = on ? '#8df6ff' : '#3d3752', m = on ? '#e8feff' : '#3d3752';
    R(g, 7, 7, 5, 1); R(g, 8, 8, 3, 1); R(m, 9, 9, 1, 3); R(g, 8, 12, 3, 1); R(g, 7, 13, 5, 1);
    R(on ? '#46c8e8' : '#3d3752', 8, 17, 3, 1);
    t.refresh();
  }
}

// Every tile the hero can walk to from where he stands, with its distance.
function reachable(S) {
  const from = [Math.floor(S.px / TILE), Math.floor((S.py - 3) / TILE)], seen = new Map([[from.join(), 0]]), q = [from];
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i], d = seen.get(x + ',' + y);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny, m = mid(nx, ny);
      if (seen.has(k) || !S.free(m.x, m.y) || (S.area.exits && S.area.exits[S.rows[ny] && S.rows[ny][nx]])) continue;
      seen.set(k, d + 1); q.push([nx, ny]);
    }
  }
  return q.map(([tx, ty]) => ({ tx, ty, d: seen.get(tx + ',' + ty), ...mid(tx, ty) }));
}

// Open spots with nothing standing on them or in front of them, kept `gap` px from people and exits.
export function openSpots(S, gap = 30) {
  const all = reachable(S), can = new Set(all.map(t => t.tx + ',' + t.ty)), boxes = [];
  const skip = new Set([S.ground, S.shadows, S.player, S.through, ...(S.clouds || []).map(c => c.img), ...(S.birds || []).map(b => b.img)]);
  for (const l of [S.layer, S.topLayer]) for (const o of l.list) {
    if (skip.has(o) || o.type !== 'Image' || o.displayWidth > 260) continue;
    const x = o.x - o.displayOriginX * o.scaleX, y = o.y - o.displayOriginY * o.scaleY;
    boxes.push([x - 9, y - 2, x + o.displayWidth + 9, y + o.displayHeight + 14]);
  }
  const keep = [...S.npcs, ...S.items, ...S.shards, ...Object.values(S.exits).flat(), ...(S.gate ? [S.gate] : []), ...(S.plaques || [])];
  return all.filter(t => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!can.has((t.tx + dx) + ',' + (t.ty + dy))) return false;
    return !keep.some(k => Math.hypot(k.x - t.x, k.y - t.y) < gap) && !boxes.some(b => t.x > b[0] && t.x < b[2] && t.y > b[1] && t.y < b[3]);
  });
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (list, p) => list.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a));

// The first stone stands near the start, the others near the people farthest from any stone.
function choose(S, spots) {
  const want = S.map.cols >= 40 ? 3 : 2, got = [];
  let home = { x: S.px, y: S.py };
  S.rows.forEach((r, ty) => { const tx = r.indexOf('@'); if (tx >= 0) home = mid(tx, ty); });
  const places = [...S.npcs, ...(S.gate ? [S.gate] : []), ...S.shards, ...Object.values(S.exits).flat()];
  let next = home;
  while (got.length < want && spots.length) {
    const s = nearest(spots, next);
    got.push({ x: s.x, y: s.y, on: 0 });
    spots = spots.filter(t => got.every(g => dist(g, t) > 150));
    if (!places.length || !spots.length) break;
    // only people a stone could really stand next to
    const served = places.filter(p => dist(nearest(spots, p), p) < 90);
    if (!served.length) break;
    next = served.reduce((a, b) => (dist(nearest(got, b), b) > dist(nearest(got, a), a) ? b : a));
  }
  return got.length > 1 ? got : [];
}

export class Anchors {
  constructor(S) { this.S = S; this.list = []; }

  // A new area: remembered stones, or choose where they stand the first time.
  build() {
    const S = this.S, all = S.state.anchors = S.state.anchors || {}, id = S.state.area;
    this.list = [];
    if (S.indoor || S.map.cols < 30) return;
    textures(S);
    if (!all[id]) all[id] = choose(S, openSpots(S));
    this.list = all[id].map(a => {
      const v = { a, x: a.x, y: a.y };
      v.glow = S.add.image(a.x, a.y - 14, 'glow').setVisible(!!a.on);
      v.img = S.add.image(a.x, a.y + 2, a.on ? 'anchor_on' : 'anchor_off').setOrigin(0.5, 1);
      v.img.zy = v.img.sortY = a.y - 3;
      S.shadow(a.x, a.y);
      S.shadows.add(v.glow);
      S.layer.add(v.img);
      return v;
    });
  }

  awake() { return this.list.filter(v => v.a.on); }
  here() { return this.list.find(v => v.a.on && this.S.near(v, REACH)); }

  update(time) {
    const S = this.S;
    for (const v of this.list) {
      if (v.a.on) v.glow.setAlpha(0.55 + 0.3 * Math.sin(time / 420 + v.x));
      else if (S.near(v, WAKE)) this.wake(v);
    }
  }

  wake(v) {
    const S = this.S;
    v.a.on = 1;
    v.img.setTexture('anchor_on'); v.glow.setVisible(true);
    sfx.play('find');
    burst(S, S.sx(v.x), S.sy(v.y - 14), 0x8df6ff, 12, 30);
    const n = this.awake().length;
    floatText(S, S.sx(v.x), S.sy(v.y - 34), `Rift Anchor awake ${n}/${this.list.length}`, '#8df6ff');
    if (!S.state.told?.anchor) {
      S.state.told = { ...S.state.told, anchor: 1 };
      S.dialog.say([{ name: 'Rift Anchor', text: 'The stone hums and lights up. Wake another one in this place, then press SPACE at either to jump between them.' }]);
    }
    S.save();
  }

  // The map with every woken stone on it.
  open(from, go) {
    const S = this.S, awake = this.awake(), root = S.panel('Rift Anchors');
    const mw = S.map.width, mh = S.map.height, k = Math.min(350 / mw, 142 / mh);
    const x0 = Math.round((W - mw * k) / 2), y0 = 54;
    root.add(S.add.rectangle(x0 - 2, y0 - 2, mw * k + 4, mh * k + 4, 0x0d0a12).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
    root.add(S.add.image(x0, y0, S.groundKey).setOrigin(0).setScale(k));
    if (S.textures.exists(S.groundKey + '_top')) root.add(S.add.image(x0, y0, S.groundKey + '_top').setOrigin(0).setScale(k));
    let sel = awake.findIndex(v => v !== from), done = false;
    const pins = this.list.map(v => {
      const x = x0 + v.x * k, y = y0 + v.y * k, i = awake.indexOf(v);
      const ring = S.add.circle(x, y - 4, 10).setStrokeStyle(2, 0xffd75e).setVisible(false);
      const img = S.add.image(x, y + 4, v.a.on ? 'anchor_on' : 'anchor_off').setOrigin(0.5, 1).setAlpha(v.a.on ? 1 : 0.6);
      root.add([ring, img]);
      if (v === from) root.add(txt(S, x, y + 2, 'You', { ox: 0.5, color: '#ffffff' }).setStroke('#0d0a12', 3));
      if (i >= 0 && v !== from) img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { sel = i; jump(); });
      return { v, ring };
    });
    const show = () => pins.forEach(p => p.ring.setVisible(p.v === awake[sel]));
    root.add(txt(S, W / 2, H - 46, awake.length > 2 ? 'LEFT / RIGHT: choose    SPACE: go    ESC: close' : 'SPACE: go    ESC: close', { ox: 0.5, color: '#ffffff' }));
    const move = d => { do sel = (sel + d + awake.length) % awake.length; while (awake[sel] === from); sfx.play('select'); show(); };
    const close = () => { if (done) return; done = true; S.input.keyboard.off('keydown', press); if (S.overlay === root) S.closeOverlay(); };
    const jump = () => { if (done) return; const to = awake[sel]; close(); go(to); };
    const press = ev => {
      if (performance.now() - opened < 120) return;      // the same press that opened it
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'ArrowUp') move(-1);
      else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'ArrowDown') move(1);
      else if (ev.key === ' ' || ev.key === 'Enter') jump();
      else if (ev.key === 'Escape') close();
    };
    const opened = performance.now();
    S.input.keyboard.on('keydown', press);
    show();
  }
}
