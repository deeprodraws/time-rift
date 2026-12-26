// Chapter 12: Early Latin America. The chapter's own gameplay.
//
// The world data (data/chapters/ch12-early-latin-america.json, made by
// tools/build_ch12_world.py) puts a "c12" block on each area. This module reads
// it and adds what makes each place play differently:
//   cuzco    Mancio Serra lies dying. The notary needs four memories for his
//            will, then you help write it (pick his real words)
//   mexico   lay out the new city on a grid around the central plaza
//   havana   carry Manila silk to the fleet, then keep the convoy together
//            all the way to Spain (dodge pirates and storms)
//   spain    answer Sepulveda at Valladolid, as Las Casas did
//   brazil   sugar cane by the mill, gold flakes in the stream, the tax at
//            Ouro Preto
//
// launch.js imports this file (world.module) and calls boot. WorldScene calls
// create, enterArea, update and act (an "act" is {mod: "..."} in the data).
//
// Blocks read from area.c12:
//   decor   [sprite, x, y, opt?]   painted buildings, ships and props
//   people  NPC defs with "at", "showIf", "hideIf"
//   cane    [x, y, w, h] rects of sugar cane laid over the grass
//   grid    {at:[x,y]}             where the city plan table stands (unused by code, a note)
//   galleons true                  the harbor has ships that rock

import { doorTarget } from '../../core/indoor.js';
import { skipButton } from '../../core/testmode.js';
import { paintArt } from './art.js';
import { WORLDS } from './worlds.js';
import { buildWorld, tickWorld, paintWorlds } from '../../core/worldkit.js';
import { TILE } from '../../core/tiles.js';
import { txt, burst, floatText, button } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { rand, shuffle } from '../../core/util.js';
import { W, H } from '../../config.js';
import { playLearn } from '../../minigames/learn.js';
import { LEARN } from '../../minigames/learn/ch12.js';

// The four memories the notary needs for the will.
const MEMORIES = [['grid_won', 'Mexico'], ['convoy_won', 'the fleet'], ['debate_won', 'Spain'], ['plot_heard', 'Brazil']];
const ROCKING = ['c12_galleon', 'c12_galleon2', 'c12_canoe'];

const tx = x => x * TILE + 8;
const ty = y => y * TILE + 14;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const flags = S => S.state.flags;

export function boot(scene) { paintWorlds(scene, WORLDS); paintArt(scene); }

// ---------------------------------------------------------------- set up

export function create(S) {
  paintArt(S);   // already painted at boot; this is a cheap safety net
  const st = S.c12 = { people: [], decor: [], timers: [] };

  // A small HUD line under the top bar: gold flakes, what you carry, memories.
  st.hudBg = S.add.rectangle(2, 17, 10, 13, 0x000000, 0.55).setOrigin(0).setDepth(100).setVisible(false);
  st.hud = txt(S, 6, 16, '', { color: '#ffd75e' }).setDepth(101);

  // The goal arrow: bobs over the next person or place, or sits at the screen
  // edge pointing the way (to the right exit when the goal is in another area).
  st.goalArrow = S.add.image(0, 0, 'c12_goal').setDepth(102).setVisible(false);

  const orig = S.refresh.bind(S);
  S.refresh = () => { orig(); refresh(S); };
}

function setHud(S, str) {
  const st = S.c12;
  st.hud.setText(str || '');
  st.hudBg.setVisible(!!str).setSize(st.hud.width + 9, 13);
}

function visible(S, def) {
  if (def.showIf && !S.ok(def.showIf)) return false;
  if (def.hideIf && S.ok(def.hideIf)) return false;
  return true;
}

const memoriesGot = f => MEMORIES.filter(([k]) => f[k]).length;
const carryingSilk = f => f.silk_got && !f.goods_loaded;

function hudText(S) {
  const st = S.c12, f = flags(S);
  if (st.id === 'brazil' && f.paulista_met && !f.gold_taxed) return `Gold flakes: ${Math.min(5, f.gold || 0)}/5`;
  if (carryingSilk(f)) return 'Carrying silk from Manila';
  if (f.notary_met && !f.will_won) return `Memories for the will: ${memoriesGot(f)}/4`;
  return '';
}

function refresh(S) {
  const st = S.c12;
  if (!st || !st.c) return;
  for (const n of st.people) {
    const on = visible(S, n.def);
    if (!on) { n.x = n.y = -999; n.mark.setVisible(false); }
    else if (n.x === -999) { n.x = n.home.x; n.y = n.home.y; }
    n.img.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y));
    if (n.sh) n.sh.setVisible(on).setPosition(Math.round(n.x), Math.round(n.y) - 1);
  }
  const f = flags(S);
  setHud(S, hudText(S));
  S.speedMul = 1;
  if (st.silkImg) st.silkImg.setVisible(!!carryingSilk(f));
  pickGoal(S);
}

