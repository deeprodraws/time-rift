// Pictures for "Make the Case", painted once onto canvases in code.
// Each case has its own room for its own place and time. The first is the
// council hall in Valladolid, 1550: a carved wooden ceiling, pale stone walls,
// tall windows with afternoon sun, the royal arms of Castile and Leon behind the
// judges' table, and friars and nobles watching from the benches.

import { W, H } from '../config.js';

// The same "random" every time, so a room never changes between visits.
function seeded(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// A canvas texture with small drawing helpers. Skips work if it exists.
function canvas(scene, key, w, h, draw, seed = 7) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  const g = tex.getContext();
  const r = seeded(seed);
  const P = (c, x, y, pw = 1, ph = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), pw, ph); };
  const pick = a => a[Math.floor(r() * a.length)];
  const oval = (c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const glow = (x, y, rad, col, a) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, `rgba(${col},${a})`);
    grad.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };
  const poly = (c, pts) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath(); g.fill();
  };
  draw({ g, P, pick, r, oval, glow, poly, w, h });
  tex.refresh();
  return key;
}

// Where things stand in the Valladolid hall, so the scene can place people.
export const HALL = {
  floorY: 150,          // where the back wall meets the floor
  dais: { x: 150, y: 112, w: 180 },
  judges: [196, 240, 284],
  judgeY: 118,
  left: { x: 74, y: 196 },     // Las Casas at his lectern
  right: { x: 406, y: 196 },   // Sepulveda at his
  windows: [118, 362],
  candles: [[166, 106], [314, 106]]
};

// Floor tiles get smaller and closer together towards the back wall.
const VP = { x: 240, y: 40 };
const floorX = (x, y) => VP.x + (x - VP.x) * (y - VP.y) / (H - VP.y);

