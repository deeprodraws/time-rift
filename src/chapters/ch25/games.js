// Chapter 25's own minigames. The action is the history:
//   relay   aim a dish and link the world, one new link at a time, in order
//   chain   be the dock dispatcher: switch each container to the dock for
//           what the company was after (cheap labor, raw materials, money)
//   valves  shut the pipes each agreement on the planet's air went after
// Facts from Stearns, World Civilizations, ch 25, in our own words.
// playGame(S, root, kind, onEnd) draws inside S.panel. onEnd(won) closes it.
import { txt, button, burst } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { shuffle } from '../../core/util.js';

const fit = (t, w, min = 8) => { let s = parseInt(t.style.fontSize, 10); while (t.width > w && s > min) t.setFontSize(--s); return t; };

const L = 48, R = 432, MID = 240;
const INK = '#f3ecdc', GOLD = '#ffe6a8', SOFT = '#b8bcc8', GOOD = '#b0d890', BAD = '#ff9a8a';

export function playGame(S, root, kind, onEnd) {
  const spec = GAMES[kind];
  const E = { S, root, spec, hearts: 3, over: false, keys: {}, pointer: null };
  window.__learn = E;   // for a test robot
  const down = ev => { E.keys[ev.code] = true; if (!E.over && E.key) E.key(ev.code); else if (E.endKey) E.endKey(ev.code); };
  const up = ev => { E.keys[ev.code] = false; };
  const upd = (t, d) => { if (E.tick && !E.over) E.tick(Math.min(d, 50)); };
  S.input.keyboard.on('keydown', down);
  S.input.keyboard.on('keyup', up);
  S.events.on('update', upd);
  const timers = [];
  root.once('destroy', () => {
    S.input.keyboard.off('keydown', down); S.input.keyboard.off('keyup', up); S.events.off('update', upd);
    timers.forEach(t => t.remove(false));
    if (window.__learn === E) window.__learn = null;
  });

  E.add = o => { E.layer.add(o); return o; };
  E.t = (x, y, s, size = 12, color = INK, o = {}) => E.add(txt(S, x, y, s, { size, color, ...o }));
  E.box = (x, y, w, h, col, a = 1) => E.add(S.add.rectangle(x, y, w, h, col, a));
  E.img = (x, y, key) => E.add(S.add.image(x, y, key).setOrigin(0.5, 1));
  E.button = (x, y, w, h, label, fn) => E.add(button(S, x, y, w, h, label, fn, { size: 12 }));
  E.later = (ms, fn) => { const layer = E.layer; const t = S.time.delayedCall(ms, () => { if (layer === E.layer && layer.active) fn(); }); timers.push(t); return t; };
  E.say = (s, col = INK) => E.feed.setText(s).setColor(col);
  E.good = why => { sfx.play('ok'); if (why) E.say(why, GOOD); };
  E.bad = why => {
    if (E.over) return false;
    E.hearts--;
    sfx.play('bad'); S.cameras.main.shake(160, 0.006);
    const h = E.icons[E.hearts];
    if (h) S.tweens.add({ targets: h, scale: 0, duration: 250 });
    if (why) E.say(why, BAD);
    if (E.hearts <= 0) { E.over = true; E.later(1800, () => end(false)); return false; }
    return true;
  };
  E.win = () => { if (E.over) return; E.over = true; E.later(900, () => end(true)); };

  const fresh = () => {
    if (E.layer) E.layer.destroy(true);
    E.layer = S.add.container(0, 0);
    root.add(E.layer);
  };
  const end = won => {
    E.over = true; E.tick = null; E.key = null;
    fresh();
    sfx.play(won ? 'phase' : 'bad');
    E.t(MID, 54, won ? 'Done!' : 'You did not make it', 16, won ? GOLD : BAD, { ox: 0.5 });
    if (won) for (let i = 0; i < 3; i++) E.add(S.add.star(MID - 24 + i * 24, 84, 5, 4, 9, i < E.hearts ? 0xffe6a8 : 0x3a3a44).setStrokeStyle(1, 0x6a5a30));
    E.t(MID, 108, 'What you just learned', 12, SOFT, { ox: 0.5 });
    let y = 124;
    spec.learn.forEach(s => { y += E.t(L + 14, y, '- ' + s, 12, INK, { wrap: R - L - 28 }).height + 4; });
    const go = () => { E.endKey = null; onEnd(won); };
    const again = () => { E.endKey = null; start(); };
    if (won) E.button(MID - 40, 222, 80, 16, 'Continue', go);
    else { E.button(MID - 92, 222, 84, 16, 'Try again', again); E.button(MID + 8, 222, 84, 16, 'Leave', go); }
    E.endKey = code => { if (code === 'Space' || code === 'Enter') (won ? go : again)(); else if (code === 'Escape') go(); };
    E.act = () => (won ? go() : again());
  };
  const start = () => {
    fresh();
    Object.assign(E, { hearts: 3, over: false, tick: null, key: null, endKey: null, act: null, keys: {} });
    E.t(MID, 50, spec.goal, 12, SOFT, { ox: 0.5, wrap: 300, align: 'center' });
    E.icons = [0, 1, 2].map(i => E.add(S.add.star(L + 6 + i * 13, 70, 4, 2, 5.5, 0xc8564a).setStrokeStyle(1, 0x401410)));
    E.button(R - 36, 28, 40, 12, 'Quit', () => onEnd(false));
    spec.play(E);
    E.feed = E.t(MID, 221, E.intro || '', 11, INK, { ox: 0.5, wrap: 388, align: 'center' });
  };
  start();
  return E;
}