// ---------------------------------------------------------------- areas

export function enterArea(S, id) {
  const st = S.c12;
  for (const t of st.timers || []) t.remove(false);
  const area = S.area || S.world.areas[id];
  const c = area.c12;
  Object.assign(st, { id, c, people: [], decor: [], timers: [], silkImg: null, game: null });
  if (!c) { setHud(S, ''); return; }
  const f = flags(S);

  // Buildings, ships and props, each with its own shading and cast shadow.
  const world = WORLDS[id], swap = (world && world.swap) || {};
  for (const [key0, x, y, opt] of c.decor || []) {
    if (((world && world.drop) || []).includes(key0 + '@' + x)) continue;
    const key = swap[key0 + '@' + x] || swap[key0] || key0;
    const img = S.add.image(tx(x) + ((opt && opt.dx) || 0), y * TILE + 16, key).setOrigin(0.5, 1);
    S.layer.add(img);
    st.decor.push({ img, key, opt });
    if (ROCKING.includes(key)) {
      S.tweens.add({ targets: img, y: img.y + 1, angle: key === 'c12_canoe' ? -1 : 0.5, duration: 1500 + x * 23, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // smoke from the boiling house chimney of the sugar mill
    if (key === 'c12_mill') {
      const cx = img.x - 88 + 157, cy = img.y - 96 + 2;
      st.timers.push(S.time.addEvent({ delay: 650, loop: true, callback: () => puff(S, cx, cy) }));
    }
  }

  st.scene = world ? buildWorld(S, world) : null;   // the painted place, see worlds.js

  // Sugar cane laid over the grass by the mill.
  for (const [x, y, w, h] of world ? [] : c.cane || []) {   // the painted Brazil draws its own cane
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if ((S.rows[j] || '')[i] !== '.') continue;
      S.shadows.addAt(S.add.image(i * TILE, j * TILE, 'c12_cane').setOrigin(0), 0);
    }
  }

  // People, made exactly like the ones WorldScene makes from the map.
  for (const def of c.people || []) {
    const x = tx(def.at[0]), y = ty(def.at[1]);
    const img = S.add.image(x, y, S.textures.exists(def.sprite) ? def.sprite : 'healer').setOrigin(0.5, 1);
    const mark = txt(S, x, y - 34, '!', { ox: 0.5, color: '#ffd75e', title: true });
    const npc = { def, img, mark, x, y, home: { x, y }, wait: rand(500, 2500), goal: null, t: 0, sh: def.sprite === 'c12_serra_bed' ? null : S.shadow(x, y) };
    img.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (S.near(npc, 34)) S.talk(npc); });
    S.npcs.push(npc);
    st.people.push(npc);
    S.layer.add(img);
    S.topLayer.add(mark);
  }

  // The bale of Manila silk floats over your head until it is aboard.
  st.silkImg = S.add.image(S.px, S.py - 30, 'c12_silk').setVisible(!!carryingSilk(f));
  S.topLayer.add(st.silkImg);
}

function puff(S, x, y) {
  if (!S.topLayer || !S.topLayer.active) return;
  const p = S.add.circle(x + rand(-1, 1), y, rand(2, 3), 0x6a6070, 0.55);
  S.topLayer.add(p);
  S.tweens.add({ targets: p, y: y - 26, x: x + rand(4, 12), scale: 2.4, alpha: 0, duration: 2400, onComplete: () => p.destroy() });
}

// ---------------------------------------------------------------- acts

export function act(S, str) {
  const [what, arg] = str.split(':');
  if (what === 'game') S.time.delayedCall(120, () => minigame(S, arg));
}

// ---------------------------------------------------------------- the frame

export function update(S, time, dt) {
  const st = S.c12;
  if (!st || !st.c) return;
  depthSort(S);
  if (st.game && S.overlay !== st.game.root) st.game = null;   // closed some other way
  if (st.game) { st.game.tick(dt); return; }
  const f = flags(S);
  if (st.scene) tickWorld(S, st.scene, time);
  if (st.silkImg && carryingSilk(f)) st.silkImg.setPosition(S.snap(S.px), S.snap(S.py - 30 + Math.sin(time / 200)));
  if (st.id === 'brazil') setHud(S, hudText(S));
  goalArrow(S, time);
}

