// The two progression screens: the Historical Codex (an open old book) and
// Achievements. Each one works in any scene (the world, Rift Island, the tavern):
// it draws its own overlay and, when the scene keeps an `overlay` (World and
// Hub do), registers there so the player cannot walk while it is open.
//
// Entry point for other scenes, such as the tavern's Codex corner:
//   import { openCodex } from '../progress/index.js';
//   openCodex(this);                       // or openCodex(this, { chapter: 'ch6' })
import { W, H } from '../config.js';
import { txt, button, Bar } from '../core/ui.js';
import { sfx } from '../core/sfx.js';
import { PD, loadProgressData } from './data.js';
import { progress } from './store.js';
import * as E from './engine.js';
import { BOOK, bookTex, emblemTex, sealTex, ribbonTex, cornerTex } from './art.js';

const GOLD = '#ffd75e', DIM = '#7a7290', SOFT = '#c9c2dc', CYAN = '#7df0ff';
const TYPE = {
  person: { label: 'Person', col: 0xffb35e }, event: { label: 'Event', col: 0x7df0ff },
  concept: { label: 'Idea', col: 0xc98aff }, artifact: { label: 'Artifact', col: 0xffd75e },
  place: { label: 'Place', col: 0x7ddf8a }
};
const FILTERS = [null, 'person', 'event', 'concept', 'artifact', 'place'];

// ---------- a screen that works in any scene ----------

function sheet(scene, title, color = 0xe8b84a, opts = {}) {
  // Close whatever panel the scene had open (the Hub menu, the journal).
  if (scene.overlay && !scene.overlay.isProgress && scene.closeOverlay) scene.closeOverlay();
  const root = scene.add.container(0, 0).setDepth(400);
  root.isProgress = true;
  root.add(scene.add.rectangle(0, 0, W, H, 0x000000, opts.bare ? 0.78 : 0.7).setOrigin(0).setInteractive());
  if (!opts.bare) {
    root.add(scene.add.rectangle(14, 8, W - 28, H - 16, 0x120e1c).setOrigin(0).setStrokeStyle(2, color));
    root.add(scene.add.rectangle(16, 10, W - 32, 1, 0xffffff, 0.08).setOrigin(0));
    root.add(txt(scene, W / 2, 20, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: GOLD }));
  }
  const body = scene.add.container(0, 0);
  root.add(body);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    scene.input.keyboard.off('keydown', onKey);
    if (scene.overlay === root && scene.closeOverlay) scene.closeOverlay();
    else root.destroy(true);
  };
  // Closed a moment later, so the scene's own ESC key (open the menu) sees
  // this screen still open and leaves it alone.
  const onKey = ev => { if (ev.key === 'Escape' || (root.closeKey && ev.key.toLowerCase() === root.closeKey)) scene.time.delayedCall(0, close); else if (root.onKey) root.onKey(ev); };
  scene.input.keyboard.on('keydown', onKey);
  root.on('destroy', () => { closed = true; scene.input.keyboard.off('keydown', onKey); });
  if (!opts.bare) root.add(button(scene, W - 64, 13, 44, 15, 'Close', close, { size: 14 }));
  if ('overlay' in scene || scene.panel) scene.overlay = root;
  root.body = body;
  root.close = close;
  // Rebuild the inside without flicker.
  root.redraw = fn => { body.removeAll(true); fn(body); };
  return root;
}

const ready = (scene, fn) => {
  if (PD.ready) { fn(); return; }
  loadProgressData().then(() => { if (scene.sys.isActive()) fn(); }).catch(() => {});
};

const small = (scene, x, y, s, o = {}) => txt(scene, x, y, s, { size: 14, ...o });
// "Chapter 6: Europe in the Mongol Era" -> "Europe in the Mongol Era"
const shortTitle = c => String(c.title).replace(/^Chapter\s+\d+\s*:\s*/i, '');

// ---------- the Historical Codex ----------

export function openCodex(scene, opts = {}) {
  if (scene.overlay && scene.overlay.isProgress) return;
  ready(scene, () => drawCodex(scene, opts));
}