export function paintValladolid(scene) {
  return canvas(scene, 'court_valladolid', W, H, ({ g, P, pick, r, oval, glow, poly }) => {
    const back = HALL.floorY;
    // ---- the carved wooden ceiling (artesonado): dark walnut beams, gilded stars
    P('#1a0f0a', 0, 0, W, 30);
    for (let x = 0; x < W; x += 24) {
      P('#2c1a10', x, 0, 22, 26);
      P('#3a2416', x + 3, 3, 16, 18);
      P('#24150d', x + 6, 6, 10, 12);
      // a little eight-point star in each box
      const cx = x + 11, cy = 12;
      for (const [dx, dy] of [[0, -4], [0, 3], [-4, 0], [3, 0], [-3, -3], [2, -3], [-3, 2], [2, 2]]) P('#7a5a26', cx + dx, cy + dy, 1, 1);
      P('#8a6a2c', cx - 2, cy - 2, 4, 4); P('#c9a24a', cx - 1, cy - 1, 2, 2);
      P('rgba(255,210,140,0.10)', x + 3, 3, 16, 1);
    }
    P('#120a06', 0, 26, W, 2);
    P('#4a2e1a', 0, 28, W, 3);           // the moulding where the ceiling meets the wall
    P('#6b4526', 0, 28, W, 1);
    for (let x = 0; x < W; x += 6) P('#2b1a0e', x, 30, 3, 2);   // carved dentils

    // ---- back wall of pale stone, laid in courses
    P('#8f7c62', 0, 32, W, back - 32);
    for (let y = 32; y < back; y += 10) {
      const off = ((y - 32) / 10) % 2 ? 14 : 0;
      for (let x = -off; x < W; x += 28) {
        const tone = pick(['#a8957a', '#a59176', '#ab987c', '#a28e73']);
        P(tone, x + 1, y + 1, 27, 9);
        P('rgba(255,240,210,0.10)', x + 1, y + 1, 27, 1);
        P('rgba(40,25,10,0.10)', x + 1, y + 9, 27, 1);
        if (r() < 0.25) P('rgba(60,40,20,0.12)', x + 2 + r() * 12, y + 2 + r() * 4, 2, 1);
      }
    }
    // the wall is darker near the ceiling and at the sides (light comes from the windows)
    const wallShade = g.createLinearGradient(0, 32, 0, back);
    wallShade.addColorStop(0, 'rgba(30,15,5,0.55)');
    wallShade.addColorStop(0.5, 'rgba(30,15,5,0.15)');
    wallShade.addColorStop(1, 'rgba(30,15,5,0.35)');
    g.fillStyle = wallShade; g.fillRect(0, 32, W, back - 32);

    // ---- two tall arched windows with leaded glass
    for (const wx of HALL.windows) {
      const top = 44, bot = 120, hw = 16;
      P('#5e4c38', wx - hw - 4, top + 8, hw * 2 + 8, bot - top - 4);   // deep stone frame
      oval('#5e4c38', wx, top + 10, hw + 4, 14);
      P('#3b2f22', wx - hw - 2, top + 10, hw * 2 + 4, bot - top - 8);
      oval('#3b2f22', wx, top + 12, hw + 2, 12);
      // glass: bright, a touch of sky blue at the top, warm at the bottom
      const glass = g.createLinearGradient(0, top, 0, bot);
      glass.addColorStop(0, '#dfe9ef'); glass.addColorStop(0.5, '#fff4d8'); glass.addColorStop(1, '#ffd994');
      g.fillStyle = glass;
      g.fillRect(wx - hw, top + 12, hw * 2, bot - top - 14);
      g.beginPath(); g.ellipse(wx, top + 13, hw, 10, 0, Math.PI, 0); g.fill();
      // lead lines in diamonds, kept inside the glass
      g.save(); g.beginPath(); g.rect(wx - hw, top + 12, hw * 2, bot - top - 14); g.ellipse(wx, top + 13, hw, 10, 0, Math.PI, 0); g.clip();
      g.strokeStyle = 'rgba(70,55,40,0.55)'; g.lineWidth = 1;
      for (let d = -40; d < 80; d += 7) {
        g.beginPath(); g.moveTo(wx - hw, top + 12 + d); g.lineTo(wx + hw, top + 12 + d + 32); g.stroke();
        g.beginPath(); g.moveTo(wx + hw, top + 12 + d); g.lineTo(wx - hw, top + 12 + d + 32); g.stroke();
      }
      g.restore();
      P('#3b2f22', wx - 1, top + 4, 2, bot - top - 6);         // the middle bar
      P('#3b2f22', wx - hw, top + 44, hw * 2, 2);              // the cross bar
      P('#c7b394', wx - hw - 6, bot - 2, hw * 2 + 12, 4);      // sill
      P('#e8d8b8', wx - hw - 6, bot - 2, hw * 2 + 12, 1);
      glow(wx, top + 40, 46, '255,230,170', 0.35);
    }

    // ---- the royal arms of Castile and Leon on a hanging cloth behind the judges
    const ax = 240, ay = 42, aw = 70, ah = 62;
    P('#2a0c0c', ax - aw / 2 - 3, ay - 3, aw + 6, 3);        // the rod
    P('#8a6a2c', ax - aw / 2 - 6, ay - 4, 4, 4); P('#8a6a2c', ax + aw / 2 + 2, ay - 4, 4, 4);
    P('#6e1414', ax - aw / 2, ay, aw, ah);                    // crimson cloth
    for (let x = ax - aw / 2; x < ax + aw / 2; x += 6) P('rgba(0,0,0,0.18)', x, ay, 2, ah);   // folds
    for (let x = ax - aw / 2; x < ax + aw / 2; x += 4) P('#c9a24a', x, ay + ah, 2, 4);         // gold fringe
    // the shield: four quarters, castle on red, lion on white
    const sx = ax - 18, sy = ay + 10, sw = 36, sh = 40;
    P('#c9a24a', sx - 2, sy - 2, sw + 4, sh + 2);
    poly('#c9a24a', [[sx - 2, sy + sh], [sx + sw + 2, sy + sh], [ax, sy + sh + 10]]);
    const quarter = (qx, qy, castle) => {
      P(castle ? '#b3241f' : '#efe6d2', qx, qy, sw / 2, sh / 2);
      if (castle) {
        P('#e9c046', qx + 4, qy + 7, 10, 10); P('#e9c046', qx + 3, qy + 5, 3, 3); P('#e9c046', qx + 8, qy + 4, 3, 3); P('#e9c046', qx + 13, qy + 5, 3, 3);
        P('#3a1a0a', qx + 8, qy + 12, 2, 5);
      } else {
        P('#7a2a7a', qx + 6, qy + 6, 7, 7); P('#7a2a7a', qx + 4, qy + 12, 10, 4); P('#7a2a7a', qx + 12, qy + 4, 3, 3);
        P('#b3241f', qx + 13, qy + 6, 2, 1);
      }
    };
    quarter(sx, sy, true); quarter(sx + sw / 2, sy, false);
    quarter(sx, sy + sh / 2, false); quarter(sx + sw / 2, sy + sh / 2, true);
    poly('#b3241f', [[sx, sy + sh], [sx + sw, sy + sh], [ax, sy + sh + 8]]);
    P('#e9c046', ax - 6, sy - 9, 12, 5); P('#e9c046', ax - 6, sy - 12, 2, 3); P('#e9c046', ax - 1, sy - 13, 2, 4); P('#e9c046', ax + 4, sy - 12, 2, 3);  // crown
    P('rgba(0,0,0,0.25)', ax - aw / 2, ay + ah - 6, aw, 6);

    // ---- side walls going away from you, in shadow
    poly('#5a4936', [[0, 30], [44, 46], [44, back + 4], [0, back + 30]]);
    poly('#5a4936', [[W, 30], [W - 44, 46], [W - 44, back + 4], [W, back + 30]]);
    for (let i = 0; i < 9; i++) {
      const y = 50 + i * 11;
      g.strokeStyle = 'rgba(30,20,10,0.4)';
      g.beginPath(); g.moveTo(0, y + 18 - i * 1.4); g.lineTo(44, y + 2); g.stroke();
      g.beginPath(); g.moveTo(W, y + 18 - i * 1.4); g.lineTo(W - 44, y + 2); g.stroke();
    }
    // iron candle sconces on the side walls
    for (const [x, y] of [[24, 74], [W - 24, 74]]) {
      P('#1c120a', x - 1, y, 2, 10); P('#1c120a', x - 4, y + 8, 8, 2);
      P('#efe2c4', x - 1, y - 6, 2, 6);
      P('#ffcf5a', x - 1, y - 9, 2, 3); P('#fff3c0', x, y - 9, 1, 2);
      glow(x, y - 8, 22, '255,180,80', 0.5);
    }

    // ---- floor: red clay and pale stone tiles in perspective
    for (let y = back; y < H; y++) {
      const t = (y - VP.y) / (H - VP.y);
      const row = Math.floor(Math.log(t) * -9);
      for (let x = 0; x < W; x++) {
        const fx = VP.x + (x - VP.x) / t;               // where this pixel lands on a flat floor
        const col = Math.floor(fx / 30);
        const dark = (col + row) % 2 === 0;
        P(dark ? '#8e5236' : '#b79a76', x, y);
      }
    }
    // grout lines along the tiles
    g.strokeStyle = 'rgba(40,20,10,0.35)'; g.lineWidth = 1;
    for (let fx = -900; fx < 1400; fx += 30) {
      g.beginPath(); g.moveTo(floorX(fx, back), back); g.lineTo(floorX(fx, H) , H); g.stroke();
    }
    // a long carpet from the judges' table towards you, deep blue with a red border
    const rugL = 200, rugR = 280;
    poly('#5e1414', [[floorX(rugL - 8, back), back], [floorX(rugR + 8, back), back], [floorX(rugR + 8, H), H], [floorX(rugL - 8, H), H]]);
    poly('#1f2a4a', [[floorX(rugL, back), back], [floorX(rugR, back), back], [floorX(rugR, H), H], [floorX(rugL, H), H]]);
    for (let y = back + 4; y < H; y += 3 + Math.floor((y - back) / 14)) {
      const a = floorX(rugL + 10, y), b = floorX(rugR - 10, y);
      for (let x = a; x < b; x += 6) if (((x - a) / 6 + Math.floor(y / 5)) % 3 === 0) P('#8a6a2c', x, y, 2, 1);
    }
    g.strokeStyle = 'rgba(201,162,74,0.6)';
    for (const fx of [rugL + 4, rugR - 4]) { g.beginPath(); g.moveTo(floorX(fx, back), back); g.lineTo(floorX(fx, H), H); g.stroke(); }
    // the windows show faintly in the polished tiles
    for (const wx of HALL.windows) {
      const ref = g.createLinearGradient(0, back, 0, back + 50);
      ref.addColorStop(0, 'rgba(255,235,190,0.18)'); ref.addColorStop(1, 'rgba(255,235,190,0)');
      g.fillStyle = ref; g.fillRect(wx - 18, back, 36, 50);
    }
    // the floor is lit near the windows and dims towards you
    const floorShade = g.createLinearGradient(0, back, 0, H);
    floorShade.addColorStop(0, 'rgba(25,12,4,0.45)');
    floorShade.addColorStop(0.4, 'rgba(25,12,4,0.10)');
    floorShade.addColorStop(1, 'rgba(25,12,4,0.55)');
    g.fillStyle = floorShade; g.fillRect(0, back, W, H - back);
    P('#3a2616', 0, back - 2, W, 3);    // the skirting where floor meets wall
    P('rgba(255,230,180,0.15)', 0, back - 2, W, 1);

    // ---- the judges' dais: two wooden steps and a long table in crimson cloth
    const d = HALL.dais;
    P('#3a2414', d.x - 22, back - 6, d.w + 44, 8);
    P('#5a3a20', d.x - 22, back - 6, d.w + 44, 1);
    P('#2a180c', d.x - 14, back - 14, d.w + 28, 8);
    P('#5a3a20', d.x - 14, back - 14, d.w + 28, 1);
    oval('rgba(0,0,0,0.35)', 240, back + 4, 118, 7);     // the dais throws a shadow
    // table cloth
    P('#5e1212', d.x, d.y + 10, d.w, 26);
    for (let x = d.x; x < d.x + d.w; x += 8) P('rgba(0,0,0,0.20)', x + 5, d.y + 12, 2, 24);
    P('#8a2020', d.x, d.y + 8, d.w, 4);
    P('#b33a2a', d.x, d.y + 8, d.w, 1);
    for (let x = d.x; x < d.x + d.w; x += 3) P('#c9a24a', x, d.y + 36, 2, 3);
    // on the table: papers, books, an inkwell, two candles
    P('#efe3c6', d.x + 30, d.y + 5, 16, 4); P('#d8c9a4', d.x + 32, d.y + 4, 12, 1);
    P('#4a2a16', d.x + 70, d.y + 3, 18, 6); P('#d7c39a', d.x + 70, d.y + 3, 18, 1);
    P('#2a1a3a', d.x + 120, d.y + 4, 14, 5); P('#e0d2ae', d.x + 136, d.y + 6, 14, 3);
    P('#111', d.x + 104, d.y + 5, 4, 4); P('#eee', d.x + 106, d.y - 2, 1, 7);   // ink and quill
    for (const [cx, cy] of HALL.candles) {
      P('#8a6a2c', cx - 3, cy + 6, 6, 2); P('#8a6a2c', cx - 1, cy + 2, 2, 4);
      P('#f1e7cf', cx - 1, cy - 6, 3, 8);
      P('#ffcf5a', cx, cy - 10, 1, 4); P('#fff4c8', cx, cy - 9, 1, 2);
      glow(cx, cy - 8, 30, '255,190,90', 0.45);
    }

    // ---- benches of onlookers on each side: friars in black and white, nobles
    const crowd = (x0, x1, y, facing) => {
      for (let x = x0; x < x1; x += 11) {
        const kind = pick(['friar', 'friar', 'noble', 'noble', 'clerk']);
        const robe = { friar: '#ece4d2', noble: pick(['#2a2244', '#3a1a1a', '#1e2a22']), clerk: '#3b3026' }[kind];
        const cape = kind === 'friar' ? '#15110e' : null;
        const hy = y + Math.round(r() * 2);
        P('rgba(0,0,0,0.35)', x - 1, hy + 18, 11, 3);
        P(cape || robe, x, hy + 4, 9, 14);
        if (cape) P(robe, x + 2, hy + 6, 5, 12);
        P(pick(['#c99a74', '#b5835f', '#d9ad86']), x + 2, hy - 2, 6, 6);
        if (kind === 'friar') P('#5a4a3a', x + 2, hy - 2, 6, 2);          // tonsure ring
        if (kind === 'noble') { P('#111', x + 1, hy - 3, 8, 2); P('#eee', x + 2, hy + 4, 6, 1); }  // cap and ruff
        P('#2a1a10', x + 3 + (facing > 0 ? 3 : 0), hy + 1, 1, 1);
      }
      P('#3a2414', x0 - 4, y + 16, x1 - x0 + 6, 4);    // the bench
      P('#5a3a20', x0 - 4, y + 16, x1 - x0 + 6, 1);
    };
    crowd(52, 128, back - 18, 1);
    crowd(356, 430, back - 18, -1);

    // ---- sunlight: two shafts from the windows falling across the hall
    g.globalCompositeOperation = 'lighter';
    for (const wx of HALL.windows) {
      const shaft = g.createLinearGradient(wx, 60, wx + 70, H);
      shaft.addColorStop(0, 'rgba(255,215,140,0.20)');
      shaft.addColorStop(1, 'rgba(255,200,120,0.02)');
      g.fillStyle = shaft;
      g.beginPath();
      g.moveTo(wx - 14, 60); g.lineTo(wx + 14, 60);
      g.lineTo(wx + 96, H); g.lineTo(wx + 30, H); g.closePath(); g.fill();
      // the bright patch where it lands
      oval('rgba(255,210,140,0.12)', wx + 60, 228, 36, 10);
    }
    // dust in the light
    for (let i = 0; i < 70; i++) {
      const wx = pick(HALL.windows);
      const t = r();
      P('rgba(255,235,190,0.5)', wx + t * 70 - 6 + r() * 30, 64 + t * 190, 1, 1);
    }
    g.globalCompositeOperation = 'source-over';

    // ---- colour grade: warm late-afternoon tint and a soft dark edge
    g.fillStyle = 'rgba(255,170,90,0.07)'; g.fillRect(0, 0, W, H);
    const vig = g.createRadialGradient(240, 130, 120, 240, 135, 300);
    vig.addColorStop(0, 'rgba(10,4,0,0)');
    vig.addColorStop(1, 'rgba(10,4,0,0.62)');
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
  });
}