// Draw things lower on the screen in front of things higher up, so you can
// walk behind a building or a ship and in front of it.
function depthSort(S) {
  const L = S.layer;
  if (!L || !L.list) return;
  const key = o => o === S.ground ? -1e9 : o === S.shadows ? -1e8 : (o.zy ?? o.y);
  const list = L.list;
  for (let i = 1; i < list.length; i++) {    // insertion sort: the list is nearly sorted every frame
    const o = list[i], k = key(o);
    let j = i - 1;
    while (j >= 0 && key(list[j]) > k) { list[j + 1] = list[j]; j--; }
    list[j + 1] = o;
  }
}

// ---------------------------------------------------------------- minigames

function minigame(S, kind) {
  const st = S.c12;
  const owner = { grid: 'planner', convoy: 'admiral', debate: 'lascasas', will: 'notary' }[kind];
  const title = { grid: 'Lay out Mexico City', convoy: 'The convoy to Spain', debate: 'Valladolid, 1550', will: 'The will of Mancio Serra' }[kind];
  const root = S.panel(title);
  skipButton(S, root, () => finish(true));
  const g = { kind, root, t: 0, over: false, keys: [] };
  st.game = g;

  const on = (ev, fn) => { S.input.keyboard.on(ev, fn); g.keys.push([ev, fn]); };
  const finish = won => {
    if (g.over) return;
    g.over = true;
    for (const [ev, fn] of g.keys) S.input.keyboard.off(ev, fn);
    S.time.delayedCall(g.quick ? 120 : (won ? 1600 : 1700), () => {
      st.game = null;
      S.closeOverlay();
      if (won) {
        S.apply({ set: [kind + '_played'] });
        S.time.delayedCall(260, () => {
          const npc = S.npcs.find(n => n.def.id === owner && S.near(n, 70));
          if (npc && !S.busy()) S.talk(npc);
        });
      } else {
        S.dialog.say([{ name: 'Not this time', text: 'Talk to them again to have another go.' }]);
      }
    });
  };
  g.finish = finish;
  g.on = on;
  g.say = (x, y, str, col) => floatText(S, x, y, str, col).setDepth(450);
  // The learning version of this game (src/minigames/learn/ch12.js) replaces the old one.
  if (LEARN[kind]) { g.press = g.tick = g.key = () => {}; playLearn(S, root, LEARN[kind], won => { g.quick = true; finish(won); }); return; }
  root.add(button(S, W - 120, H - 46, 72, 18, 'Stop', () => { if (!g.over) finish(false); }));
  g.msg = txt(S, W / 2, H - 72, '', { ox: 0.5, size: 12, color: '#f3ecdc', wrap: 380, align: 'center' });
  root.add(g.msg);
  g.tick = () => {};
  if (kind === 'grid') gridGame(S, g);
  else if (kind === 'convoy') convoyGame(S, g);
  else if (kind === 'debate') pickGame(S, g, DEBATE, {
    need: 3, who: 'Sepulveda says', reply: 'Answer as Las Casas',
    win: 'The judges listen. Sepulveda\'s book is censored. The conquests go on, but someone has spoken out.',
    lose: 'Sepulveda wins this round of the debate. Las Casas will try again.',
  });
  else pickGame(S, g, WILL, {
    need: 3, who: 'The notary reads', reply: 'Which words are truly his?',
    win: '"For we have destroyed by our evil behavior such a government as was enjoyed by these natives." The will is written.',
    lose: 'Those are not his words. The notary scratches them out. Try again.',
  });
}

// ---- 1. Lay out the city: a grid around the central plaza.
//
// Spanish towns in the Americas were laid out like a checkerboard. The central
// plaza goes in the middle, and the town hall, the major church and the
// governor's palace stand on it. Then houses fill the blocks.
const BUILDINGS = [
  { k: 'plaza', name: 'The central plaza', hint: 'The plaza goes in the very middle of the grid.' },
  { k: 'hall', name: 'The town hall', hint: 'The town hall stands on the plaza.' },
  { k: 'church', name: 'The major church', hint: 'The major church stands on the plaza.' },
  { k: 'palace', name: 'The governor\'s palace', hint: 'The governor\'s palace stands on the plaza.' },
];

