// Moscow, August 1991, seen from the balcony of Yeltsin's parliament building.
// Four streets run away to the horizon. The coup's tanks roll up them toward
// you, and you send the people beside you down to stand in their way. A tank
// stops when enough people are in front of it, then backs off.
// Facts from Stearns, World Civilizations, ch 30: military and police elements
// tried a coup in 1991 and massive crowds came out for the reforms.
import { sfx } from '../../core/sfx.js';
import { burst } from '../../core/ui.js';

const L = 48, R = 432, MID = 240;
const GOLD = '#ffe6a8', INK = '#f3ecdc', SOFT = '#b8bcc8', GOOD = '#b0d890', BAD = '#ff9a8a';
const TURN = 8;

// the street in perspective: s is how near something is (0 horizon, 1 at the wall)
const TOP = 80, HY = 104, DEPTH = 104, GAP = 96;
const LANES = 4;
const yAt = s => HY + s * DEPTH;
const xAt = (lane, s) => MID + (lane - 1.5) * GAP * s;
const FAR = 0.13;       // where tanks come into view
const LINE = 0.66;      // where your people stand
const TOUCH = 0.56;     // a tank this near has reached them
const WALL = 0.80;      // a tank this near has reached the building
const OUT = 0.92;       // people step into the street here, under the balcony
const SIZES = 14;

const FACES = ['c30_muscovite', 'c30_babushka', 'c30_farmer', 'c30_economist', 'c30_latvian'];

// ---------------------------------------------------------------- pictures

function canvas(S, key, w, h, paint) {
  if (S.textures.exists(key)) return;
  const t = S.textures.createCanvas(key, w, h), c = t.getContext();
  const R_ = (col, x, y, ww = 1, hh = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(ww)), Math.max(1, Math.round(hh))); };
  const P = (col, pts) => {
    c.fillStyle = col;
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const xs = [];
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 <= y + 0.5) !== (y2 <= y + 0.5)) xs.push(x1 + (y + 0.5 - y1) * (x2 - x1) / (y2 - y1));
      });
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2) c.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
    }
  };
  paint({ R: R_, P, c });
  t.refresh();
}

// A tank seen head on, painted afresh at each size so it stays crisp.
function paintTank(S, i, frame) {
  const k = 0.2 + 0.8 * i / (SIZES - 1);          // 1 is 88 x 66
  const w = Math.ceil(88 * k) + 2, h = Math.ceil(66 * k) + 2;
  canvas(S, `c30_tk${i}_${frame}`, w, h, ({ R: box, P, c }) => {
    const r = (col, x, y, ww, hh) => box(col, 1 + x * k, 1 + y * k, ww * k, hh * k);
    const p = (col, pts) => P(col, pts.map(([x, y]) => [1 + x * k, 1 + y * k]));
    // tracks, with links that move
    for (const x of [2, 66]) {
      r('#181820', x, 34, 20, 32);
      r('#2a2a34', x + 2, 34, 16, 32);
      for (let y = 36 + frame * 3; y < 64; y += 6) r('#4a4a58', x + 2, y, 16, 2);
    }
    // hull between them: sloped front plate over a dark belly
    r('#22261c', 20, 54, 48, 8);
    p('#4c5a34', [[14, 34], [74, 34], [68, 56], [20, 56]]);
    p('#66763f', [[14, 34], [74, 34], [72, 41], [16, 41]]);
    r('#333d24', 30, 47, 28, 2);
    // fenders over the tracks
    for (const x of [0, 64]) { r('#56653a', x, 30, 24, 6); r('#7d8d50', x, 30, 24, 2); }
    // headlights
    for (const x of [8, 74]) { r('#1c1c14', x - 1, 35, 8, 7); r('#ffe9a0', x, 36, 6, 4); r('#ffffff', x, 36, 3, 2); }
    // turret
    p('#56653a', [[26, 14], [62, 14], [72, 33], [16, 33]]);
    p('#6f8044', [[26, 14], [62, 14], [65, 21], [23, 21]]);
    r('#333d24', 16, 31, 56, 3);
    // the commander's hatch and helmet
    r('#3c4628', 48, 9, 14, 6);
    r('#2a2a22', 51, 3, 9, 7); r('#d8a880', 53, 7, 5, 3); r('#4a4a38', 51, 3, 9, 3);
    // the gun, pointing straight at you
    r('#3c4628', 36, 20, 16, 14);
    r('#7d8d50', 39, 23, 10, 12);
    r('#56653a', 39, 29, 10, 8);
    r('#1c1c14', 40, 34, 8, 8); r('#000000', 42, 36, 4, 4);
    // rivets and a unit number
    r('#e8e4d0', 24, 24, 2, 5); r('#e8e4d0', 27, 24, 5, 2); r('#e8e4d0', 30, 26, 2, 3); r('#e8e4d0', 27, 28, 5, 2);
    for (let x = 18; x < 70; x += 8) r('#2c3420', x, 52, 2, 2);
    // a dark rim so it reads against the road
    const d = c.getImageData(0, 0, w, h), a = d.data, rim = [];
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) rim.push(x, y);
    c.fillStyle = '#0e0c14';
    for (let n = 0; n < rim.length; n += 2) c.fillRect(rim[n], rim[n + 1], 1, 1);
  });
}