// A wooden lectern, drawn in front of whoever stands behind it.
export function paintLectern(scene) {
  return canvas(scene, 'court_lectern', 34, 44, ({ P, oval }) => {
    oval('rgba(0,0,0,0.4)', 17, 41, 16, 3);
    P('#2e1c0e', 13, 12, 8, 28);
    P('#4a2e18', 14, 12, 3, 28);
    P('#2e1c0e', 7, 37, 20, 4); P('#5a3a20', 7, 37, 20, 1);
    P('#3a2414', 1, 4, 32, 9);
    P('#6b4526', 1, 4, 32, 2);
    P('#efe3c6', 6, 1, 22, 4); P('#cdbd98', 17, 1, 1, 4);      // an open book
    P('#1f130a', 1, 12, 32, 1);
  }, 11);
}

// ---- people -------------------------------------------------------------
// Each person is a little sheet of frames, 28 wide and 46 tall:
// frame 0 standing, frame 1 speaking (hand raised), frame 2 hit (leaning back).
export const PERSON_W = 28, PERSON_H = 46;

const LOOKS = {
  // Las Casas: a Dominican friar, white habit under a black cloak, grey hair
  // around the tonsure, an old man with long years in the Indies behind him.
  lascasas: { robe: '#e9e2d0', robeShade: '#bdb39c', cloak: '#17120f', cloakLit: '#2e2620',
    skin: '#d6a57c', skinShade: '#a9784f', hair: '#b9b2a6', tonsure: true, beard: null, cap: null,
    trim: null, book: false, cross: '#c9a24a', facing: 1 },
  // Sepulveda: a royal scholar in a black gown and square cap, a stiff white
  // collar, and the book he wrote in his hand.
  sepulveda: { robe: '#1d1a24', robeShade: '#0f0d14', cloak: '#2b2433', cloakLit: '#3c3448',
    skin: '#e0b38c', skinShade: '#b07f58', hair: '#3a2a1c', tonsure: false, beard: '#3a2a1c', cap: '#111016',
    trim: '#f1ebdc', book: true, cross: null, facing: -1 },
  judge0: { robe: '#3a1414', robeShade: '#240b0b', cloak: '#1b1010', cloakLit: '#2c1a1a',
    skin: '#d9a982', skinShade: '#a8774f', hair: '#7a6a5a', tonsure: false, beard: '#8a7a6a', cap: '#140c0c',
    trim: '#ece4d2', book: false, cross: null, facing: 1 },
  judge1: { robe: '#12141f', robeShade: '#090a12', cloak: '#6e1414', cloakLit: '#8a2020',
    skin: '#e3b792', skinShade: '#b38258', hair: '#d8d2c8', tonsure: false, beard: '#e4ded2', cap: '#0c0c14',
    trim: '#c9a24a', book: false, cross: null, facing: 1 },
  judge2: { robe: '#e9e2d0', robeShade: '#bdb39c', cloak: '#17120f', cloakLit: '#2e2620',
    skin: '#c9966c', skinShade: '#9a6a44', hair: '#4a3a2a', tonsure: true, beard: null, cap: null,
    trim: null, book: false, cross: null, facing: -1 }
};