function gridGame(S, g) {
  const { root } = g;
  const N = 5, CELL = 26, x0 = W / 2 - 110 - N * CELL / 2 + 60, y0 = 58;
  const cells = [];
  const map = S.add.graphics(); root.add(map);
  // streets between the blocks
  map.fillStyle(0xb89a6a, 1).fillRect(x0 - 4, y0 - 4, N * CELL + 6, N * CELL + 6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const r = S.add.rectangle(x0 + i * CELL, y0 + j * CELL, CELL - 4, CELL - 4, 0x5a7a3a).setOrigin(0).setStrokeStyle(1, 0x3a5a2a);
    r.setInteractive({ useHandCursor: true }).on('pointerdown', () => { cur = [i, j]; place(); });
    root.add(r);
    const img = S.add.image(x0 + i * CELL + (CELL - 4) / 2, y0 + j * CELL + (CELL - 4) / 2, 'c12_g_house').setVisible(false);
    root.add(img);
    cells.push({ i, j, r, img, what: null });
  }
  const cursor = S.add.rectangle(0, 0, CELL, CELL).setOrigin(0).setStrokeStyle(2, 0xffd75e); root.add(cursor);
  // the card with the next building
  const cx = 330;
  root.add(S.add.rectangle(cx, 92, 120, 70, 0x2a2030).setStrokeStyle(1, 0xe8b84a));
  const icon = S.add.image(cx, 82, 'c12_g_plaza').setScale(1.6); root.add(icon);
  const name = txt(S, cx, 104, '', { ox: 0.5, color: '#ffd75e' }); root.add(name);
  const info = txt(S, cx, 134, '', { ox: 0.5, color: '#f3ecdc', size: 8, wrap: 140, align: 'center' }); root.add(info);
  root.add(txt(S, x0 + N * CELL / 2 - 2, y0 + N * CELL + 4, 'N', { ox: 0.5, size: 8, color: '#c9b8ff' }));

  let step = 0, mistakes = 0, cur = [0, 0], done = false;
  const center = cells.find(c => c.i === 2 && c.j === 2);
  const cellAt = (i, j) => cells.find(c => c.i === i && c.j === j);
  const show = () => {
    cursor.setPosition(x0 + cur[0] * CELL - 2, y0 + cur[1] * CELL - 2);
    if (step < BUILDINGS.length) { icon.setTexture('c12_g_' + BUILDINGS[step].k); name.setText(BUILDINGS[step].name); }
    info.setText(`Mistakes ${mistakes}/3`);
  };
  const okSpot = (c, b) => {
    if (c.what) return false;
    if (b.k === 'plaza') return c === center;
    return Math.abs(c.i - 2) + Math.abs(c.j - 2) === 1;
  };
  const place = () => {
    if (g.over || done) return;
    const b = BUILDINGS[step], c = cellAt(cur[0], cur[1]);
    if (okSpot(c, b)) {
      c.what = b.k; c.img.setTexture('c12_g_' + b.k).setVisible(true).setScale(0.2);
      S.tweens.add({ targets: c.img, scale: 1, duration: 220, ease: 'Back.easeOut' });
      c.r.setFillStyle(0xd8c8a4);
      sfx.play('ok'); g.say(c.img.x, c.img.y - 16, 'Yes!', '#7ad65a');
      step++;
      if (step < BUILDINGS.length) g.msg.setText(BUILDINGS[step].hint);
      else {
        done = true;
        g.msg.setText('The blocks around them fill with houses. A grid, like a checkerboard. Every Spanish town gets the same plan.');
        cells.filter(x => !x.what).forEach((x, n) => S.time.delayedCall(80 * n, () => { x.img.setTexture('c12_g_house').setVisible(true); x.r.setFillStyle(0xc8b48e); sfx.play('pickup'); }));
        S.time.delayedCall(80 * 22 + 400, () => { sfx.play('phase'); g.finish(true); });
      }
    } else {
      mistakes++; sfx.play('bad');
      g.say(x0 + cur[0] * CELL + 11, y0 + cur[1] * CELL - 6, c.what ? 'Already built' : 'Not there', '#ff8a8a');
      g.msg.setText(c.what ? 'That block is taken.' : b.hint);
      if (mistakes >= 3) { g.msg.setText('The plan is a muddle. Tangled streets, like an old city of Europe. Start again.'); g.finish(false); }
    }
    show();
  };
  const move = (dx, dy) => { if (g.over || done) return; cur = [Math.max(0, Math.min(N - 1, cur[0] + dx)), Math.max(0, Math.min(N - 1, cur[1] + dy))]; sfx.play('select'); show(); };
  g.on('keydown-LEFT', () => move(-1, 0)); g.on('keydown-A', () => move(-1, 0));
  g.on('keydown-RIGHT', () => move(1, 0)); g.on('keydown-D', () => move(1, 0));
  g.on('keydown-UP', () => move(0, -1)); g.on('keydown-W', () => move(0, -1));
  g.on('keydown-DOWN', () => move(0, 1)); g.on('keydown-S', () => move(0, 1));
  g.on('keydown-SPACE', place); g.on('keydown-ENTER', place);
  g.msg.setText('Arrows to move, SPACE to build (or tap a block). ' + BUILDINGS[0].hint);
  g.peek = () => ({ step, mistakes, cur, done });   // for the test robot
  g.place = (i, j) => { cur = [i, j]; place(); };
  show();
}

