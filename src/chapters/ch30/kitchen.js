// The kitchen of the Moscow burger restaurant, 1990: chapter 30's burger quest.
//
// A grill with four spots. Each patty has a bar: flip it while the marker is in
// the GREEN zone, then take it off in the green zone again. The middle of the
// green zone is "perfect". Left too long, it burns. Customers hold order
// tickets with a patience bar; give them their burgers before they walk off.
// Every two customers the line speeds up.
//
// Shared by both players through the co-op mission (see coop30.js):
//   cooked  burgers finished (only the cook writes it)
//   line    what each customer has been given, "1,2,x,0" (only the server
//           writes it; x = walked off)
//   served  customers fed
// Alone, one player cooks and serves. With a partner in Moscow, the cook runs
// the grill and the server hands the burgers over.
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

export const SERVE = 6;                        // customers to feed
const SIZES = [1, 1, 2, 2, 3, 2, 3, 2];        // burgers on each ticket
export const sizeOf = k => SIZES[k < SIZES.length ? k : 4 + (k % 4)];
export const RUSH = [                          // by customers fed: 0-1, 2-3, 4+
  { name: 'Opening time', side: 3400, win: 1700, late: 1900, open: 2, patience: 26000, each: 8000 },
  { name: 'The line grows', side: 2900, win: 1400, late: 1600, open: 3, patience: 22000, each: 7000 },
  { name: 'RUSH HOUR', side: 2400, win: 1150, late: 1300, open: 3, patience: 17000, each: 6500 },
];
export const rushOf = served => RUSH[Math.min(2, Math.floor(served / 2))];

const lineOf = m => String(m.get('line', '') || '').split(',').filter(v => v !== '');
const full = (v, k) => v !== 'x' && +v >= sizeOf(k);
export const stock = m => Math.max(0, m.get('cooked', 0) - lineOf(m).reduce((a, v) => a + (v === 'x' ? 0 : +v), 0));

// The customers at the window now: the first few not yet fed or gone.
export function tickets(m) {
  const line = lineOf(m), served = m.get('served', 0), out = [];
  const open = Math.min(rushOf(served).open, SERVE - served);
  for (let k = 0; out.length < open; k++) {
    const v = line[k] || '0';
    if (v !== 'x' && !full(v, k)) out.push({ k, got: +v, need: sizeOf(k) });
  }
  return out;
}
function setLine(m, k, v) {
  const line = lineOf(m);
  while (line.length <= k) line.push('0');
  line[k] = String(v);
  m.setState('line', line.join(','));
}

// How a patty is doing. u runs from 0 along its bar.
export function zone(p, now) {
  const t = now - p.t0, r = p.r;
  return t < r.side ? 'raw' : t <= r.side + r.win ? 'green' : t <= r.side + r.win + r.late ? 'late' : 'burnt';
}
const perfect = (p, now) => Math.abs(now - p.t0 - p.r.side - p.r.win / 2) <= p.r.win * 0.22;

const FACES = ['c30_muscovite', 'c30_babushka', 'c30_farmer', 'c30_economist'];
const SPOT_X = i => 92 + i * 74;
const GRILL_Y = 176;
const TICKET_X = i => 112 + i * 104;
const BAR_W = 62;
const INK = '#f3ecdc', GOLD = '#ffe6a8', SOFT = '#c8ccd8', GOOD = '#b0f090', BAD = '#ff9a8a';

