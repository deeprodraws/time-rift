// Overworld characters, painted from a short description instead of a pixel grid.
//
// Each person is { skin, robe | tunic, hat, hatCol, ... } and comes out as a
// 18x24 sprite with shading and a dark outline, plus a second walking frame
// (key + '_w'). Add a person by adding one line to PEOPLE.
//
// To use your own art instead, drop a PNG in assets/sprites/ and list it in
// assets/manifest.json under the same key: anything already loaded is skipped.

const OUT = '#1b1422';
const SKIN = { fair: '#f0c8a0', tan: '#d9a877', brown: '#b07a4e', dark: '#8a5a36', pale: '#f6dcc4' };

// Darker shades lean cool and purple, lighter ones lean warm, the way 16-bit
// console art shades: it reads as light and air instead of flat plastic.
function mix(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const k = f < 1 ? [0.96, 0.92, 1.1] : [1.03, 1.0, 0.92];
  const ch = (s, i) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f * k[i])));
  return '#' + ((1 << 24) | (ch(16, 0) << 16) | (ch(8, 1) << 8) | ch(0, 2)).toString(16).slice(1);
}

// Every transparent pixel that touches a painted one becomes outline.
function outline(c, w, h) {
  const img = c.getImageData(0, 0, w, h), d = img.data, hit = [];
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) hit.push(x, y);
  }
  // The outline takes a deep shade of the colour it wraps, not one flat black.
  const near = (x, y) => {
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      const nx = x + dx, ny = y + dy;
      if (a(nx, ny)) { const i = (ny * w + nx) * 4; return [d[i], d[i + 1], d[i + 2]]; }
    }
    return [27, 20, 34];
  };
  for (let i = 0; i < hit.length; i += 2) {
    const [r, g, b] = near(hit[i], hit[i + 1]);
    c.fillStyle = `rgb(${Math.round(r * 0.3 + 8)},${Math.round(g * 0.24 + 4)},${Math.round(b * 0.34 + 16)})`;
    c.fillRect(hit[i], hit[i + 1], 1, 1);
  }
}

function canvas(scene, key, w, h, paint, plain) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const c = tex.getContext();
  paint((col, x, y, rw = 1, rh = 1) => { c.fillStyle = col; c.fillRect(x, y, rw, rh); }, c);
  if (!plain) outline(c, w, h);
  tex.refresh();
}