// ---- 2. The convoy: keep the fleet together from Havana to Spain.
//
// Pirates sometimes took single ships and storms sank others, but only one
// whole fleet was ever lost (to the Dutch, in 1627). Steer between three
// sea lanes. Lose all three ships behind you and the voyage fails.
const LANES = [96, 128, 160];
const VOYAGE_MS = 42000;

function convoyGame(S, g) {
  const { root } = g;
  const top = 74, bot = 182, left = 52, right = W - 52;
  const sea = S.add.graphics(); root.add(sea);
  sea.fillStyle(0x1c4a78, 1).fillRect(left, top, right - left, bot - top);
  sea.fillStyle(0x163c64, 1); for (const y of LANES) sea.fillRect(left, y + 6, right - left, 2);
  const waves = [];
  for (let i = 0; i < 9; i++) { const w = S.add.image(left + rand(0, right - left), rand(top + 6, bot - 6), 'c12_v_wave').setAlpha(0.6); root.add(w); waves.push(w); }
  // the route bar: Havana to Spain
  const barY = 60;
  root.add(S.add.rectangle(left + 40, barY, right - left - 80, 3, 0x8a5a32).setOrigin(0, 0.5));
  root.add(txt(S, left + 4, barY - 6, 'Havana', { size: 8, color: '#f3ecdc' }));
  root.add(txt(S, right - 4, barY - 6, 'Spain', { size: 8, color: '#f3ecdc', ox: 1 }));
  const mark = S.add.image(left + 40, barY, 'c12_v_ship').setScale(0.5); root.add(mark);
  const lifeTxt = txt(S, W / 2, bot + 6, '', { ox: 0.5, color: '#ffd75e' }); root.add(lifeTxt);

  const shipX = 140;
  let lane = 1, y = LANES[1], t = 0, spawn = 1500, ships = 3, hurt = 0, done = false;
  const player = S.add.image(shipX, y, 'c12_v_ship'); root.add(player);
  // the ships that follow you, one lane-change behind
  const trail = [];
  for (let i = 0; i < 3; i++) { const s = S.add.image(shipX - 30 - i * 26, y, 'c12_v_ship').setScale(0.8); root.add(s); trail.push({ img: s, y, alive: true }); }
  const hazards = [];
  const show = () => lifeTxt.setText(`Ships still with you: ${ships}/3`);
  const steer = d => { if (g.over || done) return; lane = Math.max(0, Math.min(2, lane + d)); sfx.play('select'); };
  const spawnOne = () => {
    const r = Math.random();
    const kind = r < 0.5 ? 'pirate' : r < 0.85 ? 'storm' : 'pirate';
    const l = Math.floor(rand(0, 3)) % 3;
    const img = S.add.image(right - 10, LANES[l], kind === 'storm' ? 'c12_v_storm' : 'c12_v_pirate').setFlipX(kind !== 'storm');
    root.add(img);
    hazards.push({ img, kind, lane: l, hit: false });
    if (t > VOYAGE_MS * 0.5 && Math.random() < 0.35) {
      const l2 = (l + 1 + Math.floor(rand(0, 2))) % 3;
      const img2 = S.add.image(right - 10, LANES[l2], 'c12_v_storm'); root.add(img2);
      hazards.push({ img: img2, kind: 'storm', lane: l2, hit: false });
    }
  };
  g.tick = dt => {
    if (g.over) return;
    t += dt;
    const p = Math.min(1, t / VOYAGE_MS);
    mark.setX(left + 40 + (right - left - 80) * p);
    for (const w of waves) { w.x -= 40 * dt / 1000; if (w.x < left + 10) { w.x = right - 10; w.y = rand(top + 6, bot - 6); } }
    y += (LANES[lane] - y) * Math.min(1, dt / 90);
    player.setY(y + Math.sin(t / 300) * 1.2);
    trail.forEach((s, i) => { s.y += (y - s.y) * Math.min(1, dt / (180 + i * 120)); s.img.setY(s.y + Math.sin(t / 300 + i) * 1.2); });
    if (hurt > 0) { hurt -= dt; player.setAlpha(Math.floor(hurt / 100) % 2 ? 0.4 : 1); } else player.setAlpha(1);
    if (done) return;
    if (p >= 1) {
      done = true;
      hazards.forEach(h => S.tweens.add({ targets: h.img, alpha: 0, duration: 300 }));
      sfx.play('phase');
      g.msg.setText(ships === 3 ? 'Home to Spain with every ship. The silver is safe.' : 'Home to Spain. Some ships were lost, but the convoy held together.');
      S.time.delayedCall(800, () => g.finish(true));
      return;
    }
    spawn -= dt;
    if (spawn <= 0) { spawnOne(); spawn = Math.max(650, 1500 - t / 40) + rand(0, 400); }
    const sp = (95 + t / 600) * dt / 1000;
    for (const h of hazards) {
      h.img.x -= sp * (h.kind === 'storm' ? 0.9 : 1.15);
      if (!h.hit && h.lane === lane && Math.abs(h.img.x - shipX) < 20 && hurt <= 0) {
        h.hit = true; ships--; hurt = 1200;
        const lost = trail.filter(s => s.alive).pop();
        if (lost) { lost.alive = false; S.tweens.add({ targets: lost.img, alpha: 0, y: lost.img.y + 10, angle: 30, duration: 700 }); }
        sfx.play('bad'); S.cameras.main.shake(140, 0.004);
        g.say(shipX, y - 18, h.kind === 'storm' ? 'Storm! Ship lost' : 'Pirates! Ship lost', '#ff8a8a');
        show();
        if (ships <= 0) { done = true; g.msg.setText('The whole fleet is lost. Only the Dutch ever did that, in 1627. Try again.'); g.finish(false); return; }
      }
    }
    for (let i = hazards.length - 1; i >= 0; i--) if (hazards[i].img.x < left - 10) { hazards[i].img.destroy(); hazards.splice(i, 1); }
  };
  g.on('keydown-UP', () => steer(-1)); g.on('keydown-W', () => steer(-1));
  g.on('keydown-DOWN', () => steer(1)); g.on('keydown-S', () => steer(1));
  root.list[0].on('pointerdown', ptr => steer(ptr.y < y ? -1 : 1));
  g.msg.setText('UP and DOWN (or tap above or below) to steer. Dodge pirates and storms.');
  g.peek = () => ({ lane, ships, t, hazards: hazards.map(h => [h.lane, Math.round(h.img.x)]) });   // for the test robot
  show();
}