function drawPerson(P, oval, L, ox, pose) {
  const f = L.facing, cx = ox + 14;
  const lean = pose === 2 ? -f : 0;              // a hit person leans away
  // shadow on the floor
  oval('rgba(0,0,0,0.40)', cx, 44, 11, 2.5);
  // the long robe, wider at the hem
  for (let y = 18; y < 44; y++) {
    const half = 5 + Math.floor((y - 18) / 4);
    const sx = cx - half + (y < 30 ? lean : 0);
    P(L.robe, sx, y, half * 2, 1);
    P(L.robeShade, sx + half * 2 - 3, y, 3, 1);                 // the side away from the light
    if (y > 24 && y % 5 === 0) P(L.robeShade, cx - 1 + (y % 10 ? 2 : -2), y, 1, 3);   // folds
  }
  P(L.robeShade, cx - 11, 43, 22, 1);
  // the cloak or gown over the shoulders and down the back
  for (let y = 15; y < 42; y++) {
    const half = (y === 15 ? 6 : 8) + Math.floor((y - 15) / 6);
    const sx = cx - half + (y < 30 ? lean : 0);
    P(L.cloak, sx, y, 3, 1);
    P(L.cloak, sx + half * 2 - 3, y, 3, 1);
    if (y < 19) P(L.cloak, sx, y, half * 2, 1);
  }
  P(L.cloakLit, cx - 7 + lean, 15, 4, 1);
  if (L.trim) { P(L.trim, cx - 4 + lean, 15, 8, 2); P(L.trim, cx - 3 + lean, 17, 6, 1); }   // collar
  if (L.cross) { P(L.cross, cx + lean, 20, 1, 5); P(L.cross, cx - 1 + lean, 21, 3, 1); }     // pectoral cross
  // head
  const hx = cx - 4 + lean, hy = 4;
  P(L.skinShade, hx + 2, hy + 10, 4, 2);                        // neck
  P(L.skin, hx, hy, 8, 10); P(L.skin, hx + 1, hy + 10, 6, 1);
  P(L.skinShade, hx + (f > 0 ? 6 : 0), hy + 1, 2, 9);
  P('rgba(255,235,200,0.35)', hx + (f > 0 ? 1 : 5), hy + 2, 2, 3);   // lit cheek
  P(L.skin, hx + (f > 0 ? 8 : -1), hy + 4, 1, 2);               // nose
  P('#2a1a10', hx + (f > 0 ? 5 : 2), hy + 4, 1, 1);             // eye
  P(L.skinShade, hx + 2, hy + 7, 4, 1);                          // mouth line
  if (L.tonsure) {
    P(L.hair, hx - 1, hy + 1, 10, 3); P(L.skin, hx + 1, hy, 6, 2);   // ring of hair, bare crown
    P('rgba(255,240,210,0.4)', hx + 2, hy, 3, 1);
  } else {
    P(L.hair, hx - 1, hy, 10, 3); P(L.hair, hx + (f > 0 ? -1 : 7), hy + 2, 2, 5);
  }
  if (L.beard) { P(L.beard, hx, hy + 6, 8, 4); P(L.beard, hx + 1, hy + 10, 6, 1); P(L.skin, hx + 2, hy + 7, 4, 1); }
  if (L.cap) { P(L.cap, hx - 2, hy - 3, 12, 4); P('rgba(255,255,255,0.08)', hx - 2, hy - 3, 12, 1); }
  // arms
  const hand = L.skin;
  if (pose === 1) {
    // speaking: the near arm raised forward, open hand
    const ax = cx + f * 7 + lean;
    P(L.cloak, ax - 1, 17, 4, 5);
    P(L.cloak, ax - 1 + f, 13, 4, 5);
    P(L.cloakLit, ax - 1 + f, 13, 1, 9);
    P(hand, ax + f * 2, 10, 3, 4); P(hand, ax + f * 2 + (f > 0 ? 3 : -1), 11, 1, 2);
  } else {
    P(L.cloak, cx + f * 6 - 1 + lean, 19, 3, 9);
    P(hand, cx + f * 6 - 1 + lean, 27, 3, 2);
  }
  if (L.book) {
    const bx = cx - f * 7 + lean;
    P('#5a2a16', bx - 3, 22, 6, 7); P('#d7c39a', bx - 3 + (f > 0 ? 5 : 0), 23, 1, 5); P(hand, bx - 1, 25, 2, 2);
  } else {
    P(L.cloak, cx - f * 6 - 1 + lean, 19, 3, 9);
    P(hand, cx - f * 6 - 1 + lean, 27, 3, 2);
  }
  // a little light from the windows on the upper left edge
  P('rgba(255,225,170,0.25)', cx - 8 + lean, 16, 1, 14);
}