// A labelled card: a box with text that always fits inside it.
function tag(E, x, y, w, h, str, o = {}) {
  const { S } = E;
  const c = S.add.container(x, y);
  const box = S.add.rectangle(0, 0, w, h, o.fill ?? 0x1a2440, o.alpha ?? 0.92).setStrokeStyle(1, o.stroke ?? 0x7ec8e0);
  const t = txt(S, 0, 0, str, { size: o.size || 10, color: o.color || INK, ox: 0.5, oy: 0.5, wrap: w - 8, align: 'center' });
  let s = o.size || 10;
  while ((t.width > w - 6 || t.height > h - 2) && s > 7) t.setFontSize(--s);
  c.add([box, t]);
  c.box = box; c.label = t;
  E.add(c);
  return c;
}

// ---------------------------------------------------------------- 1. link the world

// Each new link made the world smaller. The order is the lesson; the years are
// only in the "why" lines.
const LINKS = [
  { t: 'First jet route', why: 'The first regular jet route, London to Johannesburg, opened in 1948.' },
  { t: 'Sputnik 1', why: 'The Soviet Union launched the Sputnik 1 satellite in 1957.' },
  { t: 'Intelsat', why: 'By the mid-1960s Intelsat ran satellites for world phone calls and TV.' },
  { t: 'Cell phones', why: 'Cell phones spread fast from the 1980s on.' },
  { t: 'World Wide Web', why: 'By 1990 the Web made almost instant messages possible.' },
];