// ---- 3 and 4. Pick the right words.
//
// The debate: Sepulveda makes his case, you answer as Las Casas did.
// The will: the notary reads three lines, only one is Mancio Serra's own.
const DEBATE = [
  { say: 'The conquest is fully justified. Aristotle shows it.',
    right: 'The Indians are rational people who never harmed Christians. Conquering their lands is unjust.',
    wrong: ['You are right. Aristotle settles it.', 'Their lands are far away, so they do not matter.'] },
  { say: 'The Indians are not fully human.',
    right: '"The Indians are our brothers, and Christ has given his life for them."',
    wrong: ['Some of them are, some are not.', 'Only the ones who pay tribute are.'] },
  { say: 'Conversion by force is justified.',
    right: 'Conversion should take place only by peaceful means.',
    wrong: ['Force is fine, if it is quick.', 'There is no need to convert anyone at all.'] },
  { say: 'Some peoples "were born to serve."',
    right: 'The Indians have many admirable customs and accomplishments.',
    wrong: ['Then let them serve the friars instead.', 'Serving is good for everyone.'] },
];

const WILL = [
  { say: 'On the Inca realms before we came...',
    right: '"We found these realms in such order that there was not a thief, nor a vicious man."',
    wrong: ['"We found these realms in chaos, and we brought them order."', '"We found these realms empty and asleep."'] },
  { say: 'On their lands, mines and pastures...',
    right: '"Each person possessed his own property without any other seizing or occupying it."',
    wrong: ['"No one owned anything, so we took it."', '"The best fields belonged to the conquerors from the start."'] },
  { say: 'On why he writes this to the king...',
    right: '"The peace of my conscience and because of the guilt I share."',
    wrong: ['"To ask for a bigger grant of land."', '"To prove I was the bravest of the conquerors."'] },
  { say: 'On what the conquerors did...',
    right: '"We have destroyed by our evil behavior such a government as was enjoyed by these natives."',
    wrong: ['"We have improved everything we touched."', '"We have only done what the Inca did before us."'] },
];