function hat(P, o, back) {
  const c = o.hatCol || '#f1ece0', d = mix(c, 0.78), l = mix(c, 1.12);
  const wrap = (y0) => { P(c, 5, y0, 8, 1); P(c, 4, y0 + 1, 10, 3); P(d, 11, y0 + 1, 3, 3); P(l, 5, y0 + 1, 3, 1); P(d, 6, y0 + 3, 6, 1); };
  switch (o.hat) {
    case 'turban': wrap(3); P(c, 7, 2, 4, 1); break;
    case 'kavuk':   // the sultan's great turban, with a jewel and an egret plume
      P(c, 6, 0, 6, 1); P(c, 5, 1, 8, 1); P(c, 4, 2, 10, 5); P(d, 11, 2, 3, 5); P(l, 5, 2, 3, 2); P(d, 6, 5, 6, 1);
      P('#d6432e', 8, 4, 2, 2); P('#ffe9a0', 8, 4, 1, 1); P('#2b2b33', 9, -0, 1, 1); break;
    case 'bork':    // Janissary: tall white felt cap, flap down the back
      P(c, 6, 0, 6, 6); P(d, 10, 0, 2, 6); P('#e8b84a', 6, 5, 6, 1); P('#c79a2e', 8, 3, 2, 2); P(c, 12, 2, 2, 9); P(d, 13, 2, 1, 9); break;
    case 'taj':     // Safavid Red Head: scarlet cap rising out of a white turban
      P('#c8262c', 8, 0, 2, 2); P('#c8262c', 7, 2, 4, 1); P('#8f1a22', 10, 0, 1, 3); wrap(3); break;
    case 'helmet':
      P('#b9c2cc', 8, 1, 2, 1); P('#b9c2cc', 6, 2, 6, 1); P('#b9c2cc', 5, 3, 8, 4); P('#8a94a0', 10, 3, 3, 4); P('#e9eef3', 6, 3, 2, 1);
      P('#8a94a0', 8, 6, 2, 3); P('#77808c', 4, 7, 1, 5); P('#77808c', 13, 7, 1, 5); break;
    case 'plume':   // Mughal court turban with a jewelled feather
      wrap(3); P(c, 7, 2, 4, 1); P('#2fa66a', 8, 4, 2, 2); P('#f4f1e8', 9, 0, 1, 3); P('#f4f1e8', 10, 0, 1, 1); break;
    case 'pagri':   // Rajput turban, wide with a tail
      P(c, 4, 2, 10, 1); P(c, 3, 3, 12, 4); P(d, 11, 3, 4, 4); P(l, 4, 3, 4, 1); P(d, 5, 6, 8, 1); P(c, 14, 6, 1, 4); break;
    case 'scarf':   // head covering that falls to the shoulders
      P(c, 5, 3, 8, 2); P(c, 4, 5, 10, 3); P(c, 4, 8, 2, 6); P(c, 12, 8, 2, 6); P(d, 12, 5, 2, 9); P(l, 5, 4, 2, 1); break;
    case 'cap': P(c, 6, 4, 6, 2); P(d, 10, 4, 2, 2); P(c, 7, 3, 4, 1); break;
    case 'brim':    // European traveller's hat
      P(c, 6, 2, 6, 4); P(d, 10, 2, 2, 4); P(c, 3, 6, 12, 1); P('#b0303a', 6, 5, 6, 1); break;
    case 'hood': P(c, 5, 3, 8, 3); P(c, 4, 5, 2, 7); P(c, 12, 5, 2, 7); P(d, 12, 4, 2, 8); break;
    case 'visor':   // the hero knight
      P('#c9c9d6', 5, 3, 8, 5); P('#9a9aa8', 10, 3, 3, 5); P('#f4f4fa', 6, 3, 2, 1); P('#ff5d6c', 8, 1, 2, 2); P('#ff5d6c', 9, 0, 1, 1); break;
    case 'wizard':
      P(c, 9, -0, 1, 1); P(c, 8, 1, 2, 1); P(c, 7, 2, 4, 2); P(c, 6, 4, 6, 2); P(d, 10, 2, 1, 4); P(c, 3, 6, 12, 1); P('#ffd75e', 6, 5, 6, 1); break;
    // ---- Japan ----
    case 'eboshi':   // tall black court cap
      P('#1e1c28', 7, -0, 4, 2); P('#1e1c28', 6, 2, 6, 4); P('#3a3848', 7, 0, 1, 5); P('#0f0e16', 10, 1, 2, 5); P('#1e1c28', 5, 5, 8, 1); break;
    case 'kanmuri':  // the emperor's cap with its upright tail
      P('#1e1c28', 6, 3, 6, 3); P('#3a3848', 7, 3, 2, 1); P('#1e1c28', 10, -0, 2, 4); P('#3a3848', 10, 0, 1, 3); P('#e8b84a', 6, 5, 6, 1); break;
    case 'kabuto':   // samurai helmet: crest, bowl and neck guard
      P('#2a2a3a', 5, 2, 8, 5); P('#4a4a5e', 6, 2, 3, 1); P('#1a1a26', 10, 2, 3, 5); P('#2a2a3a', 3, 6, 2, 5); P('#2a2a3a', 13, 6, 2, 5); P('#b0303a', 3, 8, 2, 1); P('#b0303a', 13, 8, 2, 1);
      P('#e8b84a', 6, 0, 1, 3); P('#e8b84a', 11, 0, 1, 3); P('#e8b84a', 5, -0, 1, 1); P('#e8b84a', 12, -0, 1, 1); P('#e8b84a', 8, 3, 2, 2); break;
    case 'kasa':     // wide straw hat
      P('#d8b860', 8, 1, 2, 1); P('#d8b860', 6, 2, 6, 1); P('#d8b860', 4, 3, 10, 1); P('#d8b860', 2, 4, 14, 1); P('#b8963f', 1, 5, 16, 1); P('#ecd48a', 5, 3, 3, 1); P('#8a6a2c', 3, 6, 12, 1); break;
    case 'bald': { const sk = SKIN[o.skin] || SKIN.tan; P(sk, 6, 5, 6, 1); P(mix(sk, 1.15), 7, 5, 2, 1); if (back) P(sk, 5, 6, 8, 5); break; }
    case 'longhair': { // a court lady's hair, falling past the waist
      const h = o.hair || '#1e1a24';
      P(h, 5, 4, 8, 3); P(mix(h, 1.5), 6, 4, 3, 1); P(h, 4, 6, 1, 12); P(h, 13, 6, 1, 12); P(h, 3, 12, 1, 6); P(h, 14, 12, 1, 6);
      if (back) { P(h, 5, 6, 8, 14); P(mix(h, 1.4), 6, 8, 1, 10); P('#f4f1e8', 7, 13, 4, 1); }
      break;
    }
    case 'topknot': { const h = o.hair || '#1e1a24'; P(h, 5, 4, 8, 3); P(h, 4, 6, 1, 3); P(h, 13, 6, 1, 3); P(h, 8, 2, 2, 2); P(mix(h, 1.5), 8, 2, 1, 1); break; }
    case 'band': { const h = o.hair || '#2a1c18'; P(h, 5, 4, 8, 3); P(h, 4, 6, 1, 3); P(h, 13, 6, 1, 3); P(c, 4, 6, 10, 1); P(c, 14, 7, 1, 2); break; }
    case 'fur':      // steppe rider's fur-trimmed cap
      P('#b8242c', 6, 2, 6, 3); P('#8f1a22', 10, 2, 2, 3); P('#e8b84a', 8, 1, 2, 1); P('#7a5a38', 4, 5, 10, 2); P('#9a7a50', 5, 5, 4, 1); P('#7a5a38', 4, 7, 1, 3); P('#7a5a38', 13, 7, 1, 3); break;
    default: P(o.hair || '#2a1c18', 5, 4, 8, 3); P(o.hair || '#2a1c18', 4, 6, 1, 3); P(o.hair || '#2a1c18', 13, 6, 1, 3);
  }
}