function relay(E) {
  const { S } = E;
  E.intro = 'LEFT and RIGHT (or the mouse) aim the dish. SPACE or a click sends a signal. Link them from first to last.';
  const OX = MID, OY = 198, TOP = 62, ROWS = [84, 106, 128, 150, 172];
  // the planet's curve, glowing at the rim, and the dish on it
  E.add(S.add.ellipse(MID, 268, 520, 120, 0x1a3a6a, 1));
  E.add(S.add.ellipse(MID, 270, 500, 112, 0x24508a, 1));
  E.add(S.add.ellipse(MID, 212, 380, 6, 0x7ec8e0, 0.35));
  const dish = E.add(S.add.image(OX, OY + 12, 'c25_bigdish').setOrigin(0.5, 1).setScale(0.5));
  const aimLine = E.add(S.add.graphics());
  const net = E.add(S.add.graphics());
  const beamG = E.add(S.add.graphics());
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  // the five links drift on their own rows. Two clouds of static drift too.
  const rows = shuffle(ROWS.slice());
  const nodes = LINKS.map((n, i) => {
    const c = tag(E, L + 60 + Math.random() * (R - L - 120), rows[i], 92, 16, n.t, { stroke: 0x7ec8e0 });
    return { ...n, i, c, vx: (Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 12), done: false };
  });
  const clouds = [0, 1].map(k => {
    const y = [95, 139][k];
    const c = E.add(S.add.ellipse(L + 80 + k * 200, y, 56, 14, 0x8a8e96, 0.45));
    return { c, w: 56, h: 14, vx: k ? -22 : 20 };
  });
  let aim = -Math.PI / 2, next = 0, beam = null, from = { x: OX, y: OY - 10 };
  const show = () => status.setText(`Links ${next}/5`);
  show();
  const hitBox = (o, x, y, hw, hh) => Math.abs(o.x - x) < hw && Math.abs(o.y - y) < hh;
  const fire = () => {
    if (beam || E.over) return;
    sfx.play('select');
    beam = { x: OX, y: OY - 10, dx: Math.cos(aim), dy: Math.sin(aim), len: 0 };
  };
  const drawNet = () => {
    net.clear();
    let p = { x: OX, y: OY - 10 };
    for (const n of nodes.filter(n => n.done).sort((a, b) => a.i - b.i)) {
      net.lineStyle(2, 0x3ad0c0, 0.8).lineBetween(p.x, p.y, n.c.x, n.c.y + 8);
      p = { x: n.c.x, y: n.c.y };
    }
    from = p;
  };
  const land = n => {
    beam = null; beamG.clear();
    if (n.i === next) {
      n.done = true; n.vx *= 0.4;
      n.c.box.setFillStyle(0x1a4a44).setStrokeStyle(1, 0x8af0e0);
      burst(S, n.c.x, n.c.y, 0x3ad0c0, 12, 26);
      next++; show();
      nodes.forEach(o => { o.vx *= 1.12; });
      E.good(n.why);
      if (next >= nodes.length) E.win();
    } else {
      burst(S, n.c.x, n.c.y, 0xff8a6a, 8, 18);
      E.bad(`${n.t} came later. Find the link that came before it.`);
    }
  };
  E.key = code => { if (code === 'Space' || code === 'Enter') fire(); };
  // a click anywhere in the sky sends a signal
  E.add(S.add.rectangle(MID, (TOP + 212) / 2, R - L, 212 - TOP, 0x000000, 0.001)).setInteractive().on('pointerdown', fire);
  let lastP = null;
  E.tick = dt => {
    const k = E.keys, p = S.input.activePointer, s = dt / 1000;
    const turn = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0);
    const moved = !lastP || lastP.x !== p.x || lastP.y !== p.y;
    lastP = { x: p.x, y: p.y };
    if (turn) aim += turn * 1.7 * s;
    else if (moved && p.x > L && p.x < R && p.y > TOP && p.y < OY - 4) aim = Math.atan2(p.y - (OY - 10), p.x - OX);
    aim = Math.max(-Math.PI + 0.18, Math.min(-0.18, aim));
    dish.setAngle((aim + Math.PI / 2) * 40);
    aimLine.clear().lineStyle(1, 0xffe6a8, 0.5);
    for (let d = 14; d < 70; d += 8) aimLine.lineBetween(OX + Math.cos(aim) * d, OY - 10 + Math.sin(aim) * d, OX + Math.cos(aim) * (d + 4), OY - 10 + Math.sin(aim) * (d + 4));
    for (const n of nodes) {
      n.c.x += n.vx * s;
      if (n.c.x < L + 48) { n.c.x = L + 48; n.vx = Math.abs(n.vx); }
      if (n.c.x > R - 48) { n.c.x = R - 48; n.vx = -Math.abs(n.vx); }
    }
    for (const c of clouds) {
      c.c.x += c.vx * s;
      if (c.c.x < L + 30 || c.c.x > R - 30) c.vx = -c.vx;
    }
    drawNet();
    if (beam) {
      const step = 520 * s;
      for (let d = 0; d < step; d += 4) {
        beam.x += beam.dx * 4; beam.y += beam.dy * 4; beam.len += 4;
        const cl = clouds.find(c => hitBox(c.c, beam.x, beam.y, c.w / 2, c.h / 2));
        if (cl) { beam = null; beamG.clear(); burst(S, cl.c.x, cl.c.y, 0x9a9ea8, 6, 14); E.say('Static blocked the signal. Wait for a clear line.', SOFT); return; }
        const n = nodes.find(o => !o.done && hitBox(o.c, beam.x, beam.y, 46, 9));
        if (n) { land(n); return; }
        if (beam.y < TOP || beam.x < L || beam.x > R) { beam = null; beamG.clear(); return; }
      }
      beamG.clear().lineStyle(2, 0xa8f0ff, 0.9).lineBetween(beam.x - beam.dx * 18, beam.y - beam.dy * 18, beam.x, beam.y);
    }
  };
  E.peek = () => ({ next, aim, nodes: nodes.map(n => ({ t: n.t, x: n.c.x, y: n.c.y, done: n.done })) });
  // the robot: aim at the next link and fire
  E.act = () => {
    const n = nodes[next];
    if (!n || beam) return;
    aim = Math.atan2(n.c.y - (OY - 10), n.c.x - OX);
    beam = { x: OX, y: OY - 10, dx: Math.cos(aim), dy: Math.sin(aim), len: 0 };
    land(n);
  };
  E.miss = () => {   // the robot again, aiming at the wrong link on purpose
    const n = nodes.find((x, k) => !x.done && k !== next);
    if (!n || beam) return;
    aim = Math.atan2(n.c.y - (OY - 10), n.c.x - OX);
    beam = { x: OX, y: OY - 10, dx: Math.cos(aim), dy: Math.sin(aim), len: 0 };
    land(n);
  };
}