function pickGame(S, g, rounds, o) {
  const { root } = g;
  const who = txt(S, W / 2, 54, o.who, { ox: 0.5, size: 12, color: '#c9b8ff' }); root.add(who);
  const claim = txt(S, W / 2, 68, '', { ox: 0.5, color: '#ffd75e', wrap: 360, align: 'center' }); root.add(claim);
  root.add(txt(S, W / 2, 99, o.reply, { ox: 0.5, size: 12, color: '#c9b8ff' }));
  const rows = [];
  for (let i = 0; i < 3; i++) {
    const y = 112 + i * 29;
    const box = S.add.rectangle(W / 2, y, 372, 25, 0x2a2030).setOrigin(0.5, 0).setStrokeStyle(1, 0x6a5a7a);
    box.setInteractive({ useHandCursor: true }).on('pointerdown', () => { sel = i; choose(); });
    const label = txt(S, W / 2 - 178, y + 12, '', { oy: 0.5, color: '#f3ecdc', wrap: 356, size: 12 });
    root.add(box); root.add(label);
    rows.push({ box, label, right: false });
  }
  const score = txt(S, 70, H - 41, '', { color: '#f3ecdc' }); root.add(score);
  let r = -1, sel = 0, right = 0, wrong = 0, busy = false;
  const order = shuffle(rounds.slice(0, rounds.length - 1)).concat(rounds.slice(-1));   // the last line stays last
  const show = () => {
    rows.forEach((x, i) => x.box.setStrokeStyle(i === sel ? 2 : 1, i === sel ? 0xffd75e : 0x6a5a7a));
    score.setText(`Right ${right}  Wrong ${wrong}  (need ${o.need} of ${rounds.length})`);
  };
  const next = () => {
    r++;
    if (r >= order.length) {
      const won = right >= o.need;
      g.msg.setText(won ? o.win : o.lose);
      sfx.play(won ? 'phase' : 'bad');
      g.finish(won);
      return;
    }
    const q = order[r];
    claim.setText(q.say);
    const opts = shuffle([{ s: q.right, ok: true }].concat(q.wrong.map(s => ({ s, ok: false }))));
    opts.forEach((x, i) => { rows[i].label.setText(`${i + 1}. ${x.s}`); rows[i].right = x.ok; rows[i].box.setFillStyle(0x2a2030); });
    sel = 0; busy = false;
    g.msg.setText('UP and DOWN, then SPACE (or tap, or press 1 2 3)');
    show();
  };
  const choose = () => {
    if (g.over || busy || r >= order.length) return;
    busy = true;
    const ok = rows[sel].right;
    if (ok) { right++; sfx.play('ok'); } else { wrong++; sfx.play('bad'); }
    rows.forEach(x => { if (x.right) x.box.setFillStyle(0x2f5a3a); });
    if (!ok) rows[sel].box.setFillStyle(0x6a2a2a);
    g.say(W / 2, 100, ok ? 'Yes!' : 'No', ok ? '#7ad65a' : '#ff8a8a');
    show();
    S.time.delayedCall(ok ? 900 : 1700, next);
  };
  const move = d => { if (busy) return; sel = (sel + d + 3) % 3; sfx.play('select'); show(); };
  g.on('keydown-UP', () => move(-1)); g.on('keydown-W', () => move(-1));
  g.on('keydown-DOWN', () => move(1)); g.on('keydown-S', () => move(1));
  g.on('keydown-SPACE', choose); g.on('keydown-ENTER', choose);
  g.on('keydown-ONE', () => { sel = 0; choose(); }); g.on('keydown-TWO', () => { sel = 1; choose(); }); g.on('keydown-THREE', () => { sel = 2; choose(); });
  g.peek = () => ({ r, sel, right, wrong, busy, rightIndex: rows.findIndex(x => x.right) });   // for the test robot
  g.pick = i => { sel = i; choose(); };
  next();
}

// ---------------------------------------------------------------- where to go next

// For each quest step (keyed by its "done" condition): the area, then a
// person's id (or a list, nearest wins), a special target, or a function of
// the flags for steps that move around.
const GOALS = {
  serra_met: ['cuzco', 'serra'],
  notary_met: ['cuzco', 'notary'],
  poet_met: ['mexico', 'poet'],
  grid_won: ['mexico', 'planner'],
  silk_got: ['mexico', 'manila'],
  goods_loaded: ['havana', 'admiral'],
  convoy_won: ['havana', 'admiral'],
  registered: ['spain', 'board'],
  debate_won: ['spain', 'lascasas'],
  paulista_met: ['brazil', 'paulista'],
  'gold>=5': ['brazil', 'gold'],
  gold_taxed: ['brazil', 'collector'],
  plot_heard: ['brazil', 'tiradentes'],
  will_won: ['cuzco', 'notary'],
  'shards>=15': [null, 'shard'],
  never: ['cuzco', 'gate'],
};

const stepKey = s => [].concat(s.done)[0];
const goalOf = s => s && (GOALS[stepKey(s)] || s.door);

// The goal line and arrow follow the first unfinished step that happens in
// the area you are in, else the first unfinished step anywhere.
function pickGoal(S) {
  const st = S.c12;
  const steps = [];
  for (const q of S.world.quests || []) {
    if (q.start && !S.ok(q.start)) continue;
    const step = q.steps.find(x => !S.ok(x.done));
    if (step) steps.push(step);
  }
  const here = steps.find(x => (goalOf(x) || [])[0] === st.id);
  // shards are everywhere: chase them only when nothing else is left
  const pick = here || steps.find(x => stepKey(x) !== 'shards>=15' && stepKey(x) !== 'never') || steps[0];
  if (pick) { st.goal = goalOf(pick) || null; S.goalText = pick.text; }
  else st.goal = S.state.shards >= S.need ? GOALS.never : GOALS['shards>=15'];
  if (st.goal === GOALS['shards>=15'] && S.state.shards >= S.need) st.goal = GOALS.never;
}

