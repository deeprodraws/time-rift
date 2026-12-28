// The two progression screens: the Historical Codex (an open old book) and
// Achievements. Each one works in any scene (the world, Rift Island, the tavern):
// it draws its own overlay and, when the scene keeps an `overlay` (World and
// Hub do), registers there so the player cannot walk while it is open.
//
// Entry point for other scenes, such as the tavern's Codex corner:
//   import { openCodex } from '../progress/index.js';
//   openCodex(this);                       // or openCodex(this, { chapter: 'ch6' })
import { W, H } from '../config.js';
import { txt } from '../core/ui.js';
import { UNITS } from '../core/islands.js';
import { sfx } from '../core/sfx.js';
import { PD, loadProgressData } from './data.js';
import { progress } from './store.js';
import * as E from './engine.js';
import { BOOK, bookTex, emblemTex, sealTex, ribbonTex } from './art.js';
import { keeperTex } from './keeper.js';

const INK = '#3a2414', FADED = '#7a6440', RED = '#8e2a2a', BLUE = '#2f4f7a';
const TYPE = { person: 'Person', event: 'Event', concept: 'Idea', artifact: 'Artifact', place: 'Place' };
const TYPEINK = { person: 0x9a5a1e, event: 0x2f5f7a, concept: 0x6a3f7a, artifact: 0x8a6a1e, place: 0x3f6b3a };

// "Chapter 6: Europe in the Mongol Era" -> "Europe in the Mongol Era"
const shortTitle = c => String(c.title).replace(/^Chapter\s+\d+\s*:\s*/i, '');
const unitName = n => (UNITS[n - 1] ? UNITS[n - 1].name.replace('\n', ' ') : '');

// The ribbons hang off the right edge of the book.
const TABX = BOOK.cover[0] + BOOK.cover[2] - 4;

// ---------- the open book, in any scene ----------

function sheet(scene) {
  // Close whatever panel the scene had open (the Hub menu, the journal).
  if (scene.overlay && !scene.overlay.isProgress && scene.closeOverlay) scene.closeOverlay();
  const root = scene.add.container(0, 0).setDepth(400);
  root.isProgress = true;
  root.add(scene.add.rectangle(0, 0, W, H, 0x000000, 0.8).setOrigin(0).setInteractive());
  root.add(scene.add.image(0, 0, bookTex(scene)).setOrigin(0));
  const body = scene.add.container(0, 0);
  root.add(body);
  let closed = false;
  sfx.play('book');
  const close = () => {
    if (closed) return;
    closed = true;
    sfx.play('bookClose');
    scene.input.keyboard.off('keydown', onKey);
    if (scene.overlay === root && scene.closeOverlay) scene.closeOverlay();
    else root.destroy(true);
  };
  // Closed a moment later, so the scene's own ESC key (open the menu) sees
  // this screen still open and leaves it alone.
  const onKey = ev => {
    const esc = ev.key === 'Escape';
    if (esc && root.onBack && root.onBack()) return;
    if (esc || ev.key === 'c' || ev.key === 'C') scene.time.delayedCall(0, close);
    else if (root.onKey) root.onKey(ev);
  };
  // Added a moment later, so the key press that opened the book does not also turn it.
  scene.time.delayedCall(0, () => { if (!closed) scene.input.keyboard.on('keydown', onKey); });
  root.on('destroy', () => { closed = true; scene.input.keyboard.off('keydown', onKey); });
  if ('overlay' in scene || scene.panel) scene.overlay = root;
  root.close = close;
  // Rebuild the inside without flicker.
  root.redraw = fn => { body.removeAll(true); fn(body); };
  return root;
}