function person(P, o, walk, back) {
  const skin = SKIN[o.skin] || o.skin || SKIN.tan, sd = mix(skin, 0.82);
  const body = o.robe || o.tunic || '#8a5a36', bd = mix(body, 0.74), bl = mix(body, 1.16);
  const long = !!o.robe;
  // legs or hem
  if (long) {
    P(body, 4, 19, 10, 3); P(bd, 11, 19, 3, 3); P(bd, 4, 21, 10, 1);
    if (o.trim) P(o.trim, 4, 21, 10, 1);
    P(o.boots || '#3a2a22', walk ? 4 : 5, 22, 3, 1); P(o.boots || '#3a2a22', walk ? 11 : 10, 22, 3, 1);
  } else {
    const leg = o.legs || '#4a4458', ld = mix(leg, 0.75);
    P(leg, walk ? 4 : 5, 19, 3, 3); P(ld, walk ? 11 : 10, 19, 3, 3);
    P(o.boots || '#3a2a22', walk ? 3 : 5, 22, 3, 1); P(o.boots || '#3a2a22', walk ? 12 : 10, 22, 3, 1);
  }
  // torso and arms
  P(body, 4, 12, 10, 7); P(bd, 11, 12, 3, 7); P(bl, 5, 12, 2, 3);
  P(body, 2, 13, 2, 4); P(bd, 14, 13, 2, 4);
  P(skin, 2, walk ? 16 : 17, 2, 1); P(sd, 14, walk ? 18 : 17, 2, 1);
  if (o.top) { P(o.top, 4, 12, 10, 5); P(mix(o.top, 0.8), 11, 12, 3, 5); P(o.top, 2, 13, 2, 3); P(mix(o.top, 0.8), 14, 13, 2, 3); }
  if (o.vest) { P(o.vest, 4, 12, back ? 10 : 3, 6); P(o.vest, 11, 12, 3, 6); P(mix(o.vest, 0.75), 12, 12, 2, 6); }
  if (o.sash) { P(o.sash, 4, 17, 10, 1); P(mix(o.sash, 0.75), 11, 17, 3, 1); if (!back) P(o.sash, 6, 18, 2, 2); }
  if (o.collar && !back) { P(o.collar, 7, 12, 4, 1); P(o.collar, 8, 13, 2, 3); }
  if (o.armor) { P('#b9c2cc', 5, 12, 8, 5); P('#8a94a0', 10, 12, 3, 5); P('#e9eef3', 6, 13, 2, 1); P('#77808c', 5, 15, 8, 1); }
  // a fold of shadow under the arm and the chin gives the body some roundness
  P(mix(body, 0.62), 4, 12, 1, 6); if (!o.armor && !back) P(bd, 6, 12, 6, 1);
  // head
  P(skin, 5, 6, 8, 6); P(sd, 11, 6, 2, 6); P(sd, 6, 11, 6, 1);
  if (back) {
    const hair = o.hair || o.beard || o.moustache || '#2a1c18';
    P(hair, 5, 6, 8, 5); P(mix(hair, 0.75), 11, 6, 2, 5); P(mix(hair, 1.25), 6, 6, 2, 1);
  } else {
    P(mix(skin, 1.12), 6, 6, 3, 1);
    P('#1b1422', 7, 8, 1, 2); P('#1b1422', 10, 8, 1, 2); P('#ffffff', 7, 8, 1, 1); P('#ffffff', 10, 8, 1, 1);
    P('rgba(226,110,110,0.45)', 6, 10, 1, 1); P('rgba(226,110,110,0.45)', 11, 10, 1, 1);
    if (o.beard) {
      P(o.beard, 5, 10, 8, 2); P(skin, 8, 10, 2, 1); P(o.beard, 6, 12, 6, o.beard2 ? 3 : 1); P(mix(o.beard, 0.75), 11, 10, 2, 2);
    } else if (o.moustache) P(o.moustache, 7, 10, 4, 1);
  }
  hat(P, o, back);
  if (back) return;
  // something in the hand
  const it = o.item;
  if (it === 'musket') { for (let i = 0; i < 12; i++) P(i < 4 ? '#8a94a0' : '#6b4630', 15 - Math.floor(i / 6), 6 + i, 1, 1); P('#6b4630', 14, 17, 2, 2); }
  if (it === 'staff') { P('#6b4630', 15, 5, 1, 17); P('#e8b84a', 15, 4, 1, 2); }
  if (it === 'sword') { P('#dfe6ee', 16, 9, 1, 8); P('#e8b84a', 15, 16, 3, 1); }
  if (it === 'scroll') { P('#f4ead0', 0, 15, 3, 4); P('#c9b48a', 0, 15, 3, 1); P('#c9b48a', 0, 18, 3, 1); }
  if (it === 'book') { P('#7a2f3a', 0, 15, 3, 4); P('#f4ead0', 1, 16, 1, 2); }
  if (it === 'tray') { P('#c79a2e', 0, 15, 4, 1); P('#f4ead0', 1, 13, 2, 2); }
  if (it === 'bow') { P('#6b4630', 16, 8, 1, 10); P('#6b4630', 15, 7, 1, 2); P('#6b4630', 15, 17, 1, 2); }
  if (it === 'brush') { P('#6b4630', 15, 12, 1, 6); P('#3f86b5', 15, 11, 1, 2); }
  if (it === 'hammer') { P('#6b4630', 15, 12, 1, 6); P('#8a94a0', 14, 11, 3, 2); }
}