// ---------------------------------------------------------------- the patties
// Painted as ground beef seen from a little above: a thick disc with a ragged
// edge. The sides brown from the grill upward (time to flip), the second side
// shows a seared crust with grill marks, a forgotten one turns to charcoal.
const PW = 58, PH = 34, RX = 26, RY = 11, THICK = 8;
const noise = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const RAW = { base: '#cf5f5c', dark: '#a83f44', light: '#e8857a', fat: '#f6d3c4', side: '#b04a4a', sideDark: '#8c3438' };
const COOK = { base: '#7a4224', dark: '#4e2614', light: '#a5632f', fat: '#cf9152', side: '#6a3820', sideDark: '#472212' };
const CHAR = { base: '#231a18', dark: '#0e0a0a', light: '#3d302c', fat: '#6a5a54', side: '#1c1413', sideDark: '#0c0808' };
// look: [top colours, how far up the side is browned 0..1, side colours, extra]
const LOOKS = {
  c30_k_raw: [RAW, 0, RAW], c30_k_ready: [RAW, 0.62, RAW, 'juice'], c30_k_seared: [COOK, 0.45, RAW, 'marks'],
  c30_k_done: [COOK, 1, COOK, 'marks'], c30_k_burnt: [CHAR, 1, CHAR],
};
function paintPatties(S) {
  if (!S.textures) return;
  for (const [key, [top, brown, under, extra]] of Object.entries(LOOKS)) {
    if (S.textures.exists(key)) continue;
    const tex = S.textures.createCanvas(key, PW, PH), c = tex.getContext();
    const dot = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const cx = PW / 2, cy = RY + 2;
    // the ragged edge: the radius wobbles with the angle
    const edge = a => 1 + 0.045 * Math.sin(a * 7 + 1) + 0.035 * Math.sin(a * 13 + 4) + (noise(Math.round(a * 14), 0, 9) - 0.5) * 0.07;
    const onTop = (x, y, grow = 0) => { const dx = (x + 0.5 - cx) / (RX + grow), dy = (y + 0.5 - cy) / (RY + grow), d = Math.hypot(dx, dy), e = edge(Math.atan2(dy, dx)); return d <= e ? d / e : null; };
    for (let x = 0; x < PW; x++) {
      let low = -1;
      for (let y = 0; y < PH; y++) if (onTop(x, y) !== null) low = y;
      if (low < 0) continue;
      const deep = THICK - (Math.abs(x + 0.5 - cx) > RX - 3 ? 2 : 0);
      for (let j = 1; j <= deep; j++) {   // the side, crumbly, browned from the bottom
        const n = noise(x, low + j, 3), col = j > deep * (1 - brown) + (noise(x >> 1, 1, 5) - 0.5) * 2 ? (under === CHAR ? CHAR : COOK) : under;
        dot(n < 0.2 ? col.sideDark : n > 0.86 ? col.light : col.side, x, low + j);
      }
      dot('#1c0e0c', x, low + deep + 1);
    }
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const d = onTop(x, y);
      if (d === null) continue;
      // clumps of ground meat: short strands two pixels wide
      const n = noise((x + (y >> 1)) >> 1, y, 1), m = noise(x, y, 2);
      let col = n < 0.27 ? top.dark : n > 0.74 ? top.light : top.base;
      if (m > 0.945) col = top.fat; else if (m < 0.05) col = top.dark;
      if (d > 0.86) col = y < cy ? top.light : top.dark;
      dot(col, x, y);
      if (onTop(x, y - 1) === null) dot('#1c0e0c', x, y - 1);
      if (onTop(x - 1, y) === null) dot('#1c0e0c', x - 1, y);
      if (onTop(x + 1, y) === null) dot('#1c0e0c', x + 1, y);
    }
    if (extra === 'marks') for (let k = -2; k <= 2; k++) for (let y = 0; y < PH; y++) {
      const x = Math.round(cx + k * 10 + (cy - y) * 0.9);
      for (let i = 0; i < 3; i++) if (onTop(x + i, y, -3) !== null) dot(i === 1 ? '#1e0c06' : '#3a1a0c', x + i, y);
      if (onTop(x + 3, y, -3) !== null) dot('#b8743a', x + 3, y);
    }
    if (extra === 'juice') for (const [x, y] of [[18, 9], [31, 7], [38, 15], [24, 17], [44, 11]]) { dot('#8a1c28', x, y, 3, 2); dot('#ffd0c8', x, y); }
    if (top !== CHAR) { c.globalAlpha = 0.45; dot('#fff4d8', 14, 8, 6, 1); dot('#fff4d8', 16, 7, 3, 1); dot('#fff4d8', 34, 17, 3, 1); c.globalAlpha = 1; }
    else for (const [x, y] of [[20, 9], [33, 14], [40, 8]]) { dot('#ff6a2a', x, y, 2, 1); }
    tex.refresh();
  }
}