// ---------------------------------------------------------------- 2. route the containers

const DOCKS = ['Cheap labor', 'Raw materials', 'Investment money'];
const CARGO = [
  { t: 'Computer boards made in the West Indies', b: 0, why: 'Firms cut costs by having women in the West Indies and Africa make computer boards.' },
  { t: 'US-owned factories in northern Mexico', b: 0, why: 'Their owners sought cheap labor and lax rules. Wages were about a tenth of US pay.' },
  { t: 'Phone services moved to India', b: 0, why: 'US firms set up phone services in India, where wages were lower and English common.' },
  { t: 'Jobs moved from Mexico to Vietnam', b: 0, why: 'In the early 2000s firms left Mexico for China or Vietnam, where wages were lower.' },
  { t: 'Oil fields in Central Asia', b: 1, why: 'After the Soviet collapse, firms from Japan and the West competed for Central Asian oil.' },
  { t: 'Minerals in Central Asia', b: 1, why: 'Firms competed for minerals in the newly independent Central Asian nations.' },
  { t: 'Chinese oil deals in Africa', b: 1, why: 'China\'s fast growth drove deals for oil from Africa and other regions.' },
  { t: 'Chinese oil deals in Latin America', b: 1, why: 'China arranged oil supplies from Latin America too.' },
  { t: 'Japanese companies invest abroad', b: 2, why: 'Japan\'s investment abroad rose 15-fold in the 1970s.' },
  { t: 'US companies invest abroad', b: 2, why: 'US investment abroad almost doubled in the early 1970s.' },
  { t: 'Gulf oil money into the US', b: 2, why: 'In the 1990s good US interest rates drew money from the oil-rich Middle East.' },
  { t: 'European money into the US', b: 2, why: 'In the 1990s good US interest rates drew money from Europe and Japan.' },
];

