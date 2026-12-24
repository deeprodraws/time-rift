// Rift Anchors: two or three standing stones in every big outdoor area. Walk up to one
// to wake it. SPACE at a woken stone opens the map and takes you to any other woken one,
// here or in another era of the chapter you have been to (eras.js).
import { W, H } from '../../config.js';
import { txt, burst } from '../ui.js';
import { sfx } from '../sfx.js';
import { Notice } from './notice.js';
import { eraList, landings, eraPicture, canLeaveEra } from './eras.js';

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
  constructor(S) { this.S = S; this.list = []; this.sign = new Notice(S); }

  // A new area: remembered stones, or choose where they stand the first time.
  build() {
    const S = this.S, all = S.state.anchors = S.state.anchors || {}, id = S.state.area;
    this.list = [];
    this.farAt = 0; this.far = false;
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

  notice(hidden) { this.sign.update(this.list, this.here(), hidden, this.far); }

  wakeAll() { for (const v of this.list) { v.a.on = 1; v.img.setTexture('anchor_on'); v.glow.setVisible(true); } }

  awake() { return this.list.filter(v => v.a.on); }
  here() { return this.list.find(v => v.a.on && this.S.near(v, REACH)); }

  update(time) {
    const S = this.S;
    if (this.list.length && time > this.farAt) { this.farAt = time + 500; this.far = canLeaveEra(S); }   // another era to go to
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
    S.state.told = { ...S.state.told, anchor: 1 };
    this.sign.hold(v, 4500);
    S.save();
  }

  // The map: the eras of this chapter down the left, and the stones of the chosen one.
  // go(era id or null for this one, where to land)
  open(from, go) {
    const S = this.S, root = S.panel('Rift Anchors'), layer = S.layer, opened = performance.now();
    let eras = eraList(S), done = false, stops = [], sel = 0, view = null, names = null, timer = null;
    const wide = !eras.length, box = wide ? { x: 65, y: 54, w: 350, h: 142 } : { x: 200, y: 52, w: 232, h: 150 };
    const others = this.awake().filter(v => v !== from);
    let era = eras.findIndex(e => e.here);
    if (!others.length) { const i = eras.findIndex(e => e.known && !e.here); if (i >= 0) era = i; }
    const here = () => wide || eras[era].here;

    const showEras = () => {
      if (wide) return;
      if (names) names.destroy(true);
      names = S.add.container(0, 0); root.add(names);
      const step = Math.min(28, Math.floor(168 / eras.length));
      eras.forEach((e, i) => {
        const y = 50 + i * step, on = i === era, bar = S.add.rectangle(48, y, 146, step - 2, on ? 0x2a4a78 : 0x0d0a12, on ? 0.95 : 0.4).setOrigin(0).setStrokeStyle(1, on ? 0xffd75e : 0x4b4560);
        if (e.known) bar.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (era !== i) { era = i; sfx.play('select'); show(); } });
        names.addAt(bar, i);                             // under every line of text
        const top = txt(S, 53, y - 2, e.known ? e.place : '???', { color: e.known ? '#f3ecdc' : '#6d6682' });
        if (top.width > 137) top.setScale(137 / top.width, 1);
        names.add(top);
        if (!e.known) return;
        const who = e.friends.map(n => String(n).slice(0, 8)).join(', ');
        const low = txt(S, 53, y + 9, e.here ? 'You are here' : e.when, { color: e.here ? '#ffd75e' : '#a99fc4' });
        names.add(low);
        if (who) {
          const t = txt(S, 190, y + 9, who, { ox: 1, color: '#7df0ff' }), room = 133 - low.width;
          if (t.width > room) t.setScale(Math.max(0.6, room / t.width), 1);
          names.add(t);
        }
      });
    };
    const mark = () => view.pins.forEach((p, i) => p.setVisible(i === sel));
    const show = () => {
      showEras();
      if (view) view.destroy(true);
      view = S.add.container(0, 0); root.add(view); view.pins = [];
      const id = here() ? S.state.area : eras[era].id, rows = S.world.areas[id].map;
      const mw = here() ? S.map.width : Math.max(...rows.map(r => r.length)) * TILE, mh = here() ? S.map.height : rows.length * TILE;
      const k = Math.min(box.w / mw, box.h / mh), x0 = Math.round(box.x + (box.w - mw * k) / 2), y0 = Math.round(box.y + (box.h - mh * k) / 2);
      view.add(S.add.rectangle(x0 - 2, y0 - 2, mw * k + 4, mh * k + 4, 0x0d0a12).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
      if (here()) for (const g of [S.groundKey, S.groundKey + '_top']) { if (S.textures.exists(g)) view.add(S.add.image(x0, y0, g).setOrigin(0).setScale(k)); }
      else view.add(S.add.image(x0, y0, eraPicture(S, id)).setOrigin(0).setDisplaySize(mw * k, mh * k));
      stops = here() ? others : landings(S, id);
      const asleep = here() ? this.list.filter(v => !v.a.on) : ((S.state.anchors || {})[id] || []).filter(a => !a.on);
      for (const v of asleep) view.add(S.add.image(x0 + v.x * k, y0 + v.y * k + 4, 'anchor_off').setOrigin(0.5, 1).setAlpha(0.6));
      if (here()) {
        const x = x0 + from.x * k, y = y0 + from.y * k;
        view.add(S.add.image(x, y + 4, 'anchor_on').setOrigin(0.5, 1));
        view.add(txt(S, x, y + 2, 'You', { ox: 0.5, color: '#ffffff' }).setStroke('#0d0a12', 3));
      }
      sel = 0;
      stops.forEach((v, i) => {
        const x = Math.min(x0 + mw * k - 8, Math.max(x0 + 8, x0 + v.x * k)), y = Math.max(y0 + 16, y0 + v.y * k);
        const ring = S.add.circle(x, y - 4, 10).setStrokeStyle(2, 0xffd75e), img = v.a
          ? S.add.image(x, y + 4, 'anchor_on').setOrigin(0.5, 1)
          : S.add.triangle(x, y - 4, 0, 0, 10, 0, 5, 8, 0x7df0ff).setStrokeStyle(1, 0x0d0a12);      // no stone awake: the way in
        img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { sel = i; jump(); });
        view.add([ring, img]); view.pins.push(ring);
      });
      mark();
      const keys = [eras.filter(e => e.known).length > 1 && 'UP / DOWN: era', stops.length > 1 && 'LEFT / RIGHT: stone', stops.length ? 'SPACE: go' : 'Only one stone is awake here', 'ESC: close'].filter(Boolean);
      const line = txt(S, W / 2, H - 46, keys.join('    '), { ox: 0.5, color: '#ffffff' });
      view.add(line);
    };
    const move = d => { if (stops.length < 2) return; sel = (sel + d + stops.length) % stops.length; sfx.play('select'); mark(); };
    const turn = d => {
      if (!eras.some((e, i) => e.known && i !== era)) return;
      do era = (era + d + eras.length) % eras.length; while (!eras[era].known);
      sfx.play('select'); show();
    };
    const close = () => { if (done) return; done = true; S.input.keyboard.off('keydown', press); if (timer) timer.remove(); if (S.overlay === root) S.closeOverlay(); };
    const jump = () => {
      if (done) return;
      const to = stops[sel];
      if (!to) { sfx.play('talk'); return; }
      const id = here() ? null : eras[era].id;
      close();
      if (S.layer === layer) go(id, to);          // the host may have started everyone over meanwhile
    };
    const press = ev => {
      if (performance.now() - opened < 120) return;      // the same press that opened it
      const key = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (key === 'ArrowLeft' || key === 'a') move(-1);
      else if (key === 'ArrowRight' || key === 'd') move(1);
      else if (key === 'ArrowUp' || key === 'w') turn(-1);
      else if (key === 'ArrowDown' || key === 's') turn(1);
      else if (key === ' ' || key === 'Enter') jump();
      else if (key === 'Escape') close();
    };
    S.input.keyboard.on('keydown', press);
    root.once('destroy', () => { done = true; S.input.keyboard.off('keydown', press); if (timer) timer.remove(); });
    show();
    // Friends keep moving while you read, and may reach a new era.
    if (S.peers) timer = S.time.addEvent({ delay: 700, loop: true, callback: () => {
      const now = eraList(S);
      if (now.length === eras.length && JSON.stringify(now) !== JSON.stringify(eras)) { eras = now; showEras(); }
    } });
  }
}