// api: { m, can(role) -> true or why not, partner(), close(won) }
export function openKitchen(S, api) {
  const m = api.m;
  const root = S.panel('BURGERS  -  MOSCOW, 1990');
  const K = {
    S, root, spots: [null, null, null, null], sel: 0, over: false, ended: false,
    opened: S.time.now, waits: {}, perfects: 0, burnt: 0, walked: 0, rush: null,
  };
  const add = o => { root.add(o); return o; };
  const t = (x, y, s, size = 12, color = INK, o = {}) => add(txt(S, x, y, s, { size, color, ...o }));
  const box = (x, y, w, h, col, a = 1) => add(S.add.rectangle(x, y, w, h, col, a).setOrigin(0));
  const gfx = () => add(S.add.graphics());
  const has = key => !S.textures || S.textures.exists(key);
  paintPatties(S);

  // ---------------- the room: street window, griddle, pass counter
  const bg = gfx();
  const R = (c, x, y, w, h, a = 1) => { bg.fillStyle(c, a); bg.fillRect(x, y, w, h); };
  R(0x3a2226, 42, 48, 396, 196);
  for (let y = 50; y < 242; y += 8) for (let x = 44 + (y / 8 % 2) * 9; x < 428; x += 18) R(0x4a2c30, x, y, 16, 6);
  // the window onto the street, where the line stands
  R(0x20181c, 56, 49, 368, 66);
  for (let y = 0; y < 62; y += 2) R(y < 34 ? 0x7a94b8 : 0x8a7a70, 59, 51 + y, 362, 2, 1);
  for (let x = 64; x < 410; x += 34) { R(0x4a5670, x, 62 + (x % 3) * 4, 28, 24 - (x % 3) * 4); for (let w = 4; w < 26; w += 8) R(0xffd98a, x + w, 72, 3, 4, 0.8); }
  for (let x = 56; x < 424; x += 16) { R(x / 16 % 2 < 1 ? 0xc8372a : 0xffd85a, x, 49, 16, 6); }
  // griddle
  R(0x8a8e98, 56, 134, 304, 76); R(0x23212a, 60, 140, 296, 62); R(0x3a3844, 60, 140, 296, 2);
  for (let x = 66; x < 350; x += 11) R(0x2d2b35, x, 146, 2, 52);
  R(0xc8372a, 56, 206, 304, 5); R(0xffd85a, 56, 211, 304, 2);
  // the pass
  R(0xe0d8cc, 366, 134, 62, 76); R(0xf8f4e8, 366, 134, 62, 4); R(0xc8372a, 366, 206, 62, 5); R(0xffd85a, 366, 211, 62, 2);
  const queue = [];
  if (S.textures) for (let i = 0; i < 9; i++) { const key = FACES[(i * 3) % 4]; if (has(key)) queue.push(add(S.add.image(70 + i * 42, 113, key).setOrigin(0.5, 1).setAlpha(0.45))); }

  const rushT = t(56, 30, '', 12, GOLD);
  const fedT = t(424, 30, '', 12, GOLD, { ox: 1 });
  const feed = t(240, 215, '', 13, GOLD, { ox: 0.5 });
  t(56, 231, 'Arrows pick a spot. SPACE cooks, ENTER hands over.', 11, SOFT);
  const note = (s, col = GOLD) => feed.setText(s).setColor(col);
  const stockT = t(397, 142, '', 12, '#3a2020', { ox: 0.5 });
  const pileG = gfx();

  // ---------------- tickets
  const cards = [0, 1, 2].map(i => {
    const x = TICKET_X(i);
    const c = { box: box(x - 46, 52, 94, 60, 0xf8f4e8), rim: box(x - 46, 52, 94, 3, 0xc8372a), g: gfx(), face: null, k: -1 };
    c.num = t(x + 14, 57, '', 12, '#5a3a3a', { ox: 0.5 });
    c.wait = t(x + 14, 70, '', 11, '#8a2018', { ox: 0.5 });
    c.zone = box(x - 46, 52, 94, 60, 0x000000, 0.001).setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (c.k >= 0) K.serve(c.k); });
    return c;
  });

  // ---------------- grill spots
  const views = [0, 1, 2, 3].map(i => {
    const x = SPOT_X(i);
    const v = { sel: add(S.add.rectangle(x, GRILL_Y - 6, 70, 68, 0xffe6a8, 0).setStrokeStyle(2, 0xffe6a8)), under: gfx() };
    const meat = () => add(S.add.image(x, GRILL_Y, has('c30_k_raw') ? 'c30_k_raw' : '__DEFAULT').setVisible(false));
    v.a = meat(); v.b = meat(); v.g = gfx();
    v.word = t(x, GRILL_Y - 30, '', 14, INK, { ox: 0.5 });
    v.sub = t(x, GRILL_Y + 18, '', 11, SOFT, { ox: 0.5 });
    v.zone = box(x - 36, GRILL_Y - 40, 72, 68, 0x000000, 0.001).setInteractive({ useHandCursor: true }).on('pointerdown', () => { K.sel = i; K.act(i); });
    return v;
  });

  add(button(S, 362, 230, 68, 13, 'Leave (Esc)', () => K.leave(), { size: 11 }));

  // ---------------- the cook's job: put on, flip, take off, scrape
  K.act = (i = K.sel) => {
    if (K.over) return;
    const why = api.can('cook');
    if (why !== true) { note(why, BAD); sfx.play('bad'); return; }
    const now = S.time.now, p = K.spots[i], x = SPOT_X(i);
    if (!p) {
      K.spots[i] = { t0: now, side: 1, r: rushOf(m.get('served', 0)), flipPerfect: false, rang: false };
      sfx.play('pickup'); note('Sizzle. Flip it in the green.', INK); return draw();
    }
    const z = zone(p, now);
    if (z === 'burnt') { K.spots[i] = null; sfx.play('pickup'); note('Scraped off. Start a fresh one.', SOFT); return draw(); }
    if (z === 'raw') { sfx.play('bad'); note(p.side === 1 ? 'Too soon to flip. Wait for green.' : 'Still raw inside. Wait for green.', BAD); return; }
    const good = z === 'green' && perfect(p, now);
    if (good) { K.perfects++; burst(S, x, GRILL_Y - 8, 0xffe6a8, 10, 22); }
    if (p.side === 1) {
      Object.assign(p, { t0: now, side: 2, flipPerfect: good, rang: false, flipped: now });
      sfx.play('crack'); note(good ? 'PERFECT flip!' : z === 'late' ? 'Flipped, a bit late.' : 'Flipped!', good ? GOOD : INK);
    } else {
      K.spots[i] = null;
      m.setState('cooked', m.get('cooked', 0) + 1);
      sfx.play('ok'); burst(S, 397, 170, 0xf2b134, 8, 18);
      note(good ? 'PERFECT burger!' : 'Burger up. Hand it to a customer.', good ? GOOD : INK);
    }
    draw();
  };

  // ---------------- the server's job: a burger to a customer
  K.serve = k => {
    if (K.over) return;
    const why = api.can('server');
    if (why !== true) { note(why, BAD); sfx.play('bad'); return; }
    if (!stock(m)) { note('No burger ready. Cook one first.', BAD); sfx.play('bad'); return; }
    const list = tickets(m);
    if (k === undefined) {   // the one who has waited longest
      const least = list.slice().sort((a, b) => left(a.k) - left(b.k))[0];
      if (!least) return;
      k = least.k;
    }
    const tk = list.find(q => q.k === k);
    if (!tk) return;
    const i = list.indexOf(tk), got = tk.got + 1;
    setLine(m, k, got);
    sfx.play('ok'); burst(S, TICKET_X(i), 84, 0xf2b134, 8, 18);
    if (got >= tk.need) {
      const n = Math.min(SERVE, m.get('served', 0) + 1);
      delete K.waits[k];
      m.setState('served', n);
      sfx.play('phase');
      note(`Order complete! Fed ${n}/${SERVE}`, GOOD);
      if (n >= SERVE) { m.setState('done', true); K.win(); }
    } else note(`${tk.need - got} more for this one.`, INK);
    draw();
  };

  const waitFor = k => {
    const r = rushOf(m.get('served', 0));
    return K.waits[k] || (K.waits[k] = { at: S.time.now, ms: r.patience + r.each * (sizeOf(k) - 1) });
  };
  const left = k => { const w = waitFor(k); return Math.max(0, 1 - (S.time.now - w.at) / w.ms); };

  // ---------------- drawing
  const drawSpot = (i, now) => {
    const v = views[i], p = K.spots[i], x = SPOT_X(i), g = v.g;
    g.clear(); v.under.clear();
    v.sel.setStrokeStyle(2, 0xffe6a8, K.sel === i && !K.over ? 1 : 0);
    if (!p) { v.a.setVisible(false); v.b.setVisible(false); v.word.setText(''); v.sub.setText('+ patty').setColor('#8a8e9c'); return; }
    const z = zone(p, now), el = now - p.t0, total = p.r.side + p.r.win + p.r.late;
    // the meat: one picture, with the next one fading in over it as it cooks
    const hop = p.flipped && now - p.flipped < 260 ? (now - p.flipped) / 260 : null;
    const turning = hop !== null && hop < 0.5;   // still showing the side we just cooked
    const [from, to, mix] = z === 'burnt' ? ['c30_k_burnt', null, 0]
      : p.side === 1 || turning ? ['c30_k_raw', 'c30_k_ready', turning ? 1 : Math.min(1, el / p.r.side)]
      : ['c30_k_seared', 'c30_k_done', Math.min(1, el / (p.r.side + p.r.win))];
    const lift = hop === null ? 0 : Math.round(Math.sin(hop * Math.PI) * 22);
    const flat = hop === null ? 1 : Math.max(0.12, Math.abs(Math.cos(hop * Math.PI)));
    v.under.fillStyle(0x000000, 0.4); v.under.fillEllipse(x + 2, GRILL_Y + 10, 54 - lift, 20 - lift / 2);
    if (z !== 'burnt') { v.under.fillStyle(0xff7a2a, 0.22); v.under.fillEllipse(x, GRILL_Y + 9, 62, 20); }
    v.a.setVisible(true).setTexture(from).setPosition(x, GRILL_Y - lift).setScale(1, flat);
    v.b.setVisible(!!to).setPosition(x, GRILL_Y - lift).setScale(1, flat);
    if (to) v.b.setTexture(to).setAlpha(mix);
    for (let k = 0; k < 4; k++) {   // spits of fat, then smoke
      const q = ((now + k * 317 + i * 91) % 900) / 900;
      if (z === 'burnt' || z === 'late') { g.fillStyle(z === 'burnt' ? 0x6a6670 : 0xc8c4cc, (1 - q) * 0.75); g.fillCircle(x - 14 + k * 9 + q * 6, GRILL_Y - 8 - q * 24, 3 + q * 4); }
      else { g.fillStyle(0xffe6a0, 1 - q); g.fillRect(x - 27 + k * 18, GRILL_Y + 13 - Math.round(q * 9), 2, 2); }
    }
    // the bar: amber = cooking, GREEN = now, red = hurry
    const bx = x - BAR_W / 2, by = GRILL_Y - 40, px = ms => Math.round(BAR_W * ms / total);
    g.fillStyle(0x101014, 1); g.fillRect(bx - 2, by - 2, BAR_W + 4, 12);
    g.fillStyle(0x7a6428, 1); g.fillRect(bx, by, px(p.r.side), 8);
    g.fillStyle(z === 'green' ? 0x6aff5a : 0x2f9a3a, 1); g.fillRect(bx + px(p.r.side), by, px(p.r.win), 8);
    g.fillStyle(0xfff0a0, 0.9); g.fillRect(bx + px(p.r.side + p.r.win * 0.28), by + 3, px(p.r.win * 0.44), 2);
    g.fillStyle(0xb83a2a, 1); g.fillRect(bx + px(p.r.side + p.r.win), by, BAR_W - px(p.r.side + p.r.win), 8);
    const mx = bx + Math.min(BAR_W, px(el));
    g.fillStyle(0xffffff, 1); g.fillRect(mx - 1, by - 4, 3, 15);
    v.word.setText(z === 'green' ? (p.side === 1 ? 'FLIP!' : 'TAKE!') : z === 'late' ? 'HURRY!' : z === 'burnt' ? 'BURNT' : '')
      .setColor(z === 'green' ? '#8aff7a' : '#ff8a7a').setY(GRILL_Y - 60 + (z === 'green' && now % 300 < 150 ? -2 : 0));
    v.sub.setText(z === 'burnt' ? 'scrape it' : 'side ' + p.side).setColor(SOFT);
    if (z === 'green' && !p.rang) { p.rang = true; sfx.play('select'); }
  };

  const burgerIcon = (g, x, y, on) => {
    g.fillStyle(on ? 0xd89a4a : 0xc8c0b4, 1); g.fillEllipse(x, y - 4, 18, 9);
    if (on) { g.fillStyle(0x4aa83a, 1); g.fillRect(x - 9, y - 2, 18, 3); g.fillStyle(0x6a3a22, 1); g.fillRect(x - 8, y + 1, 16, 3); }
    else { g.fillStyle(0xaaa298, 1); g.fillRect(x - 8, y, 16, 2); }
    g.fillStyle(on ? 0xc88a3a : 0xc8c0b4, 1); g.fillRect(x - 8, y + 4, 16, 3);
  };

  const drawTickets = () => {
    const list = K.over ? [] : tickets(m);
    cards.forEach((c, i) => {
      const tk = list[i], x = TICKET_X(i);
      c.box.setVisible(!!tk); c.rim.setVisible(!!tk); c.g.clear();
      c.k = tk ? tk.k : -1;
      if (c.face) c.face.setVisible(!!tk);
      if (!tk) { c.num.setText(''); c.wait.setText(''); return; }
      const key = FACES[tk.k % 4];
      if (S.textures && has(key)) {
        if (!c.face) c.face = add(S.add.image(x - 31, 109, key).setOrigin(0.5, 1));
        else c.face.setTexture(key);
      }
      const u = left(tk.k);
      c.num.setText(`wants ${tk.need}`);
      c.wait.setText(u < 0.3 ? 'hurry up!' : '');
      for (let b = 0; b < tk.need; b++) burgerIcon(c.g, x + 16 + (b - (tk.need - 1) / 2) * 19, 91, b < tk.got);
      c.g.fillStyle(0x3a3a44, 1); c.g.fillRect(x - 10, 101, 52, 6);
      c.g.fillStyle(u > 0.55 ? 0x4aa83a : u > 0.3 ? 0xe0a030 : 0xd83a2a, 1); c.g.fillRect(x - 9, 102, Math.round(50 * u), 4);
    });
  };

  const drawPass = () => {
    const n = stock(m);
    pileG.clear();
    for (let i = 0; i < Math.min(8, n); i++) burgerIcon(pileG, 383 + (i % 2) * 26, 194 - Math.floor(i / 2) * 10, true);
    stockT.setText('ready ' + n);
  };

  const draw = () => {
    if (K.ended) return;
    const now = S.time.now, served = m.get('served', 0), r = rushOf(served);
    for (let i = 0; i < 4; i++) drawSpot(i, now);
    drawTickets(); drawPass();
    fedT.setText(`Fed ${served}/${SERVE}`);
    rushT.setText(r.name).setColor(r === RUSH[2] ? BAD : GOLD);
    queue.forEach((im, i) => im.setVisible(i < 9 - served));
  };

  // ---------------- every frame: patience, burning, the rush speeding up
  K.tick = () => {
    if (K.over) return;
    const now = S.time.now, r = rushOf(m.get('served', 0));
    if (r !== K.rush) {
      if (K.rush) { sfx.play('phase'); note(r === RUSH[2] ? 'RUSH HOUR! Everything is faster.' : 'The line grows. Faster now!', '#ffb060'); }
      K.rush = r;
    }
    K.spots.forEach(p => { if (p && !p.smoked && zone(p, now) === 'burnt') { p.smoked = true; K.burnt++; sfx.play('bad'); note('A patty burnt! Press it to scrape.', BAD); } });
    // only the one serving decides that a customer has waited too long
    const serving = !api.partner() || api.mine('server');
    for (const tk of tickets(m)) {
      if (left(tk.k) > 0 || !serving) continue;
      delete K.waits[tk.k];
      K.walked++;
      setLine(m, tk.k, 'x');
      sfx.play('bad'); note('A customer gave up waiting.', BAD);
    }
    if (m.get('done', false)) return K.win();
    draw();
  };

  // ---------------- the end card
  K.win = () => {
    if (K.over) return;
    K.over = true;
    S.time.delayedCall(700, () => {
      if (!root.active && root.active !== undefined) return;
      K.ended = true;
      const misses = K.burnt + K.walked, stars = misses === 0 ? 3 : misses <= 2 ? 2 : 1;
      box(42, 48, 396, 196, 0x120e1c);
      t(240, 68, 'Everyone got a burger!', 16, GOLD, { ox: 0.5 });
      for (let i = 0; i < 3; i++) add(S.add.star(216 + i * 24, 100, 5, 4, 9, i < stars ? 0xffe6a8 : 0x3a3a44).setStrokeStyle(1, 0x6a5a30));
      t(240, 118, `Perfect: ${K.perfects}   Burnt: ${K.burnt}   Walked off: ${K.walked}`, 13, INK, { ox: 0.5 });
      t(240, 142, 'What you just learned', 12, SOFT, { ox: 0.5 });
      t(240, 158, 'In 1990, after 14 years of talks, an American burger restaurant opened in Moscow. People came to taste the West: a new world of contacts with foreigners.', 12, INK, { ox: 0.5, wrap: 340, align: 'center' });
      add(button(S, 200, 214, 80, 16, 'Continue', () => K.leave(), { size: 12 }));
    });
  };

  // ---------------- keys and clean up
  const down = ev => {
    if (S.time.now - K.opened < 200 || ev.repeat) return;
    const c = ev.code;
    if (K.ended) { if (c === 'Space' || c === 'Enter' || c === 'Escape') K.leave(); return; }
    if (c === 'Escape') return K.leave();
    if (K.over) return;
    if (c === 'ArrowLeft') K.sel = (K.sel + 3) % 4;
    else if (c === 'ArrowRight') K.sel = (K.sel + 1) % 4;
    else if (/^(Digit|Numpad)[1-4]$/.test(c)) { K.sel = +c.slice(-1) - 1; K.act(); }
    else if (c === 'Space') K.act();
    else if (c === 'Enter') K.serve();
    draw();
  };
  const upd = () => K.tick();
  K.drop = () => {   // stop listening (also when the panel is closed some other way)
    if (K.gone) return;
    K.gone = true;
    S.input.keyboard.off('keydown', down); S.events.off('update', upd);
    if (typeof window !== 'undefined' && window.__kitchen === K) window.__kitchen = null;
  };
  K.leave = () => {
    if (K.gone) return;
    K.drop();
    S.closeOverlay();
    api.close(K.ended || !!m.get('done', false));
  };
  S.input.keyboard.on('keydown', down);
  S.events.on('update', upd);
  root.once('destroy', K.drop);
  if (typeof window !== 'undefined') window.__kitchen = K;   // for a test robot
  note(api.partner() ? 'Two of you: one cooks, one serves.' : 'Put a patty on. Flip it when the bar turns green.', INK);
  draw();
  return K;
}