// ---- who is who ----
const W_ = '#f1ece0';
export const PEOPLE = {
  // heroes (one per class)
  hero_knight: { skin: 'fair', tunic: '#3d6fb8', armor: true, hat: 'visor', legs: '#3a4668', item: 'sword' },
  hero_archer: { skin: 'tan', tunic: '#3f8a4a', hat: 'hood', hatCol: '#2f6b3c', legs: '#5a4630', sash: '#6b4630', item: 'bow' },
  hero_mage: { skin: 'fair', robe: '#6a3fb0', hat: 'wizard', hatCol: '#4a2a86', trim: '#ffd75e', item: 'staff' },
  hero_healer: { skin: 'brown', robe: '#f1ece0', hat: 'hood', hatCol: '#e7dfcc', sash: '#d6432e', collar: '#d6432e', item: 'book' },

  // Japan
  emperor: { skin: 'fair', robe: '#d9a43a', hat: 'kanmuri', trim: '#b0303a', collar: '#f4f1e8', sash: '#b0303a' },
  regentNoble: { skin: 'fair', robe: '#5a3f8a', hat: 'eboshi', moustache: '#1e1a24', collar: '#f4f1e8', trim: '#e8b84a', item: 'scroll' },
  lady: { skin: 'pale', robe: '#d6432e', hat: 'longhair', collar: '#f4d03f', sash: '#2fa66a', trim: '#f08fb0' },
  poet: { skin: 'fair', robe: '#3f86b5', hat: 'eboshi', collar: '#f4f1e8', item: 'brush' },
  miko: { skin: 'pale', robe: '#c8262c', top: '#f4f1e8', hat: 'longhair', collar: '#c8262c' },
  farmer: { skin: 'tan', tunic: '#7a6a52', legs: '#5a4630', hat: 'kasa', sash: '#3a2a22' },
  fisher: { skin: 'brown', tunic: '#3f6fa8', legs: '#c9b48a', hat: 'band', hatCol: '#f4f1e8' },
  lord: { skin: 'tan', robe: '#2f7a5a', vest: '#e8b84a', hat: 'eboshi', moustache: '#1e1a24', sash: '#3a2a22' },
  samurai: { skin: 'tan', tunic: '#b0303a', armor: true, legs: '#2a2a3a', hat: 'kabuto', item: 'sword' },
  vassal: { skin: 'tan', tunic: '#3d6fb8', legs: '#2a2a3a', hat: 'topknot', sash: '#e8b84a', item: 'sword' },
  regent: { skin: 'fair', robe: '#2a2a3a', vest: '#3b5fc4', hat: 'eboshi', trim: '#e8b84a', item: 'sword', moustache: '#1e1a24' },
  monk: { skin: 'tan', robe: '#3a3a44', hat: 'bald', collar: '#c79a2e', sash: '#c79a2e', item: 'staff' },
  mongol: { skin: 'brown', tunic: '#7a4a2a', legs: '#3a3a52', hat: 'fur', moustache: '#1e1a24', sash: '#e8b84a', item: 'bow', boots: '#2a1c18' },
  mason: { skin: 'brown', tunic: '#c9b48a', legs: '#5a4630', hat: 'band', hatCol: '#f4f1e8', item: 'hammer' },

  // Ottoman
  suleyman: { skin: 'tan', robe: '#b8242c', vest: '#e8b84a', hat: 'kavuk', beard: '#3a2a22', trim: '#e8b84a', sash: '#2a6b5a' },
  selim: { skin: 'tan', robe: '#2a4f7a', vest: '#8f1a22', hat: 'kavuk', moustache: '#2a1c18', item: 'sword', trim: '#e8b84a' },
  vizier: { skin: 'fair', robe: '#2f7a5a', vest: '#f1ece0', hat: 'turban', hatCol: W_, beard: '#8a8a8a', beard2: 1, item: 'scroll' },
  janissary: { skin: 'tan', tunic: '#b8242c', legs: '#2a4f7a', hat: 'bork', sash: '#e8b84a', moustache: '#2a1c18', item: 'musket', boots: '#c79a2e' },
  gunner: { skin: 'brown', tunic: '#2a4f7a', legs: '#b8242c', hat: 'bork', sash: '#f1ece0', moustache: '#2a1c18', boots: '#c79a2e' },
  sinan: { skin: 'tan', robe: '#7a6a52', hat: 'turban', hatCol: '#e7dfcc', beard: '#d8d8d8', beard2: 1, item: 'scroll', sash: '#3f86b5' },
  dhimmi: { skin: 'fair', robe: '#3a3a52', hat: 'cap', hatCol: '#2a2a3a', beard: '#5a4630', sash: '#c79a2e', item: 'tray' },
  inspector: { skin: 'tan', robe: '#6a3f6f', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: 'book', sash: '#f1ece0' },
  ot_poet: { skin: 'tan', robe: '#3f86b5', hat: 'turban', hatCol: '#f1ece0', beard: '#3a2a22', item: 'book', trim: '#f1ece0' },
  captain: { skin: 'brown', tunic: '#2f7a5a', legs: '#f1ece0', hat: 'turban', hatCol: '#b8242c', beard: '#2a1c18', sash: '#e8b84a', item: 'sword' },
  porter: { skin: 'brown', tunic: '#c9b48a', legs: '#7a6a52', hat: 'cap', hatCol: '#b8242c', item: 'tray' },
  townsman: { skin: 'tan', robe: '#8a5a36', hat: 'turban', hatCol: '#e7dfcc', moustache: '#2a1c18', sash: '#b8242c' },
  townswoman: { skin: 'tan', robe: '#7a2f6a', hat: 'scarf', hatCol: '#f1ece0', trim: '#e8b84a' },

  // Safavid
  ismail: { skin: 'fair', robe: '#c8262c', vest: '#e8b84a', hat: 'taj', hatCol: W_, moustache: '#8a4a2a', item: 'sword', trim: '#e8b84a' },
  redhead: { skin: 'tan', tunic: '#7a2f3a', legs: '#3a3a52', hat: 'taj', hatCol: W_, moustache: '#2a1c18', item: 'bow', sash: '#e8b84a' },
  abbas: { skin: 'tan', robe: '#1f6f8a', vest: '#e8b84a', hat: 'turban', hatCol: '#f1ece0', moustache: '#2a1c18', trim: '#e8b84a', sash: '#b8242c', item: 'sword' },
  mullah: { skin: 'tan', robe: '#2a2a3a', hat: 'turban', hatCol: W_, beard: '#d8d8d8', beard2: 1, item: 'book' },
  weaver: { skin: 'brown', robe: '#a8503a', hat: 'scarf', hatCol: '#e8b84a', trim: '#3f86b5' },
  sherley: { skin: 'pale', tunic: '#5a4630', legs: '#2a2a3a', hat: 'brim', hatCol: '#2a2a3a', beard: '#a8703a', collar: '#f1ece0', item: 'scroll' },
  ghulam: { skin: 'pale', tunic: '#1f6f8a', legs: '#f1ece0', hat: 'helmet', item: 'musket', sash: '#b8242c' },
  painter: { skin: 'tan', robe: '#5f8f4f', hat: 'cap', hatCol: '#f1ece0', moustache: '#2a1c18', item: 'brush' },
  tiler: { skin: 'brown', tunic: '#c9b48a', legs: '#3f86b5', hat: 'turban', hatCol: '#3f86b5', beard: '#2a1c18', item: 'hammer' },
  pe_lady: { skin: 'fair', robe: '#e8802e', hair: '#2a1c18', trim: '#f4d03f', sash: '#2fa66a', collar: '#f4d03f' },
  portuguese: { skin: 'pale', tunic: '#2a2a3a', legs: '#7a2f3a', hat: 'brim', hatCol: '#5a4630', beard: '#3a2a22', collar: '#f1ece0', item: 'tray' },

  // Mughal
  babur: { skin: 'tan', tunic: '#7a2f3a', armor: true, hat: 'helmet', moustache: '#2a1c18', item: 'sword', legs: '#3a3a52' },
  akbar: { skin: 'brown', robe: '#f1ece0', vest: '#e8802e', hat: 'plume', hatCol: '#b8242c', moustache: '#2a1c18', sash: '#e8b84a', trim: '#e8b84a' },
  rajput: { skin: 'brown', tunic: '#e8802e', legs: '#f1ece0', hat: 'pagri', hatCol: '#c8262c', moustache: '#2a1c18', item: 'sword', sash: '#f4d03f' },
  pandit: { skin: 'brown', robe: '#f4d03f', hair: '#2a1c18', collar: '#f1ece0', item: 'book', sash: '#e8802e' },
  jesuit: { skin: 'pale', robe: '#24242e', hat: 'cap', hatCol: '#24242e', beard: '#5a4630', collar: '#f1ece0', item: 'book' },
  collector: { skin: 'tan', robe: '#5a4630', hat: 'turban', hatCol: '#e7dfcc', beard: '#2a1c18', item: 'scroll', sash: '#c79a2e' },
  widow: { skin: 'brown', robe: '#f1ece0', hat: 'scarf', hatCol: '#f1ece0' },
  marketwoman: { skin: 'brown', robe: '#c8262c', hat: 'scarf', hatCol: '#f4d03f', trim: '#f4d03f', item: 'tray' },
  shahjahan: { skin: 'tan', robe: '#7a2f8a', vest: '#f1ece0', hat: 'plume', hatCol: '#e8b84a', beard: '#3a2a22', trim: '#e8b84a', sash: '#2fa66a' },
  aurangzeb: { skin: 'tan', robe: '#f1ece0', hat: 'plume', hatCol: '#2f7a5a', beard: '#2a1c18', beard2: 1, item: 'book', sash: '#2f7a5a' },
  chronicler: { skin: 'brown', robe: '#3f6fa8', hat: 'turban', hatCol: '#f1ece0', beard: '#d8d8d8', item: 'scroll' },
  bernier: { skin: 'pale', tunic: '#3f5f4a', legs: '#5a4630', hat: 'brim', hatCol: '#3a2a22', moustache: '#a8703a', collar: '#f1ece0', item: 'book' },
  mu_mason: { skin: 'dark', tunic: '#e7dfcc', legs: '#c9b48a', hat: 'turban', hatCol: '#e8802e', moustache: '#2a1c18', item: 'hammer' },
  clothmaker: { skin: 'brown', robe: '#2fa66a', hat: 'scarf', hatCol: '#e8802e', trim: '#f4d03f' },
  sepoy: { skin: 'brown', tunic: '#2f7a5a', legs: '#f1ece0', hat: 'pagri', hatCol: '#f1ece0', moustache: '#2a1c18', item: 'musket', sash: '#b8242c' }
};