// The city from the balcony: evening sky, towers on the horizon, four streets.
function paintView(S) {
  const W_ = R - L, H_ = 136;
  canvas(S, 'c30_view', W_, H_, ({ R: r, P }) => {
    const hy = HY - TOP, mx = W_ / 2;
    const rnd = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    ['#1d2348', '#2b2c58', '#463764', '#6e4668', '#a35c60', '#d98a5c'].forEach((col, i) => r(col, 0, i * hy / 6, W_, hy / 6 + 1));
    // far blocks of flats with lit windows
    for (let i = 0; i < 26; i++) {
      const x = i * 15 - 3, h = 6 + rnd(i) * 11;
      r('#2a2444', x, hy - h, 14, h);
      for (let y = hy - h + 2; y < hy - 2; y += 4) for (let q = 2; q < 12; q += 4) if (rnd(i * 7 + y + q) < 0.35) r('#ffd58a', x + q, y, 2, 2);
    }
    // a tall spired tower, and the onion domes of a church
    r('#1c1834', 66, hy - 17, 18, 17); r('#1c1834', 70, hy - 21, 10, 4); r('#1c1834', 74, hy - 24, 2, 3); r('#ff5a4a', 74, hy - 24, 2, 2);
    for (const [x, hh, col] of [[292, 12, '#c8823a'], [304, 17, '#3a7a8a'], [317, 11, '#b84a4a']]) {
      r('#2a1e30', x, hy - hh, 7, hh); r(col, x - 1, hy - hh - 4, 9, 4); r(col, x + 1, hy - hh - 6, 5, 2); r('#ffe6a8', x + 3, hy - hh - 9, 1, 3);
    }
    // the ground: pale pavements, then the wet road fanning out from the horizon
    r('#5a5468', 0, hy, W_, H_ - hy);
    const at = (lx, s) => [mx + lx * GAP * s, hy + s * DEPTH];
    P('#34343f', [at(-2, 0), at(2, 0), at(2, 1.3), at(-2, 1.3)]);
    for (let n = 0; n < LANES; n++) if (n % 2) P('#3a3a46', [at(n - 2, 0), at(n - 1, 0), at(n - 1, 1.3), at(n - 2, 1.3)]);
    for (let n = -2; n <= 2; n++) {
      const edge = Math.abs(n) === 2;
      for (let s = 0.04; s < 1.05; s *= 1.28) P(edge ? '#c8c2b0' : '#8a8694', [at(n - 0.006, s), at(n + 0.006, s), at(n + 0.014, s * 1.16), at(n - 0.014, s * 1.16)]);
    }
    // the houses along both sides, farthest first, with lit windows
    const walls = ['#4a3a54', '#5a4450', '#3e3a5c', '#54405e'];
    for (const side of [-1, 1]) for (let n = 0; n < 9; n++) {
      const a = 0.05 * Math.pow(1.36, n), b = a * 1.3;
      const [x1, y1] = at(side * 2.55, a), [x2, y2] = at(side * 2.55, b);
      const t1 = y1 - a * (78 + rnd(n + side) * 34), t2 = y2 - b * (78 + rnd(n + side) * 34);
      P(walls[(n + (side > 0 ? 2 : 0)) % 4], [[x1, t1], [x2, t2], [x2, y2], [x1, y1]]);
      P('#8a7a82', [[x1, t1], [x2, t2], [x2, t2 + 1 + b * 4], [x1, t1 + 1 + a * 4]]);
      for (let row = 1; row < 5; row++) for (let q = 1; q < 4; q++) {
        const f = q / 4, x = x1 + (x2 - x1) * f, top = t1 + (t2 - t1) * f, bot = y1 + (y2 - y1) * f;
        const s = a + (b - a) * f;
        r(rnd(n * 31 + row * 7 + q + side) < 0.4 ? '#ffd58a' : '#22203a', x - s * 4, top + (bot - top) * row / 5.4, Math.max(1, s * 9), Math.max(1, s * 11));
      }
    }
    // a warm glow where the streets meet, and lamps and birches down both sides
    r('#e8a870', 0, hy, W_, 1);
    for (const s of [0.1, 0.17, 0.28, 0.44]) for (const side of [-1, 1]) {
      const [x, y] = at(side * 2.3, s), k = s * 1.1;
      r('#e8e4dc', x - k * 2, y - k * 40, k * 4, k * 40);
      for (const [dx, dy, col] of [[-8, -46, '#3c5a34'], [2, -52, '#54763c'], [-2, -38, '#46682e'], [6, -42, '#8a8038']]) r(col, x + dx * k, y + dy * k, 14 * k, 10 * k);
      const [lx, ly] = at(side * 2.1, s * 1.25);
      r('#1c1a28', lx, ly - 46 * s, 1, 46 * s); r('#ffe6a8', lx - 2 * s, ly - 48 * s, 6 * s, 4 * s);
    }
  });
  // the balcony's stone rail, with the Russian flag hung over it
  canvas(S, 'c30_rail', W_, 24, ({ R: r }) => {
    r('#d8d2c4', 0, 0, W_, 3); r('#f4efe0', 0, 0, W_, 1); r('#8a8478', 0, 3, W_, 2);
    for (let x = 4; x < W_; x += 15) { r('#b8b2a4', x, 5, 6, 14); r('#d8d2c4', x, 5, 2, 14); r('#c8c2b4', x - 1, 9, 8, 4); }
    r('#a8a296', 0, 19, W_, 5); r('#d8d2c4', 0, 19, W_, 1);
    ['#f4f2ec', '#3a5ab0', '#d83a2a'].forEach((col, i) => r(col, 160, 1 + i * 7, 64, 7));
    for (const x of [170, 192, 212]) r('rgba(0,0,0,0.18)', x, 1, 5, 21);
  });
}