export function paintPeople(scene) {
  for (const id of Object.keys(LOOKS)) {
    const key = 'court_' + id;
    if (scene.textures.exists(key)) continue;
    canvas(scene, key, PERSON_W * 3, PERSON_H, ({ P, oval }) => {
      for (let pose = 0; pose < 3; pose++) drawPerson(P, oval, LOOKS[id], pose * PERSON_W, pose);
    }, 3);
    const tex = scene.textures.get(key);
    for (let i = 0; i < 3; i++) tex.add(i, 0, i * PERSON_W, 0, PERSON_W, PERSON_H);
  }
}

// A tall-backed chair for each judge, drawn behind them.
export function paintChair(scene) {
  return canvas(scene, 'court_chair', 26, 40, ({ P }) => {
    P('#24150b', 3, 0, 20, 30); P('#3a2414', 5, 2, 16, 26); P('#6e1414', 7, 5, 12, 18);
    P('#8a2020', 7, 5, 12, 1); P('#c9a24a', 3, 0, 2, 2); P('#c9a24a', 21, 0, 2, 2);
    P('#24150b', 1, 28, 24, 4);
  }, 5);
}

// An evidence card: an old sheet of paper with a ragged edge and a wax seal.
export const CARD_W = 72, CARD_H = 58;
export function paintCard(scene) {
  return canvas(scene, 'court_card', CARD_W, CARD_H, ({ g, P, r, oval }) => {
    P('rgba(0,0,0,0.35)', 3, 4, CARD_W - 3, CARD_H - 4);                // shadow
    const paper = g.createLinearGradient(0, 0, CARD_W, CARD_H);
    paper.addColorStop(0, '#efe2c2'); paper.addColorStop(1, '#d8c39a');
    g.fillStyle = paper; g.fillRect(1, 1, CARD_W - 4, CARD_H - 4);
    for (let x = 1; x < CARD_W - 3; x += 2) { if (r() < 0.5) P('#d2bb8e', x, 1, 2, 1); if (r() < 0.5) P('#c4ab7c', x, CARD_H - 4, 2, 1); }
    for (let i = 0; i < 40; i++) P('rgba(120,90,50,0.10)', 2 + r() * (CARD_W - 6), 2 + r() * (CARD_H - 6), 1 + r() * 3, 1);
    P('rgba(120,80,40,0.35)', 1, 1, 1, CARD_H - 4); P('rgba(255,255,255,0.35)', 2, 1, CARD_W - 5, 1);
    oval('#5a0e0e', CARD_W - 9, 6, 6, 5);                                  // wax seal on the top edge
    oval('#8e1a1a', CARD_W - 9, 5, 5, 4);
    oval('#a32222', CARD_W - 10, 4, 3, 2);
  }, 13);
}

