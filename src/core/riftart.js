// Rift Island is a picture, cut into pieces by tools/build_rift_island.py:
//   rift_island  the whole view, with the people and the writing taken out
//   rift_parts   what stands up or moves, cut from the same picture, so a gate
//                or a tree drawn again on top hides whoever walks behind it
//   rift_walk    white where you can walk
// assets/rift/rift.json says where each piece goes. Change the script, not the files.

import { txt } from './ui.js';
import { GATE, gateTurn, unitGate } from './unitgate.js';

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
  for (const name of Object.keys(map.parts)) if (map.parts[name].foot) put(name, stand);
  const rings = put('orrery', top), ringY = rings.y;
  // The gates stand round the court and face its middle, with their chapters on
  // a plate on top. Their two feet are solid, the mouth is where you step in.
  for (const pt of scene.portals) {
    const p = pt.p, key = `hub_portal_${pt.id}`, turn = gateTurn(pt.cx, pt.base, map.court);
    unitGate(scene, key, p, turn);
    pt.img = scene.add.image(pt.cx, pt.base, key + '_0').setDisplayOrigin(GATE.mid, GATE.foot);   // IslandScene.spin turns it
    stand.add(pt.img);
    for (const s of [-1, 1]) {
      const x = s * 19 * turn.wide;
      scene.blocks.push([pt.cx + x - 4, pt.base + x * turn.slope - 5, 8, 6]);
    }
    const y = pt.base - GATE.top - 6;
    const plate = scene.add.rectangle(pt.cx, y, 29, 10, 0x1b1226).setStrokeStyle(1, p.locked ? 0x6a6478 : 0xe8b84a);
    const no = txt(scene, pt.cx, y, `${p.gate.from}\u2013${p.gate.to}`, { size: 11, color: p.locked ? '#9a98a4' : '#ffe9b0', ox: 0.5, oy: 0.5 });
    fx.add([plate, no]);
  }
  // Smoke from the tavern's chimney.
  if (!scene.textures.exists('rift_puff')) {
    const t = scene.textures.createCanvas('rift_puff', 9, 9), g = t.getContext();
    g.fillStyle = '#cbbede'; for (const [x, y, w, h] of [[2, 0, 5, 9], [0, 2, 9, 5], [1, 1, 7, 7]]) g.fillRect(x, y, w, h);
    g.fillStyle = '#efe6f6'; g.fillRect(2, 1, 4, 3);
    t.refresh();
  }
  const inn = map.parts.tavern, smoke = [0, 1, 2, 3].map(() => scene.add.image(0, 0, 'rift_puff'));
  top.add(smoke);
  // A lantern swings over its door, and sparks drift up out of the light.
  const lamp = put('lantern', top), lampX = lamp.x;
  const sparks = Array.from({ length: 7 }, () => scene.add.rectangle(0, 0, 1, 1, 0xffd88a));
  top.add(sparks);
  return time => {
    lamp.x = lampX + Math.round(Math.sin(time / 700) * 1.4);
    sparks.forEach((s, i) => {
      const t = (time / 5200 + i / 7) % 1;
      s.setPosition(Math.round(inn.x + 44 + (i * 11) % 29 + Math.sin(t * 9 + i * 2) * 3), Math.round(inn.y + 46 - t * 52)).setAlpha(Math.sin(t * Math.PI) * 0.9);
    });
    smoke.forEach((s, i) => {
      const t = (time / 4200 + i / 4) % 1;
      s.setPosition(Math.round(inn.x + 90 + t * 9 + Math.sin(t * 7 + i) * 2), Math.round(inn.y + 34 - t * 30)).setScale(0.5 + t * 0.7).setAlpha(Math.min(1, t * 8) * (1 - t) * 0.6);
    });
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