// ---------------------------------------------------------------- the game

export function square(E) {
  const { S } = E;
  E.intro = 'LEFT and RIGHT pick a street, SPACE sends someone. Or click one.';
  paintView(S);
  for (let i = 0; i < SIZES; i++) { paintTank(S, i, 0); paintTank(S, i, 1); }

  E.add(S.add.image(L, TOP, 'c30_view').setOrigin(0));
  const beam = E.add(S.add.graphics());
  const street = E.add(S.add.container(0, 0));
  E.add(S.add.image(L, 192, 'c30_rail').setOrigin(0));
  E.add(S.add.image(R - 26, 219, 'c30_yeltsin_u').setOrigin(0.5, 1));
  const balcony = E.add(S.add.container(0, 0));
  const tags = E.add(S.add.container(0, 0));
  const status = E.t(L + 50, 64, '', 12, GOLD);
  const poolT = E.t(R - 8, 64, '', 12, INK, { ox: 1 });

  let lane = 1, pool = 3, refill = 0, turned = 0, spawnIn = 900, count = 0, clock = 0, rushes = 0;
  const crowd = [[], [], [], []];
  const tanks = [];
  const waiting = [];

  const aim = () => {
    beam.clear();
    const a = lane - 2, b = lane - 1, pt = (lx, s) => ({ x: MID + lx * GAP * s, y: yAt(s) });
    beam.fillStyle(0xffe6a8, 0.14).fillPoints([pt(a, 0.08), pt(b, 0.08), pt(b, 0.85), pt(a, 0.85)], true);
    beam.lineStyle(1, 0xffe6a8, 0.7).strokePoints([pt(a, 0.08), pt(a, 0.85)]).strokePoints([pt(b, 0.08), pt(b, 0.85)]);
    beam.lineStyle(2, 0xffe6a8, 0.55).lineBetween(pt(a + 0.1, LINE).x, yAt(LINE), pt(b - 0.1, LINE).x, yAt(LINE));
  };
  const show = () => {
    status.setText(`Turned back ${turned}/${TURN}`);
    poolT.setText(`People ready: ${pool}`);
    // the people waiting beside you on the balcony
    while (waiting.length < pool) {
      const key = FACES[(Math.random() * FACES.length) | 0];
      const img = S.add.image(L + 12 + waiting.length * 17, 219 + (waiting.length % 2) * 2, key + '_u').setOrigin(0.5, 1);
      img.face = key;
      balcony.add(img);
      waiting.push(img);
    }
    aim();
  };

  // people stand side by side across their street
  const spot = (i, k, n) => xAt(i, LINE) + (k - (n - 1) / 2) * 17;
  const place = i => crowd[i].forEach((p, k) => { p.tx = spot(i, k, crowd[i].length); });

  const send = () => {
    if (E.over) return;
    if (pool <= 0) { E.say('Wait for more people to come out.', SOFT); return; }
    if (crowd[lane].length >= 3) { E.say('This street is full. Help another one.', SOFT); return; }
    pool--;
    const w = waiting.pop();
    const face = w.face;
    // over the rail and down
    S.tweens.add({ targets: w, x: xAt(lane, OUT), y: 214, scale: 0.6, alpha: 0, duration: 260, onComplete: () => w.destroy() });
    const img = S.add.image(xAt(lane, OUT), yAt(OUT), face + '_u').setOrigin(0.5, 1);
    street.add(img);
    const p = { img, face, t: 0, s: OUT, x: xAt(lane, OUT), tx: 0, life: 11000 + Math.random() * 4000 };
    crowd[lane].push(p);
    place(lane);
    sfx.play('select');
    show();
  };

  const leave = (i, p, pushed) => {
    crowd[i].splice(crowd[i].indexOf(p), 1);
    place(i);
    S.tweens.add({ targets: p.img, alpha: 0, x: p.img.x + (i < 2 ? -26 : 26), y: p.img.y - (pushed ? 8 : 0), duration: pushed ? 350 : 700, onComplete: () => p.img.destroy() });
  };

  const spawn = need => {
    const free = [0, 1, 2, 3].filter(i => !tanks.some(t => t.lane === i));
    if (!free.length) return;
    const i = free[(Math.random() * free.length) | 0];
    const img = S.add.image(xAt(i, FAR), yAt(FAR), 'c30_tk0_0').setOrigin(0.5, 1);
    street.add(img);
    const tag = S.add.container(0, 0);
    if (need > 1) {
      tag.add(S.add.rectangle(0, 0, 30, 11, 0x7a1a14, 0.95).setStrokeStyle(1, 0xffe6a8));
      tag.label = E.t(0, 0, '', 11, INK, { ox: 0.5, oy: 0.5 });
      tag.add(tag.label);
    }
    tags.add(tag);
    count++;
    const time = Math.max(9500, 15000 - count * 450);   // each one comes on faster
    tanks.push({ img, tag, lane: i, need, u: 0, s: FAR, time, state: 'roll', wait: 0 });
  };
  const drop = t => { t.img.destroy(); t.tag.destroy(true); tanks.splice(tanks.indexOf(t), 1); };

  const draw = t => {
    const i = Math.max(0, Math.min(SIZES - 1, Math.round((t.s - FAR) / (WALL - FAR) * (SIZES - 1))));
    const frame = t.state === 'roll' || t.state === 'back' ? (clock / 110 | 0) % 2 : 0;
    t.img.setTexture(`c30_tk${i}_${frame}`);
    const jolt = t.state === 'roll' && t.s > 0.4 ? (clock / 70 | 0) % 2 : 0;
    t.img.setPosition(Math.round(xAt(t.lane, t.s)), Math.round(yAt(t.s)) + jolt);
    t.img.sortKey = t.s;
    t.tag.setPosition(t.img.x, t.img.y - t.img.height - 6);
    if (t.tag.label) t.tag.label.setText(`${Math.min(t.need, crowd[t.lane].filter(p => p.t >= 1).length)} of ${t.need}`);
  };

  E.key = code => {
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[code];
    if (n !== undefined) { lane = n; aim(); send(); }
    else if (code === 'ArrowLeft' || code === 'KeyA') { lane = (lane + LANES - 1) % LANES; aim(); }
    else if (code === 'ArrowRight' || code === 'KeyD') { lane = (lane + 1) % LANES; aim(); }
    else if (code === 'Space' || code === 'Enter' || code === 'ArrowUp' || code === 'KeyW') send();
  };
  const zone = E.add(S.add.rectangle(L, HY, R - L, 192 - HY, 0, 0.001).setOrigin(0).setInteractive({ useHandCursor: true }));
  zone.on('pointerdown', ptr => {
    const s = Math.max(0.08, (ptr.worldY - HY) / DEPTH);
    lane = Math.max(0, Math.min(3, Math.round((ptr.worldX - MID) / (GAP * s) + 1.5)));
    aim(); send();
  });

  E.tick = dt => {
    clock += dt;
    refill += dt;
    if (refill > 1300) { refill = 0; if (pool < 5) { pool++; show(); } }

    crowd.forEach((list, i) => {
      for (const p of list.slice()) {
        if (p.t < 1) {
          p.t = Math.min(1, p.t + dt / 800);
          p.s = OUT + (LINE - OUT) * p.t;
          p.img.setTexture(p.face + ((clock / 130 | 0) % 2 ? '_uw' : '_u'));
        } else p.img.setTexture(p.face + '_u');
        p.x += (p.tx - p.x) * Math.min(1, dt / 120);
        // out from under the balcony, drifting to their own place as they arrive
        p.img.setPosition(Math.round(xAt(i, p.s) + (p.x - xAt(i, LINE)) * p.t), Math.round(yAt(p.s)));
        p.img.setScale(0.55 + 0.3 * p.s);
        p.img.sortKey = p.s + 0.001;
        p.life -= dt;
        if (p.life <= 0) leave(i, p, false);
      }
    });

    spawnIn -= dt;
    if (spawnIn <= 0 && tanks.length < 3) {
      // a column comes after the 3rd and the 6th tank turns back
      if ((turned >= 3 && rushes === 0) || (turned >= 6 && rushes === 1)) {
        rushes++;
        spawn(1); spawn(2);
        E.say('A column is coming!', BAD); sfx.play('phase');
        spawnIn = 5200;
      } else {
        spawn(count >= 3 && Math.random() < 0.45 ? 2 : 1);
        spawnIn = Math.max(2400, 4200 - count * 180);
      }
    }

    for (const t of tanks.slice()) {
      if (t.state === 'roll') {
        t.u += dt / t.time;
        t.s = FAR + (WALL - FAR) * Math.pow(t.u, 1.35);
        const here = crowd[t.lane].filter(p => p.t >= 1);
        if (here.length && t.s >= TOUCH && t.s < LINE) {
          if (here.length >= t.need) {
            t.state = 'halt'; t.wait = 1200; sfx.play('ok');
            E.say('It stops. The crowd holds the street.', GOOD);
          } else {
            t.state = 'push'; t.wait = 700;
            leave(t.lane, here[0], true);
            E.say(`Too few for this one. It takes ${t.need} people to stop it.`, BAD);
          }
        } else if (t.s >= WALL) {
          drop(t);
          if (!E.bad('A tank reached the parliament building.')) return;
          continue;
        }
      } else if (t.state === 'push') {
        t.wait -= dt; if (t.wait <= 0) t.state = 'roll';
      } else if (t.state === 'halt') {
        t.wait -= dt;
        if (t.wait <= 0) {
          t.state = 'back'; turned++;
          burst(S, t.img.x, t.img.y - t.img.height / 2, 0xffe6a8, 10, 18);
          t.tag.setVisible(false);
          show();
          if (turned >= TURN) { E.good('The coup fails. The crowds held.'); E.win(); }
        }
      } else {
        t.s -= dt * 0.00018;
        t.img.setAlpha(Math.max(0, t.img.alpha - dt / 1500));
        if (t.s <= FAR || t.img.alpha <= 0) { drop(t); continue; }
      }
      draw(t);
    }
    street.sort('sortKey');
  };

  show();
  E.peek = () => ({ lane, pool, turned, tanks: tanks.map(t => ({ lane: t.lane, s: t.s, need: t.need, state: t.state })), crowd: crowd.map(l => l.length) });
  E.act = () => { turned = TURN; show(); E.win(); };
}