// Which exit of area "from" starts the shortest way to area "to".
function nextExit(S, from, to) {
  const A = S.world.areas, prev = { [from]: null }, queue = [from];
  while (queue.length) {
    const a = queue.shift();
    if (a === to) break;
    for (const [ch, e] of Object.entries(A[a].exits || {})) {
      if (!(e.to in prev)) { prev[e.to] = [a, ch]; queue.push(e.to); }
    }
  }
  if (!(to in prev)) return null;
  let a = to;
  while (prev[a] && prev[a][0] !== from) a = prev[a][0];
  return prev[a] ? prev[a][1] : null;
}

// The spot to point at, in world pixels: feet (x, y) and how tall it is (h).
export function goalTarget(S) {
  const st = S.c12, g = st.goal;
  if (!g) return null;
  const f = flags(S);
  const [area] = g;
  let what = g[1];
  if (typeof what === 'function') what = what(f);
  const me = { x: S.px, y: S.py };
  const near = list => list.sort((a, b) => dist(a, me) - dist(b, me))[0] || null;
  const shard = () => near((S.shards || []).filter(s => !S.state.taken[s.eid] && s.img.active !== false).map(s => ({ x: s.x, y: s.y, h: 14 })));
  if (what === 'shard') {
    const here = shard();
    if (here) return here;
    // none left here: point to the nearest area that still has one
    const left = Object.entries(S.world.areas).filter(([id, a]) => id !== st.id && a.map.some((row, y) => [...row].some((c, x) => c === '*' && !S.state.taken[`${id}:${x},${y}`])));
    if (!left.length) return null;
    const ch = nextExit(S, st.id, left[0][0]), spots = ch && S.exits[ch];
    return spots && spots.length ? { x: spots[Math.floor(spots.length / 2)].x, y: spots[Math.floor(spots.length / 2)].y, h: 6 } : null;
  }
  if (area && area !== st.id) {
    const ch = nextExit(S, st.id, area), spots = ch && S.exits[ch];
    if (!spots || !spots.length) return null;
    const e = spots[Math.floor(spots.length / 2)];
    return { x: e.x, y: e.y, h: 6 };
  }
  if (what === 'gold') return near(S.items.filter(it => it.def.sprite === 'c12_gold' && it.img.visible && !S.state.taken[it.eid]).map(it => ({ x: it.x, y: it.y, h: 12 })));
  if (String(what).startsWith('door:')) return doorTarget(S, what);
  if (what === 'gate') return S.gate ? { x: S.gate.x, y: S.gate.y, h: 40 } : null;
  const names = [].concat(what);
  return near(S.npcs.filter(n => names.includes(n.def.id) && n.img.visible && n.x > -900).map(n => ({ x: n.x, y: n.y, h: n.def.sprite === 'c12_serra_bed' ? 22 : 34 })));
}

function goalArrow(S, time) {
  const st = S.c12, a = st.goalArrow;
  if (!a) return;
  const t = S.busy() ? null : goalTarget(S);
  if (!t || Math.hypot(t.x - S.px, t.y - S.py) < 22) { a.setVisible(false); return; }
  const Z = S.Z, m = 12, top = 46, bot = H - 26;   // below the HUD chips
  const px = (S.px - S.camX) * Z, py = (S.py - 12 - S.camY) * Z;
  const sx = (t.x - S.camX) * Z, sy = (t.y - t.h - 10 - S.camY) * Z;
  if (sx > m && sx < W - m && sy > top && sy < bot) {
    a.setPosition(Math.round(sx), Math.round(sy - 3 + 3 * Math.sin(time / 170))).setRotation(Math.PI / 2);
  } else {
    const ang = Math.atan2(sy - py, sx - px), dx = Math.cos(ang), dy = Math.sin(ang);
    let k = Infinity;
    if (dx > 0.001) k = Math.min(k, (W - m - px) / dx);
    if (dx < -0.001) k = Math.min(k, (m - px) / dx);
    if (dy > 0.001) k = Math.min(k, (bot - py) / dy);
    if (dy < -0.001) k = Math.min(k, (top - py) / dy);
    k = Math.max(0, k - 2 - 2 * Math.sin(time / 150));
    a.setPosition(Math.round(px + dx * k), Math.max(top, Math.round(py + dy * k))).setRotation(ang);
  }
  a.setVisible(true);
}