// Text on parchment, and text that does something when clicked.
function pens(scene) {
  const ink = (x, y, s, o = {}) => txt(scene, x, y, s, { size: 16, color: INK, ...o });
  const clickable = (t, fn) => {
    const base = t.style.color;
    t.setInteractive({ useHandCursor: true })
      .on('pointerover', () => t.setColor(RED))
      .on('pointerout', () => t.setColor(base))
      .on('pointerdown', () => { sfx.play('select'); fn(); });
    return t;
  };
  // Splits things into pages that fit "room" pixels, measured with make(item).
  const paginate = (items, room, make) => {
    const pages = [[]];
    let used = 0;
    items.forEach(it => {
      const h = make(it);
      if (used + h > room && pages[pages.length - 1].length) { pages.push([]); used = 0; }
      pages[pages.length - 1].push(it);
      used += h;
    });
    return pages;
  };
  const measure = (s, o) => { const t = ink(0, 0, s, o); const h = t.height; t.destroy(); return h; };
  // The tab above the book that shuts it.
  const closeTab = (b, root) => {
    const r = scene.add.image(TABX, 14, ribbonTex(scene, '#2a140a', false)).setOrigin(0);
    r.setInteractive({ useHandCursor: true }).on('pointerdown', () => root.close());
    b.add(r);
    b.add(txt(scene, TABX + 9, 24, 'X', { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#e8c070' }));
  };
  return { ink, clickable, paginate, measure, closeTab };
}

const ready = (scene, fn) => {
  if (PD.ready) { fn(); return; }
  // The first time the data takes a moment (slow school wifi): say so, and say it if it fails.
  if (scene.codexLoading) return;
  const note = txt(scene, W / 2, H / 2, 'Opening the Codex...', { ox: 0.5, oy: 0.5, color: '#ffd75e' }).setDepth(500);
  scene.codexLoading = note;
  const done = () => { scene.codexLoading = null; if (note.scene) note.destroy(); };
  loadProgressData().then(() => { done(); if (scene.sys.isActive()) fn(); }).catch(() => {
    note.setText('The Codex would not load. Try again.');
    scene.time.delayedCall(2000, done);
  });
};

// ---------- the Historical Codex ----------

// The one way in: the Memory Tree, the hub menu and the C key all call this.
// opts: { chapter } opens on that chapter, { entry } opens that entry.
export function openCodex(scene, opts = {}) {
  if (scene.overlay && scene.overlay.isProgress) return;
  ready(scene, () => drawCodex(scene, opts));
}

function drawCodex(scene, opts) {
  const root = sheet(scene);
  const { ink, clickable, paginate, measure, closeTab } = pens(scene);
  const [LX, LY, LW, LH] = BOOK.left, [RX] = BOOK.right;
  const bottom = LY + LH;
  const shelf = PD.shelf;
  if (!shelf.length) { root.redraw(b => b.add(ink(LX + 16, LY + 20, 'This book is empty.'))); return; }

  const st = { ch: shelf[0].id, pick: null, page: 0, read: false, follow: true };
  if (opts.entry && PD.entries[opts.entry]) { st.ch = PD.entries[opts.entry].chapter; st.pick = opts.entry; st.read = true; }
  else if (shelf.some(c => c.id === opts.chapter)) st.ch = opts.chapter;
  else {
    // Open on the chapter with the newest find.
    let newest = 0;
    st.ch = PD.order[0] || st.ch;
    Object.entries(progress().codex).forEach(([id, t]) => { const e = PD.entries[id]; if (e && t > newest) { newest = t; st.ch = e.chapter; } });
  }

  const meta = () => shelf.find(c => c.id === st.ch);
  // Found pages first, then the ones still missing.
  const list = () => {
    const all = PD.chapters[st.ch] ? PD.chapters[st.ch].entries : [];
    return [...all.filter(e => E.hasEntry(e.id)), ...all.filter(e => !E.hasEntry(e.id))];
  };
  const go = id => { st.ch = id; st.pick = null; st.page = 0; draw(); };
  const read = id => { st.pick = id; st.read = true; st.follow = true; sfx.play('select'); draw(); };
  const rowText = e => (E.hasEntry(e.id) ? e.name : 'Missing: ' + (e.hint || 'not found yet'));
  const rowStyle = e => (E.hasEntry(e.id) ? { size: 16, wrap: LW - 34, spacing: -5 } : { size: 14, wrap: LW - 34, spacing: -3 });

  // The book open at a chapter: the unit's chapters left, its pages right.
  const drawShelf = b => {
    const m = meta(), ch = PD.chapters[st.ch];
    UNITS.forEach((u, i) => {
      const on = u.n === m.unit, y = 40 + i * 24;
      const r = scene.add.image(TABX, y, ribbonTex(scene, u.color, on)).setOrigin(0);
      r.setInteractive({ useHandCursor: true }).on('pointerdown', () => { const c = shelf.find(k => k.unit === u.n); if (c) { sfx.play('select'); go(c.id); } });
      b.add(r);
      b.add(txt(scene, TABX + (on ? 11 : 9), y + 10, String(u.n), { title: true, size: 8, ox: 0.5, oy: 0.5, color: on ? '#ffffff' : '#f3e6c8' }));
    });

    let y = LY + 6;
    const head = ink(LX + LW / 2, y, `Unit ${m.unit}: ${unitName(m.unit)}`, { size: 16, color: RED, ox: 0.5, align: 'center', wrap: LW - 16, spacing: -4 });
    b.add(head);
    y += head.height + 2;
    shelf.filter(c => c.unit === m.unit).forEach(c => {
      const written = PD.chapters[c.id], on = c.id === st.ch;
      const count = written ? `${E.chapterFound(c.id)}/${written.entries.length}` : '-';
      const t = ink(LX + 30, y, shortTitle(c).split(':')[0], { size: 14, wrap: LW - 76, spacing: -3, color: on ? RED : written ? INK : FADED });
      if (on) b.add(scene.add.rectangle(LX + 6, y - 1, LW - 12, t.height + 2).setOrigin(0).setStrokeStyle(1, 0x8e2a2a));
      b.add(ink(LX + 10, y, String(c.number), { size: 14, color: on ? RED : FADED }));
      b.add(clickable(t, () => go(c.id)));
      b.add(ink(LX + LW - 10, y, count, { size: 14, ox: 1, color: FADED }));
      y += t.height + 3;
    });
    b.add(clickable(ink(LX + LW / 2, bottom - 20, "Keeper's deeds (achievements) >", { size: 14, ox: 0.5, color: BLUE }),
      () => { root.close(); scene.time.delayedCall(0, () => openAchievements(scene)); }));

    let ry = LY + 6;
    const title = ink(RX + 12, ry, shortTitle(m), { size: 16, color: RED, wrap: LW - 40, spacing: -4 });
    b.add(title);
    ry += title.height + 1;
    if (!ch) {
      b.add(ink(RX + 12, ry + 10, 'These pages are lost. Nothing is written here yet.', { wrap: LW - 24, color: FADED }));
      return;
    }
    const found = E.chapterFound(st.ch), total = ch.entries.length, full = total && found === total;
    if (full) b.add(scene.add.image(RX + LW - 16, LY + 14, sealTex(scene)).setAngle(-12));
    const sum = ink(RX + 12, ry, full ? 'Every page found' : `${found} of ${total} pages found`, { size: 14, color: FADED });
    b.add(sum);
    ry += sum.height + 3;
    b.add(scene.add.rectangle(RX + 12, ry - 2, LW - 24, 1, 0x7a5230, 0.6).setOrigin(0));
    const items = list();
    const pages = paginate(items, bottom - 22 - ry, e => measure(rowText(e), rowStyle(e)) - 1);
    if (!items.some(e => e.id === st.pick)) st.pick = items.length ? items[0].id : null;
    if (st.follow) { const at = pages.findIndex(pg => pg.some(e => e.id === st.pick)); if (at >= 0) st.page = at; st.follow = false; }
    st.page = Math.max(0, Math.min(st.page, pages.length - 1));
    pages[st.page].forEach(e => {
      const have = E.hasEntry(e.id), on = e.id === st.pick;
      if (on) b.add(ink(RX + 6, ry, '>', { size: 14, color: RED }));
      b.add(scene.add.rectangle(RX + 18, ry + 8, 4, 4, have ? TYPEINK[e.type] : 0xb8a274));
      const t = ink(RX + 24, ry, rowText(e), { ...rowStyle(e), color: on ? RED : have ? INK : FADED });
      b.add(clickable(t, () => read(e.id)));
      ry += t.height - 1;
    });
    if (pages.length > 1) {
      const py = bottom - 20, mid = RX + LW / 2;
      b.add(ink(mid, py, `${st.page + 1} / ${pages.length}`, { size: 14, ox: 0.5, color: FADED }));
      const turn = d => { st.page += d; st.pick = pages[st.page][0].id; draw(); };
      if (st.page > 0) b.add(clickable(ink(mid - 36, py, '< back', { size: 14, ox: 1, color: BLUE }), () => turn(-1)));
      if (st.page < pages.length - 1) b.add(clickable(ink(mid + 36, py, 'more >', { size: 14, color: BLUE }), () => turn(1)));
    }
  };

  // One entry across both pages: what it is on the left, why it matters on the right.
  const drawEntry = b => {
    const e = PD.entries[st.pick], m = meta(), have = E.hasEntry(e.id);
    const X = LX + 12, WR = LW - 24, X2 = RX + 12;
    b.add(clickable(ink(X, bottom - 18, '< All pages', { size: 14, color: BLUE }), () => { st.read = false; st.follow = true; draw(); }));
    b.add(scene.add.image(X, LY + 8, emblemTex(scene, e.type)).setOrigin(0).setAlpha(have ? 1 : 0.3));
    const name = ink(X + 37, LY + 6, have ? e.name : 'Missing page', { size: 18, wrap: WR - 37, spacing: -5, color: have ? INK : FADED });
    b.add(name);
    const kind = ink(X + 37, name.y + name.height, TYPE[e.type] + (have && e.year ? `  -  ${e.year}` : ''), { size: 14, color: FADED, wrap: WR - 37, spacing: -3 });
    b.add(kind);
    const ty = Math.max(LY + 44, kind.y + kind.height + 2);
    b.add(scene.add.rectangle(X, ty, WR, 1, 0x7a5230, 0.6).setOrigin(0));

    const src = ink(X2, 0, `Textbook: Chapter ${m.number}, ${shortTitle(m)}`, { size: 12, wrap: WR, spacing: -3, color: FADED });
    src.y = bottom - 6 - src.height;
    b.add(src);
    if (!have) {
      b.add(ink(X, ty + 6, 'Not yet found.', { color: FADED }));
      if (e.hint) {
        b.add(ink(X2, LY + 8, 'Where to look', { color: RED }));
        b.add(ink(X2, LY + 28, e.hint, { wrap: WR, spacing: -2 }));
      }
      return;
    }
    // Shrink the words a little only if they would run off the page.
    const fit = (x, y, s, max) => {
      let size = 16, t = ink(x, y, s, { size, wrap: WR, spacing: -2 });
      while (t.y + t.height > max && size > 12) { t.destroy(); t = ink(x, y, s, { size: --size, wrap: WR, spacing: -2 }); }
      b.add(t);
      return t;
    };
    fit(X, ty + 4, e.text, bottom - 20);
    b.add(ink(X2, LY + 8, 'Why it matters', { color: RED }));
    const links = (e.links || []).filter(id => PD.entries[id]);
    const why = fit(X2, LY + 28, e.why, src.y - 4 - (links.length ? 16 + links.length * 16 : 0));
    if (links.length) {
      let y = why.y + why.height + 6;
      b.add(ink(X2, y, 'See also', { size: 14, color: FADED }));
      y += 15;
      links.forEach(id => {
        const l = PD.entries[id], known = E.hasEntry(id);
        const t = ink(X2 + 6, y, known ? l.name : 'a missing page', { size: 14, wrap: WR - 6, spacing: -3, color: known ? BLUE : FADED });
        b.add(known ? clickable(t, () => { st.ch = l.chapter; read(id); }) : t);
        y += t.height + 1;
      });
    }
  };

  const draw = () => root.redraw(b => {
    closeTab(b, root);
    if (st.read && PD.entries[st.pick]) drawEntry(b); else drawShelf(b);
  });

  root.onBack = () => { if (!st.read) return false; st.read = false; st.follow = true; draw(); return true; };
  root.onKey = ev => {
    const items = list(), i = items.findIndex(e => e.id === st.pick), k = ev.key;
    if (k === ' ' || k === 'Enter') {
      if (st.read) { st.read = false; st.follow = true; draw(); } else if (st.pick) read(st.pick);
    } else if (k === 'ArrowDown' || k === 's' || k === 'ArrowUp' || k === 'w') {
      const next = items[i + (k === 'ArrowDown' || k === 's' ? 1 : -1)];
      if (next) { st.pick = next.id; st.follow = true; draw(); }
    } else if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'd' || k === 'a') {
      const n = shelf.findIndex(c => c.id === st.ch), d = (k === 'ArrowRight' || k === 'd') ? 1 : -1;
      st.read = false;
      go(shelf[(n + d + shelf.length) % shelf.length].id);
    }
  };
  draw();
}

// ---------- achievements: the Lantern Keeper reads your deeds ----------

// The Keeper breathes: everything above the feet rises one pixel and settles.
// The whole picture stays underneath, so no gap opens at the seam.
function keeper(scene, x, y) {
  const all = () => scene.add.image(0, 0, keeperTex(scene)).setOrigin(0.5, 0).setScale(2);
  const top = all();
  top.setCrop(0, 0, top.width, top.height - 7);
  const c = scene.add.container(x, y, [all(), top]);
  let up = false;
  const beat = scene.time.addEvent({ delay: 1100, loop: true, callback: () => { up = !up; top.y = up ? -2 : 0; } });
  c.once('destroy', () => beat.remove());
  return c;
}

function keeperLines(got, all, latest) {
  if (!got) return 'The tree is quiet, traveler. Do one brave thing and I will sing about it. Badly.';
  const last = latest ? `Newest verse: "${latest.name}." I rhymed it with nothing.` : '';
  if (got === all) return `All ${all} deeds! I have run out of verses and lantern oil. ${last}`;
  return `${got} deed${got === 1 ? '' : 's'} to your name! The leaves will not stop talking about it. ${last}`;
}

export function openAchievements(scene) {
  if (scene.overlay && scene.overlay.isProgress) return;
  ready(scene, () => {
    const root = sheet(scene);
    const { ink, clickable, paginate, measure, closeTab } = pens(scene);
    const [LX, LY, LW, LH] = BOOK.left, [RX] = BOOK.right;
    const bottom = LY + LH, st = { page: 0 };
    let pages = [[]];
    const descStyle = { size: 14, wrap: LW - 34, spacing: -3 };
    const draw = () => root.redraw(b => {
      closeTab(b, root);
      b.add(clickable(ink(LX + LW / 2, bottom - 18, '< Codex', { size: 14, ox: 0.5, color: BLUE }), () => { root.close(); scene.time.delayedCall(0, () => openCodex(scene)); }));
      const all = PD.achievements, mine = progress().ach;
      const got = all.filter(a => mine[a.id]);
      const latest = got.slice().sort((a, c) => mine[c.id] - mine[a.id])[0];

      b.add(keeper(scene, LX + LW / 2, LY + 4));
      b.add(ink(LX + LW / 2, LY + 126, 'Lantern Keeper', { ox: 0.5, color: RED }));
      b.add(ink(LX + 14, LY + 146, keeperLines(got.length, all.length, latest), { size: 14, wrap: LW - 28, spacing: -2 }));

      b.add(ink(RX + 12, LY + 6, `Deeds  ${got.length} of ${all.length}`, { color: RED }));
      const top = LY + 26;
      pages = paginate(all, bottom - 22 - top, a => 16 + measure(a.locked || a.desc, descStyle) + 5);
      st.page = Math.max(0, Math.min(st.page, pages.length - 1));
      let y = top;
      pages[st.page].forEach(a => {
        const have = !!mine[a.id], pr = !have && !a.locked && E.achProgress(a);
        const desc = ink(RX + 16, y + 15, a.locked || a.desc, { ...descStyle, color: have ? INK : FADED });
        const h = desc.height + 17;
        const box = scene.add.rectangle(RX + 10, y, LW - 20, h, have ? 0xf6e2a8 : 0x000000, have ? 0.55 : 0).setOrigin(0).setStrokeStyle(1, have ? 0x8e2a2a : 0xb09868);
        b.add(box);
        b.add(desc);
        b.add(ink(RX + 16, y + 1, a.name, { color: have ? INK : FADED }));
        const tag = have ? 'done' : pr ? `${Math.min(pr[0], pr[1])}/${pr[1]}` : '';
        if (tag) b.add(ink(RX + LW - 16, y + 2, tag, { size: 14, ox: 1, color: have ? RED : FADED }));
        y += h + 4;
      });
      const py = bottom - 19, mid = RX + LW / 2;
      b.add(ink(mid, py, `${st.page + 1} / ${pages.length}`, { size: 14, ox: 0.5, color: FADED }));
      if (st.page > 0) b.add(clickable(ink(mid - 36, py, '< back', { size: 14, ox: 1, color: BLUE }), () => { st.page--; draw(); }));
      if (st.page < pages.length - 1) b.add(clickable(ink(mid + 36, py, 'more >', { size: 14, color: BLUE }), () => { st.page++; draw(); }));
    });
    root.onKey = ev => {
      if ((ev.key === 'ArrowRight' || ev.key === 'd') && st.page < pages.length - 1) { st.page++; draw(); }
      if ((ev.key === 'ArrowLeft' || ev.key === 'a') && st.page > 0) { st.page--; draw(); }
    };
    draw();
  });
}
