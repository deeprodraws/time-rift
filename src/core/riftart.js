// Rift Island is a picture, cut into pieces by tools/build_rift_island.py:
//   rift_island  the whole view, with the people and the writing taken out
//   rift_parts   what stands up or moves, cut from the same picture, so a gate
//                or a tree drawn again on top hides whoever walks behind it
//   rift_walk    white where you can walk
// assets/rift/rift.json says where each piece goes. Change the script, not the files.

import { txt } from './ui.js';

const T = 'rift_parts';

// The pieces as frames of one texture, and the people as textures of their own.
export function cutRiftParts(scene) {
  const map = scene.cache.json.get('riftMap'), sheet = scene.textures.get(T);
  if (sheet.has('fall0')) return map;
  for (const [name, p] of Object.entries(map.parts)) {
    const [x, y, w, h] = p.s;
    sheet.add(name, 0, x, y, w, h);
    if (!name.startsWith('rift_') || scene.textures.exists(name)) continue;
    const t = scene.textures.createCanvas(name, w, h);
    t.getContext().drawImage(sheet.getSourceImage(), x, y, w, h, 0, 0, w, h);
    t.refresh();
  }
  return map;
}

// Put the island on the stage. `ground`, `stand`, `top` are containers: flat
// things, things sorted by their feet, and things above everyone.
export function stageRift(scene, map, { ground, stand, top, fx }) {
  const put = (name, into) => {
    const p = map.parts[name];
    const img = scene.add.image(p.x, p.foot ?? p.y, T, name).setOrigin(0);
    if (p.foot) img.setDisplayOrigin(0, p.foot - p.y);   // sorted by its feet
    into.add(img);
    return img;
  };
  const ripple = put('ripple', ground), fall = put('fall0', ground);
  const spins = [];
  for (const name of Object.keys(map.parts)) if (map.parts[name].foot) {
    put(name, stand);
    const n = /^gate(\d+)$/.exec(name);
    if (!n) continue;
    // the turning rift in its mouth: as deep as the gate, cut off where the mouth ends
    const g = map.gates[n[1] - 1], [sx, sy] = g.swirl, size = map.parts.swirl0.s[2], r = (size - 1) / 2;
    const s = scene.add.image(sx, g.base, T, 'swirl0').setDisplayOrigin(r, g.base - sy + r);
    const a = Math.max(0, g.clip[0] - (sy - r)), b = Math.min(size, g.clip[1] - (sy - r));
    s.setCrop(0, a, size, b - a);
    stand.add(s);
    spins.push(s);
  }
  const rings = put('orrery', top), ringY = rings.y;
  // what is written over each gate
  for (const pt of scene.portals) {
    const { gate, at, locked } = pt.p;
    if (!gate) continue;
    const [x, y] = at.sign, room = at.width - 5;
    const say = (dy, str, size, color) => {
      const t = txt(scene, x, y + dy, str, { size, color, ox: 0.5, oy: 0.5 });
      if (t.width > room) t.setScale(room / t.width, 1);
      fx.add(t);
    };
    say(-4.5, `${gate.from}\u2013${gate.to}`, 10, locked ? '#9a98a4' : '#ffe9b0');
    say(3.5, gate.name, 8, locked ? '#9a98a4' : '#ffffff');
  }
  return time => {
    const f = Math.floor(time / 130) % map.swirls;
    spins.forEach((s, i) => s.setFrame('swirl' + (f + i * 5) % map.swirls));
    fall.setFrame('fall' + Math.floor(time / 90) % 6);
    ripple.setVisible(Math.floor(time / 650) % 2 === 1);
    rings.y = ringY + Math.round(Math.sin(time / 900) * 2);
  };
}

// Where you can walk, as one number per pixel.
export function riftWalk(scene, map) {
  const c = document.createElement('canvas'); c.width = map.w; c.height = map.h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(scene.textures.get('rift_walk').getSourceImage(), 0, 0);
  const d = g.getImageData(0, 0, map.w, map.h).data, out = new Uint8Array(map.w * map.h);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4] > 127 ? 1 : 0;
  return out;
}