// The Object button: a red wax seal on a dark plaque.
export function paintObject(scene) {
  return canvas(scene, 'court_object', 88, 56, ({ g, P, oval, glow }) => {
    P('rgba(0,0,0,0.4)', 3, 4, 85, 52);
    P('#2a120c', 1, 1, 84, 50); P('#4a2416', 2, 2, 82, 2); P('#1a0a06', 2, 48, 82, 2);
    glow(43, 26, 34, '255,80,40', 0.25);
    oval('#5a0e0e', 43, 26, 21, 19); oval('#8e1a1a', 43, 25, 19, 17); oval('#b52a22', 41, 22, 12, 10);
    P('rgba(255,220,200,0.35)', 34, 15, 6, 2);
  }, 17);
}

// A speech bubble for a claim, 9-slice style: drawn at any size.
export function bubble(scene, gfx, x, y, w, h, tailX, tailY, lit) {
  gfx.fillStyle(0x000000, 0.35).fillRoundedRect(x + 2, y + 3, w, h, 5);
  gfx.fillStyle(0xf3e8cc, 1).fillRoundedRect(x, y, w, h, 5);
  gfx.fillStyle(0xffffff, 0.35).fillRect(x + 4, y + 1, w - 8, 1);
  gfx.fillStyle(0xf3e8cc, 1).fillTriangle(x + w - 2, y + h / 2 - 5, x + w - 2, y + h / 2 + 5, tailX, tailY);
  gfx.lineStyle(1, lit ? 0xe9b949 : 0x4a2a16, 1).strokeRoundedRect(x, y, w, h, 5);
}
