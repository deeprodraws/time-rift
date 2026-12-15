// The three progression screens: the Historical Codex, Achievements and the
// Wardrobe. Each one works in any scene (the world, Rift Island, the tavern):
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
import { HAT_ART, hatTexture, headTable, dyedSheet, glowTexture } from './cosmetics.js';
import { heroFrame } from '../core/heroanim.js';

const GOLD = '#ffd75e', DIM = '#7a7290', SOFT = '#c9c2dc', CYAN = '#7df0ff';
const TYPE = {
  person: { label: 'Person', col: 0xffb35e }, event: { label: 'Event', col: 0x7df0ff },
  concept: { label: 'Idea', col: 0xc98aff }, artifact: { label: 'Artifact', col: 0xffd75e },
  place: { label: 'Place', col: 0x7ddf8a }
};
const FILTERS = [null, 'person', 'event', 'concept', 'artifact', 'place'];

// ---------- a screen that works in any scene ----------

function sheet(scene, title, color = 0xe8b84a) {
  // Close whatever panel the scene had open (the Hub menu, the journal).
  if (scene.overlay && !scene.overlay.isProgress && scene.closeOverlay) scene.closeOverlay();
  const root = scene.add.container(0, 0).setDepth(400);
  root.isProgress = true;
  root.add(scene.add.rectangle(0, 0, W, H, 0x000000, 0.7).setOrigin(0).setInteractive());
  root.add(scene.add.rectangle(14, 8, W - 28, H - 16, 0x120e1c).setOrigin(0).setStrokeStyle(2, color));
  root.add(scene.add.rectangle(16, 10, W - 32, 1, 0xffffff, 0.08).setOrigin(0));
  root.add(txt(scene, W / 2, 20, title, { title: true, size: 8, ox: 0.5, oy: 0.5, color: GOLD }));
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
  root.add(button(scene, W - 64, 13, 44, 15, 'Close', close, { size: 14 }));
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
// Shorten a text object until it fits in maxW pixels.
const fit = (t, maxW) => { let s = t.text; while (t.width > maxW && s.length > 4) { s = s.slice(0, -2).trimEnd(); t.setText(s + '.'); } return t; };

// A word that can be clicked.
function link(scene, x, y, label, fn, color = CYAN) {
  const t = small(scene, x, y, label, { color });
  t.setInteractive({ useHandCursor: true })
    .on('pointerover', () => t.setColor('#ffffff'))
    .on('pointerout', () => t.setColor(color))
    .on('pointerdown', () => { sfx.play('select'); fn(); });
  return t;
}

// ---------- the Historical Codex ----------

export function openCodex(scene, opts = {}) {
  if (scene.overlay && scene.overlay.isProgress) return;
  ready(scene, () => drawCodex(scene, opts));
}

function drawCodex(scene, opts) {
  const root = sheet(scene, 'HISTORICAL CODEX', 0x7df0ff);
  root.closeKey = 'c';
  if (!PD.order.length) { root.body.add(small(scene, W / 2, H / 2, 'No Codex chapters yet.', { ox: 0.5, color: SOFT })); return; }
  const st = {
    ch: PD.chapters[opts.chapter] ? opts.chapter : PD.order[0],
    filter: 0, page: 0, pick: opts.entry || null,
    part: 0, shown: null   // part 0 = About, part 1 = Why it matters
  };
  if (!opts.chapter && !opts.entry) {
    // Start on the chapter with the newest find.
    let newest = 0;
    Object.entries(progress().codex).forEach(([id, t]) => { const e = PD.entries[id]; if (e && t > newest) { newest = t; st.ch = e.chapter; } });
  }
  if (st.pick && PD.entries[st.pick]) st.ch = PD.entries[st.pick].chapter;
  const ROWS = 12;

  const list = () => PD.chapters[st.ch].entries.filter(e => !FILTERS[st.filter] || e.type === FILTERS[st.filter]);

  const draw = () => root.redraw(b => {
    const ch = PD.chapters[st.ch];
    // Chapter tabs.
    const n = PD.order.length, tw = Math.min(84, Math.floor((W - 48) / n));
    PD.order.forEach((id, i) => {
      const c = PD.chapters[id], on = id === st.ch;
      const done = E.chapterFound(id);
      const full = done === c.entries.length;
      b.add(button(scene, 24 + i * tw, 30, tw - 4, 15, `Ch ${c.number}  ${done}/${c.entries.length}`, () => { st.ch = id; st.page = 0; st.pick = null; draw(); },
        { size: 14, fill: on ? 0x3a2d6a : 0x1a1430, stroke: full ? 0xffd75e : on ? 0x7df0ff : 0x5a5070, color: full ? GOLD : '#ffffff' }));
    });
    // The chapter's collection.
    const found = E.chapterFound(st.ch), total = ch.entries.length;
    let right = 24;
    if (ch.collection) {
      const t = small(scene, W - 24, 49, `${found === total ? 'Collected: ' : 'Collection: '}${ch.collection}`, { ox: 1, color: found === total ? GOLD : DIM });
      b.add(t);
      right = 24 + t.width + 12;
    }
    b.add(fit(small(scene, 24, 49, `Chapter ${ch.number}: ${shortTitle(ch)}`, { color: SOFT }), W - 24 - right));
    const bar = new Bar(scene, 24, 63, W - 48, 3, found === total ? 0xffd75e : 0x7df0ff);
    bar.set(found / Math.max(1, total));
    bar.parts.forEach(p => { p.setStrokeStyle && p === bar.frame && p.setStrokeStyle(0); b.add(p); });

    // The list.
    const items = list();
    const pages = Math.max(1, Math.ceil(items.length / ROWS));
    st.page = Math.min(st.page, pages - 1);
    if (!st.pick || !items.find(e => e.id === st.pick)) st.pick = (items.find(e => E.hasEntry(e.id)) || items[0] || {}).id || null;
    b.add(button(scene, 24, 70, 150, 14, 'Show: ' + (FILTERS[st.filter] ? TYPE[FILTERS[st.filter]].label + 's' : 'Everything'), () => { st.filter = (st.filter + 1) % FILTERS.length; st.page = 0; st.pick = null; draw(); }, { size: 14 }));
    items.slice(st.page * ROWS, st.page * ROWS + ROWS).forEach((e, i) => {
      const y = 88 + i * 13.5, have = E.hasEntry(e.id), on = e.id === st.pick;
      if (on) b.add(scene.add.rectangle(22, y - 1, 156, 13, 0x3a2d6a).setOrigin(0));
      b.add(scene.add.rectangle(28, y + 6, 4, 4, have ? TYPE[e.type].col : 0x3a3450));
      const label = have ? e.name : '? ? ?';
      const t = small(scene, 36, y, label.length > 22 ? label.slice(0, 21) + '.' : label, { color: have ? '#ffffff' : DIM });
      t.setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx.play('select'); st.pick = e.id; draw(); });
      b.add(t);
    });
    if (pages > 1) {
      b.add(small(scene, 100, 250, `${st.page + 1} / ${pages}`, { ox: 0.5, oy: 0.5, color: DIM }));
      if (st.page > 0) b.add(button(scene, 24, 244, 30, 12, '<', () => { st.page--; draw(); }, { size: 12 }));
      if (st.page < pages - 1) b.add(button(scene, 146, 244, 30, 12, '>', () => { st.page++; draw(); }, { size: 12 }));
    }
    b.add(scene.add.rectangle(186, 72, 1, 180, 0xffffff, 0.12).setOrigin(0));

    // The page.
    const e = PD.entries[st.pick];
    if (!e) return;
    const X = 196, WR = W - X - 26;
    if (st.shown !== e.id) { st.shown = e.id; st.part = 0; }
    if (!E.hasEntry(e.id)) {
      b.add(txt(scene, X, 76, 'Not yet discovered', { size: 18, color: DIM }));
      b.add(small(scene, X, 98, TYPE[e.type].label, { color: DIM }));
      if (e.hint) {
        b.add(small(scene, X, 120, 'Where to look', { color: GOLD }));
        b.add(small(scene, X, 134, e.hint, { wrap: WR, color: SOFT }));
      }
      b.add(small(scene, X, 243, `Textbook: Chapter ${ch.number}`, { color: DIM }));
      return;
    }
    let size = 14;
    const lay = () => {
      const parts = [];
      let y = 74;
      const put = o => { parts.push(o); b.add(o); y = o.y + o.height + 2; return o; };
      put(txt(scene, X, y, e.name, { size: 20, color: GOLD, wrap: WR }));
      const dot = scene.add.rectangle(X + 3, y + 6, 5, 5, TYPE[e.type].col);
      parts.push(dot); b.add(dot);
      put(small(scene, X + 10, y, TYPE[e.type].label + (e.year ? `  ·  ${e.year}` : ''), { color: SOFT })).x = X + 10;
      // Two tabs, so a long entry never runs off the page.
      ['About', 'Why it matters'].forEach((label, i) => {
        const on = st.part === i, bx = X + (i ? 52 : 0), bw = i ? 86 : 48;
        const bt = button(scene, bx, y + 1, bw, 13, label, () => { st.part = i; draw(); },
          { size: 13, fill: on ? 0x3a2d6a : 0x1a1430, stroke: on ? 0xffd75e : 0x5a5070, color: on ? GOLD : SOFT });
        parts.push(bt); b.add(bt);
      });
      y += 19;
      if (st.part === 0) put(txt(scene, X, y, e.text, { size, wrap: WR, spacing: -2 }));
      else put(txt(scene, X, y, e.why, { size, wrap: WR, color: '#e8e0f8', spacing: -2 }));
      const links = st.part === 1 ? (e.links || []).filter(id => PD.entries[id]) : [];
      if (links.length) {
        y += 3;
        const lab = small(scene, X, y, 'See also:', { color: SOFT });
        parts.push(lab); b.add(lab);
        let lx = X + lab.width + 6, ly = y;
        links.forEach(id => {
          const l = PD.entries[id], known = E.hasEntry(id);
          const name = known ? l.name : '? ? ?';
          const tmp = small(scene, 0, 0, name);
          const lw = tmp.width; tmp.destroy();
          if (lx + lw > X + WR) { lx = X; ly += 13; }
          const t = known ? link(scene, lx, ly, name, () => { st.pick = id; st.ch = l.chapter; st.page = 0; st.filter = 0; draw(); }) : small(scene, lx, ly, name, { color: DIM });
          parts.push(t); b.add(t);
          lx += lw + 10;
        });
        y = ly + 15;
      }
      return { parts, y };
    };
    let r = lay();
    while (r.y > 238 && size > 12) { r.parts.forEach(p => p.destroy()); size--; r = lay(); }
    b.add(fit(small(scene, X, 243, `Textbook: Chapter ${ch.number}, ${shortTitle(ch)}`, { color: DIM }), WR));
  });

  root.onKey = ev => {
    const items = list(), i = items.findIndex(e => e.id === st.pick);
    if (ev.key === ' ' || ev.key === 'Enter') { st.part = 1 - st.part; draw(); }
    else if (ev.key === 'ArrowDown' || ev.key === 's') { if (i < items.length - 1) { st.pick = items[i + 1].id; st.page = Math.floor((i + 1) / ROWS); draw(); } }
    else if (ev.key === 'ArrowUp' || ev.key === 'w') { if (i > 0) { st.pick = items[i - 1].id; st.page = Math.floor((i - 1) / ROWS); draw(); } }
    else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'd' || ev.key === 'a') {
      const k = PD.order.indexOf(st.ch), d = (ev.key === 'ArrowRight' || ev.key === 'd') ? 1 : -1;
      st.ch = PD.order[(k + d + PD.order.length) % PD.order.length]; st.page = 0; st.pick = null; draw();
    }
  };
  draw();
}