// ---- animals and small things ----
function cat(P, f) {
  P('#d98a3a', 2, 4, 7, 3); P('#b06a26', 2, 6, 7, 1); P('#d98a3a', 8, 2, 3, 3); P('#d98a3a', 8, 1, 1, 1); P('#d98a3a', 10, 1, 1, 1);
  P('#1b1422', 9, 3, 1, 1); P('#d98a3a', 0, f ? 2 : 3, 2, 1); P('#d98a3a', 0, f ? 3 : 4, 1, 2);
  P('#b06a26', f ? 2 : 3, 7, 1, 1); P('#b06a26', f ? 8 : 7, 7, 1, 1);
}
function bird(P, f, col) {
  P(col, 3, 2, 3, 1); P(mix(col, 0.8), 5, 2, 1, 1);
  if (f) { P(col, 1, 1, 2, 1); P(col, 0, 0, 1, 1); P(col, 6, 1, 2, 1); P(col, 8, 0, 1, 1); } else { P(col, 1, 3, 2, 1); P(col, 6, 3, 2, 1); }
}
function horse(P, f, o) {
  const b = o.coat, d = mix(b, 0.72);
  P(b, 3, 12, 15, 6); P(d, 3, 16, 15, 2); P(b, 16, 6, 4, 8); P(b, 19, 6, 4, 4); P(d, 16, 6, 1, 6); P('#1b1422', 21, 7, 1, 1);
  P(mix(b, 0.5), 15, 5, 2, 7); P(mix(b, 0.5), 1, 12, 2, f ? 5 : 7);
  [[4, 0], [7, 1], [13, 1], [16, 0]].forEach(([x, k]) => { const up = f === k; P(d, x + (up ? 1 : 0), 18, 2, up ? 3 : 5); });
  // rider
  P(o.robe, 8, 6, 6, 7); P(mix(o.robe, 0.75), 12, 6, 2, 7); P(SKIN.tan, 9, 2, 4, 4); P('#1b1422', 11, 3, 1, 1);
  if (o.red) { P('#f1ece0', 8, 1, 6, 2); P('#c8262c', 10, -0, 2, 1); } else { P('#f1ece0', 9, -0, 4, 2); }
  P(o.robe, 8, 13, 3, 3); P('#6b4630', 15, 1, 1, 12);
}
function elephant(P, f) {
  const b = '#8d8a92', d = '#6c6972', l = '#a9a6ae';
  P(b, 4, 8, 20, 11); P(d, 4, 16, 20, 3); P(l, 6, 8, 12, 2);
  P(b, 22, 6, 7, 9); P(d, 22, 6, 2, 9); P('#1b1422', 26, 9, 1, 1); P(b, 27, 14, 2, 7); P(d, 27, 19, 3, 2); P('#f4f1e8', 25, 14, 2, 3);
  P(d, 20, 5, 4, 7);
  [[5, 0], [10, 1], [16, 0], [21, 1]].forEach(([x, k]) => { const up = f === k; P(d, x, 19, 3, up ? 3 : 4); });
  P('#b8242c', 8, 6, 12, 5); P('#e8b84a', 8, 10, 12, 1); P('#e8b84a', 8, 6, 12, 1);
  P('#6b4630', 9, 1, 10, 5); P('#e8b84a', 9, 0, 10, 1); P('#c8262c', 11, 2, 6, 3); P(b, 2, 9, 2, 6);
}
const SMALL = {
  keg: P => { P('#6b4630', 1, 2, 8, 8); P('#4a3226', 7, 2, 2, 8); P('#8a94a0', 1, 3, 8, 1); P('#8a94a0', 1, 8, 8, 1); P('#2a2a2a', 4, 0, 2, 2); },
  bluetile: P => { P('#2f7fb8', 1, 1, 8, 8); P('#8fd0ee', 2, 2, 6, 1); P('#f4d03f', 4, 4, 2, 2); P('#1f5a86', 1, 8, 8, 1); P('#ffffff', 2, 5, 1, 1); P('#ffffff', 7, 5, 1, 1); },
  gem: P => { P('#2fa66a', 3, 1, 4, 1); P('#2fa66a', 2, 2, 6, 3); P('#7de0a8', 3, 2, 2, 1); P('#1f7a4a', 3, 5, 4, 1); P('#1f7a4a', 4, 6, 2, 1); },
  spice: P => { P('#c9b48a', 1, 4, 8, 5); P('#a8906a', 7, 4, 2, 5); P('#e8802e', 2, 2, 6, 3); P('#f4d03f', 3, 2, 2, 1); },
  carpetroll: P => { P('#b8242c', 0, 3, 10, 4); P('#e8b84a', 0, 3, 1, 4); P('#e8b84a', 9, 3, 1, 4); P('#2a4f7a', 3, 3, 1, 4); P('#2a4f7a', 6, 3, 1, 4); P('#8f1a22', 0, 6, 10, 1); },
  ivory: P => { P('#f4f1e8', 1, 6, 3, 2); P('#f4f1e8', 3, 4, 3, 2); P('#f4f1e8', 5, 2, 3, 2); P('#f4f1e8', 7, 1, 2, 1); P('#d8d2c0', 2, 7, 3, 1); },
  decree: P => { P('#f4ead0', 2, 1, 6, 9); P('#c9b48a', 2, 1, 6, 1); P('#c9b48a', 2, 9, 6, 1); P('#b8242c', 4, 6, 2, 2); P('#6b6b6b', 3, 3, 4, 1); P('#6b6b6b', 3, 4, 3, 1); },
  cotton: P => { P('#f4f1e8', 1, 3, 8, 6); P('#d8d2c0', 7, 3, 2, 6); P('#2f7fb8', 1, 5, 8, 1); P('#e8802e', 1, 7, 8, 1); },
  gap: P => { P('#8d8478', 1, 6, 4, 3); P('#6f675c', 6, 7, 3, 2); P('#a9a093', 2, 6, 2, 1); },
  cannon: P => {
    P('#3a3a44', 2, 4, 14, 4); P('#5a5a66', 2, 4, 14, 1); P('#24242e', 15, 3, 2, 6); P('#24242e', 1, 5, 1, 2);
    P('#6b4630', 4, 8, 9, 2); P('#4a3226', 5, 9, 4, 4); P('#6b4630', 6, 10, 2, 2); P('#4a3226', 10, 9, 4, 4); P('#6b4630', 11, 10, 2, 2);
  }
};