function chain(E) {
  const { S } = E;
  E.intro = 'LEFT and RIGHT (or 1, 2, 3, or a click on a dock) flip the switch. Send each container to what the company was after.';
  const DX = [MID - 128, MID, MID + 128], DY = 190, JY = 142, BELT = 92;
  // the belt, the chute, the three tracks and the docks with their ships
  E.box(MID - 96, BELT + 12, 192, 6, 0x3a3e48); for (let x = MID - 190; x < MID; x += 12) E.box(x, BELT + 12, 2, 6, 0x6a707c);
  E.box(MID, (BELT + JY) / 2 + 6, 8, JY - BELT, 0x2a2c34);
  const tracks = DX.map((x, i) => {
    const g = E.add(S.add.graphics());
    return { g, x, i };
  });
  const drawTracks = () => tracks.forEach(t => {
    const on = t.i === sw;
    t.g.clear().lineStyle(on ? 4 : 2, on ? 0xffd75e : 0x4a4e58, on ? 1 : 0.8).lineBetween(MID, JY, t.x, DY - 18);
  });
  const docks = DOCKS.map((name, i) => {
    E.box(DX[i], DY + 16, 116, 10, 0x2a3a5a); E.box(DX[i] - 40, DY + 12, 20, 6, 0x5a3a2a);
    const d = tag(E, DX[i], DY, 116, 20, `${i + 1}. ${name}`, { fill: 0x2a2030, stroke: 0xd8722e, size: 11, color: GOLD });
    d.box.setInteractive({ useHandCursor: true }).on('pointerdown', () => setSw(i));
    return d;
  });
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  let sw = 1;
  const setSw = i => { sw = Math.max(0, Math.min(2, i)); docks.forEach((d, k) => d.box.setStrokeStyle(k === sw ? 2 : 1, k === sw ? 0xffd75e : 0xd8722e)); drawTracks(); };
  setSw(1);
  // nine containers, three for each dock
  const deck = shuffle([0, 1, 2].flatMap(b => shuffle(CARGO.filter(c => c.b === b)).slice(0, 3)));
  let i = -1, box = null, phase = 'belt', speed = 34, wait = 0;
  const next = () => {
    if (box) box.destroy();
    if (++i >= deck.length) { E.win(); return; }
    status.setText(`Container ${i + 1}/${deck.length}`);
    box = tag(E, L + 62, BELT, 118, 26, deck[i].t, { fill: 0xb8601e, stroke: 0x5a2a14, color: '#fff4e0', size: 10 });
    phase = 'belt'; speed = 34 + i * 4;
  };
  const judge = () => {
    const c = deck[i];
    phase = 'judged';
    if (box.lane === c.b) { E.good(c.why); burst(S, DX[box.lane], DY - 10, 0xffd75e, 10, 22); wait = 1900; }
    else { burst(S, DX[box.lane], DY - 10, 0xff8a6a, 8, 18); wait = E.bad(`That one is about ${DOCKS[c.b].toLowerCase()}. ${c.why}`) ? 3200 : 99999; }
  };
  E.key = code => {
    if (code === 'ArrowLeft' || code === 'KeyA') setSw(sw - 1);
    if (code === 'ArrowRight' || code === 'KeyD') setSw(sw + 1);
    if (code === 'Digit1') setSw(0); if (code === 'Digit2') setSw(1); if (code === 'Digit3') setSw(2);
  };
  E.tick = dt => {
    if (!box) return;
    const s = dt / 1000;
    if (phase === 'belt') {
      box.x += speed * s;
      if (box.x >= MID) { box.x = MID; phase = 'drop'; }
    } else if (phase === 'drop') {
      box.y += speed * 0.9 * s;
      if (box.y >= JY) { box.y = JY; phase = 'track'; box.lane = sw; }
    } else if (phase === 'track') {
      const tx = DX[box.lane], ty = DY - 30, dx = tx - box.x, dy = ty - box.y, d = Math.hypot(dx, dy), v = 90 * s;
      if (d <= v) { box.x = tx; box.y = ty; judge(); }
      else { box.x += dx / d * v; box.y += dy / d * v; }
    } else if (phase === 'judged') {
      wait -= dt;
      if (wait <= 0) next();
    }
  };
  next();
  E.peek = () => ({ i, phase, sw, want: deck[i] && deck[i].b });
  E.act = () => { if (deck[i]) setSw(deck[i].b); if (box && phase === 'belt') box.x = MID; };
  E.miss = () => { if (deck[i]) setSw((deck[i].b + 1) % 3); if (box && phase === 'belt') box.x = MID; };
}

// ---------------------------------------------------------------- 3. shut the right valves