// ---------- achievements ----------

const cosName = id => (PD.cosById[id] ? PD.cosById[id].name : id);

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
        const reward = (a.reward || []).map(cosName).join(', ');
        if (reward) b.add(txt(scene, x + 22, y + 33, 'Reward: ' + reward, { size: 12, color: have ? '#9be08a' : DIM }));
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

// ---------- the wardrobe ----------

const SLOTS = [['dye', 'Dye'], ['aura', 'Aura'], ['trail', 'Steps'], ['hat', 'Hat'], ['title', 'Title']];

// How a cosmetic is earned, in a few words.
function howToGet(id) {
  const a = PD.achievements.find(x => (x.reward || []).includes(id));
  if (a) return a.locked ? `${a.name}: ${a.locked}` : `Achievement "${a.name}": ${a.desc}`;
  const ch = PD.order.map(c => PD.chapters[c]).find(c => 'title-' + c.id === id);
  if (ch) return `Find every Codex entry in Chapter ${ch.number}, ${shortTitle(ch)}.`;
  return 'Not yet available.';
}

function heroClass(scene) {
  const c = scene.myCls || scene.cls || (scene.registry && scene.registry.get('cls')) || 'knight';
  return typeof c === 'string' ? c : (c.id || 'knight');
}

export function openWardrobe(scene) {
  if (scene.overlay && scene.overlay.isProgress) return;
  ready(scene, () => {
    const root = sheet(scene, 'WARDROBE');
    const cls = heroClass(scene);
    const base = scene.textures.exists(`hero_${cls}_8`) ? `hero_${cls}_8` : (scene.sheet8 || null);
    const st = { slot: 'dye', dir: 2, info: '' };

    // The hero on a little stage, turning and walking on the spot.
    const stage = scene.add.container(96, 168).setScale(4);
    root.add(stage);
    const ground = scene.add.ellipse(0, 0, 30, 8, 0x000000, 0.35);
    let aura = null, hero = null, hat = null;
    if (base) {
      hero = scene.add.image(0, 0, base, heroFrame(2, 0)).setOrigin(0.5, 1);
      stage.add([ground, hero]);
    }
    const title = txt(scene, 96, 180, '', { ox: 0.5, color: GOLD, size: 16 });
    root.add(title);
    root.add(button(scene, 40, 222, 22, 14, '<', () => { st.dir = (st.dir + 1) % 8; }, { size: 12 }));
    root.add(button(scene, 130, 222, 22, 14, '>', () => { st.dir = (st.dir + 7) % 8; }, { size: 12 }));
    root.add(small(scene, 96, 229, 'turn', { ox: 0.5, oy: 0.5, color: DIM }));

    let t = 0;
    const tick = (time, delta) => {
      if (!root.scene || !hero) return;
      t += delta;
      const w = E.worn();
      const key = w.dye ? (dyedSheet(scene, base, w.dye) || base) : base;
      const fr = heroFrame(st.dir, Math.floor(t / 2200) % 2 ? t : 0);
      hero.setTexture(key, fr);
      // Aura.
      const auraKey = w.aura && PD.cosById[w.aura] ? glowTexture(scene, 'prog_glow_' + w.aura, PD.cosById[w.aura].colors[0], 34, 14) : null;
      if (aura && (!auraKey || aura.texture.key !== auraKey)) { aura.destroy(); aura = null; }
      if (auraKey && !aura) { aura = scene.add.image(0, -2, auraKey).setBlendMode(Phaser.BlendModes.ADD); stage.addAt(aura, 1); }
      if (aura) aura.setAlpha(0.65 + 0.2 * Math.sin(t / 420));
      // Hat on the head.
      const hk = w.hat && HAT_ART[w.hat] ? hatTexture(scene, w.hat) : null;
      if (hat && (!hk || hat.texture.key !== hk)) { hat.destroy(); hat = null; }
      if (hk && !hat) { hat = scene.add.image(0, 0, hk); stage.add(hat); }
      if (hat) {
        const head = headTable(scene, base)[hero.frame.name];
        const art = HAT_ART[w.hat];
        const top = -hero.height + (art.float ? head.top : head.crown) + art.sink + (w.hat === 'hat-halo' ? Math.sin(t / 300) : 0);
        hat.setOrigin(0.5, 1).setPosition(Math.round(-hero.width / 2 + head.cx), Math.round(top));
      }
      title.setText(w.title && PD.cosById[w.title] ? PD.cosById[w.title].name : '');
    };
    scene.events.on('update', tick);
    root.on('destroy', () => scene.events.off('update', tick));

    const draw = () => root.redraw(b => {
      SLOTS.forEach(([slot, label], i) => {
        b.add(button(scene, 196 + i * 52, 32, 48, 15, label, () => { st.slot = slot; st.info = ''; draw(); },
          { size: 14, fill: st.slot === slot ? 0x3a2d6a : 0x1a1430, stroke: st.slot === slot ? 0xffd75e : 0x5a5070 }));
      });
      const items = [{ id: null, name: 'None' }, ...PD.cosmetics.filter(c => c.slot === st.slot)];
      const w = E.worn();
      items.forEach((c, i) => {
        const x = 196 + (i % 2) * 130, y = 54 + Math.floor(i / 2) * 20;
        const own = !c.id || E.owns(c.id), on = (w[st.slot] || null) === c.id;
        const label = own ? c.name : 'Locked';
        const btn = button(scene, x, y, 124, 17, label, () => {
          if (own) { E.wear(st.slot, c.id); sfx.play('ok'); st.info = c.id ? `Wearing: ${c.name}` : ''; }
          else st.info = howToGet(c.id);
          draw();
        }, { size: 14, fill: on ? 0x2f5a3a : own ? 0x1a1430 : 0x120e18, stroke: on ? 0xffd75e : own ? 0x8a80a8 : 0x3a3450, color: on ? GOLD : own ? '#ffffff' : DIM });
        b.add(btn);
        if (c.hue != null && own) b.add(scene.add.rectangle(x + 8, y + 8, 6, 6, Phaser.Display.Color.HSLToColor(c.hue / 360, 0.6, 0.5).color).setStrokeStyle(1, 0xffffff));
      });
      if (st.slot === 'title') b.add(small(scene, 196, 226, 'Titles show over your head on Rift Island.', { color: DIM }));
      if (st.info) b.add(txt(scene, 196, 236, st.info, { size: 13, wrap: W - 196 - 24, color: SOFT, spacing: -3 }));
      else b.add(small(scene, 196, 240, 'Locked ones say how to earn them.', { color: DIM }));
    });
    draw();
  });
}
