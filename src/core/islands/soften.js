// Rounds off the square edges between grass, sand, water and road on the two
// islands whose ground is made of tiles (units 1 and 2). Other ground, such as
// paddies, bridges, decking and court tiles, is left as the tiles drew it.

import { groundAt, paintThing, THINGS, TILE } from '../tiles.js';
import { terrain, earth, road, water } from './unit3.js';

const styles = {
  '.': earth({ base: ['#579546', '#5d9c4b', '#61a14e'], tuft: ['#4b863f', '#7dbb62'], dots: ['#f6a6c4', '#fdf7e6'], seed: 2 }),
  ':': earth({ base: ['#e3cf9c', '#ecdcae', '#f3e6bd'], tuft: ['#cdb884', '#f8efcf'], dense: 0.03, seed: 4, rim: ['#d9c690', '#cdb884'] }),
  'd': earth({ base: ['#bfa46a', '#c4a970', '#c9ae74'], tuft: ['#8a8a4a', '#d3ba82'], seed: 6, rim: ['#a88f58', '#8f7a48'] }),
  ',': road({ base: ['#c9a87a', '#d3b384', '#dcbe8e'], lip: ['#8a6a48', '#a4845c'], pebble: '#a89272', light: '#efe0bc' }),
  '~': water({ deep: '#2b6a9a', mid: '#2f73a6', glint: '#5fa3cf', foam: '#bfe3f2', bank: '#1f5a86' })
};
const keep = () => null;   // leave the tile as it is

// The pixels taken up by trees, stalls, boats and buildings, which the tiles
// drew into the same picture as the ground. Those must not be painted over.
function thingPixels(map, frame) {
  const W = map[0].length * TILE, H = map.length * TILE, mask = new Uint8Array(W * H);
  const raw = (tx, ty) => (map[ty] && map[ty][tx]) || '.';
  map.forEach((row, ty) => [...row].forEach((ch, tx) => {
    if (!THINGS.has(ch)) return;
    const R = (col, x, y, w, h) => {
      if (/^rgba/.test(col)) return;   // a shadow: the island casts its own
      const top = ty * TILE + Math.max(0, y), bottom = ty * TILE + y + h;
      for (let yy = top; yy < Math.min(H, bottom); yy++) for (let xx = Math.max(0, tx * TILE + x); xx < Math.min(W, tx * TILE + x + w); xx++) mask[yy * W + xx] = 1;
    };
    paintThing(ch, R, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) }, frame);
  }));
  return { mask, W };
}

export function soften(k, map, frame) {
  const rows = map.map((row, ty) => [...row].map((ch, tx) => groundAt(map, tx, ty)).join(''));
  const { mask, W } = thingPixels(map, frame);
  const all = {};
  for (const row of rows) for (const ch of row) {
    const style = styles[ch] || keep;
    all[ch] = (x, y, near, f) => (mask[y * W + x] ? null : style(x, y, near, f));
  }
  if (!all['.']) all['.'] = styles['.'];
  terrain(k, rows, all, frame);
}