function drawCodex(scene, opts) {
  const root = sheet(scene, null, 0, { bare: true });
  root.closeKey = 'c';
  const [LX, LY, LW] = BOOK.left, [RX] = BOOK.right;
  const lc = LX + LW / 2, rc = RX + LW / 2;
  // Inks on parchment.
  const INK = '#3a2414', FADED = '#8a7350', RED = '#8e2a2a', BLUE = '#2f4f7a';
  const TYPEINK = { person: 0x9a5a1e, event: 0x2f5f7a, concept: 0x6a3f7a, artifact: 0x8a6a1e, place: 0x3f6b3a };
  const RIBBONS = ['#8e2a2a', '#2f4f7a', '#3f6b3a', '#6a3f7a', '#9a6a1e', '#2a6a6a'];
  const ink = (x, y, s, o = {}) => txt(scene, x, y, s, { size: 14, color: INK, ...o });
  const clickable = (t, fn) => {
    const base = t.style.color;
    t.setInteractive({ useHandCursor: true })
      .on('pointerover', () => t.setColor(RED))
      .on('pointerout', () => t.setColor(base))
      .on('pointerdown', () => { sfx.play('select'); fn(); });
    return t;
  };
  root.add(scene.add.image(0, 0, bookTex(scene)).setOrigin(0));
  root.bringToTop(root.body);
  if (!PD.order.length) { root.body.add(ink(lc, 120, 'This book is still empty.', { ox: 0.5 })); return; }

  const st = {
    ch: PD.chapters[opts.chapter] ? opts.chapter : PD.order[0],
    filter: 0, page: 0, pick: opts.entry || null, tabTop: 0,
    part: 0, shown: null   // which side of the entry: 0 = about it, 1 = why it matters
  };
  if (!opts.chapter && !opts.entry) {
    // Open on the chapter with the newest find.
    let newest = 0;
    Object.entries(progress().codex).forEach(([id, t]) => { const e = PD.entries[id]; if (e && t > newest) { newest = t; st.ch = e.chapter; } });
  }
  if (st.pick && PD.entries[st.pick]) { st.ch = PD.entries[st.pick].chapter; st.follow = true; }
  const TABS = 8;

  const list = () => PD.chapters[st.ch].entries.filter(e => !FILTERS[st.filter] || e.type === FILTERS[st.filter]);
  const room = chId => Object.values(PD.secrets).find(s => s.chapter === chId && s.kind === 'room');

  // Turning the right-hand page: a sheet of parchment lifts off toward the spine.
  const turn = to => {
    if (st.part === to) return;
    st.part = to;
    sfx.play('select');
    draw();
    const leaf = scene.add.rectangle(RX, LY, LW, BOOK.right[3], 0xe2cfa2).setOrigin(0);
    root.add(leaf);
    scene.tweens.add({ targets: leaf, scaleX: 0, alpha: 0.6, duration: 180, ease: 'Quad.easeIn', onComplete: () => leaf.destroy() });
  };

  const draw = () => root.redraw(b => {
    const ch = PD.chapters[st.ch];

    // Ribbon bookmarks down the right edge: close, then one per chapter.
    const tabX = BOOK.cover[0] + BOOK.cover[2] - 4;
    const closeTab = scene.add.image(tabX, 16, ribbonTex(scene, '#2a140a', false)).setOrigin(0);
    b.add(closeTab);
    b.add(txt(scene, tabX + 9, 26, 'X', { title: true, size: 8, ox: 0.5, oy: 0.5, color: '#e8c070' }));
    closeTab.setInteractive({ useHandCursor: true }).on('pointerdown', () => root.close());
    const k = PD.order.indexOf(st.ch);
    if (k < st.tabTop) st.tabTop = k;
    if (k >= st.tabTop + TABS) st.tabTop = k - TABS + 1;
    PD.order.slice(st.tabTop, st.tabTop + TABS).forEach((id, i) => {
      const c = PD.chapters[id], on = id === st.ch, y = 42 + i * 24;
      const done = c.entries.length && E.chapterFound(id) === c.entries.length;
      const tab = scene.add.image(tabX, y, ribbonTex(scene, RIBBONS[PD.order.indexOf(id) % RIBBONS.length], on)).setOrigin(0);
      tab.setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx.play('select'); st.ch = id; st.page = 0; st.pick = null; draw(); });
      b.add(tab);
      b.add(txt(scene, tabX + (on ? 11 : 9), y + 10, String(c.number), { title: true, size: 8, ox: 0.5, oy: 0.5, color: done ? '#ffd75e' : '#f3e6c8' }));
    });
    if (st.tabTop > 0) b.add(clickable(txt(scene, tabX + 9, 238, '^', { title: true, size: 8, ox: 0.5, color: '#e8c070' }), () => { st.tabTop--; draw(); }));
    if (st.tabTop + TABS < PD.order.length) b.add(clickable(txt(scene, tabX + 9, 250, 'v', { title: true, size: 8, ox: 0.5, color: '#e8c070' }), () => { st.tabTop++; draw(); }));

    // ---- left page: the chapter and its contents ----
    const found = E.chapterFound(st.ch), total = ch.entries.length, full = total && found === total;
    b.add(txt(scene, lc, 24, `CHAPTER ${ch.number}`, { title: true, size: 8, ox: 0.5, color: RED }));
    const head = ink(lc, 34, shortTitle(ch), { size: 16, wrap: LW - 36, align: 'center', ox: 0.5, spacing: -4 });
    b.add(head);
    let y = head.y + head.height + 3;
    // A small ink rule with a diamond.
    b.add(scene.add.rectangle(lc - 50, y + 2, 100, 1, 0x7a5230).setOrigin(0, 0.5));
    b.add(scene.add.rectangle(lc, y + 2, 5, 5, 0x7a5230).setAngle(45));
    y += 7;
    if (ch.collection) {
      const col = ink(lc, y, ch.collection, { size: 13, ox: 0.5, align: 'center', wrap: LW - 36, spacing: -3, color: full ? RED : FADED });
      b.add(col);
      y += col.height + 1;
    }
    const count = ink(lc, y, full ? 'Every page found' : `${found} of ${total} pages found`, { size: 13, ox: 0.5, color: FADED });
    b.add(count);
    y += count.height;
    if (full) b.add(scene.add.image(LX + LW - 22, 30, sealTex(scene)).setAngle(-12));
    const r = room(st.ch);
    if (r && r.needs && r.needs.codex) {
      const open = found >= r.needs.codex;
      const door = ink(lc, y, open ? 'A sealed door has opened somewhere' : `A sealed door waits for ${r.needs.codex} pages`, { size: 13, ox: 0.5, align: 'center', wrap: LW - 36, spacing: -3, color: open ? RED : FADED });
      b.add(door);
      y += door.height + 1;
    }
    y += 3;

    const items = list();
    // Split the list into pages that fit. A long name wraps onto a second
    // line instead of being cut.
    const limit = LY + BOOK.left[3] - 20, top = y + 14, nameW = LW - 40;
    const label = e => (E.hasEntry(e.id) ? e.name : '? ? ?');
    const pagesOf = [[]];
    let used = 0;
    items.forEach(e => {
      const t = ink(0, 0, label(e), { wrap: nameW, spacing: -3 });
      const rh = t.height - 3;   // the font has room above and below its letters
      t.destroy();
      if (used + rh > limit - top && pagesOf[pagesOf.length - 1].length) { pagesOf.push([]); used = 0; }
      pagesOf[pagesOf.length - 1].push(e);
      used += rh;
    });
    const pages = pagesOf.length;
    if (!st.pick || !items.find(e => e.id === st.pick)) st.pick = (items.find(e => E.hasEntry(e.id)) || items[0] || {}).id || null;
    if (st.follow) { const at = pagesOf.findIndex(pg => pg.some(e => e.id === st.pick)); if (at >= 0) st.page = at; st.follow = false; }
    st.page = Math.min(st.page, pages - 1);
    b.add(clickable(ink(LX + 14, y, 'Show: ' + (FILTERS[st.filter] ? TYPE[FILTERS[st.filter]].label + 's' : 'everything'), { size: 13, color: BLUE }),
      () => { st.filter = (st.filter + 1) % FILTERS.length; st.page = 0; st.pick = null; draw(); }));
    let ry = top;
    pagesOf[st.page].forEach(e => {
      const have = E.hasEntry(e.id), on = e.id === st.pick;
      b.add(scene.add.rectangle(LX + 20, ry + 6, 3, 3, have ? TYPEINK[e.type] : 0xb8a274));
      if (on) b.add(txt(scene, LX + 7, ry - 1, '>', { size: 14, color: RED }));
      const t = ink(LX + 26, ry - 1, label(e), { wrap: nameW, spacing: -3, color: on ? RED : have ? INK : FADED });
      b.add(clickable(t, () => { st.pick = e.id; draw(); }));
      ry += t.height - 3;
    });
    if (pages > 1) {
      const py = LY + BOOK.left[3] - 16;
      b.add(ink(lc, py, `${st.page + 1} / ${pages}`, { size: 13, ox: 0.5, color: FADED }));
      if (st.page > 0) b.add(clickable(ink(lc - 34, py, '< back', { size: 13, ox: 1, color: BLUE }), () => { st.page--; draw(); }));
      if (st.page < pages - 1) b.add(clickable(ink(lc + 34, py, 'more >', { size: 13, color: BLUE }), () => { st.page++; draw(); }));
    }

    // ---- right page: one entry ----
    const e = PD.entries[st.pick];
    if (!e) return;
    if (st.shown !== e.id) { st.shown = e.id; st.part = 0; }
    const X = RX + 12, WR = LW - 24, have = E.hasEntry(e.id);
    b.add(scene.add.image(X, 22, emblemTex(scene, e.type)).setOrigin(0).setAlpha(have ? 1 : 0.28));
    const name = ink(X + 37, 22, have ? e.name : '? ? ?', { size: 18, wrap: WR - 37, spacing: -5, color: have ? INK : FADED });
    b.add(name);
    const kind = ink(X + 37, name.y + name.height, TYPE[e.type].label + (have && e.year ? `  ·  ${e.year}` : ''), { size: 13, color: FADED });
    b.add(kind);
    let ty = Math.max(54, kind.y + kind.height + 3);
    b.add(scene.add.rectangle(X, ty, WR, 1, 0x7a5230, 0.6).setOrigin(0));
    ty += 4;
    // The source sits just above the page turn and wraps onto a second line if it needs one.
    const by = LY + BOOK.right[3] - 15;
    const book = ink(X, 0, `Textbook: Chapter ${ch.number}, ${shortTitle(ch)}`, { size: 12, wrap: WR, spacing: -3, color: FADED });
    book.y = by - 1 - book.height;
    b.add(book);
    const bottom = book.y - 3;

    if (!have) {
      const nyd = ink(X, ty, 'Not yet discovered', { size: 16, color: FADED });
      b.add(nyd);
      if (e.hint) {
        const wl = ink(X, nyd.y + nyd.height + 2, 'Where to look', { color: RED });
        b.add(wl);
        b.add(ink(X, wl.y + wl.height, e.hint, { wrap: WR, spacing: -2 }));
      }
      return;
    }
    // The words, shrunk a little if they would run past the bottom.
    let size = 14, parts;
    const lay = () => {
      parts = [];
      let yy = ty;
      const put = o => { parts.push(o); b.add(o); yy = o.y + o.height + 2; return o; };
      if (st.part === 0) put(ink(X, yy, e.text, { size, wrap: WR, spacing: -2 }));
      else {
        put(ink(X, yy, 'Why it matters', { size, color: RED }));
        put(ink(X, yy, e.why, { size, wrap: WR, spacing: -2 }));
        const links = (e.links || []).filter(id => PD.entries[id]);
        if (links.length) {
          yy += 3;
          const lab = put(ink(X, yy, 'See also:', { size: 13, color: FADED }));
          let lx = X + lab.width + 5, ly = lab.y;
          links.forEach(id => {
            const l = PD.entries[id], known = E.hasEntry(id);
            const t = ink(lx, ly, known ? l.name : '? ? ?', { size: 13, wrap: WR, spacing: -3, color: known ? BLUE : FADED });
            if (lx + t.width > X + WR) { lx = X; ly = yy; t.setPosition(lx, ly); }
            if (known) clickable(t, () => { st.pick = id; st.ch = l.chapter; st.follow = true; st.filter = 0; draw(); });
            parts.push(t); b.add(t);
            lx += t.width + 8;
            yy = ly + t.height + 2;
          });
        }
      }
      return yy;
    };
    while (lay() > bottom && size > 12) { parts.forEach(p => p.destroy()); size--; }

    // Turning the page: the folded corner and a word for each side.
    if (st.part === 0) {
      const corner = scene.add.image(RX + LW - 14, LY + BOOK.right[3] - 14, cornerTex(scene)).setOrigin(0);
      corner.setInteractive({ useHandCursor: true }).on('pointerdown', () => turn(1));
      b.add(corner);
      b.add(clickable(ink(RX + LW - 18, by, 'Why it matters >', { size: 13, ox: 1, color: BLUE }), () => turn(1)));
    } else {
      b.add(clickable(ink(X, by, '< About', { size: 13, color: BLUE }), () => turn(0)));
    }
  });

  root.onKey = ev => {
    const items = list(), i = items.findIndex(e => e.id === st.pick);
    if (ev.key === ' ' || ev.key === 'Enter') turn(1 - st.part);
    else if (ev.key === 'ArrowDown' || ev.key === 's') { if (i < items.length - 1) { st.pick = items[i + 1].id; st.follow = true; draw(); } }
    else if (ev.key === 'ArrowUp' || ev.key === 'w') { if (i > 0) { st.pick = items[i - 1].id; st.follow = true; draw(); } }
    else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'd' || ev.key === 'a') {
      const k = PD.order.indexOf(st.ch), d = (ev.key === 'ArrowRight' || ev.key === 'd') ? 1 : -1;
      st.ch = PD.order[(k + d + PD.order.length) % PD.order.length]; st.page = 0; st.pick = null; draw();
    }
  };
  draw();
}