export function makePeople(scene) {
  Object.keys(PEOPLE).forEach(key => {
    canvas(scene, key, 18, 24, P => person((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), PEOPLE[key], false));
    canvas(scene, key + '_w', 18, 24, P => person((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), PEOPLE[key], true));
    // walking away from the camera
    canvas(scene, key + '_u', 18, 24, P => person((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), PEOPLE[key], false, true));
    canvas(scene, key + '_uw', 18, 24, P => person((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), PEOPLE[key], true, true));
  });
  // Soft shapes used for depth: ground shadows, drifting cloud shadows, a vignette.
  const blob = (key, w, h, a, col = '24,12,48') => canvas(scene, key, w, h, (P, c) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h / 2) / (h / 2), d = dx * dx + dy * dy;
      if (d <= 1) { c.fillStyle = `rgba(${col},${d < 0.55 ? a : a * 0.55})`; c.fillRect(x, y, 1, 1); }
    }
  }, true);
  blob('shadow', 14, 5, 0.34); blob('shadow_s', 9, 4, 0.3); blob('shadow_l', 28, 8, 0.34);
  blob('cloud', 120, 56, 0.1);
  canvas(scene, 'vignette', 240, 135, (P, c) => {
    for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) {
      const dx = (x - 120) / 120, dy = (y - 67.5) / 67.5, d = Math.sqrt(dx * dx + dy * dy);
      // soft, dithered falloff so no ring shows
      const k = (d - 0.8) * 0.55 + ((x + y) % 2 ? 0.012 : -0.012);
      if (k > 0) { c.fillStyle = `rgba(16,8,36,${Math.min(0.2, k).toFixed(3)})`; c.fillRect(x, y, 1, 1); }
    }
  }, true);
  canvas(scene, 'glow', 48, 48, (P, c) => {
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      const d = Math.hypot(x - 23.5, y - 23.5) / 24;
      if (d < 1) { c.fillStyle = `rgba(255,236,170,${Math.floor((1 - d) * 5) / 5 * 0.3})`; c.fillRect(x, y, 1, 1); }
    }
  }, true);
  [0, 1].forEach(f => {
    const s = f ? '_w' : '';
    canvas(scene, 'cat' + s, 13, 10, P => cat((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
    canvas(scene, 'gull' + s, 11, 6, P => bird((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f, '#f4f1e8'));
    canvas(scene, 'pigeon' + s, 11, 6, P => bird((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f, '#7a7f8c'));
    canvas(scene, 'parrot' + s, 11, 6, P => bird((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f, '#3fae5a'));
    canvas(scene, 'rider_red' + s, 26, 25, P => horse((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f, { coat: '#7a4a2a', robe: '#7a2f3a', red: true }));
    canvas(scene, 'rider_sipahi' + s, 26, 25, P => horse((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f, { coat: '#3a3038', robe: '#2a4f7a' }));
    canvas(scene, 'elephant' + s, 32, 24, P => elephant((c, x, y, w, h) => P(c, x + 1, y + 1, w, h), f));
  });
  Object.keys(SMALL).forEach(key => canvas(scene, key, key === 'cannon' ? 19 : 12, key === 'cannon' ? 15 : 12, P => SMALL[key]((c, x, y, w, h) => P(c, x + 1, y + 1, w, h))));
}