// What each pipe stands for, and a true line about it from the chapter.
const SOURCES = {
  ozone: { t: 'Fridge and air conditioner chemicals', why: 'These chemicals thinned the ozone layer. The Montreal Protocol phased them out.' },
  cars: { t: 'City car exhaust', why: 'Mexico City cleaned its air mainly by controlling vehicles.' },
  stacks: { t: 'Smoke from tall smokestacks', why: 'Taller stacks in Europe and the US blew smoke onto Scandinavia and Canada.' },
  tankers: { t: 'Oil tanker spills', why: 'Tanker spills fouled coasts in places like Alaska, Malaysia and Spain.' },
  reactor: { t: 'Nuclear reactor fallout', why: 'The Chernobyl blast in 1986 sent radiation drifting across Europe.' },
  green: { t: 'Greenhouse gases', why: 'Greenhouse gases cause global warming. Kyoto set limits on them.' },
};
// The agreements come in the order they happened.
const DEALS = [
  { title: 'Montreal Protocol', text: 'A world agreement to phase out the chemicals hurting the ozone layer.', shut: ['ozone'], other: ['cars', 'stacks', 'tankers'] },
  { title: 'US and Canada, late 1980s', text: 'Regional deals on smoke that blows across borders.', shut: ['stacks'], other: ['ozone', 'reactor', 'tankers'] },
  { title: 'Kyoto conference', text: 'Limits on the gases behind global warming.', shut: ['green'], other: ['ozone', 'tankers', 'reactor'], half: 'green' },
  { title: 'Mexico City, by 2012', text: 'Local pollution controls to clean the city air.', shut: ['cars'], other: ['reactor', 'stacks', 'green'] },
];