// ---------- achievements ----------

export function openAchievements(scene) {
  if (scene.overlay && scene.overlay.isProgress) return;
  ready(scene, () => {
    const root = sheet(scene, 'ACHIEVEMENTS');
    const st = { page: 0 };
    const PER = 8;
    const draw = () => root.redraw(b => {
      const all = PD.achievements, got = all.filter(a => progress().ach[a.id]).length;
      b.add(small(scene, W / 2, 32, `${got} of ${all.length} earned`, { ox: 0.5, color: SOFT }));
      const pages = Math.ceil(all.length / PER);
      all.slice(st.page * PER, st.page * PER + PER).forEach((a, i) => {
        const x = 24 + (i % 2) * 218, y = 48 + Math.floor(i / 2) * 48;
        const have = !!progress().ach[a.id];
        b.add(scene.add.rectangle(x, y, 212, 44, have ? 0x2a2040 : 0x17121f).setOrigin(0).setStrokeStyle(1, have ? 0xffd75e : a.locked ? 0x3a3450 : 0x4a4060));
        // A star: lit when earned.
        const sx = x + 11, sy = y + 12;
        b.add(scene.add.star(sx, sy, 5, 3, 7, have ? 0xffd75e : 0x3a3450).setStrokeStyle(1, have ? 0xfff3b0 : 0x5a5070));
        b.add(small(scene, x + 22, y + 3, a.name, { color: have ? GOLD : a.locked ? DIM : '#ffffff' }));
        b.add(txt(scene, x + 22, y + 15, a.locked || a.desc, { size: 12, wrap: 186, color: a.locked ? DIM : SOFT, spacing: -3 }));
        const pr = !have && !a.locked && E.achProgress(a);
        if (pr) {
          b.add(txt(scene, x + 206, y + 3, `${Math.min(pr[0], pr[1])}/${pr[1]}`, { size: 12, ox: 1, color: CYAN }));
          const bar = new Bar(scene, x + 22, y + 29, 120, 2, 0x7df0ff);
          bar.set(pr[0] / pr[1]);
          bar.frame.setStrokeStyle(0);
          bar.parts.forEach(p => b.add(p));
        }
      });
      if (pages > 1) {
        b.add(small(scene, W / 2, 250, `${st.page + 1} / ${pages}`, { ox: 0.5, oy: 0.5, color: DIM }));
        if (st.page > 0) b.add(button(scene, W / 2 - 70, 244, 40, 13, '<', () => { st.page--; draw(); }, { size: 12 }));
        if (st.page < pages - 1) b.add(button(scene, W / 2 + 30, 244, 40, 13, '>', () => { st.page++; draw(); }, { size: 12 }));
      }
    });
    root.onKey = ev => {
      const pages = Math.ceil(PD.achievements.length / PER);
      if ((ev.key === 'ArrowRight' || ev.key === 'd') && st.page < pages - 1) { st.page++; draw(); }
      if ((ev.key === 'ArrowLeft' || ev.key === 'a') && st.page > 0) { st.page--; draw(); }
    };
    draw();
  });
}