function valves(E) {
  const { S } = E;
  E.intro = 'Click a valve (or press 1 to 4) to shut that pipe. Shut only what the agreement went after, before the smog fills the sky.';
  const PX = [L + 48, L + 144, L + 240, L + 336], PY = 176;
  const smog = E.add(S.add.rectangle(MID, 58, R - L, 156, 0x8a7a5a, 0).setOrigin(0.5, 0));
  E.box(MID, 178, R - L, 3, 0x2a2c34, 0.8);
  const card = tag(E, MID, 92, 300, 28, '', { fill: 0x1c2a3a, stroke: 0x7a8a6a, size: 10, color: GOLD });
  const status = E.t(R - 2, 64, '', 12, GOLD, { ox: 1 });
  E.box(MID, 112, 240, 4, 0x1a1a20);
  const bar = E.add(S.add.rectangle(MID - 120, 110, 240, 4, 0xc8a050).setOrigin(0));
  const puffs = [];
  let round = -1, pipes = [], left = 0, total = 1, busy = true;
  const build = () => {
    pipes.forEach(p => p.parts.forEach(o => o.destroy()));
    const deal = DEALS[round];
    card.label.setText(`${deal.title}: ${deal.text}`).setFontSize(10);
    while ((card.label.width > 294 || card.label.height > 26) && parseInt(card.label.style.fontSize, 10) > 7) card.label.setFontSize(parseInt(card.label.style.fontSize, 10) - 1);
    status.setText(`Agreement ${round + 1}/${DEALS.length}`);
    const keys = shuffle([...deal.shut, ...deal.other]);
    pipes = keys.map((k, j) => {
      const x = PX[j], parts = [];
      parts.push(E.box(x, PY - 18, 14, 36, 0x4a4e58), E.box(x - 5, PY - 18, 3, 36, 0x7a808c), E.box(x, PY - 36, 20, 5, 0x3a3e48));
      const wheel = E.add(S.add.circle(x + 15, PY - 14, 8, 0xa83a34).setStrokeStyle(2, 0x5a1a14));
      const spoke = E.add(S.add.rectangle(x + 15, PY - 14, 14, 2, 0xe8c0a0));
      parts.push(wheel, spoke);
      const lab = tag(E, x, PY + 14, 90, 26, `${j + 1}. ${SOURCES[k].t}`, { fill: 0x241c18, stroke: 0x7a6a5a, size: 10 });
      parts.push(lab);
      const p = { k, x, wheel, spoke, lab, parts, open: true, need: deal.shut.includes(k), puff: Math.random() * 400 };
      wheel.setInteractive({ useHandCursor: true }).on('pointerdown', () => shut(j));
      lab.box.setInteractive({ useHandCursor: true }).on('pointerdown', () => shut(j));
      return p;
    });
    total = left = Math.max(9000, 14000 - round * 1200);
    busy = false;
  };
  const nextRound = () => {
    if (++round >= DEALS.length) { E.win(); return; }
    build();
  };
  const turn = (p, close) => {
    S.tweens.add({ targets: p.spoke, angle: close ? 180 : 0, duration: 300 });
    p.wheel.setFillStyle(close ? 0x3a7a5a : 0xa83a34);
    p.open = !close;
  };
  const shut = j => {
    const p = pipes[j];
    if (busy || E.over || !p || !p.open) return;
    const deal = DEALS[round];
    turn(p, true);
    if (!p.need) {
      E.later(500, () => turn(p, false));
      if (!E.bad(`Not this one. ${SOURCES[p.k].why}`)) busy = true;
      return;
    }
    if (deal.half === p.k) {
      p.half = true;
      E.good('Limits were set, but some nations opposed them, like the United States from 2001 to 2009. Nobody knew if they would work.');
    } else E.good(SOURCES[p.k].why);
    sfx.play('phase');
    if (pipes.every(q => !q.need || !q.open)) { busy = true; E.later(deal.half ? 3600 : 2200, nextRound); }
  };
  E.key = code => { const m = /^Digit([1-4])$/.exec(code); if (m) shut(+m[1] - 1); };
  E.tick = dt => {
    // smoke rises from every open pipe; a half-shut pipe still leaks a little
    for (const p of pipes) {
      if (!p.open && !p.half) continue;
      p.puff -= dt * (p.half ? 0.3 : 1);
      if (p.puff <= 0) {
        p.puff = 420 + Math.random() * 300;
        const o = E.add(S.add.circle(p.x + (Math.random() * 6 - 3), PY - 40, 3 + Math.random() * 3, p.k === 'ozone' ? 0xc8d0e8 : p.k === 'green' ? 0x9a9a70 : 0x6a6870, 0.7));
        puffs.push(o);
      }
    }
    for (let k = puffs.length - 1; k >= 0; k--) {
      const o = puffs[k];
      o.y -= dt * 0.02; o.scale += dt * 0.0012; o.alpha -= dt * 0.0008;
      if (o.alpha <= 0 || o.y < 112) { o.destroy(); puffs.splice(k, 1); }
    }
    if (busy) return;
    const open = pipes.filter(p => p.need && p.open).length;
    left -= dt * (open ? 1 : 0);
    bar.scaleX = Math.max(0, left / total);
    smog.fillAlpha = 0.45 * (1 - left / total);
    if (left <= 0) {
      busy = true;
      if (E.bad(`The smog built up. ${DEALS[round].title} went after: ${DEALS[round].shut.map(k => SOURCES[k].t.toLowerCase()).join(', ')}.`)) E.later(3200, () => { smog.fillAlpha = 0; build(); });
    }
  };
  nextRound();
  E.peek = () => ({ round, pipes: pipes.map(p => ({ k: p.k, open: p.open, need: p.need })) });
  E.act = () => { const j = pipes.findIndex(p => p.need && p.open); if (j >= 0) shut(j); };
  E.miss = () => { const j = pipes.findIndex(p => !p.need && p.open); if (j >= 0) shut(j); };
}

export const GAMES = {
  relay: {
    goal: 'Link the world in the order each link came',
    learn: ['Jet routes, then satellites, then cell phones, then the Web', 'Intelsat coordinated satellites for world calls and TV', 'Each new link made distance matter less'],
    play: relay,
  },
  chain: {
    goal: 'Send 9 containers to the dock for what the company was after',
    learn: ['Multinationals chased cheap labor and loose rules', 'They competed for oil and minerals around the world', 'Money moved too, following interest rates'],
    play: chain,
  },
  valves: {
    goal: 'Shut what each agreement went after',
    learn: ['Montreal: ozone chemicals phased out, and the ozone layer recovered', 'Kyoto set greenhouse gas limits, but some nations opposed them', 'Pollution crosses borders, so the answers had to as well'],
    play: valves,
  },
};
